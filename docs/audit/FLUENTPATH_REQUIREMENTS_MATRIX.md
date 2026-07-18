# FluentPath Requirements Matrix

Statuses: `IMPLEMENTED_AND_VERIFIED`, `IMPLEMENTED_NOT_VERIFIED`, `PARTIALLY_IMPLEMENTED`, `PLACEHOLDER_OR_STUB`, `MISSING`, `BROKEN`, `BLOCKED`, `NOT_APPLICABLE`.

| Phase | Requirement | Status | Evidence | Test/command | Missing work | Priority |
|---:|---|---|---|---|---|---|
| 1 | Buildable app foundation | IMPLEMENTED_AND_VERIFIED | `package.json`; `src/app`; Next build route list | `npm run build` pass | Resolve warning and runtime gaps | High |
| 1 | TypeScript health | IMPLEMENTED_AND_VERIFIED | `tsconfig.json`, source tree | `npx tsc --noEmit` pass | None for current tree | Medium |
| 1 | Lint gate | BROKEN | `package.json` script `next lint` | `npm run lint` fails | Replace with Next 16 compatible ESLint command | High |
| 1 | Database connection/schema | IMPLEMENTED_AND_VERIFIED | `src/lib/prisma.ts`; `prisma/schema.prisma` | `npx prisma validate` pass | Runtime DB connection not fully verified | High |
| 1 | Database migrations | BLOCKED | No `prisma/migrations` directory | `npx prisma migrate status` timeout | Add migration strategy/files | Critical |
| 1 | Auth provider | PARTIALLY_IMPLEMENTED | `@supabase/ssr`; `src/lib/auth.ts` | Code inspection | No Clerk; Supabase equivalent partially used | High |
| 1 | Clerk email/password auth | NOT_APPLICABLE | No Clerk dependency; Supabase auth present | `rg clerk` no package evidence | If Clerk is truly required, migrate or clarify provider | Medium |
| 1 | Google auth | IMPLEMENTED_NOT_VERIFIED | Supabase auth stack; auth pages | Not directly tested | Verify provider configuration and flow | Medium |
| 1 | Sign-in/sign-up/sign-out | IMPLEMENTED_NOT_VERIFIED | `/login`, `/register`, `/auth/signout` | Build pass | Browser auth tests missing | High |
| 1 | Password recovery | MISSING | No `/forgot-password` route found | Route scan | Implement recovery flow | Medium |
| 1 | Authenticated app shell | IMPLEMENTED_NOT_VERIFIED | `(dashboard)/layout.tsx` | Build pass | Runtime UI/auth verification | High |
| 1 | Dashboard | IMPLEMENTED_NOT_VERIFIED | `src/app/(dashboard)/dashboard/page.tsx` | Build pass | Verify real profile data | Medium |
| 1 | Settings/profile routes | MISSING | No `/settings` or `/profile` page found | Route scan | Implement settings/profile | Medium |
| 1 | Admin shell | IMPLEMENTED_NOT_VERIFIED | `src/app/(admin)/layout.tsx` | Build pass | Complete durable authorization/audit | High |
| 1 | Public marketing routes | PARTIALLY_IMPLEMENTED | `/` exists; `/features`, `/levels`, `/about` missing | Route scan | Add route map from checklist | Medium |
| 1 | Legal pages | MISSING | `/privacy`, `/terms` not found | Route scan | Implement legal pages | High |
| 1 | OpenAPI spec | MISSING | No OpenAPI/Swagger files found | `rg openapi/swagger` | Add API contract if required | Medium |
| 1 | Generated API client | MISSING | No generated client found | File scan | Add generation process or document not applicable | Medium |
| 1 | Server-side authorization | PARTIALLY_IMPLEMENTED | many APIs use `getCurrentUser`; admin uses `requireAdminPermission` | Code inspection | Fix Writing/IELTS gaps | Critical |
| 1 | Durable audit logs | PARTIALLY_IMPLEMENTED | `AdminAuditLog` schema; in-memory Phase 10 audit | Code inspection | Persist all privileged events | High |
| 1 | Environment validation | PARTIALLY_IMPLEMENTED | `.env.example`; runtime non-null env access | Code inspection | Add startup validation | Medium |
| 1 | Documentation | PLACEHOLDER_OR_STUB | `README.md` is create-next-app boilerplate | File inspection | Write architecture/runbook docs | Medium |
| 2 | Onboarding wizard | IMPLEMENTED_NOT_VERIFIED | `src/app/(auth)/onboarding/page.tsx` | Build pass | E2E and persistence validation | High |
| 2 | Goal selection | IMPLEMENTED_NOT_VERIFIED | onboarding actions fields | Code inspection | Strong validation and tests | Medium |
| 2 | Translation/explanation preference | IMPLEMENTED_NOT_VERIFIED | `src/app/(auth)/onboarding/actions.ts` | Code inspection | Avoid broad `as any` casts | Medium |
| 2 | Daily target | IMPLEMENTED_NOT_VERIFIED | onboarding actions/profile fields | Code inspection | Runtime test | Medium |
| 2 | Accent and IELTS preferences | IMPLEMENTED_NOT_VERIFIED | onboarding actions fields | Code inspection | Runtime test | Medium |
| 2 | Self-assessment | PARTIALLY_IMPLEMENTED | onboarding/placement pages | Code inspection | Confirm persisted skill estimates | Medium |
| 2 | Placement versioning | PARTIALLY_IMPLEMENTED | `PlacementQuestion`, attempt/response models | Schema inspection | Versioned test content workflow | High |
| 2 | Grammar/vocab/reading placement | PARTIALLY_IMPLEMENTED | placement route/test client | Code inspection | Replace mock fallback and verify scoring | High |
| 2 | Server-side answer keys | IMPLEMENTED_NOT_VERIFIED | Prisma placement/response models | Code inspection | Verify answer keys never exposed | High |
| 2 | Deterministic placement scoring | IMPLEMENTED_NOT_VERIFIED | placement actions exist | Not tested | Add tests | High |
| 2 | Save and resume | BLOCKED | Models exist; flow not verified | No test | Implement/verify resume | High |
| 2 | `not_assessed` handling | IMPLEMENTED_NOT_VERIFIED | schema supports skill profiles | Not tested | Add result tests | Medium |
| 2 | Personalised dashboard | PARTIALLY_IMPLEMENTED | dashboard page and daily plan library | Build pass | Ensure real learner data and no hard-coded stats | High |
| 2 | Deterministic daily plan | IMPLEMENTED_NOT_VERIFIED | `src/lib/daily-plan-generator.ts` | Code inspection | Tests and audit trail | Medium |
| 3 | Curriculum schema | IMPLEMENTED_NOT_VERIFIED | `GrammarCourse`, `GrammarModule`, `GrammarLesson` models | Prisma validate | Content completeness verification | Medium |
| 3 | Lesson renderer | IMPLEMENTED_NOT_VERIFIED | `lesson-viewer.tsx`; exercise renderer | Build pass | Accessibility/runtime tests | Medium |
| 3 | Deterministic exercises | PARTIALLY_IMPLEMENTED | `src/components/grammar/exercise-renderer.tsx` | Code inspection | Server-side scoring coverage | High |
| 3 | AI open-answer feedback | PLACEHOLDER_OR_STUB | `src/app/api/academy/grade-production/route.ts:55-57` | Code inspection | Real validated server AI | High |
| 3 | Mastery/delayed review | PARTIALLY_IMPLEMENTED | `MasteryRecord`, `LessonCompletion`, `ExerciseAttempt` | Schema inspection | Verified update rules | High |
| 3 | Tutor integration | PLACEHOLDER_OR_STUB | `src/app/api/academy/tutor/route.ts:25-26` | Code inspection | Replace mock | Medium |
| 3 | Full grammar content | PARTIALLY_IMPLEMENTED | `prisma/seed.ts:858-1034` logs lesson stubs | Seed inspection | Replace stubs with reviewed lessons | High |
| 4 | Vocabulary senses | IMPLEMENTED_NOT_VERIFIED | `VocabularyWord`, `VocabularySense` models | Prisma validate | Content review completeness | Medium |
| 4 | Verb forms | IMPLEMENTED_NOT_VERIFIED | `Verb`, `PhrasalVerb` models | Prisma validate | Core 100/700 coverage verification | Medium |
| 4 | Search/browse | IMPLEMENTED_NOT_VERIFIED | `/vocabulary`, `/vocabulary/verbs` pages | Build pass | Performance/accessibility tests | Medium |
| 4 | Flashcard decks | IMPLEMENTED_NOT_VERIFIED | `FlashcardDeck`, `Flashcard` models | Prisma validate | Cross-user tests | High |
| 4 | FSRS scheduling | PARTIALLY_IMPLEMENTED | FSRS models and review client | `npm run test:phase4` pass | Default test wiring, timezone/idempotency tests | High |
| 4 | Review logs | IMPLEMENTED_NOT_VERIFIED | `FlashcardReview`, unique idempotency key | Schema inspection | Immutable review tests | Medium |
| 4 | Automatic cards | PARTIALLY_IMPLEMENTED | reading save-card and automatic-card components | Code inspection | End-to-end source hooks | Medium |
| 5 | Passage data/schema | IMPLEMENTED_NOT_VERIFIED | `ReadingPassage`, `ReadingQuestion` models | Prisma validate | Content rights audit | Medium |
| 5 | Reading page | IMPLEMENTED_NOT_VERIFIED | `/reading`, `/reading/[slug]` | Build pass | Browser flow verification | Medium |
| 5 | Word popup/contextual lookup | IMPLEMENTED_NOT_VERIFIED | `src/app/api/reading/lookup/route.ts` | Code inspection | AI fallback tests | Medium |
| 5 | Selection actions | IMPLEMENTED_NOT_VERIFIED | `SelectionPopup`, `/api/reading/action` | Code inspection | Runtime test | Medium |
| 5 | Comprehension scoring | PARTIALLY_IMPLEMENTED | `src/app/api/reading/attempt/route.ts` | Code inspection | Broader question-type scoring | High |
| 5 | Ownership checks | IMPLEMENTED_NOT_VERIFIED | reading attempts query by `user.id` | Code inspection | Direct endpoint tests | High |
| 5 | E2E auth guard | BROKEN | `e2e/home.spec.ts:19` expects `/auth` | `npx playwright test` fails | Update assertion to `/login` and install browsers | Medium |
| 6 | Task schema | IMPLEMENTED_NOT_VERIFIED | `WritingTask` model | Prisma validate | Task content completeness | Medium |
| 6 | Rich editor | IMPLEMENTED_NOT_VERIFIED | `WritingEditor.tsx` | Build pass | Runtime/editor tests | Medium |
| 6 | Autosave | PARTIALLY_IMPLEMENTED | `WritingEditor.tsx:27-80` localStorage | Code inspection | Server-side durable autosave | High |
| 6 | Immutable submissions | PARTIALLY_IMPLEMENTED | `WritingSubmission` model | Code inspection | Auth/ownership and immutability tests | Critical |
| 6 | Authenticated writing submission | BROKEN | `src/app/api/writing/submit/route.ts:8-11` | Code inspection | Use signed-in user | Critical |
| 6 | Structured assessment | PARTIALLY_IMPLEMENTED | `writing-evaluator.ts`, `WritingAssessment` | Code inspection | Real AI/fail-closed production handling | High |
| 6 | IELTS criteria | IMPLEMENTED_NOT_VERIFIED | evaluator schemas and task fields | Code inspection | Criterion trend integration | Medium |
| 6 | Validated error offsets | PARTIALLY_IMPLEMENTED | `writing-schema.ts` | Code inspection | Tests against invalid spans | Medium |
| 7 | Audio assets | IMPLEMENTED_NOT_VERIFIED | `AudioAsset`, scripts, seed assets | Prisma validate | Verify uploaded private objects | High |
| 7 | Accessible player | IMPLEMENTED_AND_VERIFIED | `AccessibleAudioPlayer.tsx` | `Phase7Flows.test.tsx` pass | Full browser QA | Medium |
| 7 | Listening exercises | IMPLEMENTED_AND_VERIFIED | `listening/scoring.ts`; tests | `tests/phase7.test.ts` pass | More question-type integration | Medium |
| 7 | Recording flow | IMPLEMENTED_AND_VERIFIED | `SpeakingStudioClient.tsx` | `Phase7Flows.test.tsx` pass | Real browser microphone QA | Medium |
| 7 | Private storage/signed URLs | PARTIALLY_IMPLEMENTED | `speaking/storage.ts`; playback/upload routes | Component tests pass | Deployed RLS/storage test | Critical |
| 7 | Server-side transcription | PARTIALLY_IMPLEMENTED | `speaking-evaluator.ts` Gemini path/fallback | Code inspection | Verify real STT with audio | High |
| 7 | Structured speaking feedback | IMPLEMENTED_AND_VERIFIED | `speaking-schema.ts`; tests | `tests/phase7.test.ts` pass | Real AI provider validation | Medium |
| 8 | IELTS dashboard | PARTIALLY_IMPLEMENTED | `IeltsCentreClient.tsx`; dashboard API | Build pass | Durable score history | High |
| 8 | Academic/General separation | IMPLEMENTED_AND_VERIFIED | `phase8-content.ts`; tests | `tests/phase8.test.ts` pass | More content coverage | Medium |
| 8 | Timed exam mode | PARTIALLY_IMPLEMENTED | `IeltsExamClient.tsx` | Build pass | Secure persisted attempt state | Critical |
| 8 | Autosave | BROKEN | in-memory attempt PATCH lacks auth | Code inspection | Persist and owner-check autosave | Critical |
| 8 | Mock tests/conversion tables | IMPLEMENTED_AND_VERIFIED | `phase8-content.ts`; `scoring.ts` | `tests/phase8.test.ts` pass | Seed/runtime consistency verification | Medium |
| 8 | Overall band rounding | IMPLEMENTED_AND_VERIFIED | `scoring.ts` | `tests/phase8.test.ts` pass | None for pure function | Low |
| 8 | Assistance restrictions | PARTIALLY_IMPLEMENTED | `/api/ielts/assist`; UI warning | Code inspection | Enforce only within app; cannot control extensions | Medium |
| 8 | Attempt ownership | BROKEN | `[id]` and submit routes lack auth | Code inspection | Require auth and `{ id, userId }` | Critical |
| 9 | Learning event schema | IMPLEMENTED_AND_VERIFIED | `analytics/types.ts`; tests | `tests/phase9.test.ts` pass | Persist events | High |
| 9 | Durable event pipeline | PLACEHOLDER_OR_STUB | `analytics/events.ts:7`, `64` | Code inspection | Replace memory/demo with DB writes | Critical |
| 9 | Accessible charts | IMPLEMENTED_NOT_VERIFIED | `AccessibleChartCard.tsx` | Build pass | Accessibility runtime tests | Medium |
| 9 | Weak-spot engine | IMPLEMENTED_AND_VERIFIED | `weak-spots.ts`; tests | `tests/phase9.test.ts` pass | Use real events only | High |
| 9 | Standalone Tutor | PARTIALLY_IMPLEMENTED | `StandaloneTutorClient.tsx`; tutor API | Focused tests pass | Durable history/cost logs | High |
| 9 | Controlled context/prompt injection | IMPLEMENTED_AND_VERIFIED | `analytics/tutor.ts`; tests | `tests/phase9.test.ts` pass | Broader runtime tests | Medium |
| 10 | Role model | IMPLEMENTED_AND_VERIFIED | `phase10-policy.ts`; tests | `tests/phase10.test.ts` pass | Persist full role lifecycle | High |
| 10 | Server permission checks | IMPLEMENTED_AND_VERIFIED | `requireAdminPermission`; routes | Tests pass | Direct tests for every admin route | High |
| 10 | Content CRUD/workflow | PLACEHOLDER_OR_STUB | `phase10-content.ts:45` memory Map | Code inspection | Persist to admin content tables | Critical |
| 10 | Immutable versions | PARTIALLY_IMPLEMENTED | runtime workflow rules; schema exists | Code inspection | DB-backed version lineage | High |
| 10 | Prompt versions/model aliases | PLACEHOLDER_OR_STUB | `phase10-ai-ops.ts:60-62` memory Maps | Tests cover validation | Persist prompt/model/metrics | Critical |
| 10 | AI usage/cost logs | PLACEHOLDER_OR_STUB | memory metrics and tutor cost log | Code inspection | Durable logs and budget alerts | High |
| 10 | User/role management | PLACEHOLDER_OR_STUB | `phase10-users.ts:23` memory Map | Tests cover policies | Integrate real users | Critical |
| 10 | Audit logs | PLACEHOLDER_OR_STUB | `phase10-audit.ts:17` memory array | Tests cover mutation rejection | Persist append-only audit | Critical |
| 10 | Secret/private data hidden | PARTIALLY_IMPLEMENTED | redaction helpers and UI notice | Code inspection | Verify against real data paths | High |

