# FluentPath Design System Master

Date: 2026-07-02
Step: 4 - Design-system foundation
Skill: ui-ux-pro-max

## Retrieval Rule

When building or reviewing a page, read this file first. Then check `design-system/pages/[page-name].md`.
If a page override exists, it supersedes this master only for that page. Otherwise this master is authoritative.

The generated ui-ux-pro-max evidence is preserved at `design-system/fluentpath/MASTER.md`; this root file is the project-specific canonical version tuned to repository evidence and the Step 2 blueprint.

## Product Posture

FluentPath is a mature education SaaS for adult English learners, CEFR A1-B2 progression, unofficial IELTS practice, bilingual/RTL support and privacy-aware AI assistance.

The interface should feel:

- calm, academic and work-focused;
- dense enough for repeated learning workflows;
- encouraging without becoming childish;
- multilingual and direction-aware;
- explicit about unofficial practice estimates and safety boundaries.

Avoid:

- oversized marketing composition inside the app;
- decorative nested card stacks;
- emoji as structural icons;
- one-hue purple/blue dominance;
- color-only CEFR/status meaning;
- raw gradients as the main page identity.

## Stack Source Of Truth

Repository evidence overrides the Step 4 default stack note. FluentPath currently uses Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Radix/shadcn-style primitives, Recharts, Tiptap and Lucide.

## Color Tokens

Use semantic tokens in implementation. Raw Tailwind color families are allowed only inside token definitions, data visualizations with documented palettes, or legacy areas being actively refactored.

### Light Theme

| Token | Hex | Use |
|---|---|---|
| `--fp-bg` | `#F8FAFC` | App canvas |
| `--fp-surface` | `#FFFFFF` | Panels, forms, dialogs |
| `--fp-surface-muted` | `#F1F5F9` | Quiet bands, table hover |
| `--fp-text` | `#0F172A` | Primary text |
| `--fp-text-muted` | `#475569` | Secondary text |
| `--fp-border` | `#CBD5E1` | Borders and dividers |
| `--fp-primary` | `#4F46E5` | Primary actions, active nav |
| `--fp-primary-ink` | `#FFFFFF` | Text on primary |
| `--fp-secondary` | `#0D9488` | Progress, skill support |
| `--fp-accent` | `#B45309` | IELTS/warning highlights |
| `--fp-success` | `#15803D` | Success states |
| `--fp-danger` | `#B91C1C` | Errors/destructive states |
| `--fp-info` | `#0369A1` | Reading/help info |
| `--fp-focus` | `#4F46E5` | Focus ring |

### Dark Theme

| Token | Hex | Use |
|---|---|---|
| `--fp-bg` | `#0F172A` | App canvas |
| `--fp-surface` | `#172033` | Panels, forms, dialogs |
| `--fp-surface-muted` | `#1E293B` | Quiet bands, table hover |
| `--fp-text` | `#F8FAFC` | Primary text |
| `--fp-text-muted` | `#CBD5E1` | Secondary text |
| `--fp-border` | `#334155` | Borders and dividers |
| `--fp-primary` | `#818CF8` | Primary actions, active nav |
| `--fp-primary-ink` | `#111827` | Text on primary |
| `--fp-secondary` | `#2DD4BF` | Progress, skill support |
| `--fp-accent` | `#FBBF24` | IELTS/warning highlights |
| `--fp-success` | `#4ADE80` | Success states |
| `--fp-danger` | `#F87171` | Errors/destructive states |
| `--fp-info` | `#38BDF8` | Reading/help info |
| `--fp-focus` | `#A5B4FC` | Focus ring |

## Typography

Keep current production font loading until Step 5 explicitly updates it. Use system/Geist for Latin UI and add Arabic-capable fallback where mixed Arabic text appears.

| Token | Value |
|---|---|
| Display | 40/48, weight 700, tracking 0 |
| Page title | 30/38, weight 700, tracking 0 |
| Section title | 20/28, weight 650, tracking 0 |
| Panel title | 16/24, weight 650, tracking 0 |
| Body | 15/24, weight 400 |
| Dense body | 14/22, weight 400 |
| Caption | 12/18, weight 500 |
| Data | tabular numbers where comparing metrics |

Rules:

- Do not scale font size with viewport width.
- Letter spacing is 0 except small uppercase labels, where max `0.04em` is allowed.
- Arabic text uses `dir="rtl"`, right alignment where reading prose, and a font stack including `"Noto Sans Arabic"`.

## Spacing And Sizing

Use a 4px base with 8px rhythm.

| Token | Value | Use |
|---|---:|---|
| `space-1` | 4px | icon/text nudge |
| `space-2` | 8px | compact inline gap |
| `space-3` | 12px | dense controls |
| `space-4` | 16px | default component padding |
| `space-5` | 20px | form groups |
| `space-6` | 24px | panels |
| `space-8` | 32px | page sections |
| `space-10` | 40px | large app header blocks |
| `space-12` | 48px | landing/public sections |

Stable dimensions:

- Icon buttons: 40x40 minimum, 44x44 preferred on touch surfaces.
- Mobile bottom nav items: minimum height 48.
- Tables: use fixed action column widths when actions are predictable.
- Learning/IELTS question navigation chips: square 40 or 44.
- Charts: fixed min-height 224 with textual summary fallback.

## Radius, Border, Elevation

| Token | Value | Use |
|---|---:|---|
| `radius-sm` | 4px | badges, table controls |
| `radius-md` | 8px | buttons, inputs, cards |
| `radius-lg` | 12px | dialogs, large panels |
| `radius-xl` | 16px max | special media/hero objects only |

Rules:

- Repeated cards use 8px radius unless legacy page is not yet refactored.
- Do not place cards inside cards. Use section bands or unframed grid layouts around repeated item cards.
- Borders are preferred over heavy shadows in app surfaces.
- Shadow scale: `sm` for cards, `md` for popovers/dialogs, no `2xl` in repeated app surfaces.

## Motion

| Token | Value |
|---|---|
| Fast | 120ms |
| Default | 180ms |
| Slow | 240ms |
| Easing | `cubic-bezier(0.2, 0, 0, 1)` |

Rules:

- Respect `prefers-reduced-motion`; disable non-essential slides, bounces and hover translations.
- Use opacity/color/border changes for hover. Avoid scale/translate on repeated lists.
- Loading skeletons may pulse only if reduced-motion is not requested.

## Interaction States

- Focus: visible 2px ring using focus token plus 2px offset.
- Hover: subtle surface or border change; no layout shift.
- Pressed: slightly darker surface or `translateY(0)` reset if legacy hover lift exists.
- Selected: icon + text + tokenized border/fill; not color alone.
- Disabled: semantic `disabled`, opacity reduction, no click handler side effects.
- Error: `role="alert"` for form or async errors, near the affected control when possible.
- Busy: button keeps stable width; icon may spin with reduced-motion fallback text.

## CEFR Visual Language

CEFR states must use label, order and icon/pattern, not color alone.

| Level | Label Support | Accent |
|---|---|---|
| A1 | "Starter" | green |
| A2 | "Builder" | teal |
| B1 | "Independent" | indigo |
| B2 | "Upper-intermediate" | amber |

Rules:

- Show the CEFR code text in every badge.
- Use progress position, step number or short descriptor alongside color.
- Do not reuse CEFR colors for destructive/success semantics in the same component.

## Mixed Direction And Language

- App chrome remains LTR unless the whole interface locale switches.
- Arabic snippets use `dir="rtl"` and `lang="ar"`.
- French snippets use `lang="fr"`.
- Avoid embedding Arabic in left-aligned metric rows without isolating it in its own block.
- Use logical CSS where possible: `ms/me`, `ps/pe`, `start/end`.
- In mixed English/Arabic cards, keep labels LTR and content direction-specific.

## Charts And Progress

- Every chart has a textual summary near it.
- Use Recharts through an accessible wrapper where possible.
- Series colors use primary, secondary, accent, danger and info tokens.
- Do not rely on color alone: add labels, legends, patterns or marker shapes.
- Axis text must meet contrast and remain readable at 375px.
- Progress bars include text value or aria-valuetext.

## Icons

- Use Lucide icons, matching the current repo.
- Icon size defaults: 16 in dense controls, 20 in nav/actions, 24 in feature cards.
- No emoji as structural icons.
- One icon style per component layer: outline Lucide for navigation and controls.
- Decorative icons are `aria-hidden`; meaningful icon-only controls need `aria-label`.

## Navigation

Desktop:

- Persistent left sidebar for learner app.
- Admin uses denser sidebar with role/status context.
- Active nav must be visually and semantically clear; add `aria-current="page"` in Step 5.

Tablet:

- Sidebar can collapse or switch to top/rail navigation.
- Main content max-widths prevent edge-to-edge long-form text.

Mobile:

- Bottom nav is limited to core destinations.
- Content has bottom padding to avoid overlap with fixed nav.
- Secondary destinations move into settings/more.

## Reusable States

Loading:

- Use skeletons for content lists and stable button busy states for actions.
- Avoid blank screens and infinite spinners without text.

Empty:

- State what is empty, why it may be empty, and the next action.

Error:

- Use `role="alert"` and a retry action where recovery is possible.

Offline:

- Preserve current content if available and show "Retry" or "Save locally" where relevant.

Unauthorized:

- Explain the session/permission issue and provide a route back to sign-in or dashboard.

Unsaved changes:

- Writing and admin editing surfaces must show save state and warn before destructive navigation.

## Implementation Rules For Step 5

- Prefer existing `Button`, `Input`, `Label` and Radix/shadcn-style primitives.
- Add missing shared components only when they remove repeated state or style logic.
- Replace raw color families with tokens while preserving meaning.
- Do not change server-side business logic while refactoring UI.
- Verify mobile 375px, tablet 768px, desktop 1440px, dark mode and Arabic RTL samples.
