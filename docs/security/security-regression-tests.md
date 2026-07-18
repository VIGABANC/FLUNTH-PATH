# Step 6 Security Regression Tests

Date: 2026-07-03

## Added Or Updated Tests

- `tests/components/AiTutorPanel.test.tsx`
  - Verifies AI tutor output containing HTML-like text is rendered as text, not DOM.
- `tests/security-hardening.test.ts`
  - Verifies configured Next.js security headers and CSP directives.
  - Verifies shared rate limiter blocks over-limit requests.
  - Verifies shared rate limiter separates users and buckets.
  - Verifies production IELTS attempt routes do not import legacy in-memory helpers.

## Targeted Test Commands

- `npx vitest run tests/security-hardening.test.ts tests/components/AiTutorPanel.test.tsx tests/phase10.test.ts tests/phase10-routes.test.ts`
  - Result: PASS.
  - Coverage: AI output encoding, header policy, rate-limit helper, Phase 10 route contracts, Phase 10 service authorization.
- `npx vitest run tests/security-hardening.test.ts`
  - Result: PASS.
  - Coverage: Step 6 hardening tests only.

## Release-Gate Commands To Rerun

- `npx prisma validate`
- `npx tsc --noEmit`
- `npm run lint`
- `npx vitest run`
- `npm run build`
- `npx playwright test`
- `npm audit --audit-level=high`

## Known Gaps

- No live Supabase RLS, storage bucket policy or OAuth provider tests were run locally.
- No active DAST or external scanner was run.
- Rate limiting was unit-tested locally; distributed enforcement should be verified in staging.
