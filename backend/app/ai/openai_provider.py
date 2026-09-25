"""OpenAI LLM Provider implementation using httpx."""

import json
import logging
import httpx
from app.ai.provider import LLMProvider, LLMResponse
from app.config import settings

logger = logging.getLogger(__name__)


class OpenAIProvider(LLMProvider):
    """OpenAI API provider."""

    def __init__(self, api_key: str = "", model: str = ""):
        self.api_key = api_key or settings.openai_api_key
        self.model = model or settings.openai_model
        self.base_url = "https://api.openai.com/v1"

    @property
    def provider_name(self) -> str:
        return "openai"

    async def generate(
        self,
        system_prompt: str,
        user_prompt: str,
        context: str = "",
        temperature: float = 0.1,
        max_tokens: int = 4000,
    ) -> LLMResponse:
        messages = [
            {"role": "system", "content": system_prompt},
        ]
        if context:
            messages.append({"role": "user", "content": f"Document Context:\n{context}\n\nTask:\n{user_prompt}"})
        else:
            messages.append({"role": "user", "content": user_prompt})

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(f"{self.base_url}/chat/completions", headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            choice = data["choices"][0]["message"]["content"]
            usage = data.get("usage", {})
            return LLMResponse(content=choice, model=self.model, usage=usage)

    async def generate_json(
        self,
        system_prompt: str,
        user_prompt: str,
        context: str = "",
        temperature: float = 0.1,
        max_tokens: int = 4000,
    ) -> dict:
        messages = [
            {"role": "system", "content": system_prompt + "\nReturn ONLY valid JSON."},
        ]
        if context:
            messages.append({"role": "user", "content": f"Document Context:\n{context}\n\nTask:\n{user_prompt}"})
        else:
            messages.append({"role": "user", "content": user_prompt})

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": temperature,
            "max_tokens": max_tokens,
            "response_format": {"type": "json_object"},
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(f"{self.base_url}/chat/completions", headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            choice = data["choices"][0]["message"]["content"]
            return json.loads(choice)


def get_ai_provider() -> LLMProvider:
    """Factory to retrieve configured LLM provider."""
    from app.ai.mock_provider import MockProvider

    if settings.use_mock_ai:
        return MockProvider()
    return OpenAIProvider()
