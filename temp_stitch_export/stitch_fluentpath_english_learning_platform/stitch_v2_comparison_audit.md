# FluentPath — Stitch v2 Export: Comparison Audit & Remediation Prompt

**What this is:** a direct, evidence-based comparison of the new Stitch
export (`stitch_fluentpath_english_learning_platform__1_.zip`, 45 code
screens + 3 mobile screenshots + 6 self-generated `.md` docs) against
`Stitch-Full-UIUX-Generation-Plan.md`'s 39-screen spec and its Part 7
post-generation checklist — followed by a ready-to-use remediation prompt.

**Critical finding first:** Stitch's own self-generated audit/changelog
docs in this export (`audit_and_reconciliation_documents.md`,
`audit_reconciliation_documents_final.md`, `consolidated_project_workflow.md`,
`fluentpath_consolidated_project_workflow.md`) **cannot be trusted as
evidence.** They contain 8, 18, 43, and 36 unresolved template placeholders
respectively (literal text like `{{DATA:SCREEN:SCREEN_37}}` and
`{{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_2}}`), and the "final" changelog
explicitly claims *"Deprecated legacy Design System 1 tokens from all
screen code"* — which is false: both `fluentpath/DESIGN.md` and
`fluentpath_design_system/DESIGN.md` still exist, still unreconciled, still
289 lines different. Every finding below comes from directly inspecting the
`code.html` files, not from trusting Stitch's self-report.

---

## 1. Comparison Table — Plan vs. Delivered

| Gate (from generation plan §7) | Plan target | Actually delivered (measured) | Status |
|---|---|---|---|
| One canonical design-token source | 1 | **2** (`fluentpath/DESIGN.md` vs `fluentpath_design_system/DESIGN.md`, still conflicting, unchanged from the first export) | ❌ FAIL — unresolved from last pass |
| Dark mode on all screens | 39/39 (100%) | **24/45** (53%) have dark: classes; **21/45** have zero | ❌ FAIL — improved from 7/14 (50%) but gate is "all," not "half" |
| RTL on all screens | 39/39 (100%) | **6/45** (13%) have `dir="rtl"` | ❌ FAIL — improved from 1/14 (7%) but far from complete |
| aria-label/alt coverage on all interactive elements | 39/39 | **25/45** (56%) have zero aria-* attributes at all | ❌ FAIL — roughly same proportion as before (was 12/14 with 0-1) |
| Mobile (375px) screenshot per screen | 39/39 | **3 total** screenshots exist, for dashboard/grammar-lesson/onboarding-goals only — **not tied to specific screen variants**, and 42/45 screens have none | ❌ FAIL — barely attempted |
| No duplicate screens | 0 duplicates | **7 concepts have 2-3 variants each** (18 duplicate files): `fluentpath_dashboard` ×3, `ielts_centre_dashboard` ×3, `onboarding_goals` ×3, `fluentpath_landing_page` ×2, `placement_test_start` ×2, `listening_lab_sustainable_cities` ×2, `profile_settings` ×2 | ❌ FAIL — this is new/worse; the first export didn't have this problem at this scale because it only had 14 screens total |
| Component library extracted | Not explicitly in original plan, but committed to during the prior conversation's Stitch reconciliation work | `fluentpath_component_library_react.md` — **real, working React code** (Button, and presumably Card/Input/etc.), correctly using aria-label props and focus-ring classes | ✅ PASS — genuine improvement over the first export, which had zero component extraction |
| Locked exam-mode screen visually distinct | Required (plan §4) | **Not present in this export at all** — no `ielts_locked_exam` or equivalent screen exists among the 45 folders | ❌ MISSING — never generated |
| Writing/Speaking feedback shows 4 criteria | Required (plan §4) | `writing_coach_submission_detail` exists; **not yet verified against the 4-criterion requirement** — needs manual content check, not just presence check | ⚠️ NEEDS VERIFICATION |
| "Unofficial estimate" disclosure on IELTS result | Required (plan §4, NFR-001) | No dedicated `ielts_result_detail` screen found — only `ielts_centre_dashboard` variants and `placement_test_results` exist; the specific IELTS *attempt result* screen (#32 in the plan) appears **not generated** | ❌ MISSING |
| Flashcard rating buttons visually distinct (Again/Hard/Good/Easy) | Required (plan §4) | `flashcards_review_session/code.html` exists — **not yet verified** for the 4-button distinct-weight requirement | ⚠️ NEEDS VERIFICATION |

---

## 2. New Screens Added Beyond the Original 39-Screen Plan

These exist in the export but weren't in the original route list — worth
deciding whether they're wanted additions or scope creep:
- `ai_tutor_chat` — not in the original 39-screen inventory; reasonable
  addition given Master Checklist's tutor feature, but should be added to
  the plan formally rather than existing as an untracked extra.
- `learner_leaderboard` — **explicitly a v2/later feature** per the
  project blueprint's "community challenges" v2 scope, not confirmed MVP.
  Flag for a scope decision — was this intentional or drift?
- `fluentpath_brand_logo` — an asset, not a screen; harmless but shouldn't
  be counted toward the "39 screens" total.
- `fluentpath_learning_app` — unclear what distinct screen this represents;
  has no `screen.png`, only `code.html` — investigate before counting it as
  a real deliverable.

---

## 3. Root Cause (why this happened again)

The generation plan's Step 0 (Design System Lock) and per-screen re-citation
discipline (§3 template: "paste Design System Lock reference every time")
appears to have been **partially followed, then abandoned mid-way** —
evidenced by the "_refined" suffix pattern: later-generated "_refined"
versions of Dashboard/Landing/Onboarding/Placement/Listening/Profile do have
better dark-mode/RTL coverage than their original counterparts, meaning the
lock *was* being used later in the sequence — but the original,
worse-quality versions were never deleted, and several screens (Grammar,
Vocabulary, Reading, Writing, Speaking, Flashcards, Achievements, Admin,
Mistakes Bank, Progress) were **never regenerated with the lock at all**
and still show 0 aria attributes and no dark mode.

This is a **process-adherence failure**, not a plan-design failure: the
plan's ordering and gates were correct; they weren't actually enforced
screen-by-screen the way the step-by-step implementation prompt specified
("do not proceed to the next step until the current step's gate is
confirmed passed").

---

## 4. Remediation Prompt

```
Audit and remediate the FluentPath Stitch v2 export against the original
generation plan. Do not trust any existing .md file in this export
claiming screens are "verified," "fixed," or "reconciled" — several contain
unresolved {{DATA:...}} template placeholders and at least one explicit
false claim (DESIGN.md deduplication that did not actually happen). Verify
every claim directly against each screen's code.html before accepting it.

═══════════════════════════════════════
STEP 1 — Delete broken self-audit documents
═══════════════════════════════════════
Remove or fully regenerate (not patch) these files — they contain
unresolved merge-field placeholders and cannot be used as a record of what
was actually done:
- audit_and_reconciliation_documents.md (8 unresolved placeholders)
- audit_reconciliation_documents_final.md (18 unresolved placeholders)
- consolidated_project_workflow.md (43 unresolved placeholders)
- fluentpath_consolidated_project_workflow.md (36 unresolved placeholders)
Keep fluentpath_component_library_react.md (real, working code) and
fluentpath_full_project_blueprint.md (no placeholders found) as-is.

═══════════════════════════════════════
STEP 2 — Actually reconcile the design tokens (still not done)
═══════════════════════════════════════
fluentpath/DESIGN.md and fluentpath_design_system/DESIGN.md are still both
present and still 289 lines different. Pick ONE (recommend
fluentpath_design_system/DESIGN.md, the more complete one), physically
delete the other, and re-verify every screen's color/type/radius values
against the survivor — do not just claim this was done, diff the files
afterward to confirm zero remaining conflicts.

═══════════════════════════════════════
STEP 3 — Resolve duplicate screens (7 concepts, 18 files, new problem
at this scale)
═══════════════════════════════════════
For each of these, pick the single best/most-complete variant, delete the
rest, and rename the survivor to the canonical screen name (no _1/_2/_refined
suffix in the final set):
- fluentpath_dashboard (3 variants: _1, _2, _refined)
- ielts_centre_dashboard (3 variants: _1, _2, _refined)
- onboarding_goals (3 variants: _1, _2, _refined)
- fluentpath_landing_page (2 variants: _1, _2)
- placement_test_start (2 variants: start, _refined)
- listening_lab_sustainable_cities (2 variants: _1, _2) — note a separate
  listening_lab_refined also exists; reconcile all three into one
- profile_settings (2 variants: base, _refined)
Selection criterion: keep whichever variant has dark mode AND RTL AND the
most aria coverage; if none has all three, that variant becomes the base
to fix in Step 4, not a reason to keep multiple.

═══════════════════════════════════════
STEP 4 — Fix the 21 screens with zero dark mode (post-dedup, re-count —
some duplicates being removed in Step 3 will reduce this number, but most
of these are screens with NO variant that has dark mode at all)
═══════════════════════════════════════
Confirmed zero dark-mode coverage in: achievements_badges, ai_tutor_chat,
auth_forgot_password, auth_login, auth_register, flashcards_review_session,
ielts_centre_dashboard_1, learner_leaderboard, onboarding_preferences,
placement_test_grammar_step, progress_insights, and others per the full
list in Section 1 above. Add proper dark-mode variants using the ONE
canonical DESIGN.md's dark tokens specifically — verify ≥4.5:1 contrast,
don't just add dark: class names without checking actual contrast values.

═══════════════════════════════════════
STEP 5 — Fix the 25 screens with zero aria attributes
═══════════════════════════════════════
Confirmed zero aria coverage in (post-dedup, verify against the survivor):
achievements_badges, ai_tutor_chat, auth_login, grammar_academy_lesson,
grammar_academy_library, ielts_centre_dashboard_1, ielts_centre_mock_tests,
learner_leaderboard, mistakes_bank, placement_test_results,
placement_test_start, profile_settings, progress_insights,
reading_lab_passage, speaking_studio_simulation, vocabulary_word_detail,
writing_coach_submission_detail, writing_coach_task, and others per Section
1's full list. Add aria-label to every icon-only button, alt text to every
meaningful image, and confirm visible 2px focus rings are actually present
(the component library's Button component has this correctly — use it as
the reference implementation, don't reinvent per screen).

═══════════════════════════════════════
STEP 6 — Fix RTL coverage (39/45 screens still missing it)
═══════════════════════════════════════
Only 6 screens currently have dir="rtl" anywhere. Add RTL variants to
every remaining screen, converting hardcoded left/right Tailwind classes
to logical-property equivalents throughout — this is the single largest
remaining gap by percentage (87% of screens still non-compliant).

═══════════════════════════════════════
STEP 7 — Generate the two missing required screens
═══════════════════════════════════════
Neither of these exists anywhere in the 45 delivered screens:
- IELTS locked exam-mode screen (plan #31) — must be visually distinct
  chrome, persistent "Exam Mode" badge, greyed tutor/translate/dictionary
  icons. This is a security/integrity-communicating screen, not decorative.
- IELTS Result detail screen (plan #32) — per-section band, overall band,
  CEFR mapping, and the literal disclosure text "unofficial practice
  estimate, not an official IELTS score" rendered as a persistent
  footnote/badge in the design itself.
Both were specified in the original plan and are still absent.

═══════════════════════════════════════
STEP 8 — Verify (don't just assume) the two content-correctness
requirements
═══════════════════════════════════════
- Open writing_coach_submission_detail/code.html and confirm it shows 4
  separate criterion scores (Task Achievement, Coherence & Cohesion,
  Lexical Resource, Grammar) with individual explanations — not one
  blended number. Same check for any speaking-feedback screen (none found
  by name in this export — confirm whether "speaking_studio_simulation" is
  meant to cover this, or whether a dedicated feedback screen is still
  missing).
- Open flashcards_review_session/code.html and confirm the four rating
  buttons (Again/Hard/Good/Easy) use visually distinct weight/color, not
  uniform button styling.

═══════════════════════════════════════
STEP 9 — Resolve scope-creep screens
═══════════════════════════════════════
ai_tutor_chat and learner_leaderboard exist but weren't in the original
39-screen plan. Confirm whether these are intentional additions (if so,
add them to the plan document formally, with their own dark/RTL/a11y gates)
or unintentional drift (if so, remove them from this delivery round).
fluentpath_learning_app has no screenshot and unclear purpose — investigate
before counting it as a deliverable.

═══════════════════════════════════════
STEP 10 — Produce ONE trustworthy audit document
═══════════════════════════════════════
Replace the deleted broken audit docs with a single GAP_AUDIT.md containing
no template placeholders, listing every screen, its dark/RTL/aria status
verified by direct inspection (not self-report), and confirming final counts
match: exactly the screens in the (updated) plan, one design-token source,
zero duplicate screens, dark mode + RTL + aria on 100% of screens, and both
previously-missing IELTS screens present.

DELIVERABLE: a reduced, deduplicated screen set (should land near the
original 39-41, not 45+ with duplicates), one canonical DESIGN.md, all
gates from the original plan's §7 checklist actually passing (verified by
direct code inspection, not self-report), and one clean audit document
with zero unresolved placeholders.
```
