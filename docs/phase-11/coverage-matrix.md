# Phase 11 Coverage Matrix

Generated: 2026-07-03

## Variant Coverage

| Requirement | Current State | Destination | Priority |
| --- | --- | --- | --- |
| Academic | Partial in Phase 8 TypeScript content, 1 mock | `ielts_variants`, `ielts_tests`, route `/ielts/academic` | P0 |
| General Training | Partial in Phase 8 TypeScript content, 1 mock | `ielts_variants`, `ielts_tests`, route `/ielts/general-training` | P0 |
| UKVI Academic/GT metadata | Missing | `ielts_variants`, `ielts_public_resources`, route `/ielts/ukvi` | P0 |
| Life Skills A1/A2/B1 | Missing | `ielts_variants`, pass/fail Life Skills content, route `/ielts/life-skills` | P0 |

## Schema Coverage

| Destination | Current State | Action |
| --- | --- | --- |
| `official_resources` | Missing | Add model/table. |
| `content_sources` | Exists but tied to `GrammarLesson` only | Extend with global source/provenance models instead of overloading grammar-only model. |
| `source_versions` | Missing | Add model/table. |
| `rights_records` | Missing | Add model/table. |
| `content_provenance` | Missing | Add model/table. |
| `ielts_variants` | Missing | Add model/table. |
| `ielts_delivery_modes` | Missing | Add model/table. |
| `ielts_skill_formats` | Missing | Add model/table. |
| `ielts_question_types` | Missing | Add model/table. |
| `ielts_scoring_rules` | Missing | Add model/table. |
| `ielts_public_resources` | Missing | Add model/table. |
| `ielts_tests` through `ielts_results` | Present but empty | Import approved generated records. |
| `ielts_audio_assets`, `ielts_transcripts`, `ielts_visual_assets` | Missing as IELTS-specific tables | Add model/tables linked to IELTS tasks or existing assets. |
| `ielts_skill_estimates` | Missing as separate table | Add model/table or persist through `IeltsResult.resultJson`; Phase 11 requires table-like destination, so add normalized model. |

## Renderer Coverage

| Area | Current State | Action |
| --- | --- | --- |
| Listening types | Broad renderer covers many, but one-answer vs multi-answer and plan/map/diagram variants are collapsed | Add explicit subtype metadata and renderer branches. |
| Academic Reading | Broad renderer covers many, missing matching information as explicit type | Extend enum/type and renderer. |
| General Training Reading | Uses same renderer, missing content bank | Generate original GT reading content and tag source text genre. |
| Academic Writing Task 1 | Writing Coach exists, no complete generated prompt bank or visual assets | Generate original prompt bank and visual metadata. |
| GT Writing Task 1 | Writing Coach exists, no complete generated letter bank | Generate original letter prompt bank. |
| Writing Task 2 | Writing Coach exists, partial tasks only | Generate required prompt count and connect assessment. |
| Speaking Parts 1-3 | Speaking Studio exists, partial IELTS modes only | Generate required speaking sets and route IELTS practice. |

## Learner/Admin Coverage

| Requirement | Current State | Action |
| --- | --- | --- |
| Locked exam mode | Implemented for Phase 8 mocks | Preserve and adapt to durable imported content. |
| Save/resume | Autosave exists; route always starts by slug | Add resume lookup and result route. |
| Objective scoring | Implemented for in-code content | Extend to imported answer rules. |
| Progress/analytics | Generic systems exist; IELTS integration incomplete | Write learning events, weak spots and readiness snapshots. |
| Admin IELTS management | Missing | Add admin pages and APIs using Phase 10 RBAC/audit. |

## Gate

Step 4 gate: PASS.

Every identified gap has a destination and priority. Step 5 can begin with schema/API extension.
