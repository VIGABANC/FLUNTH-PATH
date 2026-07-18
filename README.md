# FluentPath

FluentPath is a full-stack English-learning platform covering CEFR A1–B2 and IELTS preparation. It provides a structured, adaptive learner workspace with grammar, vocabulary, reading, writing, listening, speaking, spaced-repetition flashcards, analytics, an AI tutor, and a locked IELTS mock-exam mode — all in a single Next.js App Router application.

> **Disclaimer:** All IELTS and CEFR results produced by FluentPath are unofficial practice estimates, not official certifications or exam scores.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [AI Services](#ai-services)
- [Security Model](#security-model)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Testing](#testing)
- [Architectural Decisions](#architectural-decisions)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| Language | TypeScript 5, React 19 |
| Auth | Supabase Auth (`@supabase/ssr`) — email/password + Google OAuth |
| Database | PostgreSQL via Prisma 7 + `@prisma/adapter-pg` |
| AI | Google Gemini (`@google/generative-ai`) — server-side only |
| UI | Tailwind CSS v4, Radix UI primitives, Lucide React icons |
| Rich text | TipTap v3 (writing editor) |
| Charts | Recharts |
| Animations | Framer Motion |
| Spaced repetition | ts-fsrs (FSRS algorithm) |
| Validation | Zod v4 |
| Unit tests | Vitest 4 + Testing Library |
| E2E tests | Playwright |
| Linter | ESLint 9 with `eslint-config-next` |

---

## Project Structure

```
FluentPath/
├── src/
│   ├── app/                        # Next.js App Router pages and route handlers
│   │   ├── (admin)/                # Admin shell (role-gated)
│   │   │   └── admin/              # Dashboard, IELTS content, verbs, vocabulary
│   │   ├── (auth)/                 # Auth pages
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── onboarding/
│   │   │   ├── forgot-password/
│   │   │   └── reset-password/
│   │   ├── (dashboard)/            # Protected learner shell
│   │   │   ├── academy/            # Grammar Academy (lessons, exercises)
│   │   │   ├── ai-tutor/           # Standalone AI Tutor
│   │   │   ├── analytics/          # Progress analytics dashboard
│   │   │   ├── dashboard/          # Home dashboard with daily plan
│   │   │   ├── ielts/              # IELTS Centre + mock exam
│   │   │   ├── listening/          # Listening Lab
│   │   │   ├── mistakes/           # Mistake Bank
│   │   │   ├── placement/          # Placement test
│   │   │   ├── profile/            # Learner profile
│   │   │   ├── reading/            # Reading Lab
│   │   │   ├── settings/           # Learning preferences
│   │   │   ├── speaking/           # Speaking Studio
│   │   │   └── vocabulary/         # Vocabulary Builder + Verb Atlas
│   │   ├── api/                    # Route handlers
│   │   │   ├── academy/            # Lesson content, grading, tutor
│   │   │   ├── admin/              # Admin IELTS, AI-ops, verbs, vocabulary
│   │   │   ├── analytics/          # Events, dashboard, weak spots
│   │   │   ├── ielts/              # Attempts, catalog, content, results
│   │   │   ├── listening/          # Activities, attempts, audio
│   │   │   ├── reading/            # Passages, attempts, notes, bookmarks
│   │   │   ├── speaking/           # Tasks, submissions, upload
│   │   │   ├── tutor/              # Chat, history, privacy
│   │   │   └── writing/            # Tasks, drafts, submit
│   │   ├── auth/callback/          # Supabase OAuth callback
│   │   ├── about/
│   │   ├── features/
│   │   ├── levels/
│   │   ├── privacy/
│   │   ├── terms/
│   │   └── writing/                # Writing editor (public-accessible route)
│   ├── components/
│   │   ├── academy/                # Session summary
│   │   ├── admin/                  # IELTS admin, Phase10 admin
│   │   ├── analytics/              # Accessible chart cards, progress client
│   │   ├── dashboard/              # Skill radar, learning path
│   │   ├── grammar/                # Section blocks, exercise renderer, AI tutor panel
│   │   ├── ielts/                  # IELTS centre, exam client, question renderer
│   │   ├── layout/                 # Header, sidebar, mobile bottom nav
│   │   ├── listening/              # Audio player, activity viewer
│   │   ├── public/                 # Public shell (header/footer)
│   │   ├── reading/                # Viewer, popups, session summary
│   │   ├── speaking/               # Speaking studio client
│   │   ├── tutor/                  # Standalone tutor client
│   │   ├── ui/                     # Button, input, label, CEFR badge, state block
│   │   ├── vocabulary/             # Flashcard panel, review client
│   │   └── writing/                # Editor, task list, assessment result
│   ├── lib/
│   │   ├── admin/                  # AI-ops, audit, content, policy, server, users
│   │   ├── analytics/              # Dashboard, events, tutor store, weak spots
│   │   ├── grammar/                # AI feedback, content, scoring, server
│   │   ├── ielts/                  # Attempt store, exam policy, scoring, catalog
│   │   ├── listening/              # Scoring
│   │   ├── placement/              # Content, scoring, server
│   │   ├── reading/                # Scoring, security
│   │   ├── security/               # Rate limiting, URL allowlist
│   │   ├── speaking/               # Evaluator, schema, storage
│   │   ├── supabase/               # Client, middleware, server helpers
│   │   ├── writing/                # Evaluator, pipeline, schema
│   │   ├── auth.ts                 # Server-side user helpers
│   │   ├── daily-plan-generator.ts
│   │   ├── flashcards.ts           # FSRS scheduler
│   │   ├── flashcard-proposals.ts
│   │   ├── prisma.ts               # Singleton Prisma client
│   │   ├── user-profile.ts
│   │   ├── utils.ts
│   │   ├── verb-tenses.ts
│   │   └── vocabulary.ts
│   └── proxy.ts                    # Session-aware route protection middleware
├── prisma/
│   ├── schema.prisma               # Full database schema
│   ├── seed.ts                     # Main seed script
│   └── phase4-seed.ts … phase8-seed.ts
├── decisions/                      # Architecture Decision Records (ADR-0001–0007)
├── design-system/                  # UI audit, accessibility matrix, responsive matrix
├── docs/                           # Architecture blueprints, phase docs
├── e2e/                            # Playwright smoke tests
├── scripts/                        # CI security scanners, Phase 7 audio scripts
├── security/                       # Threat model, findings, hardening log
├── tests/                          # Vitest unit/integration tests (phase2–phase11)
├── next.config.ts                  # CSP and security headers
├── vitest.config.ts
└── playwright.config.ts
```

---

## Features

### Authentication & Onboarding
- Email/password and Google OAuth sign-in via Supabase Auth
- Password recovery and reset flow
- Onboarding wizard: learning goal, IELTS type and band target, CEFR target, translation language preference (Arabic/French/Both), explanation preference, accent preference, study schedule, self-assessment
- Server-side session validation on every protected page and API route

### Placement Test
- Versioned diagnostic questions across Grammar, Vocabulary, and Reading at A1–B2
- Save-and-resume: in-progress attempts persist; learners can leave and return
- Deterministic scoring: per-skill CEFR estimates with confidence levels (low/medium/high), evidence counts, concept strengths and gaps
- Listening, Writing, and Speaking reported as `not_assessed` with explicit notice
- Results persisted in `PlacementTestResult` and drive the dashboard's recommended starting level

### Dashboard
- Personalised welcome with current CEFR level and learning goal
- Today's Daily Plan: AI-generated task list with per-task time estimates and completion state
- Skill radar chart: live CEFR estimates per skill, with confidence label
- Activity stats: streak days, daily study target
- IELTS band target card for IELTS-goal learners
- Placement test prompt for learners who haven't completed placement

### Grammar Academy
- Structured curriculum: Courses → Modules → Lessons, scoped by CEFR level (A1–B2)
- Lesson sections: Diagnostic, Context, Meaning & Use, Form Table, Timeline, Examples, Common Errors, Contrast, Guided Practice, Controlled Practice, Error Correction, Sentence Transformation, Dialogue, Free Production, Checkpoint
- Exercise types: Multiple Choice, Fill-in-the-Blank, Word Order, Matching, Error Correction, Sentence Rewrite, Dialogue Completion, Free Production
- Bilingual hint support (Arabic/French) per exercise and question
- Mastery tracking: NOT_STARTED → LEARNING → PRACTISED → MASTERED → NEEDS_REVIEW, with checkpoint score requirement (≥ 80%) and spaced-repetition review scheduling
- Lesson prerequisite graph
- In-lesson AI Tutor panel: grammar explanations, rule comparisons, examples — with answer-reveal blocked on graded checkpoints
- AI feedback on free-production answers (Gemini), with graceful fallback when the provider is unavailable
- Grammar answers added to the Mistake Bank automatically when flagged

### Vocabulary Builder
- Word entries with: headword, CEFR level, part of speech, frequency band/rank, simple definition, Arabic and British/American IPA translations, collocations, synonyms/antonyms, word family, register, common mistakes, topic tags, IELTS/academic relevance
- Multiple senses per entry with per-sense definitions and examples
- Filters: search, CEFR level, theme/topic, part of speech, frequency band, academic flag, IELTS flag, saved/unsaved, mastery state
- Save words to a personal list with per-word mastery tracking
- Automatic flashcard generation from vocabulary entries and senses

### Verb Atlas
- Verb entries with: base form, CEFR level, regularity, transitivity, third-person/past/past-participle/present-participle forms, British/American variants and IPA, meanings, tense examples, collocations, common errors, confusing verbs, mini-test
- Arabic and French translations per verb
- Phrasal verb sub-entries per verb
- Integrated with flashcard system

### Flashcard & Spaced Repetition
- FSRS algorithm (`ts-fsrs`) for scientifically-spaced review scheduling
- Flashcard types: VOCABULARY, GRAMMAR, VERB, CLOZE, COLLOCATION, PHRASE, PERSONAL_MISTAKE, CUSTOM
- Source tracking: cards linked back to vocabulary entries, senses, verbs, grammar lessons, reading selections, writing/speaking errors, repeated test mistakes
- Automatic default deck ("FluentPath Reviews") per learner
- Review interface with Again/Hard/Good/Easy ratings
- Undo last review (restores previous FSRS state in a transaction)
- Idempotent review submission
- Due-card queue filtered by learner timezone

### Reading Lab
- Passages at A1–B2 with genre, topic, word count, estimated reading time
- IELTS-style passages flagged separately
- Question types: Multiple Choice, True/False/Not Given, Short Answer, and more
- Attempt tracking and scoring per passage
- In-text word pop-up: definition, translation, flashcard creation
- Text selection popup: save selection, create card
- Passage annotations (highlight with colour, add note)
- Bookmarks and reading notes
- Versioned passage snapshots
- Audio asset support for passages with audio

### Listening Lab
- Listening activities with typed questions (Multiple Choice, Dictation, Missing Words, Speaker Matching, True/False/Not Given, Note/Form/Sentence Completion, IELTS Section)
- Accessible audio player
- Attempt and scoring tracked per activity
- Audio stored in Supabase Storage with access level control (PUBLIC_LICENSED, PRIVATE_LEARNING)

### Writing Studio
- Task types: General Email, General Description, General Story, IELTS Task 1, IELTS Task 2 (Academic and General Training)
- TipTap rich-text editor with character count
- Draft auto-save
- AI assessment via Gemini using IELTS public criteria 2023 rubric (Task Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy) or FluentPath CEFR writing rubric
- Preflight checks: word count, minimum length, copied-prompt detection, language check
- Assessment outputs: per-criterion band/score, evidence citations, strengths, priority actions, error spans with corrections, vocabulary suggestions, improved outline
- Unofficial practice band estimate (0.5-step, null for general English tasks)
- Errors linked to relevant grammar lessons; errors added to Mistake Bank
- Structured output validated with Zod before persistence; graceful fallback when Gemini is unavailable

### Speaking Studio
- Speaking modes: Read Aloud, Repeat After Speaker, Shadowing, Describe Image, Daily Question, Role Play, One-Minute Challenge, IELTS Part 1/2/3, Full Simulation
- Audio recording upload to Supabase Storage (private bucket)
- Server-side speech-to-text via Gemini (base64 audio inline); fallback message when STT is unconfigured
- Learner transcript correction override
- Assessment criteria for IELTS: Fluency & Coherence, Lexical Resource, Grammatical Range & Accuracy, Pronunciation (requires audio)
- Assessment criteria for CEFR practice: Task Completion, Clarity, Lexical Resource
- Filler-word detection, repeated-phrase detection
- Transcript segment storage with speaker labels and timestamps
- Unofficial IELTS speaking practice band (average of four criteria)
- Privacy: audio deletion support, no biometric identification, accent identity never penalised

### IELTS Centre
- Academic and General Training content
- Test catalog browsable by type and section
- IELTS question types: Multiple Choice (single/multi), Matching, Matching Information/Headings/Features/Sentence Endings, Plan/Map/Diagram Labelling, Form/Note/Table/Flowchart/Summary/Sentence Completion, Short Answer, True/False/Not Given, Yes/No/Not Given
- Mock attempt modes: Practice, Section Test, Full Mock
- Locked exam mode (see Security Model below)
- Server-side Listening and Reading scoring (deterministic)
- AI-assisted Writing and Speaking assessment in practice mode
- Autosave of in-progress answers
- Timer with server-authoritative expiry
- IELTS dashboard with per-section practice band history
- Band estimates displayed with "unofficial practice estimate" notice throughout

### AI Tutor
- Standalone tutor page and in-lesson panel
- Modes: Explain Grammar, Compare Structures, Give Examples, Generate Practice, Quiz, Correct Sentence, Review Mistakes, Explain Dashboard Insight, Plan Study Session
- Context-controlled: tutor receives only approved weak spots, recent mistake summaries, CEFR level, and selected lesson — no raw personal data sent to provider
- Respects learner's explanation and language preferences (Arabic/French bilingual support)
- Rate-limited per user per feature
- Conversation history persisted and optionally deletable for privacy
- Response schema validated with Zod; actions can link to lessons, quizzes, card creation, study plan

### Mistake Bank
- Errors collected automatically from Grammar, Writing, Reading, and Speaking assessments
- Per-entry: skill, original answer, correction, error category, severity, linked lesson
- Phrasebook for saving useful phrases encountered during learning

### Analytics Dashboard
- Event-based tracking: study sessions, lesson completions, grammar attempts, mastery updates, vocabulary reviews, reading/listening/writing/speaking assessments, IELTS tests, achievements
- Charts: per-module time-series performance
- Skill overview: CEFR estimate per skill with confidence label
- Common mistakes summary with frequency and recency
- Weak spot detection: skill, concept, severity (LOW/MEDIUM/HIGH), trend (IMPROVING/STABLE/DECLINING), recommended actions, related lessons
- Accessible chart cards with ARIA summary text and a tabular data fallback
- Metric separation notice: practice estimates are clearly separated from official results

### Achievements
- Learner achievement records with XP tracking
- Streak-day tracking with last study date

### Admin Panel
- Role-based access: CONTENT_EDITOR, REVIEWER, ADMINISTRATOR
- IELTS content management
- Vocabulary and verb content management
- AI-ops configuration and audit (feature flags, provider status, usage logs)
- Editorial workflow: DRAFT → IN_REVIEW → CHANGES_REQUESTED → APPROVED → SCHEDULED → PUBLISHED → ARCHIVED
- Admin workflow tracking for data export and deletion requests
- Audit log

---

## Architecture

FluentPath is a **Next.js App Router modular monolith** (ADR-0005). All public pages, auth flows, learner tools, admin tools, and API route handlers are served from one deployable application. Module boundaries are enforced through domain-separated folders under `src/lib/` and `src/app/api/`.

```
Browser
  │
  ├── Public pages   (/  /features  /levels  /about  /privacy  /terms)
  ├── Auth pages     (/login  /register  /onboarding  ...)
  └── Protected shell  (/dashboard  /academy  /ielts  ...)
           │
           │  (all protected routes guarded by src/proxy.ts + server-side getUser())
           ▼
      Next.js Server (App Router)
           │
           ├── Server Components  →  Prisma  →  PostgreSQL (Supabase)
           ├── Server Actions     →  Supabase Auth  +  Prisma
           └── API Route Handlers →  Supabase Auth check  →  Domain lib  →  Prisma
                                                               │
                                                               └── Gemini API (server-only)
```

**Session model:** `src/proxy.ts` reads the Supabase session cookie and redirects unauthenticated requests before they reach any page or route handler. Every protected server component and API route additionally calls `supabase.auth.getUser()` to verify the session server-side; the client-side auth state is UI convenience only.

**AI boundary:** All Gemini calls are made exclusively in server modules (`src/lib/grammar/ai.ts`, `src/lib/writing/writing-evaluator.ts`, `src/lib/speaking/speaking-evaluator.ts`, `src/lib/analytics/tutor.ts`, etc.). The `GEMINI_API_KEY` is never exposed to the browser (ADR-0006).

---

## Database Schema

The PostgreSQL schema (managed by Prisma) is organized into the following domains:

| Domain | Key Models |
|---|---|
| User | `UserProfile`, `CefrSkillProfile` |
| Placement | `PlacementTest`, `PlacementTestVersion`, `PlacementQuestion`, `PlacementAttempt`, `PlacementResponse`, `PlacementTestResult` |
| Daily Plan | `DailyPlan` |
| Grammar | `GrammarCourse`, `GrammarModule`, `GrammarLesson`, `LessonSection`, `GrammarConcept`, `ExerciseTemplate`, `Question`, `AnswerOption`, `AcceptableAnswer` |
| Attempts | `GrammarAttempt`, `GrammarAnswerFeedback` |
| Mastery | `MasteryRecord` |
| Vocabulary | `VocabularyWord`, `VocabularySense`, `SavedWord` |
| Verbs | `Verb`, `PhrasalVerb` |
| Flashcards | `FlashcardDeck`, `Flashcard`, `FsrsState`, `FlashcardReview` |
| Reading | `ReadingPassage`, `ReadingQuestion`, `ReadingAttempt`, `PassageAnnotation`, `ReadingNote`, `UserPassageBookmark` |
| Listening | `ListeningActivity`, `ListeningAttempt` |
| Writing | `WritingTask`, `WritingSubmission`, `WritingAssessment`, `WritingError` |
| Speaking | `SpeakingTask`, `SpeakingTaskVersion`, `SpeakingSubmission`, `SpeakingAssessment`, `SpeechTranscript`, `TranscriptSegment`, `SpeakingFeedbackReport`, `AudioAsset` |
| IELTS | `IeltsTest`, `IeltsSection`, `IeltsItem`, `IeltsMockAttempt`, `IeltsAttemptAnswer` |
| Analytics | `LearningEvent`, `AnalyticsMetric`, `WeakSpot` |
| Mistake Bank | `MistakeBankEntry`, `PhrasebookEntry` |
| Achievements | `Achievement`, `UserAchievement` |
| AI Tutor | `AiTutorSession`, `AiTutorMessage` |
| Admin | `AdminProfile`, `AiOpsConfig`, `AiUsageLog`, `AdminAuditLog`, `AdminWorkflowRequest` |
| Content | `ContentSource`, `ContentReview`, `AiPromptVersion` |

CEFR levels are scoped to A1–B2. All user-owned records use the Supabase `auth.uid()` as the primary owner key.

---

## AI Services

All AI interactions are server-side only and use Google Gemini. Each service has a structured output schema (Zod-validated) and an explicit fallback when the API key is absent or the provider is unavailable.

| Feature | Model | Notes |
|---|---|---|
| Grammar feedback | `gemini-2.0-flash-exp` (configurable) | Free-production answer correctness, error category, explanation |
| Grammar tutor | `gemini-2.0-flash-exp` | In-lesson contextual help; answer reveal blocked on checkpoints |
| Writing assessment | `gemini-1.5-pro` | IELTS or CEFR rubric; 2-retry with Zod validation |
| Speaking transcription | `gemini-1.5-flash` | Base64 audio inline; no biometric identification |
| Standalone tutor | Gemini | Context-controlled; only approved data sent to provider |
| Reading word lookup | Gemini (fallback) | Word definition/translation assist |

Rate limiting is applied per user per feature via an in-memory sliding window (with optional durable `AiUsageLog` persistence for configured paths).

---

## Security Model

### Authentication & Authorization
- All protected pages and API routes validate the Supabase session server-side
- Admin routes additionally verify the `UserProfile.role` from the database
- Client auth state is never used to make access decisions

### Locked IELTS Exam Mode (ADR-0007)
When a mock attempt is started in locked mode:
- Answer keys are stripped before exam content reaches the browser
- FluentPath Tutor, translation, dictionary, grammar correction, and answer feedback are all blocked server-side
- Writing/Speaking bands cannot be injected from the browser
- Listening/Reading are scored deterministically server-side
- Attempt ownership is verified on every autosave and submit
- Server-authoritative timer expiry

### Content Security Policy
Configured in `next.config.ts`:
- `script-src 'self' 'unsafe-inline'` (+ `unsafe-eval` in dev only)
- `connect-src` limited to Supabase and Gemini endpoints
- `frame-ancestors 'none'`, `object-src 'none'`
- Security headers: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`

### Other Boundaries
- `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `DATABASE_URL` are server-only; never exposed to the browser
- Supabase Storage private buckets used for speaking audio and other learner media
- Speaking audio deletion supported; no biometric identification
- URL allowlist for server-side fetch (`src/lib/security/url-allowlist.ts`)
- CI scripts: `scan:dangerous-sinks`, `scan:secrets:patterns`, `scan:future`
- `npm run audit:high` for dependency vulnerability scanning

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in the values.

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
DATABASE_URL=postgresql://...?pgbouncer=true
DIRECT_URL=postgresql://...
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key   # server-only, never expose

# Google Gemini AI  (server-only)
GEMINI_API_KEY=your-gemini-api-key

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Optional — Phase 7 listening audio generation
PHASE7_TTS_PROVIDER=windows-sapi       # or azure
AZURE_SPEECH_KEY=your-azure-key        # only needed for azure provider
AZURE_SPEECH_REGION=your-azure-region
```

**Never commit `.env.local` or any file containing real secrets.**

---

## Getting Started

### Prerequisites
- Node.js 20+
- A Supabase project with PostgreSQL
- (Optional) A Google Gemini API key for AI features

### Installation

```bash
# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your Supabase and Gemini credentials

# Generate Prisma client
npm run db:generate

# Apply migrations to your database
npm run db:migrate

# Seed the database (optional)
npm run db:seed

# Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`.

---

## Available Scripts

```bash
# Development
npm run dev               # Start dev server (Next.js Turbopack)
npm run build             # Production build
npm run start             # Start production server

# Code quality
npm run lint              # ESLint
npm run typecheck         # tsc --noEmit

# Database
npm run db:generate       # Generate Prisma client
npm run db:push           # Push schema without migration
npm run db:migrate        # Create and apply migration
npm run db:seed           # Run main seed script
npm run db:studio         # Open Prisma Studio

# Testing
npm run test              # Run all Vitest tests
npm run test:phase4       # Run Phase 4 tests only
npm run test:e2e          # Run Playwright e2e tests

# Security
npm run audit:high                # npm audit (high severity)
npm run scan:dangerous-sinks      # CI dangerous-sink scan
npm run scan:secrets:patterns     # CI secret pattern scan
npm run scan:future               # CI future scanner checks

# Phase 7 audio (optional)
npm run phase7:audio:generate     # Generate listening audio assets
npm run phase7:audio:dry-run      # Dry-run audio upload
npm run phase7:audio:upload       # Upload audio to Supabase Storage
npm run phase7:audio:validate     # Validate audio assets
```

---

## Testing

### Unit and Integration Tests (Vitest)

Tests are in the `tests/` directory, organized by phase:

```bash
npx vitest run                             # Run all tests
npx vitest run tests/phase2.test.ts        # Placement / onboarding
npx vitest run tests/phase3.test.ts        # Grammar Academy
npx vitest run tests/phase4.test.ts        # Flashcards + vocabulary
npx vitest run tests/phase5.test.ts        # Reading Lab
npx vitest run tests/phase6.test.ts        # Writing Studio
npx vitest run tests/phase7.test.ts        # Listening + Speaking
npx vitest run tests/phase8.test.ts        # IELTS mock exam
npx vitest run tests/phase9.test.ts        # Analytics
npx vitest run tests/phase10.test.ts       # Admin
npx vitest run tests/phase11-catalog.test.ts
npx vitest run tests/security-hardening.test.ts
```

### E2E Tests (Playwright)

```bash
npx playwright test           # Run all e2e tests
```

Smoke tests are in `e2e/home.spec.ts`.

---

## Architectural Decisions

Key ADRs are in the `decisions/` directory:

| ADR | Decision |
|---|---|
| ADR-0001 | Use Supabase Auth over Clerk — already integrated, preserves user-ID ownership model |
| ADR-0002 | Prisma with `@prisma/adapter-pg` — type-safe ORM with direct PG adapter |
| ADR-0003 | Save-and-resume state via persisted `PlacementAttempt` — durable across disconnects |
| ADR-0004 | Deterministic placement scoring — reproducible CEFR estimates with confidence and evidence |
| ADR-0005 | Next.js App Router modular monolith — single deployable app with domain module boundaries |
| ADR-0006 | All AI provider calls server-side — protects secrets, enforces prompt constraints and output validation |
| ADR-0007 | Server-enforced locked IELTS exam mode — assistance blocks, answer-key stripping, score ownership all on server |

---

## Notes

- FluentPath is independent. Results are practice estimates only.
- Phase-specific seed scripts (`prisma/phase4-seed.ts` … `prisma/phase8-seed.ts`) populate content for each learning module.
- The design system documentation is in `design-system/` including accessibility matrix, responsive matrix, and UI audit.
- Security findings, threat model, and hardening log are in `security/`.
- Architecture blueprints and phase completion reviews are in `docs/`.
#   v i g i l _ f i n a l  
 