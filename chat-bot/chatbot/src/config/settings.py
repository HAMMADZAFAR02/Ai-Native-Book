"""
Configuration management using Pydantic Settings.

Loads environment variables and provides typed configuration access.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )

    # Application
    app_env: str = "development"
    app_debug: bool = True
    log_level: str = "DEBUG"

    # Google Gemini API (via OpenAI-compatible endpoint)
    google_api_key: str
    gemini_base_url: str = "https://generativelanguage.googleapis.com/v1beta/openai/"
    gemini_model_retriever: str = "gemini-2.0-flash"
    gemini_model_answer: str = "gemini-2.0-flash"
    gemini_model_validator: str = "gemini-2.0-flash"

    # OpenAI Agents SDK Configuration
    # The SDK uses OPENAI_API_KEY and OPENAI_BASE_URL environment variables
    # We set these to point to Gemini's OpenAI-compatible endpoint
    openai_api_key: Optional[str] = None  # Set to google_api_key if using Gemini
    openai_base_url: Optional[str] = None  # Set to gemini_base_url if using Gemini

    # Qdrant Vector Database
    qdrant_url: str
    qdrant_api_key: str
    qdrant_collection: str = "book_content_v1"

    # Neon Postgres Database
    database_url: str

    # Better Auth Configuration
    better_auth_secret: str
    better_auth_url: str = "http://localhost:8000"
    better_auth_token_expiration: int = 1800  # 30 minutes

    # Redis Cache (Optional)
    redis_url: Optional[str] = None

    # Security
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    jwt_expiration_minutes: int = 30

    # Rate Limiting
    rate_limit_per_minute: int = 100
    rate_limit_per_ip: int = 1000

    # RAG Configuration
    chunk_size: int = 512
    chunk_overlap: int = 128
    top_k_chunks: int = 5
    similarity_threshold: float = 0.7

    # Session Configuration
    session_timeout_minutes: int = 30

    # CORS Configuration
    cors_origins: str = "http://localhost:3000,http://localhost:5173"

    @property
    def cors_origins_list(self) -> list[str]:
        """Parse CORS origins from comma-separated string."""
        return [origin.strip() for origin in self.cors_origins.split(",")]


# Global settings instance
settings = Settings()
