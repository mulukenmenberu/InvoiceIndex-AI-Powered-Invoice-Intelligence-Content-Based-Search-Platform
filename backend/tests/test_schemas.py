"""Unit tests for Pydantic schema validation."""

import pytest
from pydantic import ValidationError

from src.schemas.auth import UserRegisterRequest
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
    assert valid_pdf.file_name == "doc.pdf"

    valid_png = InvoiceUploadRequest(file_name="receipt.png", content_type="image/png")
    assert valid_png.content_type == "image/png"

    # Normalized jpg to image/jpeg
    valid_jpg = InvoiceUploadRequest(file_name="invoice.jpg", content_type="image/jpg")
    assert valid_jpg.content_type == "image/jpeg"

    valid_jpeg = InvoiceUploadRequest(file_name="invoice.jpeg", content_type="image/jpeg")
    assert valid_jpeg.content_type == "image/jpeg"

    # Unsupported content types
    with pytest.raises(ValidationError):
        InvoiceUploadRequest(file_name="bad.exe", content_type="application/x-msdownload")

    with pytest.raises(ValidationError):
        InvoiceUploadRequest(file_name="doc.docx", content_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document")


def test_invoice_upload_request_extension_mismatch() -> None:
    # Extension doesn't match content type
    with pytest.raises(ValidationError, match="does not match content type"):
        InvoiceUploadRequest(file_name="document.pdf", content_type="image/png")

    with pytest.raises(ValidationError, match="does not match content type"):
        InvoiceUploadRequest(file_name="receipt.png", content_type="application/pdf")

    with pytest.raises(ValidationError, match="does not match content type"):
        InvoiceUploadRequest(file_name="photo.jpg", content_type="application/pdf")


def test_invoice_upload_request_path_traversal() -> None:
    # Directory traversal attempts
    with pytest.raises(ValidationError, match="without path components"):
        InvoiceUploadRequest(file_name="../../etc/passwd.pdf", content_type="application/pdf")

    with pytest.raises(ValidationError, match="without path components"):
        InvoiceUploadRequest(file_name="/var/log/secret.pdf", content_type="application/pdf")

    # Filename without extension
    with pytest.raises(ValidationError, match="valid extension"):
        InvoiceUploadRequest(file_name="invoice-no-ext", content_type="application/pdf")

    # Empty filename
    with pytest.raises(ValidationError):
        InvoiceUploadRequest(file_name="   ", content_type="application/pdf")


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
