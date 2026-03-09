"""Application configuration settings."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Database
    database_url: str = "postgresql://vyomira:vyomira_secure_pwd@localhost:5432/vyomira"

    # OpenAI
    openai_api_key: str = ""
    openai_model: str = "gpt-4-turbo-preview"
    embedding_model: str = "text-embedding-3-small"

    # Redis
    redis_url: str = "redis://localhost:6379"

    # AWS S3
    s3_bucket: str = "vyomira-files"
    aws_access_key_id: str = ""
    aws_secret_access_key: str = ""
    aws_region: str = "us-east-1"

    # Embedding dimensions
    embedding_dimensions: int = 1536

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
