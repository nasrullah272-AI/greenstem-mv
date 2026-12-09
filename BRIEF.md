# BRIEF: GreenSTEM Lesson Builder (one page, no more)

Version 1.6, 10 December 2026. This file wins on scope. Detail lives in SPEC.md (v1.9), the build design in ARCHITECTURE.md, the build order in TICKETS.md, the screens in `mockups/`, and the house rules for the AI in AGENTS.md. The original long brief of 30 November is archived in `docs/` and superseded.

## Purpose
For: a lower-secondary Science teacher (Forms 1–3) in a Malaysian national school who must cover the DSKP, record classroom assessment (PBD) evidence, and is now expected to bring sustainability into lessons, with no extra preparation time. *(Replace with a real pilot teacher after the first conversations.)*
Problem today: a lesson that is curriculum-aligned, assessable *and* about real sustainability decisions takes time and expertise most teachers don't have, so sustainability ends up as one-off activities.
Success looks like: a teacher produces a classroom-ready, DSKP-aligned lesson with a sustainability decision task, checked and printed, in at most half their usual planning time.
Principle: **ESD through Science.** Each lesson teaches its DSKP Science concept first; sustainability enters through how students use that concept, never as an add-on activity.

## Scope
In (version 1):
- A 7-field form: form, topic, DSKP learning standard, duration, theme, proficiency, language
- Materials are an output, not an input: each lesson lists what the teacher must prepare for the topic, favouring safe, low-cost items with alternatives (owner decision, 4 Dec 2026)
- AI generation of a 14-part lesson, grounded in validated DSKP data, naming 2–3 UNESCO ESD competencies and the activities that build them
- Edit any part; regenerate one section without losing edits
- Print, Save as PDF and copy: one-page summary, student worksheet (no answers), rubric, answer guide
- Bahasa Melayu and English
- Teaching slides built from the lesson: a slide mode for projecting, and a PowerPoint download teachers can edit (owner decision, 4 Dec 2026)
- Related videos as YouTube **search** links built from suggested search terms; the AI never writes video links, and the teacher previews every video (owner decision, 4 Dec 2026)

Pending owner approval: an optional ninth field, *Konteks tempatan* (local context), shown in the Round 1 mockups. Not in the MVP; built later only if approved.
Proposed 10 Dec 2026, not in the MVP: UNESCO ESD lesson plans adapted as exemplars (licence check first; SPEC 16, item 14).
Decided by the owner 10 Dec 2026, after the MVP: teachers request a loan of the secretariat's equipment kit directly in the app (SPEC 16, item 15). This is the one place the app will collect personal data (name, school code, official email), only with consent, only for the loan, kept by KPM/PPSTEM; lessons are still never stored. It needs data-governance sign-off before it is built.
The MVP is exactly what "Done means" below describes, built in 11 tickets (TICKETS.md). Extras shown in the mockups (progress steps, "Built from" panel, conflict choices, teacher checklist) come after the MVP.

Out (not in version 1), with the reason:
- Logins and accounts, because no personal data is needed to test the idea; revisit if pilot teachers ask to save lessons
- Saved lessons or a lesson database, because storing nothing keeps privacy risk at zero; revisit after the pilot
- A national platform or rollout, because the pilot must prove value first; revisit at the Continue/Adapt/Scale decision
- A resource library or separate project generator, because existing initiatives (Mission 4.7, Eco-Schools) already cover this; revisit with partners
- Dashboards, badges and STEM Play Pass, because they don't test the hypothesis; revisit never, unless evidence asks for it
- KP2027 Form 1 content, because official documents aren't validated yet; the data model is ready, and content is added when BPK confirms. The 2027 pilot therefore covers Forms 2–3
- Model training or a vector database, because grounded prompts are enough for 12 exemplars; revisit at national scale

## Functionality (user stories)
- As a teacher, I can pick form, topic and learning standard from official lists, so my lesson is curriculum-aligned.
- As a teacher, I can set duration, theme, proficiency and language, so the lesson fits my class.
- As a teacher, I see exactly which materials to prepare for the topic, so I can get ready without guessing.
- As a teacher, I can generate a complete 5E lesson with a sustainability decision task, so I don't start from a blank page.
- As a teacher, I can edit any part and regenerate one section without losing my edits, so the lesson stays mine.
- As a teacher, I can print a summary, a worksheet without answers, a rubric and an answer guide, so I can teach and assess tomorrow.
- As a teacher, I always see that the lesson is an AI draft to check, so I stay accountable for accuracy and safety.
- As an expert reviewer, I can score generated lessons against the quality rubric (outside the app), so only classroom-ready lessons reach the pilot.
- As the product owner, I can cap AI spending, so a bug cannot run up a bill.

## Data, money and people
We store: nothing permanently. Curriculum and reference data are read-only files in the repo; the current lesson lives only in the teacher's browser session.
Money: no payments. Costs are AI calls (OpenAI) and hosting. A hard spending limit is set before the first call.
Personal data: none requested (no names, no school identifiers). Lesson inputs go to the AI provider, whose retention is documented. Pilot evaluation data is collected outside the app, with consent (PDPA 2010).
The code repository is public: no secrets, personal data or unpublished KPM material are ever committed.

## How AI is used
AI proposes, code checks, human decides: the AI drafts the lesson → code checks structure, 5E timings, ESD elements and DSKP references → the teacher reviews (with a short checklist) and edits before use.

## Rules that must never break
- Official DSKP codes and text come only from validated records, attached by the server. The AI never writes them.
- A student worksheet never contains answers.
- Invalid or incomplete AI output is never shown as a finished lesson.
- The AI key and every AI call stay on the server. Text a teacher types is data, never instructions.
- No personal data is collected, and no lesson outlives the session.
- AI spending is capped at the provider, and requests are rate-limited by the platform (Vercel firewall), never in server memory.

## Done means
- On a phone and a laptop, in under five minutes: choose Form 2, a validated topic and standard, 60 minutes, water, mixed ability, Bahasa Melayu. Generate. See all 14 parts with the correct DSKP code and 2–3 named ESD competencies. Edit one line. Regenerate the decision task and see the edit is still there. Print the worksheet and confirm no answers appear.
