# GreenSTEM Lesson Builder

Bilingual (BM/English), AI-assisted lesson planner that helps Malaysian Form 1–3 Science teachers integrate Education for Sustainable Development (ESD) into existing DSKP lessons.

PRESTIJ CPS-SC capstone · Pusat Pendidikan STEM (PPSTEM), KPM.

**Status (26 Dec 2026):** the Lesson Builder is built (T01–T11, T06a–T06d) and combined on `feature/greenstem-v3` (T13; results in [`docs/ACCEPTANCE.md`](docs/ACCEPTANCE.md)). `main` is still at T07. Real Gemini lessons were tested on a Preview on 4 Dec (8/8, median 33 s); without a key, the free **mock** is used. **All curriculum content is SAMPLE, not official DSKP.** Not yet for use by teachers.

V3.0 adds a labelled demonstration of the proposed delivery model around the Lesson Builder (SPEC 18). V3.1 (branch `feature/greenstem-v3.1-visual`) puts the teacher first: a Teacher Workspace, a separate KPM Workspace (Ruang KPM) and a three-minute showcase (SPEC 18.19), with one proposed four-week guided project around the Cool School lesson (SPEC 18.20). GreenSTEM is a proposal, not an approved KPM programme.

**This repository is public.** Never commit API keys, `.env` files, personal data, unpublished KPM documents, or DSKP text before reproduction permission is confirmed.

## Documents

| File | What it is |
|---|---|
| `BRIEF.md` | One-page brief: purpose, scope, user stories, rules that never break. **Wins on scope** |
| `SPEC.md` | Full specification, decisions, tests, targets, build method |
| `ARCHITECTURE.md` | What runs where: pages (mapped to mockups), routes, data, failure points |
| `TICKETS.md` | Build order: Lesson Builder tickets, then the V3.0 demonstration (T13–T22) |
| `AGENTS.md` / `CLAUDE.md` | House rules for the AI coding agent |
| `docs/ACCEPTANCE.md` | F01–F12 acceptance record and the real-AI smoke test |
| `docs/IMAGE-REGISTER.md` | The 25 photographs in the product: where each appears and its known faults |
| `docs/IMAGE-MANIFEST.md` | The photographs V3.1 needs: prompts, sizes, placement and movement |
| `docs/DEMO-GUIDE.md`, `docs/RELEASE.md` | What to say in three minutes; test report, limits and checklist. V3.0 versions are kept beside them |
| `mockups/` | Round 1 screen mockups (open `mockups/index.html`): layout and wording. The Round 2 design sets the visual style |
| `docs/` | Also the archived original brief (v1.0) and the master-context summary |

Change flows downward: BRIEF → SPEC → ARCHITECTURE → TICKETS. This repository is the master copy.

## What it does

1. **Pilih:** the teacher chooses Form, DSKP topic and learning standard, duration, sustainability theme (water, waste, energy, biodiversity), class ability and lesson language. Seven fields, no free text, no login.
2. **AI mendraf:** the server builds a grounded prompt from validated records, asks the AI for a structured lesson, attaches the official DSKP codes itself, and checks the result. A broken lesson is never shown.
3. **Semak & ajar:** four tabs (summary, 5E teaching guide, decision task and worksheet, assessment). Edit any section, or regenerate one section with an optional instruction, without losing other edits. Print, save as PDF, copy, slide mode and PowerPoint download. YouTube *search* links only, never AI-written URLs.

## Run it locally

Needs Node 22.

```bash
npm ci
npm run dev       # http://localhost:3000, uses the mock AI (no key needed)
npm run ci        # lint, tests, production build: what Vercel runs
npm run typecheck
```

To try the real AI locally, put `GEMINI_API_KEY=` (a development key) in `.env.local`. That file is ignored by git. Never commit it.

## Offline app

Open **Luar talian & pelajaran tersimpan** while online and press **Muat turun untuk kegunaan luar talian**. After that the app opens, refreshes and moves between screens with no internet, including slides, worksheet, rubric and PowerPoint. AI generation, topic lists and YouTube search still need the internet. Teachers can save a lesson on their own device by choice; nothing is saved automatically or sent to a server. Use the fixed branch address for a preview, because downloaded content belongs to one web address.

## Standalone offline lesson

`npm run standalone` builds `dist-standalone/GreenSTEM-standalone/`: `index.html` holds every screen with the 3-minute showcase, and two folders hold the Cool School and heat lessons alone as fallbacks. It needs `CHROME_PATH` for the pictures and PDFs. The folder is never committed or deployed, because it carries SAMPLE curriculum. See `docs/DEMO-GUIDE.md` and `docs/RELEASE.md`.

## Tests

`npm test` runs Vitest: 430 tests covering input validation, curriculum filtering, the lesson schema and checks (including Malay spelling), the mock and Gemini providers with the network stubbed, retries, both POST routes, editing, regenerating, printing parts, slides and error messages. Vercel runs `npm run ci` on every push, so a failing test blocks the deployment.

`scripts/smoke.mjs` is the **real-AI smoke test**: 8 lessons (BM and English × 4 themes), reporting median and range of seconds against the 60-second target, failures, and whether each lesson has all 14 parts, the official code and correct minutes. Usage is in the file and in `docs/ACCEPTANCE.md`.

## Deployment

- Vercel project `greenstem-mvp`, Hobby plan, functions in Singapore (`sin1`), build command `npm run ci`.
- Every push to a branch gets a **preview** (sample data and the mock AI allowed). **Merging to `main` deploys production**, so every merge is a deliberate act by the owner. `main` is protected: changes go through pull requests.
- Production never shows sample curriculum or a mock lesson. Without official data, Create says the official topics are not loaded yet.
- Previews are behind Vercel Authentication. Before teacher testing, decide how testers reach a preview.
- **Before any teacher uses it (P1):** move the project, keys and billing to a KPM-owned account.

## Curriculum coverage

| Form | Status |
|---|---|
| 1–3 | 6 **sample** topics, 12 sample learning standards, labelled "SAMPEL" everywhere. Used on previews only |
| 2–3 (pilot) | Official KSSM records to be added once reproduction permission is confirmed (ticket D1) |

Curriculum lives in `data/dskp-form*.json`, checked by `lib/data-schema.ts`. The server attaches codes and text from these files; the AI never writes them.

## AI provider, model and cost

**Google Gemini API, paid tier** (owner decision, 4 Dec 2026). **One exception:** the pre-release smoke test may use a free-tier key on the Preview environment with sample data only, no teachers. Switch to the paid tier before official DSKP data or any teacher use (SPEC 10). Called with `fetch` from the server (`lib/ai/gemini.ts`, the only file that talks to Google). No AI SDK.

| Setting | Where | Notes |
|---|---|---|
| `GEMINI_API_KEY` | Vercel → Settings → Environment Variables, **server-only** | Separate keys for Development, Preview and Production. Never in the repo, a `NEXT_PUBLIC_` variable, a log or a chat |
| `AI_MODEL` | Same place, optional | Overrides `aiModel` in `data/config.json` (default `gemini-3.5-flash`; `gemini-2.5-flash` to be compared) |
| `aiTimeoutSeconds`, `aiTotalSeconds`, `maxOutputTokens`, `maxRetries`, `aiThinkingLevel` | `data/config.json` | 100 s per attempt, 110 s for all attempts (route limit 120 s), 16,000 output tokens (thinking included), at most 2 retries, thinking level LOW (Gemini 3 and later) |

Without a key, previews and local runs use the free **mock** lesson; production shows a clear error instead.

**Measured** (smoke test, 4 Dec 2026, free tier): about 5,400–6,200 tokens and a median of 33 s per lesson with `gemini-3.5-flash`. At paid-tier prices that is roughly USD 0.01–0.05 a lesson; regenerating one section costs less. Repeat on the paid tier before the pilot. Budget: USD 25 a month during the build and capstone, USD 50 in the pilot month. The owner's Google AI Pro monthly Cloud credits are applied first. The smoke test will replace these estimates with measurements.

## Spending and abuse limits

1. **Vercel firewall rate limit** (Firewall → *Rate limit POST to /api/generate and /api/regenerate*): **40 requests per IP per 10 minutes**, fixed window, answered with **429**. Sized for about ten teachers sharing one school connection. Confirmed live on 4 Dec 2026.
2. **Gemini project spend cap and prepaid credit**, set by the owner in Google AI Studio before any real AI call, with email alerts. Must be confirmed to pause calls, not only alert.
3. **Per request, in code:** output-token cap, at most 2 retries, a 110-second budget, 64 KB request limit (413).

The teacher sees "Terlalu banyak permintaan. Sila cuba lagi dalam beberapa minit." / "Too many requests. Please try again in a few minutes."

## Privacy and data

- **No research findings.** Actual needs-assessment results never enter this repository or a deployment (ARCHITECTURE 5.3).
- **No login, no personal data, no lesson storage.** A lesson lives in the open browser tab unless the teacher chooses "Save on this device", which keeps it in that browser only, after a shared-device warning. Nothing is written to cookies or a server database. This lowers privacy risk; it does not remove it.
- **Logs** keep only a reference code, route, status, timing, token count, model and a short failure code. Never prompts, lessons, teacher instructions or keys.
- **Teachers only.** Gemini's terms require users to be 18 or older and bar apps likely used by under-18s. Students receive printed or projected material only.
- **Provider retention.** On Gemini's paid tier, Google states it does not use prompts or responses to improve its products, and logs them for a limited time for abuse detection and legal requirements; data may be processed in any country where Google has facilities. The app's "no storage" does not mean zero provider retention. Re-check these terms at P1. The free tier is used only for the pre-release smoke test on sample data, never with official data or teachers.
- **Security headers** on every page: Content-Security-Policy, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, HSTS (`next.config.ts`). The two POST routes send `Cache-Control: no-store`.

## Printing

Print or **Save as PDF** from the browser's print window (choose "Save as PDF" as the destination). Parts print separately: one-page summary (A4, 12 mm margins), 5E guide, student worksheet (**no answers**), PBD rubric, and teacher answers (always separate). Slide mode prints as a landscape PDF; **Muat turun PowerPoint** downloads an editable `.pptx` with teacher notes and no answers.

## Known limitations

- **Real AI measured on the free tier only** (8 lessons, sample data). Language and teaching quality of real lessons not yet reviewed by a human (F08).
- Sample curriculum only, until D1.
- **Offline use needs one download first**, from the "Luar talian & pelajaran tersimpan" page. A browser may later clear downloaded content or saved lessons, so the standalone copy stays the independent fallback.
- A production build needs internet access, because fonts download from Google at build time.
- Editing changes existing items only; adding or deleting list items, and the three conflict choices from the mockup, are after the MVP.
- The rate limit counts per IP, so a school sharing one address shares 40 requests per 10 minutes.
- Hosted on a personal Vercel Hobby account until P1.
- Rubric levels use a sample format until the TP format is confirmed with BPK.
