# Architecture Decision Records

This file records Step 2 ADR-style decisions without deleting the existing `decisions/ADR-0001` through `ADR-0007` files.

## ADR-S2-0001 - Continue Next.js Modular Monolith

Status: Accepted

Context:

The repository already uses Next.js 16 App Router, route handlers, server actions, Prisma and Supabase Auth. The target must preserve existing business logic while resolving durability and release-gate gaps.

Decision drivers:

- FR-001 through FR-011
- SEC-001 through SEC-006
- OPS-001 through OPS-003

Considered options:

- Next.js modular monolith.
- Next.js plus separate worker/API services.
- Microservices by learning domain.

Decision:

Continue the modular monolith. Add stricter module boundaries and durability rules before considering service splits.

Consequences:

- Positive: smallest migration, simplest deployment, easiest review.
- Negative: module boundaries are social/code discipline, not process isolation.

Validation:

Revisit if long-running import/AI jobs block request latency or independent team ownership emerges.

## ADR-S2-0002 - Supabase Auth Is Canonical

Status: Accepted

Context:

Original materials mention Clerk and Lovable provider wording, but current source and ADR-0001 use Supabase Auth.

Decision:

Keep Supabase Auth as the canonical identity provider for the current target.

Consequences:

- Positive: preserves current user IDs and auth code.
- Negative: phase/spec documents that mention Clerk must stay explicitly superseded.

Validation:

Step 3 and Step 9 verify session lifecycle, OAuth paths and server-side authorization.

## ADR-S2-0003 - Prisma/PostgreSQL Is Canonical Persistence

Status: Accepted

Context:

The app has a large Prisma schema, migration SQL and a passing migration-status check in the local environment.

Decision:

Use PostgreSQL through Prisma for durable application state. Process memory may not be authoritative for production state.

Consequences:

- Positive: one data model and migration system.
- Negative: in-process Phase 9/10 helpers require reconciliation.

Validation:

Step 6 hardening and Step 7 reconciliation classify each in-process store as cache, test helper, accepted risk or required persistence work.

## ADR-S2-0004 - FSRS Is Canonical Flashcard Scheduling

Status: Accepted

Context:

The current codebase uses `ts-fsrs`, FSRS schema/state and FSRS UI copy. SM-2 is not observed.

Decision:

Use FSRS as the flashcard scheduling algorithm.

Consequences:

- Positive: aligns with implementation and tests.
- Negative: any old SM-2 references must be treated as stale.

Validation:

Phase 4 tests and release tests verify server-owned scheduling and immutable review logs.

## ADR-S2-0005 - Source Acquisition Is Admin-Mediated Import, Not Permanent Crawling

Status: Accepted

Context:

The master plan references Firecrawl and one-time acquisition. The repository has admin import/review code but no Firecrawl dependency.

Decision:

Target a one-time/admin-mediated import, staging, rights-review and publication workflow. External crawling is out of scope until separately approved.

Consequences:

- Positive: reduces SSRF, rights and operational risk.
- Negative: automated source discovery is deferred.

Validation:

Security steps verify import validation, URL handling if added, rights review and publication gates.
