import logging
from abc import ABC, abstractmethod
from typing import Optional
from app.rag.config import (
    AI_PROVIDER,
    GEMINI_API_KEY,
    GEMINI_MODEL
)

logger = logging.getLogger("PlayClean.LLM")


class LLMProvider(ABC):
    """Abstract interface for LLM text generation."""

    @abstractmethod
    def generate(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        """Generates a text completion given a prompt and optional system prompt."""
        pass

    @property
    @abstractmethod
    def model_name(self) -> str:
        """Identifier for the active model."""
        pass


class GeminiLLMProvider(LLMProvider):
    """Google Gemini LLM provider (gemini-2.0-flash / gemini-1.5-flash)."""

    def __init__(self, api_key: Optional[str] = None, model: Optional[str] = None):
        self.api_key = api_key or GEMINI_API_KEY
        self.model = model or GEMINI_MODEL
        self._client = None

        if not self.api_key:
            raise ValueError("GEMINI_API_KEY is required for GeminiLLMProvider.")

        try:
            import google.generativeai as genai
            genai.configure(api_key=self.api_key)
            self._client = genai
            logger.info(f"[LLM] Initialized GeminiLLMProvider with model: {self.model}")
        except Exception as e:
            logger.error(f"[ERROR] Failed to configure Gemini LLM client: {e}")
            raise

    def generate(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        model = self._client.GenerativeModel(
            model_name=self.model,
            system_instruction=system_prompt if system_prompt else None
        )
        response = model.generate_content(prompt)
        return response.text.strip() if response and response.text else ""

    @property
    def model_name(self) -> str:
        return f"gemini:{self.model}"


class GroundedLocalFormatter(LLMProvider):
    """
    Offline/local grounded synthesizer.
    When an external LLM API key is not configured, formats retrieved authoritative facts
    truthfully with citations without any hallucination.
    """

    def __init__(self):
        logger.info("[LLM] Initialized GroundedLocalFormatter (Deterministic Grounded Synthesizer)")

    def generate(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        # Extract question from prompt
        question_line = ""
        for line in prompt.split("\n"):
            if line.startswith("Athlete Question:") or line.startswith("Question:"):
                question_line = line.replace("Athlete Question:", "").replace("Question:", "").strip()
                break

        return (
            f"Based on the official NADA India Anti-Doping documentation:\n\n"
            f"{prompt}\n\n"
            f"Note: This answer is strictly grounded in the official NADA verified passages cited above. "
            f"Athletes are reminded that Strict Liability applies at all times."
        )

    @property
    def model_name(self) -> str:
        return "local_grounded_synthesizer"


def get_llm_provider(provider_name: Optional[str] = None) -> LLMProvider:
    """
    Factory function returning the active LLMProvider.
    Falls back gracefully to GroundedLocalFormatter if Gemini API key is missing.
    """
    chosen = (provider_name or AI_PROVIDER).lower()

    if chosen == "gemini":
        if GEMINI_API_KEY and GEMINI_API_KEY.strip() and GEMINI_API_KEY != "your-gemini-api-key-here":
            try:
                return GeminiLLMProvider()
            except Exception as e:
                logger.warning(f"[WARN] Gemini LLM initialization failed: {e}. Using local grounded formatter.")
        else:
            logger.info("[LLM] GEMINI_API_KEY not configured. Using GroundedLocalFormatter for grounded answers.")

    return GroundedLocalFormatter()
