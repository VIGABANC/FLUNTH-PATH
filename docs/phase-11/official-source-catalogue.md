# Phase 11 Official Source Catalogue

Generated: 2026-07-03

## Discovery Method

Firecrawl Search/Map/Scrape/Crawl/Interact was required by the Phase 11 contract but is not installed or callable in this session. Discovery therefore used direct public-source verification of official IELTS pages. This is recorded as a tooling limitation, not as Firecrawl evidence.

## Approved URLs

| Source ID | URL | Purpose | Decision |
| --- | --- | --- | --- |
| `ielts-test-types` | `https://ielts.org/take-a-test/test-types` | Variant relationship facts | Approved, reference-only |
| `ielts-academic-test` | `https://ielts.org/take-a-test/test-types/ielts-academic-test` | Academic timing and skill facts | Approved, reference-only |
| `ielts-general-training-test` | `https://ielts.org/take-a-test/test-types/ielts-general-training-test` | General Training relationship facts | Approved, reference-only |
| `ielts-listening-format` | `https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-listening` | Listening parts/questions/question-type names | Approved, reference-only |
| `ielts-scoring-detail` | `https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail` | Overall rounding and objective scoring structure | Approved, reference-only |
| `ielts-writing-resources` | `https://ielts.org/take-a-test/preparation-resources/writing-test-resources` | Writing criterion names and task weighting facts | Approved, reference-only |
| `ielts-online` | `https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-online` | Academic online delivery metadata | Approved, reference-only |
| `ielts-ukvi` | `https://ielts.org/take-a-test/test-types/ielts-tests-for-uk-visas-and-immigration` | UKVI and Life Skills level metadata | Approved, reference-only |
| `ielts-life-skills-format` | `https://ielts.org/take-a-test/test-types/ielts-tests-for-uk-visas-and-immigration/ielts-life-skills-test/life-skills-test-format-in-detail` | Life Skills format metadata | Approved, reference-only |
| `ielts-preparation-resources` | `https://ielts.org/take-a-test/preparation-resources` | Official resource URL metadata | Approved, reference-only |
| `ielts-sample-questions` | `https://ielts.org/take-a-test/preparation-resources/sample-test-questions` | Official sample-resource URL metadata only | Approved, reference-only |
| `ielts-copyright` | `https://ielts.org/legal/ielts-copyright-and-trade-mark-statement` | Rights and copyright decision evidence | Approved, reference-only |

## Rejected Source Categories

- Unofficial IELTS preparation blogs and copied question banks.
- Commercial Cambridge IELTS books or redistributed PDFs.
- Paid resources, access-controlled pages, CAPTCHAs or pages requiring circumvention.
- Official sample questions, official passages, official audio, official visual tasks, model answers and examiner comments as source content.

## Gate

Step 1 gate: PASS WITH FIRECRAWL TOOL LIMITATION.

The official URL catalogue is complete enough for the implementation facts in scope and deduplicated in `IELTS_OFFICIAL_FACTS_INVENTORY.json`.
