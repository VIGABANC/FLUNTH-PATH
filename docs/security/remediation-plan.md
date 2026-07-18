# FluentPath Security Remediation Plan

Date: 2026-07-02

Source of truth: `security/baseline-findings.json`

## Prioritization

| Order | Finding | Priority | Target step | Required outcome |
|---:|---|---|---|---|
| 1 | SEC-001 AI tutor HTML injection | P1 | Step 6 | Remove unsafe HTML rendering and add regression coverage. |
| 2 | SEC-003 missing headers/CSP | P1 | Step 6 | Add framework-native security headers with compatible CSP. |
| 3 | SEC-004 durable rate limits/quotas | P1 | Step 6 | Add reusable rate-limit controls to AI/high-cost routes where technically feasible. |
| 4 | SEC-002 in-memory admin operational state | P1 | Step 6 | Replace at least audit/AI ops/admin workflow critical paths with Prisma-backed persistence or document a scoped blocker if migration risk is too high. |
| 5 | SEC-005 dependency advisories | P2 | Step 6 or Step 9 | Upgrade where compatible; otherwise document accepted moderate risk and require no high/critical audit findings. |
| 6 | SEC-006 legacy IELTS helpers | P3 | Step 6 or later | Remove, isolate or guard legacy helper surface. |

## Planned Remediation Checks

### SEC-001

- Replace `dangerouslySetInnerHTML` in `src/components/grammar/ai-tutor-panel.tsx`.
- Preserve bold/newline rendering only through safe React nodes or plain text.
- Add component/helper test with HTML payload.
- Validate with `npx vitest run` and targeted test.

### SEC-003

- Read relevant Next.js 16 documentation under `node_modules/next/dist/docs/` before editing `next.config.ts`.
- Add `headers()` policy with:
  - `Content-Security-Policy` or staged `Content-Security-Policy-Report-Only` if strict CSP breaks local functionality.
  - `X-Content-Type-Options: nosniff`.
  - `Referrer-Policy`.
  - `Permissions-Policy`.
  - frame protection via CSP `frame-ancestors` and/or `X-Frame-Options`.
- Add a regression test or static assertion for header configuration.

### SEC-004

- Implement a shared rate-limit helper with deterministic tests.
- Apply to:
  - `src/app/api/academy/tutor/route.ts`
  - `src/app/api/tutor/chat/route.ts` if replacing the existing in-memory ad hoc limiter
  - high-cost upload/evaluation issuance paths where compatible
- Avoid adding external infrastructure silently. If durable store requires production Redis/edge storage not present, implement a local conservative helper and record deployment residual risk.

### SEC-002

- Inspect Prisma model compatibility and current tests before editing.
- Prefer minimal Prisma-backed changes:
  - Persist `appendAudit` and `listAudit` to `AdminAuditLog`.
  - Persist AI model aliases/prompts/metrics to `AiModelAlias`, `AiPromptTemplate`, `AiPromptVersionRecord`, `AiOpsMetric`.
  - Consider content/user workflow persistence if existing route contracts can be maintained safely.
- Add tests for persistence and permission behavior.
- Do not run destructive migrations without explicit authorization.

### SEC-005

- Check whether Next 16.2.9 / Prisma 7.8.0 have compatible patched releases.
- Avoid applying npm audit's semver-major/downgrade suggestions blindly.
- For final security gate, require `npm audit --audit-level=high` to pass or document an upstream blocker.

### SEC-006

- Mark old IELTS helpers as deprecated/test-only or remove them if no imports rely on them.
- Add static import regression if removed later.

## Validation Plan

Run after security hardening changes in Step 6:

- `npx prisma validate`
- `npx tsc --noEmit`
- `npm run lint`
- `npx vitest run`
- `npm run build`
- `npx playwright test`
- `npm audit --audit-level=high`
- targeted security tests added for remediated findings

Known baseline limitation: `npx tsc --noEmit` currently fails in `tests/components/PlacementTestClient.test.tsx` before Step 3 security changes. Step 6 should either fix this unrelated type fixture issue or keep it explicitly separate from security-remediation validation.
