# Audit Scope (`audit/00_SCOPE.md`)

- **Project**: Nestara AI (`@clawnify/open-property`) — Digital Property Rental & Intelligence System
- **Workspace**: `D:\projects\nestaraai\Nestara-AI-main`
- **Stack**: React 19, Vite 6, Tailwind CSS v4, Hono v4, Cloudflare Workers, Cloudflare D1 (SQLite), Vitest
- **Pass 1 Rules**: Read-only audit; no source code modifications outside `audit/`.
- **In Scope**:
  - Secrets & repository hygiene (§2)
  - Dependencies & supply chain (§3)
  - Static code review & endpoint inventory (§4)
  - Dynamic/runtime checks against local dev (`http://localhost:5173`, `http://localhost:8787`) (§5)
  - Active module checks: M1 Auth, M3 Files, M4 AI, M10 Sensitive Data (§6)
  - Functional bugs, reliability, tests, UX/accessibility, privacy/legal (§7–§9)
- **Out of Scope / Limitations**:
  - Production/external targets (none; local/dev only)
  - Legal opinions (implementation checks only; items marked `NEEDS LEGAL` for human/DPO review)
