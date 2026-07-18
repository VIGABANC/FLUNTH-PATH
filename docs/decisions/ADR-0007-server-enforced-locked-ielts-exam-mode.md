# ADR-0007. Server-enforced locked IELTS exam mode

- Status: Accepted
- Date: 2026-07-02

## Context and problem

Locked IELTS mock mode must prevent FluentPath assistance during exam attempts and protect score integrity. The browser can hide UI tools, but it cannot be trusted to enforce all restrictions or supply final scores for skills requiring human/AI assessment.

## Decision drivers

- Block FluentPath tutor, translation, dictionary, grammar correction, answer feedback and model answers during locked attempts.
- Strip answer keys before exam content reaches the browser.
- Persist autosave state and final submissions by authenticated user ownership.
- Score Listening and Reading deterministically server-side.
- Reject browser-supplied Writing/Speaking scores in locked mode.
- State that FluentPath results are unofficial practice estimates.

## Considered options

1. Server-enforced locked mode. Store a locked flag on the attempt, block assistance routes, strip answer keys and enforce submit rules server-side.
2. Client-only locked mode. Hide assistance UI and rely on client state.
3. External proctoring/secure browser. Require a specialized locked-down environment.

## Decision

Use server-enforced locked mode within FluentPath. The server owns attempt state, assistance policy, answer-key stripping, autosave/submit ownership checks and scoring rules, while acknowledging that external browser extensions cannot be fully controlled.

## Consequences

### Positive

- Direct API calls cannot use FluentPath assistance against locked attempts.
- The browser does not receive answer keys.
- Locked mode result submission cannot inject Writing/Speaking bands from the browser.
- The implementation fits current Next.js route handlers and Prisma persistence.

### Negative

- This is an integrity mode, not a full proctored exam environment.
- External tools outside FluentPath cannot be technically blocked by the app.
- IELTS attempt snapshots stored as JSON require version discipline for future migrations.

## Risks

- If product messaging overstates locked mode, learners may infer official/proctored validity.
- If assistance guard checks are missed on a future route, locked mode could leak help.
- If client timers drift, server-side expiration/submission behavior must remain authoritative.

## Validation

- Test locked assistance blocks, stripped answer keys, autosave recovery, timer expiry and browser-supplied-score rejection.
- Revisit if FluentPath ever needs formal proctoring or high-stakes certification.

## Links

- `src/lib/ielts/exam-policy.ts`
- `src/lib/ielts/attempt-store.ts`
- `src/lib/ielts/scoring.ts`
- `src/lib/ielts/phase8-content.ts`
- `src/app/api/ielts/attempts/route.ts`
- `src/app/api/ielts/attempts/[id]/route.ts`
- `src/app/api/ielts/attempts/[id]/submit/route.ts`
