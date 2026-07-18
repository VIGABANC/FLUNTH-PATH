# Dashboard Page Override

- Optimize for repeated scanning, not marketing.
- Use a dense grid: learning path, daily plan, skill estimates, activity.
- Every metric includes source or confidence context.
- Charts require a textual summary and no color-only series meaning.
- Daily plan tasks use stable row height and checked/unchecked icon plus text.
- If placement is incomplete, placement CTA is visible but not visually louder than all learning content.
- Mobile order: daily plan, next action, skill summary, path, activity.

## Step 5 Implementation Notes

- Desktop and mobile navigation now expose active page state through `aria-current="page"` and visible tokenized active styling.
- `src/components/dashboard/skill-radar.tsx` now includes an accessible text summary for the chart.
- Shared loading/error boundaries cover dashboard route-group transitions and recovery.
