"""Lambda handler for deleting invoice document and its database record."""

from typing import Any
from aws_lambda_powertools.utilities.typing import LambdaContext
from src.core.logging import logger
from src.services.invoice.invoice_service import InvoiceService
from src.utils.responses import error_response, success_response
from src.utils.security import decode_access_token, extract_bearer_token

invoice_service = InvoiceService()


def handler(event: dict[str, Any], context: LambdaContext | None = None) -> dict[str, Any]:
    """Handle DELETE /invoices/{id} request."""
    http_method = event.get("httpMethod", "DELETE")

    if http_method == "OPTIONS":
        return success_response({"status": "ok"})

    user_id = "demo-user"
    token = extract_bearer_token(event)
    if token:
        payload = decode_access_token(token)
        if payload and payload.get("sub"):
            user_id = payload["sub"]

    path_params = event.get("pathParameters") or {}
    invoice_id = path_params.get("id") or path_params.get("invoice_id")

    if not invoice_id:
        return error_response("Missing invoice id path parameter", status_code=400)

    try:
        deleted = invoice_service.delete_invoice(user_id=user_id, invoice_id=invoice_id)
        if not deleted:
            return error_response(f"Invoice {invoice_id} not found", status_code=404)

        return success_response({"deleted": True, "invoice_id": invoice_id}, status_code=200)
    except Exception as e:
        logger.exception(f"Failed to delete invoice {invoice_id}: {e}")
        return error_response("Failed to delete invoice", status_code=500)
