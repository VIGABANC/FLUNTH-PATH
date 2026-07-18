# Step 1 Current Repository Context

## Scope

This document records the brownfield truth audit for `C:\Users\LENOVO\Desktop\FluentPath`.

Step 1 is read-only for application code. The only changes made in this step are documentation artifacts under `docs/project-blueprint/`.

## Installed Skill Path

Observed:

- `adaptive-project-blueprint`: `C:\Users\LENOVO\Desktop\FluentPath\.agents\skills\adaptive-project-blueprint\SKILL.md`
- Relevant references read:
  - `.agents/skills/adaptive-project-blueprint/references/00-adaptive-decision-framework.md`
  - `.agents/skills/adaptive-project-blueprint/references/01-discovery-and-project-context.md`
  - `.agents/skills/adaptive-project-blueprint/references/21-brownfield-reverse-engineering.md`

## Repository State

Observed:

- Git branch: `master`.
- Worktree at Step 1 entry was dirty with modified tracked files and many untracked project files.
- The audit treats the current filesystem as source of truth and does not revert or normalize pre-existing changes.

## Detected Stack

Observed from `package.json`, `README.md`, route files and validation commands:

- Framework: Next.js `16.2.9` App Router.
- Runtime/UI: React `19.2.4`, TypeScript, Tailwind CSS v4, Radix primitives, Lucide icons, Recharts, Tiptap.
- Auth: Supabase Auth via `@supabase/ssr` and `@supabase/supabase-js`.
- Database: PostgreSQL via Prisma `7.8.0` and `@prisma/adapter-pg`.
- AI: Gemini via `@google/generative-ai`, with local/provider-unavailable fallbacks in selected features.
- Storage: Supabase Storage helper for private speaking/audio assets.
- Tests: Vitest and Playwright.

The adaptive detector output classified only React and Next.js automatically and did not detect the data store; manual repository inspection confirms Prisma/PostgreSQL.

## Depth Classification

Observed:

- `detect_project_context.py` executed successfully and wrote/printed `project-context.json` evidence.
- `classify_project_depth.py` executed successfully and wrote `blueprint-classification.json`.
- Computed depth from the script output: `Standard`.
- Score: 8/21.
- Required artifacts include PRD/cahier des charges, user journeys, domain model, container view, API contracts, logical data model, security architecture, infrastructure design, testing strategy, ADRs, roadmap and traceability.

Inferred:

- Existing `FLUENTPATH_BROWNFIELD_CONTEXT.json` previously classified the system as Advanced, based on broader domain complexity. The current script run used `Standard`. Step 2 should decide whether to honor the current script depth or explicitly override to Advanced because the app spans many learning domains, AI paths, private audio, admin workflows and sensitive learner data.

## Current Runtime Shape

Observed:

- The application is a single Next.js modular monolith.
- Public, auth, learner, admin and API surfaces live in `src/app`.
- Server-side checks use Supabase user identity through `getCurrentUser()` or Supabase server clients.
- Prisma is used by server components, server actions, route handlers and domain modules.
- There is no separate Express/FastAPI backend and no detected microservice deployment unit.

## Data Sensitivity

Observed:

- Authenticated learner accounts and session cookies.
- Profile preferences, goals, native language, CEFR self-assessment and IELTS target settings.
- Placement attempts, answers, CEFR estimates and daily plans.
- Grammar, reading, listening, writing, speaking and IELTS attempt records.
- Private writing submissions, speaking recordings, transcripts, feedback and Tutor conversations.
- Admin role assignments, audit records, source/rights metadata and AI ops records.

Inferred:

- Sensitivity level is at least high for authenticated learner and private educational data.
- No named legal/regulatory obligation was confirmed in repository evidence.

## Fresh Validation Snapshot

Observed on 2026-07-02:

| Command | Result | Evidence |
|---|---:|---|
| `python --version` | Pass | Python `3.14.3` |
| `python .agents/.../detect_project_context.py --repository ...` | Pass | Printed JSON context |
| `python .agents/.../classify_project_depth.py --context project-context.json --output blueprint-classification.json` | Pass | Wrote `blueprint-classification.json` |
| `npx prisma validate` | Pass | Schema valid |
| `npx prisma migrate status` | Pass | One migration found; database schema up to date |
| `npm run lint` | Pass with warnings | 0 errors, 22 warnings |
| `npx vitest run` | Pass | 18 files, 95 tests passed |
| `npm run build` | Pass | Next production build succeeded and generated 63 static pages plus dynamic routes |
| `npx playwright test` | Pass | 4 tests passed |
| `npx tsc --noEmit` | Fail | Test fixture readonly arrays incompatible with mutable prop type in `tests/components/PlacementTestClient.test.tsx` |

The standalone TypeScript failure is a current-state gap. It was not caused by Step 1 documentation changes.
