# ADR-0004. Phase 2 Deterministic Score Evidence

- Status: Accepted
- Date: 2026-07-02

## Context and problem

Placement results influence a learner's starting level, daily plan and confidence in FluentPath. The score must be reproducible, explainable and grounded in the exact answered content version. It must not infer unmeasured skills or depend on AI/model variability.

## Decision drivers

- Deterministically score fixed placement questions.
- Persist confidence, evidence count, weak concepts and skill estimates.
- Mark unmeasured skills as `not_assessed` instead of fabricating estimates.
- Keep answer keys server-side while still enabling learner-facing result evidence.
- Create stable inputs for daily plan generation and later analytics.

## Considered options

1. Deterministic server-side scoring. Normalize answers, compare against server-owned keys and persist score evidence.
2. AI-assisted placement scoring. Ask an AI model to infer placement level from answers and self-assessment.
3. Self-assessment-only placement. Let learners choose their starting level and skip scored evidence.

## Decision

Use deterministic server-side scoring for fixed placement questions, and persist structured evidence with explicit `not_assessed` states. This makes placement reproducible and safe to use as the initial learning signal.

## Consequences

### Positive

- Score outcomes are reproducible from stored responses and answer keys.
- Learner results include confidence and evidence count rather than a false precision score.
- Daily plan generation can use persisted CEFR skill profile data.
- Tests can assert exact scores and `not_assessed` behavior.

### Negative

- Placement can only estimate skills covered by fixed questions; Listening, Writing and Speaking require later modules.
- Deterministic scoring is less flexible for open-ended answers.
- Versioned answer keys and acceptable-answer lists must be maintained carefully.

## Risks

- Poorly calibrated question content could produce misleading level estimates even if scoring is deterministic.
- If acceptable answer variants are incomplete, learners may be marked wrong despite demonstrating the target concept.
- If future question types become open-ended, a separate validated assessment strategy will be needed.

## Validation

- Unit tests currently verify original versioned content, answer normalization, evidence count and `not_assessed` status.
- Revisit after collecting enough placement-to-module outcome data to recalibrate difficulty and confidence rules.

## Links

- `src/lib/placement/scoring.ts`
- `src/lib/placement/content.ts`
- `src/app/(dashboard)/placement/actions.ts`
- `tests/phase2.test.ts`
- ADR-0003 for persisted save/resume.
