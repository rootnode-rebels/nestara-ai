# Endpoint Inventory (`audit/01_ENDPOINTS.md`)

| Method | Path | Handler (`src/server/index.ts`) | Auth | Role | Rate Limit |
|---|---|---|---|---|---|
| POST | `/api/auth/register` | L870 | Public | Any | 10 / 5m |
| POST | `/api/auth/login` | L962 | Public | Any | 10 / 5m |
| GET | `/api/auth/me` | L1080 | Required | Any | None |
| POST | `/api/auth/logout` | L1103 | Required | Any | None |
| GET | `/api/public/listings` | L1117 | Public | Any | None |
| POST | `/api/public/apply` | L2144 | Public | Any | 15 / 30m |
| POST | `/api/ai/recommend` | L1225 | Public | Any | 30 / 1m |
| POST | `/api/ai/compare` | L1257 | Public | Any | 30 / 1m |
| GET/POST/PUT/DEL | `/api/properties*`, `/api/units*` | L1320–1445 | Required | `landlord`/`admin` | None |
| GET/POST/PUT/DEL | `/api/tenants*`, `/api/leases*` | L1468–1708 | Required | `landlord`/`admin` | None |
| GET/POST/PUT/DEL | `/api/rent-charges*`, `/api/payments*` | L1755–1905 | Required | `landlord`/`admin` | None |
| GET/POST/DEL | `/api/documents*` | L2500–2752 | Required | `landlord`/`admin` | None |
| GET | `/api/tenant/portal` | L2188 | Required | `tenant` | None |
| GET | `/api/ledger/overview` | L2897 | Public | Any | None |
| POST | `/api/ledger/failover` | L2978 | **None (Finding)** | Any | None |
| GET/PUT | `/api/settings` | L2864–2875 | Required | `landlord`/`admin` | None |
| GET | `/api/health` | L2985 | Public | Any | None |
