# GreenSTEM V3.1 preview: test report, limits and checklist

Date: 28 December 2026. Branch: `feature/greenstem-v3.1-visual`, started from the V3.0 release candidate (`4f5de11`). Not merged to `main`; production is unchanged. V3.0 is kept unchanged on `release/v3.0-rc1` and in its own ZIP ([its report](RELEASE-V3.0.md)).

**Status: provisionally accepted by the owner as the preferred defence release candidate (28 Dec 2026). Not ready for schools.** The choice between V3.1 and V3.0 is still made on 2 January. "Pass" means that the software behaves as written in one Linux workspace with Google Chrome. It does not mean that the science, the assessment or the cost assumptions are right.

## 1. Test report

| Area | Result |
|---|---|
| Automated tests | 430 of 430 |
| Sustainability wording (T19y), offline copy | 256 of 256: all 12 showcase steps, both languages, four emulated screen sizes. New opening and closing shown; the fairness message appears in the offline step only; no sideways scroll; every step fits 1366 × 768; nothing sent. The website was also checked once in each language, losing its connection at step 10 |
| Phone and tablet sizes | Five emulated screens (360 and 390 pixel phones, a phone on its side, 768 and 1024 pixel tablets), both languages, by touch: 9 pages, the lesson, a visit enquiry and all 12 showcase steps. All passed after the fixes below |
| Visit pathways and photo sequences | 30 of 30: each way shows only its own opportunities, keyboard, skip, replay, reduced motion, no stretching, nothing sent |
| Four-week project page, both languages, online and offline | 70 of 70: every week, links to the existing screens, a teacher's own class kept, keyboard, nothing sent or stored |
| Showcase on the website, both languages | 30 of 30: online, offline, connection lost at the reveal, immediate refresh, restart, remote keys, language change, nothing sent |
| Standalone copy, all networking removed | 51 of 51: showcase, refresh, browser restart, teacher pages, Government Workspace, first PowerPoint export, folder name with spaces |
| Government Workspace and simulator | 190 of 190 |
| GSCA | 91 of 91 |
| Specialist kit; kits and LocalConnect; readiness | 98, 130 and 78, all passed |
| Website journeys | 24 of 24 in each language |
| Website offline | 41 of 41 in each language |
| Cool School offline | 21 of 21 |
| Lesson-only standalone copies | 34 of 34 each |
| Screen fit | 12 showcase steps fit 1366 × 768 with no scrolling; 11 pages have no sideways scroll at 1366 and 390 pixels |

The browser tests were changed to follow the new navigation. Their checks of rules, figures and privacy are the same. The eleven-step V3.0 demo tests were replaced by the showcase tests. Unit tests rewritten: the demo test, two homepage wording tests and one list of labels.

**All rows were repeated after the wording change (T19y) on 28 December 2026.** No failures.

**Unchanged from V3.0:** financial calculations, GSCA scoring, readiness and allocation rules, curriculum safeguards, service worker, limits and privacy controls.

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

## 2. Known limitations

- **Only Week 2 of the four-week project has complete teaching materials.** Weeks 1, 3 and 4 have guidance. Eight materials are named as not written: observation sheet, question sorting, starting task, feedback record, second-test sheet, presentation guide, final task and reflection sheet.
- **The six hours are not validated.** The split of 60, 120, 120 and 60 minutes is the builder's proposal. Two hours are the existing lesson; four hours are extra teaching time that nobody has checked against a school timetable.
- **Weeks 1 and 4 use GSCA's before and after records, but the matching tasks are not written.** GSCA has no record for the weeks between. The invented records do not show development over a project.
- The week-by-week guidance was written during development and has not been reviewed by a teacher.
- The page has one project. It does not create others, track progress or save anything.

- **Some photographs do not match the science.** Ten need a decision: two should be replaced if possible (`connect-3`: helmet and vest in a classroom, models of different sizes; `measure-3`: a craft knife, several changes at once) and eight need a Science teacher's view. Several show no heat source or an open model. All are listed in [IMAGE-REGISTER.md](IMAGE-REGISTER.md). They are illustrations; the lesson is the only guide.
- **The remote pathway has no photograph of an online session.** A telephone call stands for it.
- **Phones and tablets were emulated in Chrome.** No real phone, iPhone, Safari or Android device was used, and the offline download was not tried on one. The offline ZIP is meant for a laptop.
- Real Gemini has not been tested on this version. No answer time has been recorded.
- LocalConnect lists two real public organisations from their own pages, read on 27 December 2026. Neither has been contacted. Cost, group size and suitability for students are not published there. The other three organisations are invented.
- The lesson is an AI draft on a SAMPLE curriculum record, in Bahasa Melayu.
- The limits of the V3.0 report on cost, GSCA, capacity and QR labels still apply.

## 3. Not tested

The presentation laptop, projector and remote with V3.1; any real phone or tablet; Microsoft Edge and Safari; Microsoft PowerPoint; a printer; a phone camera with the QR label; a screen reader. No teacher, scientist, safety officer or finance officer has reviewed it.

## 4. Owner checklist

None of these has been reported as done:

- [ ] Replacement `connect-3.jpg` and `measure-3.jpg` supplied (replacement agreed 28 Dec)
- [ ] Teacher's decision on the eight other photographs marked in the image register; kept provisionally
- [ ] Uniform and science review of the photographs by a teacher (by 30 December)
- [ ] The website opened on a real phone, with the offline download (owner will test)
- [ ] Teacher review of the four-week plan: hours, order and guidance (by 30 December)
- [ ] Curriculum check of the project against the official DSKP
- [ ] Teacher review of the lesson, shared control, GSCA rubric and activity card (by 30 December)
- [ ] V3.1 on the presentation laptop with projector and remote (1 January)
- [ ] PowerPoint file opened in Microsoft PowerPoint
- [ ] Showcase rehearsed aloud three times within 3:00; five times if the connected way is used
- [ ] One real Gemini lesson on the preview, timed, with a spending limit set
- [ ] Independent review of the V3.1 code
- [ ] Two USB copies, one kept away from the laptop
- [ ] Choice of V3.1 or V3.0, then freeze (2 January 2027)
- [ ] Decision on whether to merge to `main`
