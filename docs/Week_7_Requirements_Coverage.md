# Week 7 requirements and user-story coverage

Updated 9 December 2026 by Omkumar Patel, developer. Reviewed against the BA Week 7 documents added in main `7fcae7f` and the seven Week 7 story cards. Applies to the supplied `feat/week-7-order-workflow` package. This is developer traceability for BA/QA review, not independent acceptance or a statement that the live site has been updated.

## Source documents

- [BA Week 7 UAT readiness pack](../roles/BA/BA%20-%20Week%207%20report/Release%201%20UAT%20Readiness%20Pack.docx): entry criteria, developer actions and dates.
- [BA Week 7 admin guide](../roles/BA/BA%20-%20Week%207%20report/Home%20Décor%20Store%20—%20Admin%20User%20Guide.docx): event, contest, audit and stock rules.
- [BA Week 7 release notes](../roles/BA/BA%20-%20Week%207%20report/Home%20Décor%20Store%20—%20Release%201%20Release%20Notes.docx): Release 1 scope and CK-01 to CK-08.
- [Week 7 user stories](../roles/BA/BA%20-%20Week%207%20report/Week_07_User_Stories.md): seven Must stories and 18 acceptance criteria, updated for this package.
- [BA Week 6 Increment 3 specification](../roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status,%20Payment,%20Contesting%20&%20Notification.docx): detailed lifecycle, payment, contest and notification rules.

The BA's readiness pack describes main/live before this update. It is kept as authored. Its pending items should be reviewed after this package is merged, configured and independently tested. Older combined user-story reports are dated historical snapshots; this coverage file and the updated individual Week 7 cards describe the current package.

## Evidence key

Paths below are relative to the repository root. Tests are developer checks, not QA sign-off.

- T1: `apps/api/test/week7-workflow.mjs` — named ADM-16/17/18/20 and CUS-24 acceptance cases, shared across SQLite and PostgreSQL.
- T2: `apps/api/test/release-workflow.mjs` — contest conflicts/rollback boundaries, notification queue/retries/provider contracts and catalogue structure.
- T3: `apps/api/test/week7.test.js` — independent accounts, authenticated actor attribution, public confirmation boundaries, configurable quota, Toronto dates and idle sessions.
- T4: `apps/api/test/staff-workflow.mjs` and `apps/api/test/staff-orders.test.js` — protected order details, payments, stock, rollback and concurrency regression.
- T5: `tests/browser/week7.mjs` and `tests/browser/staff.mjs` — staff UI, two browsers/admins, corrected next event, checkout, private confirmation and responsive panels.
- Results: `docs/validation/Week_7_API_SQLite.txt`, `Week_7_PostgreSQL.txt`, `Week_7_Browser.txt`, `Week_7_Build.txt`.

## All Week 7 acceptance criteria

| Story and criterion | Required behaviour | Implementation | Developer evidence and remaining gate |
| --- | --- | --- | --- |
| US-CUS-24 AC1 | Show the saved order number on screen | `orders.js`; `checkout.component.ts/html` | T4/T5 passed; QA pending |
| US-CUS-24 AC2 | A configured provider accepts email or SMS containing the number | `notifications.js`; startup worker in `server.js` | T1/T2 exercise email-first, SMS-only and mocked provider responses. Actual Resend/team inbox and Twilio test acceptance are pending. This criterion is not accepted yet |
| US-CUS-24 AC3 | Retry notification failures without losing the order; staff see state | `notifications.js`; staff order details | T1/T2 passed for initial attempt plus three retries, attempts/history and preserved order; independent QA and real-provider failure evidence pending |
| US-ADM-15 AC1 | Staff see order number, items, customer details and status | Protected routes in `admin.js`; `orders.js`; `staff-workspace.component.ts/html` | T3/T4/T5 passed; QA pending |
| US-ADM-15 AC2 | Guests cannot read private staff order details | Session guards in `admin.js`; private/public response separation in `orders.js` | T3/T4 passed; QA pending |
| US-ADM-16 AC1 | Use exactly the seven agreed statuses | `orders.js`; staff workspace | T1 seven-status test passed; QA pending |
| US-ADM-16 AC2 | Valid events move through statuses in sequence | `orders.js` event mapping | T1/T4/T5 passed; QA pending |
| US-ADM-17 AC1 | System payment confirmation moves Received to Paid | `orders.js` payment settlement | T4 passed, SIM reference and E2 recorded; QA pending |
| US-ADM-17 AC2 | Each permitted event saves the next status and history | `orders.js`; protected event route in `admin.js` | T1/T4 passed with named actors; QA pending |
| US-ADM-17 AC3 | Reject invalid and stale events without skipping steps | `orders.js` transactional state check | T1/T4 passed, including competing admins; QA pending |
| US-ADM-18 AC1 | Staff record the next permitted event rather than arbitrary status | `orders.js`; next-event button in staff workspace | T1/T4/T5 passed, including refusal of system events E1/E2; QA pending |
| US-ADM-18 AC2 | Exceptional status corrections use a contest | `contests.js`; guarded routes in `admin.js` | T1/T2/T5 passed; QA pending |
| US-ADM-19 AC1 | Successful simulated payment marks Paid | `orders.js`; production guard in `server.js` | T4 and startup regression passed; QA pending |
| US-ADM-19 AC2 | Failed/unavailable simulated payment is recorded without false Paid status | `orders.js` failure/flag handling | T4 passed; stock retained and failed/unavailable results remain Received; QA pending |
| US-ADM-19 AC3 | Simulator takes no real money | Local simulator in `orders.js`; production uses `always_paid` | T4 and production guard checks passed; no real payment gateway is used. BA policy confirmation and QA pending |
| US-ADM-20 AC1 | Record requested status, reason, raiser and original status | `contests.js`; migration 006; staff contest form/queue | T1/T2/T5 passed, including delivered-order reopening and invalid input; QA pending |
| US-ADM-20 AC2 | Raiser cannot approve their own contest | Independent accounts/session actor in `admin.js`; check in `contests.js` | T2/T3/T5 passed; two hosted accounts still need configuration and QA |
| US-ADM-20 AC3 | Another admin approves/rejects, preserving decision/history; only approval changes status | `contests.js` transaction and open-contest constraints | T1/T2/T5 passed for review, withdrawal, pause/resume, simultaneous review, forced rollback and preserved stock/payment records; QA pending |

`orders.js`, `admin.js`, `contests.js` and `notifications.js` are under `apps/api/src/`. Angular component paths are under `apps/web/src/app/`. Migration 006 is supplied for both SQLite and PostgreSQL.

## BA Week 7 developer actions and checkout issues

| BA action or issue | Supplied work | What still needs to happen |
| --- | --- | --- |
| CK-01 field/contact wording | Updated validation in `checkout-rules.js` and checkout UI | QA checks agreed messages against the script |
| CK-02 mobile starting 0/1 | First digit must be 2–9 | T1/T5 developer checks passed; QA retest |
| CK-03 delivery charge | Checkout shows a zero delivery charge | QA visual/script check |
| CK-04 Toronto order date | Toronto timezone, winter and daylight-saving boundaries | T3 passed; QA retest at relevant boundaries |
| CK-05 repeated attempt wording | Clear response for an attempt reused with a changed payload | Developer regression passed; QA retest |
| CK-06 limit 50 for UAT | Configurable `CHECKOUT_ORDERS_PER_WINDOW`; normal default remains 5 | Set **50 on the agreed UAT host** and verify it there; configuration is not bundled as a secret/environment file |
| CK-07 private status/payment flags | Removed from shopper response and confirmation; retained for staff | T1/T3/T5 passed; QA retest |
| CK-08 notifications | Durable queue, retries, staff visibility, Resend/Twilio test adapters | Configure providers and capture real test acceptance; mocks alone do not close CK-08 |
| Two-admin support | `ADMIN_ACCOUNTS_JSON`, separate sessions and named audit actors | Create two hosted accounts privately and QA-test both |
| Simulated payment mode | Production refuses non-`always_paid` mode | Confirm the Render setting on the actual deployed build |
| Reviewed PR by 11 December | Code, tests, developer report and this coverage map supplied | User creates/pushes PR; Romit reviews/tests; merge remains a team action |
| Freeze/tag/deploy on 13 December | Source and migration supplied; handover lists settings | Perform after review; record exact commit/tag and hosted smoke checks |
| Sandbox proof on 13 December | Provider contracts tested with mocks | Team inbox email receipt and Twilio test API acceptance required; test SMS does not prove delivery to a handset |

## UAT entry gates remain open

| Entry criterion in BA pack | Current evidence / owner |
| --- | --- |
| Product owner accepts Increment 3 demo | BA/product owner decision; no acceptance invented |
| Every Must criterion passes QA or is an accepted known issue | Seven story mappings supplied; Romit's independent run and provider evidence remain pending |
| No Critical/High defect open | CK-08 cannot be closed by mock tests; QA confirms severity and retests |
| Build frozen, deployed and tagged | Planned for 13 December; developer/team must record it |
| Fixture data, two admins, payment mode and sandboxes | Code supports these; hosted configuration and agreed QA fixture setup remain pending |
| Dry run of all 10 scenarios | Romit/Nir record outcomes; developer tests are not a substitute |
| Testers receive links, scripts and private credentials | BA coordinates before UAT |

UAT is planned for 14–17 December and Release 1 for 18 December. Do not reset production data to run tests. Brand-name cleanup, tester selection, product-owner confirmation and fixture stock setup are BA/QA actions described in the readiness pack; the ZIP does not silently perform them.

## Scope boundaries

The full package includes previous application features plus this Week 7 work. The grouped catalogue, multi-add and custom graphics tools from Increment 4/Week 8 are not newly implemented here. The BA release-note draft treats these as planned/deferred subject to product-owner decisions. No unrelated Week 8 completion is claimed.

CUS-24 remains partially verified until provider checks pass. ADM-15 to ADM-20 are ready for independent QA, not Done/Accepted. All seven original IDs and their 18 acceptance criteria are retained; no story points, approval dates or QA results have been invented.
