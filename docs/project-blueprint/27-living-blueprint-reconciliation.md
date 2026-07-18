# Step 7 Living Blueprint Reconciliation

Status: Step 7 reconciliation after UI implementation and security hardening
Generated: 2026-07-03
Owning skill: adaptive-project-blueprint

## Inputs Verified

- Step 1 current-state package exists under `docs/project-blueprint/`.
- Step 2 authoritative target blueprint, contracts, ADRs, requirements and traceability exist.
- Step 5 UI implementation evidence exists in `design-system/STEP_5_IMPLEMENTATION_LOG.md`.
- Step 6 hardening evidence exists in `security/hardening-change-log.md`, `security/finding-status.json`, `security/security-regression-tests.md` and `security/residual-risk-register.md`.

## Implementation Delta Since Step 2

Observed implementation changes:

- Shared UI state primitives, route loading/error boundaries, active navigation semantics, chart text alternatives and admin tab/error semantics were added.
- Grammar AI tutor rendering no longer uses `dangerouslySetInnerHTML`; AI-like HTML payloads are rendered as text.
- Security headers and a compatible CSP are configured through `next.config.ts`.
- Shared rate limiting exists in `src/lib/security/rate-limit.ts` and is applied to Grammar Academy tutor, standalone tutor and speaking upload issuance.
- Admin audit events are now best-effort persisted to the existing Prisma `adminAuditLog` model when available.
- The previous TypeScript blocker in placement component tests is fixed.

## Architecture Alignment

The selected Step 2 architecture remains valid:

- Next.js 16 App Router modular monolith remains the actual web/container architecture.
- Supabase Auth remains the identity boundary.
- Prisma/PostgreSQL remains the canonical persistence target.
- Supabase Storage remains the private media boundary.
- Server-side AI provider modules remain the AI boundary.
- Admin-mediated import remains the target source-acquisition pattern; no permanent crawler was introduced.

No new ADR is required for Steps 5-6 because the changes implement the existing ADRs rather than changing the selected architecture.

## Drift Detected

| Area | Drift | Status | Required action |
|---|---|---|---|
| Admin state durability | Audit is now durable when Prisma model is available, but Phase 10 content, user workflow and AI ops state still use process-local maps. | Known residual risk | Plan Prisma-backed workflow migration. |
| AI/high-cost quota coverage | Shared limiter covers major tutor/upload paths, but reading AI action and writing/speaking evaluator calls are not yet all covered by the helper. | Known residual risk | Apply shared limiter to remaining AI evaluation routes. |
| CSP strictness | Compatible CSP includes `unsafe-inline`; strict nonce/SRI CSP not implemented. | Accepted staged hardening | Tune stricter CSP after deployment/reporting constraints are known. |
| UI verification | UI implementation exists, but final WCAG/RTL/performance matrix is not complete. | Pending Step 8 | Complete final UI release gate. |
| Dependency advisories | 5 moderate npm advisories remain; no high/critical advisories. | Accepted risk pending upstream | Recheck during Step 9 and after compatible package releases. |

## Current C4 Container View

```mermaid
C4Container
    title FluentPath Container View (Step 7)
    Person(learner, "Learner", "Uses learning, practice and tutor features")
    Person(admin, "Editor/Reviewer/Admin", "Manages content, roles, AI ops and audit")
    System_Ext(supabaseAuth, "Supabase Auth", "Identity provider")
    System_Ext(supabaseStorage, "Supabase Storage", "Private audio/media storage")
    System_Ext(aiProvider, "AI Provider", "Gemini-compatible server-side model API")
    Container(web, "Next.js 16 App Router", "React/Route Handlers", "UI, route handlers, auth checks, server modules")
    ContainerDb(db, "PostgreSQL via Prisma", "Database", "Learner data, attempts, content, audit, AI usage")

    Rel(learner, web, "Uses")
    Rel(admin, web, "Uses")
    Rel(web, supabaseAuth, "Validates sessions")
    Rel(web, db, "Reads/writes through Prisma")
    Rel(web, supabaseStorage, "Issues owner-scoped media access")
    Rel(web, aiProvider, "Server-side AI calls")
```

## Ordered Remaining Backlog

P0 release blockers:

- None identified in Step 7 reconciliation.

P1 mandatory before production:

- Complete Step 8 final UI, accessibility, RTL, responsive and performance release gate.
- Complete Step 9 final security verification, including cross-user isolation and final dependency check.
- Decide or implement broader Phase 10 Prisma persistence for content/user/AI ops state.
- Apply shared rate limiting to remaining AI/high-cost evaluation paths or explicitly accept route-by-route risk.

P2 post-launch hardening:

- Move toward nonce/SRI CSP after report-only telemetry.
- Remove or move legacy IELTS in-memory helper exports to test-only code.
- Recheck moderate Next/PostCSS and Prisma advisories after compatible upstream fixes.

P3 optional improvements:

- Add generated OpenAPI/contracts if an API consumer emerges.
- Add CI/CD pipeline once deployment target is approved.

## Gate Result

Step 7 reconciliation gate: PASS WITH RECORDED RISKS.

The living blueprint matches the implementation at architectural level and exposes the remaining release risks for Steps 8 and 9.
