"""
PlayClean RAG Knowledge Base Inspector CLI
Outputs:
- Indexed documents
- Total chunks and chunk counts per document
- Source metadata quality summary
- Vector store collection health
- Quick retrieval verification against 5 core anti-doping topics
"""

import sys
import json
from app.rag.vector_store import VectorStore
from app.rag.retriever import SemanticRetriever

CORE_VERIFICATION_TOPICS = [
    {
        "domain": "Strict Liability",
        "query": "What is strict liability principle in anti-doping and athlete duty?"
    },
    {
        "domain": "Prohibited List",
        "query": "What substances and methods are prohibited at all times in and out of competition?"
    },
    {
        "domain": "Therapeutic Use Exemptions (TUE)",
        "query": "How does an athlete apply for a Therapeutic Use Exemption (TUE) before competition?"
    },
    {
        "domain": "Sample Collection & Doping Control",
        "query": "What is the urine and blood sample collection procedure during doping control?"
    },
    {
        "domain": "Medicine & Supplement Risk",
        "query": "Why are nutritional supplements risky and can they cause inadvertent doping violations?"
    }
]


def inspect_rag():
    print("=" * 78)
    print("         PLAYCLEAN RAG KNOWLEDGE BASE INSPECTOR")
    print("=" * 78)

    try:
        vector_store = VectorStore()
        retriever = SemanticRetriever(vector_store=vector_store)
        stats = vector_store.get_stats()
    except Exception as e:
        print(f"[ERROR] Failed to initialize Vector Store: {e}")
        sys.exit(1)

    print(f"\n[1] Vector Store Collection Health:")
    print(f"    - Collection Name:   {stats.get('collection_name')}")
    print(f"    - Storage Directory: {stats.get('persist_dir')}")
    print(f"    - Total Chunks:      {stats.get('total_chunks')}")
    print(f"    - Total Documents:   {stats.get('total_documents')}")

    print(f"\n[2] Document Breakdown:")
    doc_counts = stats.get("document_counts", {})
    if doc_counts:
        print(f"    {'Document Name':<50} | {'Chunks Indexed':>14}")
        print("    " + "-" * 67)
        for doc, count in sorted(doc_counts.items(), key=lambda x: x[1], reverse=True):
            print(f"    {doc:<50} | {count:>14}")
    else:
        print("    No documents currently indexed.")

    print(f"\n[3] Topic Category Distribution:")
    topic_counts = stats.get("topic_counts", {})
    if topic_counts:
        print(f"    {'Topic Category':<30} | {'Chunks':>8}")
        print("    " + "-" * 41)
        for topic, count in sorted(topic_counts.items(), key=lambda x: x[1], reverse=True):
            print(f"    {topic:<30} | {count:>8}")

    print(f"\n[4] Publishing Organization Breakdown:")
    org_counts = stats.get("organization_counts", {})
    if org_counts:
        print(f"    {'Authority / Organization':<45} | {'Chunks':>8}")
        print("    " + "-" * 56)
        for org, count in sorted(org_counts.items(), key=lambda x: x[1], reverse=True):
            print(f"    {org:<45} | {count:>8}")

    print(f"\n[5] Core Domain Retrieval Verification (Top-1 Match Test):")
    print("-" * 75)

    all_passed = True
    for test in CORE_VERIFICATION_TOPICS:
        domain = test["domain"]
        query = test["query"]
        results = retriever.retrieve(query, top_k=1, min_score=0.20)

        if results:
            top_result = results[0]
            score = top_result["score"]
            doc = top_result.get("document_title") or top_result["document"]
            page = top_result["page"]
            citation = top_result.get("official_citation", f"{doc}, Page {page}")
            preview = (top_result["text"][:120] + "...").replace("\n", " ")

            print(f"[PASS] Domain: {domain}")
            print(f"       Query:    \"{query}\"")
            print(f"       Score:    {score:.4f}")
            print(f"       Citation: {citation}")
            print(f"       Preview:  {preview}\n")
        else:
            all_passed = False
            print(f"[FAIL] Domain: {domain}")
            print(f"       Query:    \"{query}\"")
            print(f"       Status:   NO GROUNDED PASSAGES FOUND ABOVE THRESHOLD\n")

    print("=" * 75)
    if all_passed and stats.get("total_chunks", 0) > 0:
        print(" HEALTH CHECK RESULT: HEALTHY & GROUNDED")
    else:
        print(" HEALTH CHECK RESULT: INCOMPLETE OR LOW RETRIEVAL CONFIDENCE")
    print("=" * 75)


if __name__ == "__main__":
    inspect_rag()
