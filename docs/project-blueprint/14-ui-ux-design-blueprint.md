# FluentPath — UI/UX Design Blueprint

**Reference Source**: Stitch Design Export (Deep Navy / Indigo theme)
**Purpose**: Single source of truth for frontend UI/UX development, component structure, design tokens, and style enforcement.

---

## 1. Visual Theme & Atmosphere
The design system for FluentPath is built on a foundation of clarity, efficiency, and high-performance utility. It targets a professional audience that requires a focused, low-friction environment for navigating complex workflows (such as IELTS preparation and CEFR practice).

- **Aesthetic**: Corporate / Modern, emphasizing a systematic approach to hierarchy and readability.
- **Emotion**: Reliability and controlled intelligence. The interface should feel like a sophisticated tool rather than a decorative experience.
- **Mode**: The palette is heavily optimized for a high-contrast dark mode environment, prioritizing eye comfort and legibility.

---

## 2. Color Palette & Functional Roles

### Background & Surface Architecture
- **Level 0 (Base / Background)**: Deep Navy (`#0f172a` mapped near `#0b1326` or `#060e20` surface-container-lowest).
- **Level 1 (Cards / Navigation / Elevated)**: Slate (`#1e293b` / `#131b2e` surface-container-low).
- **Level 2 (Modals / Popovers)**: Slate (`#334155` / `#222a3d` surface-container-high).
- **Low-Contrast Outline**: `1px` border at 10% white opacity (`#464555` or `#918fa1` variant) for shape definition against dark backgrounds.

### Primary Colors
- **Primary Indigo**: `#4f46e5` (primary-container) / `#c3c0ff` (primary). Used for primary actions, active states, and critical wayfinding.
- **Text on Primary**: `#1d00a5` or `#dad7ff` depending on container depth.
- **Secondary**: `#c0c1ff` / `#3131c0` (container).

### Functional Colors
Derived from similar saturation levels as the primary indigo to maintain cohesive visual weight:
- **Success**: Uses standard success tokens mapped to the theme.
- **Warning**: Standard warning tokens.
- **Error**: `#ffb4ab` (text) / `#93000a` (container).

> **Contrast & Accessibility Rule**: All text-on-background combinations must strictly adhere to a minimum 4.5:1 contrast ratio.

---

## 3. Typography Rules

The typographic hierarchy uses a multi-font approach to distinguish between content types:

- **Headlines (Hanken Grotesk)**: Sharp, contemporary feel for all major headings. 
  - `headline-xl`: 40px, 700 weight, -0.02em tracking. (Mobile: 30px).
  - `headline-lg`: 32px, 600 weight.
  - `headline-md`: 24px, 600 weight.
- **Body Copy (Inter)**: Exceptional legibility for systematic interfaces.
  - `body-lg`: 18px, 400 weight.
  - `body-md`: 16px, 400 weight.
  - `body-sm`: 14px, 400 weight.
- **Technical & Labels (JetBrains Mono)**: Reserved for metadata, code-centric points, and small chips/badges.
  - `label-md`: 14px, 500 weight, 0.05em tracking.
  - `label-sm`: 12px, 500 weight, 0.05em tracking.

---

## 4. Component Stylings

### Buttons
- **Shape**: `0.25rem` (4px) or `rounded-full` (pill shape) depending on the variant context.
- **Styles**:
  - `primary`: Indigo background, white text. Hover states elevate container lightness.
  - `secondary`: Secondary container background, text on secondary.
  - `outline`: Transparent background, 1px border.
- **Interaction**: Transition duration of 200ms, `active:scale-95` click effect, focus ring with 2px offset.

### Cards & Containers
- **Shape**: `0.5rem` (8px) or `0.75rem` (12px) for larger modals.
- **Styles**: 
  - `elevated`: Level 1 background with subtle shadow.
  - `outlined`: Transparent with a 1px border.
  - `filled`: Solid Level 1/2 background without shadow.
- **Depth**: Tonal layers rather than heavy shadows. Shadows are ultra-diffused with 0% spread and subtle indigo tint.

### Inputs & Forms
- Rendered with Level 1 surface color and a subtle 1px border (`border-outline-variant`).
- **Focus**: `focus:ring-2` using the Primary Indigo color (`ring-primary/20`).
- **Labels**: Always visible (never placeholder-only).

### Unique EdTech Components
- **Word Chips**: Small-scale labels for translations or choices. Use low-opacity fills of primary or secondary colors (`bg-secondary-container`). Active scaling of 95%.
- **Progress Rings**: SVG circular progress indicators representing mastery. Configured with a `stroke-primary` progress track and `stroke-outline-variant` rail.

---

## 5. Layout & Responsiveness Principles

- **Grid System**: Fluid grid model with strict 12-column subdivisions for desktop and 4-column for mobile.
- **Mobile-First**: Zero horizontal scroll. Use `min-h-dvh` instead of `100vh` on mobile to prevent address bar issues.
- **Navigation**: Sidebar on desktop (≥1024px), drawer or bottom-nav on mobile (limited to ≤5 items).
- **Rhythm**: 4px baseline. Standard gutters remain at 24px (`1.5rem`) on desktop.
- **Touch Targets**: Minimum 44×44px. Visible focus rings preserved always.

### RTL (Right-to-Left) Support
**Arabic support is a hard functional requirement.**
- All spacing tokens MUST use **logical properties** (e.g., `padding-inline-start`, `margin-inline-end` instead of `padding-left`, `margin-right`).
- Icons and navigation indicators must align to the "inline-start" edge to respect RTL/LTR flow changes.
- Every layout must be tested mirrored.
