# Retest Checklist (`audit/05_RETEST_CHECKLIST.md`)

- [ ] **F-001**: Remove `JWT_DEFAULT_SECRET` fallback in `src/server/auth.ts:31` (fail fast if `JWT_SECRET` env var is missing in non-test/non-local-dev).
- [ ] **F-002**: Protect `POST /api/ledger/failover` in `src/server/index.ts:2978` with `requireAuth` + `requireRoles("landlord", "admin")`.
- [ ] **F-003**: Run `pnpm audit --prod` in an environment with `pnpm` installed and resolve any High/Critical advisories.
- [ ] **F-004**: Add `Content-Security-Policy` header and `RUNBOOK.md` / `COMPLIANCE_STATUS.md` before production launch.
