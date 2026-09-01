import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any

from app.services.quiz_generator import generate_personalized_question
from app.services.gap_analyzer import analyze_knowledge_gaps
from app.rag.wada_knowledge_base import retrieve_grounded_context

app = FastAPI(
    title="PlayClean AI Service",
    description="Grounded RAG Anti-Doping Quiz, Scenario, and Knowledge Gap Recommendation Engine",
    version="1.0.0"
)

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

@app.get("/")
def read_root():
    return {
        "status": "ONLINE",
        "service": "PlayClean AI Engine",
        "grounding": "WADA/NADA International Standard 2026",
        "version": "1.0.0"
    }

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

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
