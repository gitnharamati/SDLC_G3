# SDLC\_G3 - BA role files

Week 8 report · Nir Haramati, Business Analyst · updated 14 December 2026

Synchronised with the [developer's Week 8 report](../../DEV/Dev%20-%20Week%208%20report/README.md) and the [QA Week 8 report](../../QA/QA%20-%20Week%208%20report/QA_Week8_Report.md). PR 16 is merged into main: the catalogue page, fixed artwork per category and the minimum multi-add are built, and DR-02 and DR-03 are fixed. DR-01 (order number not sent by email or SMS) is still open and blocks release sign-off until a real provider accepts a message.

## Files

| File | What it holds |
| --- | --- |
| [Week 8 user stories (Markdown)](Week_08_User_Stories.md) · [Word](Week_08_User_Stories.docx) | Week 8 story cards with QA Week 8 results: CUS-07, CUS-08, CUS-16 to CUS-18 pass at code level; CUS-09 partial; ADM-11 deferred; NFR-01 Chromium only |
| [Traceability matrix](Home%20Décor%20Store%20Traceability%20Matrix.html) | All 47 requirements traced to criteria, spec rules and test cases, with statuses as of 14 December |
| UAT Dry Run Results, 11 December (.docx and .xlsx) | The dry run of 11 December (33 of 38 steps passed), with a follow-up of DR-01 to DR-04 as of 14 December |
| Release 2 Backlog and Lessons Learned.docx | Real-payment backlog (PAY-01 to PAY-10), Should-have status after Week 8, carried-over findings (including CK-11, CK-12, CK-13, OBS-24), open questions and lessons learned |

The final SRS and the Release 1 user-story compilation are in [docs/Final](../../../docs/Final).

## Open for the BA

- Decide CK-11 (contest back to Received), CK-10 (contest reason length) and OBS-24 (fallback artwork for new levels).
- Get the product owner's written confirmation of Q22, Q23 and Q24.
- Update UAT scripts A1 (room links) and B8 (reopen the product before restoring the price).
- Record which browsers and phones UAT uses (NFR-01) and update the matrix after the UAT sessions.
