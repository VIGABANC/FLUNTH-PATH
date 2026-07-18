# FluentPath Baseline Security Report

Date: 2026-07-02

## Executive Result

Security baseline gate: PASS WITH RECORDED RISKS.

The Step 3 gate is satisfied because the repository attack surface, trust boundaries, positive controls, scanner limits and validated findings are documented. This is not a final security release pass. Confirmed and likely findings are intentionally carried into Step 6 for remediation.

## Evidence Reviewed

- Master plan and Step 1/2 outputs under `docs/project-blueprint/`.
- Installed skill instructions for `secure-project-engineer`.
- Repository structure, package scripts and Next/React/Prisma/Supabase implementation.
- Authentication and authorization helpers under `src/lib/auth.ts`, `src/lib/supabase/**`, `src/lib/admin/**`.
- API routes under `src/app/api/**`.
- Admin Phase 10 services and route handlers.
- AI paths for grammar tutor, standalone tutor, reading lookup, writing and speaking.
- Speaking private storage helpers and routes.
- Prisma schema and migrations.
- `.gitignore`, `.env.example`, package manifest and npm audit output.

## Commands Executed

| Command | Result |
|---|---|
| `Test-Path docs\project-blueprint\09-authoritative-target-blueprint.md` and related Step 2 outputs | Required previous-step outputs existed |
| `git log -2 --oneline` | Step 2 commit `5d78d4b`; Step 1 commit `81e5cd4` |
| `python ...\security_tool_inventory.py ...` | npm and pnpm available; most security scanners unavailable |
| `python ...\detect_stack.py --json C:\Users\LENOVO\Desktop\FluentPath` | Detected TypeScript/JavaScript, Next.js, React, npm/yarn/pnpm lockfiles |
| `npm audit --json` | Persisted to `security/npm-audit.json`; 5 moderate, 0 high, 0 critical |
| `node -e "JSON.parse(...)"` | `security/baseline-findings.json` and `security/npm-audit.json` parse successfully after regenerating npm audit output without BOM |
| `npm audit --audit-level=high` | Exit 0; printed 5 moderate advisories, no high or critical advisories |
| `npx prisma validate` | Pass |
| `npm run lint` | Pass with 22 warnings, 0 errors |
| `npx vitest run` | Pass; 18 files, 95 tests |
| `npx tsc --noEmit` | Fail; pre-existing `tests/components/PlacementTestClient.test.tsx` readonly fixture arrays incompatible with mutable prop type at lines 62 and 82 |
| `node --version; npm --version; npm pkg get dependencies devDependencies scripts` | Node `v24.13.1`, npm `11.8.0`, package stack captured |
| `rg` security pattern searches | Located auth checks, AI output handling, storage service-role usage, process-memory stores and rate-limit code |
| Targeted `Get-Content` with line numbering | Inspected concrete source files before findings were recorded |

## Confirmed Findings

| ID | Severity | Summary |
|---|---:|---|
| SEC-001 | High | Grammar AI tutor renders AI-controlled content with `dangerouslySetInnerHTML`. |
| SEC-002 | Medium | Admin Phase 10 audit/content/user/AI ops state uses process memory despite durable Prisma models. |
| SEC-003 | Medium | No explicit application security headers or CSP are configured in `next.config.ts`. |
| SEC-005 | Medium | npm audit reports moderate Next/PostCSS and Prisma dev-chain advisories. |

## Likely Findings

| ID | Severity | Summary |
|---|---:|---|
| SEC-004 | Medium | AI/high-cost routes do not show shared durable rate limits or quotas. |

## Informational Findings

| ID | Severity | Summary |
|---|---:|---|
| SEC-006 | Low | Legacy IELTS Map-backed helper exports remain in the production module alongside persisted helpers. |

## Positive Controls

- IELTS attempts are tied to authenticated user IDs and locked-mode browser-supplied Writing/Speaking scores are rejected.
- Writing submission validates draft ownership and stores server-side `userId`.
- Speaking recording upload/playback/delete routes authenticate users and enforce user-owned object paths.
- Reading lookup validates AI result shape with Zod before returning/caching.
- Standalone tutor renders AI answer text without `dangerouslySetInnerHTML`.
- `.gitignore` ignores `.env*` and `*.pem`; `.env.example` contains placeholders.

## Assumptions, Limitations and Unresolved Risks

- Live Supabase RLS policies, storage bucket policies, OAuth provider settings, deployed cookies and production headers were not verified.
- `.env` and `.env.local` were not printed; no secret values were recorded in this report.
- No destructive migrations, credential rotation or production infrastructure changes were performed.
- Security scanners beyond npm audit were not locally available and were not installed silently.
- Step 1's TypeScript baseline failure in `tests/components/PlacementTestClient.test.tsx` remains unrelated to this read-only security baseline and was reproduced during Step 3 validation.

## Step 3 Decision

Proceed to Step 4.

Rationale: the baseline attack surface and validated findings exist in `security/`, with a clear remediation source of truth for Step 6. No Step 3 blocker prevents design-system audit work from beginning, provided security findings remain open and are not misrepresented as fixed.
