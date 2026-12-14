# QA Week 7 Report

**Tester:** Romit Tejani (0476882), QA / Tester
**Project:** Team 3 Home Decor E-Commerce Website
**Build tested:** the Week 7 developer package (`feat/week-7-order-workflow`, base main `70cd2c2`) as received on 11 December 2026 in the `SDLC_G3-main` zip. The zip has no `.git` folder, so no commit hash is recorded. Re-run the suite on the exact PR commit before merging (TC-276).
**Report date:** 11 December 2026
**Hours spent:** 6

**Test environment:** Linux review environment, Node v22.23.5, npm 10.9.9, packages installed with `npm ci`, disposable in-memory SQLite databases and loopback servers. No message was sent to any outside provider. The Angular build was also run there and passed. **Not yet run:** the browser suite (the Chromium download is blocked in this environment), the PostgreSQL suite (no disposable database), a run on Node 24 on Windows, and every manual browser case. These are TC-263 to TC-280 and are planned for Week 8 with screenshots.

## 1. Summary

The order lifecycle, the payment simulator and the two-admin contest workflow behave as the Increment 3 specification requires at API level. All 56 new automated tests are in `qa-week7.test.js`: **52 pass, 0 fail, 4 todo** (open findings). They cover US-ADM-15 to US-ADM-20 and US-CUS-24 with the specification's own rules (ST, PS, CP, NT) and acceptance criteria (AC-20-1 to AC-20-13) as the source of expected results, not the code.

The seven checkout findings from Week 6 are fixed: CK-01 to CK-07 are closed (section 3). The eight Week 6 TODO tests that described them now pass and are ordinary tests.

Four new findings are open and none is Critical. The one that needs a decision before UAT is **CK-11 (Medium):** a contest that puts a Paid order back to Received leaves the order with no way forward from the page. CK-09 and CK-10 are wording differences from the specification (Low); OBS-22 is a contest number shown as C-1 on one page and C-0001 on the others. OBS-23 (Low): a wrong order-limit setting stops every checkout and `npm run week7:check` does not report it.

**CK-08 stays open (High for the schedule).** Notification is built and passes every mock-provider test, but no real Resend or Twilio request has been accepted. The developer says the same. A mock cannot close it (TC-274, TC-275).

Results: test cases in the workbook: 81, of which 59 Pass, 4 Open, 18 Not run (Week 8). The whole suite in the review run: 276 tests, 270 pass, 1 fail, 5 todo. The one failure is `TC-REPO-01` in `qa-week5.test.js`, which asks Git what is tracked, so it needs a Git checkout; it passes in a copy with `git init` (22 of 22).

**Recommendation:** accept US-ADM-15 to US-ADM-19 and the API side of US-ADM-20 for UAT entry, on condition that the browser cases (TC-263 to TC-273) pass in Week 8. Treat US-CUS-24 as partial: AC1 and AC3 pass, AC2 is not accepted until real provider acceptance is shown. Before the 13 December freeze: decide CK-11, set the order limit to 50 on the UAT host, create the two admin accounts and the provider settings.

## 2. Scope and method

Following the Week 7 stories, the Increment 3 specification, the BA Week 7 readiness pack and the developer handover (QA handover items 1 to 9).

- Read the stories, the specification, the handover, `contests.js`, `notifications.js`, `orders.js`, `admin.js`, `hierarchy.js`, `checkout.js` and the staff and checkout pages.
- Wrote `apps/api/test/qa-week7.test.js`. Real HTTP requests with two signed-in admins (alice and bob), simultaneous requests for the races, a forced database failure for the rollback, a mocked clock for sessions and Toronto dates, a file database for the restart check, and mock request functions for Resend and Twilio.
- Open items are marked `todo`, so `npm test` stays green and they start passing when the code changes.
- Wrote 81 cases in `QA_Test_Plan_and_Results_Increment3_Week7.xlsx` (TC-200 to TC-280). TC-200 to TC-255 are the 56 new tests in order (`TC-W7-nn` = TC-(199+nn)).
- Maintained my own Week 6 file: eight TODO items became ordinary tests, TC-W6-34 reads status from the staff detail, TC-W6-37 keeps a TODO for CK-08.
- Not covered: real provider acceptance, the browser and PostgreSQL suites, hosted settings, the Week 8 catalogue work (grouped catalogue, multi-add, graphics).

## 3. Retest of the Week 6 findings

| Finding | Result | Evidence |
|---|---|---|
| CK-01 wording of field and contact messages | **Closed** | TC-256 (TC-W6-05, 07) |
| CK-02 mobile starting with 0 or 1 | **Closed** | TC-257 |
| CK-03 delivery line | **Closed** (code level; browser look TC-270) | TC-258 |
| CK-04 order date in UTC | **Closed** | TC-259, TC-248, TC-249: midnight, daylight-saving changes on 14 March and 1 November, new year |
| CK-05 reused-attempt wording | **Closed** | TC-260 |
| CK-06 order limit setting | **Closed in code; 50 still to be set and checked on the UAT host** | TC-261, TC-250, TC-251, TC-279 |
| CK-07 status and payment flag shown to shoppers | **Closed** | TC-262, TC-202 |
| CK-08 notification | **Open** | section 5 |
| OBS-18 browser runner message | **Closed** | exit code 1 with "Build the web app first" |
| OBS-21 saved-order button | **Closed in code** (browser check TC-270) | TC-254 |

## 4. Results by story

| Story | Result | Evidence |
|---|---|---|
| US-ADM-15 View orders, items, customer details, status | AC1 Pass, AC2 Pass: nine staff requests refused with 401 and no customer data | TC-200, TC-201, TC-202 |
| US-ADM-16 Seven statuses | AC1 Pass (exact wording and order), AC2 Pass (E1 to E7 with actors and notes) | TC-203, TC-209 |
| US-ADM-17 Events advance orders | AC1 Pass (E2 by System with SIM- reference), AC2 Pass, AC3 Pass (skipped, repeated and stale events refused; two admins at once: one applied) | TC-203 to TC-208, TC-211 |
| US-ADM-18 Events, not free status edits | AC1 Pass (E1, E2 and any status field refused; no status request exists; the order page has one event button), AC2 Pass (only a contest changes a status) | TC-205, TC-253 |
| US-ADM-19 Simulated payment | AC1 Pass, AC2 Pass (never Paid on not paid or on error; stock stays reduced; four attempts then manual), AC3 Pass (no network call, no gateway, production refuses other modes) | TC-211 to TC-215 |
| US-ADM-20 Contests | AC1 Pass, AC2 Pass (approve and reject refused for the raiser, contest stays Open), AC3 Pass (approve applies the status in one step and names both admins, reason and note; reject keeps the status; stock and payments unchanged; rollback; two reviews at once: one applied). Wording differs in two messages (CK-09, CK-10). CK-11 open | TC-216 to TC-231 |
| US-CUS-24 Order number by email or SMS | **Partial.** AC1 Pass (the order number is in the confirmation, TC-202; browser look TC-269). AC2 **not accepted:** wording, email-first rule, team-inbox redirect and the Twilio test sender pass with mocks, no real acceptance yet (CK-08). AC3 Pass (retries 1, 5, 15 minutes, four attempts, order kept, staff see channel, state, attempts, reference, no secret) | TC-236 to TC-247 |

Also checked: two admin accounts have separate sessions and logout, lockout counts per user name, the cookie is HttpOnly, SameSite=Strict and Secure on the hosted setting, bad account settings disable admin access completely, and a session ends after 30 idle minutes whatever polling does (TC-232 to TC-235). Hierarchy tools: add and rename with audit, duplicates refused only under the same parent, product placement kept (TC-252). `npm run week7:check` exits 1 with a clear message and 0 when complete, and never prints a secret (TC-247).

## 5. Issues

| ID | Severity | Finding | Test |
|---|---|---|---|
| CK-08 | High (schedule) | No real provider acceptance yet | TC-274, TC-275 |
| CK-11 | Medium | Contest back to Received leaves the order stuck: no flag, no button, events off | TC-231 |
| CK-09 | Low | `ORDER_COMPLETE` missing; `CONTEST_OPEN` and `STATUS_CHANGED` wording differ from the specification | TC-210 |
| CK-10 | Low | Reject note wording and a 10-character minimum the specification does not ask for | TC-222 |
| OBS-22 | Low | Contest shown as C-1 on the order page, C-0001 elsewhere | TC-255 |
| OBS-23 | Low | `week7:check` does not check `CHECKOUT_ORDERS_PER_WINDOW`; a wrong value blocks all checkouts (safely) | TC-251 |

Details and carried-over items (OBS-17, OBS-20) are in `Bug_Log.md`.

## 6. What this report does not claim

- Nothing in the browser has been run for Week 7: not the staff pages, the contest panels, the checkout wording, the phone widths, or the 31-minute sign-out. The cases are written (TC-263 to TC-273) and their Screenshot column is empty on purpose.
- The PostgreSQL results (developer: 59) and the browser results (developer: 58 scenarios) are not reproduced by me.
- Hosted settings, the deployed build and the UAT data are not checked (TC-279).

## 7. Questions

1. **Nir:** CK-11: is a contest back to Received allowed? If yes, set "Payment check pending" on approval so the existing button appears.
2. **Nir / Omkumar:** CK-09 and CK-10: change the three messages and the reject-note rule to the specification, or update the specification to the code?
3. **Omkumar:** can `week7:check` also validate `CHECKOUT_ORDERS_PER_WINDOW` (OBS-23)?
4. **Team:** who creates the Resend and Twilio test settings and the two admin accounts on the UAT host before 13 December? If there are no Twilio test credentials, Nir decides the alternative for the SMS check.
5. **Nir:** after QA, the readiness pack should list `ADMIN_ACCOUNTS_JSON`, `RESEND_FROM`, `NOTIFICATION_TEST_EMAIL` and `CHECKOUT_ORDERS_PER_WINDOW` as the handover says.

## 8. Check against the Week 7 plan and the handover QA list

| Handover item | Result |
|---|---|
| 1 Events E3 to E7, actor and note | Pass (TC-203) |
| 2 Contest raised, queue, paused events, no self-review | Pass at API level (TC-216 to TC-220, TC-224); page check TC-265, TC-266 |
| 3 Reject, withdraw, approve by the other admin | Pass at API level (TC-221, TC-223) |
| 4 Simultaneous events and reviews | Pass (TC-208, TC-225) |
| 5 Payment failure, error, retries, production refusal | Pass (TC-212 to TC-214) |
| 6 Email and mobile-only orders, masking, one queued notification, no address | Pass with mocks (TC-236 to TC-241) |
| 7 CK-01 to CK-07, Toronto boundaries, limit, private confirmation, saved-order button | Pass at code level (section 3) |
| 8 Phone and tablet widths, keyboard, earlier features | Not run (TC-271, TC-280) |
| 9 Independent full API, PostgreSQL and browser runs | API Pass in the review run; Node 24, browser and PostgreSQL not run (TC-276 to TC-278) |

## 9. Files in this submission

`QA_Week7_Report.pdf` (this report), `QA_Test_Plan_and_Results_Increment3_Week7.xlsx` (81 cases, with an empty Screenshot column for Week 8), `Bug_Log.md`, the test code `apps/api/test/qa-week7.test.js` and the maintained `qa-week6.test.js`, and the run output in `docs/validation/QA_Week_7_API.txt`, `QA_Week_7_Build.txt` and `QA_Week_7_Browser.txt`.
