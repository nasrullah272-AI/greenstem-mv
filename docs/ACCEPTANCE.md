# GreenSTEM MVP: acceptance record (F01–F12)

SPEC 11: *"Record results. Do not claim a pass before the test has run."*

- **Build tested:** branch `t11-release-check` (T08–T11 stacked), preview `greenstem-pxx63ewjx-nasrullah272-ai.vercel.app`, 4 Dec 2026.
- **AI used:** the **mock** provider, which returns a fixed sample lesson. No real-AI lesson has been generated yet: the Gemini key is not set. Anything that depends on real AI output is marked **Not run**.
- **Curriculum:** SAMPLE records only (official DSKP data awaits reproduction permission, ticket D1).
- **Testers:** *Claude* = automated tests on every Vercel build plus browser checks on the preview; *Owner* = Muhammad Nasrul bin Abu Bakar.
- **Automated suite:** 206 tests in 19 files pass on the T10 preview build (lint, Vitest, type check, production build).

## Summary

| | Count |
|---|---|
| Pass | 9 (F01, F02, F04, F05, F06, F07, F10, F11, F12) |
| Partial: passes with the mock, real-AI part not run | 2 (F03, F09) |
| Not run: needs real AI and a human language reviewer | 1 (F08) |

**Release decision: not yet.** Before any teacher uses the app: run the real-AI smoke test, complete F03, F08 and F09, and move hosting to a KPM account (P1).

## Results

| ID | Requirement | Date | Tester | Result | Evidence |
|---|---|---|---|---|---|
| F01 | All seven input fields work; invalid or missing values are handled | 4 Dec 2026 | Claude | **Pass** | `tests/form.test.ts` (14), `tests/generate.test.ts` refused-request tests (400 for non-JSON, extra field, wrong topic; 413 for oversize). Browser: all seven fields filled and submitted with the keyboard only at 375 px; `POST /api/generate {"form":9}` → 400 with BM message and reference `GS-RXG5TYHV` |
| F02 | Form/topic changes filter DSKP standards and reset incompatible selections | 4 Dec 2026 | Claude | **Pass** (sample data) | `tests/form.test.ts` (withForm/withTopic resets), `tests/curriculum.test.ts` (11), `tests/api-curriculum.test.ts` (9). Browser: topic and standard lists stay disabled until a form is chosen, then list that form's topics only. Re-check with official data (D1) |
| F03 | Generation includes all 14 outputs and passes schema validation | 4 Dec 2026 | Claude | **Partial** | Mock: smoke test 8/8 succeeded, all 14 parts present, official code matches the chosen standard, minutes add up (BM and English × 4 themes). Every lesson passes `lessonSchema` and `lib/checks.ts` on the server before it is shown (`tests/schema.test.ts`, `tests/checks.test.ts`). **Real AI: Not run** (needs `GEMINI_API_KEY`) |
| F04 | One-page summary fits one printable A4 page | T06 build | Claude | **Pass** (measured) | Print summary measured at 159 mm against 273 mm of printable A4 height (12 mm margins). Owner's print in Chrome/Edge is recorded under F09 |
| F05 | Materials, worksheet, rubric and answers complete and separately usable | 4 Dec 2026 | Claude | **Pass** | Separate print parts (summary, guide, worksheet, rubric, answers): `tests/export.test.ts`, `tests/results.test.ts`. The worksheet schema has no answer field, and `lib/checks.ts` refuses a lesson that copies an answer onto it (`tests/checks.test.ts`) |
| F06 | Teachers can edit, and exports reflect the edits | 4 Dec 2026 | Claude | **Pass** | `tests/edit.test.ts` (10). Browser: edited a 5E teacher action and the Libat minutes; the guide, summary total (65 min) and clash warning updated at once. Print, PDF, copy, slides and PPTX all read the same in-memory lesson |
| F07 | Regenerating one section keeps unrelated sections and edits | 4 Dec 2026 | Claude | **Pass** | `tests/regenerate.test.ts` (15), `tests/edit.test.ts`. Browser: regenerated the rubric, and the guide edit stayed; regenerating the edited 5E sequence first warned that its edits would be replaced |
| F08 | BM and English interface and generation usable and reviewed for language quality | 4 Dec 2026 | Claude (interface) | **Not run** | Interface: all 525 BM strings proofread, no Indonesian forms, grammar fixes made (commit `4c397fe`). AI lessons are checked for language and standard Malay spelling (`tests/checks.test.ts`). **Still needed:** a human reviewer to read real-AI lessons in BM and English. Claude does not grade its own work |
| F09 | Print, Save as PDF and copy work; the worksheet excludes answers | 4 Dec 2026 | Claude | **Partial** | Copy confirmed in the browser during T06 ("Teks disalin."). Worksheet excludes answers (tests above). Slide mode opens, moves with arrow keys, closes with Esc under the new security headers. **Owner, not run:** print and Save as PDF in Chrome and Edge; open the PPTX in PowerPoint and Google Slides; test the YouTube search links |
| F10 | Home, Create, Results work at desktop, tablet and mobile widths, with keyboard | 4 Dec 2026 | Claude | **Pass** | Results, all four tabs: no sideways overflow at 375 px and 768 px. Create filled and submitted keyboard-only (Tab, arrows, Space, Enter); result tabs move with arrow keys; skip link first in tab order |
| F11 | Clear, recoverable states for invalid input, bad model output, rate limits, network errors and timeouts | 4 Dec 2026 | Claude | **Pass** | Invalid input → 400 (live and tests). Bad model output → up to 2 retries with the fix named, then 502 with a reference code (`tests/generate.test.ts`, `tests/regenerate.test.ts`). Rate limit → **live**: firewall 429 after about 40 POSTs in 10 minutes; the regenerate panel showed "Terlalu banyak permintaan. Sila cuba lagi dalam beberapa minit." and its button stayed usable. Timeout → 504 without retry (tests). Network → offline message, lesson unchanged (`tests/client-errors.test.ts`, form and regenerate panel) |
| F12 | Key not exposed; validation and rate/cost limits work; no permanent lesson storage | 4 Dec 2026 | Claude | **Pass** | All 51 commits scanned for key patterns: none; only `.env.example` (no values) ever committed; no `NEXT_PUBLIC_` variables. All 14 scripts sent to the browser (777 KB) scanned: no key, Google endpoint or prompt text. Security headers on every page (CSP, X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy, HSTS); framing blocked, confirmed live. API replies `Cache-Control: no-store`. 413/400/429 confirmed live. Browser storage after a full session: no cookies, localStorage, IndexedDB or caches (only Vercel's preview toolbar keys, absent on production). **Re-run the script scan once a key is set**, and confirm the Gemini spend cap pauses calls |

## Real-AI smoke test (TICKETS T11 step 2)

**Not run.** Needs a Preview-only `GEMINI_API_KEY`. Owner decision (4 Dec 2026): a **free-tier** key may be used for this test, sample data only. Free-tier limits may make timings unrepresentative, so the timing part is repeated on the paid tier before the pilot.

When ready: open any page of the preview, paste `runSmoke` from `scripts/smoke.mjs` into the browser console and run `await runSmoke(location.origin)`. Record here: date, model, median and range of seconds, share within 60 s, failures with reference codes, and the token count from the logs. Repeat with `AI_MODEL=gemini-2.5-flash` for the model comparison (SPEC 10).

Mock run on 4 Dec 2026, to prove the script: 8/8 succeeded, median 0.2 s, range 0.1–0.3 s, all checks passed.

## Not yet tested, by design

- Teacher preparation time, acceptance and educational quality (SPEC 12) are pilot measures, not release checks.
- Expert review of the 3 reference lessons (T00).
