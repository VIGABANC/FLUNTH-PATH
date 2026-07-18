# FluentPath – Source Code Structure

> **Architecture**: Next.js 15 App Router — Modular Monolith (see ADR-0005)
> Frontend and backend live in the same repository but are clearly separated by folder convention.

---

## 📁 `src/` Directory Map

```
src/
├── STRUCTURE.md             ← You are here
│
├── app/                     ← Next.js App Router root
│   │
│   ├── (auth)/              ── [FRONTEND] Authentication pages
│   │   ├── login/           ← Login page
│   │   ├── register/        ← Registration page
│   │   ├── forgot-password/ ← Forgot password page
│   │   ├── reset-password/  ← Reset password page
│   │   ├── onboarding/      ← New user onboarding
│   │   └── actions.ts       ← Server Actions for auth forms
│   │
│   ├── (dashboard)/         ── [FRONTEND] Authenticated user dashboard
│   │   ├── dashboard/       ← Main dashboard
│   │   ├── academy/         ← Learning academy hub
│   │   ├── vocabulary/      ← Vocabulary trainer
│   │   ├── ielts/           ← IELTS practice hub
│   │   ├── listening/       ← Listening exercises
│   │   ├── reading/         ← Reading exercises
│   │   ├── speaking/        ← Speaking exercises
│   │   ├── ai-tutor/        ← AI tutor chat
│   │   ├── placement/       ← Placement test
│   │   ├── analytics/       ← User analytics
│   │   ├── achievements/    ← Badges & achievements
│   │   ├── mistakes/        ← Mistake tracker
│   │   ├── profile/         ← User profile
│   │   └── settings/        ← Account settings
│   │
│   ├── (admin)/             ── [FRONTEND] Admin panel (protected)
│   │   └── admin/           ← Admin dashboard & controls
│   │
│   ├── about/               ── [FRONTEND] Public marketing: About page
│   ├── features/            ── [FRONTEND] Public marketing: Features page
│   ├── levels/              ── [FRONTEND] Public marketing: Levels info
│   ├── privacy/             ── [FRONTEND] Legal: Privacy policy
│   ├── terms/               ── [FRONTEND] Legal: Terms of service
│   ├── writing/             ── [FRONTEND] Public writing info page
│   │
│   ├── api/                 ── [BACKEND] REST API route handlers
│   │   ├── academy/         ← Academy content & progress APIs
│   │   ├── admin/           ← Admin management APIs
│   │   ├── analytics/       ← User analytics APIs
│   │   ├── ielts/           ← IELTS test & scoring APIs
│   │   ├── listening/       ← Listening exercise APIs
│   │   ├── reading/         ← Reading exercise APIs
│   │   ├── speaking/        ← Speaking evaluation APIs
│   │   ├── tutor/           ← AI tutor APIs (server-side AI boundary)
│   │   └── writing/         ← Writing evaluation APIs
│   │
│   ├── auth/                ── [BACKEND] Supabase auth callback handlers
│   │
│   ├── globals.css          ← Global CSS / design tokens
│   ├── layout.tsx           ← Root layout (providers, fonts)
│   ├── page.tsx             ← Landing page
│   ├── loading.tsx          ← Root loading UI
│   └── error.tsx            ← Root error boundary
│
├── components/              ── [FRONTEND] Reusable React components
│   ├── ui/                  ← Shadcn/Radix UI primitives (Button, Card, Dialog…)
│   ├── layout/              ← Shell, Navbar, Sidebar, Footer
│   ├── public/              ← Landing page sections (Hero, Features, Pricing…)
│   ├── dashboard/           ← Dashboard-specific components
│   ├── ielts/               ← IELTS exam components
│   ├── listening/           ← Listening exercise components
│   ├── reading/             ← Reading passage components
│   ├── speaking/            ← Speaking recorder & feedback
│   ├── writing/             ← Writing editor & evaluation
│   ├── vocabulary/          ← Vocabulary cards & trainer
│   ├── grammar/             ← Grammar exercise components
│   ├── analytics/           ← Chart & analytics components
│   ├── tutor/               ← AI tutor chat UI
│   ├── admin/               ← Admin panel components
│   ├── academy/             ← Academy lesson components
│   ├── mode-toggle.tsx      ← Dark/light mode toggle
│   └── theme-provider.tsx   ← Theme context provider
│
└── lib/                     ── [BACKEND / SHARED] Server-side logic & utilities
    ├── prisma.ts             ← Prisma DB client singleton
    ├── auth.ts               ← Auth helper functions
    ├── utils.ts              ← General utility functions
    ├── security/             ← Security middleware & validators
    ├── supabase/             ← Supabase server/client/middleware clients
    ├── analytics/            ← Analytics event helpers
    ├── admin/                ← Admin-specific server logic
    ├── ielts/                ← IELTS scoring & content logic
    ├── listening/            ← Listening content helpers
    ├── reading/              ← Reading content helpers
    ├── speaking/             ← Speaking evaluation helpers
    ├── writing/              ← Writing evaluation helpers
    ├── grammar/              ← Grammar rule helpers
    ├── placement/            ← Placement test logic
    ├── vocabulary.ts         ← Vocabulary data & helpers
    ├── flashcards.ts         ← Flashcard SRS logic
    ├── flashcard-utils.ts    ← Flashcard utility helpers
    ├── flashcard-proposals.ts← AI flashcard proposal logic
    ├── daily-plan-generator.ts← Daily study plan AI logic
    ├── verb-tenses.ts        ← Verb tense data
    ├── user-profile.ts       ← User profile helpers
    └── audit.ts              ← Audit trail helpers
```

---

## 🔀 Data Flow

```
Browser
  │
  ▼
[FRONTEND] src/app/(dashboard)/ + src/components/
  │  (React Server Components + Client Components)
  │
  ├──→ [BACKEND] src/app/api/         (REST endpoints via fetch)
  ├──→ [BACKEND] src/app/(auth)/actions.ts  (Server Actions)
  │
  ▼
[BACKEND] src/lib/
  ├── Prisma ORM → PostgreSQL (Supabase)
  ├── Supabase Auth → Row-Level Security
  └── AI Provider (server-side only, per ADR-0006)
```

---

## 📌 Key Conventions

| Convention | Rule |
|-----------|------|
| **AI calls** | Server-side only — never in Client Components (ADR-0006) |
| **Auth** | Supabase Auth + Prisma Postgres Adapter (ADR-0001, ADR-0002) |
| **State** | URL-based save/resume for IELTS exams (ADR-0003) |
| **Scores** | Deterministic, evidence-based scoring (ADR-0004) |
| **Exam mode** | Server-enforced locked mode for IELTS (ADR-0007) |
| **Routing** | Next.js App Router — route groups `(auth)`, `(dashboard)`, `(admin)` |
