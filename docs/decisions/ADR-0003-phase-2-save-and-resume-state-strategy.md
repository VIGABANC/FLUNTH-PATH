# ADR-0003. Phase 2 Save and Resume State Strategy

- Status: Accepted
- Date: 2026-07-02

## Context and problem

Placement is an early learner-critical flow. Learners may leave the page, lose network connectivity or retry a question submission. The system must preserve progress, avoid duplicate answers, keep answer keys server-side and produce a reliable result from the exact version attempted.

## Decision drivers

- Persist placement progress beyond a single browser session.
- Keep placement answer keys off the client.
- Bind attempts to authenticated `user.id` and a specific `PlacementTestVersion`.
- Make repeated answer submissions safe.
- Preserve enough state to resume at the first unanswered question.

## Considered options

1. Database-backed attempts and responses. Store an in-progress `PlacementAttempt`, one `PlacementResponse` per question and query saved response IDs for resume.
2. Browser-only state. Store answers in local storage/session storage and submit all at the end.
3. Stateless attempt token. Encode progress in a signed token or encrypted client payload.

## Decision

Use database-backed placement save/resume with in-progress attempts and per-question response rows. This protects progress across devices/sessions and keeps authoritative state on the server.

## Consequences

### Positive

- Resume works by loading the user's current in-progress attempt and saved question IDs.
- The server can verify that a question belongs to the attempt version before accepting an answer.
- The `attemptId_questionId` uniqueness path makes answer submit retries idempotent.
- Completion can require every versioned question before scoring.

### Negative

- Every answer requires a server round trip and database write.
- In-progress attempt cleanup/expiry policy needs operational attention as usage grows.
- The current UI still needs explicit browser coverage for network interruption and leave/return flows.

## Risks

- If learners expect offline placement, server-backed immediate saves will not be enough.
- If placement versions change frequently, stale in-progress attempts need a clear product policy.
- If response writes fail silently, the learner could believe an answer was saved when it was not; UI error handling and tests must catch this.

## Validation

- Covered by deterministic Phase 2 unit tests for content/scoring and should be expanded with Playwright coverage for save/resume and interrupted save recovery.
- Revisit if offline mode becomes a requirement.

## Links

- `src/lib/placement/server.ts`
- `src/app/(dashboard)/placement/actions.ts`
- `src/app/(dashboard)/placement/test-client.tsx`
- `tests/phase2.test.ts`
- ADR-0004 for score evidence.
