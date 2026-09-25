"""LLM Provider abstraction — swap between Mock, OpenAI, or any other provider."""

from abc import ABC, abstractmethod
from pydantic import BaseModel


class LLMResponse(BaseModel):
    """Structured response from any LLM provider."""
    content: str
    raw_json: dict | None = None
    model: str = ""
    usage: dict | None = None


class LLMProvider(ABC):
    """Abstract base class for LLM providers."""

    @abstractmethod
    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        context: str = "",
        temperature: float = 0.1,
        max_tokens: int = 4000,
    ) -> LLMResponse:
        """Generate a response from the LLM."""
        ...

    @abstractmethod
    async def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        context: str = "",
        temperature: float = 0.1,
        max_tokens: int = 4000,
    ) -> dict:
        """Generate a JSON-parseable response from the LLM."""
        ...

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Return the name of this provider."""
        ...
