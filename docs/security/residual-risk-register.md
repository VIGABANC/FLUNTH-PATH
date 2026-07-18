# Step 6 Residual Risk Register

Date: 2026-07-03

| ID | Finding | Status | Residual risk | Required follow-up |
|---|---|---|---|---|
| RR-SEC-002-A | SEC-002 | Partially fixed | Phase 10 content, user and AI ops state still use process-local maps. | Plan and implement Prisma-backed workflow migration with rollback tests. |
| RR-SEC-003-A | SEC-003 | Accepted staged hardening | CSP uses compatible `unsafe-inline` instead of nonce/SRI strict CSP. | Add CSP reporting, tune violations and move toward nonce or SRI policy when deployment constraints are known. |
| RR-SEC-004-A | SEC-004 | Partially fixed | Durable rate limiting uses `aiUsageLog` when available and memory fallback otherwise; not all high-cost AI routes are covered. | Apply shared limiter to reading AI action, writing evaluation and speaking assessment routes; verify distributed behavior in staging. |
| RR-SEC-005-A | SEC-005 | Accepted risk | 5 moderate npm advisories remain; npm suggested fixes are breaking/downgrade paths. | Recheck after compatible Next/Prisma releases; keep `npm audit --audit-level=high` passing for release gate. |
| RR-SEC-006-A | SEC-006 | Partially fixed | Legacy IELTS Map-backed helpers remain exported even though production routes are guarded by tests. | Remove or move legacy helpers to test-only utilities. |

No confirmed unresolved Critical or High security finding remains after Step 6.
