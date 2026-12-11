# Compliance Status (`audit/04_COMPLIANCE_STATUS.md`)

| Item (ID) | Applies? | Status | Evidence / Location | Owner |
|---|---|---|---|---|
| IN-01 Consent & notice | Yes | PARTIAL | UI has privacy/compliance tests (`privacy.test.ts`), but no standalone DPDP notice/withdrawal flow | Product / Legal |
| IN-05 Security safeguards | Yes | PARTIAL | `secureHeaders`, RBAC, `token_version` revocation, rate limiting; fallback JWT secret (F-001) | Engineering |
| IN-14 CERT-In 6h / 180d logs | Yes | NEEDS LEGAL | No `RUNBOOK.md` or 180-day log-retention policy documented | Ops / Legal |
| IN-18 Aadhaar masking | Yes | DONE | `privacy.test.ts` & `Aadhaar_Sharma_Aadhaar_Card.pdf` masking logic | Engineering |
