# FluentPath Technical Architecture Blueprint

Status: Current-state brownfield blueprint with proposed validation gaps
Last updated: 2026-07-02

## Scope

This blueprint documents the architecture already visible in the FluentPath repository. It focuses on the current Next.js App Router modular monolith, Supabase authentication boundary, Prisma/PostgreSQL persistence, Gemini-backed AI services, optional TTS generation services, the Phase 2 placement engine, and the Phase 8 locked IELTS exam mode.

Evidence basis:

- `README.md`
- `package.json`
- `src/proxy.ts`
- `src/lib/supabase/middleware.ts`
- `src/lib/prisma.ts`
- `src/lib/placement/*`
- `src/app/(dashboard)/placement/*`
- `src/lib/ielts/*`
- `src/app/api/ielts/*`
- `src/lib/writing/writing-evaluator.ts`
- `src/lib/speaking/speaking-evaluator.ts`
- `src/lib/analytics/tutor.ts`
- `scripts/generate-phase7-listening-audio.ts`

## Architecture Classification

FluentPath is an Advanced-depth brownfield system. It has multiple learning domains, sensitive authenticated learner records, AI-backed feedback, private audio handling, exam-mode integrity constraints, and administrative content/AI operations. No named legal compliance framework is confirmed in the repository, so this blueprint does not claim regulated/enterprise compliance.

## Current Architecture Summary

FluentPath is a Next.js App Router modular monolith. Public, auth, learner, admin, and API surfaces live in one application. Server components, server actions, and route handlers enforce Supabase-backed identity checks and use Prisma 7 with `@prisma/adapter-pg` for PostgreSQL access. AI-backed features call Gemini from server-side modules and route handlers. Phase 7 audio generation can call Azure Speech or Windows SAPI through local scripts, while app runtime storage and playback use Supabase-backed private storage paths and signed URLs for sensitive recordings.

Primary trust boundaries:

- Browser to Next.js server boundary.
- Next.js server to Supabase Auth session boundary.
- Next.js server to PostgreSQL data boundary.
- Next.js server to Gemini/TTS provider boundary.
- Private learner content boundary for profiles, attempts, writing submissions, audio recordings, transcripts, and IELTS practice data.

## System Context View

Purpose: show FluentPath as one software system, its human actors, and the external services it uses. Audience: product, engineering, and security stakeholders.

```mermaid
C4Context
  title System Context - FluentPath
  Person(learner, "Learner", "Studies English, completes CEFR practice, IELTS mocks, writing, speaking, reading, listening and review flows.")
  Person(admin, "Administrator / Editor / Reviewer", "Manages content, users, roles, source rights, prompts, models and audits.")
  System(fluentpath, "FluentPath", "English-learning and IELTS practice platform with unofficial practice estimates.")
  System_Ext(supabaseAuth, "Supabase Auth", "Email/password, Google OAuth, password reset and session identity.")
  System_Ext(postgres, "PostgreSQL via Supabase / Replit-compatible connection", "Persistent learner, content, attempt, scoring, analytics and admin records.")
  System_Ext(gemini, "Gemini API", "Server-side AI feedback, writing/speaking assessment, tutor explanations and reading lookup fallback.")
  System_Ext(tts, "TTS Services", "Azure Speech or Windows SAPI generation for private/licensed listening audio.")
  System_Ext(storage, "Supabase Storage", "Private speaking recordings and generated/listening audio objects with short-lived access URLs.")

  Rel(learner, fluentpath, "Uses learning, placement, IELTS, tutor and practice tools", "HTTPS")
  Rel(admin, fluentpath, "Uses admin and content operations", "HTTPS")
  Rel(fluentpath, supabaseAuth, "Validates sessions and auth users", "SSR Supabase client")
  Rel(fluentpath, postgres, "Reads/writes domain data", "Prisma + pg adapter")
  Rel(fluentpath, gemini, "Requests structured AI feedback and explanations", "HTTPS")
  Rel(fluentpath, tts, "Generates listening audio outside request path", "Script/HTTPS or local COM")
  Rel(fluentpath, storage, "Stores and signs media objects", "Supabase service role server-side")
```

## Container View

Purpose: show deployable/runnable units and major data stores. Audience: engineering and operations.

```mermaid
C4Container
  title Container View - FluentPath
  Person(learner, "Learner")
  Person(admin, "Administrator / Editor / Reviewer")

  System_Boundary(fluentpath, "FluentPath") {
    Container(web, "Next.js App Router Web App", "Next.js 16, React 19, TypeScript", "Public pages, auth pages, learner shell, admin shell, server components, server actions and route handlers.")
    Container(proxy, "Session Proxy / Middleware", "Next.js proxy + Supabase SSR", "Refreshes auth cookies and redirects unauthenticated protected routes.")
    Container(placement, "Placement Test Engine", "TypeScript server modules", "Versioned diagnostic content, safe question projection, answer persistence, deterministic CEFR estimates and evidence.")
    Container(ielts, "IELTS Exam Engine", "TypeScript API routes/modules", "Mock start, locked mode policy, autosave, submit, scoring, conversion and result persistence.")
    Container(ai, "AI Evaluation and Tutor Services", "TypeScript + Gemini SDK", "Grammar feedback, reading lookup fallback, Writing Coach, Speaking Studio and contextual tutor.")
    Container(audioScripts, "Audio Generation Scripts", "tsx scripts", "Generates/validates/uploads Phase 7 listening audio using Azure Speech or Windows SAPI.")
  }

  System_Ext(supabaseAuth, "Supabase Auth", "Identity provider")
  ContainerDb(db, "PostgreSQL Database", "PostgreSQL + Prisma schema", "Profiles, preferences, content versions, attempts, responses, scores, events, admin records.")
  ContainerDb(storage, "Supabase Storage", "Object storage", "Private recordings and audio assets.")
  System_Ext(gemini, "Gemini API", "AI model service")
  System_Ext(tts, "Azure Speech / Windows SAPI", "TTS providers")

  Rel(learner, web, "Uses", "HTTPS")
  Rel(admin, web, "Uses", "HTTPS")
  Rel(web, proxy, "Routes protected requests through")
  Rel(proxy, supabaseAuth, "Reads/refreshes auth session")
  Rel(web, supabaseAuth, "Gets authenticated user in server actions/routes")
  Rel(web, db, "Reads/writes application data", "Prisma")
  Rel(placement, db, "Upserts versioned placement content and persists attempts/results", "Prisma")
  Rel(ielts, db, "Persists IELTS attempts, autosaves and result snapshots", "Prisma")
  Rel(ai, gemini, "Calls model for structured feedback", "HTTPS")
  Rel(ai, db, "Stores assessments, tutor turns and reports", "Prisma")
  Rel(web, storage, "Issues/uses signed media URLs", "Supabase service role server-side")
  Rel(audioScripts, tts, "Generates audio", "HTTPS/local provider")
  Rel(audioScripts, storage, "Uploads generated audio", "Supabase client")
```

## Component View - Placement Test Engine

Purpose: show how the Phase 2 placement engine is structured inside the Next.js application. Audience: engineers maintaining placement/onboarding.

```mermaid
C4Component
  title Component View - Placement Test Engine
  Container_Boundary(next, "Next.js App Router Web App") {
    Component(onboardingActions, "Onboarding Actions", "src/app/(auth)/onboarding/actions.ts", "Validates goals, IELTS preferences, daily target and self-assessment; persists learner profile.")
    Component(placementPage, "Placement Page and Client", "src/app/(dashboard)/placement/page.tsx + test-client.tsx", "Displays safe questions, saved state, progress and navigator.")
    Component(placementActions, "Placement Server Actions", "src/app/(dashboard)/placement/actions.ts", "Submits answers, enforces ownership/version checks, finalizes attempts and writes score results.")
    Component(placementServer, "Placement Server Module", "src/lib/placement/server.ts", "Ensures published test/version/questions and returns safe view models.")
    Component(placementContent, "Versioned Placement Content", "src/lib/placement/content.ts", "Original diagnostic item set and version identifiers.")
    Component(scoring, "Deterministic Scoring", "src/lib/placement/scoring.ts", "Normalizes answers, scores grammar/vocabulary/reading, emits confidence/evidence/not-assessed states.")
    Component(dailyPlan, "Daily Plan Generator", "src/lib/daily-plan-generator.ts", "Creates initial personalized practice plan from profile and skill estimates.")
  }
  ContainerDb(db, "PostgreSQL", "Prisma models", "PlacementTest, PlacementTestVersion, PlacementQuestion, PlacementAttempt, PlacementResponse, PlacementTestResult, CefrSkillProfile, DailyPlan.")
  System_Ext(auth, "Supabase Auth", "Authenticated user identity")

  Rel(onboardingActions, auth, "Requires user")
  Rel(onboardingActions, db, "Updates UserProfile")
  Rel(placementPage, placementServer, "Requests placement view")
  Rel(placementServer, db, "Upserts/reads versioned content and attempts")
  Rel(placementServer, scoring, "Projects safe questions without answer keys")
  Rel(placementActions, auth, "Requires user")
  Rel(placementActions, db, "Writes responses and attempt state")
  Rel(placementActions, scoring, "Calculates deterministic result")
  Rel(placementActions, dailyPlan, "Creates first daily plan")
  Rel(placementActions, db, "Persists result/evidence/profile update")
```

Key current decisions:

- Browser never receives `correctAnswer` or `acceptableAnswers` because `safePlacementQuestion` projects a safe shape.
- Save/resume is database-backed through in-progress `PlacementAttempt` rows and `PlacementResponse` rows.
- Repeated answer submission is idempotent by returning `alreadyAnswered` for existing `attemptId_questionId`.
- Listening, Writing and Speaking are explicitly marked `not_assessed` by placement scoring, rather than inferred from unrelated evidence.

## Component View - Locked IELTS Exam Mode

Purpose: show how locked IELTS mode starts attempts, blocks assistance, autosaves, submits and scores. Audience: engineers maintaining IELTS integrity and exam-mode behavior.

```mermaid
C4Component
  title Component View - Locked IELTS Exam Mode
  Container_Boundary(next, "Next.js App Router Web App") {
    Component(ieltsUi, "IELTS Dashboard / Exam UI", "src/app/(dashboard)/ielts/*", "Displays mock content, exam mode, timer, navigator and result state.")
    Component(startRoute, "Start Attempt Route", "src/app/api/ielts/attempts/route.ts", "Validates start request, creates persisted attempt and returns stripped mock content plus assistance policy.")
    Component(autosaveRoute, "Autosave/Get Attempt Route", "src/app/api/ielts/attempts/[id]/route.ts", "Loads and patches attempt responses, flags, network events and client state.")
    Component(submitRoute, "Submit Route", "src/app/api/ielts/attempts/[id]/submit/route.ts", "Autosaves final payload, rejects browser-supplied writing/speaking bands in locked mode, builds result and submits.")
    Component(attemptStore, "IELTS Attempt Store", "src/lib/ielts/attempt-store.ts", "Creates, reads, autosaves and submits persisted IELTS mock attempts.")
    Component(examPolicy, "Exam Assistance Policy", "src/lib/ielts/exam-policy.ts", "Defines blocked assistance tools and timer-expiration helper.")
    Component(content, "Versioned IELTS Content", "src/lib/ielts/phase8-content.ts", "Original Academic and General Training mocks, sections, questions and conversion tables.")
    Component(scoring, "IELTS Scoring", "src/lib/ielts/scoring.ts", "Deterministic Listening/Reading scoring, conversion tables, Writing weighting, overall half-band rounding and readiness score.")
    Component(assistRoute, "Assistance Guard Route", "src/app/api/ielts/assist/route.ts", "Blocks FluentPath assistance during locked attempts.")
    Component(readingGuards, "Reading/Tutor Assistance Guards", "src/lib/reading/security.ts + src/lib/analytics/tutor.ts", "Prevents locked-test assistance and answer reveal.")
  }
  ContainerDb(db, "PostgreSQL", "Prisma models", "IeltsMockAttempt and IELTS result-related records.")
  System_Ext(auth, "Supabase Auth", "Authenticated user identity")

  Rel(ieltsUi, startRoute, "Starts mock", "POST")
  Rel(startRoute, auth, "Requires user")
  Rel(startRoute, content, "Gets original mock and strips answer keys")
  Rel(startRoute, attemptStore, "Creates persisted attempt")
  Rel(startRoute, examPolicy, "Returns blocked assistance policy")
  Rel(ieltsUi, autosaveRoute, "Autosaves responses/flags/network state", "PATCH")
  Rel(autosaveRoute, attemptStore, "Merges persisted state")
  Rel(ieltsUi, submitRoute, "Submits or time-expired submits", "POST")
  Rel(submitRoute, attemptStore, "Loads and final-autosaves attempt")
  Rel(submitRoute, scoring, "Builds objective and aggregate result")
  Rel(submitRoute, attemptStore, "Stores submitted result")
  Rel(assistRoute, attemptStore, "Checks locked attempt")
  Rel(assistRoute, examPolicy, "Blocks assistance if locked")
  Rel(attemptStore, db, "Persists attempt snapshots/results", "Prisma")
```

Key current decisions:

- `stripAnswerKeys` removes answer keys before mock content is returned to the browser.
- Locked mode disables FluentPath assistance and rejects browser-supplied Writing/Speaking scores.
- Listening and Reading are scored deterministically server-side.
- Overall IELTS estimate is only calculated when all four skill estimates are complete.
- Readiness score is separated from band estimate and includes coverage, weak question types and timing signals.

## Security and Privacy Notes

- Client auth state is not trusted as authorization. Protected pages and API routes call Supabase server-side user checks.
- User-owned records are generally queried by authenticated `user.id`.
- Admin APIs use `requireAdminPermission` and role policy helpers.
- Service-role storage operations must remain server-side; secrets must not be exposed to browser code.
- IELTS estimates and CEFR estimates are explicitly unofficial practice guidance.
- Locked exam mode cannot fully control browser extensions; current policy blocks FluentPath assistance tools and states this limitation.

## Phase 11 IELTS Completion Layer

Phase 11 adds a normalized IELTS catalogue and content layer while preserving the existing Next.js App Router, Prisma/PostgreSQL, Supabase Auth and Phase 10 admin authorization architecture.

Primary additions:

- Official IELTS factual metadata is stored as reference-only records in `official_resources`, `source_versions`, `rights_records`, `ielts_variants`, `ielts_delivery_modes`, `ielts_skill_formats`, `ielts_question_types`, `ielts_scoring_rules` and `ielts_public_resources`.
- Original FluentPath IELTS practice content is stored in `ielts_tests`, `ielts_test_versions`, `ielts_sections`, `ielts_tasks`, `ielts_questions`, `ielts_answer_rules`, `ielts_audio_assets`, `ielts_transcripts`, `ielts_visual_assets`, existing `writing_tasks` and existing `speaking_tasks`.
- Every generated/published content family has `content_provenance` records with generation provider, prompt version, batch, source fact references, rights status and similarity result.
- IELTS result submission now syncs to existing learner systems: `learning_events`, `ielts_readiness_snapshots`, `weak_spots` and `daily_plans`.
- Admin management uses Phase 10 `requireAdminPermission` and audit logging through `/admin/ielts`, `/api/admin/ielts/catalog` and `/api/admin/ielts/content`.

Counts verified on 2026-07-04: 638 IELTS tests, 638 versions, 5,620 questions, 5,620 answer rules, 110 writing tasks, 30 speaking tasks, 20 audio assets, 30 visual assets and 829 Phase 11 provenance records.

Acquisition status: no permanent scraper, crawler, scheduler or production acquisition route was introduced. Firecrawl tools were unavailable, so official metadata acquisition is documented as verified public official URL review.

## Open Architecture Gaps

1. README documentation was updated for Phase 2, but a fuller route/module architecture map should be kept current as later phases evolve.
2. Prisma schema validation and `prisma migrate status` passed on the configured database connection on 2026-07-02; repeat these checks against each target deployment environment.
3. Placement save/resume and interrupted answer-save behavior now have focused component coverage in `tests/components/PlacementTestClient.test.tsx`; add full browser-auth coverage if a test Supabase session fixture becomes available.
4. Locked IELTS mode relies on server-side assistance blocking and UI policy; it cannot technically disable external browser extensions.
5. Some IELTS attempt state is stored as JSON snapshots in `IeltsMockAttempt.answers`; this is flexible but requires schema/version discipline for future migrations.
6. Phase 11 generated listening WAV files are original and non-empty, but local English SAPI voice selection failed; production should replace them with reviewed English voice assets before public release.

## Related ADRs

- `decisions/ADR-0001-supabase-auth-over-clerk.md`
- `decisions/ADR-0002-prisma-with-pg-adapter.md`
- `decisions/ADR-0003-phase-2-save-and-resume-state-strategy.md`
- `decisions/ADR-0004-phase-2-deterministic-score-evidence.md`
- `decisions/ADR-0005-nextjs-app-router-modular-monolith.md`
- `decisions/ADR-0006-server-side-ai-provider-boundary.md`
- `decisions/ADR-0007-server-enforced-locked-ielts-exam-mode.md`
