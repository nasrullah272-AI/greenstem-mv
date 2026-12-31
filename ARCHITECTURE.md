# ARCHITECTURE: GreenSTEM

Version 1.25, 29 December 2026. Reads with BRIEF.md v2.29 (what and why), SPEC.md v2.34 (full detail), TICKETS.md v3.32 (build order), AGENTS.md (house rules), the Round 2 design (visual style) and the Round 1 mockups in `mockups/` (layout and wording).

**In one sentence:** the teacher's browser talks only to our server. The server holds the curriculum data, the AI key and every rule, calls the AI provider, checks what comes back, and returns a lesson the teacher edits and prints. Nothing is stored after the session.

---

## 1. System map

```text
                      TRUST BOUNDARY
   theirs             :              ours (server side)
                      :
 +-----------------+  :  +------------------+   +---------------------------------+      +----------------------+
 | Teacher browser |--:->| Vercel firewall  |-->| Vercel server functions         |----->| AI provider (Gemini) |
 | (phone/laptop)  |<-:--| WAF rate limit   |<--| Next.js, region sin1, Singapore |<-----| another company;     |
 |                 |  :  | (POST routes)    |   | Vercel project greenstem-mvp    |      | monthly spend cap    |
 | form, lesson in |  :  | + edge cache     |   |  reads: curriculum JSON files   |      +----------------------+
 | memory, print   |  :  | (curriculum GET) |   |         (inside the deployed    |
 +-----------------+  :  +------------------+   |          code, read-only)       |
                      :                         +---------------------------------+
                      :                                        ^
                      :                                        | push to main, then deploy
                      :                                +-------------------+
                      :                                | GitHub repo       |
                      :                                | greenstem-mv      |
                      :                                | (public)          |
                      :                                +-------------------+
```

There are five parts: browser, Vercel firewall, server, data files and AI provider, plus GitHub for the code. There is no database of lessons, no rate-limit database, no file storage and no login service. Every arrow is a place where something can fail, cost money or leak, so section 8 covers each one. The repository is public, so anything committed is readable by anyone.

| Arrow | What travels on it | Never travels on it |
|---|---|---|
| Browser → server | Form choices (IDs and options only; no free text), the current lesson and an optional short instruction when regenerating a section | Curriculum text the server should trust; any key |
| Server → browser | The validated lesson (with `sources` for the "Built from" panel), or a plain error with a reference code | Raw AI output, prompts, stack traces, keys |
| Server → AI provider | The grounding prompt: rules, the selected DSKP records, framework extracts, one exemplar, the teacher's choices | Personal data (none is collected) |
| AI provider → server | Structured JSON draft of the lesson or section | (Treated as untrusted until checked) |
| Firewall | Counts requests per IP on the two POST routes; serves cached curriculum lists | Lesson content is not inspected or kept |
| GitHub → Vercel | Code and data files on merge to `main` | Secrets (they live in Vercel environment variables); DSKP text without reproduction permission |

---

## 2. What runs where

The rule from *Build With Me* 2.2: **nothing in the browser is a security control.** Every rule that matters runs on the server or the platform.

| Job | Browser | Server / platform |
|---|---|---|
| Show forms, filter dropdowns as the teacher types | Yes (convenience) | Supplies the validated lists |
| Check inputs are allowed | Friendly hints only | **Always**, against the curriculum data and config limits |
| Choose which DSKP records go into the lesson | Never | **Always**, from IDs |
| Hold the AI key and call the AI | Never | **Always** |
| Check the AI output (schema, 5E stages, timings, ESD, language) | Never | **Always** |
| Attach official DSKP codes and text, and `sources`, to the lesson | Never | **Always**, overwriting anything the AI wrote |
| Keep the worksheet free of answers | Renders the separate parts | Returns answers in a separate field from the worksheet |
| Detect conflicts after regenerating a section (e.g. over time) | Shows the choices | **Always** computes the conflict |
| Limit requests and spending | Never | **Always**: Vercel WAF per IP; Gemini spend cap; max tokens and at most 2 retries per request in code |
| Hold the current lesson, the teacher's edits and the review checklist ticks | **Yes**, in memory; a lesson also on the device if the teacher saves it (5.4, T14b) | Never stores them |
| Work without internet | **Yes**, from the installed app, content pack and saved lessons (5.4) | Not involved; AI generation always needs it |
| Print and Save as PDF | Yes, browser print dialog with print styles | Not involved |

---

## 3. Pages (web front end)

Each page follows its Round 1 mockup, building only the MVP parts; items marked *after MVP* are designed but not built yet (SPEC [After MVP]). Every page after Home shows the three-step header *1 Pilih → 2 AI mendraf → 3 Semak & ajar*, and the BM | EN switch.

| Page / state | Path | Mockup | What it does |
|---|---|---|---|
| Home | `/` | `home.html` | Purpose statement; **Create a Lesson** button. No unmeasured claims |
| Create | `/create` | `create.html`, `create-mobile.html` | The 7-field form in three groups (A Kurikulum, B Kelas anda, C Bahasa); no materials input; dynamic dropdowns showing code, text and edition; inline validation; SAMPLE labels; "you will receive" list; privacy note; duplicate-submit protection. *Konteks tempatan* after MVP, and only if approved (SPEC 4) |
| Generating | state of `/create` | `generating.html` | MVP: waiting state with the teacher's choices; no duplicate submits. *After MVP:* progress steps, cancel button, "Built from" panel |
| Results | `/results` | `summary.html`, `guide.html`, `decision-worksheet.html`, `assessment.html` | Tabs: **Ringkasan · Panduan Mengajar · Aktiviti Keputusan & Lembaran Kerja · Pentaksiran**. Edit in place; copy. Persistent "AI draft: check before use" notice |
| Review and teach | `/results` (review panel) | `review-teach.html` | Regenerate one section with an optional instruction, and a plain warning if it clashes; print/save/copy for each part; "lesson is not saved" warning. *After MVP:* the three conflict choices and the teacher checklist |
| Offline and saved lessons | `/offline` | Round 2 design | Status, download or update, ready-made lesson, saved lessons: open, delete, clear (T14b) |
| Guided project | `/project` | V3.1 | Proposed four-week plan that links existing screens; nothing saved (SPEC 18.20) |
| LocalConnect | `/connect` | V3.1 | Need, organisation, opportunity, public contact, copied enquiry (SPEC 18.19) |
| Product Showcase | `/showcase` | V3.1 | One class across four weeks, 12 steps, three minutes (SPEC 18.19) |
| Kit loan demonstration | `/kit` | Round 2 design | T12 demo: locked sample values, no request, nothing stored |
| Not found / error | (framework pages) | — | Friendly message in BM/English, with a reference code for errors |

**V3.0 demonstration pages (planned, not built; SPEC 18).** Ecosystem home `/`, with today's Lesson Builder home moving to `/builder` (T14); `/readiness` (T15); `/command` (T16); `/kits` and the local-context step (T17); `/impact` (T18). Stretch: `/local`, `/value`, `/kits/operations` (T20–T22). They read fixed files or in-memory choices. None adds a server route. The two AI routes and the seven-field form stay as they are.

The current lesson lives in a shared client state provider across Create and Results, held in memory only. A refresh loses it, so the page warns first. From T14b the teacher can choose to save a lesson on the device (5.4). No lesson is ever stored on our servers.

**Honest progress (after MVP).** The Generating mockup shows five ticked steps. Until the server reports real progress (for example by streaming), the screen shows the steps as a sequence in progress and never ticks a check that has not run. The "Built from" panel is filled from the `sources` field the server returns.

**Static mockups in the repo.** The `mockups/` folder stays in the repo as the design reference. Once the Next.js app lands (T01), the production URL serves the app instead of the static mockups. The mockups remain viewable from the repo, and can be published separately if needed for the capstone.

---

## 4. Server routes (API)

All routes are public, because there are no accounts. So each one is written as if anyone on the internet will call it, because they can.

### `GET /api/curriculum?form=&topic=&lang=`
Returns only **validated** topics and learning standards (with edition) for the active curriculum edition. Read-only; no AI call. Cached at the edge, because the lists change only when a new version is deployed; this is its protection against heavy traffic, instead of a rate limit.

| Code | When |
|---|---|
| 200 | List returned |
| 400 | Unknown form, topic or language |

### `POST /api/generate`
Input: `form`, `topicId`, `learningStandardId`, `durationMinutes`, `theme`, `proficiency`, `language`. Returns a complete lesson object, including `sources`.

### `POST /api/regenerate`
Input: the same validated inputs, one allowed `sectionId`, the current lesson as context, and an optional short teacher instruction. Returns **only** the replacement section, plus a list of conflicts with the rest of the lesson (for example: new total 65 minutes against 60 chosen; worksheet needs an extra row). The browser offers the choices from SPEC 6. The server re-derives the curriculum from the IDs; it never trusts curriculum text sent back by the browser.

| Code (both POST routes) | When |
|---|---|
| 200 | Valid lesson or section returned |
| 400 | Input failed validation (bad ID, duration out of range, text too long, unknown section) |
| 413 | Request body too large (checked from the first version of each route) |
| 429 | Vercel WAF rate limit reached: "Too many requests. Please try again in a few minutes." |
| 502 | AI provider failed, refused (e.g. spending limit reached), or returned invalid output after at most 2 retries. Never shown as a lesson |
| 504 | AI provider timed out |
| 500 | Our bug. Generic message plus reference code; detail goes to logs |

Every response carries a reference code. Logs record the code, route, status, timing and token count. They never record prompts, lesson content or teacher-entered text.

---

## 5. Data

### 5.1 Curriculum and reference data: files, not a database

Read-only JSON in `data/`, deployed with the code. Changing data means a reviewed commit, so every change has an audit trail in Git. Because the repo is public, official DSKP text is committed only after reproduction permission is confirmed (SPEC 8.1).

| File | Holds | Key fields |
|---|---|---|
| `dskp-form1.json` … `dskp-form3.json` | Official topics, content and learning standards | `id`, `form`, `topicId`, `topicTitle`, `contentStandardCode/Text`, `learningStandardCode/Text`, `source`, `edition`, `page`, `language`, `validationStatus` |
| `esd-framework.json` | UNESCO ESD extracts used for grounding, and the eight ESD competencies (SPEC.md 5.1) | `id`, `dimension`, `text`, `source`; competencies: `id`, `nameBm`, `nameEn`, `source` |
| `sdg-mapping.json` | SDG targets mapped to themes and topics | `sdg`, `target`, `themes`, `topicIds` |
| `exemplars.json` | The 12 reviewed GreenSTEM lessons | full lesson object + `reviewStatus`, `reviewer`, `date` |
| `config.json` | Active curriculum edition per form; input limits | `activeEdition: { "1": "KSSM", "2": "KSSM", "3": "KSSM" }`; `durationMinutes: { min, max, default: 60 }`; `requestMaxBytes`; `maxRetries: 2`; `maxOutputTokens` |

Rules: only `validated` records appear in production; `sample` records show a visible SAMPLE label (*SAMPEL: bukan DSKP rasmi*) and are blocked from production builds. Editions sit side by side, so KP2027 Form 1 becomes a data change, not a code change. The 2027 pilot uses validated KSSM records for Forms 2–3 (SPEC.md 15).

### 5.2 Rate limiting and spending **[Decided — T00, 3 Dec 2026]**

The book's rule: count in a shared store, never in server memory, because Vercel runs many short-lived copies that share nothing. The Vercel firewall is that shared store, run by the platform, so no database is needed and "external database" stays Out of scope.

Three layers:
1. **Per IP address:** one Vercel WAF rate-limit rule (fixed window) on `POST /api/generate` and `POST /api/regenerate`, returning 429. Hobby allows one such rule.
2. **Global ceiling:** the Gemini project's monthly spend cap and prepaid credit, with alerts. It must be confirmed to pause calls, not only alert, before T08's first real call.
3. **Per request, in code:** a maximum output-token cap and at most 2 retries, so one request cannot become many.

**What this gives up:** v0.2 had an app-level global daily counter that would stop a runaway loop before the provider cap. Layer 3 bounds the cost of each request, and layer 2 bounds the total. If the owner later wants a lower daily ceiling than the provider's limit, the fallback is a managed Redis counter, with a scope note.

**Watch items:**
- A whole school often reaches the internet through one IP address. Size the per-IP limit for a room of about ten teachers, and tune it during user testing.
- One community report (October 2026) says the Hobby dashboard asks for a Pro upgrade when a rule is set to return 429. Check this in T01. If it is true, choose between Pro and the Redis fallback before T07.

### 5.3 Private research figures **[Decided — owner, 26 Dec 2026; built in T14]**

The repository and its deployments are public, so real findings never enter them. The presenter loads them instead:

1. The approved **aggregate** figures sit in one JSON file on the presenter's own device, outside the repository.
2. On the demonstration build, the presenter picks that file. The browser reads it into memory. It is never uploaded, stored or logged, and a refresh clears it.
3. A schema refuses anything that is not an approved aggregate: each figure needs a value, a base count, a date, a limitation note and an approval reference. Unknown fields are refused, which keeps individual responses out.
4. Loaded figures are labelled "research finding, loaded privately". With no file, the screen shows synthetic figures labelled "simulated data".

The repository holds only the schema and a synthetic template. `.gitignore` blocks `private/` and `*.private.json` as a second safeguard. A gitignore rule does not stop a forced add, a screenshot or a screen recording, so the presenter still checks before sharing the screen or sending a recording.

Why not a Vercel environment variable or a private server file: both would place the findings inside a public deployment.

### 5.4 Offline design **[Mandatory — owner, 26 Dec 2026; built in T14a and T14b]**

| Option | Verdict | Use |
|---|---|---|
| Web App Manifest | Use | Installs GreenSTEM as an app with its own icon |
| Service Worker | Use, written by hand (no new library) | Serves the downloaded files when offline |
| Cache API | Use | App screens, fonts, images, PowerPoint code and content packs |
| IndexedDB | Use | Lessons the teacher saves on the device |
| Local storage | Not used | No preference needed it; the language stays in the address |
| Versioned content packs | Use | One pack for the defence: flagship lesson, slides, worksheet, rubric, answers and synthetic demonstration data |

**Allowlist, not blocklist.** The service worker (`public/sw.js`) only reads. The pack downloader (`lib/offline/pack.ts`) is the only code that stores files, and it stores only what `/offline-pack.json` names. That list is a static file written at build time, not a running service. Requests to `/api/` are never handled by the service worker.

| Data | Kept on the device? |
|---|---|
| App files, content pack | Yes, Cache API |
| Saved lesson and its choices | Yes, IndexedDB, only when the teacher saves |
| Replies from `/api/generate` and `/api/regenerate` | Never cached. They stay `no-store`; a saved lesson is a separate, deliberate copy |
| API keys | Never reach the browser at all |
| Private research figures | Never: memory only (5.3) |
| Student names or scores | Never collected |

**Pack updates.** Each pack has a version and a checksum for every file. A new version downloads completely before it replaces the old one, so a dropped connection never leaves half a pack. The screen shows the pack version and date.

**Design points found in the T13 review**

1. **Moving between pages asks the server each time.** Offline, that becomes a full page load, which clears the lesson in memory. The app must therefore move between stored screens without reloading, so an unsaved lesson stays in memory. It must not save the lesson automatically (SPEC 18.9); after a refresh only a lesson the teacher saved, or the content-pack lesson, comes back.
2. **Pages are built per request because of `?lang=`.** Each screen must be stored in both languages, or made static.
3. **The PowerPoint code and the resized images load on demand.** Both must be in the pack in advance.
4. **SAMPLE curriculum is refused on production.** So a pack with the heat lesson is offered on preview and demonstration builds only. Production gets a pack once a reviewed lesson on validated curriculum exists.
5. **Previews sit behind a Vercel login, and saved data belongs to one web address.** Install from the fixed branch address, not the address of a single deployment, and test the installation on the real laptop.

**Standalone fallback.** A service worker does not run on a page opened from a file, and it needs a successful earlier visit. So the last resort is separate: a folder holding one self-contained HTML page with the prepared journey, plus the ready-made PowerPoint and PDFs. It needs no server, installation or Node. It uses the same data and calculation code as the app, so the two cannot disagree. This replaces the earlier idea of running the app server on the laptop.

### 5.5 Lesson quality, readiness and the journey **[Built in T15a and T15b]**

- **Lesson:** `challengeSchema` and `testStatus` in `lib/schema.ts`, both optional. `lib/ai/lesson-json-schema.ts` leaves them out of an ordinary AI request, because Gemini refused a full lesson schema as too complex on 4 December. With a pathway, the request also carries the pathway rules and the matching exemplar; this path is tested with the mock only. `optionStatus()` in `lib/results.ts` decides what may be claimed, for screen, slides, printouts and copied text. `teacherGuidance` is read only by the teaching guide.
- **Readiness:** `assess()` in `lib/readiness.ts`, a pure function with thresholds from `data/readiness-rules.json` and wording in `lib/i18n/journey.ts`. It runs in the browser and makes no request.
- **Journey:** `components/JourneyState.tsx` holds one record in memory for all screens; it is cleared on refresh and never saved or sent. The lesson form reads and writes the same record, so class questions exist once (`components/ClassFields.tsx`).
- **Mobilise and Connect (T17):** `lib/mobilise.ts` holds pure rules (`allocate()`, `matchPartners()`) and the checked partner and reference records; wording is in `lib/i18n/mobilise.ts`. The screens (`Mobilise`, `EquipmentGuide`, `LocalConnect`) make no request and read `readinessOf(journey)`, the one place a readiness result comes from. `lib/qr.ts` draws one QR size without a library. It replaces the T12 kit form.
- **Specialist equipment (T17r):** `lib/specialist.ts` holds instruments, profiles and `routeFor()`; wording is in `lib/i18n/specialist.ts`. Chosen questions and known equipment are optional answers in the same journey record, so readiness, allocation, request and LocalConnect all follow from one change.
- **Government Workspace (T25):** `components/Decide.tsx` holds the view, the simulation switch and the trial data in memory; the views are in `components/government/`. Rules: `lib/performance.ts` (indicators, trial data), `lib/scenario.ts` (invented scenario), `lib/whatif.ts` (six questions at 1,500 schools), `lib/growth.ts` (see T26), `lib/schedule.ts` (pilot timetable), `lib/governance.ts` (gates, roles, conditions). All costs still come from `lib/value.ts`. Words: `lib/i18n/workspace.ts`. An invalid number hides the results and is never passed on.
- **Pilot strategy (T26):** `lib/decision.ts` turns trial counts into a suggested outcome with reasons; `lib/growth.ts` now holds the stage gates, the capacity of a larger service and the five-year audit; `READINESS` is in `lib/governance.ts`. Words: `lib/i18n/strategy.ts`. Screens: `Headlines`, `Timetable`, `Finance`, `DecisionRules`, `Readiness`, `Stages`, `PilotCost`, `Capacity` and `FiveYear` in `components/government/`. `components/teacher/HeroFilm.tsx` moves the homepage photograph.
- **V3.1 (T19v):** `components/teacher/` is the Teacher Workspace, `components/showcase/` the three-minute showcase, `Decide` and `ContractView` the Government Workspace. `lib/showcase.ts` holds the steps; the state is `journey.demo`. `setAddress()` changes the address without a page move, so a refresh offline is reliable. `lib/scenes.ts` lists every photograph; `components/Photo.tsx` shows them with their label (T19x). `data/opportunities.json` holds LocalConnect opportunities with their origin; `lib/opportunities.ts` checks and matches them. `/api/regenerate` also returns `origin` (`mock` or `new_ai_draft`). `lib/runtime.ts` is replaced in the standalone build.
- **PBD–ESD Toolkit (T24r):** `lib/pbd.ts` holds the competencies, the invented task data and `changeOf()`; every word is in `lib/i18n/pbd.ts`, shared by the page, the PDFs and the showcase. `public/toolkit/` holds six PDFs made by `scripts/toolkit.mjs`, run by hand. Downloads read the file through `fileBlob` in `lib/runtime.ts`, because a plain download link skips the service worker; the standalone copy carries the files inside itself. A test fails if the retired framework is named anywhere a person can reach.
- **Pillars and stages (T24):** `placeOf` in `lib/teacher.ts` gives each teacher page its pillar and stage; `StageBar` draws them under the header.
- **Two ways into the builder (T19z):** `components/teacher/PlanBridge.tsx` serves `/plan` and `/programme`, both offline pages, with rules in `lib/bridge.ts`. It writes only to `journey.classInfo`, which the lesson form already reads, so there is one generation path. The programme details live in a separate `bridge` state in memory. No new request, storage or service. E-05 is a third entry in `data/exemplars.json`; `ProgrammeCard.tsx` draws its extra fields.
- **Guided project (T19w):** `lib/project.ts` holds the weeks, minutes and links; wording is in `lib/i18n/project.ts`. `/project` joins the offline pages. No new state, storage, request or AI call.
- **Standalone journey (T19):** `standalone/build.mjs` bundles `standalone/app/main.tsx` with Vite and fails if a website-only part was not replaced.
- **Offline pack:** gained the readiness screen and the topic lists, so the form's lists also work offline. The lists are optional in the pack schema, so content already downloaded stays usable. Production lists validated records only.
- **Browser code carries no curriculum records.** Settings moved to `lib/config.ts`, because importing them from `lib/curriculum.ts` had put the SAMPLE records inside the browser code of every deployment (hidden by the screens, not secret).

### 5.6 Visual resources **[Built in T15v]**

- **Where they live:** `lib/visuals/`, as code. They join the app's own files, so the offline pack needed no change. `draw.ts` holds the drawing tools, `index.ts` the catalogue in both languages, `png.ts` the picture conversion.
- **Two looks, one geometry:** "slide" is coloured; "print" is white with light lines.
- **PowerPoint:** the browser draws the SVG onto a canvas and adds the PNG, offline. The standalone build runs the same function inside Chrome, so it needs `CHROME_PATH`. A missing picture stops the export instead of leaving a gap.
- **Safety:** drawings contain only fixed text from this repository, never lesson, teacher or AI text, so nothing needs escaping.
- **Outside resources later (SPEC 18.12):** a catalogue entry may carry a source (title, author, address, licence), which every output already prints. Photographs would need one more kind of entry.
- **No new library or service.**

### 5.7 The open plan and its adaptation **[Built in T27; SPEC 18.30]**

`components/LessonState.tsx` holds which plan is open (lesson or project), the original lesson, and for each plan the choices (`Picks`). Since T29 a choice is part of the plan at once. `components/usePlan.ts` is the only way screens read or change them. `lib/adapt.ts` is pure: original + choices → adapted copy. Screens, print, slides and exports receive the copy; editing and regeneration work on the original. The copy has type-only fields (`adapted`, `enrichment`, `manual`) that the Zod schema refuses, so a copy can never be saved or accepted from the AI as a lesson. Saved lessons store the original and the choices. Template wording is in `lib/i18n/adapt.ts`, journey wording in `lib/i18n/plan.ts`. Nothing is sent and no library was added. `programmeLines` in `lib/bridge.ts` gives the school's programme as activity lines; `withProgramme` adds them to the copy.

### 5.8 PBD records **[Built in T29; SPEC 18.32]**

`lib/pbd-record.ts` is pure except for its last four functions, which read and write `localStorage`. Every record is checked with Zod when read. `components/assess/store.ts` holds the open class in the tab's memory. No API route, cache or other screen reads either.

---

## 6. How a lesson is generated

AI proposes, code checks, human decides.

1. **Browser** sends the form. Hints only; nothing here is trusted.
2. **Vercel firewall: rate limit.** Over the per-IP limit → 429 before our code runs.
3. **Server: validate input** with the Zod schema: body size; IDs exist and are allowed in this build; values within config limits. The form has no free text.
4. **Server: retrieve.** Load the selected DSKP records, the relevant ESD and SDG extracts, and one matching exemplar. Record their IDs as `sources`.
5. **Server: build the prompt** from fixed rules, those records and the teacher's choices. The prompt asks for the materials to prepare for the topic (low-cost, with alternatives). Any teacher text (the regenerate instruction, T10) goes in a clearly marked data field, never as instructions.
6. **AI provider** returns structured JSON, within the token cap and timeout.
7. **Server: check.** Schema; all 14 parts present; five 5E stages in order; stage minutes add up to the chosen duration; worksheet contains no answers; 2–3 valid ESD competencies, each pointing to an existing activity; the three ESD elements present (trade-off task, systems or future question, action or reflection step); output is in the right language where practical. If invalid, retry at most twice, then return 502.
8. **Server: attach canonical DSKP** codes and text from the data files, and `sources`, overwriting anything the AI wrote there.
9. **Browser** renders an editable lesson with the "AI draft: check before use" notice. **The teacher** reviews (with the checklist), edits and prints.

Regeneration follows the same path for one section only, then re-runs the timing and dependency checks against the rest of the lesson and returns any conflicts.

---

## 7. Code layout

TypeScript, strict mode (decided in SPEC.md 7.1).

```text
app/
  page.tsx                  Home
  create/page.tsx           Create form and Generating state
  results/page.tsx          Results tabs and Review-and-teach panel
  api/curriculum/route.ts   GET lists (edge-cached)
  api/generate/route.ts     POST lesson
  api/regenerate/route.ts   POST one section
components/                 StepHeader, LanguageSwitch, LessonForm, GeneratingState,
                            LessonSummary, TeachingGuide, DecisionWorksheet, Assessment,
                            ReviewTeach, RegenerateDialog, AiDraftNotice, SampleLabel
                            (after MVP: BuiltFromPanel, TeacherChecklist)
lib/
  curriculum.ts             load + filter validated records; active edition
  schema.ts                 input schema and lesson schema (single source of truth)
  config.ts                 reads config.json limits
  prompts.ts                prompt templates (BM and English)
  labels.ts                 what a lesson is, and what its curriculum record is (SPEC 18.4)
  identity.ts               the approved GreenSTEM wording
  checks.ts                 5E, timing, no-answers, ESD, language, dependency and conflict checks
  ai/provider.ts            the interface: generateLesson(), regenerateSection()
  ai/mock.ts                mock provider for tests and keyless development
  ai/gemini.ts              the only file that knows about Gemini
  errors.ts                 reference codes, safe messages, logging without content
  i18n/                     BM and English interface text (wording taken from the mockups)
lib/offline/                offline pack, saved lessons and the three statuses (T14b)
public/sw.js                the service worker: reads the pack, never writes
standalone/                 builds the offline flagship lesson from the app's own components (T14a, 5.4);
                            output in dist-standalone/, never committed or deployed
data/                       JSON files from section 5.1
mockups/                    Round 1 static mockups (design reference; not part of the app)
docs/                       archived 30 Nov brief; master-context summary
tests/                      unit, mocked-provider, API contract, data validation
```

There is no `ratelimit.ts`: rate limiting is configured in the Vercel firewall and documented in the README. Swapping AI providers means writing one new file next to `ai/gemini.ts`. Nothing else changes.

---

## 8. Environments, secrets and failure points

| Environment | Where | AI key | Curriculum data | Who deploys |
|---|---|---|---|---|
| Development | Developer's computer | Development key with a low spending limit, or none (mock provider) | Sample + validated | Developer |
| Preview | Vercel URL per branch | Separate preview key, low limit | Sample + validated | Automatic on push |
| Offline demonstration | Installed app and standalone folder on the presentation laptop (5.4) | None (prepared lesson) | Sample | Owner, copied before the freeze |
| Production | Vercel project `greenstem-mvp`, `main` branch | Production key, hard limit; **never** given to the coding agent | Validated only | Owner, by merging to `main` |

The owner creates every key and enters it in Vercel (T08). Server-only environment variables: `GEMINI_API_KEY`, `AI_MODEL`, limit settings. Gemini is called with `fetch` over its REST API (no SDK), paid tier only. Nothing secret uses the `NEXT_PUBLIC_` prefix. Server functions are pinned to `sin1` (Singapore). The capstone prototype runs on the owner's Vercel Hobby account; before any real teacher uses it, it moves to a KPM- or PPSTEM-owned account (pilot preparation P1).

| If this fails | The teacher sees | We see |
|---|---|---|
| AI provider down or slow | "The lesson service is busy. Please try again." + reference code | 502/504 in Vercel logs, with timing |
| AI returns bad output | Same message; never a broken lesson | Validation failure logged (no content) |
| Rate limit hit | "Too many requests" with a wait time | 429 counts in the Vercel firewall view |
| Spending limit reached at provider | Same as provider down | Provider billing alert; 502 in logs |
| Firewall rule misconfigured or removed | Nothing different; protection silently lost | Checked in the smoke test and before each production merge |
| Bad curriculum record merged | Wrong code in lessons | Caught by data validation tests before merge |
| A secret is committed to the public repo | Nothing, until it is abused | Key revoked the same day; history cleaned; incident noted |

---

## 9. What I could not place, and decisions needed

1. ~~Language and rate limiting.~~ **Decided** (SPEC.md 7.1, T00): TypeScript + Zod; Vercel WAF + provider spend cap + per-request caps. Provider: Google Gemini (owner, 4 Dec 2026).
2. ~~Generation time against the hosting plan's function time limit.~~ **Closed.** Vercel Hobby functions run for up to 300 seconds with Fluid compute, five times the 60-second target. The remaining risk is teacher waiting time, measured in T08 and T11.
3. **Where language quality is checked.** Code can confirm the output is mostly BM or mostly English, but not that it is good BM. That stays with human reviewers (test F08).
4. **Expert review of AI output** happens outside the app (BRIEF user story 7). No reviewer screen is planned; confirm that is intended.
5. **Hobby WAF 429 action:** confirm in T01 that it is available without upgrading (section 5.2).
6. **Hosting account and repository visibility** for the pilot: a KPM- or PPSTEM-owned account, and whether the repo stays public (pilot preparation P1).
7. **Round 1 mockup assumptions** (SPEC 16, item 13): BM default, *Konteks tempatan*, TP rubric levels, ESD dimensions. Owner to confirm in T00.

---

## Change log

| Version | Date | Change |
|---|---|---|
| 1.25 | 29 Dec 2026 | Choices apply at once; PBD records (5.8). PlanLine and PlanReview removed. Aligned with BRIEF 2.28, SPEC 2.28, TICKETS 3.28 |
| 1.24 | 29 Dec 2026 | Simple teacher screens: PlanLine and WorkspaceNav added; StageBar and LocalConnect removed. Aligned with BRIEF 2.27, SPEC 2.27, TICKETS 3.27 |
| 1.23 | 29 Dec 2026 | The open plan and its adaptation (5.7). Aligned with BRIEF 2.26, SPEC 2.26, TICKETS 3.26 |
| 1.22 | 29 Dec 2026 | Decision rules, stage gates, financial audit and homepage motion. Aligned with BRIEF 2.25, SPEC 2.25, TICKETS 3.25 |
| 1.21 | 29 Dec 2026 | Growth and pilot timetable rules. Aligned with BRIEF 2.24, SPEC 2.24, TICKETS 3.24 |
| 1.20 | 28 Dec 2026 | Government Workspace files (5.5); `lib/command.ts` and `lib/measures.ts` removed. Aligned with BRIEF 2.23, SPEC 2.23, TICKETS 3.23 |
| 1.19 | 28 Dec 2026 | PBD–ESD Toolkit replaces the GSCA rules, records and files (5.5). Aligned with BRIEF 2.22, SPEC 2.22, TICKETS 3.22 |
| 1.18 | 28 Dec 2026 | Offline toolkit files, downloads and the stage bar (5.5). Aligned with BRIEF 2.21, SPEC 2.21, TICKETS 3.21 |
| 1.17 | 28 Dec 2026 | `/plan`, `/programme`, `bridge` state and E-05 (5.5). Aligned with BRIEF 2.20, SPEC 2.20, TICKETS 3.20 |
| 1.16 | 28 Dec 2026 | No design change; showcase wording only (SPEC 18.22) |
| 1.15 | 28 Dec 2026 | Photographs (`components/Photo.tsx`, `public/images/scenes`), three pathways in LocalConnect. Aligned with BRIEF 2.15, SPEC 2.15, TICKETS 3.15 |
| 1.14 | 27 Dec 2026 | `/project` (5.5). Aligned with BRIEF 2.14, SPEC 2.14, TICKETS 3.14 |
| 1.13 | 27 Dec 2026 | V3.1 pages and parts (5.5): `/connect`, `/showcase`, photographs, address without a page move. Aligned with BRIEF 2.13, SPEC 2.13, TICKETS 3.13 |
| 1.12 | 27 Dec 2026 | Guided demonstration and one-file journey (5.5). Aligned with BRIEF 2.12, SPEC 2.12, TICKETS 3.12 |
| 1.11 | 27 Dec 2026 | Command Centre and simulator as built (5.5). Aligned with BRIEF 2.11, SPEC 2.11, TICKETS 3.11 |
| 1.10 | 27 Dec 2026 | GSCA and the T16 hand-over as built (5.5). Aligned with BRIEF 2.10, SPEC 2.10, TICKETS 3.10 |
| 1.9 | 27 Dec 2026 | Specialist equipment rules as built (5.5). Aligned with BRIEF 2.9, SPEC 2.9, TICKETS 3.9 |
| 1.8 | 27 Dec 2026 | Mobilise and Connect as built (5.5). Aligned with BRIEF 2.8, SPEC 2.8, TICKETS 3.8 |
| 1.7 | 27 Dec 2026 | Readiness and journey as built (5.5); curriculum records removed from browser code. Aligned with BRIEF 2.7, SPEC 2.7, TICKETS 3.7 |
| 1.6 | 27 Dec 2026 | Visual resources as built (5.6). Aligned with BRIEF 2.6, SPEC 2.6, TICKETS 3.6 |
| 1.5 | 26 Dec 2026 | T15a as built (5.5); the standalone folder carries Cool School and the heat lesson as fallback. Aligned with BRIEF 2.5, SPEC 2.5, TICKETS 3.5 |
| 1.4 | 26 Dec 2026 | Proposed design for visual resources (5.6). Aligned with BRIEF 2.4, SPEC 2.4, TICKETS 3.4 |
| 1.3 | 26 Dec 2026 | Proposed design for lesson quality, readiness and the shared journey (5.5). Aligned with BRIEF 2.3, SPEC 2.3, TICKETS 3.3 |
| 1.2 | 26 Dec 2026 | Opt-in saving only: offline page moves must keep the lesson in memory instead of saving it automatically (5.4). Aligned with BRIEF 2.2, SPEC 2.2, TICKETS 3.2 |
| 1.1 | 26 Dec 2026 | Offline-First design (5.4): service worker, cache, on-device lessons, content packs and standalone folder; findings from the T13 offline review. Aligned with BRIEF 2.1, SPEC 2.1, TICKETS 3.1 |
| 1.0 | 26 Dec 2026 | T13: `/kit` recorded; planned V3.0 pages listed; private research figures (5.3); offline demonstration environment; leftover "materials as checkboxes" removed from Create. Aligned with BRIEF 2.0, SPEC 2.0, TICKETS 3.0 |
| 0.8 | 4 Dec 2026 | Owner decision: Google Gemini API (paid tier) replaces OpenAI. `ai/gemini.ts` replaces `ai/openai.ts`; `GEMINI_API_KEY`; spend cap plus prepaid credit as the global ceiling; no AI SDK. Aligned with BRIEF 1.6, SPEC 1.9, TICKETS 2.3 |
| 0.7 | 4 Dec 2026 | Teaching slides (`lib/slides.ts` builds them from the lesson; slide mode on /results; PowerPoint made in the browser with pptxgenjs, loaded only when asked for) and YouTube search links from `videoSearchTerms` (SPEC 5.2). No new server route. Aligned with BRIEF 1.5, SPEC 1.8, TICKETS 2.2 |
| 0.6 | 4 Dec 2026 | No materials input (owner decision): 7-field form, `materials.json` removed, prompt asks for materials to prepare. Aligned with BRIEF 1.4, SPEC 1.7, TICKETS 2.1 |
| 0.5 | 3 Dec 2026 | MVP cut: pages table marks the Generating screen's progress steps, cancel and "Built from" panel, the three conflict choices and the teacher checklist as after MVP; a plain conflict warning stays. Ticket references remapped to TICKETS 2.0 (T01–T11, D1, P1). Aligned with BRIEF 1.3, SPEC 1.6, TICKETS 2.0 |
| 0.4 | 3 Dec 2026 | Round 1 mockups adopted: pages table now maps each page to its mockup, adds the Generating state and Review-and-teach panel, four Results tabs and the three-step header. `sources` returned by the server for the "Built from" panel; regenerate returns conflicts. `materials.json` added. Honest-progress rule. Public repo `greenstem-mv` and Vercel project `greenstem-mvp` named; public-repo cautions added. Component list expanded. Aligned with BRIEF 1.2, SPEC 1.5, TICKETS 1.2 |
| 0.3 | 3 Dec 2026 | Rate limiting moved to a Vercel WAF rule plus the OpenAI hard limit and per-request caps; rate-limit store removed. Curriculum GET edge-cached. 413 on both POST routes. Input limits in `config.json`; `config.ts` and `ai/mock.ts` added. Per-environment keys created by the owner. Item 9.2 closed. Owner approved the T00 decisions the same day |
| 0.2 | 3 Dec 2026 | ESD competency checks added to the generation flow (step 7) and data files (5.1), per SPEC.md 5.1 |
| 0.1 | 3 Dec 2026 | First draft from BRIEF.md and SPEC.md v1.2, following *Build With Me* Steps 2 and 4.3 |
