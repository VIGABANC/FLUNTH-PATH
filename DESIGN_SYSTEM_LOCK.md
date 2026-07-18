# FluentPath Design System Lock

Generated in Stitch Step 0 and used as the single token source for all subsequent prompts.

## Brand

Calm, precise, trustworthy. "Engineered for results."

## Color Tokens

| Token | Light | Dark | Usage |
|---|---:|---:|---|
| color-bg-canvas | #F8FAFC | #0F172A | App/page background |
| color-bg-surface | #FFFFFF | #111827 | Cards, panels, inputs |
| color-bg-surface-muted | #F1F5F9 | #1F2937 | Secondary surfaces |
| color-text-primary | #0F172A | #F9FAFB | Primary text |
| color-text-secondary | #475569 | #CBD5E1 | Secondary text |
| color-border-subtle | #E2E8F0 | #334155 | Dividers, input borders |
| color-primary | #2563EB | #60A5FA | Primary actions, focus |
| color-primary-strong | #1D4ED8 | #93C5FD | Hover/active primary |
| color-success | #16A34A | #4ADE80 | Success states |
| color-warning | #D97706 | #FBBF24 | Warning states |
| color-error | #DC2626 | #F87171 | Error/destructive states |
| color-skeleton | #E5E7EB | #374151 | Skeleton loading pulse |

All normal body-text pairings target WCAG 2.1 AA contrast of 4.5:1 or better in both modes. Do not infer dark mode by inversion; use the explicit dark tokens above.

## Typography

Latin font stack: Hanken Grotesk, Inter, system-ui, sans-serif.

Arabic fallback stack: "Noto Sans Arabic", "IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif.

Scale:

| Token | Size / Line |
|---|---|
| text-h1 | 32px / 40px |
| text-h2 | 24px / 32px |
| text-h3 | 20px / 28px |
| text-body | 16px / 24px |
| text-small | 14px / 20px |
| text-caption | 12px / 16px |

## Spacing, Radius, Elevation

Spacing tokens: space-1 4px, space-2 8px, space-3 12px, space-4 16px, space-6 24px, space-8 32px, space-10 40px, space-12 48px.

Radius tokens: radius-sm 6px, radius-md 8px, radius-lg 12px.

Elevation: shadow-sm for subtle cards, shadow-md for popovers/modals, no heavy decorative shadows.

## Components

Touch targets: minimum 44x44px for every interactive component.

Focus ring: 2px solid color-primary with 2px offset on every button, input, select, tab, card action, chip, and icon-only control.

Buttons: primary, secondary, destructive, ghost/icon. Every icon-only button must include an aria-label in the generated design notes.

Inputs: default, hover, focus, disabled, invalid/error with explicit helper text.

Cards: default, hover/focus if clickable, selected, disabled.

## States

Skeleton loading: use reserved layout space with color-skeleton light/dark pulse for cards and lists; do not use only a spinner.

Empty state: centered or section-level icon, concise neutral copy, optional secondary CTA, color-text-secondary.

Error state: warning/error icon, high-contrast message, recovery CTA such as "Retry".

## RTL

Arabic/RTL is first-class. Use logical start/end spacing and alignment in all layouts, not left/right assumptions. RTL variants must mirror layout structure while preserving readable component order.
