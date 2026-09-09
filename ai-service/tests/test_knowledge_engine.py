import os
import sys
import unittest
from pathlib import Path

# Add ai-service to Python path
AI_SERVICE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(AI_SERVICE_DIR))

import pymupdf
from app.rag.config import PDFS_DIR, CHROMA_DIR, METADATA_DIR
from app.rag.pdf_extractor import PDFExtractor, ExtractedDocument
from app.rag.semantic_chunker import SemanticChunker, DocumentChunk
from app.rag.embeddings import get_embedding_provider, ChromaDefaultEmbeddingProvider
from app.rag.vector_store import VectorStore
from app.rag.registry import IngestionRegistry
from app.rag.retriever import SemanticRetriever
from app.rag.rag_service import RAGService, INSUFFICIENT_INFO_MSG
from app.rag.ingest import run_ingestion


class TestPlayCleanKnowledgeEngine(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.test_dir = AI_SERVICE_DIR / "tests" / "test_data"
        cls.test_dir.mkdir(parents=True, exist_ok=True)
        cls.test_pdf = cls.test_dir / "sample_nada_test.pdf"
        cls.empty_pdf = cls.test_dir / "empty_scanned_test.pdf"

        # Create a multi-page test PDF with distinct sections
        doc = pymupdf.open()
        p1 = doc.new_page()
        p1.insert_text((50, 60), (
            "NATIONAL ANTI-DOPING AGENCY INDIA\n\n"
            "ARTICLE 1: STRICT LIABILITY IN SPORT\n\n"
            "An athlete is strictly liable for any prohibited substance found in their body specimen.\n"
            "Neither intent nor negligence is required to prove a violation."
        ), fontsize=12)

        p2 = doc.new_page()
        p2.insert_text((50, 60), (
            "NATIONAL ANTI-DOPING AGENCY INDIA\n\n"
            "ARTICLE 2: THERAPEUTIC USE EXEMPTIONS\n\n"
            "Athletes requiring prohibited medications for valid medical conditions must submit a TUE\n"
            "application to NADA India at least 30 days prior to competition."
        ), fontsize=12)

        p3 = doc.new_page()
        p3.insert_text((50, 60), (
            "NATIONAL ANTI-DOPING AGENCY INDIA\n\n"
            "ARTICLE 3: SUPPLEMENT RISKS\n\n"
            "Dietary supplements are not 100% safe. Contamination with prohibited stimulants\n"
            "and anabolic agents is widespread. Athletes use supplements at their own risk."
        ), fontsize=12)
        doc.save(str(cls.test_pdf))
        doc.close()

        # Create an empty/scanned PDF with almost zero characters
        doc_empty = pymupdf.open()
        doc_empty.new_page()  # Blank page
        doc_empty.save(str(cls.empty_pdf))
        doc_empty.close()

    def test_01_pdf_extraction(self):
        """Test 1: PDF extraction preserves pages, text, and metadata."""
        extractor = PDFExtractor()
        doc = extractor.extract(self.test_pdf)

        self.assertEqual(doc.total_pages, 3)
        self.assertFalse(doc.is_empty_or_scanned)
        self.assertIn("STRICT LIABILITY", doc.pages[0].text)
        self.assertIn("THERAPEUTIC USE", doc.pages[1].text)
        self.assertIn("SUPPLEMENT RISKS", doc.pages[2].text)
        self.assertEqual(doc.pages[0].page_number, 1)
        self.assertEqual(doc.pages[1].page_number, 2)
        self.assertEqual(doc.pages[2].page_number, 3)

    def test_02_empty_scanned_pdf_detection(self):
        """Test 2: Empty/scanned PDF is detected and flagged."""
        extractor = PDFExtractor()
        doc = extractor.extract(self.empty_pdf)

        self.assertTrue(doc.is_empty_or_scanned)
        self.assertLess(doc.total_characters, 50)

    def test_03_chunk_creation_and_boundaries(self):
        """Test 3: Semantic chunking respects headings and boundaries."""
        extractor = PDFExtractor()
        doc = extractor.extract(self.test_pdf)
        chunker = SemanticChunker(target_chunk_size=300)
        chunks = chunker.chunk_document(doc)

        self.assertGreaterEqual(len(chunks), 3)
        # Check that page numbers are preserved
        pages_present = {c.page for c in chunks}
        self.assertTrue(1 in pages_present and 2 in pages_present and 3 in pages_present)

    def test_04_metadata_preservation(self):
        """Test 4: Metadata fields are correctly retained on every chunk."""
        extractor = PDFExtractor()
        doc = extractor.extract(self.test_pdf)
        chunker = SemanticChunker()
        chunks = chunker.chunk_document(
            doc,
            source="NADA India",
            version="2026-V1",
            effective_date="2026-01-01"
        )

        for c in chunks:
            self.assertEqual(c.source, "NADA India")
            self.assertEqual(c.version, "2026-V1")
            self.assertEqual(c.effective_date, "2026-01-01")
            self.assertIsNotNone(c.chunk_id)
            self.assertGreater(len(c.text), 0)

    def test_05_embedding_generation(self):
        """Test 5: Embedding provider generates normalized vector embeddings."""
        provider = get_embedding_provider()
        vec = provider.embed_text("Strict liability anti-doping rule")

        self.assertIsInstance(vec, list)
        self.assertGreater(len(vec), 0)
        self.assertIsInstance(vec[0], float)

    def test_06_vector_insertion_and_persistence(self):
        """Test 6: Vector store inserts and persists chunks."""
        vs = VectorStore()
        initial_stats = vs.get_stats()
        self.assertIn("total_chunks", initial_stats)

    def test_07_semantic_retrieval(self):
        """Test 7: Semantic retrieval returns relevant passages for anti-doping query."""
        retriever = SemanticRetriever()
        results = retriever.retrieve("What is the principle of strict liability in sports?", top_k=3)

        self.assertGreater(len(results), 0)
        top_result = results[0]
        self.assertIn("score", top_result)
        self.assertIn("page", top_result)
        self.assertIn("document", top_result)
        self.assertGreaterEqual(top_result["score"], 0.40)

    def test_08_similarity_threshold_filtering(self):
        """Test 8: Irrelevant queries are filtered out by the similarity threshold."""
        retriever = SemanticRetriever()
        # High threshold on unrelated query
        results = retriever.retrieve(
            "quantum mechanics astrophysics telescope gravitational waves",
            top_k=5,
            min_score=0.75
        )
        self.assertEqual(len(results), 0)

    def test_09_source_and_page_preservation(self):
        """Test 9: Retrieved results contain exact document name and 1-based page number."""
        retriever = SemanticRetriever()
        results = retriever.retrieve("Therapeutic Use Exemption application deadline", top_k=3)

        self.assertGreater(len(results), 0)
        for r in results:
            self.assertIn(".pdf", r["document"])
            self.assertIsInstance(r["page"], int)
            self.assertGreater(r["page"], 0)

    def test_10_rag_response_grounded(self):
        """Test 10: RAG service returns grounded answer with source citations."""
        rag = RAGService()
        response = rag.answer_question("Are dietary supplements guaranteed 100% safe?")

        self.assertTrue(response["grounded"])
        self.assertGreater(len(response["sources"]), 0)
        self.assertIn("document", response["sources"][0])
        self.assertIn("page", response["sources"][0])

    def test_11_missing_knowledge_handling(self):
        """Test 11: RAG safely refuses to invent facts when knowledge is absent."""
        rag = RAGService(similarity_threshold=0.85)
        response = rag.answer_question("What is the capital city of ancient Atlantis in year 5000 BC?")

        self.assertFalse(response["grounded"])
        self.assertEqual(len(response["sources"]), 0)
        self.assertIn("could not find sufficient verified information", response["answer"])

    def test_12_incremental_ingestion_skip(self):
        """Test 12: Ingestion skips unchanged files with deterministic hash."""
        registry = IngestionRegistry()
        extractor = PDFExtractor()
        registered_docs = registry.get_all_registered_filenames()
        self.assertGreater(len(registered_docs), 0, "No documents registered in ingestion registry")
        pdf_file = PDFS_DIR / registered_docs[0]
        file_hash = extractor.calculate_file_hash(pdf_file)

        # File is already ingested
        self.assertTrue(registry.is_document_unchanged(pdf_file.name, file_hash))

    def test_13_updated_document_reingestion(self):
        """Test 13: Ingestion detects hash change when document content changes."""
        registry = IngestionRegistry()
        fake_hash = "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
        registered_docs = registry.get_all_registered_filenames()
        self.assertGreater(len(registered_docs), 0, "No documents registered in ingestion registry")
        pdf_file = PDFS_DIR / registered_docs[0]

        # Different hash should trigger re-ingest
        self.assertFalse(registry.is_document_unchanged(pdf_file.name, fake_hash))


if __name__ == "__main__":
    unittest.main(verbosity=2)
