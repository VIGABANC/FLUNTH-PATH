# Current C4 Diagrams

## System Context

```mermaid
C4Context
  title System Context - FluentPath Current State
  Person(learner, "Learner", "Studies English, completes CEFR practice, IELTS practice, writing, speaking, reading, listening and reviews.")
  Person(admin, "Administrator / Editor / Reviewer", "Manages roles, content review, imports, prompts, models and audit views.")
  System(fluentpath, "FluentPath", "Next.js English-learning and IELTS practice platform with unofficial CEFR/IELTS estimates.")
  System_Ext(supabaseAuth, "Supabase Auth", "Email/password, Google OAuth, password reset and session identity.")
  System_Ext(postgres, "PostgreSQL", "Prisma-backed learner, content, attempt, analytics, admin and audit records.")
  System_Ext(storage, "Supabase Storage", "Private speaking recordings and generated/listening audio objects.")
  System_Ext(gemini, "Gemini API", "Server-side grammar, reading, writing, speaking and tutor AI features when configured.")
  System_Ext(tts, "Azure Speech / Windows SAPI", "Optional audio generation for listening seed assets.")

  Rel(learner, fluentpath, "Uses public, auth and learner learning flows", "HTTPS")
  Rel(admin, fluentpath, "Uses protected admin console", "HTTPS")
  Rel(fluentpath, supabaseAuth, "Validates sessions and auth users", "Supabase SSR client")
  Rel(fluentpath, postgres, "Reads and writes application data", "Prisma + pg adapter")
  Rel(fluentpath, storage, "Uploads and signs private media server-side", "Supabase service role helper")
  Rel(fluentpath, gemini, "Requests structured AI feedback/explanations", "HTTPS")
  Rel(fluentpath, tts, "Generates optional audio assets via scripts", "Script/HTTPS/local provider")
```

## Container View

```mermaid
C4Container
  title Container View - FluentPath Current State
  Person(learner, "Learner")
  Person(admin, "Administrator / Editor / Reviewer")

  System_Boundary(app, "FluentPath") {
    Container(web, "Next.js App Router Web App", "Next.js 16, React 19, TypeScript", "Public pages, auth pages, learner shell, admin shell, server components, server actions and route handlers.")
    Container(proxy, "Next Proxy", "src/proxy.ts + Supabase SSR", "Refreshes session cookies and redirects unauthenticated protected routes.")
    Container(domain, "Domain Modules", "TypeScript modules", "Placement, grammar, vocabulary/FSRS, reading, writing, listening, speaking, IELTS, analytics, tutor and admin policies.")
    Container(aiBoundary, "AI Boundary", "Gemini SDK + Zod schemas", "Server-only prompt construction, structured validation and provider-unavailable fallback paths.")
    Container(scripts, "Local Scripts", "tsx scripts", "Seed, validate and optionally generate/upload Phase 7 listening audio.")
  }

  System_Ext(supabaseAuth, "Supabase Auth", "Identity provider")
  ContainerDb(db, "PostgreSQL Database", "Prisma schema", "115 models and 41 enums for learner, content, attempt, analytics, tutor and admin data.")
  ContainerDb(objectStorage, "Supabase Storage", "Object storage", "Private media paths and signed playback URLs.")
  System_Ext(gemini, "Gemini API", "AI model provider")
  System_Ext(tts, "Azure Speech / Windows SAPI", "Optional TTS providers")

  Rel(learner, web, "Uses", "HTTPS")
  Rel(admin, web, "Uses", "HTTPS")
  Rel(web, proxy, "Routes protected requests through")
  Rel(proxy, supabaseAuth, "Reads/refreshes user session")
  Rel(web, domain, "Calls server modules/actions")
  Rel(domain, db, "Reads/writes records", "Prisma")
  Rel(domain, objectStorage, "Uploads/signs private media", "Supabase service role")
  Rel(aiBoundary, gemini, "Calls model when configured", "HTTPS")
  Rel(domain, aiBoundary, "Requests AI feedback/tutor replies")
  Rel(scripts, tts, "Generates audio", "HTTPS/local")
  Rel(scripts, objectStorage, "Uploads audio assets", "Supabase client")
```

## Notes

Observed:

- These diagrams are current-state diagrams, not target architecture.
- The architecture is a modular monolith in one Next.js application.
- Deployment topology is unknown beyond local Next.js build/start and the use of Supabase/PostgreSQL external services.
- CI/CD was not detected by the adaptive discovery script or repository file scan.
