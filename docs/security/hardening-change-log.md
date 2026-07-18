# Step 6 Security Hardening Change Log

Date: 2026-07-03

Skill: `secure-project-engineer`

Source baseline: `security/baseline-findings.json`

## Changes Implemented

### SEC-001 - AI Tutor Output Encoding

- Removed the Grammar Academy tutor `dangerouslySetInnerHTML` sink during Step 5.
- Added `SafeTutorMessageContent` to render emphasis and line breaks as React nodes only.
- Added `tests/components/AiTutorPanel.test.tsx` to prove HTML-like model output remains text and does not become DOM.

### SEC-002 - Admin Operational Durability

- Added best-effort Prisma persistence for admin audit events in `src/lib/admin/phase10-audit.ts` using the existing `admin_audit_logs` model when available.
- Added durable audit listing path through `listAuditDurable` and updated `src/app/api/admin/phase10/audit/route.ts`.
- Preserved existing in-memory behavior for local tests and environments where Prisma admin models are unavailable.
- Did not migrate content workflow, role workflow or AI ops maps in this step because those changes would affect larger business workflows and require broader migration/rollback planning.

### SEC-003 - Security Headers And CSP

- Added `headers()` to `next.config.ts`.
- Added `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `X-DNS-Prefetch-Control`.
- Used a compatible non-nonce CSP based on the local Next.js 16 documentation to avoid disabling static optimization during this hardening step.
- Added `tests/security-hardening.test.ts` assertions for required headers and baseline CSP directives.

### SEC-004 - AI And High-Cost Rate Limits

- Added shared server-side rate limiting helper in `src/lib/security/rate-limit.ts`.
- The helper uses Prisma `aiUsageLog` as a durable request ledger when available and falls back to in-memory limits for local/test environments.
- Applied the shared limiter to:
  - `src/app/api/academy/tutor/route.ts`
  - `src/lib/analytics/tutor.ts` through standalone tutor generation
  - `src/app/api/speaking/upload/route.ts` for signed upload issuance
- Added 429 responses with `Retry-After` for rate-limit failures.
- Added regression tests for bucket/user isolation and over-limit blocking.

### SEC-005 - Dependency Advisories

- Ran `npm audit --audit-level=high`: PASS, no high or critical advisories.
- Ran `npm audit --json`: still reports 5 moderate advisories.
- Checked published package versions with `npm view next version`, `npm view prisma version` and `npm view @prisma/client version`.
- Did not run `npm audit fix --force` because npm would install breaking/downgrade paths (`next@9.3.3` and `prisma@6.19.3`) instead of a safe compatible fix.

### SEC-006 - Legacy IELTS Helper Guard

- Added a static regression test that production IELTS attempt routes do not import legacy in-memory helpers from `src/lib/ielts/attempt-store.ts`.
- Legacy helpers remain in the module and are documented as residual low risk until they can be removed or moved to tests.

## Commands Run

- `npx tsc --noEmit` - PASS.
- `npx vitest run tests/security-hardening.test.ts tests/components/AiTutorPanel.test.tsx tests/phase10.test.ts tests/phase10-routes.test.ts` - PASS, 4 files and 22 tests.
- `npx vitest run tests/security-hardening.test.ts` - PASS, 1 file and 4 tests.
- `npm audit --audit-level=high` - PASS, moderate advisories only.
- `npm audit --json` - completed with audit JSON showing 5 moderate, 0 high, 0 critical.
- `npm view next version` - latest returned `16.2.10`.
- `npm view prisma version` - latest returned `7.8.0`.
- `npm view @prisma/client version` - latest returned `7.8.0`.

## Limitations

- Full distributed rate limiting still depends on production database availability or a future approved edge/cache store.
- Phase 10 content, user and AI ops state are still process-local outside the audit path.
- CSP is a compatible baseline, not a strict nonce-based policy; stricter CSP should be tuned with report telemetry.
- Moderate dependency advisories remain accepted until upstream packages provide a compatible fix path.
