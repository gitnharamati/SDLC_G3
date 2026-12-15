# QA Week 8 Report

**Tester:** Romit Tejani (0476882), QA / Tester
**Project:** Team 3 Home Decor E-Commerce Website
**Build tested:** the Week 8 final development candidate (`feat/final-development-completion`, base main `9799e5b`) as received on 14 December 2026 in the `SDLC_G3-main` zip. The zip has no `.git` folder, so no commit hash is recorded. Re-run the suite on the exact PR commit before merging (TC-352).
**Report date:** 14 December 2026
**Hours spent:** 5

**Test environment:** Linux review environment, Node v22.23.5, npm 10.9.9, `npm ci`, disposable in-memory SQLite databases and loopback servers, `NOTIFICATION_DISABLE_SEND=1`. No message was sent to any outside provider and no hosted data was touched. The Angular build and `npm audit --omit=dev` were run there and passed (0 vulnerabilities). **Not run:** any browser (the Chromium download is blocked here), the PostgreSQL suite, Node 24 on Windows, real Resend and Twilio, the hosted site. These are TC-263 to TC-280 (carried from Week 7) and TC-338 to TC-354. The Screenshot column of the workbook is empty on purpose.

## 1. Summary

Week 8 adds the grouped catalogue (CUS-07, CUS-08), fixed artwork (CUS-09, partial by BA decision), the minimum multi-add (CUS-16, CUS-17, CUS-18), fixes for DR-02 and DR-03, and recovery tools for DR-01. I wrote 31 new automated tests in `qa-week8.test.js`: **28 pass, 0 fail, 3 todo** (open findings). They read the Increment 4 and Week 8 story rules, the BA dry-run report and the handover, not the code, for the expected results. Page checks are static reads of the Angular sources, because no browser was available.

**The catalogue, artwork and multi-add work is accepted at data and code level** (section 3). Every visible product appears exactly once under its own department, category and room, hidden products and empty levels do not show, the artwork has a fallback and no script in the SVG files, and the multi-add keeps its limits (one unit each, 20 items, options needed, sold-out items not selectable). One Low defect: one item reads "1 items added to your cart." (CK-13).

**DR-02 and DR-03 are fixed** at server and code level. The browser retest is still needed (TC-342, TC-343).

**DR-01 stays open and still blocks sign-off.** The recovery tools are well made and pass every mock test: safe failure codes, an audited **Retry order notification** control (one a minute, 20 attempts in all, never for an accepted message), migrations 007 and 008, and `release:check` that now fails when sending is blocked. But no real provider has accepted a message, so the shopper still cannot be shown "We sent your order number". I also found **CK-12 (Medium)** in the new retry path: a staff retry made after attempt 1 or 2 gets a 4th attempt that throws "Invalid time value", and that attempt's result is not saved (section 5).

Results: 72 test cases in the workbook: 29 Pass, 8 Open, 35 Not run. Whole suite in the review run: **313 tests, 304 pass, 1 fail, 8 todo**. The one failure is `TC-REPO-01`, which needs a Git checkout (22 of 22 pass in a copy with `git init`).

**Recommendation:** QA cannot recommend the 18 December release yet. Under the UAT rule that Critical and High items are fixed first, DR-01 has to close with real provider evidence (TC-349, TC-350). Also needed first: the browser retests (TC-338 to TC-348), a decision on CK-11, and a fix or decision for CK-12. Everything else open is Low. UAT can proceed on 14 to 17 December with DR-01 recorded as a known failure of the notification step, as the BA plan already expects.

## 2. Scope and method

Following the Week 8 stories (US-CUS-07, 08, 09, 16, 17, 18, US-ADM-11, US-NFR-01), the BA UAT dry-run report of 11 December (DR-01 to DR-04), the Increment 4 specification, the final developer handover and closure checklist, and the requirements coverage list.

- Read the diffs of the Week 8 package against the Week 7 package: `notifications.js`, `orders.js`, `admin.js`, migrations 007 and 008, the catalogue page, `catalogue-graphics.ts`, the multi-add code, `checkout.component.html`, `cart.service.ts`, the staff workspace and the release scripts.
- Wrote `apps/api/test/qa-week8.test.js` (real HTTP requests with two signed-in admins, simultaneous requests, mock provider functions, the real `catalogue-graphics.ts` imported and exercised, release scripts run as child processes with fake settings, static reads of the Angular files). Open items are marked `todo`, so `npm test` stays green.
- Reproduced CK-12 with a probe before logging it.
- Compared the developer's claims (handover, closure checklist, coverage list, validation files) with what I could run.
- Wrote 72 cases in `QA_Test_Plan_and_Results_Final_Week8.xlsx` (TC-300 to TC-354; `TC-W8-nn` = TC-(299+nn), and `TC-W8-09` was dropped, so TC-308 is not used). The Week 7 manual cases keep TC-263 to TC-280.

## 3. Results by story

| Story | QA result | Evidence |
|---|---|---|
| US-CUS-07 Whole catalogue on one page | AC1 and AC2 **Pass at data and code level**: all visible products appear, a hidden product does not, empty levels add no headings, the server serves `/catalogue` on a direct visit. Browser look pending | TC-317, TC-318, TC-320, TC-321; TC-338, TC-339 |
| US-CUS-08 Grouped by department, category, room | AC1 and AC2 **Pass at data and code level**: each product under its own placement, sold-out last, a renamed room shows its new name with the same products | TC-317, TC-319; TC-338 |
| US-CUS-09 Graphics per level | **Partial, as the BA records.** Fixed artwork for the seeded levels, a room can override, a missing level or file falls back and then hides the image; the four SVG files contain no script or outside link; banner height is bounded. AC1 for admin-assigned graphics is not covered (ADM-11). Observation OBS-24 | TC-322, TC-323, TC-325; TC-340 |
| US-ADM-11 Admin assigns CSS, banners and icons | **Deferred to Release 2, agreed.** No endpoint, extra fields ignored, coverage list says Deferred | TC-324 |
| US-CUS-16 Add several products | AC1 and AC2 **Pass at code and server level**: one unit each through the normal cart check, a refused item is named and stays selected. Browser look pending | TC-327, TC-328; TC-341, TC-344 |
| US-CUS-17 Required options beside each item | AC1 and AC2 **Pass at code level**: guidance, per-item Size and Colour groups, chosen values stay pressed, a single option is preselected | TC-326 |
| US-CUS-18 Incomplete selections | AC1 and AC2 **Pass at code level** (the minimum alternative: Add selected stays disabled until every item is complete). AC3 (preferred partial add) is not built and is deferred by the BA. Defect CK-13 (Low) | TC-326, TC-329 |
| US-NFR-01 Phone and desktop browsers | **Not accepted.** Developer Chromium only, as the story says; no wider coverage yet | TC-346, TC-348, TC-351 |
| DR-02 stale event feedback | **Fixed** at code and server level | TC-312, TC-313; browser TC-342 |
| DR-03 repeated warnings, quantity 0 | **Fixed** at code and server level | TC-314, TC-315, TC-316; browser TC-343 |
| DR-01 order number not sent | **Open.** Recovery tools pass with mocks; no real acceptance; defect CK-12 | TC-300 to TC-307, TC-309, TC-310; TC-349, TC-350 |
| DR-04 script B8 | Script fix for Nir; the editor's stock guard is correct | not tested |

Week 7 work (ADM-15 to ADM-20, US-CUS-24) is unchanged: every Week 7 test still passes, and CK-09, CK-10, CK-11 and OBS-22 are still open (TC-332 to TC-336).

## 4. Review of the developer handover and closure checklist

| Item | Finding |
|---|---|
| QA TODO reconciliation | The handover says nine markers remain. In this package `qa-week6.test.js` has **one** (TC-W6-37) because I turned the eight fixed items into ordinary tests in Week 7. Before my Week 8 tests the suite had **5** todo markers (CK-08, CK-09, CK-10, CK-11, OBS-22); after them **8**. TC-W8-32 checks that this list is exactly right |
| TC-W6-34 compatibility edit | Reviewed and accepted (TC-337): status and flags come from the staff detail, every assertion is kept |
| Coverage list (47 requirements) | Checked by TC-W8-31: 47 unique requirements, each with a story and evidence; none partial or deferred is shown as Done; ADM-11 Deferred, CUS-09 Partial, CUS-24 Partial verification, NFR-01 Chromium only. The QA column says "Pending final independent run" for all 47: the QA position is in the workbook sheet **Requirement position** |
| Developer validation files | Browser (18 scenarios) and PostgreSQL (63 tests) results are the developer's and I did not reproduce them. I reproduced the API run and the build, and the audit (0 vulnerabilities) |
| Release scripts | `release:check` fails when sending is blocked or settings are missing and never prints a secret; `notification:verify` refuses to run without settings, without a channel, or with sending blocked (TC-310). It does not check a wrong order limit (OBS-23) |
| Closure checklist | The statements on DR-01, two real staff identities, quota, deployment and UAT are honest and match what I found |

## 5. Issues

| ID | Severity | Finding | Test |
|---|---|---|---|
| CK-08 / DR-01 | High | No real provider acceptance; order stays "will try again" | TC-349, TC-350 |
| CK-12 | Medium | A staff retry made after attempt 1 or 2 hits an invalid retry delay on the 4th attempt: the attempt result is not saved, the order stays "sending" for a minute, and the worker run stops for that moment (probe output in the bug log) | TC-307 |
| CK-11 | Medium | Contest back to Received leaves the order stuck | TC-231 |
| CK-13 | Low | "1 items added to your cart." | TC-329 |
| CK-09, CK-10 | Low | Refusal and reject-note wording differ from the specification | TC-210, TC-222 |
| OBS-22 | Low | Contest shown as C-1 on one page | TC-255 |
| OBS-23 | Low | `release:check` does not fail for a wrong order limit | TC-311 |
| OBS-24 | Low (observation) | New departments show the living-room banner | TC-325 |

Details, OBS-17 and OBS-20 are in `Bug_Log.md`.

## 6. What this report does not claim

- Nothing in the browser has been run for Week 8 or Week 7: not the catalogue page, the artwork, the multi-add bar, the DR-02 and DR-03 retests, the staff retry button, the phone widths, other browsers or physical phones.
- No real Resend or Twilio request has been accepted and no email was seen in an inbox.
- Hosted settings, the deployed build and the UAT stock reset are not checked.
- Exactly-once notification delivery is not claimed; the developer does not claim it either.

## 7. Questions

1. **Omkumar:** can CK-12 be fixed (delay by position inside the retry cycle) and CK-13 (singular wording)? Both are small.
2. **Nir:** CK-11, is a contest back to Received allowed? And CK-09 and CK-10: change the code to the specification wording, or the specification to the code?
3. **Nir:** OBS-24: is the living-room picture acceptable for new levels, or should a neutral picture be the fallback? Please confirm Q23 and Q24 in writing so CUS-09 and ADM-11 stay recorded as partial and deferred.
4. **Team:** who runs `npm run notification:verify -- --email --sms` on the hosted settings, and is a Twilio test account available? If not, Nir decides the alternative for the SMS check.
5. **Nir:** UAT is running today. Was the stock reset and the A1 and B8 script edit done on 13 December (TC-354)?
6. **Omkumar:** can `release:check` also fail for a wrong `CHECKOUT_ORDERS_PER_WINDOW` (OBS-23)?

## 8. Carry-over for UAT (14 to 17 December)

- Confirm DR-02 and DR-03 in the browser in the first UAT hour (TC-342, TC-343).
- DR-01: expect the "will try again" message on every order until providers are accepted; the Retry control is the repair tool once settings are right.
- Record which browsers and devices UAT actually uses (NFR-01).
- After UAT: retest every UAT defect and fill in the QA column of the coverage list.

## 9. Files in this submission

`QA_Week8_Report.pdf` (this report), `QA_Test_Plan_and_Results_Final_Week8.xlsx` (72 cases, with an empty Screenshot column), `Bug_Log.md`, the test code `apps/api/test/qa-week8.test.js`, and the run output in `docs/validation/QA_Week_8_API.txt`, `QA_Week_8_Build.txt` and `QA_Week_8_Browser.txt`.
