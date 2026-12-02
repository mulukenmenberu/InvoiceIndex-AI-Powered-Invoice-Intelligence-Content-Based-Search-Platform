"""Tests for invoice operations: authentication, user scoping, failure-safety, and key-derived lookups."""

from unittest.mock import MagicMock

import pytest

from src.models.invoice import Invoice
from src.repositories.invoice_repo import InvoiceRepository
from src.schemas.search import InvoiceSearchRequest
from src.services.invoice.invoice_service import InvoiceService
from src.services.invoice.search_service import SearchService


def test_upload_initiation_failure_safety_url_generation_fails() -> None:
    """If presigned URL generation fails, no pending database record should be created."""
    mock_s3 = MagicMock()
    mock_s3.generate_presigned_upload_url.side_effect = Exception("S3 Service Unavailable")
    mock_repo = MagicMock()

    service = InvoiceService(s3_service=mock_s3, invoice_repo=mock_repo)

    with pytest.raises(Exception, match="S3 Service Unavailable"):
        service.initiate_upload(
            user_id="user-100",
            file_name="invoice.pdf",
            content_type="application/pdf",
        )

    # invoice_repo.save must NEVER be called
    mock_repo.save.assert_not_called()


def test_upload_initiation_failure_safety_db_save_fails() -> None:
    """If database save fails, any partial or orphaned record should be cleaned up."""
    mock_s3 = MagicMock()
    mock_s3.generate_presigned_upload_url.return_value = "https://s3.amazonaws.com/test/raw/user-100/inv.pdf"
    mock_repo = MagicMock()
    mock_repo.save.side_effect = Exception("DynamoDB write error")

    service = InvoiceService(s3_service=mock_s3, invoice_repo=mock_repo)

    with pytest.raises(Exception, match="DynamoDB write error"):
        service.initiate_upload(
            user_id="user-100",
            file_name="invoice.pdf",
            content_type="application/pdf",
        )

    # Cleanup must be triggered
    mock_repo.delete.assert_called_once()
    assert mock_repo.delete.call_args[0][0] == "user-100"


def test_upload_initiation_signed_content_type_matches_request() -> None:
    """Ensure that the signed S3 content type matches the request, and is normalized."""
    mock_s3 = MagicMock()
    mock_s3.generate_presigned_upload_url.return_value = "https://s3.amazonaws.com/test/raw/user-100/inv.jpg"
    mock_repo = MagicMock()

    service = InvoiceService(s3_service=mock_s3, invoice_repo=mock_repo)

    # Request with image/jpg should be normalized to image/jpeg in S3 signing and in DB
    result = service.initiate_upload(
        user_id="user-100",
        file_name="receipt.jpg",
        content_type="image/jpg",
    )

    assert result.upload_url is not None
    # Verify S3 presigned URL was generated with image/jpeg
    mock_s3.generate_presigned_upload_url.assert_called_once()
    _, kwargs = mock_s3.generate_presigned_upload_url.call_args
    assert kwargs["content_type"] == "image/jpeg"

    # Verify saved invoice entity has image/jpeg
    mock_repo.save.assert_called_once()
    saved_invoice: Invoice = mock_repo.save.call_args[0][0]
    assert saved_invoice.content_type == "image/jpeg"
    assert saved_invoice.user_id == "user-100"
    assert saved_invoice.s3_key.startswith("raw/user-100/")
    assert saved_invoice.s3_key.endswith(".jpg")


def test_upload_initiation_rejects_extension_mismatch() -> None:
    """Service should reject requests where file extension doesn't match content type."""
    mock_s3 = MagicMock()
    mock_repo = MagicMock()
    service = InvoiceService(s3_service=mock_s3, invoice_repo=mock_repo)

    with pytest.raises(ValueError, match="does not match content type"):
        service.initiate_upload(
            user_id="user-100",
            file_name="receipt.pdf",
            content_type="image/png",
        )


def test_upload_initiation_rejects_invalid_filename() -> None:
    """Service should reject filenames with path traversal."""
    mock_s3 = MagicMock()
    mock_repo = MagicMock()
    service = InvoiceService(s3_service=mock_s3, invoice_repo=mock_repo)

    with pytest.raises(ValueError, match="without directory paths"):
        service.initiate_upload(
            user_id="user-100",
            file_name="../secrets.pdf",
            content_type="application/pdf",
        )


def test_key_derived_lookup_parse_s3_key() -> None:
    """Verify parse_s3_key extracts user_id and invoice_id from canonical S3 keys."""
    # Standard PDF key
    key1 = "raw/usr-42/inv-999.pdf"
    parsed1 = InvoiceRepository.parse_s3_key(key1)
    assert parsed1 == ("usr-42", "inv-999")

    # Image key
    key2 = "raw/usr-uuid-1234/receipt-photo.jpeg"
    parsed2 = InvoiceRepository.parse_s3_key(key2)
    assert parsed2 == ("usr-uuid-1234", "receipt-photo")

    # Non-canonical keys should return None
    assert InvoiceRepository.parse_s3_key("processed/usr/inv.pdf") is None
    assert InvoiceRepository.parse_s3_key("arbitrary-key.pdf") is None
    assert InvoiceRepository.parse_s3_key("") is None


def test_find_by_s3_key_uses_point_lookup_not_table_scan() -> None:
    """find_by_s3_key should derive primary key and perform get_by_id (point lookup), NOT table.scan."""
    mock_resource = MagicMock()
    mock_table = MagicMock()
    mock_resource.Table.return_value = mock_table

    repo = InvoiceRepository(dynamodb_resource=mock_resource, table_name="test-invoices")

    # Mock get_item response
    mock_table.get_item.return_value = {
        "Item": {
            "invoice_id": "inv-999",
            "user_id": "usr-42",
            "s3_key": "raw/usr-42/inv-999.pdf",
            "file_name": "inv-999.pdf",
            "content_type": "application/pdf",
            "status": "UPLOADED",
            "pk": "USER#usr-42",
            "sk": "INVOICE#inv-999",
        }
    }

    result = repo.find_by_s3_key("raw/usr-42/inv-999.pdf")

    # Table scan must NEVER be invoked!
    mock_table.scan.assert_not_called()

    # get_item must be called with derived pk and sk
    mock_table.get_item.assert_called_once_with(
        Key={
            "pk": "USER#usr-42",
            "sk": "INVOICE#inv-999",
        }
    )
    assert result is not None
    assert result.invoice_id == "inv-999"
    assert result.user_id == "usr-42"


def test_user_scoping_get_invoice_isolation() -> None:
    """User A cannot access User B's invoice."""
    mock_repo = MagicMock()
    # When queried with user-A, returns None (not found in user-A partition)
    mock_repo.get_by_id.side_effect = lambda user_id, inv_id: (
        Invoice(
            invoice_id=inv_id,
            user_id="user-B",
            s3_key=f"raw/user-B/{inv_id}.pdf",
            file_name="secret.pdf",
            content_type="application/pdf",
        )
        if user_id == "user-B"
        else None
    )

    service = InvoiceService(invoice_repo=mock_repo)

    # User A attempting to get User B's invoice
    result = service.get_invoice_details(user_id="user-A", invoice_id="inv-secret")
    assert result is None
    mock_repo.get_by_id.assert_called_with("user-A", "inv-secret")


def test_user_scoping_delete_invoice_isolation() -> None:
    """User A cannot delete User B's invoice."""
    mock_repo = MagicMock()
    mock_repo.get_by_id.side_effect = lambda user_id, inv_id: (
        Invoice(
            invoice_id=inv_id,
            user_id="user-B",
            s3_key=f"raw/user-B/{inv_id}.pdf",
            file_name="secret.pdf",
            content_type="application/pdf",
        )
        if user_id == "user-B"
        else None
    )
    mock_s3 = MagicMock()

    service = InvoiceService(s3_service=mock_s3, invoice_repo=mock_repo)

    # User A tries to delete User B's invoice
    deleted = service.delete_invoice(user_id="user-A", invoice_id="inv-secret")
    assert deleted is False
    # S3 and DB delete should NOT be called
    mock_s3.delete_document.assert_not_called()
    mock_repo.delete.assert_not_called()


def test_user_scoping_search_isolation() -> None:
    """Search queries are strictly partitioned to the authenticated user."""
    mock_repo = MagicMock()
    mock_repo.search.return_value = []
    mock_s3 = MagicMock()

    search_svc = SearchService(invoice_repo=mock_repo, s3_service=mock_s3)

    search_svc.search(user_id="user-A", params=InvoiceSearchRequest(query="Dell"))
    mock_repo.search.assert_called_once()
    assert mock_repo.search.call_args[1]["user_id"] == "user-A"
