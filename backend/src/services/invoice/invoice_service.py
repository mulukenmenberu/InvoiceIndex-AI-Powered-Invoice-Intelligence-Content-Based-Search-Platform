"""Invoice business logic orchestrator coordinating S3, Bedrock, and DynamoDB."""

import os
import uuid
from datetime import datetime, timezone
from src.core.logging import logger
from src.models.invoice import Invoice
from src.repositories.invoice_repo import InvoiceRepository
from src.schemas.invoice import (
    InvoiceResponse,
    InvoiceUploadResponse,
    LineItemSchema,
    TaxBreakdownSchema,
)
from src.services.bedrock.bedrock_service import BedrockExtractionService
from src.services.storage.s3_service import S3Service


class InvoiceService:
    """Coordinates invoice upload, async AI extraction, and retrieval."""

    def __init__(
        self,
        s3_service: S3Service | None = None,
        invoice_repo: InvoiceRepository | None = None,
        bedrock_service: BedrockExtractionService | None = None,
    ) -> None:
        self.s3_service = s3_service or S3Service()
        self.invoice_repo = invoice_repo or InvoiceRepository()
        self.bedrock_service = bedrock_service or BedrockExtractionService()

    def initiate_upload(
        self,
        user_id: str,
        file_name: str,
        content_type: str,
    ) -> InvoiceUploadResponse:
        """Create initial database record and generate presigned PUT URL."""
        invoice_id = str(uuid.uuid4())
        ext = os.path.splitext(file_name)[1].lower() or ".pdf"
        s3_key = f"raw/{user_id}/{invoice_id}{ext}"

        # Initialize pending invoice record
        invoice = Invoice(
            invoice_id=invoice_id,
            user_id=user_id,
            s3_key=s3_key,
            file_name=file_name,
            content_type=content_type,
            status="UPLOADED",
        )
        self.invoice_repo.save(invoice)

        # Generate presigned upload URL
        upload_url = self.s3_service.generate_presigned_upload_url(
            s3_key=s3_key,
            content_type=content_type,
        )

        return InvoiceUploadResponse(
            invoice_id=invoice_id,
            upload_url=upload_url,
            s3_key=s3_key,
            expires_in_seconds=self.s3_service.settings.presigned_url_expiration_seconds,
        )

    def process_s3_document(self, s3_key: str) -> Invoice:
        """Fetch raw document from S3, invoke Bedrock AI extraction, and update DynamoDB."""
        logger.info(f"Starting document extraction pipeline for S3 key: {s3_key}")

        # Locate corresponding database record
        invoice = self.invoice_repo.find_by_s3_key(s3_key)
        if not invoice:
            # If not yet registered by upload API, derive from s3 key prefix raw/{user_id}/{invoice_id}.ext
            parts = s3_key.split("/")
            user_id = parts[1] if len(parts) >= 3 else "system"
            filename = parts[-1]
            invoice_id = os.path.splitext(filename)[0]
            invoice = Invoice(
                invoice_id=invoice_id,
                user_id=user_id,
                s3_key=s3_key,
                file_name=filename,
                content_type="application/pdf" if s3_key.endswith(".pdf") else "image/jpeg",
                status="PROCESSING",
            )

        invoice.status = "PROCESSING"
        self.invoice_repo.save(invoice)

        try:
            # 1. Fetch file bytes from S3
            doc_bytes, content_type = self.s3_service.get_document_bytes(s3_key)

            # 2. Extract structured data via Bedrock Claude Vision
            extracted = self.bedrock_service.extract_invoice_data(
                document_bytes=doc_bytes,
                content_type=content_type or invoice.content_type,
            )

            # 3. Update invoice model
            invoice.status = "PROCESSED"
            invoice.document_title = extracted.document_title
            invoice.key_value_pairs = extracted.key_value_pairs
            invoice.tables = extracted.tables
            invoice.extracted_data = extracted.extracted_data
            invoice.raw_summary = extracted.raw_summary
            invoice.vendor_name = extracted.vendor_name
            invoice.vendor_tax_id = extracted.vendor_tax_id
            invoice.invoice_number = extracted.invoice_number
            invoice.issue_date = extracted.issue_date
            invoice.due_date = extracted.due_date
            invoice.currency = extracted.currency
            invoice.subtotal = extracted.subtotal
            invoice.tax_amount = extracted.tax_amount
            invoice.total_amount = extracted.total_amount
            invoice.confidence_score = extracted.confidence_score
            invoice.line_items = [li.model_dump() for li in extracted.line_items]
            invoice.tax_breakdowns = [tb.model_dump() for tb in extracted.tax_breakdowns]
            invoice.updated_at = datetime.now(timezone.utc).isoformat()

            self.invoice_repo.save(invoice)
            logger.info(f"Successfully processed invoice {invoice.invoice_id}")
            return invoice
        except Exception as e:
            logger.error(f"Failed to process document {s3_key}: {e}")
            invoice.status = "FAILED"
            invoice.updated_at = datetime.now(timezone.utc).isoformat()
            self.invoice_repo.save(invoice)
            raise

    def get_invoice_details(self, user_id: str, invoice_id: str) -> InvoiceResponse | None:
        """Fetch invoice and append a time-limited presigned GET URL for viewing."""
        invoice = self.invoice_repo.get_by_id(user_id, invoice_id)
        if not invoice:
            return None

        # Generate download URL for frontend viewer
        doc_url = None
        try:
            doc_url = self.s3_service.generate_presigned_download_url(invoice.s3_key)
        except Exception as e:
            logger.warning(f"Could not generate presigned download URL for {invoice.s3_key}: {e}")

        return InvoiceResponse(
            invoice_id=invoice.invoice_id,
            user_id=invoice.user_id,
            invoice_number=invoice.invoice_number,
            vendor_name=invoice.vendor_name,
            vendor_tax_id=invoice.vendor_tax_id,
            issue_date=invoice.issue_date,
            due_date=invoice.due_date,
            currency=invoice.currency,
            subtotal=invoice.subtotal,
            tax_amount=invoice.tax_amount,
            total_amount=invoice.total_amount,
            status=invoice.status,  # type: ignore[arg-type]
            confidence_score=invoice.confidence_score,
            line_items=[LineItemSchema(**item) for item in invoice.line_items],
            tax_breakdowns=[TaxBreakdownSchema(**item) for item in invoice.tax_breakdowns],
            document_title=invoice.document_title,
            key_value_pairs=invoice.key_value_pairs,
            tables=invoice.tables,
            extracted_data=invoice.extracted_data,
            raw_summary=invoice.raw_summary,
            s3_key=invoice.s3_key,
            document_url=doc_url,
            created_at=invoice.created_at,
            updated_at=invoice.updated_at,
        )

    def delete_invoice(self, user_id: str, invoice_id: str) -> bool:
        """Delete invoice record from DynamoDB and remove original file from S3."""
        invoice = self.invoice_repo.get_by_id(user_id, invoice_id)
        if not invoice:
            return False

        # 1. Delete from S3
        try:
            self.s3_service.delete_document(invoice.s3_key)
        except Exception as e:
            logger.warning(f"Error removing S3 document {invoice.s3_key}: {e}")

        # 2. Delete from DynamoDB
        self.invoice_repo.delete(user_id, invoice_id)
        return True
