# FluentPath — Full Project Blueprint

**Method:** adaptive-project-blueprint (brownfield mode) + ui-ux-pro-max +
ultra-performance-engineer
**Prepared from:** `README.md`, `FLUENTPATH_10_PHASE_RESEARCH_AND_CLAUDE_PROMPTS.zip`
(10 phase docs + master checklist + prompt collection), `PHASE_11...md`, and
this conversation's earlier scoring/design/performance work.
**Status:** Brownfield reconstruction. Nothing below claims code was read line
-by-line beyond what these documents state; anything not confirmed by a
document is marked `ASM-###` (assumption) or `Open Decision`.

---

## 0. Evidence labels used throughout

Per adaptive-project-blueprint's brownfield rule: a proposed architecture is
never presented as the current one. Every claim below is tagged:

- **[CONFIRMED]** — stated directly in README.md or the phase pack.
- **[PLANNED]** — described in the phase pack as target/future work, not
  confirmed as built.
- **[CONFLICT]** — the phase pack and README disagree.
- **[ASM-###]** — assumption, not stated anywhere in the provided docs.
- **[OPEN]** — open decision, needs a human answer.

---

## 1. Project Context

### 1.1 Vision [CONFIRMED]
FluentPath is a Next.js English-learning platform for CEFR A1–B2 practice and
IELTS preparation. It is explicitly **independent** — all IELTS/CEFR results
are unofficial practice estimates, never official certifications or scores.

### 1.2 Users [CONFIRMED — from phase pack, roles section]
- **Learner** — registers, completes onboarding/placement, studies, submits
  writing/speaking, views only their own data, can export/delete it.
- **Content editor** — creates/edits lessons, questions, vocabulary, verbs,
  readings; cannot manage roles or secrets.
- **Administrator** — manages users/roles, publishes content, configures AI
  settings, views usage/cost/audit logs; never reads private learner content
  without explicit, logged authorization.
- **Optional reviewer** — approves lesson content and IELTS rubrics.

### 1.3 Scope — confirmed MVP vs. later versions [CONFIRMED — master checklist §2]

| Tier | Includes |
|---|---|
| **MVP** | Auth, profile/preferences, goal selection, lightweight placement test, dashboard, ordered grammar curriculum + deterministic tests, vocabulary browser, Core 100 Verb Atlas, reading passage + word popup, AR/FR translation preference, flashcards (FSRS), AI writing assessment, progress tracking, basic content admin, security/audit logging |
| **v1.1** | Listening Lab, speech-to-text speaking practice, IELTS prep centre, full placement test with skill profile, adaptive daily plan, Mistake Bank, weekly AI Coach report, expanded vocab/verb datasets |
| **v2** | Audio-aware pronunciation feedback, full IELTS mock-test engine, teacher/content-review workflow, org/classroom accounts, billing, PWA/offline, secondary AI provider fallback, community challenges |

### 1.4 Explicit non-goals [CONFIRMED]
No official CEFR certification. No official IELTS result. No unrestricted AI
answer generation during graded tests. No live teacher marketplace. No social
feed. No claim of perfect pronunciation scoring. No auto-publishing unreviewed
AI-generated course content.

### 1.5 Data sensitivity [ASM-001]
Not explicitly classified in any document. Given the domain (learner writing
submissions, speech recordings, possibly minors per the "age-appropriate flow"
onboarding item), this should be treated as **sensitive personal data** at
minimum. **[OPEN]** — confirm whether any users are minors; this changes
consent/COPPA-adjacent requirements materially and is not addressed in any
supplied document.

---

## 2. CONFLICT — Stack Discrepancy (must be resolved before Phase 1 below proceeds)

This is the single most important brownfield finding. Two authoritative-looking
sources in your own materials specify **different stacks**, and neither
document acknowledges the other:

| Layer | README.md [CONFIRMED — current repo] | Phase pack / master checklist [PLANNED — "final merge decision"] |
|---|---|---|
| Framework | Next.js 16 App Router | TanStack Start (file-based routes) |
| Backend/DB | Supabase Auth + PostgreSQL via Prisma 7 | Lovable Cloud (Postgres, auth, storage, server functions) |
| AI provider | Gemini, with fallback notices in unfinished paths | Lovable AI Gateway (+ optional OpenRouter later) |
| Route protection | `src/proxy.ts` | Not specified in TanStack terms |

The README explicitly notes: *"the original phase documents mention Lovable
Cloud and Clerk in places. This repository uses Supabase Auth and
Prisma/PostgreSQL instead; the capability target is preserved through the
current architecture."* — so the README has already made a real decision to
diverge from the phase pack's stated stack.

**Resolution used for the rest of this blueprint:** the README's stack
(Next.js 16 + Supabase + Prisma + Gemini) is treated as **ground truth for
implementation**, and the phase pack's feature/data/content requirements are
treated as **ground truth for scope** — translated onto the README's actual
stack, not TanStack/Lovable. Anywhere the phase pack names a Lovable/TanStack-
specific mechanism (e.g. "Lovable Cloud server-side functions"), read it as
"Next.js Route Handlers / Server Actions" unless you tell me otherwise.

**[OPEN] Decision needed from you:** confirm this resolution is correct, or
tell me the phase pack's stack is actually the target and the README is stale.

---

## 3. Depth Classification (adaptive-project-blueprint Phase 4 logic, applied manually)

Scored against the framework's factors, using only evidence in hand:

| Factor | Evidence | Score driver |
|---|---|---|
| Business importance | Full product with monetization tier planned (v2 billing) | Medium-High |
| Complexity | 10 learning domains, AI grading, FSRS scheduling, IELTS exam engine, RLS/security model | High |
| Regulatory signal | Possible minors (age-confirmation flow), personal writing/speech data, no confirmed jurisdiction | Medium — flagged, not confirmed regulated |
| Scale | Not stated anywhere — no user/traffic numbers given | Unknown → do not assume |
| Team size | Not stated | Unknown → do not assume |
| Existing system | Yes — partially built (Phase 1–2 shipped per README), large spec exists | Brownfield, high documentation debt |

**Classification: Standard→Advanced boundary.** The domain complexity (AI
grading pipelines, exam-integrity rules, spaced repetition, multi-role CMS,
RLS) pushes this past "Standard," but the absence of confirmed scale/team/
regulatory data means Enterprise-depth artifacts (formal SLA/RTO-RPO,
compliance audit trails beyond what's already specified) should be marked
`Open Decision`, not fabricated.

---

## 4. Current Implementation State [CONFIRMED — README "Phase 1 Foundation" + "Follow-up Work"]

**Shipped:**
- Public pages: `/`, `/features`, `/levels`, `/ielts`, `/about`, `/privacy`, `/terms`
- Auth pages: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/auth/signout`
- Protected shell: `/dashboard`, `/profile`, `/settings`
- Admin shell with server-side role checks
- Prisma-persisted profiles, preferences, roles
- Theme toggle, responsive shell, mobile bottom nav
- Supabase email/password + Google OAuth + reset + sign-out + callback provisioning
- **Phase 2 (Placement/Onboarding):** original versioned diagnostic content
  (`src/lib/placement/content.ts`), Prisma-persisted tests/versions/attempts/
  responses/results, save/resume, deterministic scoring with skill estimates,
  confidence, evidence count, weak concepts, `not_assessed` states; onboarding
  captures goals, translation/explanation preference, IELTS type/target/date,
  daily target, self-assessment
- Verified 2026-07-02: `prisma validate` passed, migrate status up to date,
  vitest suites for phase2/PlacementTestClient/phase8/phase8-routes passed

**Not yet confirmed built** (present in phase pack as scope, absent from
README's "implemented" list): Grammar Academy engine, Vocabulary/Verb Atlas,
Reading Lab, Writing Coach, Listening/Speaking, IELTS Centre content (beyond
whatever phase8 tests cover), Analytics/Tutor, Admin content tools, flashcards/
FSRS. **[OPEN]** — a repo-level `detect_project_context.py`-style scan
(actual file tree) would confirm this precisely; this blueprint cannot claim
more than the README states.

---

## 5. Requirements (representative sample, IDs per adaptive-project-blueprint convention)

Full requirement set would run to hundreds of items given the phase pack's
scope (2066-line checklist). Below is a representative, correctly-tagged
sample per domain — extend using the same ID scheme when implementing each
phase.

| ID | Statement | Source | Priority | Acceptance criteria |
|---|---|---|---|---|
| FR-001 | System shall score MCQ/fixed-answer grammar questions deterministically without AI | Master checklist §7 | Must | Given a stored answer key, when a learner submits, then score is computed by pure function with no AI call in the path |
| FR-002 | System shall use AI only for open-ended production tasks (writing, speaking, contextual analysis) | Master checklist §0, §27 | Must | AI-assessed criterion scores feed a deterministic band-math function; AI never outputs the final band itself |
| FR-003 | System shall implement FSRS spaced repetition for flashcards, not a naive random scheduler | Master checklist §0 | Must | Given a review history, when due-date is computed, then result matches FSRS reference implementation within tolerance |
| FR-004 | System shall keep XP/gamification separate from CEFR/IELTS level calculation | Master checklist §0 | Must | No code path derives a CEFR or IELTS estimate from an XP total |
| FR-005 | System shall support Arabic and French translation preference with RTL rendering for Arabic | Master checklist §4, §12 | Must | Arabic UI renders RTL; word/verb pages show AR/FR translation per learner preference |
| NFR-001 | All AI-derived scores displayed to learners shall be labeled as unofficial practice estimates | Master checklist §37, Phase 11 §19 | Must | UI copy audit finds no unlabeled band/CEFR score |
| SEC-001 | Protected routes and API/route handlers shall perform server-side Supabase user checks; client auth state is UI convenience only | README "Security Boundaries" | Must | Direct API calls without valid session return 401/403 |
| SEC-002 | Private learner records shall be queried only by authenticated `user.id` | README "Security Boundaries" | Must | RLS/query-layer test: learner A cannot fetch learner B's rows |
| SEC-003 | Locked IELTS exam mode shall block tutor, translation, dictionary, grammar correction, and answer-feedback assistance | README "Security Boundaries" | Must | During a graded attempt, tutor/translation endpoints return blocked state |
| SEC-004 | No service-role, database, or AI secret shall be exposed to the browser | README "Required Environment" | Must | Bundle scan finds no `SUPABASE_SERVICE_ROLE_KEY`/`GEMINI_API_KEY` in client JS |
| DR-001 | Every AI assessment record shall store the prompt version and model/provider used | Master checklist §26–27 | Must | `writing_assessments`/`speaking_assessments` rows have non-null prompt_version, model |
| CON-001 | Content (Cambridge/British Council/ETS/IELTS official materials) is reference-only; only original FluentPath content may be published | Phase 11 §2, README | Must | Content-review workflow blocks publishing of unreviewed/unlicensed external text |
| ASM-002 | Assumed: current DB uses Prisma migrations as system of record (not Supabase Studio-managed schema drift) | Inference from README `npx prisma validate`/`migrate status` commands | — | Confirm with team |
| OPEN-001 | Undecided: exact IELTS raw→band conversion table values (real IELTS tables vary per administration, not publicly fixed) | Earlier conversation research | — | Requires configurable table per FR below, not a hardcoded guess |

---

## 6. Domain Model (glossary-level, per adaptive-project-blueprint Phase 6 guidance for non-trivial but not over-engineered domains)

Full entity list is large (60+ tables in Master Checklist §25). Grouped by
bounded area rather than forcing DDD aggregates onto what is largely a content
+ progress CRUD domain with one genuinely complex subdomain (AI scoring +
exam integrity):

- **Identity & Preferences:** profiles, user_preferences, user_roles,
  learning_goals, notification_preferences, consents
- **Placement & Skill Profile:** placement_tests/questions/attempts,
  skill_estimates, user_skill_profiles — **[CONFIRMED built per README]**
- **Curriculum:** courses, levels, modules, lessons, lesson_sections,
  learning_objectives, prerequisites, content_versions, content_reviews
- **Exercises & Progress:** exercises, questions, answer_options,
  acceptable_answers, exercise/lesson_attempts, mastery_records,
  study_sessions, daily_plans
- **Vocabulary & Verbs:** vocabulary_entries/senses, translations,
  pronunciations, examples, collocations, word_families, verb_entries/forms/
  patterns, phrasal_verbs, user_saved_words, phrasebook_entries
- **Reading & Listening:** reading_passages, passage_annotations,
  reading_attempts, listening_activities, audio_assets, transcripts,
  listening_attempts
- **Flashcards:** flashcard_decks/cards/review_states/reviews
- **Writing & Speaking:** writing_tasks/submissions/assessments/errors,
  speaking_tasks/submissions/assessments, speech_transcripts
- **IELTS:** ielts_tests/sections/questions/versions/attempts/results (Phase
  11 expands this with variant metadata: Academic, GT, UKVI, Life Skills A1–B1)
- **Motivation:** xp_events, streaks, achievements, user_achievements
- **AI & Operations:** ai_prompt_templates/versions, ai_feature_settings,
  ai_requests, ai_usage_logs, ai_evaluation_results, ai_feedback_reports,
  audit_logs, feature_flags

**Data integrity rules [CONFIRMED — checklist §26]:** UUID PKs, created/
updated timestamps, unique lesson order per module, unique vocab lemma/sense
keys, unique user/lesson mastery rows, unique user/card review state, FKs
enforced, soft delete only where recovery genuinely needed, immutable attempt
snapshots, content version stamped on every graded attempt, prompt version
stamped on every AI assessment, transactions around scoring/progress/XP
updates, client cannot supply role/XP/ownership fields, indexes for due-cards/
lesson-order/user-activity/search.

---

## 7. Architecture

### 7.1 Current containers [CONFIRMED, reconciled per §2 resolution]

```mermaid
C4Context
  title FluentPath — System Context (current, Next.js/Supabase stack)

  Person(learner, "Learner", "A1-B2 practice, IELTS prep")
  Person(editor, "Content editor", "Authors lessons/content")
  Person(admin, "Administrator", "Manages users, roles, AI settings")

  System(fluentpath, "FluentPath", "Next.js 16 App Router platform")
  System_Ext(supabase, "Supabase", "Auth (email/password, Google OAuth)")
  System_Ext(postgres, "PostgreSQL", "via Prisma 7 + @prisma/adapter-pg")
  System_Ext(gemini, "Gemini API", "AI writing/speaking assessment, tutor")
  System_Ext(azure_tts, "Azure Speech (optional)", "Phase 7 TTS provider")

  Rel(learner, fluentpath, "Studies, submits writing/speech, views progress")
  Rel(editor, fluentpath, "Authors/reviews content")
  Rel(admin, fluentpath, "Manages roles, content, AI settings, audit logs")
  Rel(fluentpath, supabase, "Authenticates users")
  Rel(fluentpath, postgres, "Reads/writes via Prisma")
  Rel(fluentpath, gemini, "Server-side AI assessment calls")
  Rel(fluentpath, azure_tts, "Optional audio generation")
```

### 7.2 Container view — key server-side boundary [CONFIRMED principle, PLANNED full extent]

```mermaid
C4Container
  title FluentPath — Containers

  Container(web, "Next.js App", "React 19, App Router", "Public pages, learner shell, admin shell")
  Container(proxy, "src/proxy.ts", "Middleware", "Session-aware route protection")
  Container(api, "Route Handlers / Server Actions", "TypeScript", "All Supabase/Prisma/Gemini calls — never called from browser directly")
  ContainerDb(db, "PostgreSQL", "via Prisma 7", "All learner, content, AI-operations data")
  Container(auth, "Supabase Auth", "Managed", "Session issuance, OAuth")
  Container(ai, "AI Provider Layer", "Server-only", "Gemini today; provider-abstraction interface recommended (see ADR-001) so a second provider can be added without UI changes")

  Rel(web, proxy, "Every request passes through")
  Rel(proxy, api, "Authorized requests reach handlers")
  Rel(api, db, "Prisma queries, scoped to authenticated user.id")
  Rel(api, auth, "Verifies session server-side")
  Rel(api, ai, "Structured, schema-validated calls only")
```

### 7.3 Architecture pattern decision
Per adaptive-project-blueprint Phase 7 guidance (compare ≤3 candidates,
default to simplest that satisfies requirements): a **modular monolith**
(current Next.js App Router structure, feature-organized under `src/`)
satisfies this project's requirements better than microservices — team size
is unconfirmed but nothing in the evidence suggests independent scaling needs
per domain yet. This is recorded formally as ADR-001 below.

---

## 8. Architecture Decision Records

### ADR-001: Modular monolith over microservices
- **Status:** Proposed
- **Context:** 10+ learning domains, AI grading, exam engine, CMS — could be
  split into services, but no evidence of independent scaling needs, no
  confirmed team size, and the codebase is already a single Next.js app.
- **Decision:** Keep a modular monolith; organize by domain folder
  (`src/lib/grammar`, `src/lib/vocabulary`, `src/lib/ielts`, etc.) with a
  strict "server code never imported into client bundles" boundary.
- **Consequences:** Simpler deploys, one Prisma schema, easier transactions
  across domains (e.g., XP + mastery updates). Revisit if a specific domain
  (e.g., AI grading) needs independent scaling — not currently evidenced.

### ADR-002: AI provider abstraction interface
- **Status:** Proposed
- **Context:** Phase pack specifies a Lovable AI Gateway + optional
  OpenRouter fallback; README's actual stack uses Gemini directly.
- **Decision:** Define an `AIProvider` interface server-side regardless of
  which concrete provider is used, so Gemini can be swapped/supplemented
  later without touching call sites (`assessWriting`, `scoreOpenGrammarAnswer`,
  etc., per Master Checklist §27).
- **Consequences:** Slight upfront abstraction cost; avoids a rewrite if a
  second provider is added in v2 per the roadmap.

### ADR-003: Deterministic scoring separated from AI scoring
- **Status:** Accepted (already a stated project rule, formalizing it)
- **Context:** Master checklist repeatedly requires objective items scored
  without AI, and AI never computing final bands itself.
- **Decision:** All raw→band, criteria-averaging, and rounding math lives in
  pure, unit-tested functions (`src/lib/scoring/`). AI outputs only feed
  criteria-level inputs, validated against a Zod schema before use.
- **Consequences:** Testable, auditable scores; AI schema-validation failures
  degrade to a safe error state rather than a fabricated score (FR-002).

### ADR-004: IELTS raw→band conversion table is configurable, not hardcoded
- **Status:** Accepted
- **Context:** Verified via web research this conversation: official IELTS
  conversion tables are not fixed publicly and vary per test administration.
- **Decision:** Store the table as versioned config (DB or JSON), never as
  inline arithmetic, and label it as an approximation in both code comments
  and learner-facing "how scoring works" copy.
- **Consequences:** Table can be corrected without a redeploy; UI must
  continue stating "unofficial practice estimate" (NFR-001).

*(Additional ADRs — FSRS library choice, RLS vs. Prisma-layer authorization,
content-versioning/immutability strategy — are flagged as Open Decisions
below rather than fabricated, since no document states which specific FSRS
implementation or RLS enforcement layer is in use.)*

---

## 9. Security & Compliance

[CONFIRMED — README "Security Boundaries" + Master Checklist §3, §17, §26]

- Client auth state is UI convenience only; every protected page/route must
  re-verify server-side.
- Private learner records queried only by authenticated `user.id`.
- Admin routes require server-side profile/role checks.
- Locked IELTS exam mode blocks tutor/translation/dictionary/grammar-
  correction/answer-feedback — **exam integrity requirement**, testable via
  Playwright (Phase 11 §17.3).
- Answer keys must not be downloadable before submission.
- AI and Firecrawl-style third-party keys remain server-side; arbitrary URLs
  rejected server-side (relevant if a content-import pipeline like Phase 11
  is ever built).
- Content workflow enforces draft → review → approved → published →
  archived, with reviewer approval required for IELTS rubrics specifically.
- Learner cannot edit content; editor cannot publish without permission;
  learner cannot read another learner's attempt.

**[OPEN]** Regulatory posture (GDPR/COPPA/FERPA-adjacent obligations) is not
addressed in any document. Given the "age confirmation or age-appropriate
flow" onboarding item, this needs an explicit answer before Advanced/
Enterprise-depth compliance artifacts are attempted — do not assume a
jurisdiction.

---

## 10. AI Architecture [CONFIRMED as design intent — Master Checklist §27]

- Provider abstraction (`AIProvider`) — see ADR-002.
- Typed server functions: `assessWriting`, `scoreOpenGrammarAnswer`,
  `explainGrammar`, `analyseWordInContext`, `translateSelection`,
  `simplifyText`, `analyseSentenceStructure`, `generatePractice`,
  `generateTutorReply`, `transcribeSpeech`, `assessSpeaking`,
  `generateSpeech`, `generateWeeklyCoachReport`.
- Every call: authenticated, authorized, input-validated, output-schema-
  validated (Zod), rate-limited, daily-quota-capped, timeout+retry, logged
  (tokens, latency, model, prompt version), PII-minimized.
- Structured response policy: define Zod schema per feature; reject unknown
  critical fields; retry once with repair instructions; never save an invalid
  assessment; preserve the learner's original submission regardless of AI
  failure.
- Cost controls: database-first vocabulary lookup (call AI only on cache
  miss), cache stable explanations/translations, smaller models for
  translation/simple explanation, stronger models reserved for assessment,
  bounded context size, per-user quotas, cost-spike alerting.

---

## 11. UI/UX System (ui-ux-pro-max)

*(Carried forward and refined from the earlier design-phase prompt in this
conversation; this section makes it a formal blueprint artifact.)*

### 11.1 Product type mapping
FluentPath = SaaS/EdTech: public marketing site + auth + learner dashboard +
admin CMS. Style, palette, and pattern choices should be pulled against that
product type rather than generic templates.

### 11.2 Design tokens — required, not yet confirmed built [OPEN]
- Semantic color tokens (bg/surface/text-primary/secondary/border/accent/
  success/warning/error), 4.5:1 contrast minimum in **both** themes.
- Type scale: 16px base, 1.5–1.75 line-height, one heading/body pairing,
  weight hierarchy (700/400/500).
- 4/8px spacing rhythm; consistent elevation/shadow scale; one icon family
  (lucide-react is already available in this stack); z-index scale
  (0/10/20/40/100/1000).

### 11.3 Layout & responsiveness
- Mobile-first breakpoints (375/768/1024/1440); zero horizontal scroll;
  `min-h-dvh` not `100vh` on mobile.
- Dashboard/admin: sidebar ≥1024px, drawer/bottom-nav on mobile with ≤5
  top-level items per the phase pack's own navigation spec (§5 "Navigation").
- Touch targets ≥44×44px, visible focus rings preserved always.
- **RTL requirement is a hard functional constraint here, not a style
  preference** — Arabic support (FR-005) means every layout must be tested
  mirrored, not just visually inspected in LTR.

### 11.4 Motion, forms, charts
- 150–300ms micro-interactions; skeleton loaders for dashboard/placement
  fetches (reserve layout space, target CLS < 0.1); respect
  prefers-reduced-motion.
- Visible labels (never placeholder-only) on all forms, especially the
  multi-step onboarding/placement flow (progressive disclosure).
- Charts (skill radar, mastery heatmap, IELTS trend): accessible color pairs,
  table alternative for screen readers, legend always visible — matches the
  phase pack's own "Accessible text alternatives for charts" requirement
  (Master Checklist §22).

### 11.5 Gate
Every UI feature's Definition of Done (Master Checklist §36) already requires
mobile layout, keyboard accessibility, dark mode, and Arabic/French behavior
verification — the design system above exists to make that gate actually
passable rather than aspirational.

---

## 12. Performance (ultra-performance-engineer)

*(Also carried forward from this conversation's earlier phase, now scoped
against confirmed architecture.)*

**Rule restated:** no performance claim without a measured before/after.

### 12.1 Likely hot paths, given confirmed stack
- Dashboard initial load: Supabase auth check + Prisma queries + hydration.
- Placement test page: client-heavy interactive component with save/resume
  (already built per README — good first profiling target since it's real,
  shipped code).
- Marketing pages: LCP/CLS, first impression, SEO-relevant.
- AI-assessment latency: is the Gemini call blocking render or
  streamed/async? (Master Checklist §27 explicitly wants tutor/long feedback
  streamed, small lookups not streamed.)
- Bundle size: Radix + Tailwind + any future chart library + TTS client code.

### 12.2 Workflow (unchanged from earlier phase, restated for completeness)
Audit → baseline (Core Web Vitals, bundle KB, Prisma query timing, Lighthouse)
→ diagnose (Server/Client Component boundary correctness, image/font
handling, Prisma field selection and N+1 checks, code splitting, CSS purge
correctness, AI call blocking behavior) → rank by impact×confidence÷
(effort×risk) → one change at a time, re-measure → verify against
`npx vitest run`, `npx tsc --noEmit`, `npm run lint`, `npx playwright test`
→ report with before/after table and repro commands.

### 12.3 Constraint specific to this project
Do not touch auth/session logic, Prisma schema, scoring logic (§6/ADR-003),
or design tokens (§11) as part of a "performance" change — those are separate
scopes with their own gates.

---

## 13. Roadmap / Delivery (Milestones, traced to requirements)

[CONFIRMED sequence — Master Checklist §35, cross-checked against README's
actual progress]

| Milestone | Scope | Status | Gate |
|---|---|---|---|
| 1 — Foundation | Routing, auth, shell, tokens, dark mode | **[CONFIRMED shipped]** | Auth/nav/mobile/theme work |
| 2 — DB & RLS | Identity/preferences/roles/curriculum/progress tables, RLS | **[CONFIRMED shipped]**, RLS enforcement mechanism unconfirmed [OPEN] | Learner A cannot read/modify learner B's rows |
| 3 — Onboarding & placement | Goal/prefs/translation/daily target, placement shell+result | **[CONFIRMED shipped]** (README Phase 2) | New user reaches personalized dashboard |
| 4 — Dashboard & learning path | Cards, daily plan, progress view, ordered path | [PLANNED — not confirmed built] | All empty/loading/error states exist |
| 5 — Grammar engine | Lessons, exercise renderers, deterministic scoring, mastery | [PLANNED] | Completing a lesson updates progress exactly once |
| 6 — Vocabulary & Verb Atlas | Search, word/verb pages, conjugation generation | [PLANNED] | Duplicate words/verbs handled correctly |
| 7 — Reading Lab | Passage view, word popup, translation, verb analysis | [PLANNED] | Repeated word clicks fast/cached |
| 8 — Flashcards | Decks, FSRS review, due queue | [PLANNED] | Scheduling reproducible, timezone-safe |
| 9 — AI Writing Coach | Editor, autosave, assessment function, Zod validation | [PLANNED] | Invalid AI output never creates a fake assessment |
| 10 — Listening & Speaking | Audio player, recording, transcription, feedback | [PLANNED] | Audio permission/upload-failure/deletion tested |
| 11 — IELTS Centre | Dashboard, mock-test shell, restrictions, results | **[PARTIAL — phase8 tests exist per README, full scope per Phase 11 doc not confirmed]** | No tutor/translation during graded attempts |
| 12 — Admin CMS | Editors, publication workflow, AI usage/audit dashboards | [PLANNED] | Only authorized roles publish |
| 13 — Hardening | Security scans, RLS tests, perf pass, a11y pass, cost controls | [PLANNED] | — |
| 14 — Launch | Domain, monitoring, pilot, rollback plan | [PLANNED] | Launch checklist signed off |

**Recommended next action** (per the phase pack's own closing line, still
valid): verify Milestones 1–3 are fully solid (they claim to be, per README's
2026-07-02 verification run), then proceed one milestone at a time rather than
parallelizing — the phase pack's Definition of Done (§36) is demanding enough
per-feature that parallel half-finished milestones will be hard to audit.

---

## 14. Traceability Summary

| Requirement area | Blueprint section | Roadmap milestone |
|---|---|---|
| Deterministic scoring (FR-001, ADR-003) | §5, §8 | Milestone 5, 9, 11 |
| FSRS flashcards (FR-003) | §5, §6 | Milestone 8 |
| RTL/translation (FR-005) | §5, §11.3 | Milestone 3 (partial), 6, 7 |
| Exam integrity (SEC-003) | §5, §9 | Milestone 11 |
| AI provider abstraction (ADR-002) | §7, §10 | Milestone 9, 12 |
| IELTS band correctness (ADR-004) | §8, and this conversation's earlier scoring prompt | Milestone 11 |
| Design system (§11) | ui-ux-pro-max | Milestones 4–12 (applied incrementally) |
| Performance workflow (§12) | ultra-performance-engineer | Milestone 13 |

---

## 15. Open Decisions (do not proceed on these without a human answer)

1. **[OPEN-STACK]** Confirm the §2 stack resolution (Next.js/Supabase/Prisma
   as ground truth, phase pack scope mapped onto it) is correct.
2. **[OPEN-MINORS]** Are any users minors? Determines consent/regulatory scope.
3. **[OPEN-RLS]** Is authorization enforced via Postgres Row-Level Security
   policies, or via Prisma-layer query scoping, or both? README mentions RLS
   by name in "Security Boundaries" language pattern but Prisma is the
   stated ORM — confirm the actual enforcement layer.
4. **[OPEN-FSRS]** Which FSRS implementation/library is intended (custom vs.
   an existing package)?
5. **[OPEN-SCALE]** No user/traffic/team-size figures exist in any document —
   needed before Enterprise-depth NFRs (SLOs, RTO/RPO) can be written instead
   of left as Open Decisions.
6. **[OPEN-IELTS-VARIANTS]** Phase 11 scopes Academic, General Training,
   UKVI, and Life Skills A1/A2/B1 — confirm whether all variants are in
   current scope or only Academic/GT for the near-term roadmap.

---

## 16. What Was NOT Fabricated

Per the skill's non-negotiable rules, this blueprint does not invent:
stakeholder names, budgets, deadlines, traffic numbers, compliance status, or
measured performance figures. Every performance/scale claim in §12 is framed
as "likely hot path to profile," not a measured result — no benchmark has
been run in this session. Every architecture diagram in §7 is labeled current
vs. planned per the brownfield rule in §21 of the skill's reference set.
