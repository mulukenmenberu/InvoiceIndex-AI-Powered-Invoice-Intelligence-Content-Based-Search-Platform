"""Search query and result Pydantic schemas."""

from pydantic import BaseModel, Field

from src.schemas.invoice import InvoiceResponse


class InvoiceSearchRequest(BaseModel):
    """Invoice query parameters."""

    query: str | None = None
    vendor: str | None = None
    status: str | None = None
    min_amount: float | None = None
    max_amount: float | None = None
    limit: int = Field(default=20, ge=1, le=100)


class InvoiceSearchResponse(BaseModel):
    """Invoice search results collection."""

    query: str
    total_matches: int
    items: list[InvoiceResponse]
