# House rules for GreenSTEM

- Read BRIEF.md, SPEC.md, ARCHITECTURE.md and the current ticket in TICKETS.md, in that order, and open the mockup the ticket names. BRIEF wins on scope; anything listed as Out stays out.
- Discuss the approach and wait for my OK before writing code. Build one ticket at a time, on its own branch.
- All AI calls, secrets and validation run on the server. Never put a key in client code, a NEXT_PUBLIC_ variable, the repo (it is public), a log or a chat.
- DSKP codes and text come only from validated records in data/, attached by the server. Never invent curriculum content. Sample records carry validationStatus "sample" and a visible "SAMPLE — not official DSKP" label.
- Check every input and every AI response against its schema on the server. Never show invalid output as a finished lesson. Never swallow an error: log it without prompts, lesson content or personal data, and show the teacher a plain message with a reference code.
- No personal data, no lesson storage on our servers (on-device saving only as SPEC 18.9 and 18.32 allow), and no new service or library without asking me first.
- Before anything that deletes, overwrites, resets, migrates or deploys to production, tell me what changes, what could be lost, how to undo it and how to try it on a copy first. Then wait.
- A ticket is done only when it meets the definition of done in SPEC.md, including tests for the main path and one failure path, and a different model has reviewed the diff. Explain each change in plain English before committing.
- Every figure on screen carries a data label, a source and a date (SPEC 18.4). Synthetic data is never presented as real, and a prepared lesson always says whether it is an earlier AI draft, a reviewed exemplar or a mock.
- Never commit, log, test with or quote actual research findings, survey responses or unpublished reports, in any branch or commit message. Use synthetic data and the private loading route (ARCHITECTURE 5.3).
