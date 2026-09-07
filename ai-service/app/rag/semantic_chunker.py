import re
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any
from app.rag.pdf_extractor import ExtractedDocument, ExtractedPage

HEADING_PATTERN = re.compile(
    r"^(?:(?:ARTICLE|SECTION|RULE|CHAPTER|PART|MODULE)\s+[0-9IVXLCDM\.]+|[A-Z0-9\s,\-\:]{4,80}:?)$",
    re.MULTILINE
)


@dataclass
class DocumentChunk:
    chunk_id: str
    document: str
    page: int
    text: str
    source: str
    topic: Optional[str] = None
    chunk_index: int = 0
    version: Optional[str] = None
    effective_date: Optional[str] = None
    last_verified: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    source_url: Optional[str] = None
    character_count: int = 0
    word_count: int = 0
    metadata: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "chunk_id": self.chunk_id,
            "document": self.document,
            "page": self.page,
            "text": self.text,
            "source": self.source,
            "topic": self.topic or "General Anti-Doping Information",
            "chunk_index": self.chunk_index,
            "version": self.version or "2026.1",
            "effective_date": self.effective_date or "2026-01-01",
            "last_verified": self.last_verified,
            "source_url": self.source_url or "https://www.nadaindia.org/",
            "character_count": self.character_count,
            "word_count": self.word_count,
        }


class SemanticChunker:
    """
    Splits extracted document text into semantic chunks along headings, paragraphs,
    and list boundaries while strictly preserving page numbers and source metadata.
    """

    def __init__(
        self,
        target_chunk_size: int = 700,
        max_chunk_size: int = 1200,
        chunk_overlap: int = 120,
        min_chunk_size: int = 80
    ):
        self.target_chunk_size = target_chunk_size
        self.max_chunk_size = max_chunk_size
        self.chunk_overlap = chunk_overlap
        self.min_chunk_size = min_chunk_size

    def chunk_document(
        self,
        extracted_doc: ExtractedDocument,
        source: str = "NADA India",
        version: Optional[str] = None,
        effective_date: Optional[str] = None,
        source_url: Optional[str] = None
    ) -> List[DocumentChunk]:
        """Processes an extracted document into a list of semantic chunks."""
        chunks: List[DocumentChunk] = []
        doc_hash_prefix = extracted_doc.file_hash[:8] if extracted_doc.file_hash else "doc"
        global_chunk_idx = 0

        current_topic: Optional[str] = None

        for page in extracted_doc.pages:
            if not page.text or page.character_count < self.min_chunk_size:
                continue

            page_chunks = self._chunk_page(
                page=page,
                doc_name=extracted_doc.filename,
                doc_hash_prefix=doc_hash_prefix,
                initial_topic=current_topic,
                global_chunk_start=global_chunk_idx,
                source=source,
                version=version,
                effective_date=effective_date,
                source_url=source_url
            )

            for c in page_chunks:
                chunks.append(c)
                global_chunk_idx += 1
                if c.topic:
                    current_topic = c.topic

        return chunks

    def _chunk_page(
        self,
        page: ExtractedPage,
        doc_name: str,
        doc_hash_prefix: str,
        initial_topic: Optional[str],
        global_chunk_start: int,
        source: str,
        version: Optional[str],
        effective_date: Optional[str],
        source_url: Optional[str]
    ) -> List[DocumentChunk]:
        """Splits a single page's text into semantic chunks."""
        page_chunks: List[DocumentChunk] = []
        raw_paragraphs = [p.strip() for p in page.text.split("\n\n") if p.strip()]

        current_topic = initial_topic
        current_buffer: List[str] = []
        current_len = 0
        page_chunk_count = 0

        for para in raw_paragraphs:
            # Detect section heading
            is_heading = bool(
                HEADING_PATTERN.match(para)
                or (len(para) < 60 and (para.isupper() or para.endswith(":")))
            )

            if is_heading:
                current_topic = para.strip().rstrip(":")

            para_len = len(para)

            # If adding this paragraph exceeds maximum chunk size, flush current buffer
            if current_buffer and (current_len + para_len > self.target_chunk_size):
                chunk_text = "\n\n".join(current_buffer).strip()
                if len(chunk_text) >= self.min_chunk_size:
                    chunk_id = f"{doc_hash_prefix}_p{page.page_number}_c{page_chunk_count}"
                    page_chunks.append(DocumentChunk(
                        chunk_id=chunk_id,
                        document=doc_name,
                        page=page.page_number,
                        text=chunk_text,
                        source=source,
                        topic=current_topic,
                        chunk_index=global_chunk_start + page_chunk_count,
                        version=version,
                        effective_date=effective_date,
                        source_url=source_url,
                        character_count=len(chunk_text),
                        word_count=len(chunk_text.split())
                    ))
                    page_chunk_count += 1

                # Start new buffer with overlap from previous text if possible
                overlap_text = self._extract_overlap(chunk_text)
                if overlap_text and len(overlap_text) < para_len:
                    current_buffer = [overlap_text, para]
                    current_len = len(overlap_text) + para_len
                else:
                    current_buffer = [para]
                    current_len = para_len
            else:
                # If a single paragraph is oversized (> max_chunk_size), break by sentences
                if para_len > self.max_chunk_size:
                    sub_chunks = self._split_large_paragraph(para)
                    for sub in sub_chunks:
                        chunk_id = f"{doc_hash_prefix}_p{page.page_number}_c{page_chunk_count}"
                        page_chunks.append(DocumentChunk(
                            chunk_id=chunk_id,
                            document=doc_name,
                            page=page.page_number,
                            text=sub,
                            source=source,
                            topic=current_topic,
                            chunk_index=global_chunk_start + page_chunk_count,
                            version=version,
                            effective_date=effective_date,
                            source_url=source_url,
                            character_count=len(sub),
                            word_count=len(sub.split())
                        ))
                        page_chunk_count += 1
                    current_buffer = []
                    current_len = 0
                else:
                    current_buffer.append(para)
                    current_len += para_len

        # Flush remaining buffer
        if current_buffer:
            chunk_text = "\n\n".join(current_buffer).strip()
            if len(chunk_text) >= self.min_chunk_size:
                chunk_id = f"{doc_hash_prefix}_p{page.page_number}_c{page_chunk_count}"
                page_chunks.append(DocumentChunk(
                    chunk_id=chunk_id,
                    document=doc_name,
                    page=page.page_number,
                    text=chunk_text,
                    source=source,
                    topic=current_topic,
                    chunk_index=global_chunk_start + page_chunk_count,
                    version=version,
                    effective_date=effective_date,
                    source_url=source_url,
                    character_count=len(chunk_text),
                    word_count=len(chunk_text.split())
                ))

        return page_chunks

    def _extract_overlap(self, text: str) -> str:
        """Extracts trailing sentence or slice to maintain contextual continuity across chunks."""
        if not text or len(text) <= self.chunk_overlap:
            return ""
        tail = text[-self.chunk_overlap * 2:]
        sentences = re.split(r"(?<=[.?!])\s+", tail)
        if len(sentences) > 1:
            return sentences[-1].strip()
        return tail[-self.chunk_overlap:].strip()

    def _split_large_paragraph(self, text: str) -> List[str]:
        """Splits an exceptionally long paragraph along sentence boundaries."""
        sentences = re.split(r"(?<=[.?!])\s+", text)
        result = []
        curr = []
        curr_len = 0

        for s in sentences:
            s_len = len(s)
            if curr and (curr_len + s_len > self.target_chunk_size):
                result.append(" ".join(curr).strip())
                curr = [s]
                curr_len = s_len
            else:
                curr.append(s)
                curr_len += s_len

        if curr:
            result.append(" ".join(curr).strip())

        return result
