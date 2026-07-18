# Phase 11 Database Documentation

Generated: 2026-07-04

## Schema

Phase 11 extends the existing Prisma/PostgreSQL schema rather than adding a parallel IELTS store.

Primary normalized tables:

- `official_resources`, `source_versions`, `rights_records`
- `content_provenance`
- `ielts_variants`, `ielts_delivery_modes`, `ielts_skill_formats`, `ielts_question_types`, `ielts_scoring_rules`, `ielts_public_resources`
- `ielts_tests`, `ielts_test_versions`, `ielts_sections`, `ielts_tasks`, `ielts_questions`, `ielts_answer_rules`
- `ielts_audio_assets`, `ielts_transcripts`, `ielts_visual_assets`
- `ielts_attempts`, `ielts_section_attempts`, `ielts_responses`, `ielts_results`, `ielts_skill_estimates`, `ielts_readiness_snapshots`
- Existing `writing_tasks`, `speaking_tasks`, `learning_events`, `daily_plans`, `weak_spots`

## Migrations

- `0001_initial`
- `20260703104635_phase11_ielts_catalog`

`npx prisma migrate status` passed on 2026-07-04 with the configured database up to date.

## Imported Counts

- `ielts_tests`: 638
- `ielts_test_versions`: 638
- `ielts_sections`: 698
- `ielts_tasks`: 994
- `ielts_questions`: 5,620
- `ielts_answer_rules`: 5,620
- Phase 11 `writing_tasks`: 110
- Phase 11 `speaking_tasks`: 30
- `ielts_audio_assets`: 20
- `ielts_visual_assets`: 30
- Phase 11 `content_provenance`: 829

## Integrity Rules

- Objective answer keys are stored server-side.
- Public learner content must not expose answer keys before submission.
- All published generated records require provenance and rights metadata.
- Life Skills practice remains separate from IELTS 1-9 band scoring.
