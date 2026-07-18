# FluentPath Implementation Audit

Audit date: 2026-07-01  
Repository: `C:\Users\LENOVO\Desktop\FluentPath`  
Spec sources: `C:\Users\LENOVO\Downloads\README_PHASE_INDEX.md`, `C:\Users\LENOVO\Downloads\FLUENTPATH_10_PHASE_RESEARCH_AND_CLAUDE_PROMPTS.zip`, and extracted temp copy at `%TEMP%\fluentpath-audit-specs\fluentpath_phase_pack`.  
Audit mode: review only. No application functionality, migration, dependency, configuration, or production data was changed.

## 1. Executive summary

FluentPath currently has a broad Next.js implementation with routes, Prisma schema models, seed scripts, Supabase-based authentication helpers, private audio storage helpers, AI evaluator wrappers, and focused tests for later phases. It is not production-complete and should not be treated as a fully implemented ten-phase product.

Overall repository health: **partial, buildable, but not release-ready**.

Conservative completion:

| Phase | Completion | Status |
|---:|---:|---|
| 1 | 42% | partial |
| 2 | 38% | partial |
| 3 | 48% | partial |
| 4 | 62% | partial |
| 5 | 58% | partial |
| 6 | 32% | broken/partial |
| 7 | 60% | partial |
| 8 | 43% | broken/partial |
| 9 | 38% | partial/stubbed persistence |
| 10 | 34% | partial/stubbed persistence |

Recommended next phase: **Phase 1 remediation first**, then Phase 2. The master checklist says phases should be completed in order. Phase 1 has unresolved foundation gates: lint, migrations, OpenAPI/generated client, provider/auth clarity, several public/legal routes, durable audit logs, and complete server authorization. Phase 2 has visible starts but still uses mock placement fallback and lacks verified save/resume, versioned placement, and generated client integration.

Most important confirmed broken items:

- Writing submissions use `mock-user-123` instead of the signed-in user: `src/app/api/writing/submit/route.ts:8-11`.
- IELTS attempt read/autosave/submit routes do not authenticate or check ownership: `src/app/api/ielts/attempts/[id]/route.ts`, `src/app/api/ielts/attempts/[id]/submit/route.ts`.
- IELTS attempts are process-memory only: `src/lib/ielts/attempt-store.ts:23`.
- Analytics dashboard and tutor seed demo learning events at runtime: `src/app/api/analytics/dashboard/route.ts:12`, `src/app/api/tutor/chat/route.ts:16`.
- Phase 10 admin/content/AI ops/audit stores are process-memory: `src/lib/admin/phase10-content.ts:45`, `src/lib/admin/phase10-ai-ops.ts:60-62`, `src/lib/admin/phase10-audit.ts:17`, `src/lib/admin/phase10-users.ts:23`.
- Default lint/test/E2E verification is broken.

## 2. Repository architecture

Framework and runtime:

- Next.js `16.2.9` with App Router route groups.
- React `19.2.4`.
- TypeScript `5.9.3`.
- Tailwind CSS v4 tooling.
- Prisma `7.8.0` with `@prisma/adapter-pg`.

Frontend structure:

- `src/app` contains public, auth, dashboard, admin, writing and API routes.
- Route groups include `(auth)`, `(dashboard)`, `(admin)`.
- `src/components` contains UI components for academy, admin, analytics, grammar, IELTS, listening, reading, speaking, tutor, vocabulary and writing.

Backend/API structure:

- Next.js route handlers under `src/app/api`.
- Current scan found **74 app route files**, including **44 API route files** and **28 page files**.
- No separate Express/FastAPI backend was found.

Database:

- Prisma schema: `prisma/schema.prisma`.
- PostgreSQL via `DATABASE_URL` and `PrismaPg` adapter in `src/lib/prisma.ts`.
- No `prisma/migrations` directory found.
- Seed scripts exist for multiple phases: `prisma/seed.ts`, `phase4-seed.ts`, `phase5-seed.ts`, `phase6-seed.ts`, `phase7-seed.ts`, `phase8-seed.ts`.

Authentication provider:

- Repository evidence shows Supabase auth helpers, not Clerk:
  - `package.json` includes `@supabase/ssr` and `@supabase/supabase-js`.
  - `src/lib/auth.ts` uses `createServerClient`.
  - `src/lib/supabase/middleware.ts` uses Supabase session lookup.
- No Clerk dependency or Clerk route/webhook implementation was found.
- Per the instruction to adapt provider wording, this is not scored as missing merely because specs mention Lovable/Supabase/Clerk. The audit evaluates whether equivalent auth capability exists. It exists partially, but it is inconsistent and incomplete in several APIs.

Storage:

- Supabase service-role storage helper in `src/lib/speaking/storage.ts`.
- Private audio policy SQL exists in `prisma/phase7-rls.sql`.
- Storage and RLS were not verified against a live deployed Supabase project.

AI service architecture:

- Google Gemini package `@google/generative-ai`.
- AI calls in reading lookup/action, writing evaluator, speaking evaluator and tutor.
- No provider-independent AI interface is consistently enforced across all features.
- Several AI paths explicitly fall back to mock/local responses.

OpenAPI and generated clients:

- No OpenAPI/Swagger definition was found.
- No generated API client was found.
- API calls are mostly handwritten `fetch` calls and server route handlers.

Tests:

- Vitest configured in `vitest.config.ts`.
- Playwright configured in `playwright.config.ts`.
- Phase 4 has a script-style smoke test, not a Vitest suite.

Deployment/configuration:

- `next.config.ts` is minimal.
- `playwright.config.ts` starts `npm run dev`.
- `.env.example` lists Supabase, PostgreSQL, Supabase service role, Gemini, Azure Speech and app URL variables.
- README remains the default create-next-app README and does not document the real architecture.

Git status:

- The worktree is broadly dirty/untracked. Most app, prisma, scripts and test files are untracked. This audit treats the current filesystem as source of truth and does not infer a clean implementation baseline from Git.

## 3. Commands and tests executed

| Command | Exit | Result | Probable cause if failed |
|---|---:|---|---|
| `npx prisma validate` | 0 | pass | Schema is syntactically valid. |
| `npm ls --depth=0` | 0 | pass with warnings | Dependency tree resolves; several extraneous wasm packages reported. |
| `npx tsc --noEmit` | 0 | pass | TypeScript compiles. |
| `npm run build` | 0 | pass with warning | Next build works; warning says `middleware` convention is deprecated in Next 16. |
| `npm run lint` | 1 | broken | `next lint` is invalid/removed in this Next version and is interpreted as directory `lint`. |
| `npx vitest run` | 1 | broken default test command | 52 tests pass, but `tests/phase4.test.ts` has no Vitest suite. |
| `npm run test:phase4` | 0 | pass | Phase 4 smoke script passes under `tsx`. |
| `npx vitest run tests/components/Phase7Flows.test.tsx tests/components/ReadingSessionSummary.test.tsx tests/phase7.test.ts tests/phase8.test.ts tests/phase9.test.ts tests/phase10.test.ts` | 0 | pass | 6 files, 52 tests. |
| `npx playwright test` | 1 | broken/blocked | 2 passed, 4 failed. Firefox binary missing; auth redirect assertion expects `/auth` but app redirects to `/login`. |
| `npx prisma migrate status` | timeout | blocked | Timed out after 124 seconds; no migrations directory exists. |

Formatting check: no formatting script was present in `package.json`.

OpenAPI validation/generated-client consistency: not available because no OpenAPI file or generated client was found.

## 4. Current build and runtime status

Current build status: **pass with warning**. `npm run build` completed and listed 52 generated routes/pages/API entries. The app can compile.

Current runtime verification status: **partial**. Playwright launched enough to run Chromium/Mobile Chrome tests, but the suite is stale and Firefox is not installed. Runtime UI flows such as login, placement, writing submission, IELTS attempt ownership, and admin workflows were not fully verified in browser.

Current test gate status: **not release-ready**. Focused tests pass, but the default test command fails and Playwright fails.

## 5. Phase completion overview

Percentages use the requested conservative weights:

- Core functional behaviour: 35%
- Persistence and API integration: 20%
- Security and authorization: 15%
- Validation and error states: 10%
- Responsive/accessibility behaviour: 5%
- Automated tests: 10%
- Documentation: 5%

| Phase | Percent | Explanation |
|---:|---:|---|
| 1 | 42% | App shell, Supabase auth helpers and Prisma schema exist, but public/legal routes, OpenAPI/generated client, migrations, lint, docs and complete authorization are incomplete. |
| 2 | 38% | Onboarding/placement/dashboard exist structurally, but placement has mock fallback, versioning/save-resume/tests are incomplete, and generated-client integration is absent. |
| 3 | 48% | Grammar schema/pages/lesson completion exist, but AI tutor/open-answer grading are explicit mocks and mastery/delayed review are not verified. |
| 4 | 62% | Vocabulary/verb/flashcard schema, UI and FSRS-related code exist, with a passing smoke test; broad content scope, cross-user deck tests and default Vitest wiring remain incomplete. |
| 5 | 58% | Reading Lab is one of the stronger modules with auth-owned attempts and DB lookup/cache, but scoring breadth, E2E and all question types are not fully verified. |
| 6 | 32% | Writing UI/schema/evaluator exist, but submissions use a hard-coded mock user and AI assessment can return placeholder scores. |
| 7 | 60% | Listening/Speaking have real schema, routes, player, private storage helpers and strong focused tests; deployed RLS/STT/audio assets are not fully verified. |
| 8 | 43% | IELTS centre UI/scoring tests exist, but attempts/results are in-memory and attempt routes lack auth/ownership. |
| 9 | 38% | Analytics/Tutor UI, schemas and deterministic tests exist, but learning events/history/cost logs are in-memory and demo-seeded. |
| 10 | 34% | Admin policy/UI/tests exist, but content/user/audit/AI ops data is in-memory and not integrated with durable Prisma workflow. |

## 6. Phase-by-phase detailed audit

### Phase 1 - Foundations

Implemented:

- Next app route structure and dashboard/admin/auth route groups.
- Supabase auth helper and middleware.
- Prisma profile, role and many product-domain models.
- Environment template.
- Admin shell route group.

Partial or missing:

- Marketing route map from the master checklist is incomplete: `/features`, `/levels`, `/about`, `/privacy`, `/terms`, `/forgot-password`, `/settings` and `/profile` were not found as implemented pages.
- Clerk Auth is not present despite the prompt wording. Equivalent Supabase auth exists but is not consistently enforced.
- Google auth flow not verified.
- Password recovery route not found.
- OpenAPI and generated client are missing.
- Migrations are missing or unverifiable.
- Audit logs are mostly Phase 10 in-memory, not a durable foundation service.
- README is default Next.js boilerplate.
- Lint is broken.

Status: **PARTIALLY_IMPLEMENTED**.

### Phase 2 - Onboarding, Placement and Dashboard

Implemented:

- `src/app/(auth)/onboarding/page.tsx` and actions exist.
- `src/app/(dashboard)/placement/page.tsx` and test client exist.
- Dashboard route exists.
- Prisma includes placement and daily-plan models.

Partial or missing:

- `src/app/(dashboard)/placement/page.tsx:36` states it fetches mock questions if none exist.
- Goal/preferences are handled, but strong validation is limited by `as any` casts in onboarding actions.
- Save/resume and adaptive placement were not verified.
- Skill `not_assessed`, confidence and evidence-count behavior are not fully tested.
- Generated client integration is absent.

Status: **PARTIALLY_IMPLEMENTED**.

### Phase 3 - Grammar Academy

Implemented:

- Grammar course/module/lesson/version/concept/exercise models.
- Academy pages and lesson viewer.
- Lesson completion API.
- Deterministic exercise renderers.

Placeholder/stub:

- `src/app/api/academy/grade-production/route.ts:55-57` simulates AI output with `mockFeedback`.
- `src/app/api/academy/tutor/route.ts:25-26` explicitly returns a mock response.
- `prisma/seed.ts:858-1034` seeds many lesson stubs and logs "120 lesson stubs + 5 full A1 pilot lessons".

Status: **PARTIALLY_IMPLEMENTED**.

### Phase 4 - Vocabulary, verbs and flashcards

Implemented:

- Vocabulary, senses, saved words, verbs, phrasal verbs, flashcard decks/cards, FSRS states and review logs in schema.
- Vocabulary and Verb Atlas pages.
- Reading-to-card and automatic-card-related components.
- `npm run test:phase4` passes.

Partial or missing:

- Default Vitest run fails because the Phase 4 smoke file is not a Vitest test suite.
- Core 100/700 verb review completeness not verified.
- Cross-user deck access tests not found in passing suite.
- Source/license correction workflow only partial.

Status: **PARTIALLY_IMPLEMENTED**.

### Phase 5 - Reading Lab

Implemented:

- Reading passage/question/attempt/response schema.
- Reading pages and APIs.
- User-owned attempt queries in `src/app/api/reading/attempt/route.ts`.
- DB-first word lookup with AI fallback and cache.
- Bookmarks, notes and save-card APIs.

Partial or missing:

- Short-answer scoring is simplistic.
- Playwright auth test is stale and fails.
- Complete question-type coverage and accessibility not fully verified.

Status: **PARTIALLY_IMPLEMENTED**.

### Phase 6 - Writing Coach

Implemented:

- Writing task/draft/submission/assessment/error/revision schema.
- Writing task list/detail pages and editor.
- AI evaluator wrapper and structured assessment persistence.

Broken:

- `src/app/api/writing/submit/route.ts:8-11` says auth would be verified "in a real app" and uses `mock-user-123`.
- `src/app/api/writing/submit/route.ts:35` uses "mock hash logic".
- `src/lib/writing/writing-evaluator.ts:193-195` falls back to mock when Gemini is missing.
- `src/lib/writing/writing-evaluator.ts:273` says the score is placeholder.
- Draft autosave is localStorage-based in `src/components/writing/WritingEditor.tsx:27-80`, not durable server autosave.

Status: **BROKEN / PARTIALLY_IMPLEMENTED**.

### Phase 7 - Listening and speaking

Implemented:

- Audio, transcript, listening activity, listening question, speaking task/submission/transcript/assessment schema.
- Accessible audio player with play/pause, seek, replay, speeds, captions and keyboard controls.
- Listening attempts use authenticated `user.id`.
- Speaking upload/playback/delete routes check auth and owner-scoped storage path.
- Strong focused tests for scoring, pronunciation-not-assessed, accent handling, noisy audio, signed URL refresh and upload recovery.

Partial or blocked:

- Supabase private bucket/RLS deployment not verified.
- STT has a fallback path when AI is not configured.
- Actual generated/uploaded audio assets were not runtime-verified.

Status: **PARTIALLY_IMPLEMENTED**.

### Phase 8 - IELTS Centre

Implemented:

- IELTS centre UI and locked exam UI.
- Original Academic and General mock content in `src/lib/ielts/phase8-content.ts`.
- Shared question renderer.
- Deterministic scoring, conversion tables, Task 2 weighting, official-style half-band rounding, incomplete overall tests.
- Unofficial practice estimate notices.

Broken/partial:

- `src/lib/ielts/attempt-store.ts:23` uses process memory.
- `src/app/api/ielts/attempts/route.ts:16` permits `anonymous-practice-user`.
- `src/app/api/ielts/attempts/[id]/route.ts` GET/PATCH lacks auth and ownership.
- `src/app/api/ielts/attempts/[id]/submit/route.ts` lacks auth and ownership.
- Dashboard history uses in-memory results and defaults.

Status: **BROKEN / PARTIALLY_IMPLEMENTED**.

### Phase 9 - Analytics and Tutor

Implemented:

- Learning event schema and metric separation types.
- Deterministic weak-spot engine.
- Accessible chart card component with table alternative.
- Standalone tutor UI and API.
- Controlled context and prompt-injection guard.
- Focused tests pass.

Placeholder/stub:

- `src/lib/analytics/events.ts:7` is an in-memory event store.
- `src/lib/analytics/events.ts:64` seeds demo events.
- `src/app/api/analytics/dashboard/route.ts:12` and `src/app/api/tutor/chat/route.ts:16` call `seedDemoEvents`.
- Tutor history and cost logs are in memory.

Status: **PARTIALLY_IMPLEMENTED / PLACEHOLDER_OR_STUB**.

### Phase 10 - Admin tools

Implemented:

- Content editor/reviewer/administrator role schema and permission checks.
- Admin dashboard UI.
- Content, import, AI ops, users, audit APIs.
- Zod validation for roles, workflows and model aliases.
- Tests for direct endpoint denial, arbitrary model IDs, arbitrary role values, malicious import, audit modification and stale role sessions.

Placeholder/stub:

- `src/lib/admin/phase10-content.ts:45` uses in-memory content records.
- `src/lib/admin/phase10-ai-ops.ts:60-62` uses in-memory aliases/prompts/metrics.
- `src/lib/admin/phase10-audit.ts:17` uses an in-memory audit array.
- `src/lib/admin/phase10-users.ts:23` uses an in-memory user store.
- Real course/lesson/vocab/reading/listening/writing/speaking/IELTS content tables are not fully integrated with the Phase 10 workflow.

Status: **PARTIALLY_IMPLEMENTED / PLACEHOLDER_OR_STUB**.

## 7. Routes audit

Implemented route groups:

- Public/root: `/`
- Auth: `/login`, `/register`, `/onboarding`, `/auth/callback`, `/auth/signout`
- Learner: `/dashboard`, `/academy`, `/academy/[level]`, `/academy/lesson/[slug]`, `/placement`, `/reading`, `/reading/[slug]`, `/vocabulary`, `/vocabulary/review`, `/vocabulary/verbs`, `/writing`, `/writing/[id]`, `/listening`, `/listening/[slug]`, `/speaking`, `/speaking/[slug]`, `/ielts`, `/ielts/exam/[slug]`, `/analytics`, `/ai-tutor`, `/mistakes`
- Admin: `/admin/dashboard`, `/admin/vocabulary`, `/admin/verbs`
- APIs: academy, admin, analytics, IELTS, listening, reading, speaking, tutor and writing under `src/app/api`.

Missing or mismatched from master/Phase 1 route map:

- `/features`
- `/levels`
- `/about`
- `/pricing` if monetization is enabled
- `/privacy`
- `/terms`
- `/forgot-password`
- `/profile`
- `/settings`
- `/placement-test` and `/placement-result` as named routes; current app uses `/placement`.
- `/_authenticated/*` route convention from the Lovable/TanStack spec is not applicable to the current Next.js App Router structure, but equivalent protected routes should still be enforced.

## 8. Database and migration audit

Implemented:

- Large Prisma schema with models for user profiles, CEFR skills, placement, daily plans, grammar, vocabulary, reading, writing, listening, speaking, IELTS, analytics and admin.
- Prisma schema validation passes.
- Seed scripts exist.

Broken/blocked:

- No migration directory found.
- `npx prisma migrate status` timed out.
- Some runtime paths ignore durable models and use process memory instead, especially IELTS attempts, analytics events, tutor store and Phase 10 admin stores.

## 9. API and OpenAPI audit

API architecture:

- Handwritten Next.js route handlers.
- 44 API route files found under `src/app/api`.

OpenAPI:

- No OpenAPI/Swagger definition found.
- No generated API client found.
- No generated-client consistency check can be run.

Notable API issues:

- Writing submit route lacks real auth.
- IELTS attempt ID routes lack auth/ownership.
- Several admin APIs are permission-gated but backed by in-memory stores.
- Some APIs use `as any`, weakening type guarantees.

## 10. Authentication and authorization audit

Implemented:

- Supabase auth middleware protects many page routes.
- Many Reading, Listening and Speaking APIs check current user and filter by `user.id`.
- Phase 10 admin APIs use server-side `requireAdminPermission`.

Broken/partial:

- Middleware comment says admin DB role checking in middleware is deferred.
- Writing submissions bypass auth.
- IELTS attempt ID endpoints bypass auth.
- Durable RLS not verified.
- No Clerk webhook validation exists because Clerk is not used in this repository.
- No OpenAPI auth contract exists.

## 11. Frontend functional audit

Strongest UI/function areas:

- Reading Lab UI with clickable text, selection actions and word popup.
- Listening audio player.
- Speaking Studio client.
- IELTS centre and exam UI.
- Analytics accessible chart cards.
- Admin Phase 10 console.

UI-only or partial areas:

- Some polished dashboards are backed by in-memory/demo/default data.
- Writing autosave is localStorage-only.
- Phase 10 admin UI is wired to in-memory APIs.
- Placement can render mock questions.

## 12. Placeholder, mock and stub inventory

| Area | Evidence | Status |
|---|---|---|
| Placement | `src/app/(dashboard)/placement/page.tsx:36` mock fallback | PLACEHOLDER_OR_STUB |
| Grammar AI grading | `src/app/api/academy/grade-production/route.ts:55-57` mock feedback | PLACEHOLDER_OR_STUB |
| Academy tutor | `src/app/api/academy/tutor/route.ts:25-26` mock response | PLACEHOLDER_OR_STUB |
| Grammar content seed | `prisma/seed.ts:858-1034` lesson stubs | PARTIALLY_IMPLEMENTED |
| Writing auth | `src/app/api/writing/submit/route.ts:8-11` mock user | BROKEN |
| Writing AI | `src/lib/writing/writing-evaluator.ts:193-273` mock fallback/placeholder score | PLACEHOLDER_OR_STUB |
| Speaking AI/STT | `src/lib/speaking/speaking-evaluator.ts:194-199`, `318` fallback/mock provider | PARTIALLY_IMPLEMENTED |
| IELTS attempts | `src/lib/ielts/attempt-store.ts:23` in-memory | PLACEHOLDER_OR_STUB |
| IELTS anonymous user | `src/app/api/ielts/attempts/route.ts:16` | BROKEN |
| Analytics events | `src/lib/analytics/events.ts:7`, `64` in-memory/demo | PLACEHOLDER_OR_STUB |
| Tutor history/cost | `src/lib/analytics/tutor-store.ts`, `src/lib/analytics/tutor.ts` in-memory | PLACEHOLDER_OR_STUB |
| Phase 10 admin data | `src/lib/admin/phase10-*.ts` in-memory stores | PLACEHOLDER_OR_STUB |

## 13. Security findings

### Critical: Writing submissions are not authenticated

- Affected file/symbol: `src/app/api/writing/submit/route.ts`, `POST`.
- Evidence: lines 8-11 state auth would be verified in a real app and set `mock-user-123`.
- Impact: private learner writing can be misattributed, cross-user isolation is impossible, analytics/history are unreliable.
- Reproduction/reasoning: any successful POST creates `WritingSubmission` with the same hard-coded `userId`.
- Recommended fix: require current authenticated user, use `user.id`, verify task access, and add cross-user tests.
- Phase affected: 6, 9, 10.

### Critical: IELTS attempt IDOR and unauthenticated mutation risk

- Affected file/symbol: `src/app/api/ielts/attempts/[id]/route.ts`, `src/app/api/ielts/attempts/[id]/submit/route.ts`.
- Evidence: routes use `getAttempt(id)`/`autosaveAttempt(id)`/`submitAttempt(id)` without auth or `attempt.userId` comparison.
- Impact: any known attempt ID can be read, autosaved or submitted by another party.
- Reproduction/reasoning: route code has no user lookup or ownership predicate.
- Recommended fix: require auth, persist attempts in Prisma, query by `{ id, userId }`, reject anonymous locked exam attempts.
- Phase affected: 8, 9.

### High: Process-memory learning events and admin audit logs

- Affected files: `src/lib/analytics/events.ts`, `src/lib/admin/phase10-audit.ts`.
- Evidence: in-memory `Map`/array storage.
- Impact: evidence and audit logs disappear on restart; analytics/audit integrity is weak.
- Recommended fix: write immutable events/audits to Prisma tables with idempotency keys and append-only controls.
- Phase affected: 9, 10.

### High: Phase 10 admin state is not durable

- Affected files: `src/lib/admin/phase10-content.ts`, `phase10-ai-ops.ts`, `phase10-users.ts`.
- Evidence: in-memory `Map` stores.
- Impact: editorial approvals, model aliases, role/user workflows and metrics do not survive restart.
- Recommended fix: integrate with `AdminContentItem`, `AdminContentVersion`, `AdminAuditLog`, `AiPromptTemplate`, `AiModelAlias`, `AiOpsMetric` Prisma models.
- Phase affected: 10.

### Medium: Lint/test/E2E gates are broken

- Affected files: `package.json`, `tests/phase4.test.ts`, `e2e/home.spec.ts`.
- Evidence: `npm run lint`, default `npx vitest run`, and `npx playwright test` fail.
- Impact: regressions can pass because standard gates are not reliable.
- Recommended fix: update Next 16 lint script, convert Phase 4 smoke to Vitest or exclude it, install Playwright browsers and update stale redirect assertion.
- Phase affected: all.

### Medium: AI fallback can present placeholder assessment

- Affected files: writing and speaking evaluators.
- Evidence: writing fallback marks provider/model `mock` and "placeholder score"; speaking can persist provider `mock`.
- Impact: learners may receive non-real feedback if not clearly surfaced and blocked for production scoring.
- Recommended fix: fail closed for graded assessment or clearly mark non-real feedback and exclude it from mastery/IELTS analytics.
- Phase affected: 6, 7, 8, 9.

## 14. Test-coverage gaps

- No passing full E2E suite.
- No verified login/register/password-recovery/Google flow tests.
- No migration status verification.
- No OpenAPI/generated-client test because artifacts are missing.
- No direct tests for Writing submission ownership.
- No direct tests for IELTS attempt IDOR.
- No deployed Supabase storage/RLS tests.
- No WCAG automated audit.
- No real database persistence tests for Phase 9 event pipeline or Phase 10 workflows.

## 15. Technical-debt findings

- Next 16 lint script is stale.
- Next 16 middleware convention is deprecated; build warns to use `proxy`.
- README is default boilerplate.
- Broad `as any` usage hides incomplete integration.
- Several process-memory stores conflict with durable product requirements.
- Provider architecture is inconsistent: specs mention Lovable/Clerk/Replit; repo uses Supabase/PostgreSQL/Gemini.
- No migration files.
- No OpenAPI contract.

## 16. Prioritised missing work

1. Fix Writing Coach authentication, ownership and server-side autosave.
2. Persist IELTS attempts/results and enforce owner checks.
3. Replace Phase 9 in-memory/demo event pipeline with durable server-generated events from real modules.
4. Persist Phase 10 admin workflow, audit logs and AI ops records.
5. Repair lint, Vitest and Playwright gates.
6. Add migrations and migration verification.
7. Add OpenAPI or another typed API contract and generated client if that remains a product requirement.
8. Complete Phase 1 public/legal/settings/profile routes and docs.
9. Replace mock grammar AI/tutor endpoints with validated server AI or fail-closed non-production labels.
10. Add direct security tests for all private learner content.

## 17. Recommended next phase

Recommended next phase: **Phase 1 remediation**.

Reason: Phase 1 foundation gates are not satisfied, and later work depends on them. The app compiles, but core platform concerns remain incomplete: authentication consistency, authorization coverage, migrations, OpenAPI/generated client, lint/test gates, documentation, legal/public routes, settings/profile, and durable audit logging.

After Phase 1 remediation, continue **Phase 2**. Phase 2 has started but is not ready because placement uses a mock fallback, save/resume and versioning are not verified, and dashboard personalization is not fully evidence-based.

## 18. Exact next implementation scope

The next implementation scope should be:

1. Replace Writing `mock-user-123` with real authenticated user handling and tests.
2. Persist IELTS attempts/results in Prisma with `{ id, userId }` ownership checks for create/read/autosave/submit.
3. Fix project gates: Next 16 lint command, default Vitest suite, Playwright browser setup and redirect assertion.
4. Add Prisma migrations or a documented migration strategy and make `prisma migrate status` pass.
5. Complete Phase 1 route/documentation gaps: privacy, terms, levels, features/about, forgot-password, profile/settings, architecture README.
6. Remove demo seeding from learner analytics; ingest durable learning events from real module actions.
7. Move Phase 10 admin audit/content/AI ops/user workflows from memory to Prisma.

