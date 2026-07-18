# Phase 6 Completion Review - Writing Coach

## Completion

Phase 6 is implemented and verified for the current FluentPath architecture.

## Implemented

- Added a shared writing assessment pipeline in `src/lib/writing/writing-pipeline.ts`.
- Added deterministic word counting, prompt-copy discounting, paragraph detection, preflight flags, half-band rounding and Task 2 double weighting.
- Added task-aware criterion routing:
  - IELTS Task 1 uses `task_achievement`.
  - IELTS Task 2 uses `task_response`.
  - General-English writing is kept separate from IELTS band display.
- Reworked the evaluator in `src/lib/writing/writing-evaluator.ts`.
- Removed examiner/certification claims from the model prompt.
- Kept AI output behind Zod validation plus server-side post-validation.
- Recomputed task estimates server-side and capped 20-word-or-fewer IELTS responses at band 1.
- Filtered invalid evidence and error spans against the exact submitted text.
- Persisted validated assessment JSON, prompt version, rubric version, provider/model, latency and usage metadata.
- Added authenticated server draft saving in `src/app/api/writing/draft/route.ts`.
- Updated submission handling in `src/app/api/writing/submit/route.ts`.
- Added SHA-256 submission hashes and duplicate-submission recovery.
- Preserved immutable submission snapshots.
- Upserted server drafts before submission when no draft ID exists.
- Restricted task fetches to published writing tasks in `src/app/api/writing/tasks/[id]/route.ts`.
- Updated `WritingEditor` for server autosave, local recovery, save-on-blur, save-before-navigation and exam-mode spellcheck disabling.
- Updated `WritingTaskViewer` to restore server drafts, submit draft IDs and include idempotency keys.
- Updated `AssessmentResult` to show:
  - unofficial IELTS band estimates only for IELTS tasks;
  - no IELTS band for general-English tasks;
  - confidence;
  - task-compliance details;
  - underlength, copied-prompt and connected-text warnings.
- Hardened `InlineReviewer` to ignore annotations whose offsets no longer match the displayed text.
- Added Phase 6 tests in `tests/phase6.test.ts`.

## Verification

- `npx tsc --noEmit` - passed.
- `npx vitest run tests/phase6.test.ts` - passed, 5 tests.
- `npx vitest run` - passed, 13 files, 79 tests.
- `npx prisma generate` - passed.
- `npx prisma validate` - passed.
- `npx prisma migrate diff --from-empty --to-schema prisma\schema.prisma --script` - passed.
- `npm run lint` - passed with 22 existing warnings and 0 errors.
- `npm run build` - passed.
- `npx playwright test` - passed, 4 browser tests.

## Blocked Or Environment-Limited

- `npx prisma migrate status` timed out after 124 seconds without producing status output. This same check has timed out in earlier phase verification; schema validation, client generation and migration diff all passed.

## Notes

- The evaluator still depends on `GEMINI_API_KEY` for real AI assessment. Without it, submissions are preserved and a low-confidence provider-unavailable assessment is returned instead of a fake band.
- The implementation does not claim official IELTS scoring and does not describe the AI as an examiner.
- General-English writing feedback is intentionally not displayed as an IELTS band.

## Main Next Start

Phase 7 - Listening Lab and Speaking Studio.

First task: verify the listening audio/content schema and speaking submission pipeline, then complete accessible audio playback, deterministic listening scoring, private recording upload/playback, server-side speech-to-text and pronunciation-safe structured speaking feedback.
