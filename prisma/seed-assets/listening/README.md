# Phase 7 Listening Audio Assets

These WAV files are generated from original FluentPath scripts in `prisma/phase7-seed.ts`.

Generate locally:

```bash
npm run phase7:audio:generate
```

Generate with Azure Speech neural voices:

```bash
PHASE7_TTS_PROVIDER=azure AZURE_SPEECH_KEY=... AZURE_SPEECH_REGION=... npm run phase7:audio:generate
```

Upload to the private Supabase bucket:

```bash
npm run phase7:audio:upload
```

The uploader writes to the private `listening-audio` bucket and updates `audio_assets` metadata with file size and SHA-256 checksums.

Voice note: the generator selects the requested English culture when an installed SAPI voice exists. If a requested culture is unavailable, `manifest.json` records the fallback voice. For production-quality British/American coverage, use the Azure mode, which maps Phase 7 speakers to explicit `en-GB-*Neural` and `en-US-*Neural` voices.
