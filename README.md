<div align="center">
  <img src="https://img.shields.io/badge/Next.js-16%20App%20Router-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-Prisma-336791?style=for-the-badge&logo=postgresql" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Gemini-AI-orange?style=for-the-badge&logo=google" alt="Gemini AI" />
  <img src="https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
</div>

<h1 align="center">FluentPath</h1>

<p align="center">
  <strong>A full-stack, AI-powered English learning platform covering CEFR A1–B2 and IELTS preparation.</strong>
</p>

> **Disclaimer:** All IELTS and CEFR results produced by FluentPath are unofficial practice estimates, not official certifications or exam scores.

---

## 📑 Table of Contents

- [✨ Features](#-features)
- [🛠️ Tech Stack](#-tech-stack)
- [🏗️ Project Structure](#-project-structure)
- [🧩 Architecture](#-architecture)
- [🗄️ Database Schema](#-database-schema)
- [🤖 AI Services](#-ai-services)
- [🔒 Security Model](#-security-model)
- [🚀 Getting Started](#-getting-started)
- [📜 Available Scripts](#-available-scripts)
- [🧪 Testing](#-testing)
- [📐 Architectural Decisions](#-architectural-decisions)

---

## ✨ Features

### 🔐 Authentication & Onboarding
- **Supabase Auth:** Email/password and Google OAuth sign-in.
- **Onboarding Wizard:** Captures learning goals, IELTS band targets, CEFR targets, translation languages (Arabic/French/Both), and study schedules.

### 🎯 Placement Test
- **Adaptive Diagnostic:** Versioned questions across Grammar, Vocabulary, and Reading (A1–B2).
- **Save-and-resume:** In-progress attempts persist across sessions.
- **Deterministic Scoring:** Provides per-skill CEFR estimates with detailed evidence and confidence levels.

### 📊 Dashboard
- **Daily Plan:** AI-generated task list with time estimates.
- **Skill Radar Chart:** Live CEFR estimates per skill.
- **Activity Stats:** Streak days, daily study targets, and IELTS band tracking.

### 🎓 Grammar Academy & Vocabulary Builder
- **Curriculum:** Courses → Modules → Lessons scoped by CEFR level.
- **Interactive Exercises:** Multiple Choice, Fill-in-the-Blank, Word Order, Sentence Rewrite, and more.
- **Vocabulary:** Rich word entries with CEFR level, IPA translations, collocations, synonyms, and theme tags.
- **Flashcards & Spaced Repetition:** Integrated `ts-fsrs` algorithm for scientifically-spaced review scheduling.

### 🎧 Reading, Listening, Writing & Speaking Labs
- **Reading:** Passages at A1–B2 with in-text word pop-ups, annotations, and bookmarks.
- **Listening:** Accessible audio player with varied activity types.
- **Writing:** TipTap rich-text editor, AI assessment via Gemini using IELTS public criteria, and auto-save.
- **Speaking:** Speech-to-text via Gemini, transcript correction, and IELTS/CEFR specific assessments.

### 📝 IELTS Centre & AI Tutor
- **Mock Exams:** Practice, Section Test, and Full Mock modes.
- **AI Tutor:** Standalone and in-lesson AI tutor providing context-aware explanations and grammar correction.
- **Mistake Bank:** Automatically collects errors from all modules for targeted review.

### ⚙️ Admin Panel
- **Role-based Access:** Content Editor, Reviewer, Administrator.
- **Content Management:** Manage IELTS content, vocabulary, and verbs.
- **AI-Ops Configuration:** Monitor provider status and usage logs.

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| **Framework** | Next.js 16 App Router |
| **Language** | TypeScript 5, React 19 |
| **Auth** | Supabase Auth (`@supabase/ssr`) |
| **Database** | PostgreSQL via Prisma 7 + `@prisma/adapter-pg` |
| **AI** | Google Gemini (`@google/generative-ai`) |
| **UI** | Tailwind CSS v4, Radix UI, Lucide React, Framer Motion |
| **Rich Text** | TipTap v3 |
| **Testing** | Vitest 4, Playwright |

---

## 🏗️ Project Structure

```text
FluentPath/
├── src/
│   ├── app/                # Next.js App Router (Admin, Auth, Dashboard, API)
│   ├── components/         # Reusable UI, Layout, and Feature components
│   ├── lib/                # Domain logic, AI evaluators, DB clients, Auth helpers
│   └── proxy.ts            # Session-aware route protection middleware
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seeds/              # Database seed scripts
├── decisions/              # Architecture Decision Records (ADRs)
├── design-system/          # UI audit and accessibility matrices
├── docs/                   # Architecture blueprints
├── e2e/                    # Playwright smoke tests
├── scripts/                # CI scanners and utility scripts
├── security/               # Threat models and hardening logs
└── tests/                  # Vitest unit/integration tests
```

---

## 🧩 Architecture

FluentPath is built as a **Next.js App Router modular monolith**. All public pages, auth flows, tools, and API route handlers are served from one deployable application. Module boundaries are strictly enforced.

- **Session Model:** `src/proxy.ts` ensures unauthenticated requests are redirected before hitting pages. Server components verify sessions via `supabase.auth.getUser()`.
- **AI Boundary:** Gemini calls are exclusively made server-side. API keys are never exposed to the client.

---

## 🤖 AI Services

All AI interactions use Google Gemini on the server-side, with structured output validation via Zod and built-in fallbacks.

- **Grammar Feedback:** `gemini-2.0-flash-exp`
- **Grammar Tutor:** `gemini-2.0-flash-exp`
- **Writing Assessment:** `gemini-1.5-pro` (IELTS or CEFR rubrics)
- **Speaking Transcription:** `gemini-1.5-flash`

---

## 🔒 Security Model

- **Server-Side Validation:** All protected routes validate Supabase sessions server-side.
- **Locked IELTS Exam Mode:** Answer keys are stripped before reaching the browser. Assistive tools (translations, grammar checks) are blocked server-side.
- **Content Security Policy (CSP):** Strict CSP configured in `next.config.ts`.
- **Secrets Management:** Keys like `SUPABASE_SERVICE_ROLE_KEY` and `GEMINI_API_KEY` are kept strictly on the server.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Supabase Project (PostgreSQL)
- Google Gemini API Key

### Installation

1. **Clone the repository & install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   *Edit `.env.local` with your Supabase and Gemini credentials.*

3. **Database setup:**
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   *The app will be available at `http://localhost:3000`.*

---

## 📜 Available Scripts

```bash
# Development & Build
npm run dev               # Start dev server
npm run build             # Production build
npm run start             # Start production server

# Code Quality
npm run lint              # ESLint
npm run typecheck         # TypeScript compilation check

# Database
npm run db:generate       # Generate Prisma client
npm run db:migrate        # Apply migrations
npm run db:seed           # Run seed script

# Testing
npm run test              # Run Vitest tests
npm run test:e2e          # Run Playwright tests
```

---

## 🧪 Testing

FluentPath uses **Vitest** for unit and integration testing (organized by phases in the `tests/` directory) and **Playwright** for end-to-end testing (`e2e/home.spec.ts`).

```bash
npm run test              # Run all Vitest tests
npm run test:e2e          # Run Playwright e2e tests
```

---

## 📐 Architectural Decisions

Key decisions are documented in the `decisions/` directory:

- **ADR-0001:** Use Supabase Auth to preserve user-ID ownership.
- **ADR-0002:** Prisma with `@prisma/adapter-pg`.
- **ADR-0005:** Next.js App Router modular monolith.
- **ADR-0006:** All AI provider calls must be server-side.
- **ADR-0007:** Server-enforced locked IELTS exam mode.

---
*Developed with focus on accessibility, robust security, and adaptive learning methodologies.*