---
name: FluentPath Design System
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#c7c4d8'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#918fa1'
  outline-variant: '#464555'
  surface-tint: '#c3c0ff'
  primary: '#c3c0ff'
  on-primary: '#1d00a5'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#4d44e3'
  secondary: '#c0c1ff'
  on-secondary: '#1000a9'
  secondary-container: '#3131c0'
  on-secondary-container: '#b0b2ff'
  tertiary: '#ffb695'
  on-tertiary: '#571f00'
  tertiary-container: '#a44100'
  on-tertiary-container: '#ffd2be'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#e1e0ff'
  secondary-fixed-dim: '#c0c1ff'
  on-secondary-fixed: '#07006c'
  on-secondary-fixed-variant: '#2f2ebe'
  tertiary-fixed: '#ffdbcc'
  tertiary-fixed-dim: '#ffb695'
  on-tertiary-fixed: '#351000'
  on-tertiary-fixed-variant: '#7b2f00'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  headline-xl:
    fontFamily: Hanken Grotesk
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 30px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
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
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  inline-start: logical
  inline-end: logical
  base-unit: 4px
  space-1: 0.25rem
  space-2: 0.5rem
  space-3: 0.75rem
  space-4: 1rem
  space-6: 1.5rem
  space-8: 2rem
  space-12: 3rem
  gutter: 1.5rem
  margin-mobile: 1rem
  margin-desktop: 2rem
---

## Brand & Style
The design system for FluentPath is built on a foundation of clarity, efficiency, and high-performance utility. It targets a professional audience that requires a focused, low-friction environment for navigating complex workflows. 

The visual style is **Corporate / Modern**, emphasizing a systematic approach to hierarchy and readability. It utilizes a restrained aesthetic with high-precision alignment and purposeful whitespace to reduce cognitive load. The emotional response is one of reliability and controlled intelligence, ensuring that the interface feels like a sophisticated tool rather than a decorative experience.

## Colors
The palette is optimized for a high-contrast dark mode environment, prioritizing eye comfort and legibility. 

- **Primary Indigo (#4f46e5):** Used for primary actions, active states, and critical wayfinding.
- **Surface & Navy:** The background architecture uses Deep Navy (#0f172a) for base layers and Slate (#1e293b) for elevated containers.
- **Contrast & Accessibility:** All text-on-background combinations must strictly adhere to a minimum 4.5:1 contrast ratio.
- **Functional Colors:** Success, Warning, and Error states are derived from the same saturation levels as the primary indigo to maintain a cohesive visual weight.

## Typography
The typographic hierarchy uses a multi-font approach to distinguish between content types. **Hanken Grotesk** provides a sharp, contemporary feel for headlines. **Inter** is utilized for body copy due to its exceptional legibility in systematic interfaces. **JetBrains Mono** is reserved for technical labels, metadata, and code-centric data points.

Scale is managed through a modular approach, ensuring that display sizes are reduced for mobile viewports to maintain a tight information density.

## Layout & Spacing
This design system utilizes a **fluid grid** model with strict 12-column subdivisions for desktop and 4-column for mobile. 

**RTL Compatibility:** All spacing tokens are defined using logical properties (e.g., `padding-inline-start` instead of `padding-left`). This ensures that the layout remains structurally sound when mirrored for RTL languages. 

The rhythm is based on a 4px baseline, with standard increments facilitating a clear visual hierarchy. Gutters remain consistent at 24px (1.5rem) on desktop to provide breathing room between dense data sets.

## Elevation & Depth
Depth is established through **Tonal Layers** rather than heavy shadows. In this dark-themed system:
- **Level 0 (Base):** Deep Navy (#0f172a).
- **Level 1 (Cards/Navigation):** Slate (#1e293b).
- **Level 2 (Modals/Popovers):** Slate (#334155).

Each level is reinforced with a **Low-contrast outline** (1px border at 10% white opacity) to ensure shape definition against the dark background. Shadows, when used for high-priority modals, are ultra-diffused with a 0% spread and a subtle indigo tint to maintain brand harmony.

## Shapes
The shape language is **Soft** and professional. This subtle rounding prevents the interface from feeling aggressive while maintaining the precision expected of a professional tool.

- **Standard Elements:** 0.25rem (4px) corner radius for buttons and inputs.
- **Containers:** 0.5rem (8px) corner radius for cards and panels.
- **Large Components:** 0.75rem (12px) for modals and main navigation blocks.

## Components
- **Buttons:** Primary buttons use the Indigo hex with white text. Ghost buttons use a subtle 1px border. All buttons feature a 4px radius and logical horizontal padding.
- **Inputs:** Fields are rendered with the Level 1 surface color and a subtle 1px border. Focus states use a 2px Indigo ring.
- **Cards:** Use Level 1 background with a 1px border. Content inside cards follows the logical spacing units for consistent internal padding.
- **Chips/Badges:** Small-scale labels using JetBrains Mono. Use low-opacity fills of the primary or functional colors to signify status without overwhelming the UI.
- **Lists:** High-density rows with subtle bottom borders and logical inline-start icons.
- **Navigation:** Vertical navigation utilizes active-state indicators on the "inline-start" edge to respect RTL/LTR flow.