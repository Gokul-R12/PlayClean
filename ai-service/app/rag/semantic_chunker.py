import hashlib
import re
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Dict, List, Optional, Any, Set
from app.rag.pdf_extractor import ExtractedDocument, ExtractedPage

HEADING_PATTERN = re.compile(
    r"^(?:(?:ARTICLE|SECTION|RULE|CHAPTER|PART|MODULE)\s+[0-9IVXLCDM\.]+|[A-Z0-9\s,\-\:]{4,80}:?)$",
    re.MULTILINE
)

TOPIC_KEYWORDS: Dict[str, List[str]] = {
    "strict_liability": [
        "strict liability", "personal duty", "utmost caution", "presence of a prohibited substance",
        "athlete's duty", "negligence", "fault", "article 2.1", "no fault", "no significant fault"
    ],
    "prohibited_list": [
        "prohibited list", "s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9",
        "m1", "m2", "m3", "anabolic", "stimulant", "beta-2", "diuretic", "cannabinoid",
        "peptide hormone", "specified substance", "growth hormone", "erythropoietin", "epo"
    ],
    "tue": [
        "therapeutic use exemption", "tue", "adams", "tuec", "medical need", "retroactive tue",
        "istue", "international standard for therapeutic use", "medical documentation", "physician"
    ],
    "testing_procedures": [
        "testing", "in-competition", "out-of-competition", "doping control", "sample collection",
        "urine sample", "blood sample", "dco", "chaperone", "doping control officer", "chain of custody",
        "sealed sample", "split sample", "a sample", "b sample", "notified", "selection for testing"
    ],
    "sample_collection": [
        "sample collection", "partial sample", "vessel", "a bottle", "b bottle", "specific gravity",
        "witnessed", "doping control form", "dcf", "collection equipment", "security sealed"
    ],
    "whereabouts": [
        "whereabouts", "testing pool", "registered testing pool", "rtp", "60-minute", "filing failure",
        "missed test", "adams whereabouts", "quarterly whereabouts"
    ],
    "supplements": [
        "supplement", "nutritional supplement", "contamination", "ayurvedic", "herbal",
        "batch testing", "third-party", "cross-contamination", "label warning", "dietary supplement"
    ],
    "sanctions": [
        "ineligibility", "disqualification", "suspension", "provisional suspension",
        "financial consequence", "results management", "anti-doping rule violation", "adrv"
    ]
}


def detect_topic_category(text: str, default_topics: Optional[List[str]] = None) -> str:
    """Detects canonical topic category based on keyword scoring."""
    lower_text = text.lower()
    scores: Dict[str, int] = {}
    for category, keywords in TOPIC_KEYWORDS.items():
        score = sum(lower_text.count(kw) for kw in keywords)
        if score > 0:
            scores[category] = score
    if scores:
        return max(scores, key=scores.get)
    if default_topics:
        for t in default_topics:
            if t in TOPIC_KEYWORDS:
                return t
    return "general"


@dataclass
class DocumentChunk:
    chunk_id: str
    document: str
    page: int
    text: str
    source: str
    document_title: str = ""
    organization: str = ""
    topic: Optional[str] = None
    topic_category: str = "general"
    chunk_index: int = 0
    version: Optional[str] = None
    effective_date: Optional[str] = None
    last_verified: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    source_url: Optional[str] = None
    official_citation: Optional[str] = None
    character_count: int = 0
    word_count: int = 0
    content_hash: str = ""
    metadata: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "chunk_id": self.chunk_id,
            "document": self.document,
            "document_title": self.document_title or self.document,
            "organization": self.organization or self.source,
            "page": self.page,
            "text": self.text,
            "source": self.source,
            "topic": self.topic or "General Anti-Doping Information",
            "topic_category": self.topic_category or "general",
            "chunk_index": self.chunk_index,
            "version": self.version or "2026.1",
            "effective_date": self.effective_date or "2026-01-01",
            "last_verified": self.last_verified,
            "source_url": self.source_url or "https://www.nadaindia.org/",
            "official_citation": self.official_citation or f"{self.document}, Page {self.page}",
            "character_count": self.character_count,
            "word_count": self.word_count,
            "content_hash": self.content_hash,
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
        source: Optional[str] = None,
        version: Optional[str] = None,
        effective_date: Optional[str] = None,
        source_url: Optional[str] = None
    ) -> List[DocumentChunk]:
        """Processes an extracted document into a list of semantic chunks."""
        chunks: List[DocumentChunk] = []
        doc_hash_prefix = extracted_doc.file_hash[:8] if extracted_doc.file_hash else "doc"
        global_chunk_idx = 0

        # Authoritative metadata from document or defaults
        meta = extracted_doc.metadata or {}
        doc_title = meta.get("title") or extracted_doc.filename.replace(".pdf", "")
        organization = meta.get("organization") or meta.get("author") or "NADA India"
        doc_source = source or meta.get("source") or "NADA India"
        doc_effective_date = effective_date or meta.get("effective_date") or "2026-01-01"
        doc_source_url = source_url or meta.get("source_url") or "https://www.nadaindia.org/"
        official_citation_base = meta.get("official_citation") or doc_title
        primary_topics = meta.get("primary_topics") or []

        seen_content_hashes: Set[str] = set()
        current_topic: Optional[str] = None

        for page in extracted_doc.pages:
            if not page.text or page.character_count < self.min_chunk_size:
                continue

            page_chunks = self._chunk_page(
                page=page,
                doc_name=extracted_doc.filename,
                doc_hash_prefix=doc_hash_prefix,
                doc_title=doc_title,
                organization=organization,
                official_citation_base=official_citation_base,
                primary_topics=primary_topics,
                initial_topic=current_topic,
                global_chunk_start=global_chunk_idx,
                source=doc_source,
                version=version,
                effective_date=doc_effective_date,
                source_url=doc_source_url,
                seen_content_hashes=seen_content_hashes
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
        doc_title: str,
        organization: str,
        official_citation_base: str,
        primary_topics: List[str],
        initial_topic: Optional[str],
        global_chunk_start: int,
        source: str,
        version: Optional[str],
        effective_date: Optional[str],
        source_url: Optional[str],
        seen_content_hashes: Set[str]
    ) -> List[DocumentChunk]:
        """Splits a single page's text into semantic chunks."""
        page_chunks: List[DocumentChunk] = []
        raw_paragraphs = [p.strip() for p in page.text.split("\n\n") if p.strip()]

        current_topic = initial_topic
        current_buffer: List[str] = []
        current_len = 0
        page_chunk_count = 0

        def _make_chunk(text: str) -> Optional[DocumentChunk]:
            nonlocal page_chunk_count
            c_text = text.strip()
            if len(c_text) < self.min_chunk_size:
                return None
            c_hash = hashlib.sha256(c_text.encode("utf-8")).hexdigest()
            if c_hash in seen_content_hashes:
                return None
            seen_content_hashes.add(c_hash)

            topic_cat = detect_topic_category(c_text, default_topics=primary_topics)
            citation = f"{official_citation_base}, Page {page.page_number}"
            chunk_id = f"{doc_hash_prefix}_p{page.page_number}_c{page_chunk_count}"

            chunk = DocumentChunk(
                chunk_id=chunk_id,
                document=doc_name,
                document_title=doc_title,
                organization=organization,
                page=page.page_number,
                text=c_text,
                source=source,
                topic=current_topic or topic_cat.replace("_", " ").title(),
                topic_category=topic_cat,
                chunk_index=global_chunk_start + page_chunk_count,
                version=version,
                effective_date=effective_date,
                source_url=source_url,
                official_citation=citation,
                character_count=len(c_text),
                word_count=len(c_text.split()),
                content_hash=c_hash
            )
            page_chunk_count += 1
            return chunk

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
                chk = _make_chunk(chunk_text)
                if chk:
                    page_chunks.append(chk)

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
                        chk = _make_chunk(sub)
                        if chk:
                            page_chunks.append(chk)
                    current_buffer = []
                    current_len = 0
                else:
                    current_buffer.append(para)
                    current_len += para_len

        # Flush remaining buffer
        if current_buffer:
            chunk_text = "\n\n".join(current_buffer).strip()
            chk = _make_chunk(chunk_text)
            if chk:
                page_chunks.append(chk)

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
