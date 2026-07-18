---
name: FluentPath Design System
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#464555'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#684000'
  on-tertiary: '#ffffff'
  tertiary-container: '#885500'
  on-tertiary-container: '#ffd4a4'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
---

## Brand & Style

The design system is built to facilitate an environment of focused, high-performance learning. It balances the rigor of academic tradition with the fluidity of modern AI technology. The visual direction follows a **Corporate / Modern** aesthetic, prioritizing clarity, trust, and rhythmic progression.

The system utilizes a high degree of whitespace and systematic alignment to reduce cognitive load during intensive language exercises. Interactions are designed to be encouraging and responsive, providing immediate, clear feedback to the user’s input. The interface remains neutral and unobtrusive, allowing the educational content—the text, phonetics, and translations—to remain the primary focus.

## Colors

This design system employs a functional color palette where each hue carries specific semantic weight within the learning journey.

- **Primary (Indigo):** Used for primary navigation, call-to-action buttons, and active learning paths. It represents the authority and intelligence of the AI.
- **Success (Emerald):** Reserved for positive reinforcement, correct answers, and completion milestones.
- **Warning (Amber):** Indicates areas requiring review, spaced-repetition alerts, or caution during high-stakes assessments.
- **Surface & Neutrals:** A sophisticated range of slate grays provides a stable foundation. In light mode, surfaces use subtle cool grays to prevent eye strain; in dark mode, deep navy tones maintain contrast without harshness.

For RTL (Arabic) contexts, color application remains consistent, though visual weight may shift to accommodate right-to-left scanning patterns.

## Typography

The typography system relies exclusively on **Inter** to ensure maximum legibility across all digital interfaces. As an educational platform, the type scale is generous, with increased line heights to facilitate better reading comprehension of complex sentence structures.

- **Display & Headlines:** Use tighter letter-spacing and heavier weights to create a strong hierarchy for lesson titles and progress headers.
- **Body Text:** Optimized for long-form reading. `body-lg` is the default for exercise prompts to ensure accessibility.
- **Arabic Support:** When rendering Arabic translations, the system should fall back to a system-optimized Naskh-style font, ensuring the baseline and x-height harmonize with Inter.

## Layout & Spacing

The layout is built on a **Fluid Grid** system with a base-8 rhythm. 

- **Desktop:** A 12-column grid with a maximum container width of 1280px. Centered layouts are preferred for focus-based exercises to minimize eye travel.
- **Mobile:** A 4-column grid with 16px side margins. Exercises utilize full-width components to maximize touch targets.
- **RTL Considerations:** Grid gutters and column orders must mirror horizontally. Padding and margins assigned to "left" or "right" should be implemented using logical properties (`padding-inline-start`, `margin-inline-end`).

## Elevation & Depth

This design system uses **Tonal Layers** combined with **Ambient Shadows** to establish hierarchy. Depth is used functionally to separate the "Stage" (the exercise area) from "Tools" (navigation and settings).

- **Level 0 (Background):** The base surface color.
- **Level 1 (Cards/Content):** Uses a subtle 1px border (`#E2E8F0` in light mode) and a soft, low-opacity shadow to indicate interactable learning units.
- **Level 2 (Modals/Overlays):** Higher elevation with a more diffused shadow (`0px 10px 15px -3px rgba(0, 0, 0, 0.1)`) to pull focus for vocabulary definitions or grammar tips.

Shadows should be tinted with the Primary color at very low saturations (e.g., 2-5%) to maintain a cohesive color story.

## Shapes

The shape language is **Rounded**, reflecting an approachable and modern educational brand. 

- **Standard Elements:** 0.5rem (8px) corner radius for buttons and input fields.
- **Large Elements:** 1rem (16px) corner radius for exercise cards and container modules.
- **Interactive Pills:** Full rounding for tags, progress badges, and chip filters.

Consistency in rounding helps distinguish between UI "containers" and UI "actions."

## Components

### Buttons
- **Primary:** Solid Indigo background with white text. High-contrast focus states using a 2px Indigo ring.
- **Secondary:** Indigo outline or ghost style for less critical actions like "View Grammar Rule."
- **Success/Warning:** Used specifically for the "Check Answer" flow, transitioning color based on the result.

### Cards
- **Exercise Cards:** White/Deep Navy background with 16px padding and an 8px corner radius. Includes a subtle 1px border to define the workspace.
- **Hover State:** Elevation increases slightly with a 2px Primary border transition.

### Input Fields
- Underlined or boxed inputs for fill-in-the-blank exercises. Focus states must be highly visible, utilizing a Primary color highlight.
- Monospaced fonts may be used sparingly for phonetic transcriptions.

### Progress Indicators
- Linear progress bars at the top of the interface using the Success color to track lesson completion.
- Circular indicators for long-term goal tracking.

### Exercise-Specific Components
- **Word Chips:** Draggable or clickable tokens for sentence reconstruction. Use a "Pill" shape with a light Indigo background.
- **Audio Controls:** Large, accessible play buttons with tactile feedback for listening comprehension.