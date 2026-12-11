# Authorization Test Matrix (`audit/02_AUTHZ_MATRIX.md`)

Tested against `http://localhost:8787` on `2026-12-11`:

| Caller | Target | Expected | Observed | Status |
|---|---|---|---|---|
| Anonymous | `GET /api/tenants` | 401 | `401` | PASS |
| Anonymous | `GET /api/leases` | 401 | `401` | PASS |
| Anonymous | `GET /api/documents` | 401 | `401` | PASS |
| Anonymous | `GET /api/settings` | 401 | `401` | PASS |
| Anonymous | `GET /api/ledger/overview` | 200 | `200` | PASS |
| Anonymous | `POST /api/ledger/failover` | 401/403 | Unprotected (no auth middleware) | FAIL (F-002) |
| Hostile Origin | `GET /api/health` (`Origin: https://evil.example.com`) | No reflected `ACAO` | No `Access-Control-Allow-Origin` returned | PASS |
