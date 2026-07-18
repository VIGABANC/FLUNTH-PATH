# IELTS Test Report

Generated: 2026-07-04

## Automated Verification

| Command | Result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS, 19 pre-existing warnings |
| `npm test` | PARTIAL PASS: 23 files / 112 tests passed; `tests/phase9.test.ts` timed out once under full-suite load |
| `npx vitest run tests/phase9.test.ts` | PASS, 10 tests |
| `npm run build` | PASS |
| `npm run test:e2e` | PASS, 4 tests on Chromium and Mobile Chrome |
| `npm run audit:high` | PASS for high/critical; 5 moderate advisories remain |
| `npm run scan:dangerous-sinks` | PASS |
| `npm run scan:secrets:patterns` | PASS |
| `npm run scan:future` | PASS as probe; axe, semgrep, gitleaks and trufflehog skipped because not installed |
| `npx prisma validate` | PASS |
| `npx prisma migrate status` | PASS, 2 migrations applied/up to date |
| `npx tsx scripts/phase-11-one-time/reports/report-generated-content-counts.ts` | PASS |

## Content Counts

| Record | Count |
| --- | ---: |
| IELTS tests | 638 |
| IELTS test versions | 638 |
| IELTS sections | 698 |
| IELTS tasks | 994 |
| IELTS questions | 5,620 |
| IELTS answer rules | 5,620 |
| Phase 11 writing tasks | 110 |
| Phase 11 speaking tasks | 30 |
| IELTS audio assets | 20 |
| IELTS transcripts | 20 |
| IELTS visual assets | 30 |
| Phase 11 provenance records | 829 |
| Missing objective answer rules | 0 |

## Browser Matrix

The repository Playwright configuration currently runs Chromium desktop and Mobile Chrome. Both configured projects passed. Firefox, WebKit, tablet and full manual Chrome/Computer Use checks remain unverified in this session because no configured projects or direct callable browser plugins were available.

## Content Safety Audit

Search command:

```bash
rg -i "cambridge ielts|official ielts passage|model answer|examiner comment|copyright.*ielts|british council.*question|idp.*question" src prisma scripts IELTS_CONTENT_MANIFEST.json IELTS_OFFICIAL_FACTS_INVENTORY.json docs -g "!docs/ielts books/**"
```

Result: matches were limited to rights policy, source policy and prohibited-content statements. No copied official IELTS question, passage, audio, visual, model answer or examiner comment was found in the Phase 11 implementation files.

## Limitations

- Local generated listening audio is original and non-empty, but the workstation selected Microsoft Hortense Desktop `fr-FR`; English SAPI voice selection failed and is recorded in the audio manifest.
- Optional future scanners are not installed.
- Firecrawl tools were unavailable, so official-source acquisition is documented as verified public official URL review rather than Firecrawl evidence.
