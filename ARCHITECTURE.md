# ARCHITECTURE: GreenSTEM Lesson Builder

Version 0.2 (draft for owner review), 3 December 2026. Reads with BRIEF.md (what and why), SPEC.md (full detail) and AGENTS.md (house rules).

**In one sentence:** the teacher's browser talks only to our server. The server holds the curriculum data, the AI key and every rule, calls the AI provider, checks what comes back, and returns a lesson the teacher edits and prints. Nothing is stored after the session.

---

## 1. System map

```text
                      TRUST BOUNDARY
   theirs             :              ours (server side)
                      :
 +-----------------+  :   +---------------------------------+      +----------------------+
 | Teacher browser |--:-->| Vercel server functions         |----->| AI provider (OpenAI) |
 | (phone/laptop)  |<-:---| Next.js, region sin1, Singapore |<-----| another company      |
 |                 |  :   |                                 |      +----------------------+
 | form, lesson in |  :   |  reads: curriculum JSON files   |
 | memory, print   |  :   |         (inside the deployed    |      +----------------------+
 +-----------------+  :   |          code, read-only)       |----->| Rate-limit store     |
                      :   +---------------------------------+<-----| [OPEN, see 5.2]      |
                      :                  ^                         +----------------------+
                      :                  | push to main, then deploy
                      :          +---------------+
                      :          | GitHub repo   |
                      :          | (private)     |
                      :          +---------------+
```

There are five parts: browser, server, data files, AI provider and rate-limit store, plus GitHub for the code. There is no database of lessons, no file storage and no login service. Every arrow is a place where something can fail, cost money or leak, so section 8 covers each one.

| Arrow | What travels on it | Never travels on it |
|---|---|---|
| Browser → server | Form choices (IDs and options), the materials text, the current lesson when regenerating a section | Curriculum text the server should trust; any key |
| Server → browser | The validated lesson, or a plain error with a reference code | Raw AI output, prompts, stack traces, keys |
| Server → AI provider | The grounding prompt: rules, the selected DSKP records, framework extracts, one exemplar, the teacher's choices | Personal data (none is collected) |
| AI provider → server | Structured JSON draft of the lesson or section | (Treated as untrusted until checked) |
| Server ↔ rate-limit store | Counters per IP address and a global daily budget | Lesson content, prompts |
| GitHub → Vercel | Code and data files on merge to `main` | Secrets (they live in Vercel environment variables) |

---

## 2. What runs where

The rule from *Build With Me* 2.2: **nothing in the browser is a security control.** Every rule that matters runs on the server.

| Job | Browser | Server |
|---|---|---|
| Show forms, filter dropdowns as the teacher types | Yes (convenience) | Supplies the validated lists |
| Check inputs are allowed | Friendly hints only | **Always**, against the curriculum data |
| Choose which DSKP records go into the lesson | Never | **Always**, from IDs |
| Hold the AI key and call the AI | Never | **Always** |
| Check the AI output (schema, 5E stages, timings, language) | Never | **Always** |
| Attach official DSKP codes and text to the lesson | Never | **Always**, overwriting anything the AI wrote |
| Keep the worksheet free of answers | Renders the separate parts | Returns answers in a separate field from the worksheet |
| Count requests and spending | Never | **Always**, in the shared store |
| Hold the current lesson and the teacher's edits | **Yes**, in memory for the session only | Never stores it |
| Print and Save as PDF | Yes, browser print dialog with print styles | Not involved |

---

## 3. Pages (web front end)

| Page | Path | What it does |
|---|---|---|
| Home | `/` | Purpose statement; **Create a Lesson** button; BM/English switch. No unmeasured claims |
| Create | `/create` | The 8-field guided form with dynamic dropdowns, inline validation, Generate button, loading state and duplicate-submit protection |
| Results | `/results` | Tabs: Summary · Teaching guide · Worksheet · Assessment (rubric + answers). Edit in place, regenerate one section, copy, print, Save as PDF. Persistent "AI draft: check before use" notice. Warns before leaving or refreshing |
| Not found / error | (framework default pages) | Friendly message in BM/English, with a reference code for errors |

The current lesson lives in a shared client state provider across Create and Results, held in memory only. A refresh loses it, so the page warns first. This is a deliberate choice: no lesson outlives the session.

---

## 4. Server routes (API)

Both routes are public, because there are no accounts. So each one is written as if anyone on the internet will call it, because they can.

### `GET /api/curriculum?form=&topic=&lang=`
Returns only **validated** topics and learning standards for the active curriculum edition. Read-only; no AI call.

| Code | When |
|---|---|
| 200 | List returned |
| 400 | Unknown form, topic or language |
| 429 | Rate limit hit |

### `POST /api/generate`
Input: `form`, `topicId`, `learningStandardId`, `durationMinutes`, `theme`, `proficiency`, `materials` (short free text), `language`. Returns a complete lesson object.

### `POST /api/regenerate`
Input: the same validated inputs, one allowed `sectionId`, the current lesson as context, and an optional short teacher instruction. Returns **only** the replacement section, plus any warning that it conflicts with other sections (for example, timings). The server re-derives the curriculum from the IDs; it never trusts curriculum text sent back by the browser.

| Code (both POST routes) | When |
|---|---|
| 200 | Valid lesson or section returned |
| 400 | Input failed validation (bad ID, duration out of range, text too long, unknown section) |
| 413 | Request body too large |
| 429 | Rate limit or daily budget reached: "Too many requests. Please try again in a few minutes." |
| 502 | AI provider failed, or returned invalid output after bounded retries. Never shown as a lesson |
| 504 | AI provider timed out |
| 500 | Our bug. Generic message plus reference code; detail goes to logs |

Every response carries a reference code. Logs record the code, route, status, timing and token count. They never record prompts, lesson content or the materials text.

---

## 5. Data

### 5.1 Curriculum and reference data: files, not a database

Read-only JSON in `data/`, deployed with the code. Changing data means a reviewed commit, so every change has an audit trail in Git.

| File | Holds | Key fields |
|---|---|---|
| `dskp-form1.json` … `dskp-form3.json` | Official topics, content and learning standards | `id`, `form`, `topicId`, `topicTitle`, `contentStandardCode/Text`, `learningStandardCode/Text`, `source`, `edition`, `page`, `language`, `validationStatus` |
| `esd-framework.json` | UNESCO ESD extracts used for grounding, and the eight ESD competencies (SPEC.md 5.1) | `id`, `dimension`, `text`, `source`; competencies: `id`, `nameBm`, `nameEn`, `source` |
| `sdg-mapping.json` | SDG targets mapped to themes and topics | `sdg`, `target`, `themes`, `topicIds` |
| `exemplars.json` | The 12 reviewed GreenSTEM lessons | full lesson object + `reviewStatus`, `reviewer`, `date` |
| `config.json` | Active curriculum edition per form; limits | `activeEdition: { "1": "KSSM", "2": "KSSM", "3": "KSSM" }` |

Rules: only `validated` records appear in production; `sample` records show a visible SAMPLE label and are blocked from production builds. Editions sit side by side, so KP2027 Form 1 becomes a data change, not a code change.

### 5.2 Rate-limit and budget store **[OPEN: owner decision, SPEC.md 7.1]**

The book's rule: count in a shared store, never in server memory, because Vercel runs many short-lived copies that share nothing.

Two counters:
- **Per IP address:** limits generations per hour.
- **Global daily budget:** a ceiling on AI calls per day, below the provider's hard spending limit. This catches a runaway loop before the provider's cap does.

**Watch item:** a whole school often reaches the internet through one IP address. A strict per-IP limit could block every teacher at a pilot workshop at once. Size the per-IP limit for a room of about ten teachers, and let the global budget do the real protecting.

---

## 6. How a lesson is generated

AI proposes, code checks, human decides.

1. **Browser** sends the form. Hints only; nothing here is trusted.
2. **Server: rate limit.** Check the IP counter and the global budget → 429 if over.
3. **Server: validate input** with a schema: IDs exist and are validated; values are allowed; materials text is short and treated as data.
4. **Server: retrieve.** Load the selected DSKP records, the relevant ESD and SDG extracts, and one matching exemplar.
5. **Server: build the prompt** from fixed rules, those records and the teacher's choices. Teacher text goes in a clearly marked data field, never as instructions.
6. **AI provider** returns structured JSON.
7. **Server: check.** Schema; all 14 parts present; five 5E stages in order; stage minutes add up to the chosen duration; worksheet contains no answers; 2–3 valid ESD competencies, each pointing to an existing activity; the three ESD elements present (trade-off task, systems or future question, action or reflection step); output is in the right language where practical. If invalid, retry a bounded number of times, then return 502.
8. **Server: attach canonical DSKP** codes and text from the data files, overwriting anything the AI wrote there.
9. **Browser** renders an editable lesson with the "AI draft: check before use" notice. **The teacher** reviews, edits and prints.

Regeneration follows the same path for one section only, then re-runs the timing and dependency checks against the rest of the lesson.

---

## 7. Code layout

Assumes the TypeScript recommendation in SPEC.md 7.1; with JavaScript, the extensions change and the layout stays.

```text
app/
  page.tsx                  Home
  create/page.tsx           Create form
  results/page.tsx          Results tabs
  api/curriculum/route.ts   GET lists
  api/generate/route.ts     POST lesson
  api/regenerate/route.ts   POST one section
components/                 LessonForm, LessonSummary, TeachingGuide, Worksheet, AssessmentRubric, AiDraftNotice
lib/
  curriculum.ts             load + filter validated records; active edition
  schema.ts                 input schema and lesson schema (single source of truth)
  prompts.ts                prompt templates (BM and English)
  checks.ts                 5E, timing, no-answers, language and dependency checks
  ai/provider.ts            the interface: generateLesson(), regenerateSection()
  ai/openai.ts              the only file that knows about OpenAI
  ratelimit.ts              counters in the shared store
  errors.ts                 reference codes, safe messages, logging without content
  i18n/                     BM and English interface text
data/                       JSON files from section 5.1
tests/                      unit, mocked-provider, API contract
```

Swapping AI providers means writing one new file next to `ai/openai.ts`. Nothing else changes.

---

## 8. Environments, secrets and failure points

| Environment | Where | AI key | Curriculum data | Who deploys |
|---|---|---|---|---|
| Development | Developer's computer | Development key with a low spending limit | Sample + validated | Developer |
| Preview | Vercel URL per branch | Separate preview key, low limit | Sample + validated | Automatic on push |
| Production | Vercel, `main` branch | Production key, hard limit; **never** given to the coding agent | Validated only | Owner, by merging to `main` |

Server-only environment variables: `OPENAI_API_KEY`, `AI_MODEL`, rate-limit store credentials, limit settings. Nothing secret uses the `NEXT_PUBLIC_` prefix. Server functions are pinned to `sin1` (Singapore).

| If this fails | The teacher sees | We see |
|---|---|---|
| AI provider down or slow | "The lesson service is busy. Please try again." + reference code | 502/504 in Vercel logs, with timing |
| AI returns bad output | Same message; never a broken lesson | Validation failure logged (no content) |
| Rate limit or budget hit | "Too many requests" with a wait time | 429 counts |
| Spending limit reached at provider | Same as provider down | Provider billing alert |
| Rate-limit store down | **[OPEN]** Fail closed (refuse) or fail open (allow, budget unprotected)? Recommendation: fail closed | Logged |
| Bad curriculum record merged | Wrong code in lessons | Caught by data validation tests before merge |

---

## 9. What I could not place, and decisions needed

1. **Language** (TypeScript or JavaScript) and **rate-limit store**: owner decisions in SPEC.md 7.1. Section 5.2 is blocked until the store is chosen.
2. **Generation time against the hosting plan's function time limit.** A 14-part bilingual lesson may approach the 60-second target. Confirm the chosen Vercel plan's maximum function duration before M4; if it is tight, consider streaming, or generating the summary first and the detailed resources second.
3. **Where language quality is checked.** Code can confirm the output is mostly BM or mostly English, but not that it is good BM. That stays with human reviewers (test F08).
4. **Expert review of AI output** happens outside the app (BRIEF user story 7). No reviewer screen is planned; confirm that is intended.
5. **Failure mode of the rate-limit store**: fail closed is recommended (section 8).
6. **Hosting account ownership** for the pilot: a KPM- or PPSTEM-owned account (SPEC.md 7.1).

---

## Change log

| Version | Date | Change |
|---|---|---|
| 0.2 | 3 Dec 2026 | ESD competency checks added to the generation flow (step 7) and data files (5.1), per SPEC.md 5.1 |
| 0.1 | 3 Dec 2026 | First draft from BRIEF.md and SPEC.md v1.2, following *Build With Me* Steps 2 and 4.3 |
