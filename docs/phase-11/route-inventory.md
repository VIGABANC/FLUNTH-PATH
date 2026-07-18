# Phase 11 Route Inventory

Generated: 2026-07-04

## Learner Routes

- `/ielts`: IELTS centre landing and dashboard entry.
- `/ielts/exam/[slug]`: timed exam/practice route with autosave/resume integration.
- `/writing/[id]`: existing writing workspace reused by Phase 11 writing tasks.
- `/speaking/[slug]`: existing speaking studio reused by Phase 11 speaking sets.

## IELTS APIs

- `GET /api/ielts/catalog`: public IELTS metadata catalogue.
- `GET /api/ielts/content`: IELTS content payload route.
- `GET /api/ielts/dashboard`: learner IELTS readiness, weak question types and available normalized tests.
- `POST /api/ielts/attempts`: start/resume attempt.
- `GET/PATCH /api/ielts/attempts/[id]`: attempt state and autosave.
- `POST /api/ielts/attempts/[id]/submit`: server-side scoring, submission and learner progress sync.
- `GET /api/ielts/results/[attemptId]`: owned result retrieval.
- `POST /api/ielts/assist`: assistance route; exam policy blocks assistance during locked attempts.

## Admin Routes

- `/admin/ielts`: Phase 11 IELTS content inventory and workflow.
- `GET/POST /api/admin/ielts/catalog`: official metadata catalogue and one-time import.
- `GET/PATCH /api/admin/ielts/content`: IELTS inventory, review, publish, archive and rollback workflow.

## Build Evidence

`npm run build` on 2026-07-04 included all routes above.
