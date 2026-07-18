# FluentPath Security Attack Surface Baseline

Date: 2026-07-02

Step: 3 - Baseline threat model and security audit
Skill: secure-project-engineer
Mode: read-only full audit

## Scope

This baseline uses repository evidence from Steps 1 and 2 plus direct code inspection of the current application. No application code was modified in this step.

Standards referenced:

- OWASP ASVS 5.0.0: https://owasp.org/www-project-application-security-verification-standard/
- OWASP Top 10:2025: https://owasp.org/Top10/2025/en/
- OWASP LLMSVS 2.0 project: https://owasp.org/www-project-llm-verification-standard/

## Tool Inventory

Local tool inventory was recorded before scanner use.

| Tool | Result |
|---|---|
| Node.js | `v24.13.1` |
| npm | `11.8.0` |
| security tool inventory script | `security_tool_inventory.py` found `npm` and `pnpm`; semgrep, CodeQL, gitleaks, trufflehog, osv-scanner, trivy and syft were not available |
| stack detector | TypeScript/JavaScript, npm/yarn/pnpm lockfiles, Next.js, React |
| npm audit | 5 moderate advisories, 0 high, 0 critical; output persisted as `security/npm-audit.json` |

No tools were installed and no private code was uploaded.

## Entrypoints

| Surface | Evidence | Authentication | Notes |
|---|---|---|---|
| Public web routes | `src/app/page.tsx`, marketing/about/legal routes | Public | Primarily informational. |
| Supabase auth callback/logout | `src/app/auth/callback/route.ts`, `src/app/auth/signout/route.ts` | Supabase session | Uses server-side Supabase clients. |
| Dashboard pages | `src/app/(dashboard)/**` | Supabase user | Pages call `supabase.auth.getUser()` or route helpers. |
| Admin pages | `src/app/(admin)/layout.tsx`, `src/app/(admin)/admin/**` | Supabase user plus role | Layout checks profile roles and API routes use `requireAdminPermission`. |
| API routes | `src/app/api/**/route.ts` | Mixed public/auth/admin | Most learner-changing routes inspect `getCurrentUser()` or `supabase.auth.getUser()`. |
| Server actions | `src/app/(dashboard)/**/actions.ts` | Supabase user | Profile, placement, settings and vocabulary actions are server-side. |
| AI provider calls | `src/lib/grammar/ai.ts`, `src/lib/analytics/tutor.ts`, `src/lib/writing/writing-evaluator.ts`, `src/lib/speaking/speaking-evaluator.ts`, `src/app/api/reading/lookup/route.ts` | Server-side API key | Uses Gemini, structured JSON parsing and Zod in several paths. |
| Private object storage | `src/lib/speaking/storage.ts`, `src/app/api/speaking/**` | Supabase user plus server service role | Speaking recordings are private and signed server-side. |
| Admin content operations | `src/lib/admin/phase10-*.ts`, `src/app/api/admin/phase10/**` | Admin role permissions | Uses permission checks but several services store sensitive operational state in process memory. |
| Database | `prisma/schema.prisma` and migration `0001_initial` | Server-side Prisma | 115 models observed in Step 1; current schema includes durable admin/audit/AI ops models. |
| Build/dependency chain | `package.json`, `package-lock.json`, `next.config.ts` | Developer/build environment | No CI/CD files observed in Step 1; npm audit has moderate advisories. |

## Trust Boundaries

1. Browser to Next.js route handlers and server actions.
2. Next.js server to Supabase Auth session verification.
3. Next.js server to Prisma/PostgreSQL.
4. Next.js server to Supabase Storage service-role operations.
5. Next.js server to Gemini/Azure external AI/media providers.
6. Admin/editor interface to privileged content, rights, AI ops and user workflow functions.
7. AI model output to browser-rendered educational UI.

## Sensitive Data

| Data | Evidence | Primary control |
|---|---|---|
| Supabase session cookies | `src/lib/auth.ts`, `src/lib/supabase/server.ts` | Server-side `supabase.auth.getUser()` |
| Database URL | `.env.example`, `src/lib/prisma.ts` | Environment variable, `.env*` ignored |
| Supabase service-role key | `src/lib/speaking/storage.ts:21-28` | Server-only helper; `.env*` ignored |
| Private speaking recordings | `src/app/api/speaking/upload/route.ts`, `src/lib/speaking/storage.ts` | User-owned object path, token hash, signed URLs |
| Writing submissions and drafts | `src/app/api/writing/submit/route.ts` | Authenticated user ownership checks |
| IELTS attempts and scores | `src/app/api/ielts/attempts/**` | Authenticated user ownership checks |
| AI prompts, prompt versions, aliases and usage metrics | `prisma/schema.prisma:2562-2635`, `src/lib/admin/phase10-ai-ops.ts` | Admin permissions; current service storage partially in-memory |
| Admin audit logs | `prisma/schema.prisma:2421-2435`, `src/lib/admin/phase10-audit.ts` | Admin permissions; current append/list implementation in-memory |

## Positive Controls Observed

- Learner ownership is enforced in IELTS attempt routes: `src/app/api/ielts/attempts/route.ts:15-35`, `src/app/api/ielts/attempts/[id]/route.ts:21-44`, and `src/app/api/ielts/attempts/[id]/submit/route.ts:29-61`.
- Locked IELTS mode rejects browser-supplied Writing/Speaking scores: `src/app/api/ielts/attempts/[id]/submit/route.ts:44-47`.
- Writing submission validates authenticated user ownership of drafts and writes `userId` server-side: `src/app/api/writing/submit/route.ts:21-24`, `39-46`, `104-118`.
- Speaking upload/playback/delete flows authenticate users and check object path ownership: `src/app/api/speaking/upload/route.ts:42-49`, `127-139`; `src/app/api/speaking/submissions/[id]/playback/route.ts:8-22`; `src/app/api/speaking/submissions/[id]/delete-audio/route.ts:8-29`.
- Standalone tutor output is rendered as text, not HTML: `src/components/tutor/StandaloneTutorClient.tsx:174-181`.
- Reading lookup validates AI result shape before caching/returning it: `src/app/api/reading/lookup/route.ts:37-52`, `246-249`.
- Secrets are represented as placeholders in `.env.example`; `.gitignore` ignores `.env*` and `*.pem`.

## Open Baseline Risks

See `security/baseline-findings.json` and `security/baseline-report.md` for the structured findings. The highest-priority remediation source of truth for Step 6 is `security/baseline-findings.json`.
