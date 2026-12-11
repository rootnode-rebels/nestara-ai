# Dependencies & Supply Chain (`audit/03_DEPENDENCIES.md`)

- **Lockfile**: `pnpm-lock.yaml` present and committed.
- **Vulnerability Scan**: `NOT VERIFIED` — `npm audit` failed with `ENOLOCK` (requires `package-lock.json`), and `pnpm` CLI is not installed in this environment.
- **Recommendation**: Run `pnpm audit --prod` in CI or install `pnpm` locally before release.
