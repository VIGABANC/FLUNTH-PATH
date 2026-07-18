# Phase 11 Environment Variables

Generated: 2026-07-04

No new secret environment variable is required for the completed local Phase 11 implementation.

Existing required variables remain:

- `DATABASE_URL`
- `DIRECT_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- AI provider keys already used by the existing writing/speaking/tutor systems

## Acquisition

Firecrawl tools were required by the contract but unavailable in this session. No Firecrawl API key was added, no recurring acquisition schedule was created and no permanent scraper route was introduced.

The preserved scripts under `scripts/phase-11-one-time/` are one-time local scripts. They are not wired to application routes, scheduled jobs or production cron.

## Secret Handling

`.env` and `.env.local` exist locally but were not printed into reports. Do not commit real secret values.
