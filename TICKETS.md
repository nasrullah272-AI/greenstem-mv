# TICKETS: GreenSTEM Lesson Builder

Version 1.2, 3 December 2026. Aligned with BRIEF.md v1.2, SPEC.md v1.5, ARCHITECTURE.md v0.4, AGENTS.md and the Round 1 mockups in `mockups/`.

**Count:** 1 owner decision ticket (T00) + 38 build tickets (T01–T38) + 1 conditional ticket (T13a, only if *Konteks tempatan* is approved) + expert-review fixes (T39+, unsized).
**January capstone guaranteed line:** T00–T20 (M0–M3). T21–T34 are stretch (M4–M5). T35–T39 need official data and reviewers (M6).

Every ticket follows the loop in SPEC 14.1: cold review by a second model → new branch, "Let's discuss approach" → owner checks in the browser against the acceptance criteria **and the named mockup** → different-model diff review → fix → merge. Every ticket must also meet the **definition of done** in SPEC 14.1 (main-path and failure-path tests, server-side validation, safe errors with reference code, no secrets, small commits with a "why"). Those items are not repeated below.

**Using the mockups.** Screen tickets name the mockup they follow (in `mockups/`). Match its layout, wording (BM and English) and flow. Where a mockup shows something marked [Mockup R1 — pending] in SPEC, build it only after the owner approves it in T00.

Risk: **L** low, **M** medium, **H** high (touches money, secrets, curriculum accuracy or production).

---

## Decisions (approved by the owner, 3 Dec 2026; recorded in SPEC 7.1 and 15)

| # | Decision | Decided |
|---|---|---|
| 1 | Language | **TypeScript + Zod**. One Zod schema checks teacher input, AI output and the lesson the screens render |
| 2 | Rate limiting | **Vercel WAF rate-limit rule** on the two POST routes, per IP. No database. The global ceiling is the **OpenAI project hard spending limit**, plus code-level caps (max tokens per call, at most 2 retries). `GET /api/curriculum` is cached at the edge instead of rate-limited |
| 3 | Builder / reviewer | Claude Code builds; ChatGPT Codex reviews diffs and tickets |
| 4 | Hosting | Owner's personal Vercel Hobby account, project `greenstem-mvp`, region `sin1`. Move to a KPM/PPSTEM-owned account before any real teacher uses it (T38) |
| 5 | Libraries | next, react, react-dom, tailwindcss, zod, openai, vitest, @testing-library/react. Anything else needs owner approval (AGENTS.md) |
| 6 | Pilot forms | 2027 pilot covers **Forms 2–3 on KSSM**. Form 1 added only after KP2027 Form 1 records are confirmed by BPK and validated |
| 7 | Repository | **`greenstem-mv`, public**, is the master copy of all documents. No secrets, personal data, unpublished KPM material or unlicensed DSKP text ever committed |

---

## M0 Kick-off

### T00 · Owner decisions and accounts (owner only, no code)
**Outcome:** The owner has made the decisions the build depends on, so no ticket stalls on them.
**Acceptance:**
- ✅ Decisions 1–7 approved and recorded in SPEC 7.1 and 15 (3 Dec 2026).
- ✅ Superseded 30 Nov brief archived in `docs/`; documents aligned and committed to the repo (BRIEF 1.2, SPEC 1.5, ARCHITECTURE 0.4, TICKETS 1.2).
- ☐ Round 1 mockup assumptions confirmed or changed (SPEC 16 item 13): BM as default language; *Konteks tempatan* field (scope change); rubric on TP levels; three ESD dimensions or add cultural.
- ☐ Sceptical review of BRIEF.md by a different model done; findings answered.
- ☐ Capstone presentation date known; milestone dates set in SPEC 14.
- ☐ Expert reviewer recruitment started for the 3 January lessons (energy, water, waste).
- ☐ Developer named (SPEC blocker #6).
**Out:** Any code. Any OpenAI key (created in T23).
**Data:** None. **Risk:** M — every later ticket inherits these choices. **Needs:** —

---

## M1 Scaffold

### T01 · The repository is ready for code
**Outcome:** The code has a safe home, and the agent reads the house rules every session.
**Acceptance:**
- ✅ Repo `greenstem-mv` holds BRIEF, SPEC, ARCHITECTURE, TICKETS, AGENTS, CLAUDE.md (points to AGENTS.md), README, `docs/` and `mockups/`.
- `main` protected in GitHub settings: no direct pushes; changes arrive by pull request merged by the owner.
- `.env.example` with placeholder names only (`OPENAI_API_KEY=`, `AI_MODEL=`); `.gitignore` already excludes `.env*`.
- GitHub secret scanning and push protection switched on (free for public repos).
**Out:** App code. **Data:** None. **Risk:** M — public repo. **Needs:** T00

### T02 · A blank app that builds, lints and tests
**Outcome:** A developer can run the app locally and the checks pass.
**Acceptance:**
- Next.js (App Router) + TypeScript (strict) + Tailwind; approved libraries only; lockfile committed.
- `npm run dev`, `build`, `lint`, `typecheck`, `test` all work; `build` fails on a type error.
- One placeholder Home page and one passing sample test.
- `mockups/` left untouched. Owner told before merge: after this merge the production URL shows the app placeholder, not the static mockups (ARCHITECTURE 3).
**Out:** Real pages, data. **Data:** None. **Risk:** M — changes what the live URL shows. **Needs:** T01

### T03 · A preview link for every change
**Outcome:** The owner can open each branch on a phone and a laptop before merging.
**Acceptance:**
- Existing Vercel project `greenstem-mvp` confirmed linked to `greenstem-mv`; preview URL per branch over https.
- Functions pinned to `sin1`; Fluid compute on; framework preset switched to Next.js.
- Owner confirms in the Hobby dashboard that a WAF rate-limit rule can return **429** without a Pro upgrade. Result recorded. If not, raise a scope decision before T21.
**Out:** Production domain; any secret. **Data:** None. **Risk:** M — production deploy path. **Needs:** T02

### T04 · Polite errors with a reference code
**Outcome:** When something goes wrong, a teacher sees a plain message and a code they can quote, never technical detail.
**Acceptance:**
- `lib/errors.ts`: generates reference codes; maps error types to safe BM/English messages; logs code, route, status and timing only.
- A test proves the logger never writes prompts, lesson content or teacher-entered text.
- Friendly BM/English not-found and error pages showing the reference code, in the mockups' visual style.
**Out:** AI-specific errors (T27). **Data:** None. **Risk:** L. **Needs:** T02

---

## M2 Data layer

### T05 · Curriculum records can't be wrong silently
**Outcome:** A bad curriculum record is caught before it reaches a teacher.
**Acceptance:**
- Zod schema for DSKP records with every SPEC 8.2 field; `edition` and `validationStatus` required.
- A data test validates every file in `data/` and fails the build on a bad record or duplicate ID.
**Out:** Real DSKP data (T35). **Data:** Schema only. **Risk:** M. **Needs:** T02

### T06 · Sample curriculum and settings
**Outcome:** Development can start before official DSKP files arrive, without anyone mistaking sample data for official data.
**Acceptance:**
- `dskp-form1/2/3.json` with a few clearly invented sample records each, `validationStatus: "sample"`, using the mockups' placeholder style (`[KOD SAMPEL 0.0.0]`).
- `materials.json`: the checkbox list from the Create mockup (thermometer, stopwatch, data logger, student smartphone, …), BM and English.
- `config.json`: `activeEdition` per form; input limits (duration range, default 60, materials max length, request body max size, max retries 2, max output tokens).
- All records pass the T05 test.
**Out:** Official text. **Data:** data/*.json. **Risk:** M — sample must never look official. **Needs:** T05

### T07 · Only the right curriculum is shown
**Outcome:** A teacher sees only topics and standards for their form, from the active edition, and never sample data in production.
**Acceptance:**
- `lib/curriculum.ts`: list topics by form; list standards by topic; look up by ID; active edition only.
- In production builds, only `validated` records load; a test proves sample records are excluded.
- Adding a second edition is a data change only (test with a fake KP2027 record).
**Out:** UI. **Data:** reads data/. **Risk:** H — curriculum accuracy. **Needs:** T06

### T08 · Curriculum lists for the form
**Outcome:** The Create form can load the right dropdown options.
**Acceptance:**
- `GET /api/curriculum?form=&topic=&lang=` returns validated lists, each with its edition; 400 for unknown values.
- Responses cached at the edge (curriculum only changes on deploy).
**Out:** Rate limiting (not needed: cached, read-only, no AI). **Data:** reads data/. **Risk:** L. **Needs:** T07, T04

### T09 · One definition of a lesson
**Outcome:** Screens, AI checks and tests all agree on what a complete lesson is.
**Acceptance:**
- `lib/schema.ts`: input schema (8 fields, limits from config.json) and lesson schema per SPEC 9.2 (all 14 components; `teachingSequence` exactly five 5E stages with IDs; `esdCompetencies` 2–3 items with `stageId` and `evidence`; `scienceBridge`; `sources`; `warnings`).
- `teacherAnswers` is a separate field from `worksheet`; the worksheet schema has no answer fields.
- A mock lesson fixture built from the mockups' sample lesson ("Kenapa Kelas 2 Bestari lebih panas?", BM and English, clearly SAMPLE) passes the schema; a broken fixture fails it.
**Out:** Semantic checks such as timing sums (T25). **Data:** tests/fixtures. **Risk:** H — every later ticket depends on it. **Needs:** T05

### T10 · ESD and SDG reference data
**Outcome:** Lessons can name real UNESCO ESD competencies and honest SDG links.
**Acceptance:**
- `esd-framework.json`: the eight UNESCO competencies, BM and English names, source citation; status `sample` until validated.
- `sdg-mapping.json` skeleton (SDG 4.7 always; others by theme); `exemplars.json` format plus one sample exemplar (E-03 in the mockups) that passes the lesson schema.
- All pass the data test.
**Out:** The 12 real exemplars (content work, outside tickets). **Data:** data/*.json. **Risk:** M. **Needs:** T09

---

## M3 Screens with the mock lesson

### T11 · Bahasa Melayu or English throughout
**Outcome:** A teacher can use the whole interface in BM or English.
**Mockups:** all; wording taken from them.
**Acceptance:** `lib/i18n/` with BM and English strings; BM | EN switch on every page; default language as confirmed in T00 (BM in the mockups); `StepHeader` showing *Pilih → AI mendraf → Semak & ajar*; no hard-coded interface text; a test fails on a missing key.
**Out:** Generated content language (T24). **Data:** None. **Risk:** L. **Needs:** T02, T00

### T12 · Home page
**Outcome:** A teacher understands what the tool does and starts a lesson in one click.
**Mockup:** `home.html`.
**Acceptance:** Purpose statement, **Create a Lesson** button, BM/English; no unmeasured claims (owner checks the wording).
**Out:** Marketing content. **Data:** None. **Risk:** L. **Needs:** T11

### T13 · The Create form
**Outcome:** A teacher picks form, topic and standard from official lists and sets the rest in under a minute.
**Mockups:** `create.html`, `create-mobile.html`.
**Acceptance:**
- The 8 fields in three groups (A Kurikulum, B Kelas anda, C Bahasa pelajaran), labelled; topic filters by form, standard by topic, with code, text and edition shown; changing form or topic resets incompatible choices (F01, F02).
- Materials as checkboxes from `materials.json` plus optional short text, with a character counter.
- Inline hints for missing or invalid values (mobile error state as in `create-mobile.html`); SAMPLE label beside sample records; "you will receive" list and privacy note.
**Out:** *Konteks tempatan* (T13a, only if approved); submitting (T15). **Data:** via T08. **Risk:** M. **Needs:** T08, T11

### T13a · Local context field (conditional)
**Built only if the owner approves the scope change in T00.**
**Outcome:** A teacher can describe a real issue at their school, and the decision task starts from it.
**Mockup:** `create.html` (*Konteks tempatan*).
**Acceptance:** Optional field, max 200 characters with counter, "do not enter student names" hint; added to the input schema; treated as data only; never logged; passed to the prompt in a marked data field (T24).
**Out:** —. **Data:** None stored. **Risk:** M — free text from teachers. **Needs:** T13, T00 approval

### T14 · Generate returns a lesson (mock)
**Outcome:** Pressing Generate goes through the real server checks and returns a lesson, without any AI cost yet.
**Acceptance:**
- `POST /api/generate` validates input with the T09 schema; IDs must exist and be allowed in this build.
- 400 for bad input, **413** for an oversized body, both with reference codes; returns the mock lesson on success.
- Curriculum and `sources` on the returned lesson come from data files, not from the request.
**Out:** AI provider (T22). **Data:** reads data/, fixture. **Risk:** M. **Needs:** T09, T04

### T15 · From form to results, with an honest waiting screen
**Outcome:** A teacher presses Generate once, sees what is happening and what the lesson is built from, and lands on their lesson.
**Mockup:** `generating.html`.
**Acceptance:**
- Shared in-memory lesson state; button disabled during a request (no duplicate submits).
- Generating screen with the teacher's choices and a **cancel** button; progress shown as a sequence in progress, never ticking checks that have not run (ARCHITECTURE 3).
- "Built from" (*Dibina daripada*) panel filled from `sources`.
- Errors shown with reference code and a retry option; lands on /results.
**Out:** Real progress streaming; editing (T29). **Data:** Browser memory only. **Risk:** L. **Needs:** T13, T14

### T16 · One-page summary
**Outcome:** A teacher sees the whole lesson on one page at a glance.
**Mockup:** `summary.html`.
**Acceptance:**
- Ringkasan tab built from the lesson object (title, curriculum with "attached by the system" note, objectives and success criteria, ESD competencies with the stage that builds each, SDG links, Science bridge, 5E timing bar, materials and safety, decision task with its three dimensions, assessment overview, preparation-time estimate).
- Persistent `AiDraftNotice` in BM/English; SAMPLE label when data is sample; copy button.
**Out:** Print layout (T19). **Data:** Browser memory. **Risk:** L. **Needs:** T15

### T17 · Teaching guide
**Outcome:** A teacher can follow the lesson stage by stage.
**Mockup:** `guide.html`.
**Acceptance:** Panduan Mengajar tab showing the timed 5E sequence (teacher and student actions per stage), materials and safety, differentiation, STEM links, homework and extension.
**Out:** Editing. **Data:** Browser memory. **Risk:** L. **Needs:** T16

### T18 · Decision task, worksheet and assessment
**Outcome:** A teacher has the decision activity, a student worksheet, a rubric and an answer guide as separate pieces.
**Mockups:** `decision-worksheet.html`, `assessment.html`.
**Acceptance:**
- Aktiviti Keputusan & Lembaran Kerja tab: the decision activity and the student worksheet only.
- Pentaksiran tab: PBD rubric (TP levels if confirmed in T00, descriptors marked SAMPLE until BPK confirms), formative assessment and teacher answers.
- A test proves no answer content appears on the worksheet.
**Out:** Printing (T19). **Data:** Browser memory. **Risk:** M — answers leaking to students. **Needs:** T16, T00

### T19 · Review, print and Save as PDF
**Outcome:** A teacher checks the lesson against a short list and prints tomorrow's materials from the browser.
**Mockup:** `review-teach.html` (checklist and print panel).
**Acceptance:**
- Teacher checklist before teaching (science accurate for this form; safe for my class; fits the DSKP standard; materials and timing realistic). Reminder only, not a block, not stored.
- Print panel: one-page summary, 5E guide, student worksheet (no answers), PBD rubric, teacher answer guide (separately); Print, Save as PDF, Copy text; "lesson is not saved" warning.
- Print styles: summary fits one A4 page without clipping (F04); each part prints separately; printed worksheet has no answers (F09); Save as PDF works in Chrome and Edge.
**Out:** Section regeneration (T30–T31); server-side PDF. **Data:** None. **Risk:** M. **Needs:** T17, T18

### T20 · Works on a phone and with a keyboard
**Outcome:** A teacher can use the tool on a phone, a tablet or a laptop, and without a mouse.
**Mockup:** `create-mobile.html` and the others at narrow widths.
**Acceptance:** Home, Create, Generating, Results and Review usable at mobile, tablet and desktop widths; full keyboard navigation with visible focus; labelled inputs; contrast checked (F10).
**Out:** Formal WCAG audit. **Data:** None. **Risk:** L. **Needs:** T19

**--- January capstone guaranteed line (T00–T20) ---**

---

## M4 AI integration

### T21 · Abuse and cost protection
**Outcome:** One person or a bug cannot run up the AI bill, and a full classroom of teachers can still work.
**Acceptance:**
- Owner sets the **OpenAI project hard spending limit** and alerts, and confirms the limit blocks calls rather than only alerting. Result recorded.
- Owner configures one Vercel WAF rule: per IP, fixed window, on `POST /api/generate` and `/api/regenerate`, returning 429. Starting value sized for about 10 teachers behind one school IP; tuned during user testing. Rule documented in README.
- The app shows a friendly BM/English "Too many requests, try again in a few minutes" for 429.
**Out:** A database or Redis counter (only if T03 found 429 blocked on Hobby). **Data:** None. **Risk:** H — money. **Needs:** T03, T15

### T22 · Swappable AI provider
**Outcome:** The app can change AI provider by adding one file.
**Acceptance:** `lib/ai/provider.ts` interface (`generateLesson`, `regenerateSection`); `lib/ai/mock.ts` used in tests and when no key is set; `/api/generate` calls the interface.
**Out:** OpenAI code. **Data:** None. **Risk:** L. **Needs:** T14

### T23 · Connect OpenAI, and time one real lesson
**Outcome:** The server can ask OpenAI for a lesson, and we know how long a teacher will wait.
**Acceptance:**
- `lib/ai/openai.ts` is the only file that knows OpenAI; key and model from server-only environment variables; timeout and max-token cap set.
- Separate development, preview and production keys; owner creates and enters them in Vercel; the agent never sees the production key; no key ever touches the (public) repo.
- One timed real call recorded (seconds and tokens). If well over 60 s, raise a design decision (streaming or two-step) before T24.
**Out:** Full prompt (T24), checks (T25–T26). **Data:** None stored. **Risk:** H — secrets and money. **Needs:** T21, T22

### T24 · Grounded prompts
**Outcome:** The AI writes lessons from official curriculum and the teacher's choices, not from its own memory.
**Acceptance:**
- `lib/prompts.ts`: fixed rules (SPEC 9, including Science first), selected DSKP records, ESD and SDG extracts, one matching exemplar; BM and English versions.
- Teacher text (materials, and local context if T13a is built) goes in a marked data field; a test with an injection attempt ("ignore previous instructions…") shows it is treated as data.
- Structured JSON output requested against the T09 schema.
**Out:** Checks. **Data:** reads data/. **Risk:** H. **Needs:** T23, T10

### T25 · Structure checks on every lesson
**Outcome:** A broken or incomplete lesson never reaches a teacher.
**Acceptance:** `lib/checks.ts`: all 14 parts present; five 5E stages in order; stage minutes add up to the chosen duration; worksheet contains no answers. Each check has a passing and a failing test.
**Out:** ESD and language checks (T26). **Data:** None. **Risk:** H. **Needs:** T24

### T26 · ESD and language checks
**Outcome:** Every lesson really teaches sustainability through Science, in the language the teacher chose.
**Acceptance:** 2–3 valid ESD competency IDs, each pointing to an existing stage; the three ESD elements present (trade-off task, systems or future question, action or reflection step); output mostly in the selected language. Tests for each.
**Out:** Judging quality (expert reviewers). **Data:** reads esd-framework.json. **Risk:** M. **Needs:** T25

### T27 · Retries, official codes and clear failures
**Outcome:** If the AI fails, the teacher gets a clear message; if it succeeds, the DSKP codes are always the official ones.
**Acceptance:**
- At most 2 retries on invalid output, then **502**; provider timeout gives **504**; never shown as a lesson (F11).
- Server overwrites curriculum fields and `sources` with canonical records from data/.
- Logs add token count to code, route, status and timing.
**Out:** —. **Data:** reads data/. **Risk:** H. **Needs:** T26

### T28 · Real AI smoke test
**Outcome:** We know the real thing works in both languages, and roughly how fast.
**Acceptance:** On a controlled budget: lessons generated in BM and English for each theme; all 14 parts; correct DSKP codes; median, range and failures recorded against the 60 s target.
**Out:** Expert quality judgement. **Data:** Results recorded outside the app, no lesson content kept. **Risk:** M — cost. **Needs:** T27

---

## M5 Teacher controls

### T29 · Edit any part
**Outcome:** A teacher can change any part of the lesson, and what they print shows their changes.
**Acceptance:** Inline editing for every section on all four tabs; edits held in browser memory; summary, print and copy reflect edits (F06).
**Out:** Saving between sessions. **Data:** Browser memory. **Risk:** M. **Needs:** T19

### T30 · Regenerate one section (server)
**Outcome:** The server can rewrite one section safely without touching the rest.
**Acceptance:**
- `POST /api/regenerate`: allowed section IDs only; 400 and **413** handling; curriculum rebuilt from IDs, never from browser text.
- Returns only the new section plus a list of conflicts with the rest (e.g. total minutes over the chosen duration; worksheet needs another row); passes the same checks.
**Out:** UI. **Data:** None stored. **Risk:** H. **Needs:** T27

### T31 · Regenerate one section (screen)
**Outcome:** A teacher redoes one part without losing their edits, and decides what to do if it no longer fits.
**Mockup:** `review-teach.html` (regenerate panel).
**Acceptance:**
- Regenerate per allowed section with an optional "what should change?" instruction.
- Unrelated sections and teacher edits preserved, with a confirmation message (F07).
- On conflict, show what clashes and offer three choices: adjust another section (e.g. shorten Evaluate), accept and edit by hand, or keep the old version.
**Out:** Regenerating the whole lesson in place. **Data:** Browser memory. **Risk:** M. **Needs:** T29, T30

### T32 · Copy
**Outcome:** A teacher can paste any section into their own documents.
**Acceptance:** Copy button per section, for the summary, and "Copy text" in the print panel; copied text reflects edits; works on mobile (F09).
**Out:** Export formats other than print/PDF. **Data:** None. **Risk:** L. **Needs:** T29

### T33 · Don't lose my work
**Outcome:** A teacher is warned before losing a lesson, and every failure has a way forward.
**Acceptance:** Warning before navigation or refresh when a lesson exists; every error state (400, 413, 429, 502, 504, 500, offline, cancelled) has a clear BM/English message, reference code and retry where sensible (F11).
**Out:** Saving lessons. **Data:** None. **Risk:** L. **Needs:** T31

### T34 · Security pass
**Outcome:** The key cannot leak and the app cannot be used to attack anyone.
**Acceptance:** Build output and repo history scanned for keys and `NEXT_PUBLIC_` secrets; no unsafe HTML rendering; security headers set; body-size and field limits re-tested; no lesson storage anywhere (F12).
**Out:** Penetration test. **Data:** None. **Risk:** H. **Needs:** T33

---

## M6 Validation (blocked on official data and reviewers)

### T35 · Official curriculum loaded
**Outcome:** Teachers see real, validated DSKP standards, and know which topics are covered.
**Acceptance:** Reproduction permission confirmed **before** any DSKP text is committed (the repo is public). Validated KSSM records loaded with source, edition and page, **Forms 2–3 first** (the pilot forms); coverage stated in the UI and README; sample records absent from production.
**Out:** KP2027 Form 1 content until BPK confirms (then a data-only change). **Data:** data/. **Risk:** H. **Needs:** T07, SPEC blockers #1 and #3

### T36 · Acceptance tests recorded
**Outcome:** We can show, with evidence, that the app does what the spec says.
**Acceptance:** F01–F12 run and recorded with date, tester, result and evidence; failures ticketed; no pass claimed before it runs.
**Out:** Pilot outcomes. **Data:** Test report. **Risk:** M. **Needs:** T34, T35

### T37 · README and handover
**Outcome:** Someone else could set up, run, cost and hand over the app.
**Acceptance:** README covers setup, deployment, tests, curriculum coverage, model configuration, operating costs, privacy and provider retention, printing, WAF rule, known limitations.
**Out:** —. **Data:** None. **Risk:** L. **Needs:** T36

### T38 · Move to a KPM/PPSTEM account
**Outcome:** The pilot runs on accounts the Ministry owns, not personal ones.
**Acceptance:** Owner-led migration plan stated first (what moves, what could break, how to undo); Vercel project, environment variables and WAF rule recreated; decision recorded on whether the repo moves and stays public; production smoke test passes.
**Out:** —. **Data:** None. **Risk:** H — production. **Needs:** T37, SPEC blocker #7

### T39+ · Fixes from expert review
Unsized. One ticket per finding that blocks acceptance.

---

## Not tickets, but the January line depends on them

- Three expert-reviewed lessons (energy, water, waste) and named reviewers.
- Evaluation design for the pilot (SPEC 15).
- Official DSKP files and reproduction permission (SPEC blocker #1).
- The Round 1 mockups stay available as a fallback demonstration if M3 slips.

## Change log

| Version | Date | Change |
|---|---|---|
| 1.2 | 3 Dec 2026 | Built on what already exists in the repo: each screen ticket now names its Round 1 mockup; Generating screen (honest progress, cancel, "Built from" panel) in T15; Results split into the mockups' four tabs (T16–T18); T19 becomes Review, print and Save as PDF with the teacher checklist; T31 adds the three conflict choices. T01 and T03 reflect the existing repo and Vercel project. Decision 7 (public repo) added. `materials.json` in T06; `sources` in T09. T13a added as conditional on approval of *Konteks tempatan*. Round 1 assumptions added to T00. Public-repo safeguards in T01, T23, T34, T35 |
| 1.1 | 3 Dec 2026 | Owner approved decisions 1–5; decision 6 (pilot Forms 2–3) added. T00 progress marked. T35 loads Forms 2–3 first |
| 1.0 | 3 Dec 2026 | First full list. Fixes the five gaps found against ARCHITECTURE.md v0.2. Splits AI checks into T25 and T26; adds T38 account migration |
