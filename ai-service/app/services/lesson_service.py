"""
PlayClean Source-Grounded Learning Module Service
Synthesizes verified educational modules directly from indexed WADA and NADA India regulatory PDFs.
Refuses generation if official evidence is insufficient or unavailable.
"""

import logging
from typing import Dict, Any, List, Optional
from app.rag.retriever import SemanticRetriever
from app.rag.vector_store import VectorStore

logger = logging.getLogger("PlayClean.LessonService")

TOPIC_QUERIES: Dict[str, Dict[str, Any]] = {
    "strict_liability": {
        "title": "Strict Liability Principle & Athlete Duty",
        "category": "strict_liability",
        "query": "strict liability principle athlete personal duty presence of prohibited substance article 2.1",
        "min_score": 0.40
    },
    "prohibited_list": {
        "title": "WADA Prohibited List & Substance Classes",
        "category": "prohibited_list",
        "query": "prohibited list substances methods at all times in-competition anabolic diuretics stimulants",
        "min_score": 0.40
    },
    "tue": {
        "title": "Therapeutic Use Exemptions (TUE) Protocol",
        "category": "tue",
        "query": "therapeutic use exemption TUE application procedure medical documentation ADAMS",
        "min_score": 0.40
    },
    "sample_collection": {
        "title": "Doping Control & Sample Collection Protocol",
        "category": "sample_collection",
        "query": "sample collection procedure doping control officer DCO witness urine blood bottle A bottle B",
        "min_score": 0.40
    },
    "testing_procedures": {
        "title": "In-Competition & Out-of-Competition Testing",
        "category": "testing_procedures",
        "query": "testing procedures in-competition out-of-competition selection notification chain of custody",
        "min_score": 0.40
    },
    "supplements": {
        "title": "Nutritional Supplement Risks & Contamination",
        "category": "supplements",
        "query": "nutritional supplement contamination risk strict liability third party testing batch testing",
        "min_score": 0.40
    },
    "whereabouts": {
        "title": "Athlete Whereabouts & Testing Pool Requirements",
        "category": "whereabouts",
        "query": "whereabouts requirements registered testing pool 60-minute window filing failure missed test",
        "min_score": 0.40
    },
    "sanctions": {
        "title": "Anti-Doping Rule Violations & Sanctions",
        "category": "sanctions",
        "query": "anti-doping rule violations sanctions ineligibility period results management",
        "min_score": 0.40
    }
}

DISCLAIMER_TEXT = (
    "Educational content strictly grounded in official WADA and NADA India regulatory standards. "
    "PlayClean does not provide individual medical clearance or declare any substance universally safe. "
    "Always consult qualified sports medicine physicians and your National Anti-Doping Organization before consuming any substance."
)


class GroundedLessonService:
    def __init__(self, retriever: Optional[SemanticRetriever] = None):
        self.retriever = retriever or SemanticRetriever()

    def get_grounded_lesson(self, topic_slug: str) -> Dict[str, Any]:
        """
        Retrieves grounded evidence from ChromaDB and compiles an authoritative learning module.
        If evidence is insufficient, returns is_available: False without hallucinating.
        """
        slug = topic_slug.lower().strip().replace("-", "_")
        topic_info = TOPIC_QUERIES.get(slug)

        if not topic_info:
            return {
                "topic_slug": slug,
                "title": slug.replace("_", " ").title(),
                "is_available": False,
                "reason": f"Unknown topic category '{topic_slug}'. No official curriculum registered.",
                "citations": [],
                "key_takeaways": [],
                "disclaimer": DISCLAIMER_TEXT
            }

        # Query vector database
        query_text = topic_info["query"]
        min_score = topic_info["min_score"]
        results = self.retriever.retrieve(
            query=query_text,
            top_k=4,
            min_score=min_score,
            topic_category=topic_info["category"]
        )

        # Fallback query without topic_category filter if initial filter was too restrictive
        if not results:
            results = self.retriever.retrieve(
                query=query_text,
                top_k=4,
                min_score=min_score
            )

        if not results:
            logger.warning(f"[LESSON] No official chunks passed score threshold {min_score} for topic '{slug}'")
            return {
                "topic_slug": slug,
                "title": topic_info["title"],
                "category": topic_info["category"],
                "is_available": False,
                "reason": "Official regulatory evidence not currently indexed above confidence threshold.",
                "citations": [],
                "key_takeaways": [],
                "disclaimer": DISCLAIMER_TEXT
            }

        # Collect unique citations
        citations = []
        seen_citations = set()
        for r in results:
            cit_key = (r["document"], r["page"])
            if cit_key not in seen_citations:
                seen_citations.add(cit_key)
                citations.append({
                    "document": r["document"],
                    "document_title": r.get("document_title", r["document"]),
                    "organization": r.get("organization", r["source"]),
                    "page": r["page"],
                    "official_citation": r.get("official_citation", f"{r['document']}, Page {r['page']}"),
                    "source_url": r.get("source_url", "https://www.nadaindia.org/"),
                    "score": r["score"]
                })

        # Synthesize key takeaways from retrieved passages
        takeaways = []
        for idx, r in enumerate(results[:4]):
            text = r["text"].strip()
            sentences = [s.strip() for s in text.split(". ") if len(s.strip()) > 30]
            lead_summary = sentences[0] if sentences else text[:150]
            if not lead_summary.endswith("."):
                lead_summary += "."

            # Extract an illustrative quote
            quote = sentences[1] if len(sentences) > 1 else lead_summary

            takeaways.append({
                "point_index": idx + 1,
                "summary": lead_summary,
                "grounding_quote": quote[:250],
                "source_document": r.get("document_title", r["document"]),
                "source_page": r["page"],
                "official_citation": r.get("official_citation", f"{r['document']}, Page {r['page']}"),
                "organization": r.get("organization", r["source"]),
                "confidence_score": r["score"]
            })

        return {
            "topic_slug": slug,
            "title": topic_info["title"],
            "category": topic_info["category"],
            "is_available": True,
            "citations_count": len(citations),
            "citations": citations,
            "key_takeaways": takeaways,
            "disclaimer": DISCLAIMER_TEXT
        }

    def list_available_topics(self) -> List[Dict[str, Any]]:
        """Lists all registered topics and their indexing availability status."""
        topic_list = []
        for slug, info in TOPIC_QUERIES.items():
            results = self.retriever.retrieve(query=info["query"], top_k=1, min_score=info["min_score"])
            is_avail = len(results) > 0
            topic_list.append({
                "slug": slug,
                "title": info["title"],
                "category": info["category"],
                "is_available": is_avail,
                "top_source": results[0].get("official_citation") if is_avail else None
            })
        return topic_list
