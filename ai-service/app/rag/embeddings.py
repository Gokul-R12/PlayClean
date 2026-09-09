import logging
import math
from abc import ABC, abstractmethod
from typing import List, Optional
from app.rag.config import (
    EMBEDDING_PROVIDER,
    GEMINI_API_KEY,
    GEMINI_EMBEDDING_MODEL
)

logger = logging.getLogger("PlayClean.Embeddings")


class EmbeddingProvider(ABC):
    """Abstract interface for text and document embeddings."""

    @abstractmethod
    def embed_text(self, text: str) -> List[float]:
        """Generates an embedding vector for a single query text."""
        pass

    @abstractmethod
    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        """Generates embedding vectors for a batch of documents."""
        pass

    @abstractmethod
    def get_dimension(self) -> int:
        """Returns the dimensionality of the embedding vectors."""
        pass

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Returns the name/identifier of this embedding provider."""
        pass


class GeminiEmbeddingProvider(EmbeddingProvider):
    """Google Gemini embedding provider using text-embedding-004."""

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None):
        self.api_key = api_key or GEMINI_API_KEY
        self.model = model or GEMINI_EMBEDDING_MODEL
        self._client = None
        self._dim = 768

        if not self.api_key:
            raise ValueError("GEMINI_API_KEY is required for GeminiEmbeddingProvider.")

        try:
            import google.generativeai as genai
            genai.configure(api_key=self.api_key)
            self._client = genai
            logger.info(f"[EMBEDDINGS] Initialized GeminiEmbeddingProvider with model: {self.model}")
        except Exception as e:
            logger.error(f"[ERROR] Failed to configure Gemini embedding client: {e}")
            raise

    def embed_text(self, text: str) -> List[float]:
        result = self._client.embed_content(
            model=f"models/{self.model}" if not self.model.startswith("models/") else self.model,
            content=text,
            task_type="retrieval_query"
        )
        embedding = result["embedding"]
        self._dim = len(embedding)
        return embedding

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        # Batch requests in chunks of 50 to respect API rate limits
        batch_size = 50
        all_embeddings: List[List[float]] = []

        for i in range(0, len(texts), batch_size):
            batch = texts[i:i + batch_size]
            result = self._client.embed_content(
                model=f"models/{self.model}" if not self.model.startswith("models/") else self.model,
                content=batch,
                task_type="retrieval_document"
            )
            embeddings = result.get("embedding", [])
            if embeddings and isinstance(embeddings[0], (int, float)):
                embeddings = [embeddings]
            all_embeddings.extend(embeddings)

        if all_embeddings:
            self._dim = len(all_embeddings[0])
        return all_embeddings

    def get_dimension(self) -> int:
        return self._dim

    @property
    def provider_name(self) -> str:
        return f"gemini:{self.model}"


class ChromaDefaultEmbeddingProvider(EmbeddingProvider):
    """
    Local embedding provider using ChromaDB's built-in ONNX embedding model.
    Runs 100% locally and offline without external API dependencies.
    """

    def __init__(self):
        try:
            import chromadb.utils.embedding_functions as ef
            self._ef = ef.DefaultEmbeddingFunction()
            self._dim = 384
            logger.info("[EMBEDDINGS] Initialized ChromaDefaultEmbeddingProvider (Local ONNX All-MiniLM-L6-v2)")
        except Exception as e:
            logger.warning(f"[WARN] Chroma default ONNX model initialization: {e}. Using deterministic local fallback.")
            self._ef = None
            self._dim = 256

    def embed_text(self, text: str) -> List[float]:
        if self._ef:
            res = self._ef([text])[0]
            return res.tolist() if hasattr(res, "tolist") else list(res)
        return self._fallback_embed(text)

    def embed_documents(self, texts: List[str]) -> List[List[float]]:
        if self._ef:
            res = self._ef(texts)
            return [v.tolist() if hasattr(v, "tolist") else list(v) for v in res]
        return [self._fallback_embed(t) for t in texts]

    def _fallback_embed(self, text: str) -> List[float]:
        """Deterministic normalized bag-of-words vector as emergency fallback."""
        vec = [0.0] * self._dim
        words = text.lower().split()
        for w in words:
            idx = hash(w) % self._dim
            vec[idx] += 1.0
        norm = math.sqrt(sum(x * x for x in vec)) or 1.0
        return [x / norm for x in vec]

    def get_dimension(self) -> int:
        return self._dim

    @property
    def provider_name(self) -> str:
        return "chroma_default_local"


def get_embedding_provider(provider_name: Optional[str] = None) -> EmbeddingProvider:
    """
    Factory function returning the configured EmbeddingProvider.
    Falls back gracefully to ChromaDefaultEmbeddingProvider if Gemini API key is missing.
    """
    chosen = (provider_name or EMBEDDING_PROVIDER).lower()

    if chosen == "gemini":
        if GEMINI_API_KEY and GEMINI_API_KEY.strip() and GEMINI_API_KEY != "your-gemini-api-key-here":
            try:
                return GeminiEmbeddingProvider()
            except Exception as e:
                logger.warning(f"[WARN] Gemini embedding provider failed: {e}. Falling back to local embedding.")
        else:
            logger.info("[EMBEDDINGS] GEMINI_API_KEY not configured. Using ChromaDefaultEmbeddingProvider for local offline embeddings.")

    return ChromaDefaultEmbeddingProvider()
