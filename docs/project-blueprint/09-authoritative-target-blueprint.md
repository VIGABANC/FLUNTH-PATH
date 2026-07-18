# Authoritative Target Blueprint

Status: Step 2 authoritative target architecture
Generated: 2026-07-02
Owning skill: adaptive-project-blueprint

## Step 2 Decision Summary

FluentPath shall continue as a Next.js 16 App Router modular monolith backed by Supabase Auth, Prisma/PostgreSQL, Supabase Storage and server-side AI provider modules.

This decision supersedes provider-drift references to Lovable Cloud, Clerk, TanStack Start-only route conventions, SM-2 scheduling and permanent source-intelligence services unless a future ADR explicitly changes them.

## Blueprint Depth

The latest skill classifier output is `Standard`. Step 2 uses an Advanced-leaning blueprint scope without claiming regulated/enterprise compliance because the repository has:

- many interacting learning modules;
- authenticated learner performance data;
- private writing and speaking artifacts;
- AI feedback/tutor paths;
- IELTS locked-mode integrity constraints;
- admin/editor/reviewer workflows;
- source-rights and publication controls.

No named legal or audit framework is confirmed.

## Product Context

FluentPath is an independent English-learning platform for CEFR A1-B2 practice and IELTS preparation. It provides unofficial practice estimates only; it does not issue certifications or official IELTS scores.

Primary actors:

- Learner
- IELTS candidate
- Content editor
- Reviewer
- Administrator
- External identity provider
- External AI provider
- External object storage

## Scope

In scope:

- Supabase-backed authentication, profile and preference management.
- Onboarding, placement and daily plan generation.
- Grammar Academy.
- Vocabulary, Verb Atlas and FSRS flashcards.
- Reading Lab.
- Writing Coach.
- Listening Lab and Speaking Studio.
- IELTS practice centre and locked exam mode.
- Analytics and AI Tutor.
- Administration, editorial review, source-rights records and AI operations.
- One-time content import/review workflow through admin surfaces.

Non-scope:

- Official IELTS/CEFR certification.
- Browser extension control during locked exams.
- Permanent autonomous source-intelligence crawling.
- Production credential rotation or infrastructure changes inside this plan without explicit authorization.
- Named compliance certification without confirmed obligation.

## Trust Boundaries

- Browser to Next.js server.
- Next.js server to Supabase Auth.
- Next.js server to PostgreSQL.
- Next.js server to Supabase Storage service-role operations.
- Next.js server to Gemini or other AI provider.
- Admin import boundary for external/source-authored content.
- Learner-generated content boundary for drafts, submissions, recordings, transcripts and tutor messages.

## Architecture Candidates Compared

| Candidate | Description | Benefits | Costs/Risks | Decision |
|---|---|---|---|---|
| A | Keep Next.js modular monolith with server modules, route handlers, Prisma repositories and local/background scripts where needed. | Matches current repository, smallest change, easiest review, preserves business logic and tests. | Requires discipline around module boundaries and avoiding in-process production state. | Selected |
| B | Split AI, imports and analytics into separate worker/API services while keeping Next.js for UI. | Cleaner isolation for long-running jobs and AI quotas. | Adds deployment/observability complexity before requirements prove the need. | Deferred |
| C | Rebuild as microservices by product domain. | Potential team autonomy later. | High migration cost, high operational burden, no current team/deployment evidence. | Rejected |

## Selected Architecture

The selected architecture is Candidate A with explicit module boundaries and durability rules:

- The web app remains one deployable Next.js application.
- User-owned data access is mediated by server modules and route handlers that require the authenticated Supabase user.
- Admin privileges are enforced by server-side role checks and deny-by-default policies.
- Production state must persist in PostgreSQL or private object storage, not only in process memory.
- In-process maps may be used only as non-authoritative caches or test helpers.
- AI provider calls remain server-only and schema-validated.

## Module Boundaries

Authentication and profiles:

- Owns sign-in, registration, password reset, OAuth callback, sign-out, profile, preferences and session-aware redirects.
- Must never trust client auth state for authorization.

Onboarding and placement:

- Owns onboarding preferences, placement attempts, answer persistence, score evidence, CEFR skill profiles and daily plan creation.
- Browser must never receive answer keys.

Grammar Academy:

- Owns grammar curriculum, lesson versions, deterministic exercise checking, open-production AI feedback and grammar mastery.
- Tutor must not reveal checkpoint answers.

Vocabulary, verbs and FSRS:

- Owns vocabulary senses, verbs/phrasal verbs, saved words, decks, cards, FSRS state, review logs and automatic-card proposals.
- Browser submits learner rating only; scheduling is server-owned.

Reading:

- Owns passages, versions, attempts, selection actions, lookup cache, notes, bookmarks and reading-to-card flows.
- Locked IELTS-style passages block assistance.

Writing Coach:

- Owns tasks, drafts, immutable submissions, structured assessments, inline errors, revisions and writing estimates.
- Draft/submission reads and writes are scoped to the authenticated user.

Listening and speaking:

- Owns listening activities, attempts, audio assets, private recordings, transcripts, assessments and signed playback.
- Pronunciation must not be assessed when audio analysis is unavailable.

IELTS:

- Owns test content, versions, locked-mode policy, attempts, autosaves, submissions, deterministic objective scoring and readiness snapshots.
- Locked mode rejects browser-supplied Writing/Speaking scores.

Analytics and AI Tutor:

- Owns version-aware learning events, weak spots, rollups, tutor context, tutor threads/messages/actions and usage logs.
- XP, CEFR, IELTS and readiness remain separate measures.

Administration and editorial review:

- Owns roles, permissions, content workflow, imports, source-rights records, AI ops controls and audit logs.
- Production admin state must be durable and append-oriented where it is evidence/audit data.

One-time source acquisition and import:

- Target scope is admin-mediated import/staging/review/publish.
- Firecrawl or external crawling is not part of the current target unless Step 2+ ADR approval defines allowlists, SSRF controls, staging isolation and rights review.

## Canonical Data Rules

- Every private learner record stores `userId`.
- Every content item that can affect scoring stores version/provenance/rights metadata.
- Attempts and submissions keep immutable snapshots or version references.
- Admin/audit events use append-oriented records and redaction.
- AI outputs store provider/model/prompt version/schema version/fallback status where they influence learner feedback or analytics.

## AI Provider Rules

- AI calls are server-side only.
- Prompt inputs are constrained to the minimum approved context.
- Outputs must pass schema validation before persistence or learner-facing use.
- Prompt versions and model aliases are controlled server-side.
- Provider unavailable paths must either fail closed or display non-real/fallback status.
- Locked IELTS mode blocks FluentPath assistance regardless of UI state.

## Operations Rules

- Secrets remain in environment variables; browser-visible `NEXT_PUBLIC_*` keys are limited to public client configuration.
- Database migrations require generated SQL plus non-destructive status verification.
- Destructive migrations require explicit authorization and rollback evidence.
- CI/CD is an open decision; local release gates remain documented until a pipeline exists.
- Backups, restore targets, RTO/RPO, traffic and cost budgets are open decisions until stakeholder-approved values exist.

## Testing Strategy

Required test families:

- Unit tests for scoring, scheduling, validation and policy functions.
- Component tests for critical clients and accessible states.
- Route/API tests for auth, ownership, validation, locked mode and admin permissions.
- Migration validation and diff/status checks.
- Security tests for cross-user isolation and admin privilege boundaries.
- Browser smoke/E2E tests for public, auth redirect and critical learner/admin journeys.
- Accessibility, responsive, RTL, dark-mode and performance verification in later UI gates.

## UI/UX System

The definitive source of truth for the frontend UI/UX design, including design tokens, typography, layout rules (including RTL support), and component structures is maintained in the [14-ui-ux-design-blueprint.md](14-ui-ux-design-blueprint.md). All new features and UI components must adhere to the design system outlined in this document.

## Acceptance for Blueprint Alignment

The implementation matches this blueprint only when:

- all critical routes use server-side auth/authorization;
- private records are scoped to `user.id`;
- admin/editor/reviewer actions are role-checked server-side;
- AI outputs that affect feedback are schema-validated;
- source import cannot publish unreviewed or unresolved-rights content;
- critical state is durable where product/audit correctness requires it;
- the validation commands in `08-step-1-evidence-log.md` pass or have documented accepted risks.
