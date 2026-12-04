# Architecture and implementation notes

## Payment-to-access sequence

1. The portal requests active packages and creates a pending checkout.
2. A provider-specific payment adapter initiates the mobile-money push/payment request.
3. The provider webhook is authenticated using its documented signature scheme and normalized to the internal event contract.
4. The backend validates reference, amount and currency, then transitions the payment once (idempotent duplicate callbacks do not issue another account).
5. A provisioning service creates a per-customer account and a cryptographically random password; it stores a bcrypt hash and an AES-256-GCM encrypted copy for one-time delivery. Encryption key must be managed outside the database.
6. A router/RADIUS adapter provisions the internal identity. The customer-facing portal only asks for the password; a production captive-portal gateway must map that credential to the internal identity.
7. An expiry worker must disconnect sessions and disable the identity when `expiresAt` is reached.

## Password-only authentication caveat

RADIUS requires an identity attribute (normally `User-Name`) as well as an authentication secret. The customer can still enter only a password, but the captive portal or gateway must resolve that password to a server-side account identifier and submit the internal identity to RADIUS. Never configure the RADIUS username as a value the customer must type. The sample `/api/login` endpoint demonstrates password lookup, but production should use indexed credential lookup/tokenization and a gateway integration, not scan account hashes.

## Router support

MikroTik RouterOS REST adapter is an initial implementation for hotspot user provisioning, disconnection, disabling, bandwidth and usage. It intentionally reports authentication/expiry limitations: authentication occurs through the captive portal/gateway and expiry is enforced by the application worker. Omada, UniFi, OpenWrt and pfSense are represented as explicit unsupported adapters until each vendor integration is implemented and tested. RADIUS is the preferred cross-vendor layer, but still requires a configured FreeRADIUS server, SQL schema, NAS clients, accounting and CoA support.

## Production hardening still required

- Implement and contract-test official Selcom/M-Pesa/Mixx/Airtel Money/HaloPesa/AzamPesa provider adapters; each has different signatures, initiation APIs, status semantics and reconciliation rules.
- Add SMS and WhatsApp delivery adapters, retry queues, delivery receipts and a secure one-time credential retrieval session.
- Add authenticated admin API, RBAC enforcement, branch scoping, CSRF protection for cookie sessions, MFA, password reset and audit middleware.
- Add BullMQ expiry, reconciliation, webhook retry and notification workers. Worker must call router adapter and update account/session state transactionally.
- Add per-device enforcement, RADIUS accounting, CoA/disconnect, data quota enforcement and session synchronization.
- Replace demo password lookup with an indexed credential fingerprint lookup. Avoid storing recoverable passwords longer than the delivery window; if retained, rotate and restrict encryption keys using KMS/Vault.
- Add provider-specific webhook replay protection, timestamp tolerance, signature canonicalization and durable event inbox/outbox.
- Configure TLS, firewall management plane, secrets manager, backups, restore drills, monitoring and alerting.

This repository is a runnable foundation, not a certified production deployment. Production readiness requires provider sandbox certification and tests against each target router model/firmware.
