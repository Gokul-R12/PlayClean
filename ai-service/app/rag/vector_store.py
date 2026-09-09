import logging
from typing import Any, Dict, List, Optional
import chromadb
from chromadb.config import Settings
from app.rag.config import CHROMA_DIR, CHROMA_COLLECTION_NAME
from app.rag.semantic_chunker import DocumentChunk

logger = logging.getLogger("PlayClean.VectorStore")


class VectorStore:
    """
    Persistent ChromaDB vector database wrapper for PlayClean anti-doping knowledge chunks.
    """

    def __init__(self, persist_dir: Optional[str] = None, collection_name: Optional[str] = None):
        self.persist_dir = str(persist_dir or CHROMA_DIR)
        self.collection_name = collection_name or CHROMA_COLLECTION_NAME

        self.client = chromadb.PersistentClient(
            path=self.persist_dir,
            settings=Settings(anonymized_telemetry=False, is_persistent=True)
        )

        self.collection = self.client.get_or_create_collection(
            name=self.collection_name,
            metadata={"hnsw:space": "cosine", "description": "NADA India Anti-Doping Knowledge Base"}
        )
        logger.info(f"[VECTOR_STORE] Connected to ChromaDB at '{self.persist_dir}' (collection: '{self.collection_name}')")

    @staticmethod
    def _sanitize_metadata(meta: Dict[str, Any]) -> Dict[str, Any]:
        """Ensures metadata values are valid ChromaDB primitives (str, int, float, bool)."""
        clean = {}
        for k, v in meta.items():
            if v is None:
                clean[k] = ""
            elif isinstance(v, (str, int, float, bool)):
                clean[k] = v
            else:
                clean[k] = str(v)
        return clean

    def add_chunks(
        self,
        chunks: List[DocumentChunk],
        embeddings: Optional[List[List[float]]] = None
    ) -> int:
        """
        Stores semantic document chunks into ChromaDB with embeddings and metadata.
        Uses batched upsert to support large documents cleanly.
        """
        if not chunks:
            return 0

        ids = [c.chunk_id for c in chunks]
        documents = [c.text for c in chunks]
        metadatas = [self._sanitize_metadata({
            "document": c.document,
            "document_title": getattr(c, "document_title", c.document),
            "organization": getattr(c, "organization", c.source),
            "page": c.page,
            "source": c.source,
            "topic": c.topic or "General",
            "topic_category": getattr(c, "topic_category", "general"),
            "chunk_index": c.chunk_index,
            "version": c.version or "",
            "effective_date": c.effective_date or "",
            "last_verified": c.last_verified,
            "source_url": c.source_url or "",
            "official_citation": getattr(c, "official_citation", f"{c.document}, Page {c.page}"),
            "content_hash": getattr(c, "content_hash", "")
        }) for c in chunks]

        batch_size = 100
        total_added = 0

        for i in range(0, len(ids), batch_size):
            batch_ids = ids[i:i + batch_size]
            batch_docs = documents[i:i + batch_size]
            batch_metas = metadatas[i:i + batch_size]
            batch_embeddings = embeddings[i:i + batch_size] if embeddings else None

            kwargs = {
                "ids": batch_ids,
                "documents": batch_docs,
                "metadatas": batch_metas
            }
            if batch_embeddings is not None:
                kwargs["embeddings"] = batch_embeddings

            self.collection.upsert(**kwargs)
            total_added += len(batch_ids)

        logger.info(f"[VECTOR_STORE] Stored {total_added} chunks in collection '{self.collection_name}'")
        return total_added

    def query(
        self,
        query_embedding: Optional[List[float]] = None,
        query_text: Optional[str] = None,
        top_k: int = 5,
        where: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Executes a vector search query against the knowledge base.
        Returns ChromaDB raw query results dictionary (ids, documents, metadatas, distances).
        """
        kwargs: Dict[str, Any] = {"n_results": top_k}

        if query_embedding is not None:
            kwargs["query_embeddings"] = [query_embedding]
        elif query_text is not None:
            kwargs["query_texts"] = [query_text]
        else:
            raise ValueError("Either query_embedding or query_text must be provided to query VectorStore.")

        if where:
            kwargs["where"] = where

        results = self.collection.query(**kwargs)
        return results

    def delete_by_document(self, document_name: str) -> int:
        """Removes all stored chunks for a specific document filename."""
        try:
            results = self.collection.get(where={"document": document_name})
            ids_to_delete = results.get("ids", [])
            if ids_to_delete:
                self.collection.delete(ids=ids_to_delete)
                logger.info(f"[VECTOR_STORE] Deleted {len(ids_to_delete)} chunks for document '{document_name}'")
                return len(ids_to_delete)
        except Exception as e:
            logger.warning(f"[WARN] Error deleting chunks for '{document_name}': {e}")
        return 0

    def get_document_names(self) -> List[str]:
        """Returns unique list of document names currently stored in the vector collection."""
        try:
            data = self.collection.get(include=["metadatas"])
            metas = data.get("metadatas", [])
            doc_names = set(m.get("document") for m in metas if m and m.get("document"))
            return sorted(list(doc_names))
        except Exception as e:
            logger.warning(f"[WARN] Error getting document names from vector store: {e}")
            return []

    def get_stats(self) -> Dict[str, Any]:
        """Returns statistical overview of the vector store."""
        count = self.collection.count()
        data = self.collection.get(include=["metadatas"])
        metas = data.get("metadatas", [])
        
        doc_counts: Dict[str, int] = {}
        topic_counts: Dict[str, int] = {}
        org_counts: Dict[str, int] = {}

        for m in metas:
            if not m:
                continue
            doc = m.get("document", "Unknown")
            doc_counts[doc] = doc_counts.get(doc, 0) + 1

            topic = m.get("topic_category") or m.get("topic") or "general"
            topic_counts[topic] = topic_counts.get(topic, 0) + 1

            org = m.get("organization") or m.get("source") or "NADA India"
            org_counts[org] = org_counts.get(org, 0) + 1

        docs = sorted(list(doc_counts.keys()))
        return {
            "collection_name": self.collection_name,
            "total_chunks": count,
            "total_documents": len(docs),
            "documents": docs,
            "document_counts": doc_counts,
            "topic_counts": topic_counts,
            "organization_counts": org_counts,
            "persist_dir": self.persist_dir
        }
