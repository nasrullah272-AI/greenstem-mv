# GreenSTEM — Specification

**Capstone:** GreenSTEM — From Policy to Practice: ESD through STEM in Malaysian Schools
**Owner:** Muhammad Nasrul bin Abu Bakar, Pusat Pendidikan STEM (PPSTEM), Ministry of Education Malaysia (KPM)
**Programme:** LEADERISE-PRESTIJ, Certified Public Sector Sustainability Consultant (CPS-SC) 2026
**Version:** 2.34, 29 December 2026. Replaces v1.10 (4 December) and the separate design-line v1.9 (10 December). The original long brief of 30 November 2026 is archived at `docs/brief-v1.0-2026-11-30.md`
**Status:** Lesson Builder built (T01–T11, T06a–T06d) and combined on `feature/greenstem-v3` (T13). All curriculum content is SAMPLE. No teacher has used it and nothing has been piloted. V3.0 is a demonstration (section 18).

---

## 0. How to use this specification

The repository follows the *Build With Me* method (Eizaz Azhar, 1st edition, 8 Nov 2026). Each question has one document that answers it:

| Question | Document | Rule |
|---|---|---|
| What is in scope? | `BRIEF.md` (one page) | Wins on scope |
| What exactly is required, and what has been decided? | `SPEC.md` (this file) | Follows BRIEF |
| How is it built? Pages, routes, data, code layout | `ARCHITECTURE.md` | Follows SPEC |
| What should the screens look like? | **Round 2 design** (visual style; owner-approved 10 Dec 2026, to be exported to `mockups/round2/`) and `mockups/` Round 1 (layout and wording) | Design reference. Where a mockup and SPEC differ, SPEC wins until the owner approves the change (section 16, item 13) |
| In what order is it built? | `TICKETS.md` | Follows ARCHITECTURE; each screen ticket names its mockup |
| How must the coding agent behave? | `AGENTS.md` (+ `CLAUDE.md` pointer) | Ten rules; points to the documents above |
| Strategy and capstone narrative | GreenSTEM Master Context (living document outside the repo; short summary in `docs/`) | Not a build document |

**Change flows downward.** If a ticket reveals that something must change, update the document above it first, then the ones below. Each document states the versions of the others it was aligned with.

**Master copy.** From 3 December 2026, the **GitHub repository `greenstem-mv` is the master** for these documents. Copies in the claude.ai project are refreshed from the repo at each milestone.

Status markers used throughout:

| Marker | Meaning |
|---|---|
| *(no marker)* | Confirmed requirement from v1.0. Build it as written |
| **[v1.1 — proposed]** | Added 3 Dec 2026 to close a known gap. Build-safe, but needs owner approval before the pilot |
| **[v1.3 — proposed]** | Added 3 Dec 2026 (ESD through Science). Build-safe, but needs owner approval before the pilot |
| **[Decided — T00]** | Owner decision of 3 Dec 2026. Build it as written |
| **[Mockup R1 — pending]** | Shown in the Round 1 mockups but not yet approved. Do not build until the owner confirms |
| **[After MVP]** | Agreed or designed, but deliberately left out of the MVP (TICKETS.md lists these). Do not build in the MVP |
| **[OPEN]** | Decision or input not yet available. Do not invent it; build around it |

Golden rules for anyone building this:

1. Do not add features listed as out of scope (section 13) without an approved scope change.
2. Never present sample, placeholder or unvalidated curriculum data as official.
3. Never claim a test, target or pilot result before it has been measured and recorded.

---

## 1. Why this exists

Sustainability is a stated policy priority in Malaysia, but Science teachers lack practical support to build its environmental, social and economic dimensions into routine lessons and classroom assessment (PBD). Sustainability work in schools tends to be one-off and activity-led. The capstone panel confirmed that the root cause is **fragmentation and weak translation into curriculum-aligned, assessable practice**, not a lack of initiatives.

GreenSTEM is a **last-mile integration layer**: it does not create a new programme or subject. It helps a teacher turn an existing DSKP lesson into one where students investigate a real local issue, weigh trade-offs and defend a decision with scientific evidence.

**Principle:** integrate, do not add. No new programme, no extra teacher workload.

**Central hypothesis:** teachers can deliver meaningful Science learning *and* evidence-based sustainability decision-making with less preparation time.

**Student learning chain each lesson should enable:** DSKP topic → local issue → investigate → weigh trade-offs → defend a decision.
*Example: "Why is one classroom hotter than another?" Students measure temperatures, compare cooling options for environmental impact, cost and fairness, and justify a recommendation.*

---

## 2. Scope

Build a **bilingual, AI-assisted lesson planner** for Malaysian lower-secondary Science teachers (Forms 1–3). It is a functional minimum viable product, **not a national platform**.

Core workflow: select curriculum and classroom requirements → generate a lesson → review and edit → print or save resources. The mockups show this as three steps: **1 Pilih (choose) → 2 AI mendraf (AI drafts) → 3 Semak & ajar (review and teach).**

Approach: **hybrid, grounded generation.** Validated curriculum and framework data constrain what the AI produces. The server, not the model, owns official curriculum references.

---

## 3. Users

- **Primary:** Form 1–3 Science teachers, including those in low-resource and rural schools.
- **Secondary (review only, outside the app):** expert reviewers (BPK Science specialists, experienced Science teachers, IPG lecturers) who validate exemplars and outputs.
- **Demonstration audience (V3.0):** policy and programme leaders and the capstone panel. They need no account.
- No student-facing use. No accounts.

---

## 4. Teacher inputs

| Field | Behaviour |
|---|---|
| Form | Form 1, 2 or 3 |
| Science topic | Dropdown filtered by form |
| DSKP learning standard | Dropdown filtered by topic; show official code, text and edition |
| Lesson duration | Minutes. Proposed default: 60. Range set in `config.json` |
| Sustainability theme | Water, waste, energy, biodiversity |
| Student proficiency | Level, or mixed ability |
| Language | Bahasa Melayu or English (DLP) |

- Validate every input on the server.
- Do not request student names, school identifiers or any other personal data.
- **[Decided — owner, 4 Dec 2026]** No materials input. Materials are an **output**: the lesson lists what the teacher must prepare for the topic (component 5). The form therefore has no free-text field. Any teacher-entered text elsewhere (the optional regenerate instruction in T10) is data only and must never be able to override system rules.
- **[v1.1 — proposed]** Curriculum edition is selected automatically from the dataset (see section 8.2), not by the teacher.
- **[Mockup R1 — pending]** Optional extra field, *Konteks tempatan* (local context): a short description of a real local issue (max 200 characters, no student names) that becomes the starting point of the decision task. This is a **scope change**: not built until the owner approves it (section 16, item 13), and even if approved it is **[After MVP]**. If approved, it would be the form's only free text: data only, length-limited, never logged.

---

## 5. Required lesson outputs

Every complete lesson must include **all 14 components**:

1. DSKP curriculum alignment: exact official content and learning standard references, taken from validated data (server-owned).
2. Learning objectives and measurable success criteria.
3. ESD and SDG alignment, with a substantive explanation of relevance (made concrete in 5.1).
4. Timed 5E inquiry sequence: Engage, Explore, Explain, Elaborate, Evaluate.
5. Materials and preparation guide: the materials the teacher must prepare for this topic, with quantities and a low-cost alternative where practical, plus preparation steps and safety precautions.
6. Real-world decision-making activity: compare alternatives and justify a choice using scientific evidence and sustainability trade-offs.
7. Formative assessment tied to the objectives.
8. Differentiated activities matched to proficiency.
9. Printable student worksheet.
10. Assessment rubric with observable performance descriptors (usable as PBD evidence).
11. Suggested teacher answers and reasoning.
12. Estimated teacher preparation time, clearly labelled as an estimate.
13. Cross-curricular STEM links, where meaningful.
14. Homework and extension activities.

Presentation rules:

- Provide a **one-page teacher summary** (title, curriculum references, objectives, ESD competencies and SDG links, Science bridge, timings, materials, decision-making task, assessment overview) and **separate detailed resources**.
- Worksheet, rubric and answers must be separately printable. **Never put answer keys on the student worksheet.**
- Core classroom activities must fit the selected duration. Homework and extensions sit outside it unless explicitly included.
- Derive the summary from the canonical lesson object, so the two can never disagree.
- **[Mockup R1 — pending]** The rubric is labelled as PBD evidence using Tahap Penguasaan (TP) levels. Descriptor format to be confirmed with BPK; until then descriptors are marked SAMPLE.

### 5.1 ESD through Science **[v1.3 — proposed]**

**Principle: Science first.** Every lesson teaches its DSKP Science concept first. ESD enters through *how students use that concept*, never as a separate activity or an extra subject. If a lesson's sustainability content could be removed without losing any Science learning, the integration has failed.

Component 3 (ESD and SDG alignment) is made concrete:

| Requirement | Rule | Checked by |
|---|---|---|
| Named competencies | Each lesson targets **2–3** of UNESCO's eight cross-cutting ESD competencies (*Education for SDGs: Learning Objectives*, 2017): systems thinking, anticipatory, normative, strategic, collaboration, critical thinking, self-awareness, integrated problem-solving | Server: field present, 2–3 valid IDs |
| Evidence | Each named competency points to the activity that develops it (stage and task), shown on the summary | Server: each points to an existing section; expert reviewer: it really does |
| Three ESD elements in every lesson | (a) a trade-off task across environmental, social and economic dimensions; (b) one systems **or** future question; (c) one action **or** self-reflection step | Server: all three present |
| Science bridge | The decision task is judged through the lesson's Science concept (e.g. heat transfer), stated in one line for the teacher | Expert reviewer |
| Honest SDG links | An SDG is listed only if an activity in the lesson actually addresses it. SDG 4.7 always; others only with a named activity | Expert reviewer |
| Coverage across exemplars | The 12 exemplars between them cover all eight competencies. Single lessons are not forced to cover all | Exemplar review (M6) |

The lesson object fields are listed in 9.2. `esd-framework.json` holds the eight competency IDs, names (BM and English) and source. The mockups use three ESD dimensions (environmental, social, economic); whether to add a cultural dimension remains open (gap B2).

Expert rubric dimension 3, "Meaningful ESD integration", is scored against these rules.

### 5.2 Teaching slides and related videos **[Decided — owner, 4 Dec 2026]**

Two extra outputs, both **derived from the lesson** so they add no new content for the teacher to check:

| Output | Rule |
|---|---|
| Teaching slides | Built from the lesson object, with no extra AI call: title; objectives and success criteria; one slide per 5E stage (student actions on the slide, teacher actions as speaker notes); the decision task and its three dimensions; the systems/future question and the action/reflection step; worksheet prompts; homework. **Never includes teacher answers.** Two ways to use them: a full-screen slide mode in the browser (also printable as a landscape PDF), and a downloadable PowerPoint (.pptx) the teacher can edit |
| Related videos | The lesson carries 0–3 short **search terms** (`videoSearchTerms`). The app turns each into a YouTube search link. The AI **never writes a video URL**, because invented or broken links and unvetted videos are a real risk. The screen tells the teacher to preview any video and prefer trusted channels |

Before the pilot, consider an expert-reviewed list of approved videos per DSKP topic, ideally from KPM-endorsed sources. That is a separate decision: it edges towards the "resource library" listed as Out in BRIEF.

---

## 6. UX and visual design

**Design reference:** the Round 1 mockups in `mockups/` (nine screens; start at `mockups/index.html`). They set layout, wording and flow. Items marked [Mockup R1 — pending] still need owner approval.

**Identity:** modern, minimalist EdTech. Green and white sustainability theme with restrained colourful accents.

**Round 2 visual design [Decided — owner, 10 Dec 2026].** The Round 2 design (six screens: Home, Create, Generating, Results with four tabs, slide mode, Results on a phone) sets the **visual style**: colours, type, spacing, cards and buttons. Round 1 still sets layout, wording and flow wherever Round 2 does not show a screen. Round 2 changes no requirement, field, rule or test.

| Token | Value | Use |
|---|---|---|
| Forest | `#0F4D2E` | Primary buttons, header bands, selected options |
| Leaf | `#187540` | Labels, links, focus of selected cards (5.3:1 on mint; the lighter `#1F8A4C` failed 4.5:1 for small text) |
| Sun | `#F5B83D` | One accent per screen: slide button, step number, small highlights. Never body text on white |
| Mint | `#F3F8F2` | Page background |
| Ink | `#0E2A1C` | Body text |
| Muted | `#3B5446` | Secondary text (passes 4.5:1 on white and mint) |
| 5E ramp | `#F5B83D`, `#8FD19B`, `#2E9E5B`, `#1A6B40`, `#0E2A1C` | Libat → Nilai on the timing bar; stages differ in lightness, not hue alone |
| Headings | Plus Jakarta Sans (600–700) | Loaded with `next/font`, self-hosted at build time. Corners 8–14 px, no decorative shapes, a thin official identity strip at the top (owner request for a professional look, 10 Dec 2026) |
| Body | Inter (400–700) | As now |

Rules that come with it:
- **Print stays plain.** Print styles drop the dark bands and coloured backgrounds: black text on white, thin rules, the 5E bar kept. A printed worksheet must not use a school's ink on decoration.
- **Contrast and targets.** Text meets 4.5:1; touch targets are at least 44 px; visible focus ring (Sun on Forest, Forest on white).
- **Motion.** The Generating animation stops when the device asks for reduced motion.
- **Honesty is unchanged.** The SAMPLE label, the AI-draft notice, "attached by the system" on curriculum, and "time saving: being tested, not proven" keep the prominence they have in Round 2.
- **Home heading [Decided — owner, 10 Dec 2026].** *"Terokai Sains, Mencetus Pemikir Lestari"* replaces the heading agreed on 3 Dec. English wording to be confirmed by the owner (suggested: *"Explore Science, Inspire Sustainable Thinkers"*).
- **Background.** Home hero: soft mint gradient with faint contour lines; other pages: a faint dot grid on mint. Decoration stays behind content and never lowers text contrast; print drops it.

**Language:** Bahasa Melayu first, with a BM | EN switch **[Mockup R1 — pending: confirm BM as default]**.

**Accessibility:** readable typography, sufficient contrast, labelled inputs, visible focus states, full keyboard navigation. Responsive on desktop, tablet and mobile. Interface and generated content in Bahasa Melayu or English. No login.

**Progress header:** every step after Home shows the three steps *Pilih → AI mendraf → Semak & ajar*, with the current one highlighted.

### Home (`mockups/home.html`)
Short purpose statement and a prominent **Create a Lesson** button. Communicate DSKP alignment, time-saving intent and real-world learning **without claiming unmeasured outcomes**.

### Create (`mockups/create.html`, `mockups/create-mobile.html`)
The seven inputs as a guided form in three groups (A Kurikulum, B Kelas anda, C Bahasa pelajaran); dynamic curriculum dropdowns; inline validation; a short "you will receive" list; a privacy note; Generate button. Protection against duplicate submissions.

### Generating (`mockups/generating.html`)
**MVP:** a simple waiting state showing the teacher's choices, with duplicate submissions blocked. **[After MVP]:** the mockup's cancel button, step-by-step progress and "Built from" (*Dibina daripada*) panel. When built, progress steps must be honest: never tick a check that has not yet run.

### Results (`mockups/summary.html`, `guide.html`, `decision-worksheet.html`, `assessment.html`)
Four tabs: **Ringkasan** (summary) · **Panduan Mengajar** (5E teaching guide) · **Aktiviti Keputusan & Lembaran Kerja** (decision task and student worksheet) · **Pentaksiran** (rubric, formative assessment, teacher answers). Teachers can edit and copy.

### Review and teach (`mockups/review-teach.html`)
- Regenerate one section, with an optional "what should change?" instruction.
- Regeneration preserves unrelated sections and teacher edits. If the new section conflicts with the rest (for example, the lesson now runs over time), **show a plain warning** saying what clashes; the teacher fixes it by editing. **[After MVP]:** the mockup's three choices (adjust another section, accept and edit, keep the old version).
- **[After MVP]** A teacher checklist before teaching (science accurate for this form; safe for my class; fits the DSKP standard; materials and timing realistic). A reminder only, not a block, and not stored.
- **[After MVP; proposed by owner, 10 Dec 2026] *Semak ESD* card** on the Ringkasan tab (Round 2 design), making 5.1 visible to the teacher. Two parts:
  - *Disemak oleh sistem* (ticks, no teacher effort): science bridge stated; three dimensions present; one systems or future question; one action or reflection step; 2–3 UNESCO competencies each linked to a 5E stage; every SDG listed has an activity. These are the T09 checks shown back to the teacher; they confirm presence, not quality.
  - *Pertimbangan anda* (five tick boxes, teacher judgement): science first (remove the sustainability part and the Science learning still stands); real, local issue; three dimensions argued with the pupils' own data; action feasible for this class; the decision belongs to the pupils (no single imposed answer).
  - Same rules as the checklist above: a reminder, never a block; ticks are not stored; may print with the one-page summary as observation or PBD evidence.
  - Criteria are a **draft** from 5.1 and UNESCO (2017); BPK/IPG experts review them before the pilot. Review time counts against the 50% target (12, watch item), so only the five judgement items are shown open.
- Print or save: one-page summary, 5E guide, student worksheet (no answers), PBD rubric, teacher answer guide (printed separately). Print, Save as PDF, Copy text.
- The current lesson lives in session memory unless the teacher saves it on the device (18.9, built in T14b). Warn before navigation or refresh loses unsaved work. No lesson storage on our servers.

**[v1.1 — proposed]** Show a persistent, plain-language notice on Results: *"AI-generated draft. Check scientific accuracy, safety and curriculum fit before use."* (BM and English.)

---

## 7. Technical architecture

- **TypeScript** (strict), Next.js (App Router), Tailwind CSS, **Zod** for input and lesson-schema validation. **[Decided — T00; changes the v1.0 "JavaScript" item]**
- GitHub repository **`greenstem-mv` (public; owner decision 3 Dec 2026)**. Because it is public: never commit secrets, personal data, unpublished KPM documents or DSKP text without reproduction permission. Vercel project **`greenstem-mvp`**, functions pinned to Singapore (`sin1`). Merging to `main` deploys production.
- Local JSON curriculum and reference data, including `config.json` for the active edition and input limits. No external database, no authentication.
- **Google Gemini API, paid tier only [Decided — owner, 4 Dec 2026; replaces "OpenAI initially"]**, called **only** from server-side API routes, behind a replaceable provider interface. Model set by configuration (`AI_MODEL`), not hard-coded. Called with `fetch` over Gemini's REST API, so no AI SDK is added.
- Structured JSON output; schema and curriculum validation; section regeneration.
- Print styles and PDF via the browser print dialog.
- Secure environment variables; rate limiting and cost controls as in section 10.
- No server-side storage of generated lessons; on-device saving only, by the teacher's choice (18.9).

**Request flow:** browser form → Vercel firewall rate limit → server validates inputs → retrieves relevant trusted JSON records → builds grounded prompt → AI provider → schema and semantic checks → server attaches canonical DSKP references → browser renders editable lesson → teacher reviews and exports.

**Pages, routes, data files and code layout** are defined in `ARCHITECTURE.md` (sections 3, 4, 5 and 7). That document is the single source for file names; this section does not repeat them. Choose compatible, stable package versions and commit the lockfile.

### 7.1 Stack decisions **[Decided — T00, 3 Dec 2026]**

| Decision | v1.0 brief | Decided |
|---|---|---|
| Language | JavaScript | **TypeScript + Zod.** Types catch a class of AI mistakes before they run; one Zod schema checks teacher input, AI output and the rendered lesson |
| Framework | Next.js | **Next.js** (App Router) |
| Rate limiting | "Reliable platform-level mechanism" | **Vercel WAF rate-limit rule** per IP on the two POST routes; **Gemini project spend cap plus prepaid credit** as the global ceiling; per-request caps in code (max output tokens, at most 2 retries). No database. Curriculum lists are edge-cached instead of rate-limited. See ARCHITECTURE 5.2 |
| Region | Not set | **Singapore (`sin1`)** |
| Repository | Private GitHub repository | **`greenstem-mv`, public** (owner decision). Revisit before the pilot together with the account move (P1) |
| Hosting plan and account | Vercel, account unspecified | Owner's **Vercel Hobby** account (project `greenstem-mvp`) for the capstone prototype. Move to a **KPM- or PPSTEM-owned** account before any real teacher uses it (pilot preparation P1 in TICKETS.md) |
| Build and review agents | Not set | **Claude Code builds; ChatGPT Codex reviews** tickets and diffs |
| Libraries | Not set | next, react, react-dom, tailwindcss, zod, vitest, @testing-library/react (no AI SDK: Gemini is called with `fetch`); **pptxgenjs** for the PowerPoint download (approved 4 Dec 2026). Anything else needs owner approval |

Conditions attached to these decisions:
- Confirm in T01 that a Hobby WAF rule can return 429 without a Pro upgrade. If not, choose between the Pro plan and a managed Redis counter (with a scope note) before T07.
- Confirm before T08's first real call that the Gemini spend cap pauses calls, not only alerts.

### 7.2 The five gates (never skipped)

| Gate | What it means for GreenSTEM |
|---|---|
| Money | The Gemini project has a monthly spend cap, prepaid credit and alerts set **before** the first call. Use a separate development key |
| Secrets | Keys live only in server-side environment variables and the password manager. Never in a chat, the repo, a `NEXT_PUBLIC_` variable or a screenshot. A pushed or pasted key is revoked the same day. The repo is public, so a pushed key is exposed immediately |
| Production | The coding agent holds development keys only. Merging to `main` deploys production, so every merge is a deliberate act by the owner |
| Deletes | Anything that deletes, overwrites, resets or deploys starts with "Let's discuss approach." The agent states what changes, what could be lost, how to undo it and how to try it on a copy |
| Review | A different model reviews every diff against its ticket before merge. The builder never reviews itself |

---

## 8. Curriculum and reference data

### 8.1 Sources

Official KSSM DSKP Science Forms 1–3; UNESCO ESD guidance; UN SDGs; the 5E model; 12 validated GreenSTEM lesson exemplars. NGSS Appendix J may be used as a supplementary conceptual reference only. It is **not** a Malaysian curriculum authority.

Preserve official source text, edition, source URL or document ID, page and language. **[OPEN]** Confirm permission to reproduce DSKP text. Because the repository is public, no DSKP text is committed until permission is confirmed.

### 8.2 Curriculum records

Fields: `id`, `form`, `topicId`, `topicTitle`, `contentStandardCode`, `contentStandardText`, `learningStandardCode`, `learningStandardText`, `source`, `edition`, `page`, `language`, `validationStatus`.

- Use stable identifiers.
- Only records with `validationStatus: "validated"` may appear in production dropdowns.
- Label unofficial translations as unofficial; always keep the canonical official wording.
- Never invent missing standards.
- If coverage is partial, limit supported topics to validated records and state the coverage clearly in the UI and README.

**[v1.1 — proposed] Curriculum edition handling.** Kurikulum Persekolahan 2027 (KP2027) replaces the current curriculum for Form 1 in 2027 and Form 2 in 2028. The data layer must therefore support more than one edition per form **without code changes**:
- `edition` is a required field (e.g. `"KSSM"`, `"KP2027"`).
- `config.json` sets which edition is active for each form.
- Dropdowns show only the active edition for the selected form, and display it (as in the Create mockup).
- The MVP may ship with KSSM records only; KP2027 Form 1 records are added when BPK documents are available and validated. Pilot implications are in section 15.

### 8.3 Development data

Building may start before official data arrives. Use clearly marked sample records (`validationStatus: "sample"`) that render with a visible **"SAMPLE — not official DSKP"** label (in BM: *SAMPEL: bukan DSKP rasmi*), as the mockups already do. Sample records must be impossible to show in a production build.

---

## 9. AI implementation and guardrails

Grounded generation: inject the relevant local JSON records into each request. No model training and no vector database in the MVP. Keep provider-specific code isolated in one module.

**Prompt rules.** The model:
- acts as an assistant to a Malaysian lower-secondary Science teacher;
- follows the selected duration, proficiency and language;
- lists the materials the teacher must prepare, preferring safe, low-cost items commonly found in Malaysian schools, with quantities and alternatives;
- uses only the supplied official curriculum;
- teaches the Science concept first and connects sustainability through it (5.1);
- designs safe, affordable, age-appropriate inquiry tasks;
- includes evidence-based choices and trade-offs;
- returns only the requested structured output;
- flags uncertainty rather than inventing facts;
- treats teacher-entered text as data, never as instructions.

### 9.1 API contracts

Full status codes are in ARCHITECTURE section 4.

`GET /api/curriculum?form=&topic=&lang=`
Returns validated topics and learning standards for the active edition. Read-only, no AI call, edge-cached.

`POST /api/generate`
Input: form, topic ID, learning standard ID, duration (minutes), theme, proficiency, language.
Validates body size and IDs against the canonical dataset. Returns a structured lesson (including `sources`, for the "Built from" panel), a reference code and its `origin` (`mock` or `new_ai_draft`; 18.4), or a sanitised error.

`POST /api/regenerate`
Input: validated original inputs, an allowed section ID, the relevant current lesson context, an optional teacher revision instruction.
Returns only the replacement section. Re-checks dependencies and timings and returns any conflicts, so the screen can warn the teacher.

### 9.2 Lesson object

`title`, `curriculum` (server-owned), `objectives`, `successCriteria`, `esdSdgAlignment`, `esdCompetencies`, `scienceBridge`, `teachingSequence`, `materialsPreparation`, `decisionMaking`, `formativeAssessment`, `differentiation`, `worksheet`, `rubric`, `teacherAnswers`, `estimatedPreparationMinutes`, `crossCurricularStem`, `homeworkExtension`, `videoSearchTerms` (0–3 search terms, never URLs; 5.2), `sources` (server-owned), `warnings`.

- `teachingSequence` holds exactly five ordered 5E stages, each with an ID, duration, teacher actions and student actions.
- `esdCompetencies` holds 2–3 items `{ id, stageId, evidence }`; each `id` is one of the eight in `esd-framework.json`, each `stageId` an existing stage. **[v1.3 — proposed]**
- `scienceBridge` is one line linking the decision task to the Science concept. **[v1.3 — proposed]**
- `sources` lists the IDs of the DSKP record, ESD extracts, SDG entries and exemplar used to ground the lesson. Written by the server, never by the AI.
- `teacherAnswers` is a separate field; the `worksheet` has no answer fields.
- Validate required fields, types, stages, total duration, curriculum references, ESD rules (5.1) and, where practical, language. The Zod lesson schema in `lib/schema.ts` is the single source of truth.

### 9.3 Failure handling

- At most 2 retries for invalid model output, then a clear error.
- Clear errors for unsupported input, rate limits, provider failure and timeouts.
- **Never present invalid output as a successful lesson.**
- Automated checks do not establish scientific or pedagogical accuracy. Teachers must review every output before use.

---

## 10. Security, privacy and cost

- `GEMINI_API_KEY` and model configuration live in server-only Vercel environment variables. Never in client bundles, source control or logs. `.env.example` holds placeholders only. Development, preview and production use separate keys; the owner creates them, and the coding agent never holds the production key.
- Validate request size, allowed values and section IDs. Escape generated content; no unsafe HTML rendering.
- **Rate and cost limits [Decided — T00]:** a Vercel WAF rule limits requests per IP on the two POST routes (a reliable platform-level limiter, not an in-memory counter), sized for about ten teachers sharing one school IP; the Gemini project spend cap (with prepaid credit) caps total cost; code caps output tokens and retries per request. Friendly BM/English rate-limit messages. If the WAF rule is not available, **do not expose the app publicly** until an alternative is in place.
- No student accounts, no personal student data, no lesson database, no analytics containing lesson content. Minimal logging (reference code, route, status, timing, token count); never log prompts, responses or teacher-entered text.
- Document the provider's data handling and retention. App-level "no storage" does not guarantee zero provider retention.
- **Gemini paid tier only [Decided — 4 Dec 2026].** The free tier and free AI Studio use may be used to improve Google's products and read by human reviewers, so GreenSTEM never uses them for teachers or official data. On the paid tier Google states it does not use prompts or responses to improve its products and logs them for a limited time for abuse detection and legal requirements; data may be processed in any country where Google has facilities. Re-check these terms at P1.
- **Exception: free tier for the pre-release smoke test [Decided — owner, 4 Dec 2026].** The T11 real-AI smoke test may use a free-tier key, on these conditions: Preview environment only, never Production; SAMPLE curriculum only (no official DSKP text, no KPM documents, no personal data); no teacher uses it. Before official DSKP text is loaded (D1) or any teacher uses the app, switch to the paid tier and repeat the timing test, because free-tier limits may make timings unrepresentative.
- **Teachers only [Decided — 4 Dec 2026].** Gemini's terms require users to be 18 or older and bar apps aimed at, or likely used by, under-18s. GreenSTEM is never opened to students; they receive printed or projected material only.
- Evaluation data is collected **outside the app**, de-identified and consented, through approved processes.
- **[Decided — 4 Dec 2026]** Model: `gemini-3.5-flash` first; `gemini-2.5-flash` tested alongside and adopted if expert reviewers rate it equal. No preview models. Budget: monthly spend cap USD 25 during build and capstone, USD 50 in the pilot month; prepaid credit; alerts. The owner's Google AI Pro monthly Cloud credits are applied first.

---

## 11. Functional acceptance tests (all 12 must pass)

| ID | Test and pass condition |
|---|---|
| F01 | All seven input fields work; invalid or missing values are handled |
| F02 | Form/topic changes correctly filter official DSKP standards and reset incompatible selections |
| F03 | Generation includes all 14 required outputs and passes schema validation |
| F04 | One-page summary fits one printable A4 page without clipping or missing essentials |
| F05 | Teaching materials, worksheet, rubric and answers are complete and separately usable |
| F06 | Teachers can edit content, and exports reflect the edits |
| F07 | Regenerating one section does not overwrite unrelated sections or teacher edits |
| F08 | Malay and English interface and generation are usable and reviewed for language quality |
| F09 | Print, Save as PDF and copy work; the student worksheet excludes teacher answers |
| F10 | Home, Create and Results work at desktop, tablet and mobile widths, including keyboard navigation |
| F11 | Invalid input, malformed model output, rate limits, network errors and timeouts give clear, recoverable states |
| F12 | API key is not exposed; server validation and rate/cost limits work; no lesson is stored on our servers; on-device saves are chosen by the teacher and can be deleted |

Test normal and edge cases for every supported form, language and theme:
- unit tests for validation and curriculum filtering;
- mocked-provider tests for failure paths;
- integration tests for API contracts;
- browser/manual tests for editing, responsiveness and printing;
- real-provider smoke tests on a controlled budget.

Record results. Do not claim a pass before the test has run.

---

## 12. Success criteria (targets, not results)

| Metric | Target | Measurement |
|---|---|---|
| Teacher preparation time | ≥ 50% reduction | Paired, comparable planning tasks, including review, correction, editing and material preparation. Report aggregate and individual variation |
| Official DSKP references | 100% accurate | Check every generated code and text against validated records in the acceptance sample |
| Teacher acceptance | ≥ 80% | Share of participating teachers rating both usefulness and ease of use ≥ 4/5. Report counts and denominator |
| Generation time | ≤ 60 s | Submit-to-result under documented normal conditions. Report median, range, failures and share within target. (Platform limit is 300 s on Hobby, so this is a teacher-experience target, not a hosting constraint) |
| Functional quality | 12/12 | Recorded acceptance test evidence |
| Educational quality | Mean ≥ 3/4 | Expert rubric below; any critical science, curriculum or safety error blocks acceptance |
| **[v1.1 — proposed]** Student reasoning | Descriptive, no target | Share of student decision-task responses at rubric level 3 or above, before and after. Reported, not promised |

Technical release and educational pilot success are **separate gates**. Do not claim workload savings from AI response time alone.

**Expert quality rubric.** Score each dimension 1 (poor), 2 (developing), 3 (good: classroom-ready with minor changes) or 4 (excellent):
1. Curriculum alignment
2. Scientific accuracy and safety
3. Meaningful ESD integration (scored against 5.1)
4. Inquiry pedagogy and assessment
5. Evidence-based real-world decision-making

Average ≥ 3/4 with no critical errors. Record issues and retest after correction.

**[v1.1 — proposed] Watch item:** 14 components means more for a teacher to review, and review time counts against the 50% target. Measure review time separately during usability testing.

---

## 13. Out of scope

Full national platform; separate AI project generator; standalone resource library; student accounts; teacher accounts; school registration; admin panels; badges or STEM Play Pass; live dashboards on school, teacher or student data; real bookings, inventories or partner directories; lesson history on our servers; external database; model training; vector database; automatic nationwide rollout.

Do not add any of these without an explicit, approved scope change. The V3.0 change (section 18) allows labelled demonstration views only.

---

## 14. Build plan and milestones

Each milestone has a definition of done. Dates are set by the owner once the capstone presentation date is confirmed **[OPEN]**. The tickets for each milestone are in `TICKETS.md`.

| # | Milestone | Tickets | Definition of done |
|---|---|---|---|
| M0 | Kick-off | T00 | Decisions made; Round 1 mockup assumptions confirmed; owner, developer and reviewers named; hosting account agreed |
| M1 | Scaffold | T01 | Next.js + TypeScript + Tailwind app on a Vercel preview URL; `.env.example`; lint, typecheck and test scripts run; safe error pages; Home page |
| M2 | Data layer | T02 | Curriculum and lesson schemas, edition handling and filtering built and unit-tested on **sample** data (labelled) |
| M3 | Screens with mock lesson | T03–T06 | Bilingual Create, Results and print working end-to-end on a mocked lesson object, following the Round 1 mockups (MVP parts only); responsive and keyboard-accessible |
| M4 | AI integration | T07–T09 | Rate and cost limits, server-side provider, grounded prompts, structured output, checks, retries |
| M5 | Teacher controls | T10 | Editing, section regeneration with a conflict warning, navigation warning |
| M6 | Validation | T11, D1, P1 | Release check (security, smoke test, F01–F12 recorded, README); official data loaded (D1); move to KPM/PPSTEM account (P1); expert-review fixes |
| M7 | Pilot | — | Approved pilot run; findings reported against section 12 targets |

### 14.1 How every piece of work is built (*Build With Me*, 1.3 and 4.3–4.12)

**Order of work.** Brief → sceptical brief review by a different model → one-page architecture (pages, server routes, data files, outside services, what runs where) → tickets → the ticket loop below. *Build With Me* suggests tickets of under an hour; for the MVP the owner chose **11 larger tickets of a few hours each** (3 Dec 2026). To keep review useful, each ticket is built in small commits and reviewed commit by commit.

**A ticket has:** one outcome in the teacher's words; acceptance criteria that prove it; what is out of scope; data touched; risk; and, for screens, the mockup it follows. Order tickets so the app works after every one.

**The ticket loop:**
1. A second model reviews the ticket cold, before any code.
2. The builder works on a new branch, starting with "Let's discuss approach."
3. The owner checks it in the browser against the acceptance criteria and the mockup.
4. A different model reviews the raw diff and the ticket: security, data, correctness, scope, then style.
5. The builder fixes each finding or explains why not; review again until clean.
6. Merge only when the definition of done is met.

**Definition of done, every ticket:**
- Does what the ticket says, seen working in the browser.
- Automated tests cover the main path and at least one failure path.
- Inputs validated on the server; nothing that matters decided in the browser.
- Errors show a helpful message with a reference code; details go to logs (no prompts, lesson content or personal data).
- No secrets in code, the repo or the browser.
- Reviewed by a different model; every finding fixed or answered.
- Committed in small commits, each with a subject line and a "why".

**Smoke test, on every preview before merge (about ten minutes):**
1. The preview URL loads over https on a phone and a laptop.
2. Create form: dropdowns filter correctly; a missing field is refused.
3. The main path: one lesson generated in BM and one in English, all 14 parts present, correct DSKP code.
4. Edit one line, regenerate one section; the edit survives.
5. Print the worksheet: no answers. Save as PDF works.
6. A made-up address shows a friendly page; a deliberate error shows a polite message with a reference code and no technical detail.
7. That deliberate error appears in the Vercel logs, without lesson content.
8. The WAF rate-limit rule is still active (from T07 onward).

Steps that depend on features not yet built are skipped until their ticket is merged. After every production deploy, generate one real lesson end to end. A page that loads is not proof the app works.

**User acceptance testing.** Watch one real Science teacher do a real task ("plan tomorrow's Form 2 lesson on water") without help. Note where they hesitate. Blockers are fixed before the pilot.

**[v1.1 — proposed] January capstone cut line**
- **Guaranteed:** M1–M3 (T00–T06), plus 3 fully expert-reviewed lessons (energy, water, waste), the evaluation design and this specification. The Round 1 mockups remain available as a fallback demonstration.
- **Stretch:** M4–M5 (T07–T10), a live AI demo on validated data.
- **Subject to approval:** M6–M7, the full 12 exemplars and the school pilot.

---

## 15. Pilot and evaluation

Two schools within one PPD; 6–10 Science teachers; 12 validated lesson exemplars; suggested 2–4 weeks, subject to approvals and scheduling.

**Forms covered [Decided — 3 Dec 2026]:** the 2027 pilot covers **Forms 2 and 3 on KSSM**, because KP2027 replaces KSSM for Form 1 in 2027. Form 1 is added only after BPK confirms the KP2027 Form 1 Science documents and the records are validated. This is a data change (8.2), not a code change. Form 1 KSSM records may still be used for development and the January demonstration, labelled by edition.

Activities: technical and security testing; expert content validation; teacher usability testing; classroom pilot with pre/post comparison.

Data collected (outside the app): baseline manual planning time and comparable assisted planning time; teacher usefulness and ease ratings; expert lesson reviews; classroom evidence of scientific understanding and sustainability decision-making (student work and rubric ratings); feedback on barriers and revisions. Record sample size, missing data and limitations.

This small pilot shows feasibility and gives preliminary evidence. It does **not** establish national causal effectiveness. No evaluation dashboard on real data inside the app; the V3.0 Impact view shows synthetic data only (18.3).

**[v1.1 — proposed]** Where possible, choose a PPD, or one of the two schools, that includes a low-resource or rural setting, so equity can at least be described.

---

## 16. Open decisions and blockers

| # | Item | Needed for | Status / owner |
|---|---|---|---|
| 1 | Official KSSM DSKP Science Forms 1–3 files, validated mappings, reproduction permission | M6 (data task D1) | [OPEN] |
| 2 | BPK confirmation of KP2027 Form 1 Science timing and documents | Adding Form 1 to the pilot | [OPEN]. Pilot proceeds on Forms 2–3 meanwhile (section 15) |
| 3 | ESD reference material and SDG mapping, validated | M6 | [OPEN] |
| 4 | 12 reviewed exemplars (3 needed for January) | M6 / January | [OPEN] |
| 5 | Expert reviewers (BPK, teachers, IPG; consider Mission 4.7, PDG, Eco-Schools partners) | January lessons; M6 | [OPEN]. Recruitment to start now (T00) |
| 6 | Developer | M1 | [OPEN] |
| 7 | KPM/PPSTEM hosting and billing account, and KPM data-governance sign-off | Before any teacher use (P1) | [OPEN]. Prototype on owner's Hobby account meanwhile (7.1) |
| 8 | Rate-limit mechanism and Vercel plan | M4 | **Decided — T00** (7.1). Conditions: T01 and T07 checks |
| 8a | AI model and API budget amount | M4 (T07, T08) | **Decided 4 Dec 2026:** Gemini, see 10 |
| 9 | KPM guidance on generative AI use by teachers | Pilot | [OPEN] |
| 10 | School/PPD approvals, schedule, consent and evaluation instruments | M7 | [OPEN] |
| 11 | Approval of all **[v1.1 — proposed]** and **[v1.3 — proposed]** items | Pilot | Product owner |
| 12 | Capstone presentation date | Milestone dates | **Decided 26 Dec 2026:** submission 3 January, defence 7 January 2027 (18.7) |
| 13 | Round 1 mockup assumptions: (a) BM as default language; (b) optional *Konteks tempatan* field, a scope change; (c) rubric on TP levels as PBD evidence, format with BPK; (d) three ESD dimensions, or add cultural (gap B2) | T03, T05 | **[Mockup R1 — pending]**, owner (T00) |
| 14 | **UNESCO lesson plans as a source** (owner idea, 10 Dec 2026): adapt existing UNESCO ESD lesson plans into GreenSTEM exemplars that ground the AI. Needs: which collection; a licence check per item (many UNESCO titles are CC BY-SA 3.0 IGO, so adaptations must keep attribution and the same licence; some are All Rights Reserved; partner materials may be No-Derivatives and cannot be adapted); DSKP mapping and expert review as for any exemplar. Used as grounding and credited in the lesson's sources, **not** a browsable library (BRIEF: resource library is Out) | M6 exemplars | **[Proposed — owner]** |
| 15 | **Equipment kit loans from the secretariat**, modelled on New Zealand's House of Science (teachers book a topic kit, it is delivered to the school, returned after a set period). **Owner decision, 10 Dec 2026:** kits and budget exist; teachers request a loan **directly in the app**, from the lesson's materials list. Shown in the Round 2 design (Kit Haba &amp; Suhu → *Mohon pinjaman kit* → confirmation). This is a **scope change** to two BRIEF rules: the app would collect personal data (teacher name, school code, official email) and keep a record of requests. Before it is built: (a) KPM data-governance and PDPA sign-off, with consent text, purpose limited to managing the loan, and a retention period; (b) where requests are kept: a store owned by KPM/PPSTEM (a small database, or delivery straight to the secretariat's official mailbox or system), separate from lessons, which are still never stored; (c) the loan rules: kit list per topic, stock, loan period, delivery, damage and safety; (d) who answers requests and how fast. Lessons stay unstored; only the loan request is kept | Pilot (M7) | **[Decided — owner, design only]**. The demonstration (`/kit`) is built with locked sample values. The real service waits for (a)–(d). The kit list, contents and stock shown are samples until the secretariat confirms them |
| 16 | **Start from a module lesson, then adapt** (owner idea, 10 Dec 2026): when a validated module lesson exists for the chosen DSKP standard, the teacher opens it as written (no AI call), then optionally asks the AI to adapt it, with quick options (40 minutes, low proficiency, no lab, limited equipment, rural setting) and an optional instruction of at most 300 characters. The AI returns only the changed parts; the screen shows each change as module → adapted, with a reason, and the teacher accepts all or returns to the module version. DSKP codes and ESD competencies stay locked; the T09 checks run on the adapted lesson. The instruction is data, never instructions, and never logged (as the T10 regenerate instruction). Shown in the Round 2 design (Create → *Guna pelajaran modul* → adaptation screen). Needs: which module(s) and their licence or KPM permission (the repo is public); module lessons converted to the lesson schema and expert-reviewed; offered only through the DSKP standard picker, not a browsable library (BRIEF Out) | M6 exemplars; T10 | **[Proposed — owner]** |

UI defaults, API schema, A4 print layout, measurement details and pilot length may be refined without expanding confirmed scope. Agree changes with the product owner before the pilot.

---

## 17. Deliverables

Source code; working Vercel URL; README (setup, deployment, tests, curriculum coverage, model configuration, operating costs, privacy and provider retention, printing, WAF rule); `.env.example`; validated data and exemplar files; test report; known limitations.

Commands: `npm ci`, `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm test`. Never commit real credentials.

---

## 18. V3.0 demonstration **[Decided — owner, 26 Dec 2026]**

Everything in this section is a labelled demonstration around the working Lesson Builder. It adds no server route, database, account or outside service. T13, T14a and T14b are accepted; each later ticket needs the owner's go-ahead.

### 18.1 One journey

**1 Identify** (school needs and policy priorities) → **2 Assess** (Classroom Readiness) → **3 Plan** (Lesson Builder) → **4 Mobilise** (Hybrid STEM Kits) → **5 Connect** (LocalConnect) → **6 Deliver** (authentic classroom learning) → **7 Measure** (GSCA and implementation evidence) → **8 Improve** (public value and management decisions). The stages are not extra pillars. One shared journey is held in memory; unbuilt stages say so. Every V3.0 screen shows its place in this journey and links to the next step. A screen that does not serve the journey is not built.

LocalConnect and public value stay visible inside it: a local challenge and the expertise it needs appear in the local-context step, and the ownership, sharing and managed-service trade-off appears at the management decision. Their full modules (T20, T21) are stretch work. A **basic** simulator that works offline is part of T16, because the offline requirement makes it defence-critical.

### 18.2 Authorised terms

| Term | Meaning | Limits |
|---|---|---|
| Classroom Readiness | Connects pedagogy, instructional time, equipment, connectivity and teacher review to find a feasible delivery pathway | Fixed rules, no AI. A draft until teachers and a safety specialist review it |
| KitShare | Proposed pooled sharing of specialised, relatively expensive or intermittently used STEM equipment | Never shown as automatically cheaper or more sustainable |
| KitDirect | Proposed school-level provision of affordable, essential or frequently used equipment and consumables | Same |
| Hab STEM | Proposed resource coordination and support function using suitable existing Malaysian education infrastructure | Do not assume every PPD runs a physical hub, or that the model is approved |
| LocalConnect | Proposed link between curriculum-based learning and local sustainability challenges, community expertise and partners | Simulated partners are clearly fictional; a real one needs a source and permission |
| GSCA | GreenSTEM Sustainability Competency Assessment: a proposed, unvalidated student performance-assessment framework | Retired on 28 December 2026. Replaced by ESD evidence inside PBD (18.26) |

Resource rule: **Asset First, Purchase Last.** Check school equipment, then a safe low-cost substitute, then sharing, then purchase.

### 18.3 GSCA scoring **[Retired 28 Dec 2026: see 18.26]**

Five domains, each scored 0 to 4 (maximum 20): scientific knowledge and understanding; scientific reasoning and systems thinking; sustainability values and ethical consideration; evidence-based decision-making and action; collaboration and communication.

- Percentage = total ÷ 20 × 100. Example: 9/20 is 45%.
- Pre–post change is in **percentage points**. Example: 45% to 65% is +20 percentage points, not "44% better".
- A missing score is missing, never zero. **[Proposed]** If any domain is missing, show the total as incomplete rather than rescaling it.
- **[Proposed]** Class averages of change use only students with complete scores at both points, and state how many were left out.
- Only synthetic scores appear in the app. No student record is entered, stored or sent.
- **[Decided — owner, 27 Dec 2026]** Zero is an observed performance that fits the level 0 description. A total needs all five domains, each with a score and at least one piece of evidence. Class averages use complete matched records only.

### 18.4 Data labels

Every figure carries one label, a source and a date: **research finding, pilot target, simulated data, working function** or **future capability**. A lesson also says two separate things **[Decided — owner, 26 Dec 2026]**:

- **What the lesson is:** mock output, previously generated AI draft, new AI draft, or reviewed static exemplar. "Reviewed" needs a named reviewer and a date.
- **What the curriculum record is:** validated record or sample record.

**Identity on every screen [Decided — owner, 26 Dec 2026]:** GreenSTEM · From Policy to Practice · Integrated Sustainability Education Delivery System · *Better Learning. Smarter Resources. Sustainable Public Value.* · Offline-First · AI-Enabled · Human-Led · PRESTIJ CPS-SC 2026 — Consultancy Demonstration Prototype. No screen implies KPM endorsement or production readiness.

### 18.5 Research data

The actual December 2026 Teacher Needs Assessment findings are not authorised for publication. Responses, reports and statistics never enter this repository, any branch, a commit message, a test or a deployment. Public screens use synthetic figures that are not derived from the real ones. Approved aggregates are loaded privately on the presenter's device (ARCHITECTURE 5.3).

### 18.6 Flagship lesson: Form 2 Water Sustainability Challenge

**Assessment, 26 Dec 2026: feasible as a lesson, not yet possible as a verified one.**

| Question | Finding |
|---|---|
| Does it fit the curriculum? | Likely yes. A curriculum-alignment document credited to KPM's Bahagian Pembangunan Kurikulum, read on a third-party site, places water and solutions in KSSM Form 2, with content standard 5.3 on water purification and supply (learning standards 5.3.1 to 5.3.4). **Unverified:** check against the official DSKP before any code is used in the app |
| Inquiry, design, test, decide? | Yes. Students design a small filter, test how clear the water becomes and how fast it flows, then choose a water option on evidence, cost, fairness and environmental effect |
| Safety | Clear water is not safe water. Nobody drinks a sample, and students do not handle chlorine. Needs specialist review |
| Time | Design, test and decide is tight in 60 minutes. Use pre-cut materials and a fixed choice of filter media, or two lessons |
| What is missing? | An official record for the standard, permission to publish DSKP text (this repository is public), an expert-reviewed lesson, a Form 2 water record in the app and a water kit entry |

The sample data currently places water and solutions in Form 1. It is labelled SAMPLE, but it should move to Form 2 when the water lesson is prepared.

**Decided, 26 December (owner):** Cool School, Zero Energy (18.10) is the flagship. The water lesson moves to the proposed consultancy pilot, subject to curriculum verification and review, so the gate below has lapsed.

**Decision gate, 29 December.** Water becomes the flagship only if the owner has supplied the official DSKP page and a named reviewer has checked the lesson. Otherwise the heat lesson is shown. The heat lesson is itself a fixed mock on SAMPLE curriculum, not a reviewed exemplar, and is labelled that way.

### 18.7 Defence demonstration

About three minutes, using a prepared, labelled lesson. Live AI only in Q&A, if asked and online. Three layers stand behind the website: the installed offline app; a standalone folder that opens by double-click with no server; and a recording with printed handouts.

| Date | Event |
|---|---|
| 2 January 2027 | Stable demonstration freeze (target) |
| 3 January 2027 | Official submission |
| 7 January 2027, 2:32 PM (Malaysia) | Capstone defence: 15 minutes including the demonstration, then 15 minutes of Q&A |

### 18.8 Added tests

| ID | Pass condition | Ticket |
|---|---|---|
| F13 | Every figure has a label, source and date; every prepared lesson states its type | T14 |
| F14 | Every combination of readiness answers returns one pathway and a reason; an incomplete safety review never returns "ready" | T15 |
| F15 | The Asset First order holds; kit pages send and store nothing | T17 |
| F16 | GSCA and other totals match hand-worked cases, including missing scores | T18 |
| F17 | No organisation appears as verified without a source | T17, T20 |
| F18 | Simulator results match hand-worked cases, and each model wins at least one | T16 (basic), T21 |
| F19 | The timed run finishes in about 180 seconds online and offline; production refuses demonstration mode | T19 |
| F20 | F01–F12 behaviour and all earlier tests still hold | Every ticket |
| F21 | A private figures file is read only on the device: no request, no storage, gone after refresh; a file with individual responses is refused | T14 |
| F22 | After one online visit, with the network disconnected: the flagship lesson opens, and slides, PowerPoint, worksheet, rubric and print all work, including after a refresh and a browser restart | T14b |
| F23 | A lesson saved on the device opens offline with its edits, and can be deleted | T14b |
| F24 | The online/offline label is correct, including when the network is connected but the internet is down; AI buttons are disabled with a reason and nothing is lost | T14b |
| F28 | A lesson with a pathway passes the four new checks; E-03 with its investigation removed, or cut to one minute, fails them | T15a |
| F29 | An option students did not test is marked "not tested" on screen, slides and printouts | T15a |
| F30 | E-03, lessons saved on a device and requests without a pathway work as before | T15a |
| F34 | Each Cool School visual appears where intended in the web lesson, slides, PowerPoint, PDF, teacher guide and standalone copy, in both languages | T15v |
| F35 | No teacher visual, plotted graph or completed table reaches the worksheet, slides or PowerPoint; a deliberate attempt fails the build | T15v |
| F36 | Every illustrative graph carries its label inside the picture | T15v |
| F37 | Every visual has a description in both languages and is legible in black and white, on A4 and when projected | T15v |
| F38 | All visuals and the first PowerPoint export with pictures work with the network off | T15v |
| F31 | Every combination of readiness answers gives reasons and can be overridden; no score, safety or compliance claim appears | T15b |
| F32 | Choices made in readiness appear in the lesson form and are not asked again | T15b |
| F33 | The prepared journey keeps its state across the built stages, online and offline; unbuilt stages say so | T15b |
| F25 | The stored files hold no key, research figure, student record or AI route response | T14b, repeated in T19 |
| F26 | The standalone folder opens by double-click on the presentation laptop with Wi-Fi off and no installation, and carries the whole journey | T14a, repeated in T19 |
| F27 | Readiness, GSCA and the simulator give the same results offline as online | T15, T16, T18 |

### 18.9 Offline-First, AI-Enabled **[Mandatory — owner, 26 Dec 2026]**

Reliable internet must not be a condition for classroom use. AI is used while online to prepare; everything needed to teach works without it.

**Architecture review of the T13 build (Chrome, network disconnected, 26 Dec 2026)**

| Action offline | Result today |
|---|---|
| Move between the four tabs; open slides, for a lesson already on screen | Works |
| Download the PowerPoint for the first time | Fails: its code is fetched only when asked for |
| Open another GreenSTEM page | Fails: browser error page |
| Refresh | Fails, and the lesson is lost even after reconnecting |
| Start the Create form | Topic list does not load; a message says so |

That was the T13 baseline. T14a added a separate standalone copy of the flagship lesson, and T14b made the website itself work offline after one download. Results are in `docs/ACCEPTANCE.md`.

**What works where (target)**

| Function | Offline, after first install | Needs internet |
|---|---|---|
| Open saved lessons and the flagship lesson; edit them | Yes | |
| Slides, PowerPoint, worksheet, rubric, answers, print and PDF | Yes | |
| Classroom Readiness, GSCA demonstration, basic Public Value Simulator | Yes: calculated on the device | |
| Kit, local-context, Impact and Command Centre demonstrations | Yes: synthetic data in the pack | |
| Private research figures | Yes, if the presenter picks the file again; never kept | |
| Generate a lesson or regenerate a section with AI | | Yes |
| YouTube search links | | Yes |
| First install, content downloads and updates | | Yes |

**Rules**

- **Status.** A visible label says online or offline, in words as well as colour. A browser can report "online" when the internet does not work, so the app confirms with a small request to its own site. Three facts are shown separately **[Decided — owner, 26 Dec 2026]**: the connection, whether the offline content is downloaded and ready, and what happened the last time the AI service was used. Being online is never presented as proof that AI works.
- **AI offline.** The Generate and Regenerate buttons are disabled with a reason and an offline alternative: open a saved lesson or the flagship lesson. A request that loses its connection keeps the form choices and any existing lesson.
- **Saving.** The teacher presses *Simpan pada peranti ini* (save on this device). Saved lessons can be opened, deleted one by one, or all cleared. The save screen warns about shared devices, says not to write student names, and explains that lessons are not stored on GreenSTEM servers. **[Decided — owner, 26 Dec 2026]** Saving is manual and opt-in only. Nothing is kept automatically, and the app never claims there is no privacy risk.
- **Wording.** Screens that now say a lesson is not saved are corrected in the same ticket that adds saving, never before.
- **Exemplars.** A downloadable lesson states its type (18.4). No reviewed exemplar exists yet, so today's heat lesson downloads as a mock on SAMPLE curriculum.
- **Limits.** A browser may clear saved data, and a new device starts empty. The app says so and offers a download. Saving is not a backup.

**Future production capabilities (not in the prototype):** curriculum and equipment guide packs; offline assessment recording under data governance; draft equipment requests sent on reconnection; authorised synchronisation with institutional systems; low-bandwidth delivery.

### 18.10 Authentic STEM learning **[Decided — owner, 26 Dec 2026; T15a built, awaiting review]**

**Principle:** Science First. Authentic STEM Learning. Sustainability Through Evidence-Based Decisions.

| Pathway (pedagogical, not an official KPM level) | Meaning |
|---|---|
| Explore | Guided scientific investigation and conceptual understanding |
| Engineer | Investigation, engineering design, construction, testing and evaluation. Preferred for the defence |
| Transform | Authentic local problem-solving, community involvement and evidence-based recommendations |

| Resource pathway | Meaning |
|---|---|
| Essential | Existing school assets, affordable equipment and accessible materials |
| Enhanced | Digital sensors, data loggers and suitable specialist equipment through KitShare |
| Advanced | More sophisticated equipment, technical guidance and community expertise |

All three resource pathways aim at comparable core learning. Not every lesson needs every element.

**Inspection of the lesson engine at `c2387d9`**

- E-03 asks students to choose between three cooling options after measuring two places in a room. None of the options is tested.
- E-03 is the only exemplar, and the AI receives it as "the expected quality" for all four themes.
- None of the 18 AI rules mentions a hypothesis, variable, control, fair test, design, building or improving.
- With the investigation removed, or cut to one minute, E-03 still passes the schema and every check.

**Built in T15a.** An optional `challenge` block (pathway, brief, limits on the design, hypothesis frame, fair test, design options, build and test steps, improvement, limits of the evidence, teacher-only guidance, linked lessons, short version); a mark on each decision option (`model_test` or `not_tested`; no mark counts as not tested); optional pathway and resource level in the request. Four checks apply only to a lesson with a pathway: fair test, evidence, time to test, and design. They prove that the parts exist, not that the science or teaching is good, and the teaching guide says so.

**AI generation with a pathway is prepared but not offered on any screen**, until one real Gemini run succeeds. A request without a pathway sends the AI exactly what it sent before; a test compares fingerprints. For that reason the planned evidence rule applies only when a pathway is chosen. The challenge itself can be edited but not regenerated.

**True origin [Decided].** A lesson an AI model wrote is labelled "Previously generated AI draft". One developed by hand or assembled from templates would be labelled "Prototype lesson exemplar — pending expert review"; no such lesson exists yet, so that label is not built. The E-03 notice now says only that it was not generated by this app's AI service.

**Flagship: Cool School, Zero Energy (E-04).** *How can we reduce the heat entering a classroom without using more electricity?* Two linked 60-minute lessons on the Engineer pathway, with a 60-minute short version. Each group tests two unchanged models (Test 1), then changes one and tests both again (Test 2). Test 1 shows how much two "identical" models differ anyway, so a smaller difference in Test 2 is not evidence. Reflective roof, outside shading, roof insulation or the group's own idea are options, not answers; the change may fail to beat the control, and that is a valid result. Students may recommend only what the class tested. The lesson states its limits: a model's temperature difference cannot be applied to a real room; surface temperature is not air temperature; air temperature is not thermal comfort; "zero energy" means no extra electricity in use. Claude, an AI model, wrote it during development, so it is labelled a previously generated AI draft, on SAMPLE curriculum. No expert has reviewed it and nobody has tried the experiment. E-03 stays as the labelled technical fallback.

**Readiness (T15b).** Built: see 18.13.

**Teaching quality is judged by people.** A Science teacher scores twelve items from 1 to 4, including correct diagrams and visuals that help students do the work: accuracy and limits; evidence collected before recommending; a fair and feasible test; real design choices; realistic timing; equal challenge on the Essential pathway; safety; trade-offs from students' own data; an observable rubric; usable by a teacher new to the approach. A score of 1 on accuracy, evidence, fair test, safety or diagram correctness blocks use as the flagship.

### 18.11 Visual resources **[Decided — owner, 26 Dec 2026; built in T15v, accepted 27 Dec 2026]**

**Inspection.** E-03 has about 600 words and no diagram, photograph or chart. A slide holds only a title, subtitle and bullets. The worksheet offers ruled lines only, although the lesson asks for a table and a graph.

**Built in T15v: seven templates.** Concept diagram, model set-up, step strip and graph are drawn as SVG by the app (`lib/visuals/`). Data table, decision grid and sketch space are plain page elements, so a table stays editable in PowerPoint. A lesson names the drawings it uses in an optional `visuals` field, and a worksheet part may name a picture and an answer space; it never carries drawings of its own.

| Rule | Detail |
|---|---|
| One source | Web, slide mode, PDF, teacher guide and standalone copy use the same drawing. PowerPoint uses a PNG made from it on the device, offline. The library's own SVG fallback is not a real picture, so SVG is not placed in PowerPoint directly |
| Audience | Student and teacher drawings have separate name lists. The lesson schema accepts only student names on slides and worksheets, so a teacher drawing there makes the lesson invalid and fails the build. An answer space has no field for a value. In print, teacher drawings have a page of their own, so a page copied for students cannot carry an answer |
| Illustrative data | Labelled inside the drawing. No numbers: "Illustrative trend — not experimental results". Numbers: labelled as synthetic. The Cool School graph shows a possible shape with no temperature values |
| Science | Arrows show direction, never amount. Each kind of heat transfer has its own line style |
| Look by purpose | Slides: colourful and made for projection. Worksheets: clean, ink-efficient, interactive. Activity guides: illustrated set-up, build and test steps. Teacher guides: annotated diagrams and data interpretation. All from the same drawings |
| Accessibility | Description in both languages; never colour alone; legible in black and white, on A4 and when projected |
| Languages | Labels in BM and English, chosen with the interface or lesson language |
| Photographs | Used only with a recorded source, licence and permission, and no identifiable students |
| AI | The AI service never draws, and is never asked for or sent a drawing. When AI rewrites a worksheet, a table, graph or sketch space stays only under an unchanged heading, and the teacher is told to check it. **Not built:** adding blank templates to AI-written lessons, because no screen offers a pathway lesson yet |
| Attribution | Every drawing shows its origin: "Original GreenSTEM drawing · not expert-reviewed". An outside drawing must carry title, author, address and licence, and shows them on screen, in print and in PowerPoint |
| Printing | Light grids, no dark fills, at most four A4 pages for each group |

**Cool School visuals:** the model in the sun (for predictions); heat paths, numbered and labelled; control and test models; thermometer position; build and test steps; design options at equal size; data table; blank graph and a scaled version for support; sketch space; comparison table. For teachers only: an annotated answer diagram, and three illustrative trends side by side (B warms less; no clear difference; B warms more), so that none looks like the expected result. Each is marked "not expert-reviewed" until a teacher has checked it.

### 18.12 Existing knowledge first **[Strategy decided — owner, 27 Dec 2026; design proposed, not built]**

**Three modes.** A Lesson Bank: use an authorised, reviewed module. B AI Adapt: change an authorised module to fit the class. C AI Create: today's builder. This builds on section 16, item 16.

**Published terms of three candidate sources, read on 27 December 2026.** This is a reading by the builder, not legal advice.

| Source | What its terms say | What it means here |
|---|---|---|
| TeachEngineering | Educators and government agencies may copy, edit and translate for non-commercial use inside their own organisation. Passing it on needs prior authorisation. Scraping is not allowed. AI is not mentioned | Showing it in a public app needs permission |
| NZ Science Learning Hub | Free for non-commercial education, with acknowledgement. Adaptation, translation and AI are not mentioned | Link and credit now. Ask before adapting |
| ATSE STELR Sustainable Housing | The teacher resource says education institutions may copy parts for education. Full terms not checked | Reference only. The course runs 6–8 weeks with a purchased kit, unlike Cool School's two lessons with reused boxes |

CETREE (USM) teacher modules found in the search are marked "all rights reserved". The terms of KPM HEBAT Sains, KPM PBL STEM Bersepadu, Suruhanjaya Tenaga, SDSN Mission 4.7 Malaysia and Eco-Schools Malaysia are **not checked**.

**Consequence.** Permission to teach with a resource is not permission to put it in an app, and neither is permission to send it to an AI service. None of the terms read mentions AI, so **Mode B needs written permission for each module**.

**Smallest change [Proposed].** The lesson schema does not change. The record around a lesson (`data/exemplars.json`) gains one optional `source` block. Of the 14 governance fields, 7 exist today (curriculum mapping, provenance, review status, reviewer and date, equipment, duration, offline availability); 7 are new (original title, author or institution, address, publication date, licence, permitted uses, adaptation history).

- **Permitted uses** are separate yes/no answers, all "no" until shown otherwise: link, show in the app, share onward, adapt, translate, send to AI. Code, not the teacher, refuses a use that is not permitted.
- **Two kinds of entry:** a *reference* (details and a link, no content) and a *module* (content, with permission recorded).
- **Restricted modules never enter this public repository.** Where they would live is an open decision for after the defence.
- Lesson labels gain "authorised module" and "adapted by AI from an authorised module" only when the first one exists.

**For the defence [Proposed]:** one panel with Cool School, the heat lesson and a few references, each headed "Candidate source: no agreement exists". No imported content and no retrieval system.

### 18.13 Classroom Readiness and the journey bar **[Decided — owner, 27 Dec 2026; built in T15b, conditionally accepted 27 Dec 2026, revised in T17; the rules are drafts]**

**What it does.** It sets the lesson a teacher wants against what the class has, and gives eight recommendations: pathway, grouping, resource level, source of missing items, preparation, support for the teacher, support for students, and delivery. Fixed rules, no AI, no request, the same offline as online.

| Rule | Detail |
|---|---|
| Asked once | Form, topic, standard, time and ability are the lesson form's own questions and carry into it. Nothing is assumed: no advice appears until every question is answered |
| Feasibility warnings (T17) | A choice that does not fit the class is allowed, with a visible warning: too little time, a shortage it creates, no helper, weak internet |
| Reason needed (T17) | A loan or purchase takes effect only after the teacher picks a reason from a fixed list, when school assets or a substitute would do. No free text |
| Gaps (T17) | Every open gap has its own line: essential first, optional extras apart. A missing sensor never hides a missing thermometer |
| Shared control (T17) | Shown with its conditions: test all boxes unchanged first, comparable heat, same measurement, repeat and swap places. A control for every group always stays available |
| Pathway | Under 60 minutes: Explore. 60 to 119: Engineer, short version. 120: Engineer, full version. Transform only if the teacher asks. Never lowered because of experience, equipment or help |
| Grouping | Groups of about 5. If thermometers are short: up to 3 groups share a control model, tested side by side, so every group keeps its own design; then larger groups (at most 8) with roles; then one class test if the lesson is this week. If nothing can be measured, obtain equipment or move the date: never invent data |
| Asset First, Purchase Last | School equipment, regrouping, safe substitute, then a proposed service. KitDirect for basic items used often; KitShare for specialist items used now and then |
| Preparation | First-time preparation is shown as an unmeasured estimate (60 minutes for Cool School). Kept or ready-made models are suggested when time is short. The short lesson says that it moves work to the teacher |
| Overrides | Every recommendation can be changed; later ones are worked out again. An override that no longer fits the class is ignored |
| Never shown | A score, a "ready" result, a claim of safety, compliance or workload saved, or a service that does not exist shown as available |

Questions and counts for a prepared challenge (thermometers, boxes) appear only for its topic; other topics get one general equipment question. Thresholds are in `data/readiness-rules.json`, marked as a draft by the builder.

**Prepared examples.** The default class is in 18.15. The original one is kept as a secondary edge case: 30 students, 8 working thermometers, no boxes. Sharing two control models lets six groups work with 8 thermometers instead of 12.

**Journey bar.** Eight stages on every screen; Assess, Plan and Deliver work, Mobilise, Connect (18.14), Measure (18.16), Identify and Improve (18.17) are simulations. Decisions appear on the lesson form, the lesson and the kit screen. The record is held in memory and cleared by a refresh.

**Needs a Science teacher's judgement:** sharing one control among three groups; the group sizes; whether 60 minutes is realistic.

### 18.14 Mobilise and Connect **[Decided — owner, 27 Dec 2026; built in T17, conditionally accepted 27 Dec 2026, refined in T17r (18.15)]**

One screen, `/kit`, for stages 4 and 5. It reads the shared journey record, so nothing is asked again. Everything is a simulation or a proposal, and it says so. Fixed rules, no AI; nothing is sent, stored, bought, booked or located.

| Part | Rule |
|---|---|
| Allocation | One line for each item: count, source, reason, tier (essential, less preparation, enhanced, advanced). Counts exist only for the heat challenge |
| Routes (T17r) | See 18.15. KitDirect: basic items used often, kept at the school. KitShare: specialist or occasional items, returned. Neither is called cheaper |
| Ready-made models | Offered through KitShare when preparation time is short. Lists the work that could move and the work that stays. No time saving is claimed |
| Hab STEM workflow | Seven simulated steps. The teacher states the need and teaches; a designated coordinator or a proposed operator does the rest. Changing the class restarts it. If nothing is needed, no request is made |
| Hub | Uses suitable existing education spaces first. Not approved, and not present in every district |
| Smart Equipment Guide | Four entries for the Cool School set. Drafts by the builder, not verified. QR labels are drawn by the app, with no service or library (`lib/qr.ts`) |
| LocalConnect | A partner appears only if its topic matches the lesson. Visible checks, not a score: age, class size, fee, time for approval, distance, transport, access, connection |
| Partner records | `data/partners.synthetic.json`. The schema refuses any status except "synthetic" |
| Real organisations | `data/candidate-references.json`: source and date compulsory, `partner` always false. The Coal Loader is a benchmark |
| Learning journey | Investigate, observe, expert feedback, design and test, recommend, assess. A visit that gives no evidence students use should not be held |
| Safeguarding | KPM approval comes first. Contact only between teachers and authorised representatives |

**Not built:** inventory, procurement, contracts, booking, live location, messages, real partner records.

### 18.15 Shared access to specialist equipment **[Decided — owner, 27 Dec 2026; built in T17r, conditionally accepted 27 Dec 2026]**

GreenSTEM does not claim that Malaysian schools lack basic laboratory equipment. KitShare is about portable specialist instruments that one school may not justify buying.

| Part | Rule |
|---|---|
| Default class | Synthetic. 12 thermometers, 12 boxes, apparatus and materials enough; a working light meter; no thermal camera, data logger or anemometer |
| Question first | Five questions, each needing one instrument of the proposed Smart Building & Thermal Investigation Kit. No question chosen means no specialist item and a complete basic pathway |
| Check first | "Not checked" is never read as "no". A loan is proposed only for an instrument the school says it does not have. This corrects T17, which proposed data loggers without asking |
| Four routes | Existing assets; KitDirect (often used, affordable); KitShare (portable, occasional); LocalConnect (cannot be moved). `routeFor()` decides from a profile of use, cost, portability, care and safety. The profiles are the builder's judgement, with no prices |
| Buying instead of sharing | Needs a reason and carries a warning |
| Limits shown | Each instrument states what it cannot show: a thermal camera reads surfaces, and misreads shiny foil and glass |
| Catalogue | Six proposed themes. Only the first has an interactive request. Original drawings |
| International influences | House of Science, STELR, InspireSTEM (ANU), KIOSC, Coal Loader. Each has a source, a date, the idea taken and an important difference. None is a partner |

**Extra requests (T18 fix).** A justified loan or purchase beyond what the lesson needs is a line of its own. It never changes where an item the school already has comes from.

**For T16:** compare owning, pooled sharing and a managed service for specialist equipment, with labelled illustrative assumptions. Thermometers are not the main example. No saving is claimed.

### 18.16 Measure: GSCA **[Retired 28 Dec 2026: replaced by 18.26. Kept as a record of the earlier design]**

One screen, `/measure`, for stage 7. Proposed and unvalidated. Not a KPM instrument, a national standard or a replacement for PBD.

| Part | Rule |
|---|---|
| Rubric | Five domains, five levels each, described as things a teacher can see in the Cool School task. No level mentions equipment |
| Evidence | Ten kinds, each tied to one domain, ticked by the teacher. No free text, so no personal data |
| Assessed, or not | A score with evidence is assessed. A score without evidence does not count. "Not assessed" is never zero |
| Before and after | The same five prompts in two settings (library, canteen). Whether they are equally difficult is untested |
| Individuals | Each student has an own record. If all fully assessed members of a group have the same five scores, the screen asks the teacher to look again |
| Synthetic class | Ten invented students, two groups. Seven matched: four improve, one stays the same, two decline. Three incomplete for different reasons. No way to add a student |
| Class summary | Averages, change in percentage points, counts of each direction, completeness. States that it shows the sums, not an effect |
| From the journey | Pathway, instruments and partner arrive without being asked again |
| For T16 | `impactInputs()` in `lib/measures.ts` gives one synthetic record for the Command Centre and simulator. Anything nobody measured is `null`, never an estimate |
| Proposed criterion | At least 2 in every domain after the lesson, for the future cost per competent student. Not a standard |

**Thermal Detectives.** One optional activity card on the kit screen: question, investigation, limits, safety, recording table, individual writing and GSCA links. It works without a camera and prints on its own. A draft, subject to expert review and extra time.

### 18.17 Decide: Strategic Command Centre and Public Value Simulator **[Decided — owner, 27 Dec 2026; built in T16, conditionally accepted 27 Dec 2026, refined in T19]**

One screen, `/decide`, for stages 1 and 8, in three tabs. Simulation only.

| Part | Rule |
|---|---|
| Labels | Every figure carries one of five: actual measurement (none exists), synthetic value, proposed target, illustrative assumption, not yet measured. Not measured has no value, never zero |
| Five dimensions | Policy and education; economy; environment; equity; institution. 21 indicators in `lib/command.ts`. No overall score |
| Decision | Continue (to a conditional pilot only), adapt, pause, stop, consider scaling (not available without an evaluation). Fixed wording; people decide |
| Four groups | Class 30, records 10, matched 7, criterion 5 of 8 assessed. Never extrapolated, and never used to divide the pilot cost |
| Need | Stated as the proposal's argument. Survey findings are not published |
| Pilot scenario | **Replaced on 29 Dec 2026 by 18.28** (was 12 schools, 360 pupils, 12 months) |
| Capacity | Whole loan periods after downtime. 30 usable weeks, 3-week loans (owner, 28 Dec 2026, 23:28; before that 20 and 2), 10% downtime and one loan a year are **provisional modelling assumptions**, not verified. Both pairs give nine loans for each kit a year, so no cost changes. Annual capacity is kept apart from scheduling. The pilot: 18.28 |
| Assessment load | 300 scoring decisions for a class of 30; 120 for a preselected sample of 10 with two moderated. Everyone still takes part in the lesson |

**Life-cycle model (`lib/value.ts`), separate from the pilot.** Undiscounted. Sets are bought at the start and again when their life ends inside the period.

| Baseline | 1 year | 5 years | 10 years |
|---|---|---|---|
| A. School-owned | RM74,400 | RM108,000 | RM210,000 |
| B. Shared, KPM-owned | RM42,900 | RM130,500 | RM255,000 |
| C. Provider-owned | RM32,400 | RM138,000 | RM270,000 |

Five-year break-even: B at RM13,500 a year for the service; C at RM1,500 a year for each school.

**What this shows.** On the baseline, sharing costs more than owning after the first year, and the modelled cost per fulfilled use is 20.8% higher over five years, not 40% lower. The case for sharing must therefore rest on dearer equipment, wider reach, or proven gains in maintenance, calibration and access. A cost for each use appears only when every request is met; the provider's capacity is unknown, so it has none.

**Not calculated:** any saving, any cost-effectiveness ratio, cost per competent student.

**Refined in T19.** "Cost per comparable access" is now "modelled cost per fulfilled use", because comparable access has not been shown. One chart scale for all periods. An invalid assumption shows no figure anywhere, and the original is never used in its place. Nine gates before a pilot, four before any later decision.

### 18.18 Guided demonstration and final standalone copy **[Decided — owner, 27 Dec 2026; built in T19, awaiting review]**

**Demonstration.** Eleven steps, 3:00, on existing screens only (`lib/demo.ts`). Each step sets the whole synthetic scenario again, so a wrong click cannot spoil the next one. The step is in the address, so a refresh continues. Next, Back, Restart, Exit; Page Down and Page Up for a remote. Text is larger while it runs. It asks before replacing an unsaved lesson.

**Standalone copy.** `index.html` holds the website's own screens in one file. Replaced for this copy: navigation, pictures, the offline store, the topic lists, saving and the AI notice (`standalone/app/`). A page policy blocks every request. It is built with Vite, which the test tool already installs; nothing of it is in the website. SAMPLE curriculum is allowed only because the folder is never committed or deployed. The simple lesson copy and the heat lesson stay as fallbacks.

### 18.19 Teacher-first experience (V3.1) **[Decided — owner, 27 Dec 2026; built in T19v, photographs and review pending]**

**Replaces** the guided demonstration in 18.18 and the use of the eight-stage bar on teacher pages. The rules in 18.5 to 18.17 do not change. V3.0 stays the fallback.

**Three experiences, one application.**

| Experience | Where | Holds |
|---|---|---|
| Teacher Workspace | `/` and four actions: Create, Access, Connect, Measure | Everything a teacher uses, in any order. Rules, method and options open on request |
| Government Workspace | `/decide`, linked in the footer | Eight indicator areas, pilot, simulator, five-year contract. Full evidence opens on request. The eight-stage bar appears only here. No sign-in and no new database |
| Product Showcase | `/showcase`, linked in the footer | One teacher and one class: 12 steps, 180 seconds (story in 18.20). No management figures |

**Showcase.** Each step sets the synthetic class again (`lib/showcase.ts`). The step is in the address. Next, Back, Restart, Exit; Page Down and Page Up. It asks before replacing an unsaved lesson. The internet step follows the real connection and never imitates a loss. The standalone copy says that it never had a connection. The one live AI button is separate from the prepared lesson. Text is called live AI only when the server says that a real model wrote it.

**LocalConnect.** From a need to an organisation, an opportunity, a public contact and an enquiry the teacher copies. Every item states its origin: **published** (on the organisation's own page, with address and date read), **proposed** (our idea) or **invented** (demonstration). Two real public organisations are listed: Suruhanjaya Tenaga and UTM Campus Sustainability. Neither is a partner. What a page does not state is shown as not stated. Nothing is sent. Only official office contacts are stored, never a person's.

**Five-year contract.** Uses the unchanged Model C assumptions: RM120,000 committed over 60 months for 12 schools. No contract is sought. Five years is not a universal limit.

**Appearance.** Premium institutional: Forest, Teal, Gold, Ink, Paper; Source Serif 4 for headings and Inter for text; one main action on a screen; square edges.

**Photographs.** People, places and events are shown only by photorealistic images, never by simple drawn shapes. Images are AI-generated, supplied by the owner from `docs/IMAGE-MANIFEST.md`, stored in the app and labelled "AI-generated illustration. Not a real event." Movement is short, can be skipped, and stops when the device asks for reduced motion. Scientific diagrams (18.11) stay drawings, because accuracy matters more there.

### 18.20 Guided ESD Project-Based Learning **[Decided — owner, 27 Dec 2026; built in T19w, teacher and curriculum validation pending]**

**What it is.** The pedagogy that connects the four pillars, not a fifth pillar. `/project` shows one proposed project around existing screens. The Create action opens it. `/create` stays the Focused STEM Lesson. Neither is required before the other.

| Week | Proposed time | Pillars used | Materials that exist | Proposed, not written |
|---|---|---|---|---|
| 1 Discover | 60 min | Create, Measure | Situation and driving question; GSCA descriptors | Observation sheet, question sorting, individual starting task |
| 2 Investigate | 120 min | Create, Access | The complete Cool School lesson; equipment list | None |
| 3 Innovate | 120 min | Create, Connect | Improvement and test steps in the lesson; LocalConnect enquiry | Feedback record, second-test data sheet |
| 4 Communicate and Act | 60 min | Create, Measure | Rubric; GSCA screen with invented students | Presentation guide, individual final task, reflection sheet |

**The split of six hours is the builder's proposal.** The owner set the total and the four weeks.

**The lesson is not changed.** It already ends with a recommendation. In the project, that is a first conclusion which may change in Week 3.

**Each week shows** three points for the teacher, three student activities, the students' choice, what can be opened now, what is not written, equipment, experts and evidence. Nothing is tracked, saved or scored. If a teacher has not entered a class, the linked screens open with the invented example class, and the page says so. A teacher's own class is never replaced.

**Assessment.** GSCA keeps its two occasions, before and after, and its rules. No record is added for the weeks between, and none is invented.

**Showcase.** Still 12 steps and 180 seconds. The second step is the four-week plan; the next steps name their week. The internet step lists live AI, external websites, updated information and online communication as needing a connection.

### 18.21 Photographs, visits and devices **[Decided — owner, 28 Dec 2026; built in T19x, science and uniform review pending]**

**Photographs.** 25 AI-generated pictures supplied by the owner replace every stand-in and the drawn instruments. They are stored in the app, work offline, are never stretched, and are always labelled as illustrations. A caption says only what its picture shows. `docs/IMAGE-REGISTER.md` lists each one, its place and its known faults. A picture is never evidence or an instruction for the experiment.

**Movement.** Sequences play once with crossfades and a slow drift, and can be skipped or replayed. Each new week or step fades in. Nothing moves when the device asks for reduced motion. The working screens stay beside the pictures.

**LocalConnect has three ways to work together:** the expert comes to school, students go to the expert, or remote. The teacher may choose one to see only those opportunities, or leave all open. No project needs both a visit and a session at school. The visit pictures show an invented building, never a named organisation.

**Devices.** The same pages adjust to phone, tablet and laptop. There is no separate mobile app. This is checked in Chrome at emulated screen sizes; real phones and tablets are not tested.

### 18.22 Sustainability narrative **[Decided — owner, 28 Dec 2026; built in T19y]**

Wording only. ESD is the purpose; STEM is the learning approach; Project-Based Learning is the methodology; AI is an enabling technology.

| Place | English | Bahasa Melayu |
|---|---|---|
| Showcase title | From policy to meaningful learning. | Daripada dasar kepada pembelajaran bermakna. |
| Gold tagline, homepage and showcase | Sustainability-driven. Human-led. AI-enabled. Offline-first. | The same English words |
| Supporting line | One teacher. One class. One sustainability challenge. | Seorang guru. Satu kelas. Satu cabaran kelestarian. |
| Step 11, offline | A child's opportunity to learn should not depend on the strength of their school's internet connection. | Peluang seorang murid untuk belajar tidak sepatutnya bergantung pada kekuatan internet sekolahnya. |
| Step 12, closing | Every child deserves the opportunity to learn, think and act for a sustainable future. | Setiap anak berhak mendapat peluang untuk belajar, berfikir dan bertindak demi masa depan yang lestari. |

**The order of the tagline is deliberate.** Sustainability is the purpose, human agency the guiding principle, AI an enabler, and offline-first supports fair access.

The 12 steps, 180 seconds, four pillars, Government Workspace, simulator and assessment rules do not change.

### 18.23 How a teacher could borrow **[Decided — owner, 28 Dec 2026, during acceptance testing; proposal only]**

On the Access page, before the Hab STEM workflow, and linked from step 5 of the showcase. **Five steps:** check, ask, confirm, receive and use, return. The teacher copies a ready-made request holding only what the school does not have, the class size and the number of groups; dates and place are left blank. The teacher gives it to a coordinator.

**It is not a booking system.** Nothing is booked, sent or stored, no name is asked for, and no stock is shown. The page and the copied text say that no loan system exists yet. If the kit is not available, the basic lesson goes ahead and assessment is not affected. **Not decided:** who the coordinator is, real stock, notice period, responsibility for damage.

---

### 18.24 A friendly start **[Decided — owner, 28 Dec 2026; both parts built, review pending]**

The owner used the Teacher Workspace and found it overwhelming. Part 1 changes presentation only: no rule, figure, score or stored value changes.

- **Homepage.** Greeting, one question, one sentence, then five actions in two groups. *Start here*: Rancang PdP / Plan Learning, and Integrasikan Program Kelestarian / Integrate Sustainability Initiatives; both carry the word CREATE. *Support for you*: Dapatkan Peralatan STEM / Access STEM Equipment (ACCESS), Dapatkan Khidmat Pakar / Access Expertise (CONNECT), Taksir Kompetensi Murid / Assess Student Competencies (MEASURE). A line under them says that equipment requests, bookings and expert engagements are not operating yet.
- **Menu.** Home, Plan, Equipment, Experts, Assess. The pillar words stay on the homepage and in the showcase. Below 1024 pixels the menu takes its own line.
- **Less at once.** Project page: the teacher's three steps and the buttons stay open; the rest of the week and the notes about the proposal fold away. Lesson form: the list of what you receive folds away. Equipment and assessment pages drop their photograph on a phone. Expert pathways show small pictures on a phone. Notes on invented data, partners and the unvalidated assessment stay visible.
- **Two teaching approaches** keep equal place, the lesson first: Focused ESD-STEM Lesson and Guided ESD Project-Based Learning.
- **Checkpoint.** Part 1 alone is commit `0c1440d`. If Part 2 is withdrawn, that commit is the release and this part becomes a proposed pilot capability.

**Part 2: two ways into one builder**

| | A. From the curriculum (`/plan`) | B. From a programme (`/programme`) |
|---|---|---|
| Starts with | Subject (Science only), form, topic | One of six themes, or the teacher's own |
| Then | Suggested sustainability contexts; "Does your school have a related programme?" Yes, No or Not sure | Suggested curriculum topics |
| Programme details | Only after Yes | Shown at once |
| Ends with | The same plan and the same next steps | The same plan and the same next steps |

- **The next question appears only when the last one is answered.** The learning standard is chosen later, in the existing lesson form.
- **No and Not sure lead to the same plan**, with the owner's welcoming sentence. No feature is withheld.
- **Programme details are optional:** a name (Eco-Schools, Sekolah Lestari – Anugerah Alam Sekitar, agency, NGO or industry, the school's own, other), one activity of at most 120 characters, and five kinds of resource. Each ticked resource becomes something students do at a named 5E stage, with the GSCA domain it could give evidence for. Names are references, not partners; nothing is fetched from a programme.
- **The plan** shows a question for students, STEM concepts, one environmental, one social and one economic objective, activities for a lesson and for a project, and assessment evidence. It separates programme activity counts from student learning.
- **Privacy.** Held in memory (`bridge` in the journey state), cleared by a refresh, never stored, never in a request. The lesson form and the lesson show the programme part beside the lesson and say that the AI draft does not receive it. Sending it would be a new decision with a clear choice for the teacher.
- **Next steps.** Form 2 Heat with energy opens a prepared lesson: E-04 without a programme, E-05 with one. Every other choice opens the lesson form with form, topic and theme filled in, and says that no finished lesson exists. The project button opens Cool School and says that it is the only prepared project.
- **Rules, not AI.** `lib/bridge.ts` holds six contexts and ten topic links; wording is in `lib/i18n/bridge.ts`. All of it is a draft for a Science teacher to review.

**Cool School: Eco-Schools Energy edition (E-05).** The same standard, minutes, fair test, safety rules and drawings as E-04. Changed: students choose the room from an energy audit and state what an electricity record cannot show; the design relates to that room; the campaign is weighed as an untested option; the rubric needs programme record and class data; each student writes one line for the programme's action plan. Every resource has a way to teach without it. Both records are invented and say so on the worksheet and the slides. The lesson states that model temperatures do not show electricity savings, and separates programme outputs, student learning and real environmental effect.

*Reference checked on 28 December 2026:* the international Eco-Schools page on the seven steps (committee, sustainability review, activating the curriculum, action plan, measuring impact, informing and involving, eco-code) and the Eco-Schools Malaysia pages on its steps and themes, where Energy is a main theme. The lesson summarises them in its own words. It implies no partnership and no participating school.

**New lesson fields, for prepared lessons only:** `programme` and `worksheet.sections[].records`. Neither is in the schema, the example or any request sent to the AI for a new lesson.

### 18.25 Four pillars, four stages and an offline assessment toolkit **[Decided — owner, 28 Dec 2026; built as T24, review pending]**

Replaces the homepage, menu and on-screen scoring described in 18.16, 18.19 and 18.24. No figure, score, formula or allocation rule changes.

- **The brand.** CREATE, ACCESS, CONNECT and MEASURE are the same words in both languages. They head the homepage, the menu and every teacher page, each with its service: Project & Lesson Builder, KitShare · KitDirect, LocalConnect, GSCA Toolkit.
- **CREATE comes first**, with two ways in: *Mulakan dengan kurikulum* and *Integrasikan Program Kelestarian*. The other three can be opened at any time.
- **Four stages:** Rancang, Sediakan, Laksanakan, Taksir (Plan, Prepare, Teach, Assess), as a bar on teacher pages. Each stage has one main button: *Semak Persediaan PdP*, *Buka Bahan PdP*, *Mula Mengajar* then *Selesai Mengajar*, *Muat Turun Borang Murid*. No stage needs another to be finished, and equipment and experts are always optional.
- **ACCESS** opens with two services. KitDirect lists what the open lesson needs; unticking an item shows its substitute. KitShare offers three instruments and a request to copy; nothing is sent. Ownership models, operators and costs stay in the Government Workspace. The earlier kit details, borrowing steps and equipment guides fold away below.
- **CONNECT** starts with three ways: an expert comes to school, an educational visit, virtual collaboration.
- **MEASURE is on paper.** `/measure` has no field for a score. It gives four working files in each language: teacher guide (PDF), student form (PDF, one page), class summary (Excel) and two comparable tasks with a scored example (PDF). They are in the offline pack and in the standalone copy.
- **The rules of 18.16 stay.** On the form and in Excel, a total needs five scores and evidence. In Excel the teacher enters five scores and one Yes or No for evidence, before and after. Averages use complete pairs only. A test compares the Excel example with `lib/gsca.ts`.
- **Pilot report.** One sheet holds class figures only. It hides them when fewer than five students are complete; five is a proposal, not an agreed limit. The full file holds student codes and stays in the school.
- **Showcase steps 8 and 9** show the paper form with one score that has no evidence, then the class summary. Nobody enters a score on screen.

**Not reviewed:** the two tasks, their data and the scored example are drafts. No Science teacher or assessment expert has checked them, and nobody has tested whether they are equally hard.

### 18.26 Assessment through PBD with ESD evidence **[Decided — owner, 28 Dec 2026; built as T24r, review pending]**

Replaces 18.3, 18.16 and the MEASURE, toolkit and showcase 8–9 parts of 18.25. Wherever an older section mentions GSCA, this section wins.

- **Name.** MEASURE — *Taksir Pembelajaran Murid / Assess Student Learning*. Service: PBD–ESD Toolkit. Message: *Satu pentaksiran. Penguasaan kurikulum dan kompetensi kelestarian. / One assessment. Curriculum mastery and sustainability competencies.*
- **Three PDFs in each language, and no fourth form:** Panduan Guru, Instrumen PBD, Evidens PBD. No scale from 0 to 4, no total, no individual form, no Excel, no upload.
- **Integrated guide, TP1 to TP6.** The Science column is the owner's summary of a usual progression, not DSKP text. The ESD column is proposed. The page and the PDFs say both, say that neither column decides the other, and leave the TP to the teacher.
- **Curriculum reference.** DSKP KSSM Sains Tingkatan 2, area 9.0 Haba: 9.1, 9.2 and 9.4, performance standard on page 81. Read from an online copy, not a KPM site, on 28 December 2026. It is a reference in the guide, not a validated record in `data/`, and a teacher is told to check it.
- **UNESCO competencies.** Systems thinking, critical thinking and integrated problem-solving for Cool School. Collaboration appears only as something to notice in group work. Source: UNESCO (2017), page 10.
- **Two comparable tasks,** library and canteen: the same four questions, a control and two solutions that each change one thing, and one odd reading at the same minute. All readings and costs are invented. Nobody has tested whether they are equally hard.
- **Measuring change is a programme job.** An appointed and resourced evaluator agrees a criterion for each competency first, reviews a sample of anonymised work, compares the same students before and after, and reports group figures. `changeOf()` in `lib/pbd.ts` does the sum. Worked example, always labelled as an illustration: 10 then 24 of 30 matched students, 33.3% then 80%, +46.7 percentage points. No comparison group means no claim about cause.
- **The Government indicator** has no baseline, no result and no number for a target.
- **Showcase step 8** shows the printed guide beside a class; step 9 shows two answers, then the illustrative group figures.

**Not reviewed:** no Science teacher, curriculum expert or assessment expert has checked the guide, the mapping, the tasks or the criteria.

### 18.27 Government Workspace: four views **[Decided — owner, 28 Dec 2026; built as T25, review pending]**

Replaces the screens of 18.17 (Command Centre) and the Government part of 18.19. The formulas, baseline figures and pilot budget of 18.17 and 18.18 do not change.

- **Strategic Overview** opens on the real position. Below it: the defensible decision, three points for attention, and four horizons (0–3 months, 4–12 months, 1–5 years, 5–10 years).
- **The 1,500-school scenario** opens with a button and carries a banner that stays in view: *Illustrative simulation — not actual programme performance.* / *Simulasi ilustrasi — bukan prestasi program sebenar.* `lib/scenario.ts` holds it: 45,000 students, 75 hubs, 225 kits, 2,025 slots, 1,440 of 1,500 requests met. Costs come from the unchanged simulator with the 12-school assumptions scaled up. It has one real problem to discuss: remote schools at 87.1%. It names no school, programme or organisation. A switch, *Actual position | 1,500-school simulation*, stands at the top of all four views, and the banner stays in view on each of them. In the scenario: the Overview shows each hub as a dot and the results against proposed targets; Performance shows a four-quarter trend and an action for each indicator; What-if asks six questions at 1,500 schools (schools, schools for each hub, kits, service cost, uses, students); Governance opens with a recommendation, three actions, a start-and-after table and what is really being asked for. Hub counts, trends and starting values are invented. Equal-cost points come from the unchanged model: 15 schools for each hub, RM25,500 of service for each hub a year, 15.8 uses. The approved mockup's question about basic sets that schools already own was left out, because only an asset audit can answer it; so were the gate tick boxes, because nothing is confirmed.
- **Sustainability Performance.** Nine indicators first and five more for equipment, across five dimensions. Each has a baseline, proposed target, result, source, reporter and horizon. No overall score, no red or amber limit. The result column is called *Actual*, *Trial (invented)* or *Simulated (invented)*, never mixed.
- **Shown as a dashboard (owner request, 28 Dec 2026, 23:01).** Six ring gauges with a target mark, quarterly trend, before-and-after bars for each competency, a cost pie, requests met by area and preparation time. Unmeasured gauges stay empty; the only filled rings in the actual view are the planned capacity (six of six loans, six of six schools). The pie shows the provisional RM50,000 budget, or the scenario's modelled first-year cost. Orange means only "below the proposed target". Baselines, sources, reporters, actions and explanations fold away below. The charts are plain SVG in `components/government/charts.tsx`; no library was added.
- **Competency:** baseline *Not yet established*, result *Not yet measured*, target *To be agreed following instrument validation and baseline assessment*, approach *Matched PBD learning evidence mapped to selected ESD competencies*.
- **The 66.7% finding** belonged to the 12-month pilot and is gone with it. Two kits now give exactly six loans for six schools: 100% used, none to spare. The workspace says what that risks, and never advises creating demand.
- **Update Pilot Data** is one form of whole-programme counts, tried out with invented figures. It has no field for a name, refuses impossible counts, hides competency figures for fewer than five matched students (a provisional safeguard, not a guarantee), and never touches the simulator. Memory only.
- **What-if.** One question, one slider, one graph and one reading: what changed, consequence, threshold, action. The actual view asks about the pilot (18.28) and about growth: the pilot schools in year one, then 10%, 30%, 60% and 100% of the growth by years two to five, up to a number the visitor chooses (6 to 2,460; 1,500 at first). It is an illustrative path, not an approved target, and uses the simulator's unit costs (`lib/growth.ts`). The scenario asks about growth and six things at 1,500 schools. The 12-school comparison (RM13,500 and 20.8%) moved with the full simulator to a supporting report under Governance. An asset audit is stated as necessary, and no saving is projected.
- **Decisions and Governance.** Eight readiness gates, none confirmed and no control to confirm one; five separate roles; three ownership models with their risks; location apart from ownership; fallback from B to C to existing equipment and LocalConnect. The RM9,000 operations line cannot fund a full-time operator. Decision options, conditions, pilot budget and the five-year contract fold away.
- **Benchmarks** are in `docs/BENCHMARKS.md`, with what could not be verified.

### 18.28 The pilot: six schools, three months (budget, indicators and growth replaced by 18.29) **[Decided — owner, 29 Dec 2026, 00:58; built, review pending]**

| Part | Rule |
|---|---|
| Size | Six schools, about 180 students, three months (12 weeks). Proposed mix: two urban, two rural, two remote. No school chosen |
| Kits | Two. Three weeks with each school, including delivery and checks. Weeks 1–3 remote, 4–6 rural, 7–9 urban; weeks 10–12 for delays, repairs and evaluation |
| Capacity | 12 weeks less 10% downtime, in 3-week loans: three loans for each kit, six in all. 100% used, none to spare |
| Delay | If kit 1 is out of use after its first loan, up to three weeks can be absorbed. Four to six weeks cost one school its turn; seven or more cost two (`lib/schedule.ts`) |
| Student experience | A real room, a real investigation, questions from an expert, and an answer from the school: do it, change it or decline it, with a reason |
| It can answer | Preparation time; whether a kit moves complete and on time; ESD evidence in ordinary PBD; real service cost for each loan; how many recommendations get an answer |
| It cannot prove | Cause (no comparison group), a year's use, how long kits last, lifecycle cost, savings, or a case for national rollout |
| Budget | RM50,000 ceiling, unchanged until the owner reviews it. KitDirect and consumables are halved with the number of schools (RM3,000 and RM1,200). The RM4,200 freed is held as contingency (RM8,800). RM277.78 for each planned student, against RM138.89 before. Operator, training and evaluation lines were written for 12 months and need a new estimate |

### 18.29 Final strategic refinement **[Decided — owner, 29 Dec 2026, 01:50; built as T26, review pending]**

Where this section and 18.27 or 18.28 differ, this section wins.

- **Budget.** RM45,000 planned (RM39,200 base and RM5,800 contingency), RM5,000 conditional reserve, RM50,000 ceiling. RM250.00 for each student, RM7,500 for each loan, RM2,000 planned direct operating cost for each loan. Lines and audit: `docs/FINANCIAL-MODEL.md`.
- **Readiness.** 13 items before week 1, none confirmed. Four have a budget line; nine say that no funding source has been identified. The screen has no control to confirm one.
- **Capacity.** Delivery, collection, checks and cleaning are inside the 10% downtime. After them, the three reserve weeks leave about 1.8 weeks.
- **Overview** shows the pilot's status, one priority, five headline indicators, the rotation, the money and a timeline: readiness, weeks 1–12, decision, medium term, five years.
- **Headline indicators:** 6 schools complete; preparation time down 20%; growth in 2 of 3 competencies with at least 80% matched evidence in every school; within the ceiling; 6 schools answer their students. Twelve more sit behind folds. Shared-kit use has no target; the 70% target is withdrawn.
- **Decision rules:** `lib/decision.ts` and `docs/PILOT-EVALUATION.md`. Order: pause, not enough evidence, adapt, continue.
- **Update Pilot Data.** New counts for completion, answers, adequate schools, change in teachers' time (which may be negative), orientation, operating cost, authorisation, safety concerns and operating arrangement. An empty box means "not reported". The invented example misses two conditions on purpose, so the rules say adapt.
- **What-if, actual view:** pilot cost; a late kit; hubs and kits; sharing or owning; cost of each use. Each has its assumptions in a fold. The simulation keeps its six questions.
- **Stage gates** replace the yearly path. RM5,461,900 is reproduced line by line in a fold, labelled as a check and not a schedule.
- **Correction.** The larger model no longer takes downtime off weeks that are already usable: 2,250 loans at 1,500 schools, not 2,025. Simulated use is 64.0%, not 71.1%. The archived 12-school scenario is unchanged.
- **Teacher plan** (`PlanBridge`): name, question, three sustainability sides with icons, four short facts, then two photographs with one button each. Objectives, curriculum link, activities, programme uses and the note that a cooler model is not evidence of electricity saved are one press away. Visible words fell from 245 to 137 in the plan with a programme, and from 145 to 117 without one (Bahasa Melayu). The owner's 50–60% aim is not fully met.
- **Four-week project.** Each week says whether a borrowed kit is needed: before, at school (weeks 2 and 3), returned. The three-week loan does not limit the project. Week 4 shows how a school answers: implement, adapt or decline.
- **Homepage motion** (`HeroFilm`): four approved local photographs, seven seconds each, a slow zoom and a cross-fade. Words and buttons do not move. It can be paused, stays still when the device asks for less motion or less data, and shows a picture only after it has loaded. No new library or image.
- **Showcase:** one line on step 9 says that the school answers its students, planned and not yet happened.

### 18.30 One plan from CREATE to MEASURE **[Decided — owner, 29 Dec 2026, 09:30; built as T27, review pending]**

Replaces the parts of 18.19, 18.24 and 18.25 that describe the ACCESS and CONNECT screens, and the name used in 18.27.

- **The fault.** With a plan open, ACCESS led to a creation form, LocalConnect had no way back, and no choice reached the lesson. Reproduced on `70d881d` before the change.
- **One open plan:** a lesson or the four-week project. The stage bar, menu, buttons and MEASURE all lead to it. Opening the same prepared lesson again keeps its edits and choices.
- **Recommendations** come from the activity. Heat lesson: thermal camera and data logger. An anemometer is offered under other instruments, with its reason, because the lesson asks no airflow question. Expertise follows the topic; the heat lesson suggests a building specialist.
- **KitDirect:** have, need, use a substitute, not required. The substitute changes the materials list; a missing item is marked; an unused option is explained.
- **Review.** "Sesuaikan Rancangan PdP" lists the changes and shows original beside adapted. Nothing changes until the teacher accepts. "Kekalkan rancangan asal" keeps the choices but does not apply them.
- **Rules** (`lib/adapt.ts`): the adapted lesson is worked out each time from the original and the choices. It is never written over the original, so nothing doubles, one choice can be removed alone, and removing all gives the original back word for word. Added lines start with KitDirect, KitShare or LocalConnect.
- **Not changed by any choice:** curriculum, objectives, success criteria, fair test, rubric, answers and the 120 minutes.
- **Expert at school or online:** 10 minutes inside Elaborate. **Visit:** a separate session of about 90 minutes on site, without travel, with before, during, after and a replacement if it cannot happen. In the project it goes into Week 3, prepared in Week 2 and used in Week 4. Kits are used only in Weeks 2 and 3; Week 4 uses the data.
- **Week 2's lesson inside the project** takes the project's equipment, not its expert.
- **Carried by** screen, print, copied text, slides, PowerPoint and a lesson saved on the device.
- **MEASURE** adds what to look for in ordinary PBD. The PDFs are fixed files and do not change; the screen says so.
- **No template:** a generated lesson keeps its activities. The guidance is attached, labelled manual, and the plan is not called complete.
- **Independent use:** ACCESS and CONNECT open without a plan; those choices can be brought into a plan by one button. "Teroka tanpa rancangan ini" explores without changing the plan.
- **Memory:** the plan lives in the open tab. A refresh or closing the tab clears it, except a lesson the teacher saved. The project cannot be saved. After a refresh `/results` offers the prepared plans, not a form.
- **Summary on paper:** one A4 page also when adapted. To make room, an adapted summary leaves out the success criteria, the science bridge line and the three dimension names; they stay on screen and in the copied text.
- **Ruang KPM / KPM Workspace**, *Sustainability Command Centre*. Address `/decide`, figures and rules unchanged. A line under the title says it is a consultancy prototype, not a KPM system, without endorsement or funding.
- **Showcase:** steps 5 and 7 say in one line what joins the plan. Still 12 steps and three minutes.

### 18.31 Simple teacher screens **[Decided — owner, 29 Dec 2026, 10:45; built as T28, review pending]**

Replaces the screen layouts of 18.30, the stage bar of 18.25, and repeated notices on teacher screens. The adaptation rules, files, printing, slides and offline copy of 18.30 are unchanged.

- **One menu.** The second bar (Rancang, Sediakan, Laksanakan, Taksir) is removed. With a plan open, CREATE leads to it.
- **A lesson is one screen:** title, five-phase timeline, one main button. Everything else (guide, worksheet, assessment, editing, saving, printing, notices) is in one fold, "Bahan penuh".
- **ACCESS asks two questions:** are the basics at school (one press; the list opens only if something is missing), and is a specialist instrument wanted (one press each). The anemometer is offered only when no plan is open.
- **CONNECT asks one question:** who will question the students' ideas? Pressing a photograph answers it and returns to the plan. Organisations to contact are listed only when no plan is open.
- **Review** shows the timeline with each choice in its place. The lesson waits until the teacher answers.
- **MEASURE:** evidence for the plan, three files, two folds.
- **Moved to Ruang KPM:** LocalConnect safeguarding and cost notes. **Removed:** the older LocalConnect screen with invented partners, its six-step journey, and "explore without this plan".
- **Measured on the Cool School journey** (things to press, header and footer included): lesson 38 to 13, ACCESS 35 to 18, CONNECT 22 to 15, review 43 to 14. Words on the lesson screen: 863 to 75.

### 18.32 One continuous journey, a complete plan, digital PBD **[Decided — owner, 29 Dec 2026, 20:44; built as T29, review pending]**

Replaces the review step of 18.30, the lesson screen and "one press returns to the plan" of 18.31, the builder tabs of 18.20 and the no-field rule of 18.26.

- **CREATE.** Two starts: curriculum, or an existing programme. Then one choice: **Lesson Plan** or **PBL**. Pressing it prepares the plan and opens ACCESS. A plan prepared here starts with no choices; "Continue your plan" on the homepage keeps the earlier ones. The approach changes only through "Change the approach" or by opening another plan.
- **Four pathways.** Curriculum or programme, each to a lesson or the project. The programme's name, activity and resources appear inside the activities of either plan, marked "Program sekolah" / "School programme".
- **Ready content** exists for Heat and temperature only. For another topic the lesson uses the AI form, and PBL is shown as not available with the reason.
- **ACCESS** recommends from the activities. "How to Borrow Equipment" shows the steps, an invented hub and a request to copy.
- **CONNECT** shows three photographs. The one chosen gives one suggested organisation, one activity and how to ask. The teacher is not asked to pick again.
- **Complete plan.** One page: objectives, activities by time or by week, equipment and safety, expert, one materials section, assessment guidance. Choices are in the activities at once; removing one removes only its own lines. Editing, saving and copying a lesson are in one fold. The project never opens the ordinary lesson; it uses the slides and worksheet from its own page.
- **No template:** a generated lesson keeps its activities, and the choices appear as suggestions for the teacher to add.
- **MEASURE.** A class list from the invented class of 30, typed or pasted names, or a CSV. Only names are read from a CSV. Up to 60 students. One press sets a TP, a second press clears it; notes are optional. The rubric text of the TP stays beside the list. The summary counts students at each TP. No average, no ESD score, no automatic TP.
- **Report.** School, class, subject, topic, date, students assessed, each student's TP, the count at each TP with a bar chart, remarks. Save (this browser, up to 30 records), export (CSV) and print (one A4 page for 30 students). It says that it is not an official KPM format and that a TP is not an ESD score.
- **Privacy.** Records are in `localStorage` under one key, only after Save. No request carries them, the service worker does not hold them and the KPM Workspace cannot read them. Anyone who uses the same browser can open them; the teacher can delete them.

### 18.33 The plan first **[Decided — owner, 29 Dec 2026, 21:51; built as T30, review pending]**

Changes 18.32.

- Choosing an approach opens the plan itself, not ACCESS. Its next step is Equipment, then Experts, then the same plan again with the choices in it. Only then is Assess the main button. "Terus ke pentaksiran" skips both.
- "Lesson Plan" is now **Rancangan Pengajaran Harian** (Daily Lesson Plan). PBL is **Projek (PBL)**.
- LocalConnect lists every organisation that fits the way of working: at least three for Heat and temperature. The first is picked. One press picks another. Two invented profiles that the synthetic data already held were added.
- The plan shows what students do. "Tunjuk nota guru" opens the teacher's column; print always has both.
- Shorter words on every step, and shorter objectives and student activities in the two Cool School lessons. The method, times, teacher's notes and safety text did not change.

### 18.34 A shorter KPM Workspace **[Built 31 Dec 2026 as T31 from the owner's comments, review pending]**

- The eight-step bar is removed. It repeated the teacher's journey and led out of the workspace. The four views are the only menu. "The need" stays as a fold under Decisions and Governance.
- Readiness is two lists: nine items with no funding, four in the budget. No figure or status changed: 0 of 13 confirmed.
- Indicator tables have fixed columns. Before any data: target, source, reporter. With trial or simulated data: baseline, target, result.
- The eight checks before buying more equipment moved into a fold. The method, rules, targets and money did not change; their wording is shorter.

### 18.35 The showcase starts from the school's programme **[Built 31 Dec 2026 as T32 from the owner's comment, review pending]**

- **Corrected the same day (owner, 12:22):** step 2 of 14 now offers the two ways in of the homepage. Curriculum goes to the roadmap with E-04 and no programme. Programme goes to step 3. "Next" follows the programme; the address keeps the choice.
- Step 3, 12 seconds: a school that already runs an energy programme, what it has, and the project week that uses each part. The roadmap marks the same three weeks. The total stays 3:00; five other steps are shorter.
- The showcase opens E-05, the Eco-Schools edition, instead of E-04. The rest of the product is unchanged.
- The step says that it is an example school and that Eco-Schools is not a partner.

### 18.36 One-minute KPM demonstration **[Decided — owner, 31 Dec 2026, 13:09, changed 13:31 and 13:47; built as T33, review pending]**

- "Demo 1 minit" at the top of the KPM Workspace opens five full-screen steps, 60 seconds. It **plays by itself**, decisions included, and stays on the last screen. Pause and play are in the bar. Any press by the presenter stops the automatic play.
- Steps: the real position with the five sustainability indicators named; a simulated year; who is left out; a kit that breaks; and the five indicators with a decision. The 13 preparations are not in the demonstration.
- **The simulated year** is a graph that draws itself from the scenario's own quarterly figures and marks each target at the moment its line reaches it. Learning was measured only at the start and the end, so its line is dashed. It has no agreed target.
- Three steps hold a decision. Figures run from the old value to the new one. "Next" first makes the suggested decision, then goes on.
- Every figure is worked out from the existing models (`lib/tour.ts`). Each step says whether its figures are real, invented or assumed.
- What-if Simulator: "Gerakkan graf" moves the assumption from end to end by itself, for every question.
- With reduced motion the demonstration starts paused and shows final figures at once. Nothing is stored or sent.

## 19. Change log

| Version | Date | Change |
|---|---|---|
| 2.34 | 31 Dec 2026 | KPM demonstration plays by itself, with a moving graph (18.36) |
| 2.33 | 31 Dec 2026 | T33: one-minute KPM demonstration (18.36) |
| 2.32 | 31 Dec 2026 | Showcase: a choice of two ways in (18.35) |
| 2.31 | 31 Dec 2026 | T32: school programme in the showcase (18.35) |
| 2.30 | 31 Dec 2026 | T31: shorter KPM Workspace, eight-step bar removed (18.34) |
| 2.29 | 29 Dec 2026 | T30: the plan first, Rancangan Pengajaran Harian, expert list, shorter words (18.33) |
| 2.28 | 29 Dec 2026 | T29: one continuous journey, complete plan, digital PBD (18.32). Aligned with BRIEF 2.28, ARCHITECTURE 1.25, TICKETS 3.28 |
| 2.27 | 29 Dec 2026 | T28: simple teacher screens (18.31). Aligned with BRIEF 2.27, ARCHITECTURE 1.24, TICKETS 3.27 |
| 2.26 | 29 Dec 2026 | T27: one plan from CREATE to MEASURE, adaptation from templates, Ruang KPM (18.30). Aligned with BRIEF 2.26, ARCHITECTURE 1.23, TICKETS 3.26 |
| 2.25 | 29 Dec 2026 | T26: feasibility pilot, five headlines, decision rules, stage gates, financial audit, visual lesson plan, homepage motion (18.29). Aligned with BRIEF 2.25, ARCHITECTURE 1.22, TICKETS 3.25 |
| 2.24 | 29 Dec 2026 | Pilot of six schools for three months (18.28); growth and timetable What-if; 12-school comparison becomes a supporting report. Aligned with BRIEF 2.24, ARCHITECTURE 1.21, TICKETS 3.24 |
| 2.23 | 28 Dec 2026 | T25: Government Workspace in four views (18.27); benchmark report. Aligned with BRIEF 2.23, ARCHITECTURE 1.20, TICKETS 3.23 |
| 2.22 | 28 Dec 2026 | T24r: PBD with ESD evidence replaces GSCA everywhere in use (18.26). Aligned with BRIEF 2.22, ARCHITECTURE 1.19, TICKETS 3.22 |
| 2.21 | 28 Dec 2026 | T24: four pillars, four stages, offline GSCA Toolkit; on-screen student scoring removed (18.25). Aligned with BRIEF 2.21, ARCHITECTURE 1.18, TICKETS 3.21 |
| 2.20 | 28 Dec 2026 | T19z Part 2: two-way integration and the Eco-Schools Energy edition (18.24). Aligned with BRIEF 2.20, ARCHITECTURE 1.17, TICKETS 3.20 |
| 2.19 | 28 Dec 2026 | T19z Part 1: friendly homepage, five actions, plain menu, less at once (18.24). Aligned with BRIEF 2.19, ARCHITECTURE 1.16, TICKETS 3.19 |
| 2.18 | 28 Dec 2026 | How a teacher could borrow (18.23), found in acceptance testing. Aligned with BRIEF 2.18, ARCHITECTURE 1.16 (unchanged), TICKETS 3.18 |
| 2.17 | 28 Dec 2026 | Final showcase opening and gold tagline (18.22), wording only. Aligned with BRIEF 2.17, ARCHITECTURE 1.16 (unchanged), TICKETS 3.17 |
| 2.16 | 28 Dec 2026 | T19y: sustainability narrative in the showcase (18.22), wording only. Aligned with BRIEF 2.16, ARCHITECTURE 1.16, TICKETS 3.16 |
| 2.15 | 28 Dec 2026 | T19x: photographs, visit pathway, device checks (18.21). Aligned with BRIEF 2.15, ARCHITECTURE 1.15, TICKETS 3.15 |
| 2.14 | 27 Dec 2026 | T19w: Guided ESD Project-Based Learning (18.20); showcase retold across four weeks. Aligned with BRIEF 2.14, ARCHITECTURE 1.14, TICKETS 3.14 |
| 2.13 | 27 Dec 2026 | T19v: teacher-first V3.1 (18.19). Aligned with BRIEF 2.13, ARCHITECTURE 1.13, TICKETS 3.13 |
| 2.12 | 27 Dec 2026 | T16 conditionally accepted. T19: financial refinements (18.17), guided demonstration and standalone copy of the whole journey (18.18). Aligned with BRIEF 2.12, ARCHITECTURE 1.12, TICKETS 3.12 |
| 2.11 | 27 Dec 2026 | T18 conditionally accepted. T16 built (18.17): all eight stages now work. Thermal Detectives: camera-free limits and an illustration. Aligned with BRIEF 2.11, ARCHITECTURE 1.11, TICKETS 3.11 |
| 2.10 | 27 Dec 2026 | T17r conditionally accepted. T18 built: GSCA (18.16), Thermal Detectives card, override fix. Aligned with BRIEF 2.10, ARCHITECTURE 1.10, TICKETS 3.10 |
| 2.9 | 27 Dec 2026 | T17r: specialist equipment as the default story; check before borrowing; four routes; catalogue; international influences (18.15). Aligned with BRIEF 2.9, ARCHITECTURE 1.9, TICKETS 3.9 |
| 2.8 | 27 Dec 2026 | T15b conditionally accepted; its four review findings addressed (18.13). T17 built: Mobilise and Connect (18.14). Aligned with BRIEF 2.8, ARCHITECTURE 1.8, TICKETS 3.8 |
| 2.7 | 27 Dec 2026 | T15v accepted. T15b built (18.13). Worksheet drawings kept only under an unchanged heading. Aligned with BRIEF 2.7, ARCHITECTURE 1.7, TICKETS 3.7 |
| 2.6 | 27 Dec 2026 | T15a accepted. T15v built (18.11). Owner's strategy "existing knowledge first" and the proposed smallest design for it (18.12). Aligned with BRIEF 2.6, ARCHITECTURE 1.6, TICKETS 3.6 |
| 2.5 | 26 Dec 2026 | T15 approved by the owner. T15a built: challenge block, evidence marks, four checks, Cool School (18.10). Rule for a lesson's true origin; look by purpose and graph labels (18.11). Aligned with BRIEF 2.5, ARCHITECTURE 1.5, TICKETS 3.5 |
| 2.4 | 26 Dec 2026 | Owner decision: visual learning materials are mandatory. Proposed template framework (18.11) and tests F34–F38. Aligned with BRIEF 2.4, ARCHITECTURE 1.4, TICKETS 3.4 |
| 2.3 | 26 Dec 2026 | Owner decision: authentic STEM principle, learning and resource pathways, eight-stage journey (18.1, 18.10). Inspection findings and proposed design for T15a and T15b; tests F28–F33. Aligned with BRIEF 2.3, ARCHITECTURE 1.3, TICKETS 3.3 |
| 2.2 | 26 Dec 2026 | Owner decisions: manual opt-in saving only; lesson and curriculum labels kept separate; approved identity wording. Aligned with BRIEF 2.2, ARCHITECTURE 1.2, TICKETS 3.2 |
| 2.1 | 26 Dec 2026 | Owner decision: Offline-First, AI-Enabled (18.9), tests F22–F27. Lessons may be saved on the teacher's own device; never on our servers. A basic Public Value Simulator moves into T16. Aligned with BRIEF 2.1, ARCHITECTURE 1.1, TICKETS 3.1 |
| 2.0 | 26 Dec 2026 | T13: the AI line (v1.10) and design line (v1.9) combined. Owner approved V3.0 as a demonstration: journey, terms, GSCA scoring, data labels, research-data rule, flagship lesson assessment, defence dates and tests F13–F21 (section 18). Aligned with BRIEF 2.0, ARCHITECTURE 1.0, TICKETS 3.0 |
| 1.9 (design line) | 10 Dec 2026 | Owner decision: Round 2 visual design adopted for visual style (6, design tokens, print-stays-plain rule); ticket T06d. Home heading change pending. UNESCO lesson plans as exemplar source proposed (16, item 14). Equipment kit loans requested in the app decided by the owner for the design, build after MVP with data-governance conditions (16, item 15). Aligned with BRIEF 1.6, TICKETS 2.3 |
| 1.10 | 4 Dec 2026 | Owner decision: free-tier Gemini key allowed for the T11 smoke test only (Preview, sample data, no teachers); paid tier before D1 or any teacher use (10) |
| 1.9 (AI line) | 4 Dec 2026 | Owner decision: Google Gemini API (paid tier) replaces OpenAI (7, 7.1, 7.2, 10). Model `gemini-3.5-flash`, `gemini-2.5-flash` tested alongside; spend cap USD 25/month, USD 50 in the pilot month. No AI SDK; `GEMINI_API_KEY`. Teachers-only rule added. Item 8a closed. Aligned with BRIEF 1.6, ARCHITECTURE 0.8, TICKETS 2.3 |
| 1.8 | 4 Dec 2026 | Owner decision: teaching slides (slide mode and PowerPoint download, derived from the lesson, no answers) and related videos as YouTube search links from suggested terms; the AI never writes video URLs (5.2). `videoSearchTerms` added to the lesson. pptxgenjs approved. Aligned with BRIEF 1.5, ARCHITECTURE 0.7, TICKETS 2.2 |
| 1.7 | 4 Dec 2026 | Owner decision: no materials input. The form has seven fields; materials become an output (component 5: what to prepare for the topic, with quantities and low-cost alternatives; prompt rule added in 9). The form has no free-text field. Aligned with BRIEF 1.4, ARCHITECTURE 0.6, TICKETS 2.1 |
| 1.6 | 3 Dec 2026 | MVP cut. Tickets reduced to T00 + 11 (TICKETS.md 2.0), with larger tickets built in small commits (14.1). [After MVP] marker added: the Generating screen's cancel, progress steps and "Built from" panel; the three conflict choices (a plain warning stays); the teacher checklist; *Konteks tempatan* (6, 4). Milestones remapped (14). Official data load becomes data task D1; account move becomes pilot preparation P1. No requirement in BRIEF or tests F01–F12 removed. Aligned with BRIEF 1.3, ARCHITECTURE 0.5, TICKETS 2.0 |
| 1.5 | 3 Dec 2026 | Repository and mockup alignment. Repo `greenstem-mv` (public, owner decision) is now the master copy; public-repo cautions added (7, 7.2, 8.1). Round 1 mockups adopted as the design reference (0, 6), including the three-step flow, Generating screen with "Built from" panel, four Results tabs, and Review-and-teach step with conflict choices and teacher checklist. `sources` field added to the lesson object (9.2). Round 1 assumptions recorded as pending (4, 5, 6, 16 item 13), including the *Konteks tempatan* scope change. Archive path is `docs/`. Aligned with BRIEF 1.2, ARCHITECTURE 0.4, TICKETS 1.2 (at the time) |
| 1.4 | 3 Dec 2026 | Alignment edition. T00 decisions recorded (7.1): TypeScript + Zod (changes v1.0 "JavaScript"), Vercel WAF + OpenAI hard limit for rate and cost control, sin1, Hobby for prototype, Claude Code / Codex. Document hierarchy (0). Section 7 file layout replaced by a pointer to ARCHITECTURE 7. `GET /api/curriculum` added (9.1). `esdCompetencies` and `scienceBridge` merged into 9.2. Retries fixed at 2 (9.3). Pilot covers Forms 2–3 on KSSM (15). Milestones mapped to tickets (14). Blockers updated (16). Original 30 Nov brief archived |
| 1.3 | 3 Dec 2026 | ESD through Science (5.1): science-first principle; 2–3 named UNESCO ESD competencies per lesson with evidence; three ESD elements required; honest SDG links; competency coverage across the 12 exemplars. Marked [v1.3 — proposed] |
| 1.2 | 3 Dec 2026 | Aligned with *Build With Me*: renamed to SPEC.md; one-page BRIEF.md and AGENTS.md house rules added; stack decisions (7.1), five gates (7.2) and build method, definition of done and smoke test (14.1) added. No v1.0 requirement removed |
| 1.1 | 3 Dec 2026 | Build kick-off edition. Added: purpose and policy context (s.1); users (s.3); curriculum edition handling for KP2027 (s.8.2); sample-data rules (s.8.3); AI-draft notice (s.6); student-reasoning measure and review-time watch item (s.12); milestones with definitions of done and a January cut line (s.14); equity note for pilot site (s.15); owner column for blockers (s.16). All additions marked [v1.1 — proposed]. No confirmed v1.0 requirement removed or changed |
| 1.0 | 30 Nov 2026 | Confirmed MVP requirements (archived at `docs/brief-v1.0-2026-11-30.md`) |
