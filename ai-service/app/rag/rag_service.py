import logging
from typing import Any, Dict, List, Optional
from app.rag.config import DEFAULT_SIMILARITY_THRESHOLD, DEFAULT_TOP_K
from app.rag.llm import LLMProvider, get_llm_provider
from app.rag.retriever import SemanticRetriever

logger = logging.getLogger("PlayClean.RAGService")

SYSTEM_PROMPT = """You are the PlayClean Anti-Doping Education Assistant.
Your mission is to provide accurate, educational anti-doping guidance to athletes based strictly on official NADA India and WADA documentation.

STRICT GROUNDING DIRECTIVES:
1. Base your answer ONLY on the verified excerpts provided in the context below.
2. Do NOT invent rules, anti-doping regulations, substance categories, or test procedures.
3. Do NOT fabricate document names, page numbers, or citations.
4. NEVER claim that any supplement or medication is "100% safe" or "guaranteed clean". Under the principle of Strict Liability, athletes are solely responsible for substances in their bodies.
5. If the provided context does not contain enough information to answer the question with certainty, state explicitly:
   "I could not find sufficient verified information in the PlayClean knowledge base to answer this accurately."
6. Clearly cite the source document and page number(s) from the context.
7. You are an educational assistant, not a legal or medical authority. Distinguish verified rules from general guidance.
"""

INSUFFICIENT_INFO_MSG = "I could not find sufficient verified information in the PlayClean knowledge base to answer this accurately."


class RAGService:
    """
    Orchestrates semantic retrieval, grounded context assembly, and LLM question answering
    with strict anti-doping safety controls.
    """

    def __init__(
        self,
        retriever: Optional[SemanticRetriever] = None,
        llm: Optional[LLMProvider] = None,
        similarity_threshold: float = DEFAULT_SIMILARITY_THRESHOLD
    ):
        self.retriever = retriever or SemanticRetriever()
        self.llm = llm or get_llm_provider()
        self.similarity_threshold = similarity_threshold

    def answer_question(
        self,
        question: str,
        top_k: int = DEFAULT_TOP_K,
        min_score: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Processes an athlete's question through the grounded RAG pipeline:
        Query -> Semantic Retrieval -> Threshold Validation -> Context Assembly -> LLM Completion.
        """
        threshold = min_score if min_score is not None else self.similarity_threshold
        cleaned_question = question.strip()

        if not cleaned_question:
            return {
                "answer": "Please provide a valid anti-doping question.",
                "sources": [],
                "grounded": False
            }

        # 1. Semantic retrieval of official NADA passages
        chunks = self.retriever.retrieve(
            query=cleaned_question,
            top_k=top_k,
            min_score=threshold
        )

        # 2. Safety check: Insufficient knowledge refusal
        if not chunks:
            logger.info(f"[RAG] No relevant knowledge found above threshold ({threshold}) for query: '{cleaned_question}'")
            return {
                "answer": INSUFFICIENT_INFO_MSG,
                "sources": [],
                "grounded": False
            }

        # 3. Assemble verified context block
        context_parts = []
        unique_sources = []
        seen_source_keys = set()

        for i, c in enumerate(chunks, 1):
            source_key = f"{c['document']}_p{c['page']}"
            if source_key not in seen_source_keys:
                seen_source_keys.add(source_key)
                unique_sources.append({
                    "document": c["document"],
                    "page": c["page"],
                    "source": c["source"]
                })

            context_parts.append(
                f"[Source Passage {i} | Document: {c['document']} | Page: {c['page']} | Topic: {c['topic']}]\n"
                f"{c['text']}"
            )

        context_str = "\n\n---\n\n".join(context_parts)

        # 4. Construct grounded user prompt
        user_prompt = (
            f"Verified Official NADA India Documentation Excerpts:\n\n"
            f"{context_str}\n\n"
            f"Athlete Question: {cleaned_question}\n\n"
            f"Provide a clear, accurate, and educational answer grounded strictly in the excerpts above. "
            f"Cite the document name and page number for each point."
        )

        # 5. Generate completion using LLM
        try:
            raw_answer = self.llm.generate(
                prompt=user_prompt,
                system_prompt=SYSTEM_PROMPT
            )
            answer = raw_answer if raw_answer else INSUFFICIENT_INFO_MSG
        except Exception as e:
            logger.error(f"[ERROR] LLM generation failed: {e}")
            # Fallback directly to verified excerpts summary
            summary = "\n\n".join([f"• ({c['document']}, Page {c['page']}): {c['text'][:200]}..." for c in chunks[:3]])
            answer = f"Official NADA India records state:\n\n{summary}"

        return {
            "answer": answer,
            "sources": unique_sources,
            "grounded": True
        }
