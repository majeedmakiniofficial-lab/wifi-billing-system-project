# SMART WIFI BILLING SYSTEM

A TypeScript/PostgreSQL foundation for an automated hotspot billing platform. Includes a responsive customer package portal, Express API, Prisma data model, secure password generation/storage primitives, payment event verification contract, and a MikroTik RouterOS REST adapter.

## Current implementation status

- Implemented: package listing, pending checkout creation, unique credential generation, password hashing/encryption, generic signed-webhook verification contract, payment amount/currency checks, basic password-only account lookup, Prisma schema and sample package seed, starter customer portal, MikroTik hotspot user/session operations.
- Not yet implemented: production provider-specific payment initiation/webhooks, SMS/WhatsApp delivery, complete admin dashboard and RBAC APIs, expiry/reconciliation workers, production FreeRADIUS SQL/gateway mapping, and tested Omada/UniFi/OpenWrt/pfSense adapters.
- Therefore this is an engineering starter/vertical-slice, **not a production-ready system**. See `docs/ARCHITECTURE.md` for the mandatory work before launch.

See `docs/INSTALL.md` to run locally.
