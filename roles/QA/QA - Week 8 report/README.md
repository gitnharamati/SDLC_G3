# SDLC\_G3 - QA role files

Week 8 report (Romit Tejani, QA)

## Documents to submit

| File | Purpose |
|---|---|
| `QA_Week8_Report.pdf` | QA report: Week 8 results by story, handover review, issues, release position, questions |
| `QA_Test_Plan_and_Results_Final_Week8.xlsx` | 72 test cases (TC-300 to TC-354, plus the Week 7 manual cases TC-263 to TC-280) and a sheet with the QA position per requirement. Has an empty Screenshot column |
| `Bug_Log.md` | Open and closed issues |

`QA_Week8_Report.md` is the same report in text form.

## QA code (in `apps/api/test/`)

| File | Purpose |
|---|---|
| `qa-week8.test.js` | New: 31 tests for notification recovery, DR-02, DR-03, the grouped catalogue, artwork, multi-add and the release documents |

Run with `npm test` from the repo root (Node 24). Run output is in `docs/validation/QA_Week_8_API.txt`.

## Not done yet

Browser cases and screenshots, real Resend and Twilio acceptance, PostgreSQL and Node 24 runs, hosted smoke test. See section 6 of the report.
