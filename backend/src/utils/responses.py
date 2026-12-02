"""Standardized API Gateway proxy response helpers with CORS headers."""

import json
from typing import Any

from src.core.config import get_settings


def _get_cors_headers() -> dict[str, str]:
    settings = get_settings()
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": settings.cors_allowed_origins,
        "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
        "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    }


def success_response(
    data: Any,
    status_code: int = 200,
    headers: dict[str, str] | None = None,
) -> dict[str, Any]:
    """Build a success API Gateway proxy response."""
    response_headers = _get_cors_headers()
    if headers:
        response_headers.update(headers)

    body = json.dumps(
        {
            "success": True,
            "data": data,
        },
        default=str,
    )

    return {
        "statusCode": status_code,
        "headers": response_headers,
        "body": body,
    }


def error_response(
    message: str,
    status_code: int = 400,
    details: Any = None,
    headers: dict[str, str] | None = None,
) -> dict[str, Any]:
    """Build an error API Gateway proxy response."""
    response_headers = _get_cors_headers()
    if headers:
        response_headers.update(headers)

    error_payload: dict[str, Any] = {
        "success": False,
        "error": {
            "message": message,
            "statusCode": status_code,
        },
    }
    if details:
        error_payload["error"]["details"] = details

    return {
        "statusCode": status_code,
        "headers": response_headers,
        "body": json.dumps(error_payload, default=str),
    }
