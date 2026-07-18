# Phase 11 One-Time Workspace

This directory contains the controlled one-time Phase 11 workspace required by the implementation contract.

Directories:

- `audit`: repository and database evidence.
- `discovery`: approved official URL catalogue and rights decisions.
- `extraction`: factual, reference-only normalized structures.
- `normalization`: schema-normalized manifests.
- `generation`: original FluentPath content generation batches.
- `validation`: schema, answer-key, duplicate and similarity checks.
- `import`: safe reproducible import scripts.
- `verification`: route, browser, security and content-integrity checks.
- `reports`: generated Phase 11 reports.

No permanent scraper, crawler, scheduler or monitor is allowed here. External acquisition commands are disabled after the final import because no Firecrawl tool or recurring acquisition integration is present in the repository. The preserved scripts are local, explicit, one-time import/report commands only.
