# GreenSTEM MVP: acceptance record (F01–F12)

SPEC 11: *"Record results. Do not claim a pass before the test has run."*

- **Build tested:** branch `t11-release-check` (T08–T11 stacked), preview `greenstem-pxx63ewjx-nasrullah272-ai.vercel.app`, 4 Dec 2026.
- **AI used:** the **mock** provider for most checks; **real Gemini** (`gemini-3.5-flash`, free-tier key, Preview only, sample data) for the smoke test and F03 on 4 Dec 2026 (preview `greenstem-gywqc24lq-nasrullah272-ai.vercel.app`).
- **Curriculum:** SAMPLE records only (official DSKP data awaits reproduction permission, ticket D1).
- **Testers:** *Claude* = automated tests on every Vercel build plus browser checks on the preview; *Owner* = Muhammad Nasrul bin Abu Bakar.
- **Automated suite:** 206 tests in 19 files pass on the T10 preview build (lint, Vitest, type check, production build).

## Summary

| | Count |
|---|---|
| Pass | 10 (F01, F02, F03, F04, F05, F06, F07, F10, F11, F12) |
| Partial: owner's print/PPTX checks not run | 1 (F09) |
| Not run: needs real AI and a human language reviewer | 1 (F08) |

**Release decision: not yet.** Before any teacher uses the app: complete F08 (human language review of real lessons) and F09 (owner print/PPTX), switch to the paid Gemini tier and repeat the timing test, load official DSKP data (D1), and move hosting to a KPM account (P1).

## Results

| ID | Requirement | Date | Tester | Result | Evidence |
|---|---|---|---|---|---|
| F01 | All seven input fields work; invalid or missing values are handled | 4 Dec 2026 | Claude | **Pass** | `tests/form.test.ts` (14), `tests/generate.test.ts` refused-request tests (400 for non-JSON, extra field, wrong topic; 413 for oversize). Browser: all seven fields filled and submitted with the keyboard only at 375 px; `POST /api/generate {"form":9}` → 400 with BM message and reference `GS-RXG5TYHV` |
| F02 | Form/topic changes filter DSKP standards and reset incompatible selections | 4 Dec 2026 | Claude | **Pass** (sample data) | `tests/form.test.ts` (withForm/withTopic resets), `tests/curriculum.test.ts` (11), `tests/api-curriculum.test.ts` (9). Browser: topic and standard lists stay disabled until a form is chosen, then list that form's topics only. Re-check with official data (D1) |
| F03 | Generation includes all 14 outputs and passes schema validation | 4 Dec 2026 | Claude | **Pass** (real AI, sample data) | Real Gemini smoke test: 8/8 lessons returned, each with all 14 parts, the official code of the chosen standard and minutes adding up; every lesson passed `lessonSchema` and `lib/checks.ts` on the server before it was returned. See the smoke test below |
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

**Run 4 Dec 2026, 16:42–16:47 (Sydney), by Claude**, on preview `greenstem-gywqc24lq-nasrullah272-ai.vercel.app` with `gemini-3.5-flash`, thinking level LOW, a **free-tier** key (owner decision; sample data only, Preview only). Lessons sent one after another from the browser; durations measured in the browser (submit to reply); tokens and attempts from the server logs.

| Language / theme | Form, standard | Seconds | Tokens | Attempts | Reference |
|---|---|---|---|---|---|
| BM / water | F1, [KOD SAMPEL 1.1.1] | 71.2 | 11,695 | 2 (retry: `check_malay_spelling`) | GS-KRBTHQUV |
| BM / waste | F1, [KOD SAMPEL 1.2.1] | 31.4 | 6,062 | 1 | GS-CMR4RTMP |
| BM / energy | F1, [KOD SAMPEL 2.1.1] | 28.5 | 5,678 | 1 | GS-5DX4MS5Z |
| BM / biodiversity | F1, [KOD SAMPEL 2.2.1] | 36.4 | 5,658 | 1 | GS-45MTSQ8J |
| EN / water | F2, [KOD SAMPEL 1.1.1] | 34.8 | 5,399 | 1 | GS-VZR5KND3 |
| EN / waste | F2, [KOD SAMPEL 1.2.1] | 43.5 | 5,505 | 1 | GS-AJ6KR7SP |
| EN / energy | F2, [KOD SAMPEL 2.1.1] | 29.8 | 5,513 | 1 | GS-HUXJND3A |
| EN / biodiversity | F2, [KOD SAMPEL 2.2.1] | 22.4 | 5,363 | 1 | GS-V54S2Z4X |

- **Succeeded:** 8/8. **Failures:** none.
- **Seconds:** median **33.1**, range **22.4–71.2**; **7/8 within 60 s** (SPEC 12 target ≤ 60 s). The one over 60 s was a retry after the Malay spelling check refused the first draft.
- **All checks:** 14 parts, official code, minutes: **pass** for all 8.
- **Tokens:** 5,363–6,248 for a single attempt (9 single-attempt lessons including the first test run GS-MRNSD4W7: 36.3 s, 6,248 tokens).
- **Cost:** USD 0 (free tier). On the paid tier, the input/output split is not logged; at gemini-3.5-flash prices (USD 1.50 in / 9 out per million) a 5,600-token lesson costs between about USD 0.01 (all input) and USD 0.05 (all output). The paid-tier repeat should log the split.
- **Caveats:** free tier, sample curriculum, Forms 1–2 only, one tester location. Repeat on the paid tier (and with `gemini-2.5-flash` for the model comparison) before the pilot. Lesson quality is **not** judged here: that is F08.

**Fixes found by the first real calls (same day, before the run above):** the JSON output field needs the enum `APPLICATION_JSON`; the full schema was too complex for Gemini's structured output, so a simpler shape is sent and all rules stay on the server; thinking level LOW; tests can no longer reach a real AI; a refused request (4xx) is not retried.

When ready: open any page of the preview, paste `runSmoke` from `scripts/smoke.mjs` into the browser console and run `await runSmoke(location.origin)`. Record here: date, model, median and range of seconds, share within 60 s, failures with reference codes, and the token count from the logs. Repeat with `AI_MODEL=gemini-2.5-flash` for the model comparison (SPEC 10).

Mock run on 4 Dec 2026, to prove the script: 8/8 succeeded, median 0.2 s, range 0.1–0.3 s, all checks passed.

## Not yet tested, by design

- Teacher preparation time, acceptance and educational quality (SPEC 12) are pilot measures, not release checks.
- Expert review of the 3 reference lessons (T00).

---

# T13: combined baseline, 26 Dec 2026

- **Build tested:** `feature/greenstem-v3`, combining `t11-release-check`, `t12-demo-kit-loan` (with T06d) and `docs/ui-round2` on top of `main` at T07. Nothing pushed or deployed.
- **AI used:** the mock only. Real Gemini was **not** rerun on the combined code.
- **Tester:** Claude (automated tests and Chrome). Claude also did the merge, so review by a different model is still required.

| Check | Result |
|---|---|
| Automated tests | **214 of 214 pass** in 20 files (before the merge: AI line 212, design line 127, largely the same tests) |
| Lint, type check, `npm ci` from the new lockfile | Pass |
| Production build | **Not confirmed as committed.** This workspace cannot reach Google Fonts, which the build downloads. The same code built and ran with those two fonts supplied locally. Confirm on the first Vercel preview |
| Teacher journey in Chrome, BM, 1280 px | Pass: refuse missing fields, create, edit, clash warning, regenerate another section with the edit kept, kit demo and back, slides, PowerPoint (13 slides, edit carried over) |
| Phone and tablet (390 and 768 px) | Pass on all four tabs after one fix: the 5E bar pushed the summary 37 px too wide in the design line |
| Print | Summary is one A4 page (F04). The worksheet has no answers (F09) |
| Privacy | No cookies or local storage, no request to another site, and the kit demo sends nothing |
| Production safeguards, simulated | SAMPLE topics are hidden and a sample lesson request is refused (400) |
| Safeguard code | AI, checks, schema, curriculum, routes, data and security headers are identical to the T11 branch |
| Research data and keys | No reported survey figure or key pattern found in the added lines of the branch |

**Not tested in T13:** real AI on the combined code; the English journey in a browser; Edge; printing on paper; opening the PowerPoint in PowerPoint; a full accessibility pass.

**Offline readiness review (SPEC 18.9): not ready.** With the network disconnected in Chrome, an open lesson's tabs and slides work. A first PowerPoint download, opening another page and refreshing all fail, and a refresh loses the lesson. No offline code was added in T13.

**Known issues, not caused by the merge**

- `/favicon.ico` returns 404 (cosmetic; T14).
- `npm audit` reports two high-severity entries: `image-size`, and `pptxgenjs` because it uses it. The flaw concerns reading a malicious image, and GreenSTEM adds no images to its slides, so exposure looks low. Review before any teacher use.
- The label and wording issues listed under T14 and T17 in `TICKETS.md`.

---

# T14a: standalone flagship lesson and true labels, 26 Dec 2026

Tester: Claude. Review by a different model is still required.

| Check | Result |
|---|---|
| Automated tests | **233 of 233 pass** in 22 files (19 new) |
| Production build with real fonts | **Pass** on Vercel for commit `b4380e7` (lint, tests, types, build). Closes the open item from T13 |
| F13, lessons only | **Pass.** The server states whether a lesson is a mock or an AI draft. Lesson type and curriculum record are labelled separately on screen, slides, PowerPoint, teacher printouts and copied text. "Reviewed" needs a named reviewer and a date. Labels for figures come with T14 |
| F26, standalone copy | **Pass here, laptop test outstanding.** Opened from a file in Chrome with all networking removed: first open and after a browser restart; four tabs, 13 slides, first PowerPoint download, refresh, English and Malay. No network request, nothing stored. **Not yet run on the presentation laptop** |
| Handouts | Summary, worksheet, rubric and answers one A4 page each; guide two pages. No answers on the worksheet |
| Website journey in Chrome | **Pass in Malay and English**, 24 checks each, at 1280, 768 and 390 px |
| PowerPoint | Opens in LibreOffice and passes a file-format reader: 13 slides, both labels on each, no answers. **Not opened in Microsoft PowerPoint** |
| Production safeguards, simulated | SAMPLE topics hidden; sample request refused (400); sample lesson text absent from public files |
| Dependencies | `npm audit` clean. `image-size` moved to 2.0.4; pptxgenjs lists it but never loads it |

**Not verified**

- **Real Gemini on the combined branch.** The preview needs a Vercel login and this workspace cannot reach it. The last real run was on the T11 branch, 4 Dec 2026.
- **F22 to F25 and F27** belong to T14b and later tickets. None is built.
- Edge, the presentation laptop, paper printing and Microsoft PowerPoint: owner checks.
- The free-tier key and the provider spending limit are recorded from the owner's earlier statements, not checked here.

---

# T14b: installable offline app, 26 Dec 2026

Tester: Claude, in Chrome on a production build, in Malay and English. The website was cut off by stopping its server, so the browser still reported "online". Two fonts were supplied locally. Review by a different model is still required.

| # | Owner's test | Result |
|---|---|---|
| 1 | Disconnect the network | **Pass.** Shows offline even while the browser says online |
| 2 | Close and reopen the application | **Pass** (browser fully closed; same profile reopened) |
| 3 | Refresh | **Pass** |
| 4 | Move between offline pages | **Pass**, without reloading, so an open lesson is kept |
| 5 | Open a saved lesson | **Pass**, with its edits and labels |
| 6 | Slides, worksheet, rubric | **Pass** |
| 7 | First PowerPoint download while offline | **Pass** |
| 8 | Delete a saved lesson; clear all | **Pass**, still gone after a refresh |
| 9 | Reconnect | **Pass.** Generating works again (mock) |
| 10 | Interrupted content update | **Pass** for a cut connection and a damaged file. The old pack is unchanged and still works; a complete update replaces it |

**Totals:** 41 of 41 browser checks in each language; 249 of 249 automated tests (16 new); earlier website journeys 24 of 24 in each language; standalone copy 34 of 34.

| Test | Result |
|---|---|
| F22 Flagship lesson offline | **Pass** |
| F23 Saved lessons | **Pass** |
| F24 Status and AI disabled offline | **Pass** |
| F25 What is stored | **Pass.** 57 entries, all from the pack list; no API reply. Nothing is saved before the teacher confirms |
| F27 Readiness, GSCA and simulator offline | **Not built** (T15, T16, T18) |

- **Installable:** Chrome reports no installability errors. Installing it on a real laptop is not tested.
- **Production mode:** the pack carries no lesson, because none is reviewed on a validated record. SAMPLE topics stay hidden.

**Pending owner actions (not done)**

- Presentation laptop: standalone copy, app installation and offline use.
- The PowerPoint file in Microsoft PowerPoint.
- One real Gemini lesson through the protected preview.
- Google AI Studio spending limit and quota.
- Official DSKP document and a named expert reviewer for the water lesson.
- Offline download on the Vercel preview itself, which this workspace cannot reach.

**Owner acceptance, 26 Dec 2026:** T14b accepted on the reported results at `c2387d9`. Checks on the Vercel preview and the presentation laptop remain outstanding.

---

# T15a: lesson quality and Cool School, 26 Dec 2026

Checked in this workspace in Chrome, with the mock provider. "Pass" means the software does what the test says. It does not mean that the science, safety or teaching is right: that needs a teacher.

| Test | Result |
|---|---|
| F28 Real investigation required | **Pass.** Cool School passes all checks. The two altered lessons from the inspection (no investigation; one-minute investigation) now fail when a pathway is chosen. Each check also fails on its own when its part is removed |
| F29 "Not tested" marks | **Pass** on screen, slides, summary and copied text, in both languages |
| F30 Nothing breaks | **Pass.** An ordinary AI request is identical to before, by fingerprint. E-03, lessons saved on a device and requests without a pathway work as before |
| Regression | **Pass.** 283 of 283 automated tests (34 new); website journeys 24 of 24 and offline tests 41 of 41 in each language; each standalone copy 34 of 34 with the network removed |
| Cool School offline | **Pass** in both languages: opens from the downloaded content, can be edited, exports PowerPoint |

**Found and fixed while checking the real output:** the one-page summary ran to two pages; the guide and rubric printed a nearly empty first page; slides cut off text on a phone; a long PowerPoint title covered the line below it; set-up and safety slides came after the design slides, although students test first.

**Not tested or not done**

- No Science teacher has reviewed the lesson. Nobody has tried the experiment or its timing.
- No real Gemini lesson with a pathway. No screen offers it.
- PowerPoint was opened in LibreOffice, not Microsoft PowerPoint.
- The worksheet still asks for data on ruled lines; its table, graph and sketch space are T15v.
- The owner actions listed under T14b remain pending.

**Owner acceptance, 27 Dec 2026:** T15a accepted on the reported results, subject to curriculum validation, expert review and a physical trial.

---

# T15v: visual resources, 27 Dec 2026

Checked in this workspace in Chrome. "Pass" means the drawings appear, are separated and are labelled as intended. It does not mean that the science in them is right: that needs a teacher.

| Test | Result |
|---|---|
| F34 Same visuals everywhere | **Pass** in the web lesson, slides, PDF, teacher guide and standalone copy, in both languages. The PowerPoint has 9 real pictures with descriptions and one editable table |
| F35 No answers for students | **Pass.** A deliberate attempt to place a teacher drawing on a slide or worksheet, or a value in an answer space, makes the lesson invalid |
| F36 Honest data | **Pass.** The label is inside each illustrative graph, and none has a temperature value |
| F37 Usable by all | **Pass** for descriptions in both languages, text size, black and white, and phone width. Not tested with a screen reader, a real printer or a projector |
| F38 Offline | **Pass.** All visuals and the first PowerPoint with pictures were made with the network off, in both languages |
| Regression | **Pass.** 316 of 316 automated tests (33 new); website journeys 24 of 24 and offline tests 41 of 41 in each language; each standalone copy 34 of 34 with the network removed. An ordinary AI request is still identical to before |

**Found and fixed while checking the real output:** a graph that teachers may copy for students was printed on the same page as the answer diagram; two worksheet headings were separated from their graph and table; the title slide's drawing ran off the slide.

**Not tested or not done**

- No Science teacher has checked any drawing.
- PowerPoint was opened in LibreOffice, not Microsoft PowerPoint.
- The Cool School worksheet is four A4 pages and the full teaching guide is eleven.
- The owner actions listed under T14b, and the physical trial, remain pending.

**Owner acceptance, 27 Dec 2026:** T15v accepted for the capstone demonstration, subject to scientific validation, curriculum review and presentation-device testing. An independent review read the PDF, PowerPoint, standalone copy and code. It was static: the 316 tests were not run again by the reviewer.

**Residual risks from that review**

| Risk | What was done in T15b | What remains |
|---|---|---|
| Checking a drawing's name does not prove that worksheet text holds no answer | The check now also refuses any full sentence of a teacher's answer, not only a whole answer | An answer in other words cannot be caught by code |
| A rewritten worksheet may keep a table or graph in the wrong part | They stay only under an unchanged heading, and the teacher sees a warning to check | A heading can stay the same while the task changes |
| Regenerated material | Unchanged | Always needs the teacher's review |

---

# T15b: Classroom Readiness and the journey bar, 27 Dec 2026

Checked in this workspace in Chrome, with synthetic data. "Pass" means that the rules behave as written. It does not mean that the rules are right: that needs teachers.

| Test | Result |
|---|---|
| F14, F31 Readiness | **Pass.** About 233,000 combinations of answers, each giving eight recommendations with reasons in both languages. Every option can be chosen instead. No score, safety, compliance or saving is claimed |
| F32 No repeated questions | **Pass.** Form, topic, standard, time, ability, theme and language are already filled in on the lesson form |
| F33 One journey | **Pass** online and offline, in both languages. Choices stay while moving between stages and changing language; a refresh clears them; nothing is stored or sent |
| F27 (readiness part) | **Pass.** The prepared class gives the same results offline |
| Browser checks | 78 of 78 for readiness and the journey |
| Regression | **Pass.** 335 of 335 automated tests; website journeys 24 of 24 and offline tests 41 of 41 in each language; each standalone copy 34 of 34 with the network removed |
| Production build | Lists no lesson and no topic, and its browser code no longer contains the SAMPLE curriculum records |

**Found and fixed:** a circular import that would have broken the offline content; a hidden label that made the lesson page scroll sideways on phones; SAMPLE curriculum records inside the browser code (since before T15b); a kit banner that said the kit holds everything a lesson needs; four warnings with no wording.

**Not tested or not done**

- No teacher has reviewed the rules, the group sizes or the shared control model.
- The preparation time is an estimate. No workload has been measured.
- KitShare and KitDirect are proposals; the kit screen is still the earlier demonstration (T17).
- The standalone copy does not include readiness yet (T19).
- Teacher review, physical trial, real Gemini, Microsoft PowerPoint and presentation-laptop tests remain pending.

**Owner decision, 27 Dec 2026:** T15b conditionally accepted for the capstone demonstration. The independent review was static; the 335 tests were not run again by the reviewer.

| Finding from that review | What was done in T17 | What remains |
|---|---|---|
| A short lesson could be set to the full Engineer pathway | Still allowed, now with a warning that names the minutes given and needed | The teacher decides |
| Choosing Enhanced or Advanced could hide a basic shortage | Essential gaps always come first; sensors are a separate optional gap | None known |
| A purchase or loan could be chosen although assets were enough | It takes effect only after a reason is picked, and carries a warning | A reason is recorded, not judged |
| Detailed counts exist only for the heat challenge | Said on both screens | Other topics are not counted |

---

# T17: Mobilise and Connect, 27 Dec 2026

Checked in this workspace in Chrome, with synthetic data. "Pass" means that the screen behaves as written, not that the model would work in schools.

| Test | Result |
|---|---|
| F15 Asset First | **Pass.** More than 50,000 combinations: a proposed service never supplies an essential item the school has enough of unless a reason was given, and a gap is never shown as met by school assets |
| Gaps carried forward | **Pass.** Cool School: 8 thermometers from the school, 8 boxes to reuse. With a control for each group: 4 thermometers short, sent to KitDirect |
| F17 Partners | **Pass.** Only synthetic records are accepted. Real organisations are references with a source and date. Another topic shows no partner |
| Simulation only | **Pass.** No request other than loading this website, nothing stored, no location, no message |
| Browser checks | 122 of 122: online and offline, both languages, three screen widths |
| QR labels | **Pass.** Decoded by software from the screen, and the address opened the right guide. Not tried with a phone camera |
| Regression | **Pass.** 350 of 350 automated tests; readiness 78 of 78; website journeys 24 of 24 and offline 41 of 41 in each language; Cool School 21 of 21; each standalone copy 34 of 34 with the network removed |
| Production build | Lists no lesson and no topic, and its browser code holds no SAMPLE curriculum record |

**Found and fixed while testing:** a table that made phones scroll sideways; a support choice that could not be seen on the dark panel; a cut-off drawing; a visit shown with no open issue although transport must always be arranged.

**Not tested or not done**

- No teacher, laboratory assistant, safety specialist or STEM officer has reviewed the allocation rules, the workflow or the equipment guide.
- No organisation has been contacted. Reference pages were read as search extracts on 27 December 2026, not confirmed with the organisations.
- The shared control model, the physical trial, real Gemini, Microsoft PowerPoint and the presentation laptop remain pending.
- The standalone copy does not include readiness or this screen yet (T19).

**Owner decision, 27 Dec 2026:** T17 conditionally accepted at `8f702f2`, with a targeted refinement (T17r) before T18.

---

# T17r: shared access to specialist equipment, 27 Dec 2026

Checked in this workspace in Chrome, with synthetic data.

| Test | Result |
|---|---|
| Default class | **Pass.** No essential gap. Thermal camera, data logger and anemometer proposed through KitShare; the school's own light meter is used |
| Check before borrowing | **Pass.** 41,472 combinations of questions, equipment and level: an instrument is borrowed only if a question needs it and the school says it has none. The T17 data logger fault is corrected |
| Basic pathway | **Pass.** With no question chosen, nothing specialist is proposed or requested |
| Buying instead of sharing | **Pass.** Waits for a reason and carries a warning |
| Original shortage example | **Pass.** Kept as a second example, with the same results as in T17 |
| Catalogue and influences | **Pass.** Six proposed themes; five programmes, each with a source, a date and a stated difference. None shown as a partner |
| Browser checks | 98 of 98 new, 122 of 122 for T17 and 78 of 78 for readiness: online and offline, both languages |
| Regression | **Pass.** 357 of 357 automated tests; website journeys 24 of 24 and offline 41 of 41 in each language; Cool School 21 of 21; each standalone copy 34 of 34 with the network removed |
| Production build | Lists no lesson and no topic; no SAMPLE curriculum record in browser code |

**Reading the programme pages:** the STELR page offers its kit for purchase and does not mention lending. KIOSC lends to its partner schools only. The House of Science homepage does not describe collection or training; its membership page does, so that page is cited.

**Not tested or not done**

- No Science teacher, building specialist or equipment supplier has reviewed the instruments, their stated limits, the kit guide or the six catalogue themes.
- The extra time for specialist investigations has not been tested.
- Instrument profiles (use, cost, portability, care, safety) are the builder's judgement.
- The Cool School lesson itself does not yet include worksheets for the specialist questions.
- The standalone copy does not include these screens yet (T19). Earlier pending actions remain pending.

**Owner decision, 27 Dec 2026:** T17r conditionally accepted at `9ef3d87`. The independent review was static; the 357 tests were not run again by the reviewer.

| Finding from that review | What was done in T18 | What remains |
|---|---|---|
| A justified override could move a basic item the school already had to KitDirect or KitShare | An extra request is now a line of its own. Tests check more than 50,000 combinations: an item the school has enough of always stays a school asset | The teacher names the extra item to a coordinator; the app does not ask which |

---

# T18: Measure (GSCA), 27 Dec 2026

Checked in this workspace in Chrome, with ten invented students. "Pass" means that the sums and screens behave as written, not that GSCA is a valid assessment.

| Test | Result |
|---|---|
| F16 Arithmetic | **Pass.** Matches cases worked by hand: 9/20 = 45% and 13/20 = 65% is +20 percentage points. Class: totals of 64 and 73 over seven matched students give 45.7%, 52.1% and +6.4. Also agrees with a separate recount of 400 random classes |
| Missing is not zero | **Pass.** One missing domain, or a score without evidence, gives no total and no change. An observed zero counts |
| Outcomes not always positive | **Pass.** Four improve, one stays the same, two decline, three are incomplete |
| Individual assessment | **Pass.** Members of a group have their own scores; identical groups are flagged |
| Equipment earns nothing | **Pass.** No level description mentions an instrument, and scores do not depend on the equipment chosen |
| F33 One journey | **Pass.** Pathway, instruments and partner arrive without being asked again |
| F27 Offline, and privacy | **Pass.** Same results offline. No text box, request or storage; a refresh clears everything |
| Hand-over to T16 | **Pass.** Anything nobody measured is empty, never an estimate |
| Thermal Detectives card | **Pass.** Both languages; two A4 pages in a Chrome PDF. No real printer used |
| Browser checks | 91 of 91 new; 98 specialist, 122 kits and 78 readiness, all passed |
| Regression | **Pass.** 376 of 376 automated tests; website journeys 24 of 24 and offline 41 of 41 in each language; Cool School 21 of 21; each standalone copy 34 of 34 with the network removed |
| Production build | Lists no lesson and no topic; no SAMPLE curriculum record in browser code |

**Not tested or not done**

- GSCA is unvalidated. No teacher or assessment specialist has reviewed the descriptors, no two assessors have compared scores, and the two tasks have not been tried or shown to be equally difficult.
- The full task sheets with their data tables are not written; the screen shows the settings and prompts only.
- The Thermal Detectives card has not been reviewed or tried.
- The rubric is written for Cool School only.
- The standalone copy does not include this screen yet (T19). Earlier pending actions remain pending.

**Owner decision, 27 Dec 2026:** T18 conditionally accepted at `bbf98aa`. The reviewer recalculated the class figures independently and confirmed them. The 376 tests were not run again by the reviewer.

---

# T16: Strategic Command Centre and Public Value Simulator, 27 Dec 2026

Checked in this workspace in Chrome. All figures are illustrative or synthetic. "Pass" means that the sums and screens behave as written, not that the assumptions are right.

**Financial tests**

| Test | Expected by the owner | App |
|---|---|---|
| A over 1, 5, 10 years | RM74,400; RM108,000; RM210,000 | Same |
| B over 1, 5, 10 years | RM42,900; RM130,500; RM255,000 | Same |
| C over 1, 5, 10 years | RM32,400; RM138,000; RM270,000 | Same |
| Five-year break-even | B RM13,500 a year; C RM1,500 per school | Same; at those prices the totals are equal |
| Pilot | RM50,000; RM138.89 per planned pupil | Same |
| Separate check | A year-by-year ledger written independently of the app's formula | Agrees for 5,000 random sets of assumptions, four periods each |

| Test | Result |
|---|---|
| F13 Labels | **Pass.** 21 indicators, one label each. None is an actual measurement. What is not measured has no value, never zero |
| F18 Simulator | **Pass.** No model favoured, no saving claimed, no cost-effectiveness ratio. Cost per use only when every request is met |
| Four groups kept apart | **Pass.** 30, 10, 7 and 5 of 8; the pilot cost is never divided by them |
| Decision | **Pass.** Conditional pilot; scaling is not available |
| Bad input | **Pass.** Blank, zero or part numbers hide results and never reach the Command Centre |
| F27, F33 Offline and one journey | **Pass.** All eight stages work online and offline, in both languages. A refresh clears everything |
| Browser checks | 178 of 178 new; GSCA 91, specialist 98, kits 122, readiness 78, all passed |
| Regression | **Pass.** 394 of 394 automated tests; website journeys 24 of 24 and offline 41 of 41 in each language; Cool School 21 of 21; each standalone copy 34 of 34 with the network removed |
| Thermal Detectives | Camera-free limits stated; one original illustration added. Now three A4 pages, the third a student sheet |
| Production build | Lists no lesson and no topic; no SAMPLE curriculum record in browser code |

**What the figures show.** On the baseline, sharing costs more than owning over five and ten years, and cost per comparable use is 20.8% higher, not 40% lower.

**Not tested or not done**

- No finance officer has reviewed the model. No price was checked against a quotation.
- The capacity assumptions (20 weeks, two-week loans, 10% downtime, one loan a year) are the builder's.
- Staff time, storage, financing, residual value and major repairs are left out, and this is stated on the screen.
- The sample size of ten and the two moderated students are examples, not a sampling design.
- The standalone copy does not include the journey screens yet (T19). Earlier pending actions remain pending.

**Owner decision, 27 Dec 2026:** T16 conditionally accepted at `6250835`. The baseline and pilot calculations were confirmed by the reviewer; the 394 tests were not run again.

---

# T19: guided demonstration and final standalone copy, 27 Dec 2026

The full test report, known limitations, outstanding validation and release checklist are in [RELEASE-V3.0.md](RELEASE-V3.0.md). F19, F25 and F26 pass in this workspace only: the presentation laptop is still to be tested by the owner.

---

# T19v: teacher-first V3.1, 27 Dec 2026

The test report, limits and owner checklist are in [RELEASE.md](RELEASE.md). Awaiting photographs, a test on the presentation laptop and an independent review. V3.0 remains the accepted release candidate and the fallback.
