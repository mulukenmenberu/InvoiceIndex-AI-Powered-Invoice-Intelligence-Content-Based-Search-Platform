"""Invoice and extraction Pydantic schemas."""

from typing import Literal
from pydantic import BaseModel, Field


class LineItemSchema(BaseModel):
    """Invoice line item data model."""

    description: str = Field(description="Description of the item or service")
    quantity: float = Field(default=1.0, ge=0)
    unit_price: float = Field(default=0.0, ge=0)
    amount: float = Field(default=0.0, ge=0)
    sku: str | None = None


class TaxBreakdownSchema(BaseModel):
    """Tax breakdown item."""

    tax_type: str = Field(default="VAT", description="VAT, GST, Sales Tax, Reverse Charge")
    rate_percentage: float = Field(default=0.0, ge=0)
    amount: float = Field(default=0.0, ge=0)


class InvoiceExtractionResult(BaseModel):
    """Structured extraction output produced by Amazon Bedrock.
    
    Contains dynamic key-value pairs, flexible tables, and arbitrary extracted JSON
    to support invoices and receipts from any country or company format.
    """

    document_title: str | None = Field(default=None, description="Inferred document type, title or heading")
    key_value_pairs: dict[str, Any] = Field(
        default_factory=dict,
        description="Extracted key-value pairs (e.g. all detected labels/headings and their values)",
    )
    tables: list[dict[str, Any]] = Field(
        default_factory=list,
        description="Tabular line items or fee structures with arbitrary column headers",
    )
    extracted_data: dict[str, Any] = Field(
        default_factory=dict,
        description="Complete raw JSON structure extracted from the document",
    )
    raw_summary: str | None = None

    # Normalized helper fields (populated when detected)
    vendor_name: str = "Unknown Vendor"
    vendor_tax_id: str | None = None
    invoice_number: str = "UNKNOWN"
    issue_date: str = ""
    due_date: str | None = None
    currency: str = "USD"
    subtotal: float = 0.0
    tax_amount: float = 0.0
    total_amount: float = 0.0
    line_items: list[LineItemSchema] = Field(default_factory=list)
    tax_breakdowns: list[TaxBreakdownSchema] = Field(default_factory=list)
    confidence_score: float = Field(default=0.0, ge=0.0, le=100.0)


class InvoiceUploadRequest(BaseModel):
    """Request payload to initiate a direct S3 document upload."""

    file_name: str
    content_type: str = Field(
        pattern=r"^(application/pdf|image/png|image/jpeg|image/jpg)$",
        description="Allowed formats: PDF, PNG, JPG",
    )


class InvoiceUploadResponse(BaseModel):
    """Presigned S3 upload URL response."""

    invoice_id: str
    upload_url: str
    s3_key: str
    expires_in_seconds: int


class InvoiceResponse(BaseModel):
    """Complete invoice details response."""

    invoice_id: str
    user_id: str
    invoice_number: str
    vendor_name: str
    vendor_tax_id: str | None = None
    issue_date: str
    due_date: str | None = None
    currency: str
    subtotal: float
    tax_amount: float
    total_amount: float
    status: Literal["UPLOADED", "PROCESSING", "PROCESSED", "FAILED"]
    confidence_score: float
    line_items: list[LineItemSchema] = Field(default_factory=list)
    tax_breakdowns: list[TaxBreakdownSchema] = Field(default_factory=list)
    
    # Dynamic key-value pairs & schema-free data
    document_title: str | None = None
    key_value_pairs: dict[str, Any] = Field(default_factory=dict)
    tables: list[dict[str, Any]] = Field(default_factory=list)
    extracted_data: dict[str, Any] = Field(default_factory=dict)
    raw_summary: str | None = None

    s3_key: str
    document_url: str | None = None
    created_at: str
    updated_at: str | None = None
