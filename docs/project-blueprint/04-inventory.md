# Current Route, API, Data and Integration Inventory

## Route Inventory

Observed counts:

- Page files: 38
- API route files: 46
- Page plus API route files: 86

Public and informational routes:

- `/`
- `/features`
- `/levels`
- `/ielts`
- `/about`
- `/privacy`
- `/terms`

Auth and onboarding routes:

- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/onboarding`
- `/auth/callback`
- `/auth/signout`

Learner routes:

- `/dashboard`
- `/profile`
- `/settings`
- `/placement`
- `/placement/result`
- `/academy`
- `/academy/[level]`
- `/academy/lesson/[slug]`
- `/vocabulary`
- `/vocabulary/review`
- `/vocabulary/verbs`
- `/reading`
- `/reading/[slug]`
- `/writing`
- `/writing/[id]`
- `/listening`
- `/listening/[slug]`
- `/speaking`
- `/speaking/[slug]`
- `/ielts/exam/[slug]`
- `/analytics`
- `/ai-tutor`
- `/mistakes`

Admin routes:

- `/admin/dashboard`
- `/admin/vocabulary`
- `/admin/verbs`

## API Inventory

Observed API route groups:

- Academy: `/api/academy/grade-production`, `/api/academy/lesson/[slug]/complete`, `/api/academy/question/check`, `/api/academy/tutor`
- Admin Phase 10: `/api/admin/phase10/ai-ops`, `/audit`, `/content`, `/import`, `/overview`, `/users`
- Admin vocabulary/verbs: `/api/admin/vocabulary`, `/api/admin/verbs`
- Analytics: `/api/analytics/dashboard`, `/events`, `/weak-spots`
- IELTS: `/api/ielts/assist`, `/attempts`, `/attempts/[id]`, `/attempts/[id]/submit`, `/content`, `/dashboard`
- Listening: `/api/listening/activities`, `/activities/[slug]`, `/attempt`, `/audio/[assetId]`
- Reading: `/api/reading/action`, `/attempt`, `/bookmark`, `/lookup`, `/note`, `/passages`, `/passages/[slug]`, `/save-card`
- Speaking: `/api/speaking/tasks`, `/tasks/[slug]`, `/upload`, `/submissions/[id]/assess`, `/delete-audio`, `/playback`
- Tutor: `/api/tutor/chat`, `/history`, `/privacy`
- Writing: `/api/writing/draft`, `/submit`, `/tasks`, `/tasks/[id]`

## Database Inventory

Observed:

- Prisma schema defines 115 models and 41 enums.
- One migration file exists: `prisma/migrations/0001_initial/migration.sql`.
- `npx prisma validate` passed.
- `npx prisma migrate status` connected to PostgreSQL and reported the schema up to date.

Major model families:

- User/profile and CEFR skill profiles.
- Placement tests, versions, attempts, responses, results and daily plans.
- Grammar courses/modules/lessons/versions/concepts/exercises/mastery.
- Vocabulary, senses, saved words, verbs, phrasal verbs, flashcards, FSRS state and review logs.
- Reading passages, versions, questions, attempts, responses, notes, annotations and lookup cache.
- Writing tasks, drafts, submissions, assessments, errors and revisions.
- Listening activities, versions, questions, attempts and responses.
- Speaking tasks, versions, submissions, transcripts, assessments and reports.
- Audio assets and transcript segments.
- IELTS tests, versions, sections, tasks, questions, attempts, responses, results, strategies and readiness snapshots.
- Analytics events, rollups, snapshots, weak spots, insights, tutor threads/messages/actions and AI usage logs.
- Admin roles, audit logs, content items/versions/comments/source rights/media/translations/imports, AI prompts/model aliases/metrics and workflow requests.

## Storage Inventory

Observed:

- `src/lib/speaking/storage.ts` uses `SUPABASE_SERVICE_ROLE_KEY` server-side and throws if storage is not configured.
- Speaking upload/playback/delete APIs exist and are covered by focused tests.
- `prisma/phase7-rls.sql` contains private audio policy SQL.

Unknown:

- Live Supabase bucket configuration and RLS policies were not tested against production/staging infrastructure in Step 1.

## External Integration Inventory

Observed:

- Supabase Auth and Supabase Storage.
- PostgreSQL through Prisma and `@prisma/adapter-pg`.
- Gemini via `@google/generative-ai`.
- Optional Azure Speech or Windows SAPI for Phase 7 listening audio generation.
- Playwright is present for local browser tests.

Not observed:

- Clerk runtime dependency.
- Lovable Cloud runtime/deployment artifacts.
- Firecrawl dependency or active acquisition service.
- CI/CD configuration.
- Docker, Kubernetes or Terraform files.
- OpenAPI/Swagger contract.

## Environment Inventory

Observed in `.env.example`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `DATABASE_URL`
- `DIRECT_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `PHASE7_TTS_PROVIDER`
- `AZURE_SPEECH_KEY`
- `AZURE_SPEECH_REGION`
- `NEXT_PUBLIC_APP_URL`
- `NODE_ENV`

Note:

- `.env` and `.env.local` exist locally. Step 1 did not print their secret values.
