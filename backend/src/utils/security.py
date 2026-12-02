"""Security utilities for password hashing and JWT token management."""

import hashlib
import hmac
import os
import time
from typing import Any
import jwt
from src.core.config import get_settings


def hash_password(password: str) -> str:
    """Hash password using PBKDF2-HMAC-SHA256 with a unique salt."""
    salt = os.urandom(16)
    hashed = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
    return f"{salt.hex()}:{hashed.hex()}"


def verify_password(password: str, hashed_value: str) -> bool:
    """Verify raw password against salt:hash string."""
    try:
        salt_hex, hash_hex = hashed_value.split(":")
        salt = bytes.fromhex(salt_hex)
        expected_hash = bytes.fromhex(hash_hex)
        actual_hash = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 100_000)
        return hmac.compare_digest(actual_hash, expected_hash)
    except Exception:
        return False


def create_access_token(user_id: str, email: str, plan_tier: str = "free") -> str:
    """Generate a signed HMAC-SHA256 JWT access token."""
    settings = get_settings()
    now = int(time.time())
    expiration = now + (settings.jwt_expiration_minutes * 60)

    payload = {
        "sub": user_id,
        "email": email,
        "plan_tier": plan_tier,
        "iat": now,
        "exp": expiration,
        "iss": settings.app_name,
    }

    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> dict[str, Any] | None:
    """Validate and decode JWT access token; return payload or None."""
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
            issuer=settings.app_name,
        )
        return payload
    except jwt.PyJWTError:
        return None


def extract_bearer_token(event: dict[str, Any]) -> str | None:
    """Extract Bearer token from API Gateway request headers."""
    headers = event.get("headers") or {}
    # Headers may be uppercase or lowercase in API Gateway
    auth_header = headers.get("Authorization") or headers.get("authorization")
    if not auth_header:
        return None

    parts = auth_header.strip().split(" ")
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1]
    return None
