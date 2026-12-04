# GreenSTEM Lesson Builder

Bilingual (BM/English), AI-assisted lesson planner that helps Malaysian Form 1–3 Science teachers integrate Education for Sustainable Development (ESD) into existing DSKP lessons.

PRESTIJ CPS-SC capstone · Pusat Pendidikan STEM (PPSTEM), KPM.

**Status:** planning documents aligned and Round 1 mockups done. No application code yet; the build starts at ticket T01. All curriculum content in the mockups is SAMPLE, not official DSKP.

| File | What it is |
|---|---|
| `BRIEF.md` | One-page brief: purpose, scope, user stories, rules that never break. **Wins on scope** |
| `SPEC.md` | Full specification, decisions, tests, targets, build method |
| `ARCHITECTURE.md` | What runs where: pages (mapped to mockups), routes, data, failure points |
| `TICKETS.md` | Build order: T00 decisions + 11 MVP tickets; January line is T00–T06 |
| `AGENTS.md` / `CLAUDE.md` | House rules for the AI coding agent |
| `mockups/` | Round 1 screen mockups as plain web pages (open `mockups/index.html`); `mockups/canvas-source/` holds the design-canvas originals. The design reference for every screen ticket |
| `docs/` | Archived original MVP brief (v1.0, 30 Nov 2026, superseded) and the master-context summary |

Change flows downward: BRIEF → SPEC → ARCHITECTURE → TICKETS. This repository is the master copy of these documents.

Hosting: Vercel project `greenstem-mvp`, functions pinned to Singapore (`sin1`). Merging to `main` deploys production, so every merge is a deliberate act by the owner.

**This repository is public.** Never commit API keys, `.env` files, personal data, unpublished KPM documents, or DSKP text before reproduction permission is confirmed.

## AI provider (T08)

GreenSTEM uses the **Google Gemini API, paid tier only** (owner decision, 4 Dec 2026). The free tier may use prompts to improve Google's products, so it is never used, even for testing.

| Setting | Where | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Vercel → Settings → Environment Variables, **server-only** | Separate keys for Development, Preview and Production. Never in the repo, a `NEXT_PUBLIC_` variable, a log or a chat |
| `AI_MODEL` | Same place, optional | Overrides `aiModel` in `data/config.json` (default `gemini-3.5-flash`). Lower-case letters, digits, dots and hyphens only |
| `aiTimeoutSeconds`, `maxOutputTokens` | `data/config.json` | 100 s and 16,000 tokens (thinking tokens count as output). The route may run 120 s |

Without a key, previews and local runs use the free **mock** lesson; production shows a clear error instead of a mock lesson. Logs record the provider and model, the token count and a short failure code (for example `http_429`, `finish_max_tokens`, `timeout`), never prompts, lessons or keys.

The code lives in `lib/ai/gemini.ts` (the only file that talks to Google, using `fetch`, no SDK) and `lib/prompts.ts` (our fixed rules plus one JSON data block; anything a teacher types stays inside the data).

## Spending and abuse limits (T07)

Three layers protect the AI bill (ARCHITECTURE 5.2):

1. **Vercel firewall rate limit** (project `greenstem-mvp` → Firewall): one rule, *GreenSTEM lesson requests per IP*. `POST` to `/api/generate` and `/api/regenerate`, **40 requests per IP per 10 minutes** (fixed window), answered with **429**. Sized for about ten teachers sharing one school internet connection; tune it after user testing.
2. **Gemini project spend cap and prepaid credit**, set by the owner in Google AI Studio **before any real AI call** (T08), with email alerts. Paid tier only: the free tier may be used to train Google's models.
3. **Per request, in code:** a maximum output-token cap and at most 2 retries (`data/config.json`).

When the firewall answers 429, the form shows "Terlalu banyak permintaan. Sila cuba lagi dalam beberapa minit." / "Too many requests. Please try again in a few minutes."
