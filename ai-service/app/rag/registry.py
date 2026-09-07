import json
import logging
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional
from app.rag.config import REGISTRY_FILE

logger = logging.getLogger("PlayClean.Registry")


class IngestionRegistry:
    """
    Manages deterministic document hashing and incremental ingestion tracking.
    Stored at knowledge/metadata/ingestion_registry.json.
    """

    def __init__(self, registry_file: Optional[Path] = None):
        self.file_path = Path(registry_file or REGISTRY_FILE)
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        self.data: Dict[str, Any] = self._load()

    def _load(self) -> Dict[str, Any]:
        """Loads registry from disk or initializes an empty registry."""
        if not self.file_path.exists():
            return {
                "version": "1.0.0",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "last_updated": datetime.now(timezone.utc).isoformat(),
                "documents": {}
            }
        try:
            with open(self.file_path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception as e:
            logger.warning(f"[WARN] Error reading registry file '{self.file_path}': {e}. Initializing fresh registry.")
            return {
                "version": "1.0.0",
                "created_at": datetime.now(timezone.utc).isoformat(),
                "last_updated": datetime.now(timezone.utc).isoformat(),
                "documents": {}
            }

    def save(self) -> None:
        """Persists registry to disk."""
        self.data["last_updated"] = datetime.now(timezone.utc).isoformat()
        try:
            with open(self.file_path, "w", encoding="utf-8") as f:
                json.dump(self.data, f, indent=2, ensure_ascii=False)
        except Exception as e:
            logger.error(f"[ERROR] Failed to save ingestion registry to '{self.file_path}': {e}")

    def is_document_unchanged(self, filename: str, file_hash: str) -> bool:
        """
        Returns True if the document has already been ingested with the identical SHA-256 hash.
        """
        doc = self.data["documents"].get(filename)
        if not doc:
            return False
        return doc.get("file_hash") == file_hash and doc.get("status") == "INGESTED"

    def register_document(
        self,
        filename: str,
        file_hash: str,
        total_pages: int,
        chunk_count: int,
        chunk_ids: List[str],
        metadata: Optional[Dict[str, Any]] = None,
        status: str = "INGESTED"
    ) -> None:
        """Records or updates a document in the registry."""
        now = datetime.now(timezone.utc).isoformat()
        existing = self.data["documents"].get(filename, {})
        first_ingested = existing.get("first_ingested", now)

        self.data["documents"][filename] = {
            "filename": filename,
            "file_hash": file_hash,
            "total_pages": total_pages,
            "chunk_count": chunk_count,
            "chunk_ids": chunk_ids,
            "first_ingested": first_ingested,
            "last_ingested": now,
            "status": status,
            "metadata": metadata or {}
        }
        self.save()

    def remove_document(self, filename: str) -> Optional[Dict[str, Any]]:
        """Removes a document entry from the registry."""
        doc = self.data["documents"].pop(filename, None)
        if doc:
            self.save()
        return doc

    def get_document(self, filename: str) -> Optional[Dict[str, Any]]:
        """Retrieves registry metadata for a document."""
        return self.data["documents"].get(filename)

    def get_all_registered_filenames(self) -> List[str]:
        """Returns all document filenames currently in registry."""
        return list(self.data["documents"].keys())

    def get_deleted_documents(self, current_filenames: List[str]) -> List[str]:
        """Returns list of documents that exist in registry but are absent from disk."""
        current_set = set(current_filenames)
        registered_set = set(self.data["documents"].keys())
        return list(registered_set - current_set)

    def get_summary(self) -> Dict[str, Any]:
        """Returns summary metrics."""
        docs = self.data["documents"]
        total_chunks = sum(d.get("chunk_count", 0) for d in docs.values())
        return {
            "total_registered_documents": len(docs),
            "total_registered_chunks": total_chunks,
            "last_updated": self.data.get("last_updated"),
            "documents": list(docs.keys())
        }
