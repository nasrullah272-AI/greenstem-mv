# GreenSTEM — Master Context Summary (v1.1, 3 Dec 2026)

Full living document: https://claude.ai/artifact/4wBWumP3yHSjtEcLi2BPdb (GreenSTEM Master Context Document). That doc is the authoritative version; this file is the short briefing for new chats.

Labels: CONFIRMED = decided/panel-recorded · WORKING = current direction, to validate · OPEN = unresolved · SUGGESTION = Claude's, not yet decided.

## Current position (Rev. 02 Dec 2026 + MVP brief of 30 Nov 2026)
- Owner: Muhammad Nasrul bin Abu Bakar, Pusat Pendidikan STEM (PPSTEM), KPM. LEADERISE-PRESTIJ CPS-SC 2026 capstone.
- Title (WORKING): GreenSTEM — From Policy to Practice: ESD through STEM in Malaysian Schools.
- Problem (WORKING): sustainability is a policy priority, but teachers lack practical support to embed all three ESD dimensions into routine Science lessons and assessment.
- Root cause (CONFIRMED by panel): initiatives exist but are fragmented and not translated into routine, curriculum-aligned, assessable practice.
- Strategic role (CONFIRMED pivot): a last-mile integration layer that builds on SDSN/Sunway Mission 4.7, PETRONAS PDG, Eco-Schools, SLAAS — does not duplicate them. "Integrate, do not add."
- Intervention (WORKING): GreenSTEM AI Lesson Builder — teacher selects → AI drafts → teacher reviews and teaches. Science-first, Forms 1–3.
- Student chain (WORKING): DSKP topic → local issue → investigate → weigh trade-offs → defend decision (e.g. "why is one classroom hotter?").
- Alignment: SDG 4.7 primary; SDG 12, 13 as contexts; GCED added after NZ; RPM 2026–2035.

## MVP specification (CONFIRMED requirements, brief of 30 Nov 2026; nothing built or tested yet)
- Bilingual (BM/English) AI-assisted lesson planner, Forms 1–3 Science; functional MVP, not a national platform.
- Hybrid grounded generation: validated local JSON (DSKP, ESD framework, SDG mapping, 12 exemplars) constrains AI; no training, no vector DB.
- 8 inputs: form, topic, DSKP learning standard, duration (default 60 min), theme (water, waste, energy, biodiversity), proficiency, materials, language. No personal data.
- 14 outputs incl. DSKP alignment, objectives, ESD/SDG link, timed 5E sequence, materials/safety, decision-making activity, formative assessment, differentiation, worksheet, rubric, teacher answers, prep-time estimate, cross-curricular STEM, homework. One-page summary + separate detailed resources.
- Edit, section regeneration, copy, print, Save as PDF; no login; no permanent storage.
- Stack: Next.js, Tailwind, Vercel, private GitHub; OpenAI via server-side replaceable provider; schema validation; rate/cost limits.
- 12 functional acceptance tests (F01–F12).
- Targets: ≥50% prep-time reduction; 100% DSKP reference accuracy; ≥80% teacher acceptance (≥4/5 usefulness and ease); ≤60 s generation; 12/12 tests; expert mean ≥3/4, no critical errors.
- Pilot: two schools in one PPD, 6–10 Science teachers, 12 validated exemplars, 2–4 weeks, pre/post.
- Out of scope: national platform, accounts, dashboards, badges/STEM Play Pass, resource library, lesson history, external DB, nationwide rollout.
- Blockers: DSKP source data, ESD references, 12 exemplars, expert reviewers not yet provided; model, budget, rate-limit method, Vercel plan, approvals and evaluation instruments outstanding.

## Evolution
Phase 1 Malaysia (defence → pivot) → Handout (Forms 1–3 STEM, AI builder) → Phase 2A NZ, 12 Oct–8 Nov 2026 (tool → implementation model; IN/ABOUT/FOR; four dimensions incl. cultural; Continue/Adapt/Scale; Access/Learning/Equity/Durability) → MVP brief 30 Nov → Phase 2B Australia, 9 Nov–12 Dec 2026 (teacher adoption; OzHarvest FEAST) → Rev. 02 Dec A4 → Phase 3 Malaysia, Jan 2027.

## Top open issues
- A1 KP2027: new curriculum starts Form 1 in 2027, Form 2 in 2028 — MVP brief still specifies KSSM DSKP Forms 1–3 only. SUGGESTION: use the brief's `edition` field to hold KSSM and KP2027 records side by side; pilot Forms 2–3; confirm with BPK.
- A2 January deliverable: largely resolved by brief (working MVP; technical release and pilot as separate gates).
- New inconsistencies: 12 exemplars (brief) vs 3 packages (A4s); 4 themes vs 3; pilot two schools/6–10 teachers vs 1–2 schools/5–10 teachers. SUGGESTION: 3 fully reviewed for January, 12 by pilot; adopt brief's pilot figures.
- A3 Partners (Mission 4.7, PDG, Eco-Schools) absent from both brief and Rev. 02 Dec.
- A4 National-scale evidence of the classroom gap (panel: PARTLY).
- A5 PISA 54% label inconsistency — verify.
- B1 partly resolved by hybrid design. B2 three vs four dimensions. B3 scope creep. B4 partly resolved; KPM AI guidance, hosting account, budget open.
- Brief challenges (SUGGESTION): 14 components may erode 50% time saving via review load; no student-learning target; 60 s tight; hosting/billing should sit with PPSTEM/KPM ICT, not personally.
- C1 Post-capstone ownership. C2 Equity in pilot (one PPD). C3 thresholds now set for teachers/product; student learning still open.

## Missing from the knowledge base
Original proposal, defence slides, Feedback Capture Grid, Australian visit notes, ChatGPT history, DSKP data and exemplars.
