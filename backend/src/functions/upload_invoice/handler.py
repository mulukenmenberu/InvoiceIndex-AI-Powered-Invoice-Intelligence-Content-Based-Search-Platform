"""Lambda handler for initiating invoice uploads and generating S3 presigned PUT URLs."""

import json
from typing import Any
from aws_lambda_powertools.utilities.typing import LambdaContext
from pydantic import ValidationError
from src.core.logging import logger
from src.schemas.invoice import InvoiceUploadRequest
from src.services.invoice.invoice_service import InvoiceService
from src.utils.responses import error_response, success_response
from src.utils.security import decode_access_token, extract_bearer_token

invoice_service = InvoiceService()


def handler(event: dict[str, Any], context: LambdaContext | None = None) -> dict[str, Any]:
    """Handle POST /invoices/upload request."""
    http_method = event.get("httpMethod", "POST")

    if http_method == "OPTIONS":
        return success_response({"status": "ok"})

    # Extract user authentication
    user_id = "demo-user"
    token = extract_bearer_token(event)
    if token:
        payload = decode_access_token(token)
        if payload and payload.get("sub"):
            user_id = payload["sub"]

    try:
        body = json.loads(event.get("body", "{}"))
        upload_req = InvoiceUploadRequest(**body)

        result = invoice_service.initiate_upload(
            user_id=user_id,
            file_name=upload_req.file_name,
            content_type=upload_req.content_type,
        )

        return success_response(result.model_dump(), status_code=201)

    except ValidationError as e:
        return error_response("Invalid upload parameters", status_code=422, details=e.errors())
    except Exception as e:
        logger.exception(f"Failed to generate upload URL: {e}")
        return error_response(f"Could not initiate upload: {str(e)}", status_code=500)
