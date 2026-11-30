"""Centralized environment configuration management using Pydantic Settings."""

from functools import lru_cache
from typing import Literal
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    # Application details
    app_name: str = "InvoiceIndex"
    app_env: Literal["development", "staging", "production", "test"] = "development"
    log_level: str = "INFO"

    # AWS Infrastructure
    aws_region: str = "us-east-1"
    s3_invoice_bucket: str = "invoiceindex-invoices-dev"
    dynamodb_invoice_table: str = "invoiceindex-invoices-dev"
    dynamodb_user_table: str = "invoiceindex-users-dev"

    # Amazon Bedrock Vision Configuration
    bedrock_model_id: str = "anthropic.claude-3-5-sonnet-20241022-v2:0"
    bedrock_region: str = "us-east-1"

    # Security & Custom Lambda Authentication (no Cognito)
    jwt_secret_key: str = "dev-secret-key-replace-in-production-environment-32chars"
    jwt_algorithm: str = "HS256"
    jwt_expiration_minutes: int = 1440

    # S3 Presigned URLs
    presigned_url_expiration_seconds: int = 900

    # CORS
    cors_allowed_origins: str = "*"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings singleton."""
    return Settings()
