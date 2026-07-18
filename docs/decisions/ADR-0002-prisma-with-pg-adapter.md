# ADR-0002. Prisma with pg adapter

- Status: Accepted
- Date: 2026-07-02

## Context and problem

FluentPath has a broad relational domain: learner profiles, preferences, roles, placement tests, attempts, responses, CEFR profiles, daily plans, vocabulary, flashcards, writing submissions, audio assets, IELTS attempts, analytics events, weak spots and admin content versions. The project uses Prisma 7 with `@prisma/adapter-pg` and a PostgreSQL connection URL.

## Decision drivers

- Support a large relational schema with typed queries and migrations.
- Use PostgreSQL as the durable system of record for sensitive learner and practice data.
- Work with Prisma 7's adapter-based PostgreSQL client initialization.
- Keep database access server-side through Next.js route handlers, server actions and server components.
- Avoid exposing database credentials or service-role secrets to browser code.

## Considered options

1. Prisma 7 with `@prisma/adapter-pg`. Keep the current adapter-backed Prisma client in `src/lib/prisma.ts`.
2. Direct `pg` queries. Use SQL manually for all server-side persistence.
3. Supabase client data access only. Use Supabase APIs instead of Prisma for domain persistence.

## Decision

Use Prisma 7 with `@prisma/adapter-pg` for application persistence. This matches the current code and gives typed access to the large relational domain while using PostgreSQL as the durable store.

## Consequences

### Positive

- Prisma schema becomes the central model of learner, content, attempt, assessment, analytics and admin data.
- The adapter-backed client fits Prisma 7 and the current `DATABASE_URL` setup.
- Typed queries reduce accidental field mistakes in server actions and route handlers.
- The global Prisma client reuse pattern avoids excessive client creation during development.

### Negative

- Prisma schema changes require disciplined migration/status checks before deployment.
- Some flexible snapshots, such as IELTS attempt answers/results JSON, require version discipline beyond static table columns.
- Serverless/runtime connection behavior must be monitored because database pooling and adapter configuration are environment-sensitive.

## Risks

- If the schema grows without bounded module ownership, migrations and generated types can become hard to reason about.
- If runtime connection limits are hit, pooling or deployment architecture may need revision.
- If Supabase Row Level Security is expected to enforce all authorization, Prisma direct server access must be paired with explicit server-side ownership checks.

## Validation

- Run `npx prisma validate` and non-destructive migration/status checks before deployments.
- Revisit if connection limits, migration failures, or cross-user authorization bugs appear.

## Links

- `package.json`
- `prisma/schema.prisma`
- `prisma.config.ts`
- `src/lib/prisma.ts`
- ADR-0001 for identity ownership.
