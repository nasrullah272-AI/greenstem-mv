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

## Spending and abuse limits (T07)

Three layers protect the AI bill (ARCHITECTURE 5.2):

1. **Vercel firewall rate limit** (project `greenstem-mvp` → Firewall): one rule, *GreenSTEM lesson requests per IP*. `POST` to `/api/generate` and `/api/regenerate`, **40 requests per IP per 10 minutes** (fixed window), answered with **429**. Sized for about ten teachers sharing one school internet connection; tune it after user testing.
2. **Gemini project spend cap and prepaid credit**, set by the owner in Google AI Studio **before any real AI call** (T08), with email alerts. Paid tier only: the free tier may be used to train Google's models.
3. **Per request, in code:** a maximum output-token cap and at most 2 retries (`data/config.json`).

When the firewall answers 429, the form shows "Terlalu banyak permintaan. Sila cuba lagi dalam beberapa minit." / "Too many requests. Please try again in a few minutes."
