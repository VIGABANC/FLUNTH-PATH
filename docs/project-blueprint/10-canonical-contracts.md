# Canonical Routes, APIs and Data Contracts

## Route Contract

Public routes may render without a learner session:

- `/`, `/features`, `/levels`, `/ielts`, `/about`, `/privacy`, `/terms`

Auth routes:

- `/login`, `/register`, `/forgot-password`, `/reset-password`, `/onboarding`, `/auth/callback`, `/auth/signout`

Learner routes require a valid Supabase session except where explicitly public:

- `/dashboard`, `/profile`, `/settings`, `/placement`, `/placement/result`, `/academy`, `/academy/[level]`, `/academy/lesson/[slug]`, `/vocabulary`, `/vocabulary/review`, `/vocabulary/verbs`, `/reading`, `/reading/[slug]`, `/writing`, `/writing/[id]`, `/listening`, `/listening/[slug]`, `/speaking`, `/speaking/[slug]`, `/ielts/exam/[slug]`, `/analytics`, `/ai-tutor`, `/mistakes`

Admin routes require server-side admin/editor/reviewer permission checks:

- `/admin/dashboard`, `/admin/vocabulary`, `/admin/verbs`

## API Contract Principles

- Every private API must derive `userId` from the server-side Supabase user.
- Browser-supplied `userId`, role, answer key, score, prompt, model alias or file path is untrusted.
- API validation uses Zod or equivalent structured schemas at trust boundaries.
- All error responses avoid secrets, stack traces and private content.
- All destructive or irreversible admin actions require explicit confirmation.

## Data Contract Principles

- `UserProfile.id` is the canonical application user ID mapped from Supabase user ID.
- Versioned content uses immutable version references in attempts/submissions/results.
- `IeltsMockAttempt.answers` is a versioned state snapshot; objective scoring remains server-owned.
- `LearningEvent.idempotencyKey` prevents duplicate event ingestion.
- `AdminAuditLog` and source-rights records are release-gate artifacts, not decorative logs.
- Private media object paths are not public identifiers; playback uses short-lived signed URLs.

## Integration Contracts

Supabase Auth:

- Required for session identity, email/password, OAuth and password reset.
- Server route handlers and actions must call a server-side auth helper.

PostgreSQL/Prisma:

- Required for durable learner, content, attempt, analytics and admin data.
- Migration status must be checked against the target environment before release.

Supabase Storage:

- Required for private recordings and audio assets.
- Service-role access remains server-side only.

Gemini/AI providers:

- Required only when AI-backed feedback is enabled.
- Missing provider must produce fail-closed or explicit fallback behavior.

Azure Speech/Windows SAPI:

- Optional for generating listening assets.
- Not required on the request path.
