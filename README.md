# VLE SmartDesk
All-in-One Digital Service & Print Portal.

## Backend foundation
- Cloudflare Worker API under `/api/v1`
- Cloudflare D1 relational database
- PBKDF2 password hashing and signed 12-hour bearer sessions
- Operator registration with admin approval
- Admin bootstrap protected by a one-time setup secret
- Wallet ledger, order creation, service catalogue and operator controls

## Cloudflare setup required
1. Open **Workers & Pages → D1 SQL Database → Create database** and name it `vle-smartdesk-db`.
2. Copy the real Database ID from Cloudflare.
3. Add the D1 binding to `wrangler.toml`: binding name `DB`, database name `vle-smartdesk-db`, and the actual Database ID. The placeholder must be replaced.
4. In D1 Console, execute all SQL from `migrations/0001_initial.sql`.
5. In Worker Settings → Variables and Secrets, add:
   - `JWT_SECRET`: a random secret of at least 32 characters.
   - `ADMIN_SETUP_KEY`: a separate one-time setup secret.
6. Deploy again.

## First administrator
Send POST to `/api/v1/admin/bootstrap` with header `x-admin-setup-key: YOUR_SETUP_KEY` and JSON body `{"name":"Admin name","email":"admin@example.com","password":"A-long-unique-password" }`. After the first admin is created, delete `ADMIN_SETUP_KEY` from Worker settings.

## API routes
- `GET /api/v1/health`
- `POST /api/v1/auth/register` (new operators await admin approval)
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `GET /api/v1/services`
- `GET /api/v1/wallet`
- `GET /api/v1/transactions`
- `GET|POST /api/v1/orders`
- `GET /api/v1/admin/operators`
- `PATCH /api/v1/admin/operators/:id`
- `PATCH /api/v1/admin/services/:id`
- `GET /api/v1/admin/summary`

All monetary values are integer paise in the API/database. No payment gateway is connected; wallet top-ups must never be credited until a verified provider webhook is implemented. Do not store Aadhaar biometrics or create deceptive replicas of government IDs.

## Before production
This is a backend foundation, not a fully audited financial product. Add verified payment webhooks, immutable ledger reconciliation, rate limiting/WAF rules, audit logs, data-retention controls, backups, monitoring and a security review before accepting real customer documents or money.

<!-- cloudflare-build-trigger-2026-12-11 -->

<!-- cloudflare-reconnect-trigger-2026-12-11 -->
