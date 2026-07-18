# FluentPath Baseline Threat Model

Date: 2026-07-02

## System Summary

FluentPath is a Next.js 16 / React 19 language-learning SaaS with Supabase authentication, Prisma/PostgreSQL persistence, Supabase Storage for private audio, and Gemini-powered AI learning features. The target blueprint keeps a modular monolith architecture with server-side authorization and persistence as the main boundary.

## Actors

| Actor | Capabilities | Security concern |
|---|---|---|
| Anonymous visitor | View public pages, start auth flows | Abuse public routes, open redirects, broken OAuth state |
| Learner | Create drafts, attempts, recordings, flashcards, tutor conversations | Cross-user data access, locked-exam assistance bypass, resource/cost abuse |
| Content editor | Create and import content drafts | Publication bypass, unsafe scraped content, rights metadata manipulation |
| Reviewer | Review/comment/approve content | Self-approval and audit integrity |
| Administrator | Manage content, users, roles, AI ops and audit views | Privilege escalation, non-durable audit evidence, prompt/model misuse |
| External AI provider | Returns generated educational content | Prompt injection, malformed structured output, unsafe rendered output |
| Storage provider | Stores private audio and signed URLs | Cross-user object access, long-lived URLs, service-role key misuse |
| Build/dependency supplier | Packages and transitive dependencies | Vulnerable packages, compromised supply chain |

## Key Assets

- Supabase sessions and user identity.
- User learning data, IELTS attempts, writing drafts/submissions and speaking recordings.
- Admin role assignments and content publication workflow.
- AI prompt versions, model aliases, cost/usage telemetry and provider keys.
- Prisma database contents and migrations.
- Supabase private storage objects and service-role credential.
- Audit trail used to reconstruct privileged actions.

## Data Flow and Trust Boundaries

```mermaid
flowchart LR
    Browser["Browser"]
    App["Next.js app and route handlers"]
    Auth["Supabase Auth"]
    DB["Prisma/PostgreSQL"]
    Storage["Supabase Storage"]
    AI["Gemini/Azure providers"]
    Admin["Admin/editor UI"]

    Browser -->|"forms, fetch, cookies"| App
    Admin -->|"privileged fetch"| App
    App -->|"session verification"| Auth
    App -->|"queries/mutations"| DB
    App -->|"service role signed URLs"| Storage
    App -->|"prompts/audio requests"| AI
    AI -->|"structured or free text output"| App
    App -->|"JSON/HTML-rendered UI"| Browser
```

Primary trust-boundary risks:

- Browser-controlled input entering route handlers and server actions.
- AI-generated output returning to the browser.
- Admin actions crossing from role-checked API routes into content, user and AI ops services.
- Service-role storage operations creating signed upload/playback/delete capabilities.
- Local dependency/build chain affecting deployed code.

## STRIDE Summary

| Threat | Baseline assessment | Evidence |
|---|---|---|
| Spoofing | Supabase `getUser()` is used broadly; admin routes derive roles from profile and assignments. Session expiry and OAuth state were not live-tested in this baseline. | `src/lib/auth.ts`, `src/lib/admin/phase10-server.ts:8-49` |
| Tampering | Learner routes use server-side user IDs in key flows. Admin Phase 10 services mutate process-memory stores despite durable Prisma models, creating restart/drift risk. | `src/app/api/writing/submit/route.ts:104-118`, `src/lib/admin/phase10-content.ts:45`, `src/lib/admin/phase10-users.ts:23` |
| Repudiation | Admin audit appends redact metadata, but audit entries live in memory and are lost on process restart. | `src/lib/admin/phase10-audit.ts:17-42`, `prisma/schema.prisma:2421-2435` |
| Information disclosure | Speaking storage uses user-owned object paths and signed URLs; secrets are ignored by git. Need live storage policy verification. | `src/lib/speaking/storage.ts:31-48`, `.gitignore` |
| Denial of service | Standalone tutor has an in-memory 8/minute rate limit. Other AI and admin upload/import paths do not show durable quota enforcement in the baseline. | `src/lib/analytics/tutor.ts:5-39`, `src/app/api/academy/tutor/route.ts:18-47` |
| Elevation of privilege | Admin permission checks exist, but role assignment workflows currently use process memory and have no durable audit enforcement in the service layer. | `src/lib/admin/phase10-policy.ts:58-124`, `src/lib/admin/phase10-users.ts:51-82` |

## AI/LLM Threats

| Threat | Baseline assessment | Evidence |
|---|---|---|
| Prompt injection | Standalone tutor blocks some answer-leak/prompt-print patterns; grammar tutor only blocks a narrow checkpoint answer regex before calling Gemini. | `src/lib/analytics/tutor.ts:41-52`, `src/lib/grammar/ai.ts:96-130` |
| Unsafe output handling | Grammar tutor AI output is rendered through `dangerouslySetInnerHTML` after regex replacement without HTML encoding or sanitization. | `src/components/grammar/ai-tutor-panel.tsx:142-146` |
| Structured output validation | Grammar, tutor, reading lookup and evaluators use Zod schemas in several paths. | `src/lib/grammar/ai.ts:18-23`, `src/app/api/reading/lookup/route.ts:37-52` |
| Cost abuse | Standalone tutor has in-memory rate limiting; grammar tutor, writing/speaking evaluators and reading lookup lack a shared durable quota in baseline evidence. | `src/lib/analytics/tutor.ts:34-39` |
| Sensitive context leakage | Standalone tutor claims controlled context and constructs limited context from analytics; grammar tutor sends lesson title, CEFR and question. | `src/app/api/tutor/chat/route.ts:18-68`, `src/lib/grammar/ai.ts:122-127` |

## Assumptions and Limits

- No production environment, deployed headers, live Supabase RLS policies, OAuth provider settings, real storage bucket policies or provider dashboards were accessed.
- `.env` and `.env.local` exist locally but were not printed; the audit checked ignore patterns and placeholder files instead of exposing secret values.
- Scanner coverage is limited to locally available tools. Findings are based primarily on code review plus `npm audit`.
- Firecrawl is part of the master-plan checklist, but no current Firecrawl package or source-acquisition runtime was observed in repository code during Step 1 or Step 3.

## Baseline Gate

Security baseline gate: PASS WITH RECORDED RISKS.

Reason: the attack surface and validated baseline findings are documented, no active exploitation was performed, and no application code was modified in Step 3. Confirmed and likely findings are intentionally carried into Step 6 for remediation.
