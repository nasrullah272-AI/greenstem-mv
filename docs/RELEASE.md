# GreenSTEM V3.1 preview: test report, limits and checklist

Date: 29 December 2026. Branch: `feature/greenstem-v3.1-visual`, started from the V3.0 release candidate (`4f5de11`). Not merged to `main`; production is unchanged. V3.0 is kept unchanged on `release/v3.0-rc1` and in its own ZIP ([its report](RELEASE-V3.0.md)).

**Status: provisionally accepted by the owner as the preferred defence release candidate (28 Dec 2026). Not ready for schools.** The choice between V3.1 and V3.0 is still made on 2 January. "Pass" means that the software behaves as written in one Linux workspace with Google Chrome. It does not mean that the science, the assessment or the cost assumptions are right.

## 1. Test report

Owner's laptop, phone and projector steps: [DEVICE-TESTS.md](DEVICE-TESTS.md). None has been done.

| Area | Result |
|---|---|
| **One continuous journey (T29, T30):** the owner's Journeys A to E | 916 of 916 on the website: Bahasa Melayu and English, laptop and 390-pixel phone, online and with the connection removed. 300 of 300 in the offline copy with all networking removed. Edits, saving, printing and changing the approach: 40 of 40 and 30 of 30 |
| Automated tests | 499 of 499. Tests of the retired GSCA rules, form and Excel file were removed with them; new ones cover the PBD–ESD guide, matched evidence, performance, scenario, What-if and governance |
| **Checkpoint 1 (T24):** pillars, stages and toolkit | 106 of 106 on the website, both languages, online and then with the connection removed: the whole journey by main buttons only, each pillar opened alone, one main button on every stage, substitutes, loan request, 360 pixel width, nothing sent or stored |
| PBD–ESD Toolkit (T24r) | Six PDFs, three in each language, download online, offline and from the offline copy. No field, score or total on any screen. 33.3%, 80% and +46.7 follow from 10 and 24 of 30. Not printed on paper |
| Two ways of planning and both Cool School lessons (T19z) | 178 of 178 on the website, in both languages, online and then with the connection removed: all six themes, a teacher's own theme, Yes, No and Not sure, every programme box empty or filled, the form filled in, 360 and 768 pixel widths, nothing sent or stored. 28 of 28 in the offline copy, unzipped and with all networking removed, at laptop and phone size |
| New lesson, printed and as slides | Every part prints to the same number of pages as the original, except the teaching guide (14 pages, original 12). PowerPoint made with 27 slides; both invented records carry their label |
| Sustainability wording (T19y), offline copy | 256 of 256: all 12 showcase steps, both languages, four emulated screen sizes. New opening and closing shown; the fairness message appears in the offline step only; no sideways scroll; every step fits 1366 × 768; nothing sent. The website was also checked once in each language, losing its connection at step 10 |
| Phone and tablet sizes | Five emulated screens (360 and 390 pixel phones, a phone on its side, 768 and 1024 pixel tablets), both languages, by touch: 11 pages, the lesson, a visit enquiry and all 12 showcase steps. All passed after the fixes below |
| Visit pathways and photo sequences | 30 of 30: each way shows only its own opportunities, keyboard, skip, replay, reduced motion, no stretching, nothing sent |
| Four-week project page, both languages, online and offline | 70 of 70: every week, links to the existing screens, a teacher's own class kept, keyboard, nothing sent or stored |
| Showcase on the website, both languages | 30 of 30: online, offline, connection lost at the reveal, immediate refresh, restart, remote keys, language change, nothing sent |
| Standalone copy, all networking removed | 51 of 51: showcase, refresh, browser restart, teacher pages, KPM Workspace, first PowerPoint export, folder name with spaces |
| KPM Workspace (T25) | All passed, both languages, online and with the connection removed: real position first, simulation label, five headlines, decision rules, trial data with gaps, pilot cost, timetable, capacity, five-year audit and six scale questions by keyboard, unchanged costs, eight gates, 360 to 1280 pixels |
| Homepage motion (T26) | Passed: order, pause, no layout shift, still when less motion is asked for, first photograph stays when others cannot load |
| MEASURE page and downloads | All passed, both languages, online and offline |
| Specialist kit; kits and LocalConnect; readiness | 98, 130 and 78, all passed |
| Website journeys | 24 of 24 in each language |
| Website offline | 41 of 41 in each language |
| Cool School offline | 21 of 21 |
| Lesson-only standalone copies | 34 of 34 each |
| Screen fit | 12 showcase steps fit 1366 × 768 with no scrolling; 11 pages have no sideways scroll at 1366 and 390 pixels |

The browser tests were changed to follow the new navigation. Their checks of rules, figures and privacy are the same. The eleven-step V3.0 demo tests were replaced by the showcase tests. Unit tests rewritten: the demo test, two homepage wording tests and one list of labels.

**All browser rows were repeated on the final version of T19z on 28 December 2026.** No failures. The sustainability wording row, the photo sequences and the lesson-only copies were last run in full before T19z; those parts did not change.

**Unchanged from V3.0:** financial calculations, readiness and allocation rules, curriculum safeguards, service worker, limits and privacy controls.

**Photographs (T19x):** 25 pictures, 7.4 MB, as supplied. The single offline file grew from 1.9 to 11 MB and opened in 0.5 seconds here, and in 1.9 seconds with the processor slowed four times. The website's offline download is 9.7 MB.

**Guided project (T19w):** a new page and new wording only. The 120-minute lesson and its materials are unchanged.

**Found and fixed**

- **Reported by the owner in acceptance testing, 28 December:** the simulated request in the showcase looked as if it did not move. Each stage now gets a number, then a tick, one after another, also when the device has animation switched off. On a phone the stages stay in view. A second press plays it again and no longer jumps to the next step. It then led nowhere, so step 5 now links to a proposed way to borrow on the Access page (SPEC 18.23): five steps and a request to copy, checked in both languages at laptop and phone size. All tests were repeated afterwards.
- On a phone, three showcase steps were wider than the screen, and on one of them the Next button did not respond. The earlier 390 pixel check missed this, because it did not imitate a real phone browser.
- On a 1024 pixel tablet, the assessment chart was cut off.
- Two photo steps were too tall for a 1366 × 768 screen.
- Some small buttons in the lesson were hard to press with a finger.
- Offline, the step in the address was up to a second or more behind the screen, so a quick refresh went back one step.
- An answer from the test AI could have been labelled as live AI. The server now says where the text came from, and anything else is called sample text.

- **Reported by the owner, 28 December:** the Teacher Workspace was overwhelming. The homepage, menu and long pages were simplified (SPEC 18.24). On a 390 pixel phone the homepage is 41% shorter than before (2,215 pixels, was 3,774).
- During T19z: the new homepage was too wide at 768 pixels, the level buttons were too wide at 360 pixels, and the answer column on the new worksheet was too narrow. All corrected before release.

**Checkpoints.** V3.0: `4f5de11`. V3.1 before this change: `d9d3c01`. Part 1 only (homepage, menu, labels): `0c1440d`. All three stay in the history.

**Checkpoint 1 (T24), 28 December 2026.** The website suites were run again after this change, and all passed. Browser tests for the old on-screen scoring were replaced, because that screen is gone; the scoring rules and their unit tests are unchanged. Found and fixed: the form preview made the assessment page too wide on a phone, and showcase step 8 was too tall for 1366 × 768.

## 2. Known limitations

- **The assessment tasks are drafts.** No Science teacher or assessment expert has checked the two tasks, their invented data or the scored example. Whether the tasks are equally hard is untested.
- **The Excel file has not been opened in Microsoft Excel**, and no form has been printed on paper.
- **The pilot reporting arrangement is a proposal.** Nobody has agreed who receives the class figures. Hiding classes with fewer than five complete students is also a proposal.

- **Working now:** both ways of planning, optional programme details, the plan, the two Cool School lessons, and all of it offline. **Proposed for a pilot, not built:** verified DSKP links, finished lessons for the other five themes, sending programme details to the AI with a teacher's consent, real equipment requests and expert bookings.
- **The planner is fixed rules, not AI.** It has six themes, ten topic links and Science only. Its suggestions, objectives and activities were drafted during development and no teacher has reviewed them.
- **No curriculum link is verified.** All topic records are samples.
- **The programme details do not change an AI draft.** They are shown beside it. Only the prepared Eco-Schools Energy lesson is written around them.
- **The Eco-Schools Energy lesson is an AI draft and has never been taught.** The opening now includes reading two records in ten minutes, which may be too short. The invented audit has one reading for each room. Eco-Schools has not reviewed it.
- The Eco-Schools reference comes from its public pages, read on 28 December 2026. The formal programme handbook was not checked.
- **Adaptation is by fixed templates, not AI.** Templates exist for the two prepared lessons and the four-week project only. Any other lesson gets manual guidance and its activities stay as they were. No teacher, scientist or safety officer has reviewed the templates.
- **The plan is lost on refresh**, unless the lesson was saved on the device. The project cannot be saved.
- **The lesson templates are in Bahasa Melayu**, like the two lessons. The project has both languages.
- **The PBD–ESD PDFs do not change with the choices.**
- **PBD records are in one browser.** They are not encrypted, backed up or shared. Clearing the browser deletes them. Export or print to keep them.
- **A project exists for Heat and temperature only.**
- Suggested organisations exist for cooling, energy and water only. None has been contacted.
- An adapted one-page summary leaves out the success criteria, the science bridge and the dimension names, so that equipment and safety fit on the page.

- **Only Week 2 of the four-week project has complete teaching materials.** Weeks 1, 3 and 4 have guidance. Eight materials are named as not written: observation sheet, question sorting, starting task, feedback record, second-test sheet, presentation guide, final task and reflection sheet.
- **The six hours are not validated.** The split of 60, 120, 120 and 60 minutes is the builder's proposal. Two hours are the existing lesson; four hours are extra teaching time that nobody has checked against a school timetable.
- **The library and canteen tasks for Weeks 1 and 4 are drafts.** Nobody has checked that they are equally hard, and no teacher or curriculum expert has reviewed the integrated guide or its DSKP reference.
- The week-by-week guidance was written during development and has not been reviewed by a teacher.
- The page has one project. It does not create others, track progress or save anything.

- **Some photographs do not match the science.** Ten need a decision: two should be replaced if possible (`connect-3`: helmet and vest in a classroom, models of different sizes; `measure-3`: a craft knife, several changes at once) and eight need a Science teacher's view. Several show no heat source or an open model. All are listed in [IMAGE-REGISTER.md](IMAGE-REGISTER.md). They are illustrations; the lesson is the only guide.
- **The remote pathway has no photograph of an online session.** A telephone call stands for it.
- **Phones and tablets were emulated in Chrome.** No real phone, iPhone, Safari or Android device was used, and the offline download was not tried on one. The offline ZIP is meant for a laptop.
- Real Gemini has not been tested on this version. No answer time has been recorded.
- LocalConnect lists two real public organisations from their own pages, read on 27 December 2026. Neither has been contacted. Cost, group size and suitability for students are not published there. The other three organisations are invented.
- The lesson is an AI draft on a SAMPLE curriculum record, in Bahasa Melayu.
- **Preparation is not fully funded.** Nine of 13 readiness items have no funding source, and expert time is not in the budget.
- **The pilot conditions are proposals.** 20%, 2 of 3 and 80% come from the owner, not from research or KPM.
- **Teacher pages are shorter, but not by the full 50–60%.** The plan with a programme shows 44% fewer words, the plan without one 19% fewer, the project page 16% fewer.
- **The 1,500-school scenario and the trial data are invented.** They show how the workspace would be used, not what a programme would achieve.
- **Graph labels are small on a 390-pixel phone.** The same figures are written below the graph.
- **Ownership and repair arrangements could not be verified** for any benchmark ([report](BENCHMARKS.md)).
- The limits of the V3.0 report on cost, capacity and QR labels still apply.

## 3. Not tested

The presentation laptop, projector and remote with V3.1; any real phone or tablet; Microsoft Edge and Safari; Microsoft PowerPoint; a printer; a phone camera with the QR label; a screen reader. No teacher, scientist, safety officer or finance officer has reviewed it.

## 4. Owner checklist

None of these has been reported as done:

- [ ] Replacement `connect-3.jpg` and `measure-3.jpg` supplied (replacement agreed 28 Dec)
- [ ] Teacher's decision on the eight other photographs marked in the image register; kept provisionally
- [ ] Uniform and science review of the photographs by a teacher (by 30 December)
- [ ] The website opened on a real phone, with the offline download (owner will test)
- [ ] Teacher Workspace checked again on a real phone after T19z
- [ ] Science teacher's review of the ten topic links, the objectives and the Eco-Schools Energy lesson, including the ten-minute opening
- [ ] Decision: keep Part 2, or return to the Part 1 checkpoint (by 31 December)
- [ ] Teacher review of the four-week plan: hours, order and guidance (by 30 December)
- [ ] Curriculum check of the project against the official DSKP
- [ ] Teacher review of the lesson, shared control, PBD–ESD guide and activity card (by 30 December)
- [ ] V3.1 on the presentation laptop with projector and remote (1 January)
- [ ] PowerPoint file opened in Microsoft PowerPoint
- [ ] Showcase rehearsed aloud three times within 3:00; five times if the connected way is used
- [ ] One real Gemini lesson on the preview, timed, with a spending limit set
- [ ] Independent review of the V3.1 code
- [ ] Two USB copies, one kept away from the laptop
- [ ] Choice of V3.1 or V3.0, then freeze (2 January 2027)
- [ ] Decision on whether to merge to `main`
