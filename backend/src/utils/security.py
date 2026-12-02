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


def get_authenticated_user(event: dict[str, Any]) -> dict[str, Any] | None:
    """Extract authenticated user details from API Gateway event context or Authorization header.

    Checks in order:
    1. API Gateway requestContext authorizer claims (Cognito or HTTP API JWT authorizer)
    2. API Gateway requestContext authorizer context (Custom Lambda authorizer)
    3. Direct Bearer token decoded using application JWT settings
    """
    request_context = event.get("requestContext") or {}
    authorizer = request_context.get("authorizer") or {}

    # 1. Claims object (Cognito or HTTP API JWT authorizer)
    claims = authorizer.get("claims")
    if isinstance(claims, dict) and claims.get("sub"):
        return claims

    # 2. Lambda authorizer principalId or direct context
    principal_id = authorizer.get("principalId")
    if principal_id and str(principal_id) != "anonymous":
        user_data = dict(authorizer)
        user_data.setdefault("sub", str(principal_id))
        return user_data

    if authorizer.get("sub"):
        return dict(authorizer)

    if authorizer.get("user_id"):
        user_data = dict(authorizer)
        user_data["sub"] = str(authorizer["user_id"])
        return user_data

    # 3. Authorization Bearer header
    token = extract_bearer_token(event)
    if token:
        payload = decode_access_token(token)
        if payload and payload.get("sub"):
            return payload

    return None


def get_authenticated_user_id(event: dict[str, Any]) -> str | None:
    """Extract authenticated user ID ('sub') or return None if unauthenticated."""
    user = get_authenticated_user(event)
    if user and user.get("sub"):
        return str(user["sub"])
    return None
