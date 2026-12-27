# GreenSTEM V3.0 release candidate: test report, limits and checklist

Date: 27 December 2026. Branch: `feature/greenstem-v3`. Not merged to `main`; production is unchanged. The exact version is written in `BACA DAHULU - READ FIRST.txt` and on the standalone copy's first page.

**Status: ready for owner review. Not ready for schools.** The software was tested in one Linux workspace with Google Chrome. "Pass" means that it behaves as written. It does not mean that the science, the assessment or the cost assumptions are right.

## 1. Final test report

| Area | Result |
|---|---|
| Automated tests | 403 of 403 |
| Standalone journey, all networking removed | 55 of 55: both languages, 11 demo steps, refresh, browser restart, reset, first PowerPoint export, folder name with spaces |
| Website demo | 18 of 18: online, offline, and with the connection lost halfway |
| Command Centre and simulator | 178 of 178, including out-of-range inputs |
| GSCA | 91 of 91, including missing evidence |
| Specialist kit, kits and LocalConnect, readiness | 98, 122 and 78, all passed |
| Website journeys | 24 of 24 in each language |
| Website offline | 41 of 41 in each language |
| Cool School offline | 21 of 21 |
| Lesson-only standalone copies | 34 of 34 each |
| Financial values | All of the owner's expected values match; an independent ledger agrees for 5,000 random cases |
| PowerPoint made offline | Opens in LibreOffice: 25 slides. **Microsoft PowerPoint not tested** |
| Production build | Contains no lesson, no topic and no SAMPLE curriculum record |
| Publication safety | Full outgoing history scanned: no key, no personal data, no unpublished research figure |

**Found and fixed in T19**

- Refreshing during the demo without a connection failed, because the lesson was looked for before the offline content had loaded.
- Chart bars used a different scale for each period, which could mislead. All periods now share one scale.
- The Command Centre used the original assumptions when a simulator number was not valid. It now shows no figure and says why.
- The header was 6 pixels too wide on phones.

## 2. Known limitations

- **AI generation needs the website and the internet.** The standalone copy says so and never offers it. Real Gemini has not been tested on this version.
- The lesson is an AI draft on a SAMPLE curriculum record.
- Edits in the standalone copy are lost on refresh. Nothing is saved there.
- Detailed equipment counts, the rubric and LocalConnect examples exist only for the Cool School heat challenge.
- GSCA uses ten invented students. Full before and after task sheets are not written.
- QR labels work only from the website, and were not tried with a phone camera.
- The demo button is hidden on phones, and a production site without approved lessons cannot open the demo.
- The cost model leaves out staff time, storage, insurance, financing, residual value, major repairs, training and evaluation.
- The 20 weeks, two-week loans, 10% downtime and one loan a year are provisional. Annual capacity is not proof of a workable timetable.

## 3. Outstanding validation

**Before a pilot:** official curriculum verification; teacher review of the lesson; scientific and safety review; physical trial, including the shared control; review of the GSCA rubric and task comparability; assessment workload check; coordinator role and capacity; funding and procurement approval; equipment availability and curriculum scheduling. The pilot area and the three-cluster arrangement also need a feasibility study.

**Before any later decision:** full validation of GSCA; actual cost-effectiveness; an evaluation that can show cause; scalability.

## 4. Release checklist

Done in the workspace:

- [x] All regression tests passed
- [x] Standalone copy opens with no internet, login, installation, server or outside file
- [x] Guided demo of 3:00 covers all eight stages
- [x] Publication-safety scan passed before pushing
- [x] `main` and production unchanged

For the owner. None of these has been reported as done:

- [ ] Standalone copy opened on the presentation laptop, Wi-Fi off, on the projector (by 28 December)
- [ ] PowerPoint file opened in Microsoft PowerPoint on that laptop
- [ ] Presentation remote tried with the demo
- [ ] Demo rehearsed aloud three times, within 3:00
- [ ] Teacher review of the lesson, shared control, GSCA rubric and activity card (by 30 December)
- [ ] Physical two-box trial
- [ ] One real Gemini lesson on the preview, with a spending limit set
- [ ] Independent review of the T19 code
- [ ] Two USB copies, one kept away from the laptop
- [ ] Final acceptance, then freeze on 2 January 2027. After that, only faults that block the demo are fixed
- [ ] Decision on whether to merge to `main`
