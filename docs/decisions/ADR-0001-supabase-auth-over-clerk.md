# ADR-0001. Supabase Auth over Clerk

- Status: Accepted
- Date: 2026-07-02

## Context and problem

The original phase materials mention Clerk in places, but the current FluentPath repository is implemented around Supabase Auth. The app needs email/password authentication, Google OAuth, password recovery, server-side session checks in Next.js App Router, authenticated user IDs for Prisma-owned learner records, and protected admin/learner route boundaries.

## Decision drivers

- Keep authentication checks server-side for protected pages, server actions and route handlers.
- Preserve one stable authenticated `user.id` that can be used as the owner key for Prisma records.
- Support email/password, Google OAuth, password reset and session refresh in the current Next.js 16 App Router architecture.
- Avoid introducing a second identity provider after Supabase Auth has already been integrated.
- Keep provider-specific wording in old phase docs adaptable to the repository's actual architecture.

## Considered options

1. Continue with Supabase Auth. Use `@supabase/ssr` for server-side session handling, `auth.getUser()` for protected server logic, and Supabase identity IDs as Prisma owner IDs.
2. Migrate to Clerk. Replace current Supabase auth surfaces and reconcile Clerk user IDs with existing Prisma rows.
3. Implement custom authentication. Own credentials, sessions, OAuth and password reset directly inside the app.

## Decision

Continue with Supabase Auth. It is already integrated in middleware, auth pages, server actions and API routes, and it preserves the current user ownership model without an identity migration.

## Consequences

### Positive

- The current auth implementation aligns with `src/lib/supabase/*`, `src/proxy.ts`, and protected route/server-action patterns.
- Supabase user IDs can remain the primary owner key for learner records, IELTS attempts, writing submissions and private media.
- Google OAuth and password recovery remain available through the existing provider.
- The app avoids a risky migration of authenticated users and learner data.

### Negative

- Phase documents that mention Clerk require explicit provider adaptation when planning new work.
- Role and permission claims are not currently modeled as rich JWT custom claims; some checks depend on database profile/role reads.
- Supabase service-role operations, especially storage, must remain carefully isolated server-side.

## Risks

- If FluentPath later needs organization-level identity governance, SSO/SAML or advanced B2B tenancy features beyond current Supabase usage, this decision may need review.
- If database role checks in middleware become a performance bottleneck, roles may need to move into custom claims or a cached authorization layer.

## Validation

- Revisit before any multi-tenant organization rollout, enterprise SSO requirement, or major identity migration.
- Validate continuously by testing direct access to protected learner/admin routes and cross-user data isolation.

## Links

- `README.md` stack and provider note.
- `src/lib/supabase/server.ts`
- `src/lib/supabase/middleware.ts`
- `src/app/(auth)/*`
- `src/lib/admin/phase10-server.ts`
