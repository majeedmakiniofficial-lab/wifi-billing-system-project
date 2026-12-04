# Local installation

## Requirements
- Node.js 20+
- npm 10+
- Docker + Docker Compose

## Start dependencies
```bash
docker compose up -d
cp .env.example .env
```
Generate secrets (example):
```bash
openssl rand -base64 32 # use for JWT_SECRET (or generate a separate hex secret)
openssl rand -base64 32 # APP_ENCRYPTION_KEY; must decode to exactly 32 bytes
```

## Install and initialize API
```bash
npm install
cd apps/api
npx prisma generate
npx prisma db push
cd ../..
npm run db:seed --workspace apps/api
npm run dev:api
```
In another terminal:
```bash
npm run dev:web
```
Open http://localhost:3000. The portal expects API at http://localhost:4000. Create packages and enabled payment provider records in PostgreSQL before packages appear. For local development, use Prisma Studio (`cd apps/api && npx prisma studio`). Do not mark a payment successful manually in production.

## Required configuration
- `DATABASE_URL`, `APP_ENCRYPTION_KEY`, `PAYMENT_WEBHOOK_SECRET`
- Provider-specific credentials and webhook URL
- Router management credentials stored encrypted and restricted by firewall
- Captive portal/gateway configuration to map password-only user input to internal account identity

## Important
The checkout UI currently creates a pending order only. It does not initiate a real charge until a payment provider adapter is implemented and configured. Never expose webhook endpoints without provider-specific signature verification.
