# Redaction Example

Raw private values should not be copied into portable memory files.

Instead of:

```text
Email me at raw-private-address@example.test about billing.
```

Store:

```json
{
  "content": "User shared a private contact detail for billing follow-up.",
  "redaction": {
    "contains_sensitive": true,
    "strategy": "masked",
    "example": "email: a***@example.com"
  }
}
```

This keeps the memory useful without preserving the sensitive value.
