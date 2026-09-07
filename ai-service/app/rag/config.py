import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Base directories
RAG_MODULE_DIR = Path(__file__).resolve().parent
APP_DIR = RAG_MODULE_DIR.parent
AI_SERVICE_DIR = APP_DIR.parent

# Knowledge storage paths
KNOWLEDGE_DIR = Path(os.getenv("KNOWLEDGE_BASE_DIR", AI_SERVICE_DIR / "knowledge"))
PDFS_DIR = KNOWLEDGE_DIR / "pdfs"
PROCESSED_DIR = KNOWLEDGE_DIR / "processed"
METADATA_DIR = KNOWLEDGE_DIR / "metadata"
CHROMA_DIR = Path(os.getenv("CHROMA_PERSIST_DIR", KNOWLEDGE_DIR / "chroma_db"))

# Registry file for incremental ingestion
REGISTRY_FILE = METADATA_DIR / "ingestion_registry.json"

# Chroma collection
CHROMA_COLLECTION_NAME = os.getenv("CHROMA_COLLECTION_NAME", "nada_knowledge_base")

# Retrieval parameters
DEFAULT_TOP_K = int(os.getenv("TOP_K_RESULTS", "5"))
DEFAULT_SIMILARITY_THRESHOLD = float(os.getenv("SIMILARITY_THRESHOLD", "0.40"))

# Provider settings
AI_PROVIDER = os.getenv("AI_PROVIDER", "gemini").lower()
EMBEDDING_PROVIDER = os.getenv("EMBEDDING_PROVIDER", "gemini").lower()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY") or ""
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")
GEMINI_EMBEDDING_MODEL = os.getenv("GEMINI_EMBEDDING_MODEL", "text-embedding-004")

# Defaults for anti-doping attribution
DEFAULT_SOURCE = "NADA India"
DEFAULT_AUTHORITY = "NADA India / WADA International Standard 2026"

# Ensure runtime directories exist
for directory in [KNOWLEDGE_DIR, PDFS_DIR, PROCESSED_DIR, METADATA_DIR, CHROMA_DIR]:
    directory.mkdir(parents=True, exist_ok=True)
