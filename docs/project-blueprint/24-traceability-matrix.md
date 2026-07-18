# Traceability Matrix

| Requirement | Statement (short) | Architecture Element(s) | ADR(s) | Story/Test |
|---|---|---|---|---|
| BR-001 | FluentPath shall provide independent English-learning and IELTS-practice capabil | ARCH-WEB, ARCH-IELTS | ADR-S2-0001 | TEST-BUILD, TEST-UI-FINAL |
| UR-001 | A learner shall be able to register, sign in, recover access, sign out and manag | ARCH-AUTH, ARCH-WEB | ADR-S2-0002 | TEST-PLAYWRIGHT, TEST-SEC-AUTH |
| UR-002 | A learner shall be able to complete onboarding and placement to receive an unoff | ARCH-PLACEMENT, ARCH-DB | ADR-0003, ADR-0004 | TEST-PHASE2, TEST-TSC |
| UR-003 | A learner shall see a recommended next learning action based on available profil | ARCH-ANALYTICS, ARCH-PLACEMENT | ADR-S2-0001 | TEST-UI-FINAL |
| UR-004 | A learner shall practice grammar, vocabulary, reading, writing, listening, speak | ARCH-MODULES, ARCH-DB | ADR-S2-0001, ADR-S2-0003 | TEST-VITEST, TEST-SEC-ISOLATION |
| UR-005 | An authorized editor, reviewer or administrator shall manage content, source rig | ARCH-ADMIN | ADR-S2-0003, ADR-S2-0005 | TEST-PHASE10, TEST-SEC-ADMIN |
| FR-001 | The system shall implement registration, login, OAuth callback, password recover | ARCH-AUTH, ARCH-DB | ADR-S2-0002 | TEST-SEC-AUTH, TEST-PLAYWRIGHT |
| FR-002 | The system shall render versioned placement questions without answer keys and pe | ARCH-PLACEMENT, ARCH-DB | ADR-0003, ADR-0004 | TEST-PHASE2, TEST-TSC |
| FR-003 | The system shall provide versioned grammar lessons, deterministic fixed-answer s | ARCH-MODULES, ARCH-AI | ADR-0006 | TEST-PHASE3, TEST-SEC-AI |
| FR-004 | The system shall manage vocabulary, verbs, learner decks, flashcards, FSRS state | ARCH-MODULES, ARCH-DB | ADR-S2-0004 | TEST-PHASE4 |
| FR-005 | The system shall provide versioned reading passages, objective attempt scoring,  | ARCH-MODULES, ARCH-AI | ADR-0006, ADR-0007 | TEST-PHASE5, TEST-SEC-ISOLATION |
| FR-006 | The system shall provide writing tasks, durable drafts, immutable submissions, s | ARCH-MODULES, ARCH-AI, ARCH-DB | ADR-0006 | TEST-PHASE6, TEST-SEC-ISOLATION |
| FR-007 | The system shall provide listening attempts, speaking submissions, private audio | ARCH-MODULES, ARCH-STORAGE, ARCH-AI | ADR-0006 | TEST-PHASE7, TEST-SEC-STORAGE |
| FR-008 | The system shall provide IELTS practice content, persisted locked-mode attempts, | ARCH-IELTS, ARCH-DB | ADR-0007 | TEST-PHASE8, TEST-SEC-IELTS |
| FR-009 | The system shall ingest server-attributed learning events, compute evidence-base | ARCH-ANALYTICS, ARCH-AI | ADR-0006, ADR-S2-0003 | TEST-PHASE9, TEST-SEC-AI |
| FR-010 | The system shall enforce content editor, reviewer and administrator workflows fo | ARCH-ADMIN | ADR-S2-0003 | TEST-PHASE10, TEST-SEC-ADMIN |
| FR-011 | The system shall support admin-mediated content import into reviewable drafts wi | ARCH-ADMIN | ADR-S2-0005 | TEST-PHASE10 |
| DR-001 | Private learner records shall store and query the authenticated application user | ARCH-DB, ARCH-AUTH | ADR-S2-0002, ADR-S2-0003 | TEST-SEC-ISOLATION |
| DR-002 | Published learning content shall retain version, source, rights and editorial re | ARCH-DB, ARCH-ADMIN | ADR-S2-0005 | TEST-PHASE10 |
| DR-003 | Assessment attempts and submissions shall keep immutable content version referen | ARCH-DB, ARCH-MODULES, ARCH-IELTS | ADR-S2-0003 | TEST-VITEST |
| DR-004 | Audit events, learning events and Tutor history that affect release evidence or  | ARCH-ANALYTICS, ARCH-ADMIN, ARCH-DB | ADR-S2-0003 | TEST-SEC-AUDIT, TEST-PHASE9, TEST-PHASE10 |
| SEC-001 | Every private page action and API route shall validate the Supabase user on the  | ARCH-AUTH, ARCH-WEB | ADR-S2-0002 | TEST-SEC-AUTH |
| SEC-002 | Private learner data routes shall prevent one authenticated user from reading, m | ARCH-AUTH, ARCH-DB | ADR-S2-0002, ADR-S2-0003 | TEST-SEC-ISOLATION |
| SEC-003 | Admin, editor and reviewer actions shall be authorized by server-side role polic | ARCH-ADMIN | ADR-S2-0003 | TEST-SEC-ADMIN, TEST-PHASE10 |
| SEC-004 | AI-assisted features shall constrain prompt context, validate structured outputs | ARCH-AI, ARCH-IELTS | ADR-0006, ADR-0007 | TEST-SEC-AI, TEST-SEC-IELTS |
| SEC-005 | Source import and publication workflows shall reject unsafe content, unresolved  | ARCH-ADMIN | ADR-S2-0005 | TEST-PHASE10, TEST-SEC-ADMIN |
| SEC-006 | Private recordings and audio assets shall be stored and served through server-si | ARCH-STORAGE, ARCH-AUTH | ADR-S2-0003 | TEST-SEC-STORAGE |
| NFR-001 | Learner and admin interfaces shall meet WCAG 2.2 AA checks required by the final | ARCH-WEB | ADR-S2-0001 | TEST-UI-FINAL |
| NFR-002 | Interfaces shall support mobile, tablet, desktop, dark mode, reduced motion and  | ARCH-WEB | ADR-S2-0001 | TEST-UI-FINAL |
| NFR-003 | The final UI verification shall target Core Web Vitals thresholds from the maste | ARCH-WEB | ADR-S2-0001 | TEST-PERFORMANCE |
| OPS-001 | Server secrets shall be loaded from environment variables and never exposed in b | ARCH-WEB, ARCH-STORAGE, ARCH-AI | ADR-0006 | TEST-SEC-SECRETS |
| OPS-002 | Database migration verification shall include generated SQL, non-destructive sta | ARCH-DB | ADR-S2-0003 | TEST-PRISMA |
| OPS-003 | Security-relevant and admin-relevant actions shall record enough evidence for tr | ARCH-ADMIN, ARCH-DB | ADR-S2-0003 | TEST-SEC-AUDIT |
| INT-001 | The target architecture shall use Supabase Auth and Supabase Storage as the obse | ARCH-AUTH, ARCH-STORAGE | ADR-S2-0002 | TEST-SEC-AUTH, TEST-SEC-STORAGE |
| INT-002 | AI features shall call provider modules from the server and preserve provider, m | ARCH-AI | ADR-0006 | TEST-SEC-AI |
| INT-003 | Listening audio generation shall remain an optional script/provider path while r | ARCH-STORAGE, ARCH-MODULES | ADR-S2-0003 | TEST-PHASE7, TEST-SEC-STORAGE |
| CON-001 | The target blueprint is constrained to Next.js 16 App Router, Supabase Auth, Pri | ARCH-WEB, ARCH-AUTH, ARCH-DB | ADR-S2-0001, ADR-S2-0002, ADR-S2-0003 | TEST-BUILD |
| ASM-001 | Source acquisition is assumed to be admin-mediated one-time import rather than p | ARCH-ADMIN | ADR-S2-0005 | TEST-PHASE10 |
| RSK-001 | The project has a current release risk because standalone TypeScript validation  | ARCH-WEB | ADR-S2-0001 | TEST-TSC |

Generated from `blueprint-manifest.json` by `scripts/generate_traceability_matrix.py`. Regenerate rather than hand-edit this file.
