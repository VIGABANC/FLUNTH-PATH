# Frontend Performance Report

Date: 2026-07-03

## Build Evidence

| Command | Result |
|---|---|
| `npm run build` | PASS |
| Static pages generated | 63 |
| Middleware size | 38.6 kB first load JS |

The production build completed successfully after the Step 8 dark-theme token fix. Route output showed public routes and app routes compiling without frontend build regressions.

## Browser Timing Probe

Local Playwright probes were run against the development server on:

- 375x667
- 430x932
- 768x1024
- 1440x900

Initial development-server route loads included compile overhead around 4 seconds for first-hit public routes. Subsequent route probes were generally around 1 second in the local dev environment. These timings are useful for regression spotting but are not a replacement for production Lighthouse or field Core Web Vitals.

## Performance Risk Review

| Area | Evidence | Result |
|---|---|---|
| Build completion | Production build passed | PASS |
| Layout stability | Stable dimensions added in Step 5 for nav, states and charts; no viewport overflow found | PASS |
| Motion | Reduced-motion CSS limits transition/animation impact | PASS |
| Dark mode | Token-level fix avoids duplicate component-specific dark styles | PASS |
| Critical rendering | No blocking frontend error found in tested public routes | PASS |

## Limitations

- Lighthouse is not installed in this repository and was not installed silently.
- No production deployment URL or real-user monitoring data was available.
- Authenticated high-data dashboards were not measured with seeded production-sized data.

## Result

No confirmed critical frontend performance issue remains unresolved for the local release gate.
