"""Amazon Bedrock multi-modal vision service for automated invoice extraction."""

import base64
import json
import re
from typing import Any

from botocore.exceptions import ClientError

from src.core.config import get_settings
from src.core.logging import logger
from src.schemas.invoice import InvoiceExtractionResult, LineItemSchema, TaxBreakdownSchema
from src.services.aws.client_factory import get_bedrock_runtime_client

EXTRACTION_SYSTEM_PROMPT = """You are an expert AI financial document extraction engine.
Analyze the provided invoice or receipt document (PDF or image) from any country, language, or company.
Since invoice formats vary widely internationally, extract all titles, headings, and data as dynamic key-value pairs and structured tables.

Respond ONLY with a valid JSON object matching this exact specification:
{
  "document_title": "string or null (e.g. Tax Invoice, Commercial Invoice, Receipt, Facture, Rechnung)",
  "key_value_pairs": {
    "Header or Label Name": "Extracted string/number value"
    // e.g. "Vendor / Company": "...", "Invoice ID": "...", "Date": "...", "Tax Registration / VAT ID": "...", "Subtotal": "...", "Tax / VAT": "...", "Total": "..."
  },
  "tables": [
    {
      "name": "Line Items / Services",
      "headers": ["Description", "Quantity", "Price", "Amount"],
      "rows": [
        {"Description": "...", "Quantity": "...", "Price": "...", "Amount": "..."}
      ]
    }
  ],
  "line_items": [
    {
      "description": "item description",
      "quantity": 1.0,
      "unit_price": 0.0,
      "amount": 0.0,
      "sku": "optional sku/code"
    }
  ],
  "tax_breakdowns": [
    {
      "tax_type": "VAT / GST / Sales Tax / MwSt",
      "rate_percentage": 20.0,
      "amount": 0.0
    }
  ],
  "normalized": {
    "vendor_name": "inferred vendor or company name",
    "vendor_tax_id": "inferred tax or VAT ID or null",
    "invoice_number": "inferred invoice number or identifier",
    "issue_date": "YYYY-MM-DD or document date",
    "due_date": "YYYY-MM-DD or null",
    "currency": "USD, EUR, GBP, or detected currency",
    "subtotal": 0.0,
    "tax_amount": 0.0,
    "total_amount": 0.0
  },
  "confidence_score": 98.5,
  "raw_summary": "one sentence summarizing the document"
}
Do not include any conversational preamble, explanations, or markdown fences. Output valid JSON only."""


class BedrockExtractionService:
    """Manages document analysis through Amazon Bedrock Foundation Models."""

    def __init__(self, bedrock_client: Any = None, model_id: str | None = None) -> None:
        self.settings = get_settings()
        self.client = bedrock_client or get_bedrock_runtime_client()
        self.model_id = model_id or self.settings.bedrock_model_id

    def extract_invoice_data(
        self,
        document_bytes: bytes,
        content_type: str,
    ) -> InvoiceExtractionResult:
        """Process document bytes using Bedrock Claude Vision and parse structured output."""
        base64_data = base64.b64encode(document_bytes).decode("utf-8")

        # Prepare multimodal content block based on document format
        content_blocks: list[dict[str, Any]] = []

        if content_type.lower() == "application/pdf":
            content_blocks.append(
                {
                    "type": "document",
                    "source": {
                        "type": "base64",
                        "media_type": "application/pdf",
                        "data": base64_data,
                    },
                }
            )
        else:
            # Image format (image/png, image/jpeg, image/jpg)
            media_type = "image/png" if "png" in content_type.lower() else "image/jpeg"
            content_blocks.append(
                {
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": media_type,
                        "data": base64_data,
                    },
                }
            )

        content_blocks.append(
            {
                "type": "text",
                "text": "Extract all invoice data, line items, taxes, and vendor details into the requested JSON schema.",
            }
        )

        request_body = {
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 4096,
            "temperature": 0.0,
            "system": EXTRACTION_SYSTEM_PROMPT,
            "messages": [
                {
                    "role": "user",
                    "content": content_blocks,
                }
            ],
        }

        try:
            logger.info(f"Invoking Bedrock model {self.model_id} for content type {content_type}")
            response = self.client.invoke_model(
                modelId=self.model_id,
                contentType="application/json",
                accept="application/json",
                body=json.dumps(request_body),
            )

            response_body = json.loads(response["body"].read().decode("utf-8"))
            raw_text = ""
            for item in response_body.get("content", []):
                if item.get("type") == "text":
                    raw_text += item.get("text", "")

            return self._parse_model_output(raw_text)
        except ClientError as e:
            logger.error(f"Amazon Bedrock invocation error: {e}")
            raise
        except Exception as e:
            logger.error(f"Failed to process Bedrock extraction response: {e}")
            raise

    def _parse_model_output(self, raw_text: str) -> InvoiceExtractionResult:
        """Clean and convert model string output into InvoiceExtractionResult schema."""
        cleaned = raw_text.strip()
        # Strip potential markdown code fence blocks ```json ... ```
        if "```" in cleaned:
            match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", cleaned, re.DOTALL)
            if match:
                cleaned = match.group(1)

        try:
            data = json.loads(cleaned)
        except json.JSONDecodeError as e:
            logger.warning(f"Could not parse raw LLM output as clean JSON: {e}. Attempting fallback.")
            # Fallback regex search for JSON object boundary
            start = cleaned.find("{")
            end = cleaned.rfind("}")
            if start != -1 and end != -1:
                data = json.loads(cleaned[start : end + 1])
            else:
                raise ValueError(f"Unparseable Bedrock response: {raw_text[:200]}") from e

        # Extract dynamic key-value pairs and tables
        key_value_pairs = data.get("key_value_pairs") or {}
        tables = data.get("tables") or []
        document_title = data.get("document_title")

        # Inferred normalized dictionary (or top-level attributes fallback)
        normalized = data.get("normalized") or {}

        vendor_name = (
            normalized.get("vendor_name")
            or data.get("vendor_name")
            or key_value_pairs.get("Vendor Name")
            or key_value_pairs.get("Vendor")
            or key_value_pairs.get("Company")
            or "Unknown Vendor"
        )

        invoice_number = (
            normalized.get("invoice_number")
            or data.get("invoice_number")
            or key_value_pairs.get("Invoice Number")
            or key_value_pairs.get("Invoice ID")
            or key_value_pairs.get("Bill Number")
            or key_value_pairs.get("Receipt #")
            or "UNKNOWN"
        )

        vendor_tax_id = (
            normalized.get("vendor_tax_id")
            or data.get("vendor_tax_id")
            or key_value_pairs.get("VAT ID")
            or key_value_pairs.get("Tax ID")
            or key_value_pairs.get("GSTIN")
            or key_value_pairs.get("SIRET")
        )

        issue_date = (
            normalized.get("issue_date")
            or data.get("issue_date")
            or key_value_pairs.get("Issue Date")
            or key_value_pairs.get("Date")
            or ""
        )

        due_date = (
            normalized.get("due_date")
            or data.get("due_date")
            or key_value_pairs.get("Due Date")
        )

        currency = (
            normalized.get("currency")
            or data.get("currency")
            or key_value_pairs.get("Currency")
            or "USD"
        )

        subtotal = float(normalized.get("subtotal") or data.get("subtotal") or 0.0)
        tax_amount = float(normalized.get("tax_amount") or data.get("tax_amount") or 0.0)
        total_amount = float(normalized.get("total_amount") or data.get("total_amount") or 0.0)

        # Construct LineItemSchema items safely
        line_items = [
            LineItemSchema(
                description=li.get("description", "Item"),
                quantity=float(li.get("quantity", 1.0)),
                unit_price=float(li.get("unit_price", 0.0)),
                amount=float(li.get("amount", 0.0)),
                sku=li.get("sku"),
            )
            for li in data.get("line_items", [])
        ]

        tax_breakdowns = [
            TaxBreakdownSchema(
                tax_type=tb.get("tax_type", "VAT"),
                rate_percentage=float(tb.get("rate_percentage", 0.0)),
                amount=float(tb.get("amount", 0.0)),
            )
            for tb in data.get("tax_breakdowns", [])
        ]

        return InvoiceExtractionResult(
            document_title=document_title,
            key_value_pairs=key_value_pairs,
            tables=tables,
            extracted_data=data,
            vendor_name=str(vendor_name),
            vendor_tax_id=str(vendor_tax_id) if vendor_tax_id else None,
            invoice_number=str(invoice_number),
            issue_date=str(issue_date),
            due_date=str(due_date) if due_date else None,
            currency=str(currency),
            subtotal=subtotal,
            tax_amount=tax_amount,
            total_amount=total_amount,
            confidence_score=float(data.get("confidence_score", 95.0)),
            line_items=line_items,
            tax_breakdowns=tax_breakdowns,
            raw_summary=data.get("raw_summary"),
        )
