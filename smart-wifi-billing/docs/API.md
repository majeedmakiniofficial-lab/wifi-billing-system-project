# API (initial)

- `GET /health` — service/database health.
- `GET /api/packages` — active packages.
- `POST /api/checkout` — create pending order. Body: `{ "packageId": "...", "phone": "+255...", "providerCode": "selcom" }`.
- `POST /api/login` — demo password-only account lookup. Body: `{ "password": "..." }`.
- `POST /api/webhooks/:provider` — raw-body webhook endpoint; currently generic HMAC-SHA256 contract. Provider-specific adapters must replace generic normalization before production.

All money amounts are integer TZS. Duration is seconds. Data limits are bytes; speed fields are kilobits per second.
