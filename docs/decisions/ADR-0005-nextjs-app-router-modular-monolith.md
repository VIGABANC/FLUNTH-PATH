# ADR-0005. Next.js App Router modular monolith

- Status: Accepted
- Date: 2026-07-02

## Context and problem

FluentPath currently ships public pages, auth flows, learner tools, admin tools and API route handlers from one Next.js App Router application. The system has many domains, but the repository does not show separate deployable services or independent data ownership boundaries.

## Decision drivers

- Keep delivery simple while the product is still evolving through phase-based implementation.
- Reuse shared authentication, authorization, Prisma access, UI components and domain modules.
- Avoid distributed-system overhead before there is evidence of separate scaling or team ownership needs.
- Keep server-side rendering, server actions and route handlers close to learner-facing screens.

## Considered options

1. Continue as a Next.js App Router modular monolith. Keep modules separated by domain folders and server-side boundaries inside one deployable app.
2. Split into frontend plus standalone API service. Move API/domain logic to a separate backend process.
3. Decompose into microservices by phase or skill area. Give placement, IELTS, content, analytics and AI operations separate services.

## Decision

Continue with a Next.js App Router modular monolith. The current repository and team context favor one deployable application with strong internal module boundaries over premature service decomposition.

## Consequences

### Positive

- Shared types, UI, auth, Prisma and domain code stay easy to coordinate.
- Feature work can move quickly without cross-service contracts for every change.
- Deployment and local development remain simpler than a multi-service architecture.

### Negative

- The application can become too broad unless module ownership and architecture docs are maintained.
- Scaling one hot path independently is harder than with separate services.
- A bug in shared infrastructure can affect multiple learning modules.

## Risks

- If different teams begin owning independent domains, merge and deployment coordination may become painful.
- If AI/audio jobs become long-running or resource-heavy, background workers may need to be separated from request handling.

## Validation

- Revisit if deployment frequency, team structure or runtime load shows that independent services would reduce risk.
- Maintain a route/module map and ADR set as phases evolve.

## Links

- `src/app/**`
- `src/app/api/**`
- `src/lib/**`
- `docs/architecture/FLUENTPATH_TECHNICAL_ARCHITECTURE_BLUEPRINT.md`
