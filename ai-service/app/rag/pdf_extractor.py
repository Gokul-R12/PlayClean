import hashlib
import logging
import re
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from pathlib import Path
from typing import Dict, List, Optional, Any
import pymupdf

logger = logging.getLogger("PlayClean.PDFExtractor")
if not logger.handlers:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")


class OCRExtractor(ABC):
    """Abstract interface for Optical Character Recognition (OCR) fallback."""
    @abstractmethod
    def extract_text_from_image(self, image_bytes: bytes) -> str:
        """Extract text from a raster image or scanned PDF page."""
        pass


class DefaultOCRExtractor(OCRExtractor):
    """
    Default OCR adapter fallback.
    Can be configured or extended with Tesseract/EasyOCR/Cloud OCR without breaking extraction pipeline.
    """
    def __init__(self):
        self._ocr_available = False

    def extract_text_from_image(self, image_bytes: bytes) -> str:
        logger.warning("[OCR] OCR engine hook invoked. PyTesseract / Cloud OCR adapter not active in baseline environment.")
        return ""


@dataclass
class ExtractedPage:
    page_number: int
    text: str
    character_count: int
    word_count: int
    is_scanned_likely: bool = False


@dataclass
class ExtractedDocument:
    filename: str
    file_path: str
    file_hash: str
    pages: List[ExtractedPage] = field(default_factory=list)
    total_pages: int = 0
    total_characters: int = 0
    metadata: Dict[str, Any] = field(default_factory=dict)
    is_empty_or_scanned: bool = False
    error: Optional[str] = None


class PDFExtractor:
    """Robust PDF text extractor using PyMuPDF with clean formatting and quality checks."""

    def __init__(self, ocr_extractor: Optional[OCRExtractor] = None, min_char_threshold: int = 30):
        self.ocr_extractor = ocr_extractor or DefaultOCRExtractor()
        self.min_char_threshold = min_char_threshold

    @staticmethod
    def calculate_file_hash(file_path: Path) -> str:
        """Computes SHA-256 hash for deterministic change tracking."""
        hasher = hashlib.sha256()
        with open(file_path, "rb") as f:
            while chunk := f.read(65536):
                hasher.update(chunk)
        return hasher.hexdigest()

    @staticmethod
    def clean_text(raw_text: str) -> str:
        """
        Cleans unnecessary whitespace while preserving paragraph breaks,
        headings, and bullet/numbered lists.
        """
        if not raw_text:
            return ""

        # Normalize non-breaking spaces and line separators
        text = raw_text.replace("\u00a0", " ").replace("\r\n", "\n").replace("\r", "\n")

        # Replace excessive horizontal whitespace (tabs and multiple spaces) with a single space
        text = re.sub(r"[ \t]+", " ", text)

        # Preserve paragraph structure: collapse 3+ newlines into 2
        text = re.sub(r"\n\s*\n\s*\n+", "\n\n", text)

        # Clean trailing spaces from each line
        lines = [line.strip() for line in text.split("\n")]
        cleaned = "\n".join(lines)

        return cleaned.strip()

    def extract(self, file_path: Path) -> ExtractedDocument:
        """Extracts text page-by-page from a PDF file."""
        path = Path(file_path)
        filename = path.name

        if not path.exists():
            error_msg = f"PDF file does not exist: {path}"
            logger.error(f"[ERROR] {error_msg}")
            return ExtractedDocument(filename=filename, file_path=str(path), file_hash="", error=error_msg)

        if path.suffix.lower() != ".pdf":
            error_msg = f"Unsupported file extension for PDF extraction: {path.suffix}"
            logger.error(f"[ERROR] {error_msg}")
            return ExtractedDocument(filename=filename, file_path=str(path), file_hash="", error=error_msg)

        file_hash = self.calculate_file_hash(path)

        try:
            doc = pymupdf.open(str(path))
        except Exception as e:
            error_msg = f"Could not open PDF file with PyMuPDF: {e}"
            logger.error(f"[ERROR] {error_msg}")
            return ExtractedDocument(filename=filename, file_path=str(path), file_hash=file_hash, error=error_msg)

        total_pages = len(doc)
        pages: List[ExtractedPage] = []
        total_chars = 0
        scanned_pages_count = 0

        # Read native PDF metadata and authoritative document metadata
        from app.rag.document_metadata import get_document_metadata
        official_meta = get_document_metadata(filename)

        pdf_meta = doc.metadata or {}
        doc_metadata = {
            "title": official_meta.get("title") or pdf_meta.get("title") or filename.replace(".pdf", ""),
            "short_title": official_meta.get("short_title") or filename.replace(".pdf", ""),
            "author": official_meta.get("organization") or pdf_meta.get("author") or "NADA India",
            "organization": official_meta.get("organization") or "National Anti-Doping Agency India (NADA)",
            "subject": pdf_meta.get("subject"),
            "keywords": pdf_meta.get("keywords"),
            "creator": pdf_meta.get("creator"),
            "creation_date": pdf_meta.get("creationDate"),
            "mod_date": pdf_meta.get("modDate"),
            "total_pages": total_pages,
            "source": official_meta.get("source") or "NADA India",
            "authority": official_meta.get("authority") or "NADA India / WADA International Standard",
            "effective_date": official_meta.get("effective_date") or "2026-01-01",
            "publication_date": official_meta.get("publication_date") or "2026-01-01",
            "source_url": official_meta.get("source_url") or "https://www.nadaindia.org/",
            "official_citation": official_meta.get("official_citation") or f"Official Anti-Doping Document ({filename})",
            "primary_topics": official_meta.get("primary_topics") or ["general"],
            "document": filename,
        }

        for page_idx in range(total_pages):
            page_num = page_idx + 1
            try:
                page = doc[page_idx]
                raw_text = page.get_text("text") or ""
                cleaned_text = self.clean_text(raw_text)

                char_count = len(cleaned_text)
                word_count = len(cleaned_text.split())
                is_scanned = char_count < self.min_char_threshold

                if is_scanned:
                    scanned_pages_count += 1
                    # Attempt OCR fallback hook if page is empty/scanned and OCR engine is active
                    if getattr(self.ocr_extractor, "_ocr_available", False):
                        pix = page.get_pixmap()
                        ocr_text = self.ocr_extractor.extract_text_from_image(pix.tobytes())
                        if ocr_text:
                            cleaned_text = self.clean_text(ocr_text)
                            char_count = len(cleaned_text)
                            word_count = len(cleaned_text.split())
                            is_scanned = False

                pages.append(ExtractedPage(
                    page_number=page_num,
                    text=cleaned_text,
                    character_count=char_count,
                    word_count=word_count,
                    is_scanned_likely=is_scanned
                ))
                total_chars += char_count

            except Exception as page_err:
                logger.warning(f"[WARN] Error reading page {page_num} of '{filename}': {page_err}")
                pages.append(ExtractedPage(
                    page_number=page_num,
                    text="",
                    character_count=0,
                    word_count=0,
                    is_scanned_likely=True
                ))

        doc.close()

        is_empty_or_scanned = total_chars < 50
        if is_empty_or_scanned:
            logger.warning(
                f"[WARN] PDF '{filename}' contains almost no extractable text ({total_chars} total chars). "
                f"Likely a scanned/image document. Requires OCR processing."
            )

        logger.info(f"[INGEST] Extracted {total_pages} pages ({total_chars} characters) from '{filename}'")

        return ExtractedDocument(
            filename=filename,
            file_path=str(path),
            file_hash=file_hash,
            pages=pages,
            total_pages=total_pages,
            total_characters=total_chars,
            metadata=doc_metadata,
            is_empty_or_scanned=is_empty_or_scanned
        )

    def discover_pdfs(self, directory: Path) -> List[Path]:
        """Recursively discovers all .pdf files in the target directory."""
        dir_path = Path(directory)
        if not dir_path.exists():
            return []
        pdf_files = sorted([p for p in dir_path.rglob("*.pdf") if p.is_file()])
        return pdf_files
