# FluentPath UI Audit

Date: 2026-07-02
Step: 4 - Design-system foundation
Skill: ui-ux-pro-max

## Gate Result

Design-system gate: PASS WITH RECORDED RISKS.

The persistent design system and all required page overrides exist. No application UI was refactored in this step. Findings below feed Step 5.

## Evidence Reviewed

- `src/app/globals.css`
- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/(dashboard)/layout.tsx`
- `src/components/layout/sidebar.tsx`
- `src/components/layout/header.tsx`
- `src/components/layout/mobile-bottom-nav.tsx`
- `src/app/(admin)/layout.tsx`
- `src/app/(auth)/login/page.tsx`
- `src/app/(auth)/onboarding/page.tsx`
- `src/app/(dashboard)/dashboard/page.tsx`
- `src/app/(dashboard)/reading/page.tsx`
- `src/components/grammar/section-block.tsx`
- `src/components/grammar/ai-tutor-panel.tsx`
- `src/components/writing/WritingTaskViewer.tsx`
- `src/components/writing/WritingEditor.tsx`
- `src/components/admin/Phase10AdminClient.tsx`
- `src/components/analytics/AccessibleChartCard.tsx`
- `src/components/listening/AccessibleAudioPlayer.tsx`
- `src/components/ielts/IeltsExamClient.tsx`

## Skill Commands

| Command | Result |
|---|---|
| `python C:\Users\LENOVO\.codex\skills\ui-ux-pro-max\scripts\search.py "...FluentPath..." --design-system --persist --project-name "FluentPath" --format markdown` | Generated design-system evidence under `design-system/fluentpath/MASTER.md` |
| `python ...\search.py "accessibility responsive RTL dark mode dashboard loading empty error states" --domain ux --max-results 8` | Confirmed high-priority loading, error alert and feedback guidance |
| `python ...\search.py "Next.js app router performance accessibility responsive dashboard" --stack nextjs --max-results 8` | Confirmed App Router, caching, bundle and image guidance |
| `python ...\search.py "shadcn Radix Tailwind design system accessible forms dialogs data tables" --stack shadcn --max-results 8` | Confirmed form, table, dialog and chart wrapper guidance |
| `npm run lint` | Pass with 22 warnings, 0 errors |
| `npx vitest run` | Pass; 18 files, 95 tests |
| `npx tsc --noEmit` | Fail; pre-existing readonly fixture mismatch in `tests/components/PlacementTestClient.test.tsx` lines 62 and 82 |

## Findings

| ID | Priority | Area | Evidence | Recommendation |
|---|---|---|---|---|
| UI-001 | P1 | Raw color and one-off styling | `src/components/writing/WritingTaskViewer.tsx`, `src/components/writing/WritingEditor.tsx`, `src/app/(dashboard)/reading/page.tsx`, `src/app/(admin)/admin/verbs/page.tsx` use hardcoded Tailwind color families | Replace with semantic tokens from `design-system/MASTER.md`; preserve meaning with icons/text labels |
| UI-002 | P1 | Unsafe / inaccessible AI tutor rendering | `src/components/grammar/ai-tutor-panel.tsx:142-146` uses `dangerouslySetInnerHTML` | Step 6 security fix must render safe text/markdown; Step 5 should not expand this pattern |
| UI-003 | P1 | Emoji structural icons | `src/components/grammar/section-block.tsx:151-165` defines emoji section icons | Replace with Lucide icons and accessible labels |
| UI-004 | P1 | Mixed loading/error states | Writing task pages use plain text/spinners; some routes use alerts; admin error at `Phase10AdminClient.tsx:96` lacks `role="alert"` | Add shared `StateBlock`/`InlineAlert`/`LoadingSkeleton` patterns |
| UI-005 | P1 | RTL is partial | Arabic strings in vocabulary use `dir="rtl"`, but root layout remains `lang="en"` only and no reusable mixed-direction component exists | Add language-aware text wrappers and page checks for Arabic snippets |
| UI-006 | P2 | Excessive card radius/shadow | Many app surfaces use `rounded-2xl`, `rounded-3xl`, `shadow-xl` in repeated panels | Normalize repeated cards to 8px radius and subtle border/shadow |
| UI-007 | P2 | Gradient dominance | Reading hero and AI tutor rely on indigo/violet gradients; public hero uses gradient background | Replace app gradients with tokenized bands or real product/media assets where public |
| UI-008 | P2 | Navigation lacks active state semantics | `sidebar.tsx` and `mobile-bottom-nav.tsx` render links without `aria-current` or active route style | Add client/current-path aware nav item component |
| UI-009 | P2 | Admin density and table semantics are inconsistent | Phase 10 uses custom tables and tab buttons without full tab semantics | Keep dense admin layout but add proper table captions, tab roles or segmented-control semantics |
| UI-010 | P2 | Chart accessibility mixed | `AccessibleChartCard` has text summary; `SkillRadar` uses raw Recharts container | Add summary/fallback to radar and tokenized chart palette |
| UI-011 | P2 | Motion not reduced-motion aware | Several `animate-in`, `animate-spin`, hover translate and pulse patterns appear without global reduced-motion behavior | Add reduced-motion utilities and avoid hover movement in repeated lists |
| UI-012 | P2 | Missing root expected design-system structure before Step 4 | Existing generated file lived at `design-system/fluentpath/MASTER.md` only | Added root `design-system/MASTER.md` and root page overrides as canonical |
| UI-013 | P3 | Component duplication | Multiple pages hand-roll card, table, badge and empty state markup | Extract shared primitives only when Step 5 touches affected pages |
| UI-014 | P3 | Performance risks | Heavy client pages and Recharts are imported directly in some dashboard surfaces | Consider dynamic import for heavy charts/dialogs after visual refactor |

## Current Strengths

- Global Tailwind/shadcn variables already exist in `src/app/globals.css`.
- Core buttons and inputs are centralized in `src/components/ui`.
- Several accessibility patterns exist: audio player has labels and alert/status roles; IELTS question renderer uses fieldsets and labels; analytics chart card includes text summary.
- Mobile bottom nav includes minimum touch-height structure and dashboard layout includes bottom padding.
- Privacy/unofficial IELTS copy appears in several feature areas.

## Step 5 Implementation Priorities

1. Align global tokens and remove raw color families from writing, reading, grammar, admin and dashboard surfaces.
2. Replace emoji icons and reduce oversized radius/shadow patterns.
3. Introduce shared state components for loading, empty, error, unauthorized, offline and unsaved changes.
4. Add active navigation semantics and mobile/tablet layout polish.
5. Improve Arabic/French mixed-direction rendering in vocabulary, reading and settings.
6. Add accessible chart summaries and tokenized chart colors.
7. Verify responsive, dark mode, reduced motion and keyboard behavior.

## Limitations

- No browser screenshot matrix was captured in Step 4 because this step is document/audit only and does not refactor app code.
- Live authenticated flows require local Supabase/database state and will be verified after implementation work.
- The pre-existing `npx tsc --noEmit` placement fixture failure remains outside this UI audit but blocks final release until fixed.
