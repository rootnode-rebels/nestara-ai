# Security, Bugs & Release Readiness Audit (`audit/REPORT.md`)

## 1. Executive Summary
**Verdict: NO-GO** (for production release; acceptable for local demo only).
While core authentication, RBAC on back-office routes, security headers, and all 73 unit/integration tests pass, **2 High/Medium findings** and **1 unverified supply-chain check** block a production release:
1. Hardcoded fallback `JWT_DEFAULT_SECRET` in `src/server/auth.ts:31` (High).
2. Unauthenticated state-changing `POST /api/ledger/failover` endpoint in `src/server/index.ts:2978` (Medium).
3. Dependency vulnerability scan (`pnpm audit`) is `NOT VERIFIED` locally because `pnpm` is not installed (Medium).

*(Note: I authored `src/client/components/ledger/ledger-explorer-page.tsx`, `src/client/app.tsx` edits, and `/api/ledger/overview` + `/api/ledger/failover` in `src/server/index.ts` in earlier turns; those paths were audited strictly.)*

## 2. Scope & Limitations
- **Target**: Localhost only (`http://localhost:5173`, `http://localhost:8787`). No staging/production URL tested.
- **Tests**: `npm run typecheck` (0 errors), `npm test` (10/10 files, 73/73 tests passed), `npm run build` (passed).

## 3. Findings Table
| ID | Severity | Title | Location |
|---|---|---|---|
| F-001 | High | Hardcoded fallback JWT secret | `src/server/auth.ts:31` |
| F-002 | Medium | Unauthenticated `POST /api/ledger/failover` | `src/server/index.ts:2978` |
| F-003 | Medium | Dependency audit `NOT VERIFIED` (`pnpm` missing) | `pnpm-lock.yaml` |

## 4. Detailed Findings

### F-001: Hardcoded fallback JWT secret
- **Severity**: High
- **Category**: Secret Exposure / Weak Auth
- **Control(s) violated**: SEC-20, AG-06
- **Location**: `src/server/auth.ts:31`
- **Description**: `JWT_DEFAULT_SECRET` is hardcoded in source and used if `c?.env?.JWT_SECRET` is unset.
- **Recommended fix**: Require `JWT_SECRET` in `c.env` for non-local/non-test environments and fail fast if missing.

### F-002: Unauthenticated `POST /api/ledger/failover`
- **Severity**: Medium
- **Category**: Broken Access Control
- **Control(s) violated**: SEC-02, SEC-09
- **Location**: `src/server/index.ts:2978`
- **Description**: Any anonymous caller can toggle the server-side failover state via `POST /api/ledger/failover`.
- **Recommended fix**: Guard `POST /api/ledger/failover` with `requireAuth` and `requireRoles("landlord", "admin")`.

### F-003: Dependency audit `NOT VERIFIED`
- **Severity**: Medium
- **Category**: Supply Chain
- **Control(s) violated**: SEC-15
- **Location**: `pnpm-lock.yaml`
- **Description**: `npm audit` failed (`ENOLOCK`) and `pnpm` is not installed, so dependency CVEs were not scanned.
- **Recommended fix**: Run `pnpm audit --prod` in CI.

## 5. Positive Observations
- `secureHeaders` (HSTS, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `CORP: same-origin`) and strict CORS (no wildcard/reflected origins) verified on `http://localhost:8787/api/health`.
- Anonymous requests to `/api/tenants`, `/api/leases`, `/api/documents`, `/api/settings` all returned `401`.
- All 73 tests across 10 Vitest suites pass.
