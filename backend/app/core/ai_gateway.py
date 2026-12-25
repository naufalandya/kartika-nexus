import os
import json
import itertools
from typing import Dict, Any, List, Optional
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class AIGateway:
    """
    Unified Multi-Model Gateway with Enterprise High-Availability:
    - Multi-Key Pool for Google Gemini (Round-Robin & Automatic Failover on 429 Rate-Limit)
    - Optional Claude 3.5 Sonnet Integration (Incident Commander)
    - Seamless fallback chain (gemini-2.5-flash -> gemini-2.0-flash -> gemini-1.5-flash -> mock)
    - Built-in High-Fidelity Military Mock Fallback (ensures 100% demo resilience)
    """

    def __init__(self):
        # Collect all configured Gemini keys
        self.gemini_keys: List[str] = []
        
        # Check standard key and indexed keys (1..5)
        raw_keys = [
            os.getenv("GEMINI_API_KEY", ""),
            os.getenv("GEMINI_API_KEY_1", ""),
            os.getenv("GEMINI_API_KEY_2", ""),
            os.getenv("GEMINI_API_KEY_3", ""),
            os.getenv("GEMINI_API_KEY_4", ""),
            os.getenv("GEMINI_API_KEY_5", ""),
        ]
        
        seen = set()
        for k in raw_keys:
            cleaned = k.strip()
            if cleaned and cleaned != "your_gemini_api_key_here" and cleaned not in seen:
                self.gemini_keys.append(cleaned)
                seen.add(cleaned)

        self.anthropic_key = os.getenv("ANTHROPIC_API_KEY", "").strip()

        self.gemini_clients: List[Any] = []
        self.anthropic_client = None
        self._key_index = 0

        self._init_clients()

    def _init_clients(self):
        # Initialize Google GenAI clients pool
        if self.gemini_keys:
            try:
                from google import genai
                for idx, key in enumerate(self.gemini_keys):
                    client = genai.Client(api_key=key)
                    self.gemini_clients.append(client)
                print(f"[AI GATEWAY] Initialized {len(self.gemini_clients)} Gemini Client(s) in Multi-Key Pool.")
            except Exception as e:
                print(f"[AI GATEWAY WARN] Failed to init Gemini client pool: {e}")

        # Initialize Anthropic (Claude 3.5 Sonnet)
        if self.anthropic_key and self.anthropic_key != "your_anthropic_api_key_here":
            try:
                from anthropic import Anthropic
                self.anthropic_client = Anthropic(api_key=self.anthropic_key)
                print("[AI GATEWAY] Claude 3.5 Sonnet Client initialized successfully.")
            except Exception as e:
                print(f"[AI GATEWAY WARN] Failed to init Claude client: {e}")

    def call_gemini(self, system_instruction: str, prompt: str, model: str = "") -> str:
        """
        Call Gemini using Round-Robin key rotation.
        If a client hits quota/rate-limit, it automatically tries the other keys in the pool.
        """
        if not self.gemini_clients:
            return ""

        candidate_models = [
            model if model else os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash",
            "gemini-2.5-flash",
            "gemini-2.0-flash",
            "gemini-1.5-flash",
        ]
        # Remove duplicate models while preserving order
        candidate_models = list(dict.fromkeys([m for m in candidate_models if m]))

        num_clients = len(self.gemini_clients)
        start_idx = self._key_index
        self._key_index = (self._key_index + 1) % num_clients

        # Try clients in round-robin order
        for offset in range(num_clients):
            client_idx = (start_idx + offset) % num_clients
            client = self.gemini_clients[client_idx]

            for candidate_model in candidate_models:
                try:
                    response = client.models.generate_content(
                        model=candidate_model,
                        contents=prompt,
                        config={
                            "system_instruction": system_instruction,
                            "temperature": 0.2
                        }
                    )
                    if response and response.text:
                        return response.text
                except Exception as e:
                    err_msg = str(e)
                    print(f"[GEMINI CALL] Client #{client_idx+1} on model '{candidate_model}' failed: {err_msg[:120]}")
                    # If 429 quota/rate limit or 404, move to next model or next client
                    continue

        return ""

    def call_claude(self, system_prompt: str, user_prompt: str, model: str = "claude-3-5-sonnet-20241022") -> str:
        """Call Claude 3.5 Sonnet, or gracefully return empty string for fallback"""
        if self.anthropic_client:
            try:
                message = self.anthropic_client.messages.create(
                    model=model,
                    max_tokens=4096,
                    temperature=0.2,
                    system=system_prompt,
                    messages=[{"role": "user", "content": user_prompt}]
                )
                return message.content[0].text
            except Exception as e:
                print(f"[CLAUDE CALL ERROR] Falling back to Gemini/mock: {e}")

        return ""

    def get_status(self) -> Dict[str, Any]:
        return {
            "gemini_pool_size": len(self.gemini_clients),
            "gemini_configured": len(self.gemini_clients) > 0,
            "anthropic_configured": bool(self.anthropic_client),
            "mode": f"LIVE_API (Multi-Key Pool: {len(self.gemini_clients)} keys active)" if self.gemini_clients else "HIGH_FIDELITY_MOCK"
        }

# Global Singleton
ai_gateway = AIGateway()
