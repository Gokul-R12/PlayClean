import argparse
import logging
import sys
from pathlib import Path
from typing import List, Optional

from app.rag.config import PDFS_DIR
from app.rag.embeddings import get_embedding_provider
from app.rag.pdf_extractor import PDFExtractor
from app.rag.registry import IngestionRegistry
from app.rag.semantic_chunker import SemanticChunker
from app.rag.vector_store import VectorStore

# Configure clean logging format
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(message)s",
    datefmt="%H:%M:%S"
)
logger = logging.getLogger("PlayClean.Ingest")


def run_ingestion(
    pdfs_dir: Optional[Path] = None,
    force: bool = False,
    dry_run: bool = False
) -> int:
    """
    Executes the incremental PDF ingestion pipeline for PlayClean Anti-Doping Knowledge Base.
    Returns the total number of chunks added/updated.
    """
    target_dir = Path(pdfs_dir or PDFS_DIR)
    extractor = PDFExtractor()
    chunker = SemanticChunker()
    registry = IngestionRegistry()
    vector_store = VectorStore()
    embedding_provider = get_embedding_provider()

    pdf_files = extractor.discover_pdfs(target_dir)
    logger.info(f"[INGEST] Found {len(pdf_files)} PDFs in '{target_dir}'")

    if not pdf_files:
        logger.warning(f"[INGEST] No PDF files found in '{target_dir}'. Place NADA/WADA documents there and rerun.")
        return 0

    current_filenames = [p.name for p in pdf_files]

    # Handle deleted files: remove from ChromaDB and registry
    deleted_docs = registry.get_deleted_documents(current_filenames)
    for deleted_name in deleted_docs:
        logger.info(f"[INGEST] Removing deleted document from index: '{deleted_name}'")
        if not dry_run:
            vector_store.delete_by_document(deleted_name)
            registry.remove_document(deleted_name)

    total_chunks_ingested = 0

    for pdf_path in pdf_files:
        filename = pdf_path.name
        file_hash = extractor.calculate_file_hash(pdf_path)

        # Check if unchanged
        if not force and registry.is_document_unchanged(filename, file_hash):
            logger.info(f"[INGEST] Skipped unchanged document: {filename}")
            continue

        logger.info(f"[INGEST] Processing: {filename}")

        # Extract text page-by-page
        extracted_doc = extractor.extract(pdf_path)
        if extracted_doc.error:
            logger.error(f"[ERROR] Could not extract text from {filename}: {extracted_doc.error}")
            continue

        if extracted_doc.is_empty_or_scanned:
            logger.warning(f"[WARN] Document {filename} has little or no text. Skipping vector storage until OCR processed.")
            registry.register_document(
                filename=filename,
                file_hash=file_hash,
                total_pages=extracted_doc.total_pages,
                chunk_count=0,
                chunk_ids=[],
                metadata=extracted_doc.metadata,
                status="SCANNED_NEEDS_OCR"
            )
            continue

        logger.info(f"[INGEST] Extracted {extracted_doc.total_pages} pages")

        # Semantic chunking
        chunks = chunker.chunk_document(extracted_doc)
        logger.info(f"[INGEST] Created {len(chunks)} chunks")

        if not chunks:
            logger.warning(f"[WARN] No chunks produced for {filename}")
            continue

        if dry_run:
            logger.info(f"[INGEST] [DRY RUN] Would embed and store {len(chunks)} chunks for {filename}")
            continue

        # If re-ingesting an updated file, clean up prior chunks first
        vector_store.delete_by_document(filename)

        # Generate embeddings
        chunk_texts = [c.text for c in chunks]
        logger.info(f"[INGEST] Generating embeddings using provider: {embedding_provider.provider_name}")
        embeddings = embedding_provider.embed_documents(chunk_texts)
        logger.info(f"[INGEST] Embedded {len(embeddings)} chunks")

        # Store in ChromaDB
        stored_count = vector_store.add_chunks(chunks, embeddings=embeddings)
        logger.info(f"[INGEST] Stored {stored_count} chunks")

        # Update registry
        chunk_ids = [c.chunk_id for c in chunks]
        registry.register_document(
            filename=filename,
            file_hash=file_hash,
            total_pages=extracted_doc.total_pages,
            chunk_count=stored_count,
            chunk_ids=chunk_ids,
            metadata=extracted_doc.metadata,
            status="INGESTED"
        )
        total_chunks_ingested += stored_count

    stats = vector_store.get_stats()
    logger.info(
        f"[INGEST] Ingestion complete. Vector store currently contains {stats['total_chunks']} chunks "
        f"across {stats['total_documents']} documents."
    )

    return total_chunks_ingested


def main():
    parser = argparse.ArgumentParser(description="PlayClean NADA Anti-Doping PDF Knowledge Ingestion Pipeline")
    parser.add_argument("--dir", type=str, default=None, help="Directory containing PDF files (default: knowledge/pdfs/)")
    parser.add_argument("--force", action="store_true", help="Force re-ingestion of all documents even if unchanged")
    parser.add_argument("--dry-run", action="store_true", help="Parse and chunk without saving to vector store")

    args = parser.parse_args()
    target_dir = Path(args.dir) if args.dir else PDFS_DIR

    run_ingestion(pdfs_dir=target_dir, force=args.force, dry_run=args.dry_run)


if __name__ == "__main__":
    main()
