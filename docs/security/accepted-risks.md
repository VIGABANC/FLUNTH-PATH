# Accepted Security Risks

Date: 2026-07-03

| ID | Severity | Decision | Rationale | Follow-up trigger |
|---|---|---|---|---|
| SEC-002 | Medium | Accept for current gate with follow-up | Admin audit persistence was hardened, but complete Prisma-backed Phase 10 workflow migration is larger than the final verification gate. | Implement dedicated migration and route tests before production admin rollout. |
| SEC-003-R | Low/Medium hardening | Accept staged CSP hardening | Current CSP/header set is materially better than baseline and compatible with current Next.js rendering. Strict nonce/SRI CSP requires deployment-level design. | Add CSP report-only telemetry in staging. |
| SEC-004 | Medium | Accept for current gate with follow-up | Highest-risk tutor/upload paths now use shared limiting, but all high-cost evaluator routes should converge on it. | Before enabling production-scale AI usage. |
| SEC-005 | Medium | Accept dependency risk | `npm audit --audit-level=high` passes. Remaining fixes require force/downgrade/breaking paths. | Re-run audit after compatible Next.js/Prisma releases. |
| SEC-006 | Low | Accept for current gate with cleanup | Production route import guard is tested. The legacy helper remains as technical debt. | Remove or isolate in test-only utilities. |

No accepted risk is a confirmed unresolved Critical or High security issue.
