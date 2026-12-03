# GreenSTEM — Master Context Summary (v1.4, 3 Dec 2026)

Full living document: https://claude.ai/artifact/4wBWumP3yHSjtEcLi2BPdb (GreenSTEM Master Context Document). That doc is the authoritative version for strategy and the capstone narrative; this file is the short briefing for new chats. **For the build, the authoritative documents are BRIEF, SPEC, ARCHITECTURE and TICKETS in the `greenstem-mv` repository.** Note: the living document has not yet been updated with the 3 Dec build alignment.

Labels: CONFIRMED = decided/panel-recorded · DECIDED = owner build decision · WORKING = current direction, to validate · OPEN = unresolved · SUGGESTION = Claude's, not yet decided.

## Build status (3 Dec 2026)
- No application code yet. Round 1 screen mockups (9 screens, BM first) are in `mockups/`. Next step: finish T00 (Round 1 assumptions, sceptical brief review, capstone date, reviewer recruitment, developer), then T01.
- Document set, aligned 3 Dec and committed to the public repo `greenstem-mv` (the master copy): `BRIEF.md` v1.3 (wins on scope) → `SPEC.md` v1.6 → `ARCHITECTURE.md` v0.5 → `TICKETS.md` v2.0 (MVP: T00 + 11 tickets; January line T00–T06; extras listed as after MVP) → `AGENTS.md`. Change flows downward.
- Original 30 Nov brief archived at `docs/brief-v1.0-2026-11-30.md` (superseded).
- DECIDED (T00): TypeScript + Zod; Next.js on Vercel project `greenstem-mvp`, `sin1`; rate limiting by a Vercel WAF rule plus the AI provider's spend cap and per-request caps (no database); owner's Hobby account for the prototype, KPM/PPSTEM account before any teacher use; Claude Code builds, ChatGPT Codex reviews; pilot covers Forms 2–3 on KSSM; repository public.
- OPEN (Round 1 mockups): BM as default; optional *Konteks tempatan* field (scope change); rubric on TP levels; three ESD dimensions or add cultural (B2).
- Checks pending: Hobby WAF rule can return 429 without upgrade (T01); Gemini spend cap pauses calls rather than only alerting (before T08's first call).
- DECIDED (4 Dec 2026): Google Gemini API, paid tier only, replaces OpenAI. Model gemini-3.5-flash, with gemini-2.5-flash tested alongside; spend cap USD 25/month (USD 50 in the pilot month), prepaid credit, owner's Google AI Pro monthly Cloud credits applied first. Teachers only: students never use the app (Gemini terms, 18+).

## Current position (Rev. 02 Dec 2026 + build documents of 3 Dec 2026)
- Owner: Muhammad Nasrul bin Abu Bakar, Pusat Pendidikan STEM (PPSTEM), KPM. LEADERISE-PRESTIJ CPS-SC 2026 capstone.
- Title (WORKING): GreenSTEM — From Policy to Practice: ESD through STEM in Malaysian Schools.
- Problem (WORKING): sustainability is a policy priority, but teachers lack practical support to embed all three ESD dimensions into routine Science lessons and assessment.
- Root cause (CONFIRMED by panel): initiatives exist but are fragmented and not translated into routine, curriculum-aligned, assessable practice.
- Strategic role (CONFIRMED pivot): a last-mile integration layer that builds on SDSN/Sunway Mission 4.7, PETRONAS PDG, Eco-Schools, SLAAS — does not duplicate them. "Integrate, do not add."
- Intervention (WORKING): GreenSTEM AI Lesson Builder — Pilih → AI mendraf → Semak & ajar. Science-first, Forms 1–3.
- Principle (WORKING, SPEC 5.1 proposed): ESD through Science — Science concept first; 2–3 named UNESCO ESD competencies per lesson with evidence.
- Student chain (WORKING): DSKP topic → local issue → investigate → weigh trade-offs → defend decision (e.g. "why is one classroom hotter?").
- Alignment: SDG 4.7 primary; SDG 12, 13 as contexts; GCED added after NZ; RPM 2026–2035.

## MVP specification (CONFIRMED requirements; SPEC.md v1.5)
- Bilingual (BM/English) AI-assisted lesson planner, Forms 1–3 Science; functional MVP, not a national platform.
- Hybrid grounded generation: validated local JSON (DSKP, ESD framework, SDG mapping, 12 exemplars) constrains AI; no training, no vector DB.
- 8 inputs: form, topic, DSKP learning standard, duration (default 60 min), theme (water, waste, energy, biodiversity), proficiency, materials, language. No personal data.
- 14 outputs incl. DSKP alignment, objectives, ESD/SDG link, timed 5E sequence, materials/safety, decision-making activity, formative assessment, differentiation, worksheet, rubric, teacher answers, prep-time estimate, cross-curricular STEM, homework. One-page summary + separate detailed resources.
- Edit, section regeneration with conflict choices, teacher checklist, copy, print, Save as PDF; no login; no permanent storage.
- 12 functional acceptance tests (F01–F12).
- Targets: ≥50% prep-time reduction; 100% DSKP reference accuracy; ≥80% teacher acceptance (≥4/5 usefulness and ease); ≤60 s generation; 12/12 tests; expert mean ≥3/4, no critical errors.
- Pilot: two schools in one PPD, 6–10 Science teachers, Forms 2–3, 12 validated exemplars, 2–4 weeks, pre/post.
- Out of scope: national platform, accounts, dashboards, badges/STEM Play Pass, resource library, lesson history, external DB, nationwide rollout.
- Blockers: DSKP source data and reproduction permission, ESD references, 12 exemplars, expert reviewers, developer, KPM hosting account and data-governance sign-off, KPM AI guidance, school approvals and evaluation instruments, capstone date, Round 1 assumptions.

## Evolution
Phase 1 Malaysia (defence → pivot) → Handout (Forms 1–3 STEM, AI builder) → Phase 2A NZ, 12 Oct–8 Nov 2026 (tool → implementation model; IN/ABOUT/FOR; four dimensions incl. cultural; Continue/Adapt/Scale; Access/Learning/Equity/Durability) → MVP brief 30 Nov → Phase 2B Australia, 9 Nov–12 Dec 2026 (teacher adoption; OzHarvest FEAST) → Rev. 02 Dec A4 → build documents and Round 1 mockups, 3 Dec → Phase 3 Malaysia, Jan 2027.

## Top open issues
- A1 KP2027: **resolved for the pilot** — pilot covers Forms 2–3 on KSSM; the `edition` field holds KSSM and KP2027 side by side; Form 1 added after BPK confirms and records are validated (data change only).
- A2 January deliverable: resolved — guaranteed line is T00–T06 (working MVP screens on mock lessons, following the mockups) plus 3 expert-reviewed lessons and the evaluation design; live AI is stretch; mockups are the fallback demonstration.
- Inconsistencies: 12 exemplars vs 3 packages — resolved (3 for January, 12 by pilot). 4 themes vs 3: the 3 January lessons cover energy, water, waste; biodiversity comes with the 12. Pilot size: brief figures adopted (two schools, 6–10 teachers).
- A3 Partners (Mission 4.7, PDG, Eco-Schools) named as possible expert reviewers (SPEC blocker #5) but still absent as formal partners.
- A4 National-scale evidence of the classroom gap (panel: PARTLY).
- A5 PISA 54% label inconsistency — verify.
- B1 partly resolved by hybrid design. B2 three vs four dimensions (mockups use three). B3 scope creep (guarded by BRIEF Out list; *Konteks tempatan* is the first test). B4 partly resolved; KPM AI guidance, hosting account, budget open.
- Governance: repository is public by owner decision; no secrets, personal data, unpublished KPM material or unlicensed DSKP text may be committed. Revisit with the account move (pilot preparation P1).
- Brief challenges: 14 components may erode the 50% time saving via review load (review time measured separately); student learning reported descriptively, no target; 60 s is a teacher-experience target, not a hosting limit (Hobby allows 300 s); hosting moves to PPSTEM/KPM before teacher use (P1).
- C1 Post-capstone ownership. C2 Equity in pilot (one PPD; prefer a low-resource or rural school). C3 thresholds set for teachers/product; student learning still open.

## Missing from the knowledge base
Original proposal, defence slides, Feedback Capture Grid, Australian visit notes, ChatGPT history, DSKP data and exemplars.
