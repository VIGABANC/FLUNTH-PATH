# Gaps, Risks, Assumptions and Open Decisions

## Confirmed Current Gaps

| ID | Priority | Status | Evidence | Impact |
|---|---|---|---|---|
| GAP-001 | P0 | Observed | `npx tsc --noEmit` failed in `tests/components/PlacementTestClient.test.tsx` lines 62 and 82 because readonly fixture arrays are passed to mutable prop types. | Final release cannot pass with a failing required typecheck gate. |
| GAP-002 | P1 | Observed | `src/lib/admin/phase10-content.ts`, `phase10-ai-ops.ts`, `phase10-audit.ts`, `phase10-users.ts` use process memory stores. | Admin editorial, AI ops and audit workflows are not fully durable across process restarts. |
| GAP-003 | P1 | Observed | `src/lib/analytics/events.ts` uses in-process `eventStore`; dashboard imports persisted events if present. | Analytics can depend on transient cache unless every event flow reliably persists and reloads. |
| GAP-004 | P1 | Observed | `src/lib/analytics/tutor-store.ts` stores thread state in memory while chat route also persists where Prisma models are available. | Tutor history behavior may differ across process restarts and persistence failures. |
| GAP-005 | P1 | Observed | `src/lib/ielts/attempt-store.ts` still exports old in-memory helpers. Active routes use persisted helpers. | Residual dead code can confuse future implementation or be accidentally reused. |
| GAP-006 | P1 | Unknown | No CI/CD configuration detected. | Release gates depend on local commands unless a pipeline is created. |
| GAP-007 | P1 | Unknown | Live Supabase OAuth, email reset, storage/RLS, Gemini and TTS provider paths were not executed in Step 1. | Production readiness remains environment-limited. |
| GAP-008 | P2 | Observed | `npm run lint` has 22 warnings. | Not release-blocking by current lint exit status, but indicates cleanup/performance debt. |
| GAP-009 | P2 | Observed | No OpenAPI/Swagger contract found. | If an external API contract remains required, it is missing. |
| GAP-010 | P2 | Unknown | No Firecrawl dependency/integration found. | Source acquisition scope is unclear relative to the master plan. |

## Risks

| ID | Priority | Risk | Evidence | Current handling |
|---|---|---|---|---|
| RSK-001 | P0 | Cross-user data isolation must remain verified across every private module. | Auth helpers and owner filters are observed across many routes; full cross-user E2E/security verification is deferred to Steps 3, 6 and 9. | Security audit and regression tests required. |
| RSK-002 | P1 | In-process stores can lose admin, analytics or tutor state. | Observed Maps/arrays in admin/analytics/tutor helpers. | Decide durability target in Step 2 and remediate in Step 6 if security-relevant. |
| RSK-003 | P1 | AI fallback outputs may be misunderstood as official or fully assessed. | AI provider fallbacks exist in grammar/writing/speaking/tutor paths; UI and docs include unofficial notices. | Step 3 must validate structured output and fallback safety. |
| RSK-004 | P1 | Private media/storage configuration may diverge from source expectations. | Storage helper and RLS SQL exist; live bucket/RLS not verified. | Security verification must include storage policy checks in configured environment. |
| RSK-005 | P2 | Documentation drift can cause redundant work. | Older audit documents contradict current source. | Step 2 should supersede stale documents and maintain a living blueprint. |

## Assumptions

| ID | Assumption | Confidence | Evidence |
|---|---|---:|---|
| ASM-001 | Supabase Auth remains the intended provider. | High | ADR-0001, package dependencies and auth code. |
| ASM-002 | Next.js 16 App Router remains the intended app framework. | High | package/build/source evidence and AGENTS.md. |
| ASM-003 | PostgreSQL via Prisma remains the intended persistence layer. | High | Prisma schema/migration, package dependencies and migration status. |
| ASM-004 | Current local `.env` points to a non-production or otherwise safe database for read-only status checks. | Medium | `npx prisma migrate status` ran successfully; Step 1 did not inspect secrets or mutate data. |
| ASM-005 | No named external compliance framework applies yet. | Medium | No compliance docs/config found; sensitive data still requires strong controls. |

## Open Decisions for Step 2

| ID | Decision required |
|---|---|
| OD-001 | Select final blueprint depth: latest script `Standard` versus broader Advanced documentation depth. |
| OD-002 | Confirm canonical stack: Next.js 16 App Router, Supabase Auth, Prisma/PostgreSQL, Gemini, Supabase Storage. |
| OD-003 | Decide deployment target and CI/CD requirements. |
| OD-004 | Decide whether Firecrawl/source acquisition is in target scope, and whether it is one-time import or permanent source intelligence. |
| OD-005 | Decide which in-process stores must become Prisma-backed before release. |
| OD-006 | Decide whether OpenAPI/generated client remains a requirement. |
| OD-007 | Define production-ready evidence requirements for OAuth, email reset, storage/RLS, AI provider, TTS and database migration/rollback. |

## P0/P1/P2/P3 Gap Register

P0:

- Fix standalone `npx tsc --noEmit` failure.

P1:

- Verify and harden cross-user data isolation across all private data.
- Resolve admin, analytics and tutor durability requirements.
- Verify AI structured-output validation, fallback notices and prompt-injection controls.
- Verify private storage/RLS and media access.
- Establish deployment/CI release gates.

P2:

- Clean lint warnings.
- Decide/implement OpenAPI or explicitly document it as out of scope.
- Remove or quarantine obsolete in-memory IELTS helper exports if unused.
- Clarify source acquisition/Firecrawl scope.

P3:

- Consolidate older phase/audit docs into a superseded-doc index.
- Add richer diagrams for selected components after Step 2 target decisions.
