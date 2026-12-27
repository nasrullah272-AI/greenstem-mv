# GreenSTEM V3.1 preview: test report, limits and checklist

Date: 27 December 2026. Branch: `feature/greenstem-v3.1-visual`, started from the V3.0 release candidate (`4f5de11`). Not merged to `main`; production is unchanged. V3.0 is kept unchanged on `release/v3.0-rc1` and in its own ZIP ([its report](RELEASE-V3.0.md)).

**Status: preview, awaiting photographs and review. Not ready for schools.** "Pass" means that the software behaves as written in one Linux workspace with Google Chrome. It does not mean that the science, the assessment or the cost assumptions are right.

## 1. Test report

| Area | Result |
|---|---|
| Automated tests | 420 of 420 |
| Showcase on the website, both languages | 30 of 30: online, offline, connection lost at the reveal, immediate refresh, restart, remote keys, language change, nothing sent |
| Standalone copy, all networking removed | 51 of 51: showcase, refresh, browser restart, teacher pages, Government Workspace, first PowerPoint export, folder name with spaces |
| Government Workspace and simulator | 190 of 190 |
| GSCA | 91 of 91 |
| Specialist kit; kits and LocalConnect; readiness | 98, 131 and 78, all passed |
| Website journeys | 24 of 24 in each language |
| Website offline | 41 of 41 in each language |
| Cool School offline | 21 of 21 |
| Lesson-only standalone copies | 34 of 34 each |
| Screen fit | 12 showcase steps fit 1366 × 768 with no scrolling; 10 pages have no sideways scroll at 1366 and 390 pixels |

The browser tests were changed to follow the new navigation. Their checks of rules, figures and privacy are the same. The eleven-step V3.0 demo tests were replaced by the showcase tests. Unit tests rewritten: the demo test, two homepage wording tests and one list of labels.

**Unchanged from V3.0:** financial calculations, GSCA scoring, readiness and allocation rules, curriculum safeguards, service worker, limits and privacy controls.

**Found and fixed**

- Offline, the step in the address was up to a second or more behind the screen, so a quick refresh went back one step.
- An answer from the test AI could have been labelled as live AI. The server now says where the text came from, and anything else is called sample text.

## 2. Known limitations

- **Most photographs are not made yet.** Four earlier AI-generated photographs stand in for `hero`, `create-4`, `access-1` and `measure-1`. The other places show a plain green card. The short photo sequences start only when their pictures exist, so they have not been seen with real pictures ([IMAGE-MANIFEST.md](IMAGE-MANIFEST.md)).
- Real Gemini has not been tested on this version. No answer time has been recorded.
- LocalConnect lists two real public organisations from their own pages, read on 27 December 2026. Neither has been contacted. Cost, group size and suitability for students are not published there. The other three organisations are invented.
- The lesson is an AI draft on a SAMPLE curriculum record, in Bahasa Melayu.
- The limits of the V3.0 report on cost, GSCA, capacity and QR labels still apply.

## 3. Not tested

The presentation laptop, projector and remote with V3.1; Microsoft Edge and Safari; Microsoft PowerPoint; a printer; a phone camera with the QR label; a screen reader. No teacher, scientist, safety officer or finance officer has reviewed it.

## 4. Owner checklist

None of these has been reported as done:

- [ ] Photographs supplied (by 30 December), with the school uniform confirmed
- [ ] Teacher review of the lesson, shared control, GSCA rubric and activity card (by 30 December)
- [ ] V3.1 on the presentation laptop with projector and remote (1 January)
- [ ] PowerPoint file opened in Microsoft PowerPoint
- [ ] Showcase rehearsed aloud three times within 3:00; five times if the connected way is used
- [ ] One real Gemini lesson on the preview, timed, with a spending limit set
- [ ] Independent review of the V3.1 code
- [ ] Two USB copies, one kept away from the laptop
- [ ] Choice of V3.1 or V3.0, then freeze (2 January 2027)
- [ ] Decision on whether to merge to `main`
