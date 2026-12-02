"""Unit tests for Invoice and User domain models."""

from src.models.invoice import Invoice
from src.models.user import User


def test_user_model_serialization() -> None:
    user = User(
        user_id="user-01",
        email="alex@company.com",
        password_hash="salt:hash",
        full_name="Alex Morgan",
        plan_tier="pro",
    )

    item = user.to_dynamodb_item()
    assert item["pk"] == "USER#user-01"
    assert item["sk"] == "PROFILE"
    assert item["gsi1pk"] == "EMAIL#alex@company.com"

    reconstructed = User.from_dynamodb_item(item)
    assert reconstructed.user_id == user.user_id
    assert reconstructed.email == user.email
    assert reconstructed.full_name == user.full_name
    assert reconstructed.plan_tier == user.plan_tier


def test_invoice_model_serialization_and_tokens() -> None:
    invoice = Invoice(
        invoice_id="inv-99",
        user_id="user-01",
        s3_key="raw/user-01/inv-99.pdf",
        file_name="aws_invoice.pdf",
        content_type="application/pdf",
        vendor_name="Amazon Web Services",
        invoice_number="INV-2024-8842",
        currency="USD",
        subtotal=100.50,
        tax_amount=20.10,
        total_amount=120.60,
        line_items=[
            {"description": "EC2 compute instances", "quantity": 2, "unit_price": 50.25, "amount": 100.50}
        ],
    )

    item = invoice.to_dynamodb_item()
    assert item["pk"] == "USER#user-01"
    assert item["sk"] == "INVOICE#inv-99"

    # Search tokens should be populated
    tokens = item["search_tokens"]
    assert "amazon" in tokens
    assert "services" in tokens
    assert "ec2" in tokens
    assert "compute" in tokens

    # Reconstruct from DynamoDB item
    reconstructed = Invoice.from_dynamodb_item(item)
    assert reconstructed.invoice_id == "inv-99"
    assert reconstructed.total_amount == 120.60
    assert reconstructed.line_items[0]["description"] == "EC2 compute instances"


def test_dynamic_key_value_pairs_and_international_tokens() -> None:
    """Test that arbitrary headings, foreign tax IDs, and dynamic JSON are fully indexed and preserved."""
    invoice = Invoice(
        invoice_id="inv-fr-01",
        user_id="user-02",
        s3_key="raw/user-02/inv-fr-01.pdf",
        file_name="facture_paris.pdf",
        content_type="application/pdf",
        document_title="Facture Fiscale",
        key_value_pairs={
            "Raison Sociale": "Société Générale Cloud",
            "Numéro de Facture": "FAC-2024-998",
            "Numéro SIRET": "73282932000074",
            "TVA Intracommunautaire": "FR32732829320",
            "Taux TVA": "20%",
            "Total TTC": "2400.00 EUR",
            "Mode de Règlement": "Virement Bancaire",
        },
        tables=[
            {
                "name": "Prestations",
                "headers": ["Désignation", "Quantité", "Prix Unitaire", "Total HT"],
                "rows": [
                    {"Désignation": "Hébergement Haute Disponibilité", "Quantité": 1, "Total HT": "2000.00"}
                ],
            }
        ],
        raw_summary="Facture d'hébergement serveur pour le mois d'août 2024.",
    )

    item = invoice.to_dynamodb_item()
    tokens = item["search_tokens"]

    # Both keys (headings/titles) and values must be indexed as search tokens
    assert "facture" in tokens
    assert "fiscale" in tokens
    assert "siret" in tokens
    assert "73282932000074" in tokens
    assert "tva" in tokens
    assert "virement" in tokens
    assert "prestations" in tokens
    assert "disponibilité" in tokens

    # Round-trip reconstruction
    reconstructed = Invoice.from_dynamodb_item(item)
    assert reconstructed.document_title == "Facture Fiscale"
    assert reconstructed.key_value_pairs["Raison Sociale"] == "Société Générale Cloud"
    assert reconstructed.key_value_pairs["Numéro SIRET"] == "73282932000074"
    assert len(reconstructed.tables) == 1
    assert reconstructed.tables[0]["rows"][0]["Désignation"] == "Hébergement Haute Disponibilité"
