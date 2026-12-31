# TICKETS: GreenSTEM

Version 3.32, 29 December 2026. Aligned with BRIEF.md v2.29, SPEC.md v2.33, ARCHITECTURE.md v1.25 and AGENTS.md. The Lesson Builder tickets (T00–T11, T06a–T06d) come first; the V3.0 demonstration (T13–T22) follows them.

**The MVP is exactly BRIEF's "Done means":** on a phone and a laptop, choose Form 2, a topic and standard, 60 minutes, water, mixed ability, BM → generate → see all 14 parts with the correct DSKP code and 2–3 ESD competencies → edit one line → regenerate the decision task and keep the edit → print the worksheet with no answers. Everything below serves that path. Everything else is listed under **After the MVP**.

**Count:** T00 (owner decisions) + **11 build tickets** + 3 added on 4 Dec 2026 (T06a–T06c: slides and video links) + 1 added on 10 Dec 2026 (T06d: visual refresh). Outside the build: one data task (D1) and one pilot-preparation task (P1).
**January capstone guaranteed line:** T00–T06 (working screens on a mock lesson). **Stretch:** T07–T10 (real AI, editing and regeneration). **Before any teacher uses it:** T11, D1, P1.

**How tickets are built.** These are larger than *Build With Me*'s one-hour tickets (owner decision, 3 Dec 2026). To keep review useful, each ticket lists its **commits in order**. Build and commit them one at a time; Codex reviews the ticket commit by commit. Every ticket follows the loop and definition of done in SPEC 14.1 (main-path and failure-path tests, server-side validation, safe errors with reference code, no secrets, plain-English commit messages with a "why").

**Using the mockups.** Screen tickets name their mockup. Match its layout, wording (BM and English) and flow, but build only the MVP parts; extras are listed under each ticket's **Out**.

Risk: **L** low, **M** medium, **H** high (money, secrets, curriculum accuracy or production).

---

## Decisions (approved by the owner, 3 Dec 2026; recorded in SPEC 7.1 and 15)

| # | Decision | Decided |
|---|---|---|
| 1 | Language | **TypeScript + Zod**. One Zod schema checks teacher input, AI output and the lesson the screens render |
| 2 | Rate limiting | **Vercel WAF rate-limit rule** on the two POST routes, per IP. No database. Global ceiling: **Gemini project spend cap plus prepaid credit**, plus code caps (max tokens per call, at most 2 retries). `GET /api/curriculum` edge-cached |
| 3 | Builder / reviewer | Claude Code builds; ChatGPT Codex reviews tickets and diffs |
| 4 | Hosting | Owner's Vercel Hobby account, project `greenstem-mvp`, region `sin1`. KPM/PPSTEM account before any real teacher uses it (P1) |
| 5 | Libraries | next, react, react-dom, tailwindcss, zod, vitest, @testing-library/react (no AI SDK; Gemini via `fetch`). Anything else needs owner approval |
| 6 | Pilot forms | 2027 pilot covers **Forms 2–3 on KSSM** |
| 7 | Repository | **`greenstem-mv`, public**, master copy of all documents. No secrets, personal data, unpublished KPM material or unlicensed DSKP text |
| 8 | MVP size | **T00 + 11 tickets**, built in small commits. Extras deferred (see After the MVP) |

---

## T00 · Owner decisions (no code)
**Outcome:** Nothing in the build stalls waiting for a decision.
**Acceptance:**
- ✅ Decisions 1–8 approved and recorded (3 Dec 2026). ✅ Documents aligned and in the repo.
- ☐ Round 1 mockup assumptions (SPEC 16 item 13): BM as default; rubric on TP levels; three ESD dimensions or four. (*Konteks tempatan* is deferred either way.)
- ☐ Sceptical review of BRIEF.md by a different model; findings answered.
- ☐ Capstone date known; milestone dates set in SPEC 14.
- ☐ Expert reviewers being recruited for the 3 January lessons (energy, water, waste).
- ☐ Developer named.
**Risk:** M. **Needs:** —

---

## M1–M3: January guaranteed line

### T01 · Scaffold: an app that builds, previews and fails politely
**Outcome:** The owner can open every change on a phone and a laptop, and any error shows a plain message with a reference code.
**Mockup:** `home.html`.
**Commits:**
1. `main` protected (changes only by owner-merged PR); GitHub secret scanning and push protection on; `.env.example` with placeholder names only.
2. Next.js (App Router) + TypeScript strict + Tailwind; approved libraries; lockfile; `dev`, `build`, `lint`, `typecheck`, `test` scripts; `build` fails on a type error.
3. Vercel project `greenstem-mvp` set to Next.js, functions in `sin1`, Fluid compute on; preview URL per branch.
4. `lib/errors.ts`: reference codes, safe BM/English messages, logs with code/route/status/timing only (test proves no content is logged); friendly not-found and error pages.
5. Home page: purpose statement, **Create a Lesson** button, no unmeasured claims.
**Also:** owner checks in the Hobby dashboard that a WAF rule can return 429 without upgrading; result recorded.
**Out:** Data, forms. **Risk:** M — after merge the live URL shows the app, not the static mockups (tell the owner before merging). **Needs:** T00

### T02 · Data and lesson schema
**Outcome:** The curriculum the teacher sees can never be sample data in production, and every part of the app agrees on what a complete lesson is.
**Commits:**
1. Zod schema for DSKP records (all SPEC 8.2 fields); data test that fails the build on a bad record or duplicate ID.
2. Sample data, clearly labelled: `dskp-form1/2/3.json` (`validationStatus: "sample"`, `[KOD SAMPEL 0.0.0]` style), `esd-framework.json` (eight UNESCO competencies, BM/English), minimal `sdg-mapping.json`, one sample exemplar; `config.json` (active edition per form, input limits, max retries 2, max tokens).
3. `lib/curriculum.ts`: topics by form, standards by topic, lookup by ID, active edition only; production loads `validated` only (test proves sample excluded); a fake KP2027 record proves editions are data-only.
4. `lib/schema.ts`: input schema (7 fields) and lesson schema (SPEC 9.2: 14 parts, five 5E stages, 2–3 ESD competencies, Science bridge, `sources`, separate `teacherAnswers`); mock lesson built from the mockups' sample ("Kenapa Kelas 2 Bestari lebih panas?") passes; a broken one fails.
**Out:** Official DSKP text (D1). **Risk:** H — curriculum accuracy. **Needs:** T01

### T03 · Create form
**Outcome:** A teacher picks form, topic and standard from official lists and sets the rest in under a minute, in BM or English.
**Mockups:** `create.html`, `create-mobile.html`.
**Commits:**
1. `lib/i18n/` with BM and English text from the mockups; BM | EN switch; default as confirmed in T00; three-step header (*Pilih → AI mendraf → Semak & ajar*).
2. `GET /api/curriculum`: validated lists with edition; 400 on unknown values; edge-cached.
3. The 8 fields in three groups; topic filters by form, standard by topic (code, text, edition shown); incompatible choices reset (F01, F02). No materials input (owner decision, 4 Dec 2026): the lesson lists what to prepare.
4. Inline validation (mobile error state as in the mockup), SAMPLE labels, "you will receive" list, privacy note.
**Wording (owner, 4 Dec 2026):** page heading **"Cipta Rancangan Pengajaran"** and submit button **"Jana Rancangan Pengajaran"**, replacing the mockup's "Bina pelajaran" and "Jana pelajaran", to match the Home page button.
**Out:** *Konteks tempatan*. **Risk:** M. **Needs:** T02

### T04 · Generate a lesson (mock AI)
**Outcome:** Pressing Generate runs the real server checks and shows a lesson, with no AI cost yet.
**Commits:**
1. `lib/ai/provider.ts` interface and `lib/ai/mock.ts` returning the mock lesson.
2. `POST /api/generate`: input schema; IDs must exist and be allowed in this build; 400 and **413** with reference codes; curriculum and `sources` attached by the server from data files.
3. Shared in-memory lesson state; simple waiting state with the teacher's choices; Generate disabled while waiting (no duplicates); errors with reference code and retry; lands on /results.
**Out:** Progress steps, cancel button, "Built from" panel (after MVP). **Risk:** M. **Needs:** T03

### T05 · Results
**Outcome:** A teacher sees the whole lesson, clearly marked as an AI draft, with answers kept away from the student worksheet.
**Mockups:** `summary.html`, `guide.html`, `decision-worksheet.html`, `assessment.html`.
**Commits:**
1. Results shell with the four tabs and the persistent "AI draft: check before use" notice; SAMPLE label when data is sample.
2. **Ringkasan:** one-page summary built from the lesson object (curriculum "attached by the system", objectives, ESD competencies with their stage, SDGs, Science bridge, 5E timing bar, materials and safety, decision task, assessment, prep-time estimate).
3. **Panduan Mengajar:** timed 5E stages with teacher and student actions, differentiation, STEM links, homework.
4. **Aktiviti Keputusan & Lembaran Kerja** (decision task and worksheet only) and **Pentaksiran** (rubric, formative assessment, teacher answers); test proves no answer content on the worksheet.
**Out:** Editing (T10). **Risk:** M — answers leaking to students. **Needs:** T04

### T06 · Print, Save as PDF and copy, on any device
**Outcome:** A teacher prints or saves tomorrow's materials from a phone or a laptop, and the worksheet never shows answers.
**Mockup:** `review-teach.html` (print panel only).
**Commits:**
1. Print panel: summary, 5E guide, worksheet, rubric, answer guide, each printable separately; Print, Save as PDF, Copy text; "lesson is not saved" warning.
2. Print styles: summary fits one A4 page (F04); printed worksheet has no answers (F09); works in Chrome and Edge.
3. Responsive and keyboard pass on Home, Create and Results: mobile, tablet, desktop; visible focus; labelled inputs; contrast (F10).
**Out:** Teacher checklist (after MVP). **Risk:** M. **Needs:** T05

**--- January capstone guaranteed line (T00–T06) ---**

---

## Added 4 Dec 2026 (owner decision, SPEC 5.2)

### T06a · Teaching slides in the browser
**Outcome:** A teacher projects a ready-made slide deck for the lesson, or saves it as a PDF.
**Commits:**
1. `lib/slides.ts`: builds the slides from the lesson object (title, objectives, one slide per 5E stage with teacher actions as notes, decision task and dimensions, systems/future question and action/reflection, worksheet prompts, homework). Tests prove no teacher answer appears.
2. Slide mode on /results: full screen, arrow keys and buttons, Esc to leave, slide counter; teacher notes shown below the slide on screen only.
3. Print the slides as a landscape A4 PDF, one slide per page.
**Out:** Editing slides in the app. **Risk:** L. **Needs:** T05

### T06b · Download the slides as PowerPoint
**Outcome:** A teacher downloads an editable .pptx to adapt in PowerPoint, Google Slides or Canva.
**Commits:**
1. pptxgenjs 4.0.1 (approved), loaded only when the teacher asks for the file.
2. The same slides as T06a, with teacher actions as speaker notes, GreenSTEM colours, file named after the lesson.
**Out:** Templates or themes per school. **Risk:** M (new library). **Needs:** T06a

### T06c · Related videos as YouTube search links
**Outcome:** A teacher finds a suitable video quickly, without the app ever inventing a link.
**Commits:**
1. `videoSearchTerms` (0–3) added to the lesson schema; the sample lesson carries two.
2. "Video berkaitan (carian YouTube)" on the teaching guide: one search link per term, opening in a new tab, with "preview before showing; prefer trusted channels". Tests prove only youtube.com search URLs are produced.
**Out:** An approved video list (consider before the pilot); any automatic video search. **Risk:** L. **Needs:** T05. T08 makes the AI suggest the terms.

---

### T06d · Visual refresh (Round 2 design)
**Outcome:** A teacher opening GreenSTEM finds it clear, warm and inviting on a phone and a laptop, and nothing about how it works has changed.
**Design:** Round 2 (SPEC 6, design tokens). Export the six screens to `mockups/round2/` first.
**Commits:**
1. Tokens: `app/globals.css` theme colours from SPEC 6; Plus Jakarta Sans headings with `next/font` (no new package); focus ring; reduced-motion rule.
2. Shell: `SiteHeader`, `StepHeader` (pill with the current step filled), `LanguageSwitch` (segmented pill).
3. Home: heading "Terokai Sains, Mencetus Pemikir Lestari" (owner, 10 Dec 2026; English pending); hero band with contour-line background, the sample lesson card (SAMPLE label kept), five-step chain, three steps, fact strip. Below the steps, a "Di bilik darjah" row of three photos (owner, 10 Dec 2026). All photos are AI-generated illustrations, compressed, stored in `public/images/` and labelled as illustrations in their alt text and on the page. Dot-grid page background elsewhere.
4. Create: option buttons for form, theme (with icons), proficiency and language as real radio groups (keyboard: arrows move, Space selects); standard shown as a card with code, edition and SAMPLE label. Same seven fields, same validation and error states.
5. Generating: the waiting state from Round 2 with the teacher's choices; no ticks for checks that have not run; animation off under reduced motion.
6. Results: lesson banner with actions (Tayang slaid, Cetak & PDF, PowerPoint), AI-draft notice, tabs, summary cards, worksheet shown as a page with "Tiada jawapan"; slide mode colours.
7. Print pass: all printouts plain (SPEC 6 rule); summary still one A4 page (F04); worksheet still has no answers (F09).
**Acceptance:** screens match Round 2 at 390 px, 768 px and 1280 px; all existing tests pass unchanged; F04, F09 and F10 re-checked and recorded; contrast checked on every text colour pair; no new library.
**Out:** New features, wording changes other than the few new Round 2 labels (e.g. "Tayang slaid", "Tiada jawapan"), each added in BM and English in `lib/i18n`, the "Built from" panel, kit loans. **Risk:** L–M (print layout can break). **Needs:** T06c

---

## M4–M5: Stretch

### T07 · Spending and abuse limits (before any AI call)
**Outcome:** A bug or a stranger cannot run up the AI bill, and a room of ten teachers can still work.
**Commits / owner steps:**
1. Owner sets the Gemini project spend cap, prepaid credit and alerts (paid tier), and confirms the cap pauses calls. Result recorded.
2. Owner adds one Vercel WAF rule: per IP, fixed window, on both POST routes, returning 429, sized for ~10 teachers behind one school IP. Documented in README.
3. Friendly BM/English "Too many requests" message for 429.
**Out:** Any database or Redis counter. **Risk:** H — money. **Needs:** T04

### T08 · Real AI, grounded in the curriculum
**Outcome:** The server asks Gemini for a lesson built from the selected curriculum and the teacher's choices, and we know how long a teacher waits.
**Commits:**
1. `lib/ai/gemini.ts`, the only file that knows Gemini (REST via `fetch`, no SDK); `GEMINI_API_KEY` and `AI_MODEL` from server-only variables; timeout and token cap. Owner creates separate dev, preview and production keys; the agent never sees production; nothing touches the public repo.
2. `lib/prompts.ts`: fixed rules (Science first), selected DSKP records, ESD and SDG extracts, one exemplar; BM and English; asks for the materials to prepare for the topic (low-cost, with quantities and alternatives); the T10 regenerate instruction goes in a marked data field (injection test proves it stays data); structured output against the lesson schema; 0–3 YouTube search terms, never URLs (SPEC 5.2).
3. One timed real call recorded (seconds, tokens). If well over 60 s, stop and decide on streaming or a two-step design.
**Risk:** H — secrets and money. **Needs:** T07

### T09 · Lesson checks and clear failures
**Outcome:** A broken lesson never reaches a teacher, and DSKP codes are always the official ones.
**Commits:**
1. `lib/checks.ts` structure: all 14 parts; five 5E stages in order; minutes add up; no answers on the worksheet.
2. ESD and language: 2–3 valid competencies each pointing to a real stage; trade-off task, systems/future question, action/reflection step; output in the chosen language.
3. At most 2 retries, then **502**; timeout **504**; server overwrites curriculum fields; token count in logs (F11).
**Out:** Judging quality (expert reviewers). **Risk:** H. **Needs:** T08

### T10 · Edit and regenerate without losing work
**Outcome:** A teacher edits any part, redoes one section without losing their edits, and is warned before losing the lesson.
**Mockup:** `review-teach.html` (regenerate panel).
**Commits:**
1. Inline editing on all four tabs; edits in browser memory; summary, print and copy show edits (F06).
2. `POST /api/regenerate`: allowed section IDs; 400/413; curriculum rebuilt from IDs, never from browser text; returns one section plus any conflicts; same checks as T09.
3. Regenerate button per section with an optional instruction; other sections and edits preserved (F07); **plain warning** if the new section clashes (e.g. lesson now 65 of 60 minutes).
4. Warning before leaving or refreshing; clear BM/English state for every error (400, 413, 429, 502, 504, 500, offline).
**Out:** The three conflict choices (after MVP). **Risk:** M. **Needs:** T09

---

## M6: Before any teacher uses it

### T11 · Release check
**Outcome:** We can show, with evidence, that the MVP works and is safe to put in front of teachers.
**Commits / steps:**
1. Security pass: build output and repo history scanned for keys; no unsafe HTML; security headers; limits re-tested; no lesson storage (F12).
2. Real-AI smoke test on a controlled budget: BM and English, each theme; 14 parts; correct codes; median, range and failures against 60 s.
3. F01–F12 run and recorded with date, tester, result, evidence; failures fixed or ticketed.
4. README: setup, deployment, tests, curriculum coverage, model, costs, privacy and provider retention, printing, WAF rule, known limitations.
**Risk:** M. **Needs:** T10

---

## Outside the build

| ID | Task | When |
|---|---|---|
| **D1** | Load official KSSM DSKP records, Forms 2–3 first, **after reproduction permission** (the repo is public); state coverage in UI and README; check every code against source | When BPK files and permission arrive (SPEC blockers #1, #3) |
| **P1** | Move Vercel project, keys and WAF rule to a KPM/PPSTEM-owned account; decide whether the repo stays public. Plan first: what moves, what could break, how to undo | Before any real teacher uses the app (SPEC blocker #7) |
| — | Fixes from expert review: one ticket per blocking finding | After expert review |

**January also depends on (not tickets):** three expert-reviewed lessons (energy, water, waste), the pilot evaluation design, and the Round 1 mockups as a fallback demonstration.

---

## V3.0 demonstration (owner decision, 26 Dec 2026; SPEC 18)

**T13, T14a and T14b are accepted (owner, 26 Dec 2026). T15–T19 are provisionally approved as the critical path: each phase is reviewed before the next begins. T20–T22 are stretch.** Dates are proposals that work back from the 2 January freeze.

If time runs short, protect in this order: reliability; curriculum integrity; one complete journey; professional design; working interactions; accurate calculations; a clear line between actual and simulated.

**Offline comes first (mandatory, 26 Dec 2026; SPEC 18.9).** T14a and T14b are new and go ahead of every other feature. Each later ticket must also work offline before it is done.

| Order | Ticket | Outcome | Key acceptance | Target |
|---|---|---|---|---|
| 0 | **T13 One baseline** | AI, design, kit demo and documents work as one | All tests from both lines pass; safeguards kept; offline review recorded; `main` untouched | 26 Dec |
| 1 | **T14a Standalone fallback and true labels** (accepted by the owner, 26 Dec 2026) | The flagship lesson can be shown with no website and no network | F26, and F13 for lessons. One folder: lesson, slides, worksheet, rubric, PowerPoint, PDFs. A mock no longer carries the "AI draft" notice, and SAMPLE curriculum no longer says it comes from a validated record. The approved identity wording replaces the KPM header | 27 Dec |
| 2 | **T14b Installable offline app** (accepted by the owner, 26 Dec 2026; checks on the preview and laptop pending) | A teacher installs once, disconnects and keeps teaching | F22–F25. Manifest, service worker, content pack, status label, AI disabled with a reason, lessons saved on the device; "not saved" wording corrected | 28 Dec |
| 3 | **T15a Lesson quality and Cool School** (accepted by the owner, 27 Dec 2026; curriculum validation, expert review and a physical trial pending) | Students investigate, design, test and recommend only what they tested | F28, F29, F30. Lesson and checks as SPEC 18.10; teacher review requested | 27 Dec |
| 4 | **T15v Visual resources** (accepted by the owner, 27 Dec 2026; scientific validation, curriculum review and device tests pending) | Students and teachers get diagrams, illustrated steps, tables, blank graphs and sketch spaces in every output | F34–F38. Seven templates (SPEC 18.11); no answers on student materials; teacher checks every diagram | 28 Dec |
| 5 | **T15b Classroom Readiness and journey bar** (built 27 Dec 2026, awaiting owner review) | A teacher learns a feasible way to teach the challenge, and sees one journey | F14, F27, F31, F32, F33. Overrides kept; works offline | 29 Dec |
| 5a | **T15c Lesson Bank concept** (deferred until after the defence; owner, 27 Dec 2026) | A visitor sees that GreenSTEM uses existing knowledge first | One panel: the two lessons and labelled candidate references (SPEC 18.12). No content imported; no institution shown as a partner. Dropped first if anything slips | 29 Dec, only after T15b |
| 6 | **T17 Mobilise and Connect, one screen** *(built; conditionally accepted; refined as **T17r** for specialist equipment, conditionally accepted)* | A teacher sees what to use first and which local challenge fits | F15, F17. Asset First order; KitShare and KitDirect as proposed services; the kit banner no longer claims an unconfirmed kit has everything | 30 Dec |
| 7 | **T18 Measure: GSCA** *(built, conditionally accepted)* | A leader sees what a pilot would measure | F16, F27. Percentage points; missing stays missing; targets never look like results | 30 Dec |
| 8 | **T16 Identify and Improve, one screen, with the basic Public Value Simulator** *(built, conditionally accepted)* | A leader sees need, trade-offs and the decision to make | F13, F18, F27. Synthetic figures; owning, pooled sharing and a managed service compared for **specialist equipment**, with editable, labelled assumptions; no model favoured; no saving claimed | 31 Dec |
| 9 | **T19 Rehearsal and final offline build** *(built, awaiting review; laptop rehearsal is the owner's)* | The presenter can show the journey with or without a network | F19, F25, F26 on the presentation laptop; standalone folder rebuilt with the whole journey; recording made; copies on two USB drives | 1 Jan |
| 10 | **T19v Teacher-first V3.1** *(built; photographs, laptop test and review pending)* | A teacher meets four simple actions; the presenter tells one teacher's day in three minutes | SPEC 18.19. V3.0 kept unchanged as the fallback. Photographs integrated by 30 Dec; laptop, projector and remote on 1 Jan; V3.1 or V3.0 chosen on 2 Jan | 1 Jan |
| 11 | **T19w Guided ESD Project-Based Learning** *(built, awaiting review)* | A teacher sees how one lesson becomes a proposed four-week project | SPEC 18.20. Existing lesson, rules and figures unchanged; unwritten materials labelled. Last change before the freeze | 28 Dec |
| 12 | **T19x Photographs, visit pathway and devices** *(built, awaiting review)* | The story is told with one consistent class; a teacher can choose how to work with an expert | SPEC 18.21. No change to rules, figures, privacy or offline design. Register lists every fault found | 29 Dec |
| 13 | **T19y Sustainability narrative** *(built, awaiting review)* | The showcase opens and closes on sustainability | SPEC 18.22. Wording only, both languages; the fairness message moves to the offline step | 28 Dec |
| 14 | **T19z Friendly start and programme integration** *(both parts built, awaiting review)* | A teacher starts from a topic or from what the school already does, and both lead to the same builder | SPEC 18.24. Part 1: homepage, menu, labels, phone layout; checkpoint commit `0c1440d`. Part 2: two-way integration and an Eco-Schools Energy variant of Cool School. **Out:** programme database, dashboards, programme management, sign-in, PBL library |
| — | **Freeze** | Only blocking fixes after this | Full regression (F20), Wi-Fi off | 2 Jan |
| — | T20 LocalConnect module; T21 full Public Value Simulator; T22 Kit operations and Hab STEM workflow | *Stretch* | F17; F18; F15 | — |

**If the schedule slips again, cut in this order:** T15c; the photograph; the blank-label diagram; the annotated answer diagram; the simulator's editable assumptions. Never cut: concept diagram, model set-up, data table, blank graph, sketch space, T15a, T18 and T19.

**T24 · Checkpoint 1: four pillars, guided teaching and the offline GSCA Toolkit (owner approved, 28 Dec 2026).** Built; review pending. SPEC 18.25. The PDFs and Excel files are made by `scripts/toolkit.mjs` and `scripts/toolkit_xlsx.py`, run by hand, with results committed.

**T24r · Checkpoint 1 revised: PBD with ESD evidence (owner approved, 28 Dec 2026).** Built; review pending. SPEC 18.26. Removes GSCA from every active screen, file and package. Original kept in the V3.0, Part 1 and first Checkpoint 1 packages and in Git history.

**T25 · Checkpoint 2: Government Workspace (owner approved, 28 Dec 2026).** Built after T24r passed regression testing; review pending. SPEC 18.27. Four views; at least one working what-if graph with a threshold and an interpretation; the 67% use finding stays; no invented thresholds; no advice to create demand to reach 70%. If time is short, fewer scenarios, never none.

**T26 · Final strategic refinement (owner approved, 29 Dec 2026, 01:50).** Built; review pending. SPEC 18.29. A: simpler teacher pages and homepage motion. B: pilot, indicators and decision rules. C: budget, audit and stage gates. D: showcase, documents, regression and packaging. If motion adds risk, keep the still photograph. An amount that cannot be reconciled leaves the active screens. Freeze stays 2 January 2027.

**T33 · One-minute KPM demonstration (owner approved, 31 Dec 2026, 13:09).** Built; review pending. SPEC 18.36. Checkpoint before it: `e41455b`.

**T32 · School programme in the showcase (owner comment, 31 Dec 2026).** Built; review pending. SPEC 18.35. Checkpoint before it: `4401394`.

**T31 · Shorter KPM Workspace (owner comments, 31 Dec 2026).** Built; review pending. SPEC 18.34. Checkpoint before it: `aaccbdf`.

**T30 · The plan first (owner approved, 29 Dec 2026, 21:51).** Built; review pending. SPEC 18.33. Checkpoint before it: `db67c91`.

**T29 · One continuous journey, complete plan, digital PBD (owner approved, 29 Dec 2026, 20:44).** Built; review pending. SPEC 18.32. Checkpoint before it: `48ff41e`. Out: student accounts, sending records, automatic TP, new rubric, projects for other topics.

**T28 · Simple teacher screens (owner approved, 29 Dec 2026, 10:45).** Built; review pending. SPEC 18.31. One menu, one question at a time, one main button. Checkpoint before it: `191a3f0`.

**T27 · One plan, adapted; Ruang KPM (owner approved, 29 Dec 2026, 09:30).** Built; review pending. SPEC 18.30. Reproduce the fault first. Out: AI adaptation, templates for other lessons, saving the project, new PDFs, any change to finances.

**Proposed for after the defence:** AI-generated illustrations; visual templates for other topics; Transform generation; Engineer exemplars for other themes; private loading of research figures in the app (F21; show them only in the private defence slides); a separate ecosystem home page (T14), because the journey bar does that job.

**After T14b (owner, 26 Dec 2026):** the integrated journey comes first: Classroom Readiness, STEM kits, LocalConnect, GSCA and the public value decision. The Lesson Builder is one pillar, not the whole intervention. No more time goes into the offline app beyond blocking faults.

**Owner's part:** the presentation laptop is needed by 28 December for a real installation test, because a managed KPM device may block installing web apps.

**Water lesson:** moved to the proposed consultancy pilot (owner, 26 Dec 2026). The original heat lesson is the technical fallback.

---

## After the MVP (designed, deliberately not built yet)

| # | Item | Source | Why it can wait |
|---|---|---|---|
| A1 | *Konteks tempatan* (local context) field | `create.html` | A scope change still pending approval; the decision task works without it |
| A2 | Generating screen: progress steps, cancel button, "Built from" panel | `generating.html` | A simple waiting state proves the flow; the panel needs no new server work (`sources` already returned) |
| A3 | Three choices when a regenerated section clashes | `review-teach.html` | A plain warning plus editing covers F07 |
| A4 | Teacher checklist before teaching, including the *Semak ESD* card (owner, 10 Dec 2026: six system ticks from T09, five teacher-judgement tick boxes; SPEC 6) | `review-teach.html`; Round 2 design, Results › Ringkasan | A reminder only; the AI-draft notice carries the same message. Criteria need BPK/IPG review first. Small build once T09 exists: no new data, nothing stored |
| A5 | Rubric descriptors on official TP levels | `assessment.html` | Needs BPK confirmation of the format |
| T12 | Kit loan requests in the app (owner decision, 10 Dec 2026): kit badge on the materials list, request form (name, school code, official email, week, number of classes, consent), confirmation with reference number | Round 2 design, `KitRequest` screen; SPEC 16 item 15 | Builds only after data-governance sign-off, a decided request store, and the secretariat's loan rules. The first feature that keeps personal data, so it is planned separately. **Demo built 10 Dec 2026 for the capstone panel** (`/kit`, owner request): locked sample values, no network request, nothing stored, labelled DEMO; sample kit for the heat topic only |

Revisit after the first user test with a real teacher: build only the items teachers actually miss.

---

## Change log

| Version | Date | Change |
|---|---|---|
| 3.32 | 31 Dec 2026 | T33 built |
| 3.31 | 31 Dec 2026 | T32 built |
| 3.30 | 31 Dec 2026 | T31 built |
| 3.29 | 29 Dec 2026 | T30 built |
| 3.28 | 29 Dec 2026 | T29 built |
| 3.27 | 29 Dec 2026 | T28 built |
| 3.26 | 29 Dec 2026 | T27 built |
| 3.25 | 29 Dec 2026 | T26 built |
| 3.24 | 29 Dec 2026 | T25 changed: pilot of six schools for three months; growth and timetable What-if |
| 3.23 | 28 Dec 2026 | T25 built |
| 3.22 | 28 Dec 2026 | T24r built: PBD–ESD Toolkit replaces GSCA |
| 3.21 | 28 Dec 2026 | T24 built; T25 approved and next |
| 3.20 | 28 Dec 2026 | T19z Part 2 built and tested; awaiting owner and teacher review |
| 3.19 | 28 Dec 2026 | T19z added in two parts; Part 1 built |
| 3.18 | 28 Dec 2026 | From acceptance testing: simulated request made visible; proposed way to borrow added |
| 3.17 | 28 Dec 2026 | T19y: final opening and tagline wording |
| 3.16 | 28 Dec 2026 | T19y built; V3.1 provisionally preferred for the defence; two photographs to be replaced |
| 3.15 | 28 Dec 2026 | T19w provisionally accepted for teacher review; T19x built |
| 3.14 | 27 Dec 2026 | V3.1 foundation provisionally accepted; T19w built. No further feature is authorised |
| 3.13 | 27 Dec 2026 | T19 conditionally accepted; T19v approved and built on `feature/greenstem-v3.1-visual` |
| 3.12 | 27 Dec 2026 | T16 conditionally accepted; T19 built; T15c deferred; scope frozen |
| 3.11 | 27 Dec 2026 | T18 conditionally accepted; T16 built. Only T19 and the optional T15c remain |
| 3.10 | 27 Dec 2026 | T17r conditionally accepted; T18 built with the Thermal Detectives card. T16 is mandatory next |
| 3.9 | 27 Dec 2026 | T17 conditionally accepted; T17r added and built. T16 compares specialist equipment, not thermometers |
| 3.8 | 27 Dec 2026 | T15b conditionally accepted. Order changed by the owner: T17, then T18; T15c deferred until the journey is established. T17 built. The basic simulator and Command Centre (T16) stay in the core demonstration |
| 3.7 | 27 Dec 2026 | T15v accepted; T15b built; T15c approved as optional; no unrelated Lesson Builder features until the journey is complete |
| 3.6 | 27 Dec 2026 | T15a accepted; T15v built a day early; T15c proposed as optional |
| 3.5 | 26 Dec 2026 | T15 approved; T15a built and awaiting review; water lesson moved to the pilot |
| 3.4 | 26 Dec 2026 | Proposed: T15v visual resources added; T17 and T16 reduced to one screen each; dates and cut order revised |
| 3.3 | 26 Dec 2026 | T14b accepted. Proposed: T15 split into T15a (lesson quality) and T15b (readiness and journey); order and dates revised; deferrals listed |
| 3.2 | 26 Dec 2026 | T13 accepted, T14a authorised; header wording moved from T14 to T14a |
| 3.1 | 26 Dec 2026 | Offline-First: T14a and T14b added and placed first; order changed so the offline functions come before the ecosystem home; basic simulator moved into T16; cut order and laptop test added |
| 3.0 | 26 Dec 2026 | T13: both v2.3 editions combined; V3.0 tickets T13–T22, target dates and water lesson gate added |
| 2.3 (design line) | 10 Dec 2026 | Owner decision: T06d visual refresh to the Round 2 design added (SPEC 6). No functional change |
| 2.3 (AI line) | 4 Dec 2026 | Owner decision: Google Gemini API replaces OpenAI (T07 step 1, T08 commit 1, decisions 2 and 5) |
| 2.2 | 4 Dec 2026 | Owner decision: T06a slide mode, T06b PowerPoint download, T06c YouTube search links added after the January line (SPEC 5.2) |
| 2.1 | 4 Dec 2026 | Owner decision: no materials input. T02, T03 and T08 updated; the form has seven fields and the lesson lists the materials to prepare |
| 2.0 | 3 Dec 2026 | **MVP cut.** 38 tickets reduced to 11, each with ordered commits for review. Mapping from v1.2: T01 ← T01–T04, T12; T02 ← T05–T07, T09, T10; T03 ← T08, T11, T13; T04 ← T14, T15, T22; T05 ← T16–T18; T06 ← T19, T20, T32; T07 ← T21; T08 ← T23, T24; T09 ← T25–T27; T10 ← T29–T31, T33; T11 ← T28, T34, T36, T37. T35 → data task D1; T38 → pilot preparation P1; T13a and mockup extras → After the MVP (A1–A5). Decision 8 added. Nothing required by BRIEF or tests F01–F12 removed |
| 1.2 | 3 Dec 2026 | Built on the repo's mockups: each screen ticket named its mockup; T13a conditional; public-repo safeguards |
| 1.1 | 3 Dec 2026 | Owner approved decisions 1–5; pilot Forms 2–3 added |
| 1.0 | 3 Dec 2026 | First full list (T00 + 38) |
