import logging
from typing import Any, Dict, List, Optional
from app.rag.config import DEFAULT_SIMILARITY_THRESHOLD, DEFAULT_TOP_K
from app.rag.embeddings import EmbeddingProvider, get_embedding_provider
from app.rag.vector_store import VectorStore

logger = logging.getLogger("PlayClean.Retriever")


class SemanticRetriever:
    """
    Executes semantic similarity search over NADA India anti-doping chunks with score thresholding.
    """

    def __init__(
        self,
        vector_store: Optional[VectorStore] = None,
        embedding_provider: Optional[EmbeddingProvider] = None,
        default_threshold: float = DEFAULT_SIMILARITY_THRESHOLD
    ):
        self.vector_store = vector_store or VectorStore()
        self.embedding_provider = embedding_provider or get_embedding_provider()
        self.default_threshold = default_threshold

    def retrieve(
        self,
        query: str,
        top_k: int = DEFAULT_TOP_K,
        min_score: Optional[float] = None,
        where: Optional[Dict[str, Any]] = None,
        topic_category: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Retrieves top_k semantic passages above the similarity threshold.
        Returns empty list if no chunks meet the required relevance score.
        """
        threshold = min_score if min_score is not None else self.default_threshold
        query_cleaned = query.strip()
        if not query_cleaned:
            return []

        # Generate query embedding
        try:
            query_vector = self.embedding_provider.embed_text(query_cleaned)
        except Exception as e:
            logger.error(f"[ERROR] Failed to embed query '{query_cleaned}': {e}")
            return []

        # Merge topic_category into where filter if provided
        query_where = dict(where) if where else {}
        if topic_category:
            query_where["topic_category"] = topic_category
        effective_where = query_where if query_where else None

        # Vector search in ChromaDB
        try:
            raw_results = self.vector_store.query(
                query_embedding=query_vector,
                top_k=top_k * 3,  # Fetch extra to filter post-threshold
                where=effective_where
            )
        except Exception as e:
            logger.error(f"[ERROR] Vector query execution failed: {e}")
            return []

        # Parse ChromaDB output format
        ids = raw_results.get("ids", [[]])[0]
        documents = raw_results.get("documents", [[]])[0]
        metadatas = raw_results.get("metadatas", [[]])[0]
        distances = raw_results.get("distances", [[]])[0]

        filtered_results: List[Dict[str, Any]] = []

        for chunk_id, text, meta, dist in zip(ids, documents, metadatas, distances):
            # ChromaDB cosine distance: 0 = identical, 1 = orthogonal, 2 = opposite
            # Convert to similarity score in [0.0, 1.0]
            similarity_score = max(0.0, min(1.0, 1.0 - (dist / 2.0)))

            if similarity_score >= threshold:
                doc_name = meta.get("document", "Unknown Document")
                doc_title = meta.get("document_title") or doc_name
                org = meta.get("organization") or meta.get("source", "NADA India")
                page_num = int(meta.get("page", 1))
                citation = meta.get("official_citation") or f"{doc_title}, Page {page_num}"

                filtered_results.append({
                    "chunk_id": chunk_id,
                    "text": text,
                    "document": doc_name,
                    "document_title": doc_title,
                    "organization": org,
                    "page": page_num,
                    "source": meta.get("source", org),
                    "topic": meta.get("topic", "General"),
                    "topic_category": meta.get("topic_category", "general"),
                    "official_citation": citation,
                    "score": round(similarity_score, 4),
                    "version": meta.get("version") or None,
                    "effective_date": meta.get("effective_date") or None,
                    "source_url": meta.get("source_url") or None,
                })

        # Sort descending by score and trim to top_k
        filtered_results.sort(key=lambda x: x["score"], reverse=True)
        final_results = filtered_results[:top_k]

        logger.info(
            f"[RETRIEVE] Query '{query_cleaned[:40]}...' yielded {len(final_results)} relevant chunks "
            f"(threshold: {threshold}, top_k: {top_k})"
        )

        return final_results
