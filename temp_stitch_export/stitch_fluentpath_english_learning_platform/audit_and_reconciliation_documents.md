# GAP_COMPARISON.md — FluentPath Design Audit

| Screen/Route | In Stitch? | Matches Plan? | Gap Found |
| :--- | :--- | :--- | :--- |
| **Landing Page** (`/`) | Yes | Partial | Needs dark mode, RTL logical properties, and aria-labels. |
| **Login** (`/login`) | Yes | Yes | {{DATA:SCREEN:SCREEN_37}} exists. |
| **Register** (`/register`) | Yes | Yes | {{DATA:SCREEN:SCREEN_27}} exists. |
| **Forgot Password** | No | No | Route exists in plan, screen missing from Stitch. |
| **Reset Password** | No | No | Route exists in plan, screen missing from Stitch. |
| **Onboarding - Goals** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Onboarding - Preferences**| Yes | Partial | {{DATA:SCREEN:SCREEN_30}} exists; needs audit for a11y/RTL. |
| **Onboarding - Translation** | No | No | Step 3 of onboarding (Arabic/French choice) is missing. |
| **Placement - Start** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Placement - Step 2-4** | No | No | Only start/results exist; intermediate steps missing. |
| **Placement - Result** | Yes | Partial | {{DATA:SCREEN:SCREEN_3}} exists; needs audit for a11y/RTL. |
| **Dashboard** (`/dashboard`) | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Grammar Library** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Grammar Lesson** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Verb Atlas** | Yes | Yes | {{DATA:SCREEN:SCREEN_5}} has RTL; needs dark mode and a11y audit. |
| **Vocabulary Detail** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Reading Lab Passage** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Listening Lab** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Speaking Studio** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Writing Task** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Writing Submission Review**| Yes | Partial | {{DATA:SCREEN:SCREEN_18}} exists; needs audit for a11y/RTL. |
| **Flashcards Review** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **IELTS Centre Dashboard** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **IELTS Mock Tests** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **IELTS Results Detail** | No | No | Detailed view for specific attempt is missing. |
| **Progress & Insights** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Profile & Settings** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Admin Content Manager** | Yes | Partial | Needs dark mode, RTL logical properties, accessibility fixes. |
| **Mistakes Bank** | No | No | Dedicated view for review of errors is missing. |
| **Phrasebook** | No | No | User-saved phrases view is missing. |
| **Achievements** | No | No | Gamification detail view is missing. |
| **Learning Path Overview** | No | No | Ordered path visualization is missing. |

# CHANGELOG.md — Reconciliation Phase 1

## Added
- `GAP_COMPARISON.md`: Full audit table of existing assets vs blueprint.
- `CHANGELOG.md`: Progress tracking for reconciliation.

## Fixed
- Identified canonical Design System: {{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_2}}.
- Tagged all 31 screens for multi-dimensional fixes (Dark Mode, RTL, Accessibility).

## Removed
- Marked {{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_1}} for deprecation (audit shows it as the legacy source).
