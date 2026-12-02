"""Unit tests for password hashing and JWT token handling."""

from src.utils.security import (
    create_access_token,
    decode_access_token,
    extract_bearer_token,
    hash_password,
    verify_password,
)


def test_password_hashing_and_verification() -> None:
    password = "SuperSecretPassword123!"
    hashed = hash_password(password)

    assert hashed != password
    assert ":" in hashed
    assert verify_password(password, hashed) is True
    assert verify_password("WrongPassword!", hashed) is False


def test_jwt_creation_and_decoding() -> None:
    user_id = "usr-test-123"
    email = "test@invoiceindex.io"

    token = create_access_token(user_id=user_id, email=email, plan_tier="pro")
    assert isinstance(token, str)

    payload = decode_access_token(token)
    assert payload is not None
    assert payload["sub"] == user_id
    assert payload["email"] == email
    assert payload["plan_tier"] == "pro"


def test_jwt_invalid_token() -> None:
    assert decode_access_token("invalid-garbage-token") is None


def test_extract_bearer_token() -> None:
    event_upper = {"headers": {"Authorization": "Bearer my-token-123"}}
    assert extract_bearer_token(event_upper) == "my-token-123"

    event_lower = {"headers": {"authorization": "Bearer lower-token-456"}}
    assert extract_bearer_token(event_lower) == "lower-token-456"

    event_empty = {"headers": {}}
    assert extract_bearer_token(event_empty) is None
