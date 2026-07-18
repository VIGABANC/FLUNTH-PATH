# Implementation Roadmap

## Epics

| Epic | Title | Requirements |
|---|---|---|
| EPIC-001 | Foundation and auth hardening | BR-001, FR-001, SEC-001, SEC-002, OPS-001 |
| EPIC-002 | Placement and learning plan correctness | UR-002, FR-002, DR-001, DR-003 |
| EPIC-003 | Learning module completion | UR-004, FR-003, FR-004, FR-005, FR-006, FR-007 |
| EPIC-004 | IELTS integrity | FR-008, SEC-004, DR-003 |
| EPIC-005 | Analytics and Tutor evidence pipeline | FR-009, DR-004, SEC-004 |
| EPIC-006 | Admin, editorial and source rights | UR-005, FR-010, FR-011, SEC-003, SEC-005 |
| EPIC-007 | Release readiness | NFR-001, NFR-002, NFR-003, OPS-002, OPS-003, RSK-001 |

## Ordered Roadmap

1. Fix current typecheck failure in `tests/components/PlacementTestClient.test.tsx`.
2. Complete baseline threat model and security audit.
3. Establish design system and UI audit.
4. Implement UI/state/accessibility refinements without replacing real data.
5. Resolve confirmed security findings, prioritizing cross-user isolation and durable admin/audit state.
6. Reconcile implementation against this blueprint.
7. Run final UI/UX, accessibility, performance and RTL verification.
8. Run final security verification and release gate.

## Story Set

| Story | Summary | Requirement IDs |
|---|---|---|
| STORY-001 | As a learner, I can authenticate and manage profile/preferences without another user seeing my data. | UR-001, FR-001, SEC-001, SEC-002 |
| STORY-002 | As a learner, I can complete placement and receive an unofficial evidence-backed plan. | UR-002, FR-002, DR-003 |
| STORY-003 | As a learner, I can study across grammar, vocabulary, reading, writing, listening and speaking with durable progress. | UR-004, FR-003, FR-004, FR-005, FR-006, FR-007 |
| STORY-004 | As an IELTS candidate, I can run locked mock practice with server-owned scoring rules. | FR-008, SEC-004 |
| STORY-005 | As a learner, I can view analytics and ask the Tutor using controlled context. | FR-009, DR-004, SEC-004 |
| STORY-006 | As an editor/reviewer/admin, I can manage reviewed content and AI operations through role-checked workflows. | UR-005, FR-010, FR-011, SEC-003, SEC-005 |
| STORY-007 | As an operator, I can verify migration, rollback, observability and release evidence. | OPS-002, OPS-003, RSK-001 |

Generated traceability lives in `24-traceability-matrix.md`.
