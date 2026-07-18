---
name: FluentPath
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#434655'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#4648d4'
  on-secondary: '#ffffff'
  secondary-container: '#6063ee'
  on-secondary-container: '#fffbff'
  tertiary: '#943700'
  on-tertiary: '#ffffff'
  tertiary-container: '#bc4800'
  on-tertiary-container: '#ffede6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#e1e0ff'
  secondary-fixed-dim: '#c0c1ff'
  on-secondary-fixed: '#07006c'
  on-secondary-fixed-variant: '#2f2ebe'
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#ffb596'
  on-tertiary-fixed: '#360f00'
  on-tertiary-fixed-variant: '#7d2d00'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  display:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.3'
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.4'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.75'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.5'
    letterSpacing: 0.01em
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.4'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
---

## Brand & Style
The design system is engineered for a high-performance language learning platform. It balances **Corporate Modern** reliability with the focus-driven clarity of **Minimalism**. The brand personality is scholarly yet accessible, prioritizing cognitive ease to facilitate long-form reading and intensive exercises. 

The aesthetic is characterized by functional precision: generous white space, rigorous alignment, and high-contrast elements that ensure the interface recedes to let the educational content lead. It avoids decorative distractions, using subtle depth and purposeful color to guide the learner's journey.

## Colors
The palette is rooted in a deep "Ink" neutral and a "Signal Blue" primary to maintain a professional, academic atmosphere. Every color combination is audited to exceed a **4.5:1 contrast ratio**, ensuring WCAG AA compliance for all instructional text.

- **Primary**: Used for active states, primary actions, and progress indicators.
- **Semantic Tokens**: Vital for immediate feedback during exercises. Success (Green) for correct answers, Error (Red) for mistakes, and Warning (Amber) for timed alerts.
- **Surface Tiers**: In Dark mode, surfaces use varying shades of slate to maintain hierarchy without relying on heavy shadows.

## Typography
This design system utilizes **Inter** for its exceptional legibility and comprehensive character support, essential for multilingual support (English, French, and Arabic). 

- **Base Size**: 16px for standard body text to ensure readability across all demographics.
- **Line Height**: Set between 1.5 and 1.75 for body text to reduce eye strain during passage reading.
- **RTL/LTR Support**: The type system is built on logical properties. Headlines and body text must flip alignment and directionality based on the language attribute (`dir="rtl"`). 
- **Passage View**: For long-form reading, use `body-lg` with a maximum line width of 65 characters to optimize reading speed.

## Layout & Spacing
A rigorous **8px grid system** (with a 4px sub-grid for tight components) governs all spatial relationships. 

- **Grid**: A 12-column fluid grid for desktop with 24px gutters. On mobile, transition to a 4-column grid with 16px gutters.
- **Directionality**: All horizontal spacing, padding, and margins must use logical properties (e.g., `padding-inline-start` instead of `padding-left`) to automatically mirror for Arabic RTL support.
- **Exercise Blocks**: Use `xl` (32px) vertical spacing between distinct exercise segments to prevent visual clutter.

## Elevation & Depth
Elevation is used sparingly to signify "interactive" versus "informative" layers. 

- **Flat/Base**: All background content and exercise inputs.
- **Low Elevation (Level 1)**: 1px subtle border (`neutral-200`) with no shadow. Used for exercise cards and passage blocks.
- **Mid Elevation (Level 2)**: 0px 4px 12px rgba(0, 0, 0, 0.08). Used for active hover states and dropdown menus.
- **High Elevation (Level 3)**: 0px 12px 24px rgba(0, 0, 0, 0.12). Reserved for modals and assessment results cards.

In Dark Mode, elevation is communicated through **Tonal Layers** (lighter surface colors) rather than shadows to maintain clarity.

## Shapes
The design system uses **Soft** roundedness (4px - 12px) to provide a modern, friendly feel that remains professional.

- **Small (4px)**: Checkboxes, small buttons, and tags.
- **Medium (8px)**: Standard buttons, input fields, and exercise containers.
- **Large (12px)**: Assessment cards, charts, and main content areas.
- **Pill**: Reserved exclusively for "Status" indicators and active chips.

## Components
- **Buttons**: Primary buttons are solid `primary-600` with high-contrast white text. Secondary buttons use a 1px border.
- **Icons**: Use **Lucide** icons. Line weight must be 2px for standard UI and 1.5px for large illustrative icons. Icons must mirror in RTL (e.g., arrows) unless they represent "Right-to-left" scripts themselves.
- **Passage View**: Features a sticky header for progress tracking and a dedicated side-panel for vocabulary definitions.
- **Exercise Blocks**: Drag-and-drop targets must have a dashed 2px border in an inactive state, turning solid and tinted when an item is hovered over them.
- **Assessment Cards**: Feature a large "Score" display using `display` typography, with a progress ring showing the percentage of completion.
- **Analytics Charts**: Use a simplified palette—Primary for the main data line, and `neutral-surface` for grid lines. Avoid excessive labels; use tooltips for precise data.
- **Input Fields**: Must include clear `:focus` states using a 2px `primary-color` ring to meet accessibility focus-visible requirements.