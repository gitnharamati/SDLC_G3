# SDLC\_G3 - QA role files

Week 7 report (Romit Tejani, QA)

## Documents to submit

| File | Purpose |
|---|---|
| `QA_Week7_Report.pdf` | QA report: Week 6 retest, Week 7 results by story, issues, questions |
| `QA_Test_Plan_and_Results_Increment3_Week7.xlsx` | 81 test cases (TC-200 to TC-280): 63 automated, 18 manual for Week 8. Has an empty Screenshot column |
| `Bug_Log.md` | Open and closed issues |

`QA_Week7_Report.md` is the same report in text form.

## QA code (in `apps/api/test/`)

| File | Purpose |
|---|---|
| `qa-week7.test.js` | New: 56 tests for lifecycle, payment simulator, contests, two admins, notifications, checkout corrections, hierarchy |
| `qa-week6.test.js` | Maintained: the eight fixed items are now ordinary tests |

Run with `npm test` from the repo root (Node 24). Run output is in `docs/validation/QA_Week_7_API.txt`.

## Not done yet (Week 8)

Browser cases, screenshots, PostgreSQL and Node 24 runs, and real Resend and Twilio acceptance. See section 6 of the report.
