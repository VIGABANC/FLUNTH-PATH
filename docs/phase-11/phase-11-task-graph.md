# Phase 11 Dependency-Aware Task Graph

Generated: 2026-07-03

## Gate Order

1. Step 0 audit: establish stable baseline, current counts and route/schema gaps.
2. Step 1 official discovery: verify approved official URLs and reject unofficial sources.
3. Step 2 rights review: mark all official sources as reference-only and define copied-content blocks.
4. Step 3 factual extraction: normalize variants, skills, timings, question counts, scoring structures and public resource URLs.
5. Step 4 coverage matrix: map facts to current repo modules and destination tables.
6. Step 5 schema/API extension: add missing normalized metadata/provenance/assets/variant tables and typed safe DTO APIs.
7. Step 6 renderers: extend reusable IELTS renderers to all required subtypes and task families.
8. Step 7 exam engine: preserve locked mode, add resume/idempotency polish and durable content lookup.
9. Step 8 original content bank: generate deterministic original batches, validate, similarity-check and review.
10. Step 9 original assets: create original audio/visual asset metadata, transcripts, alt text and long descriptions.
11. Step 10 import: transactionally import approved records into the correct Prisma tables and block duplicates.
12. Step 11 learner systems: write learning events, weak spots, daily plan tasks, mistake-bank entries and progress DTOs.
13. Step 12 admin management: expose IELTS admin pages/APIs through existing Phase 10 RBAC and audit controls.
14. Step 13 Playwright verification: expand browser/device matrix and validate learner/admin flows.
15. Step 14 final content audit: verify counts, provenance, answer rules, routes, rights and no official content copying.
16. Step 15 finalization: produce reports, disable acquisition commands and create final checkpoint.

## Conflict Resolution

- Current architecture is Next.js App Router + Supabase Auth + Prisma/PostgreSQL; Phase 11 must extend that architecture.
- Current `IeltsMockTest` / `IeltsMockAttempt` rows are legacy compatibility records. New imported IELTS content must use normalized `ielts_tests`, `ielts_test_versions`, `ielts_sections`, `ielts_tasks`, `ielts_questions`, `ielts_answer_rules`, attempt/result/progress tables and new metadata tables where required.
- Existing writing and speaking systems are reused for IELTS Writing/Speaking assessment. No parallel AI assessment architecture will be created.
- Official IELTS pages are reference-only; all learner-facing practice content must be original FluentPath content.
