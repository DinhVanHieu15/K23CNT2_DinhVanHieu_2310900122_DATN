import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    app_name: str = "UniAd AI Service"
    app_version: str = "1.0.0"
    port: int = int(os.getenv("AI_SERVICE_PORT", "8000"))
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
    university_name: str = "Trường Đại học DATNDVH"
    university_code: str = "DATNDVH"
    admissions_year: int = 2026
    request_timeout_seconds: float = 3.5
    max_output_tokens: int = 800

settings = Settings()
