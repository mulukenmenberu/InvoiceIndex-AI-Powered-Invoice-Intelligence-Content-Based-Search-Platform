"""Unit tests for Pydantic schema validation."""

import pytest
from pydantic import ValidationError
from src.schemas.auth import UserLoginRequest, UserRegisterRequest
from src.schemas.invoice import InvoiceExtractionResult, InvoiceUploadRequest, LineItemSchema


def test_valid_user_register_schema() -> None:
    req = UserRegisterRequest(
        email="test@invoiceindex.io",
        password="ValidPassword123!",
        full_name="Jordan Doe",
    )
    assert req.email == "test@invoiceindex.io"


def test_invalid_email_raises_error() -> None:
    with pytest.raises(ValidationError):
        UserRegisterRequest(
            email="not-an-email",
            password="short",
        )


def test_invoice_upload_request_content_type() -> None:
    valid_pdf = InvoiceUploadRequest(file_name="doc.pdf", content_type="application/pdf")
    assert valid_pdf.content_type == "application/pdf"

    valid_png = InvoiceUploadRequest(file_name="receipt.png", content_type="image/png")
    assert valid_png.content_type == "image/png"

    with pytest.raises(ValidationError):
        InvoiceUploadRequest(file_name="bad.exe", content_type="application/x-msdownload")


def test_invoice_extraction_result_defaults() -> None:
    res = InvoiceExtractionResult(
        document_title="Tax Invoice",
        key_value_pairs={"Invoice #": "INV-001", "Vendor": "Acme Inc", "Tax ID": "12-3456789"},
        tables=[{"name": "Items", "headers": ["Desc", "Total"], "rows": [{"Desc": "Consulting", "Total": "150.00"}]}],
        vendor_name="Acme Inc",
        invoice_number="INV-001",
        issue_date="2024-01-01",
        total_amount=150.0,
        line_items=[
            LineItemSchema(description="Consulting", quantity=1.0, unit_price=150.0, amount=150.0)
        ],
    )
    assert res.currency == "USD"
    assert len(res.line_items) == 1
    assert res.total_amount == 150.0
    assert res.key_value_pairs["Invoice #"] == "INV-001"
    assert res.tables[0]["name"] == "Items"
