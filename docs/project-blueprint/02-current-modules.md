# Current Modules and Implementation Status

## Status Key

- Observed: verified directly in source/config/commands during Step 1.
- Documented: stated by project documentation.
- Contradicted: documentation and current repository evidence disagree.
- Unknown: not verified in this step.

## Module Matrix

| Module | Current status | Evidence | Notes |
|---|---|---|---|
| Public landing and legal pages | Observed: implemented | `src/app/page.tsx`, `src/app/features/page.tsx`, `src/app/levels/page.tsx`, `src/app/about/page.tsx`, `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`, build route list | Older audit claims these were missing; current source contradicts that claim. |
| Authentication and recovery | Observed: implemented, live provider config unverified | `src/app/(auth)/login/page.tsx`, `register/page.tsx`, `forgot-password/page.tsx`, `reset-password/page.tsx`, `src/app/auth/callback/route.ts`, `src/app/auth/signout/route.ts`, `src/lib/auth.ts` | Supabase Auth is current provider; Clerk is not installed. |
| Session protection and learner shell | Observed: implemented | `src/proxy.ts`, `src/lib/supabase/middleware.ts`, `src/app/(dashboard)/layout.tsx` | Proxy redirects protected learner paths to `/login`; admin role checking is enforced in app/API code, not fully in proxy. |
| Profile and settings | Observed: implemented | `src/app/(dashboard)/profile/page.tsx`, `profile/actions.ts`, `settings/page.tsx`, `settings/actions.ts` | Profile/settings changes have server-side auth and audit paths per phase docs. |
| Onboarding and placement | Observed: implemented and tested | `src/app/(auth)/onboarding/*`, `src/app/(dashboard)/placement/*`, `src/lib/placement/*`, `tests/phase2.test.ts`, `tests/components/PlacementTestClient.test.tsx` | `npx tsc --noEmit` currently fails on test fixture typing for PlacementTestClient. |
| Learner dashboard and daily plan | Observed: implemented | `src/app/(dashboard)/dashboard/page.tsx`, `src/lib/daily-plan-generator.ts`, `src/components/dashboard/*` | Dashboard depends on persisted profile/plan data; runtime personalization was not manually explored in browser in Step 1. |
| Grammar Academy | Observed: implemented | `src/lib/grammar/*`, `src/app/(dashboard)/academy/*`, `src/app/api/academy/*`, `tests/phase3.test.ts` | AI feedback and Tutor paths use authenticated routes and provider fallback handling. |
| Vocabulary, Verb Atlas and flashcards | Observed: implemented | `src/lib/vocabulary.ts`, `src/lib/verb-tenses.ts`, `src/lib/flashcards.ts`, `src/app/(dashboard)/vocabulary/*`, `tests/phase4.test.ts` | FSRS is the observed scheduler; SM-2 is not observed in source. |
| Reading Lab | Observed: implemented | `src/app/(dashboard)/reading/*`, `src/app/api/reading/*`, `src/lib/reading/*`, `src/components/reading/*`, `tests/phase5.test.ts` | Reading lookup has DB-first and Gemini fallback behavior. |
| Writing Coach | Observed: implemented with current auth fixes | `src/app/writing/*`, `src/app/api/writing/*`, `src/lib/writing/*`, `tests/phase6.test.ts`, `tests/writing-submit-auth.test.ts` | Older audit claimed `mock-user-123`; current route uses `getCurrentUser()` and `user.id`. |
| Listening Lab | Observed: implemented | `src/app/(dashboard)/listening/*`, `src/app/api/listening/*`, `src/lib/listening/scoring.ts`, `src/components/listening/*`, `tests/phase7*.test.ts` | Live private storage and audio deployment depend on configured Supabase storage. |
| Speaking Studio | Observed: implemented | `src/app/(dashboard)/speaking/*`, `src/app/api/speaking/*`, `src/lib/speaking/*`, `src/components/speaking/*` | STT/audio-aware assessment depends on Gemini/provider configuration; fallback avoids pronunciation certainty when unavailable. |
| IELTS Centre | Observed: implemented with persisted attempt path | `src/app/(dashboard)/ielts/*`, `src/app/api/ielts/*`, `src/lib/ielts/*`, `tests/phase8*.test.ts`, `tests/ielts-attempt-auth.test.ts` | Older in-memory functions still exist in `attempt-store.ts`, but current API routes use persisted functions with owner checks. |
| Analytics | Observed: partially durable, partly in-process | `src/app/api/analytics/*`, `src/lib/analytics/events.ts`, `src/lib/analytics/dashboard.ts`, `tests/phase9*.test.ts` | `LearningEvent` persistence exists, but runtime eventStore remains an in-process cache/import layer. Demo data requires explicit `?demo=1`. |
| Standalone Tutor | Observed: partially durable, partly in-process | `src/app/api/tutor/*`, `src/lib/analytics/tutor.ts`, `src/lib/analytics/tutor-store.ts` | API persists to Prisma where available, while `tutor-store.ts` still maintains in-process thread state. |
| Admin and editorial review | Observed: implemented with in-process stores | `src/app/(admin)/*`, `src/app/api/admin/phase10/*`, `src/lib/admin/*`, `tests/phase10*.test.ts` | Permission policy and route tests exist; content/user/audit/AI ops stores are still process-memory implementation stores. |
| One-time source acquisition/content import | Observed: partial admin import workflow; Firecrawl not observed | `src/app/api/admin/phase10/import/route.ts`, `src/lib/admin/phase10-content.ts`, no `firecrawl` dependency found | Master plan mentions Firecrawl/Playwright acquisition, but repository evidence shows local admin import and Playwright tests/scripts, not Firecrawl runtime integration. |

## Missing, Partial, Duplicated, Obsolete and Dead Functionality

Observed partials:

- `src/lib/admin/phase10-content.ts`, `phase10-users.ts`, `phase10-audit.ts` and `phase10-ai-ops.ts` use in-process maps/arrays for operational state.
- `src/lib/analytics/events.ts` uses an in-process `eventStore` alongside optional Prisma persistence.
- `src/lib/analytics/tutor-store.ts` uses an in-process thread map while the chat route also tries to persist thread/message data.
- `src/lib/ielts/attempt-store.ts` still contains older in-memory attempt helpers that are not used by current IELTS API routes.
- `npx tsc --noEmit` fails on test typing despite Next build and Vitest passing.

Unknown/unverified in Step 1:

- Live Supabase OAuth provider configuration.
- Live password-reset email flow.
- Live Supabase Storage bucket policies and RLS enforcement.
- Real Gemini, Azure Speech or Windows SAPI provider execution.
- Production deployment host and CI/CD pipeline.

Contradicted/stale:

- Earlier audits claiming missing public/legal/profile/settings routes are stale.
- Earlier audits claiming writing submissions use `mock-user-123` are stale.
- Earlier audits claiming IELTS current API routes are unauthenticated/in-memory are stale for the active API route path.
