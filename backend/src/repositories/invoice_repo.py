"""DynamoDB repository for invoice document data."""

from typing import Any
from boto3.dynamodb.conditions import Attr, Key
from botocore.exceptions import ClientError
from src.core.config import get_settings
from src.core.logging import logger
from src.models.invoice import Invoice
from src.services.aws.client_factory import get_dynamodb_resource


class InvoiceRepository:
    """Manages CRUD operations and queries for Invoice records in DynamoDB."""

    def __init__(self, dynamodb_resource: Any = None, table_name: str | None = None) -> None:
        self.settings = get_settings()
        self.resource = dynamodb_resource or get_dynamodb_resource()
        self.table = self.resource.Table(table_name or self.settings.dynamodb_invoice_table)

    def save(self, invoice: Invoice) -> None:
        """Persist or update an invoice document record."""
        try:
            item = invoice.to_dynamodb_item()
            self.table.put_item(Item=item)
            logger.info(f"Saved invoice {invoice.invoice_id} for user {invoice.user_id}")
        except ClientError as e:
            logger.error(f"Failed to put invoice item: {e}")
            raise

    def get_by_id(self, user_id: str, invoice_id: str) -> Invoice | None:
        """Fetch invoice by user ID and invoice ID."""
        try:
            response = self.table.get_item(
                Key={
                    "pk": f"USER#{user_id}",
                    "sk": f"INVOICE#{invoice_id}",
                }
            )
            item = response.get("Item")
            if not item:
                return None
            return Invoice.from_dynamodb_item(item)
        except ClientError as e:
            logger.error(f"Failed to get invoice {invoice_id}: {e}")
            raise

    def list_by_user(self, user_id: str, limit: int = 50) -> list[Invoice]:
        """List all invoices belonging to a specific user, sorted by date."""
        try:
            response = self.table.query(
                KeyConditionExpression=Key("pk").eq(f"USER#{user_id}")
                & Key("sk").begins_with("INVOICE#"),
                Limit=limit,
                ScanIndexForward=False,
            )
            items = response.get("Items", [])
            return [Invoice.from_dynamodb_item(i) for i in items]
        except ClientError as e:
            logger.error(f"Failed to list invoices for user {user_id}: {e}")
            raise

    def delete(self, user_id: str, invoice_id: str) -> None:
        """Delete an invoice item from DynamoDB."""
        try:
            self.table.delete_item(
                Key={
                    "pk": f"USER#{user_id}",
                    "sk": f"INVOICE#{invoice_id}",
                }
            )
            logger.info(f"Deleted invoice {invoice_id} for user {user_id}")
        except ClientError as e:
            logger.error(f"Failed to delete invoice {invoice_id}: {e}")
            raise

    def find_by_s3_key(self, s3_key: str) -> Invoice | None:
        """Scan or search for invoice record by its unique S3 storage key."""
        try:
            response = self.table.scan(
                FilterExpression=Attr("s3_key").eq(s3_key),
                Limit=1,
            )
            items = response.get("Items", [])
            if not items:
                return None
            return Invoice.from_dynamodb_item(items[0])
        except ClientError as e:
            logger.error(f"Failed to query invoice by s3_key {s3_key}: {e}")
            raise

    def search(
        self,
        user_id: str,
        query_text: str | None = None,
        vendor: str | None = None,
        min_amount: float | None = None,
        max_amount: float | None = None,
        limit: int = 50,
    ) -> list[Invoice]:
        """Search and filter invoices for a user using token matching and attribute filters."""
        try:
            # Query the user partition
            response = self.table.query(
                KeyConditionExpression=Key("pk").eq(f"USER#{user_id}")
                & Key("sk").begins_with("INVOICE#"),
                Limit=limit * 2,
            )
            invoices = [Invoice.from_dynamodb_item(i) for i in response.get("Items", [])]

            # In-memory filter pipeline for rich token and multi-field search
            filtered: list[Invoice] = []
            tokens = [t.lower().strip() for t in (query_text or "").split() if t.strip()]

            for inv in invoices:
                # Vendor filter
                if vendor and vendor.lower() not in inv.vendor_name.lower():
                    continue

                # Amount ranges
                if min_amount is not None and inv.total_amount < min_amount:
                    continue
                if max_amount is not None and inv.total_amount > max_amount:
                    continue

                # Text query token check across vendor, number, line items, and dynamic key-value tokens
                if tokens:
                    inv_token_set = set(inv.search_tokens) if inv.search_tokens else set(inv.generate_search_tokens())
                    matches_all = True
                    for tok in tokens:
                        if not any(tok in t for t in inv_token_set):
                            matches_all = False
                            break
                    if not matches_all:
                        continue

                filtered.append(inv)
                if len(filtered) >= limit:
                    break

            return filtered
        except ClientError as e:
            logger.error(f"Search failed for user {user_id}: {e}")
            raise
