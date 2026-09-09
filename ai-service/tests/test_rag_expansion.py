"""
PlayClean Phase 3 RAG Content Expansion Tests
Validates:
1. 534 official chunks indexed across 5 official WADA & NADA India regulatory documents
2. Metadata enrichment (document_title, organization, official_citation, page, topic_category)
3. GroundedLessonService across 5 core domains with citations & quotes
4. Honest refusal state when evidence is insufficient
5. GroundedQuizGenerator strict schema, citations, and quotes
"""

import sys
import unittest
from pathlib import Path

AI_SERVICE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(AI_SERVICE_DIR))

from app.rag.vector_store import VectorStore
from app.rag.retriever import SemanticRetriever
from app.services.lesson_service import GroundedLessonService
from app.services.quiz_generator import GroundedQuizGenerator


class TestRAGContentExpansion(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.vector_store = VectorStore()
        cls.retriever = SemanticRetriever(vector_store=cls.vector_store)
        cls.lesson_service = GroundedLessonService(retriever=cls.retriever)
        cls.quiz_generator = GroundedQuizGenerator(retriever=cls.retriever)

    def test_01_indexed_documents_and_chunk_count(self):
        """Test 1: Vector store has indexed official documents and over 500 chunks."""
        stats = self.vector_store.get_stats()
        self.assertGreaterEqual(stats["total_chunks"], 500)
        self.assertGreaterEqual(stats["total_documents"], 5)
        
        expected_docs = [
            "2025-Prohibited-List-1-2.pdf",
            "Amendment-to-NADA-Rules-2021.pdf",
            "Managing-the-Risk-of-Nutritional-Supplements_1.pdf",
            "nada_india_athletes_guide_2026.pdf",
            "TUE-Procedure-website-2.pdf"
        ]
        for doc in expected_docs:
            self.assertIn(doc, stats["documents"], f"Missing indexed document: {doc}")

    def test_02_source_metadata_quality(self):
        """Test 2: Retrieved chunks preserve document_title, organization, and official_citation."""
        results = self.retriever.retrieve("What is strict liability?", top_k=2)
        self.assertGreater(len(results), 0)
        top_r = results[0]
        
        self.assertIn("document_title", top_r)
        self.assertIn("organization", top_r)
        self.assertIn("official_citation", top_r)
        self.assertIn("topic_category", top_r)
        self.assertIsInstance(top_r["page"], int)
        self.assertGreater(top_r["page"], 0)

    def test_03_five_core_domains_retrieval(self):
        """Test 3: High-confidence retrieval across all 5 core anti-doping domains."""
        domains = [
            ("Strict Liability", "strict liability athlete duty"),
            ("Prohibited List", "prohibited list anabolic stimulants diuretics"),
            ("TUE", "therapeutic use exemption application procedure"),
            ("Testing Procedures", "doping control sample collection urine blood"),
            ("Supplements", "nutritional supplement contamination risk")
        ]
        
        for name, query in domains:
            results = self.retriever.retrieve(query, top_k=1, min_score=0.35)
            self.assertGreater(len(results), 0, f"Domain {name} failed retrieval query: {query}")
            top = results[0]
            self.assertGreaterEqual(top["score"], 0.35)
            self.assertTrue(len(top.get("official_citation", "")) > 5)

    def test_04_grounded_lesson_service_takeaways_and_citations(self):
        """Test 4: GroundedLessonService returns structured takeaways and citations."""
        lesson = self.lesson_service.get_grounded_lesson("strict_liability")
        self.assertTrue(lesson["is_available"])
        self.assertGreater(len(lesson["citations"]), 0)
        self.assertGreater(len(lesson["key_takeaways"]), 0)
        
        first_point = lesson["key_takeaways"][0]
        self.assertIn("summary", first_point)
        self.assertIn("grounding_quote", first_point)
        self.assertIn("official_citation", first_point)
        self.assertIn("disclaimer", lesson)

    def test_05_grounded_lesson_service_refusal(self):
        """Test 5: GroundedLessonService honestly refuses unknown or ungrounded topics."""
        lesson = self.lesson_service.get_grounded_lesson("cryptocurrency_trading")
        self.assertFalse(lesson["is_available"])
        self.assertTrue("No official" in lesson["reason"] or "Unknown topic" in lesson["reason"])
        self.assertEqual(len(lesson["citations"]), 0)

    def test_06_grounded_quiz_generator_schema(self):
        """Test 6: GroundedQuizGenerator adheres strictly to quiz schema with source citations."""
        q = self.quiz_generator.generate_quiz_question("tue")
        
        self.assertIn("question_id", q)
        self.assertIn("question", q)
        self.assertIn("options", q)
        self.assertEqual(len(q["options"]), 4)
        self.assertIn("correct_option_index", q)
        self.assertIn(q["correct_option_index"], [0, 1, 2, 3])
        self.assertIn("explanation", q)
        self.assertIn("source_document", q)
        self.assertIn("source_page", q)
        self.assertIn("source_citation", q)
        self.assertIn("grounding_quote", q)
        self.assertIn("disclaimer", q)


if __name__ == "__main__":
    unittest.main(verbosity=2)
