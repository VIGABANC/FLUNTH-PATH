# Phase 7 Completion Review - Listening Lab and Speaking Studio

## Completion

Phase 7 is implemented and verified against `PHASE_07_LISTENING_SPEAKING.md` for the current FluentPath architecture.

## Implemented

- Versioned A1-B2 listening content with original FluentPath scripts and private WAV seed assets.
- British and American voice metadata, multiple speakers where appropriate, transcripts and timestamped transcript segments.
- Accessible listening player with:
  - play and pause;
  - seek;
  - replay sentence;
  - 0.75x, 1x and 1.25x speeds;
  - keyboard controls;
  - generated captions;
  - loading and error states;
  - signed private audio URLs.
- Listening exercise rendering for multiple choice, missing words, speaker practice, true/false/not given, note/form/sentence completion and IELTS-style practice.
- Deterministic listening scoring with spelling variants, answer normalization, word-limit enforcement and missed-keyword evidence.
- Speaking Studio modes for read aloud, repeat after speaker, shadowing, describe image, daily question, role play, one-minute challenge, IELTS Parts 1-3 and full simulation.
- Microphone permission handling, recording, playback, re-recording and transcript-only fallback.
- Private recording upload flow with MIME, file-size, duration, retention and consent checks.
- Upload completion hardening:
  - requires the signed upload token;
  - verifies token hash;
  - rejects expired tokens;
  - checks the uploaded private object exists;
  - rejects cross-user object paths.
- Short-lived signed playback URLs for private recordings.
- Server-side STT path with fallback when `GEMINI_API_KEY` is unavailable.
- Transcript review and learner correction before assessment.
- Structured Zod speaking feedback with:
  - transcript;
  - audio-quality status;
  - criterion estimates;
  - confidence;
  - transcript/timestamp evidence validation;
  - filler-word observations;
  - repeated phrases;
  - grammar issues;
  - vocabulary suggestions;
  - priority actions;
  - related lessons;
  - unofficial-score notice.
- IELTS speaking criteria:
  - Fluency and Coherence;
  - Lexical Resource;
  - Grammatical Range and Accuracy;
  - Pronunciation.
- Pronunciation rule enforcement:
  - pronunciation is only assessed when the server confirms an uploaded audio asset exists;
  - transcript-only submissions show `Pronunciation not assessed.`;
  - valid accent identity is separated from intelligibility.
- Audio deletion and private-storage RLS SQL.
- Route-level regression test proving the browser cannot force transcript-only pronunciation assessment.

## Files Updated In This Pass

- `src/lib/speaking/storage.ts`
- `src/app/api/speaking/upload/route.ts`
- `src/app/api/speaking/submissions/[id]/assess/route.ts`
- `src/components/speaking/SpeakingStudioClient.tsx`
- `tests/phase7-routes.test.ts`

## Key Existing Phase 7 Files Verified

- `src/components/listening/AccessibleAudioPlayer.tsx`
- `src/components/listening/ListeningActivityViewer.tsx`
- `src/lib/listening/scoring.ts`
- `src/lib/speaking/speaking-schema.ts`
- `src/lib/speaking/speaking-evaluator.ts`
- `src/app/api/listening/attempt/route.ts`
- `src/app/api/listening/audio/[assetId]/route.ts`
- `src/app/api/speaking/submissions/[id]/playback/route.ts`
- `src/app/api/speaking/submissions/[id]/delete-audio/route.ts`
- `prisma/phase7-seed.ts`
- `prisma/phase7-rls.sql`
- `tests/phase7.test.ts`

## Verification

- `npx vitest run tests/phase7.test.ts tests/phase7-routes.test.ts` - passed, 13 tests.
- `npx tsc --noEmit` - passed.
- `npx vitest run` - passed, 14 files, 80 tests.
- `npx prisma generate` - passed.
- `npx prisma validate` - passed.
- `npx prisma migrate diff --from-empty --to-schema prisma\schema.prisma --script` - passed.
- `npm run lint` - passed with 22 existing warnings and 0 errors.
- `npm run build` - passed.
- `npx playwright test` - passed, 4 browser tests.

## Blocked Or Environment-Limited

- `npx prisma migrate status` timed out after 124 seconds without producing status output. This matches the previous phase checks. Prisma generate, validate and migration diff passed.

## Notes

- Real STT and audio-aware feedback require `GEMINI_API_KEY`.
- Real private object upload/playback requires Supabase storage service-role configuration.
- When those services are unavailable, the app preserves private-submission behavior and avoids fake pronunciation assessment.

## Main Next Start

Phase 8 - IELTS Preparation Centre.

First task: verify the existing IELTS Academic/General separation, section-test and full-mock schemas, then complete locked exam mode, autosave, deterministic Listening/Reading conversion tables, Writing/Speaking reuse, overall half-band rounding and blocked-assistance tests.
