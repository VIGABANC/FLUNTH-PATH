# FluentPath Phase 11 Baseline Audit

Generated: 2026-07-03
Branch: `codex/phase-11-ielts-completion`
Contract: `C:\Users\LENOVO\Downloads\FLUENTPATH_PHASE_11_ONE_TIME_IELTS_PROJECT_COMPLETION.md`

## Repository Architecture Detected

- Next.js 16 App Router modular monolith with route handlers under `src/app/api`.
- React 19, TypeScript, Tailwind/Radix-flavoured component primitives and project design tokens.
- Supabase Auth with server-side `getCurrentUser()` checks in learner APIs.
- Prisma 7 with PostgreSQL/Supabase, configured through `prisma.config.ts`.
- Existing modules: grammar, vocabulary, reading, listening, writing, speaking, IELTS, analytics, AI Tutor and Phase 10 admin.
- Existing IELTS implementation is Phase 8 locked exam mode, implemented in `src/lib/ielts/*`, `src/app/api/ielts/*`, `src/components/ielts/*` and `/ielts`.

## Installed Skills and Plugins

- Skills used before edits: adaptive-project-blueprint, secure-project-engineer, design-system, design, brand, doc-snapshot-agent, playwright.
- Actual project skill paths are under `.agents/skills` for adaptive-project-blueprint and secure-project-engineer.
- User-scoped skills are under `C:\Users\LENOVO\.codex\skills` for design-system, design, brand, doc-snapshot-agent and playwright.
- Available browser automation: Playwright through the installed Playwright dependency and MCP discovery.
- Chrome/Computer Use were requested, but no direct Chrome or Computer Use tool became callable in this session.
- Firecrawl was required by the Phase 11 contract, but no Firecrawl Search/Map/Scrape/Crawl/Interact tool is installed or callable. Official discovery was performed through verified public source access instead, and this remains a tooling limitation.
- GitHub plugin was requested conditionally, but no GitHub tool is installed or callable. Work continues locally.

## Baseline Commands

| Command | Result | Evidence |
| --- | --- | --- |
| `npm ls --depth=0` | PASS with extraneous transitive package notices | Top-level package tree resolved; extraneous `@emnapi/*`, `@napi-rs/wasm-runtime`, `@tybys/wasm-util` reported in local `node_modules`. |
| `npx prisma validate` | PASS | Prisma schema valid. |
| `npx prisma migrate status` | PASS | Configured PostgreSQL schema is up to date with 1 migration. |
| `npm run typecheck` | PASS | `tsc --noEmit` completed. |
| `npm run lint` | PASS WITH WARNINGS | 0 errors, 19 pre-existing warnings. |
| `npm test` | PASS | 20 test files, 100 tests passed. |
| `npm run build` | PASS | Next.js production build completed; 63 app pages generated. |
| `npm run test:e2e` | PASS | 4 Playwright tests passed on current Chromium and Mobile Chrome projects. |
| `npm run audit:high` | PASS | No high/critical audit failures; 5 moderate advisories remain. |
| `npm run scan:dangerous-sinks` | PASS | Local dangerous-sink scan passed. |
| `npm run scan:secrets:patterns` | PASS | Redacted pattern scan passed. |
| `npm run scan:future` | PASS WITH SKIPS | Future probes skipped axe, semgrep, gitleaks and trufflehog because scanners are not installed. |

## Current IELTS Counts

Repository in-code Phase 8 content:

- Mock tests: 2 total, 1 Academic and 1 General Training.
- Sections: 8.
- Tasks: 10.
- Questions: 38.
- Question type constants: 15.
- Strategy lessons: 10.

Database counts from app Prisma client after explicitly loading dotenv:

- `ielts_tests`: 0.
- `ielts_test_versions`: 0.
- `ielts_sections`: 0.
- `ielts_tasks`: 0.
- `ielts_questions`: 0.
- `ielts_answer_rules`: 0.
- `ielts_attempts`: 0.
- `ielts_results`: 0.
- `ielts_readiness_snapshots`: 0.
- Legacy `ielts_mock_tests`: 2.
- Legacy `ielts_mock_attempts`: 2.
- `writing_tasks`: 4.
- `speaking_tasks`: 11.
- `learning_events`: 0.
- `weak_spots`: 0.

## Current Routes

Existing IELTS routes:

- `/ielts`
- `/ielts/exam/[slug]`
- `/api/ielts/content`
- `/api/ielts/dashboard`
- `/api/ielts/assist`
- `/api/ielts/attempts`
- `/api/ielts/attempts/[id]`
- `/api/ielts/attempts/[id]/submit`

Missing Phase 11 routes:

- `/ielts/academic`
- `/ielts/general-training`
- `/ielts/ukvi`
- `/ielts/life-skills`
- `/ielts/practice`
- `/ielts/question-types`
- `/ielts/section-tests`
- `/ielts/mock-tests`
- `/ielts/mock-tests/:testId`
- `/ielts/results/:attemptId`
- `/ielts/resources`
- `/progress/ielts`
- `/admin/ielts`
- `/admin/ielts/tests`
- `/admin/ielts/questions`
- `/admin/ielts/writing`
- `/admin/ielts/speaking`
- `/admin/ielts/resources`
- `/admin/ielts/import-report`

## Placeholders and Gaps

- Phase 8 content is held in TypeScript arrays, not in normalized Phase 11 IELTS metadata/content tables.
- Existing normalized IELTS tables exist in Prisma, but they are empty in the configured database.
- `IeltsType` only supports `ACADEMIC`, `GENERAL_TRAINING` and `NONE`; Phase 11 requires UKVI and Life Skills variants.
- Missing official metadata tables from the Phase 11 destination mapping: `official_resources`, `source_versions`, `rights_records`, `content_provenance`, `ielts_variants`, `ielts_delivery_modes`, `ielts_skill_formats`, `ielts_question_types`, `ielts_scoring_rules`, `ielts_public_resources`, `ielts_audio_assets`, `ielts_transcripts`, `ielts_visual_assets`.
- Current question renderer covers the broad Phase 8 enum but does not explicitly distinguish all Listening and Reading subtypes required by Phase 11.
- Current exam client supports locked mode, timer, autosave, flags, navigation and idempotent submission, but it always starts a fresh attempt for the slug and does not expose the Phase 11 route hierarchy.
- Current objective scoring is deterministic and strips answer keys from the start route, but answer rules are not imported into durable normalized rows.
- Writing and Speaking assessment systems exist, but IELTS Writing/Speaking prompts are not fully populated to the Phase 11 targets.
- Learner progress integration exists generally through analytics/weak spots, but current IELTS full-mock submissions do not create `LearningEvent`, `WeakSpot`, `DailyPlan` or `MistakeBankEntry` rows.
- Admin Phase 10 content workflows exist, but no IELTS-specific admin management pages/routes exist.
- Firecrawl acquisition cannot be executed because the tool is unavailable. No permanent scraper exists.

## Step 0 Gate

Gate result: PASS WITH RECORDED LIMITATIONS.

The repository is stable enough to continue: schema validation, migration status, typecheck, lint, unit tests, build, current E2E, audit-high and local scans pass. The main recorded limitations are unavailable Firecrawl/GitHub/Chrome/Computer Use callable tools, skipped optional future scanners, moderate dependency advisories, and substantial Phase 11 IELTS gaps.
