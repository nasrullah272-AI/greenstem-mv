# GreenSTEM Lesson Builder

Bilingual (BM/English), AI-assisted lesson planner that helps Malaysian Form 1–3 Science teachers integrate Education for Sustainable Development (ESD) into existing DSKP lessons.

PRESTIJ CPS-SC capstone · Pusat Pendidikan STEM (PPSTEM), KPM.

**Status:** planning and mockups. No application code yet. All curriculum content in the mockups is SAMPLE, not official DSKP.

| File | What it is |
|---|---|
| `BRIEF.md` | One-page brief: purpose, scope, user stories, rules that never break |
| `SPEC.md` | Full specification, tests, targets, build method |
| `ARCHITECTURE.md` | What runs where: pages, routes, data, failure points |
| `AGENTS.md` / `CLAUDE.md` | House rules for the AI coding agent |
| `docs/` | Original MVP brief (v1.0, 30 Nov 2026) and the master-context summary |
| `mockups/` | Round 1 screen mockups as plain web pages (open `mockups/index.html`); `mockups/canvas-source/` holds the design-canvas originals |

Hosting: Vercel project `greenstem-mvp`, functions pinned to Singapore (`sin1`). Merging to `main` deploys production.
