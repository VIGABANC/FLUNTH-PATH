# ADR-0006. Keep AI provider calls server-side

- Status: Accepted
- Date: 2026-07-02

## Context and problem

FluentPath uses Gemini-backed features for grammar feedback, reading lookup fallback, writing assessment, speaking assessment and tutor explanations. AI calls may include learner text, transcripts, weak spots, mistakes or controlled learning context. Provider keys and private prompts must not be exposed to the browser.

## Decision drivers

- Protect `GEMINI_API_KEY` and any future paid-model configuration from browser access.
- Keep prompt construction, context selection, safety constraints and schema validation under server control.
- Avoid sending unrelated personal data to AI providers.
- Prevent locked-test answer reveal and unofficial score misrepresentation.
- Persist AI outcomes and fallback notices consistently.

## Considered options

1. Server-side AI calls only. Route handlers and server modules call Gemini and validate/store results.
2. Browser-side AI calls. The client calls model APIs directly with a public or user-provided key.
3. Dedicated AI gateway service. A separate service owns prompts, model routing, rate limits and cost logs.

## Decision

Keep AI provider calls server-side in the current app. This protects secrets and lets FluentPath enforce controlled context, locked-test restrictions, structured output validation and persistence.

## Consequences

### Positive

- Secrets and private prompts stay server-side.
- AI responses can be validated, constrained and persisted before reaching the learner.
- Tutor and assessment flows can share guardrails around locked tests and unofficial estimates.

### Negative

- Next.js request handlers carry AI latency unless background processing is introduced.
- Cost/rate limiting must be implemented server-side rather than delegated to the browser.
- A future multi-provider architecture may require a stronger AI operations layer.

## Risks

- Prompt injection or overly broad context selection could still leak sensitive information if server-side guards are weak.
- Long-running assessment calls may exceed hosting limits.
- Model behavior changes can break structured-output assumptions.

## Validation

- Keep Zod/schema validation around AI outputs where required.
- Test prompt injection, locked-test answer requests and cross-user data isolation.
- Revisit if model traffic or cost requires a dedicated AI gateway.

## Links

- `src/lib/grammar/ai.ts`
- `src/lib/writing/writing-evaluator.ts`
- `src/lib/speaking/speaking-evaluator.ts`
- `src/lib/analytics/tutor.ts`
- `src/app/api/reading/lookup/route.ts`
- `src/app/api/tutor/chat/route.ts`
