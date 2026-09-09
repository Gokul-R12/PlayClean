import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List

from app.services.quiz_generator import generate_personalized_question, GroundedQuizGenerator
from app.services.lesson_service import GroundedLessonService
from app.services.gap_analyzer import analyze_knowledge_gaps
from app.rag.wada_knowledge_base import retrieve_grounded_context
from app.rag.retriever import SemanticRetriever
from app.rag.rag_service import RAGService
from app.rag.vector_store import VectorStore
from app.rag.registry import IngestionRegistry

app = FastAPI(
    title="PlayClean AI Service",
    description="Grounded RAG Anti-Doping Quiz, Scenario, and Knowledge Engine",
    version="1.0.0"
)

# Shared RAG singletons
_retriever: Optional[SemanticRetriever] = None
_rag_service: Optional[RAGService] = None
_vector_store: Optional[VectorStore] = None
_registry: Optional[IngestionRegistry] = None
_lesson_service: Optional[GroundedLessonService] = None
_quiz_generator: Optional[GroundedQuizGenerator] = None

def get_retriever() -> SemanticRetriever:
    global _retriever
    if _retriever is None:
        _retriever = SemanticRetriever()
    return _retriever

def get_lesson_service() -> GroundedLessonService:
    global _lesson_service
    if _lesson_service is None:
        _lesson_service = GroundedLessonService(retriever=get_retriever())
    return _lesson_service

def get_quiz_generator() -> GroundedQuizGenerator:
    global _quiz_generator
    if _quiz_generator is None:
        _quiz_generator = GroundedQuizGenerator(retriever=get_retriever())
    return _quiz_generator

def get_rag_service() -> RAGService:
    global _rag_service
    if _rag_service is None:
        _rag_service = RAGService(retriever=get_retriever())
    return _rag_service

def get_vector_store() -> VectorStore:
    global _vector_store
    if _vector_store is None:
        _vector_store = VectorStore()
    return _vector_store

def get_registry() -> IngestionRegistry:
    global _registry
    if _registry is None:
        _registry = IngestionRegistry()
    return _registry


class QuizGenRequest(BaseModel):
    sport: str = "Athletics"
    athlete_level: str = "State"
    weak_topic: Optional[str] = None
    difficulty: str = "MEDIUM"

class GapAnalysisRequest(BaseModel):
    athlete_id: str
    medicine_safety: int = 70
    tue: int = 60
    testing: int = 75
    prohibited_substances: int = 65

class KnowledgeSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, description="Search query")
    top_k: int = Field(default=5, ge=1, le=20, description="Max passages to return")
    min_score: Optional[float] = Field(default=None, ge=0.0, le=1.0, description="Minimum similarity threshold")

class GroundedQuizRequest(BaseModel):
    topic: Optional[str] = None
    topic_category: Optional[str] = None
    difficulty: str = "MEDIUM"
    sport: Optional[str] = None

class AIAskRequest(BaseModel):
    question: str = Field(..., min_length=1, description="Athlete anti-doping question")
    top_k: int = Field(default=5, ge=1, le=20)
    min_score: Optional[float] = Field(default=None, ge=0.0, le=1.0)


@app.get("/")
def read_root():
    vs = get_vector_store()
    stats = vs.get_stats()
    return {
        "status": "ONLINE",
        "service": "PlayClean AI Engine",
        "grounding": "WADA/NADA International Standard 2026",
        "version": "1.0.0",
        "knowledge_base": {
            "total_chunks": stats["total_chunks"],
            "total_documents": stats["total_documents"],
            "documents": stats["documents"]
        }
    }

# ==========================================
# RAG KNOWLEDGE ENDPOINTS
# ==========================================

@app.post("/api/knowledge/search")
def search_knowledge(req: KnowledgeSearchRequest):
    """
    Semantic vector search against official NADA India knowledge base.
    Returns ranked passages with document and page metadata.
    """
    try:
        retriever = get_retriever()
        results = retriever.retrieve(
            query=req.query,
            top_k=req.top_k,
            min_score=req.min_score
        )
        return {
            "query": req.query,
            "results": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Knowledge search failed: {str(e)}")

@app.post("/api/ai/ask")
def ask_grounded_ai(req: AIAskRequest):
    """
    Grounded anti-doping question answering using official NADA India knowledge.
    Strictly refuses to answer or fabricate if retrieved knowledge is insufficient.
    """
    try:
        rag = get_rag_service()
        response = rag.answer_question(
            question=req.question,
            top_k=req.top_k,
            min_score=req.min_score
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI QA failed: {str(e)}")

@app.get("/api/knowledge/stats")
def knowledge_stats():
    """Returns vector store and ingestion registry statistics."""
    try:
        vs = get_vector_store()
        reg = get_registry()
        return {
            "success": True,
            "vector_store": vs.get_stats(),
            "registry": reg.get_summary()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch stats: {str(e)}")

# ==========================================
# EXISTING SERVICES (PRESERVED)
# ==========================================

@app.post("/api/ai/generate-quiz")
def generate_quiz(req: QuizGenRequest):
    try:
        question = generate_personalized_question(
            sport=req.sport,
            athlete_level=req.athlete_level,
            weak_topic=req.weak_topic,
            difficulty=req.difficulty
        )
        return {"success": True, "quiz": question}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/ai/analyze-gap")
def analyze_gap(req: GapAnalysisRequest):
    try:
        result = analyze_knowledge_gaps(req.dict())
        return {"success": True, "analysis": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/ai/grounded-facts")
def grounded_facts(topic: str = "Strict Liability", sport: str = "Athletics"):
    facts = retrieve_grounded_context(topic, sport)
    return {"success": True, "data": facts}

# ==========================================
# SOURCE-GROUNDED RAG LEARNING & QUIZ PIPELINE
# ==========================================

@app.get("/api/ai/grounded-modules")
def list_grounded_modules():
    """Lists all registered curriculum modules and their grounding availability."""
    try:
        svc = get_lesson_service()
        return {"success": True, "modules": svc.list_available_topics()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/ai/grounded-module/{topic_slug}")
def get_grounded_module(topic_slug: str):
    """
    Returns an authoritative learning module synthesized directly from official WADA/NADA PDFs.
    Returns is_available: False if evidence is insufficient, refusing to hallucinate.
    """
    try:
        svc = get_lesson_service()
        lesson = svc.get_grounded_lesson(topic_slug)
        return {"success": True, "module": lesson}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/ai/generate-grounded-quiz")
def generate_grounded_quiz(req: GroundedQuizRequest):
    """
    Generates a scenario-based anti-doping quiz question directly grounded in official PDFs.
    Includes exact citation, document name, page number, and verbatim grounding quote.
    """
    try:
        gen = get_quiz_generator()
        cat = req.topic_category or req.topic
        question = gen.generate_quiz_question(
            topic_category=cat,
            difficulty=req.difficulty,
            sport=req.sport
        )
        return {"success": True, "question": question}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate grounded quiz: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

