# Responsive, Dark Mode and RTL Matrix

Date: 2026-07-03

## Browser Routes

| Route | Purpose | Result |
|---|---|---|
| `/` | Public homepage and main navigation | PASS |
| `/features` | Public feature grid/content | PASS |
| `/levels` | Public CEFR level content | PASS |
| `/login` | Authentication entry | PASS |
| `/reading` | Protected route behavior | PASS |

## Viewports

| Viewport | Size | Evidence | Result |
|---|---:|---|---|
| Small phone | 375x667 | No horizontal overflow, labels present, body text rendered | PASS |
| Large phone | 430x932 | No horizontal overflow, labels present, body text rendered | PASS |
| Tablet | 768x1024 | No horizontal overflow, labels present, body text rendered | PASS |
| Desktop | 1440x900 | No horizontal overflow, labels present, body text rendered | PASS |

## Theme And Direction Checks

| Check | Evidence | Result |
|---|---|---|
| Light mode | Default public routes render with light semantic tokens | PASS |
| Dark mode | `html.dark` computes background `rgb(15, 23, 42)` and foreground `rgb(248, 250, 252)` | PASS |
| Arabic RTL | Forced `dir="rtl"` and Arabic sample rendered without horizontal overflow | PASS |
| Reduced motion | Browser media query for reduced motion was honored during viewport probes | PASS |

## Notes

- The Step 8 dark-mode defect was fixed by bridging FluentPath semantic tokens into Tailwind CSS 4 `--color-*` variables for dark mode.
- No tested route produced horizontal overflow at the required mobile, tablet or desktop widths.
- Protected-route verification confirmed unauthenticated users are not shown learner content directly.
