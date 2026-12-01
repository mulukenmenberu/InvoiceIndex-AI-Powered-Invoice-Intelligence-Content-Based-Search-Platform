"""User domain entity."""

from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from typing import Any


@dataclass
class User:
    """User account entity stored in DynamoDB."""

    user_id: str
    email: str
    password_hash: str
    full_name: str | None = None
    plan_tier: str = "free"
    created_at: str = ""

    def __post_init__(self) -> None:
        if not self.created_at:
            self.created_at = datetime.now(timezone.utc).isoformat()

    def to_dynamodb_item(self) -> dict[str, Any]:
        """Format as DynamoDB item."""
        data = asdict(self)
        data["pk"] = f"USER#{self.user_id}"
        data["sk"] = "PROFILE"
        data["gsi1pk"] = f"EMAIL#{self.email.lower()}"
        data["gsi1sk"] = "PROFILE"
        return data

    @classmethod
    def from_dynamodb_item(cls, item: dict[str, Any]) -> "User":
        """Reconstruct User instance from DynamoDB item."""
        return cls(
            user_id=item.get("user_id", ""),
            email=item.get("email", ""),
            password_hash=item.get("password_hash", ""),
            full_name=item.get("full_name"),
            plan_tier=item.get("plan_tier", "free"),
            created_at=item.get("created_at", ""),
        )
