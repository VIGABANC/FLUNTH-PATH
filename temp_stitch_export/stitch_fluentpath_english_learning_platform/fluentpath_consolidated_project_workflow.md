# FluentPath Workspace Consolidation Plan

## 1. Canonical Design System
- **Source of Truth:** {{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_2}} (FluentPath Design System)
- **Action:** Retain {{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_2}}. All future iterations will reference this system.
- **Deprecation:** {{DATA:DESIGN_SYSTEM:DESIGN_SYSTEM_1}} is marked as legacy and should be disregarded.

## 2. Optimized User Flow (The "Clean Workflow")
The following screens represent the unique, high-fidelity path for the FluentPath learner journey, reconciled for Dark Mode, RTL, and Accessibility:

### Phase A: Entry & Orientation
1. **Landing Page:** {{DATA:SCREEN:SCREEN_60}} (Refined)
2. **Registration:** {{DATA:SCREEN:SCREEN_37}}
3. **Login:** {{DATA:SCREEN:SCREEN_53}}
4. **Forgot Password:** {{DATA:SCREEN:SCREEN_59}}

### Phase B: Personalized Onboarding
5. **Goal Selection:** {{DATA:SCREEN:SCREEN_51}}
6. **Preferences:** {{DATA:SCREEN:SCREEN_42}}
7. **Translation Choice:** {{DATA:SCREEN:SCREEN_46}}
8. **Placement Test (Start):** {{DATA:SCREEN:SCREEN_58}}
9. **Placement Test (Grammar Step):** {{DATA:SCREEN:SCREEN_35}}
10. **Placement Test (Results):** {{DATA:SCREEN:SCREEN_4}}

### Phase C: Daily Learning Core
11. **Learner Dashboard:** {{DATA:SCREEN:SCREEN_56}} (Refined)
12. **Grammar Library:** {{DATA:SCREEN:SCREEN_16}}
13. **Grammar Lesson:** {{DATA:SCREEN:SCREEN_36}}
14. **Vocabulary Word Detail:** {{DATA:SCREEN:SCREEN_44}}
15. **Verb Atlas (RTL):** {{DATA:SCREEN:SCREEN_6}}
16. **Reading Lab:** {{DATA:SCREEN:SCREEN_54}}
17. **Listening Lab:** {{DATA:SCREEN:SCREEN_34}} (Refined)

### Phase D: Advanced Practice & AI Coaching
18. **Speaking Studio:** {{DATA:SCREEN:SCREEN_30}}
19. **Writing Task:** {{DATA:SCREEN:SCREEN_50}}
20. **Writing Feedback:** {{DATA:SCREEN:SCREEN_24}}
21. **AI Tutor Chat:** {{DATA:SCREEN:SCREEN_55}}

### Phase E: IELTS Specialization
22. **IELTS Dashboard:** {{DATA:SCREEN:SCREEN_29}} (Refined)
23. **Mock Test Selection:** {{DATA:SCREEN:SCREEN_27}}

### Phase F: Review & Motivation
24. **Mistakes Bank:** {{DATA:SCREEN:SCREEN_11}}
25. **Flashcards:** {{DATA:SCREEN:SCREEN_52}}
26. **Phrasebook:** {{DATA:SCREEN:SCREEN_20}}
27. **Achievements & Badges:** {{DATA:SCREEN:SCREEN_28}}
28. **Learner Leaderboard:** {{DATA:SCREEN:SCREEN_25}}
29. **Progress & Insights:** {{DATA:SCREEN:SCREEN_33}}

### Phase G: Profile & Administration
30. **Profile & Settings:** {{DATA:SCREEN:SCREEN_21}} (Refined)
31. **Content Manager (Admin):** {{DATA:SCREEN:SCREEN_48}}

## 3. Component Architecture
- **Reference:** {{DATA:DOCUMENT:DOCUMENT_41}} (FluentPath React Component Library)
- All screens are mapped to shared components: `TopAppBar`, `BottomNavBar`, `Card`, `Button`, `Input`, `WordChip`, and `ProgressRing`.

## 4. Cleanup Instructions
- **Duplicates:** Ignore legacy versions of the Dashboard (SCREEN_39, SCREEN_49), Landing Page (SCREEN_3, SCREEN_47), and Onboarding (SCREEN_14) as they have been superseded by "Refined" versions.
- **Assets:** Use {{DATA:IMAGE:IMAGE_15}} for the brand logo.
