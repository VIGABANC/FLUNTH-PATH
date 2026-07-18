# IELTS Import Report

Generated: 2026-07-03

## Import Scope

Phase 11 official metadata catalogue import only. This import stores reference-only official IELTS factual metadata and provenance; it does not import official questions, passages, audio, visuals, model answers, examiner comments or protected descriptor text.

## Command

```bash
npx tsx scripts/phase-11-one-time/import/import-official-catalog.ts
```

## Result

Status: PASS

Records upserted or created:

| Table | Count |
| --- | ---: |
| `official_resources` | 11 |
| `source_versions` | 11 |
| `rights_records` | 11 |
| `ielts_variants` | 7 |
| `ielts_delivery_modes` | 10 |
| `ielts_skill_formats` | 22 |
| `ielts_question_types` | 27 |
| `ielts_scoring_rules` | 22 |
| `ielts_public_resources` | 21 |

## Skipped and Rejected Records

- Firecrawl-origin records: skipped because Firecrawl tools were unavailable.
- Official full-text/sample content: rejected by rights policy.
- Unofficial websites and copied practice banks: rejected by source policy.

## Errors

- First import attempt failed before commit because Prisma's default interactive transaction timeout expired.
- Second attempt failed before commit with a child FK failure in the long mixed transaction.
- The import function was corrected to use bounded parent and child transactions with a 30 second timeout.
- Final rerun passed and the database counts match the expected official metadata manifest.

## Generated Content Import

Command:

```bash
npx tsx scripts/phase-11-one-time/import/import-generated-content.ts
```

The first generated-content import run timed out after 600 seconds with a partial import. The importer was updated to bulk insert sections, tasks, questions and answer rules, and to repair incomplete generated versions only when no learner attempts reference them. The final resumed run completed successfully.

Final verification command:

```bash
npx tsx scripts/phase-11-one-time/reports/report-generated-content-counts.ts
```

Final database counts:

| Domain | Count |
| --- | ---: |
| `ielts_tests` | 638 |
| `ielts_test_versions` | 638 |
| `ielts_sections` | 698 |
| `ielts_tasks` | 994 |
| `ielts_questions` | 5,620 |
| `ielts_answer_rules` | 5,620 |
| Phase 11 `writing_tasks` | 110 |
| Phase 11 `speaking_tasks` | 30 |
| `ielts_audio_assets` | 20 |
| `ielts_transcripts` | 20 |
| `ielts_visual_assets` | 30 |
| Phase 11 `content_provenance` | 829 |
| Missing objective answer rules | 0 |

Test distribution:

| Group | Count |
| --- | ---: |
| Full mocks | 20 |
| Section tests | 60 |
| Practice records and drills | 558 |
| Life Skills A1 | 6 |
| Life Skills A2 | 6 |
| Life Skills B1 | 6 |

## Limitations

- Firecrawl-origin records remain skipped because Firecrawl tools are unavailable in this session.
- Generated listening audio is original and non-empty, but local Windows `System.Speech` fell back to Microsoft Hortense Desktop `fr-FR` because Microsoft Zira Desktop was visible but not selectable. This is recorded in the audio manifest and should be replaced with reviewed English voice assets before public production release.
