# Bug Log - Increment 3 (Week 7 build)

Tester: Romit Tejani. Status key: Open / Closed. Build: Week 7 developer package (`feat/week-7-order-workflow`, base main `70cd2c2`) as received 11 December 2026. The Week 6 state is in the Week 6 report (section 8).

## Closed this week (Week 6 findings retested)

| ID | Title | How closed |
|---|---|---|
| CK-01 | Wording of field and contact messages | TC-W6-05, TC-W6-07 now ordinary passing tests (TC-256). Browser look in TC-270 (Week 8) |
| CK-02 | Mobile numbers starting with 0 or 1 accepted | TC-W6-09 passes (TC-257) |
| CK-03 | "Delivery: Calculated at checkout" | TC-W6-36 passes (TC-258). Browser look in TC-270 |
| CK-04 | Order date taken in UTC | TC-W6-14 (TC-259); new boundary tests TC-W7-49 and TC-W7-50: midnight, 14 March and 1 November changes, new year (TC-248, TC-249) |
| CK-05 | "Checkout already used" wording | TC-W6-17 passes (TC-260) |
| CK-06 | Order limit written into the code | TC-W6-33 (TC-261); TC-W7-51: default 5, 50 with `CHECKOUT_ORDERS_PER_WINDOW=50` (TC-250); TC-W7-52 wrong values refuse safely (TC-251). The value 50 must still be checked on the UAT host (TC-279) |
| CK-07 | Shopper sees order status and payment flag | TC-W6-35 passes (TC-262); TC-W7-03 checks every field of the shopper and recovery responses (TC-202) |
| OBS-18 | `npm run test:browser` fails with "expected 4, received 0" when the app is not built | Ran it with no build: exit code 1 and "Build the web app first: npm.cmd run build" |
| OBS-21 | "Check saved order" button shown where no order can exist | Shown only for a lost connection or a server error of 500 or more (TC-W7-55, code check, TC-254). Browser check in TC-270 |

## Open

### CK-08 - Order-number notification not proven with a real provider (High for the schedule)
- Queue, email-first rule, retries after 1, 5 and 15 minutes, four attempts, durable restart, redirect to the team inbox and the Twilio test sender all pass with mock providers (TC-236 to TC-247). No Resend or Twilio request has been accepted by a real test account yet, because no settings exist in this environment. TC-W6-37 stays TODO for that reason.
- **Needed:** team Resend settings and Twilio test credentials, then TC-274 and TC-275. Twilio no longer gives test credentials to new console accounts (handover): if the team has none, the SMS check is Blocked and Nir decides the alternative.
- **Status:** Open. It cannot be closed by mock tests.

### CK-09 - Refusal wording differs from the specification (Low)
- `ORDER_COMPLETE` does not exist: an event on a Delivered order returns `WRONG_EVENT` with "No further event is allowed for this order." (spec: "This order has been delivered. No further steps.").
- `CONTEST_OPEN` says "An open contest pauses order events." (spec: "This order has an open contest (C-0007). Events resume when it is resolved.").
- `STATUS_CHANGED` for events says "...Reload the order." (spec: "...Here is the latest version.").
- **Test:** TC-W7-11 (TC-210), TODO. The behaviour is right, only the wording differs. **Status:** Open.

### CK-10 - Reject note: wording and minimum length (Low)
- Spec: "Add a note explaining why you are rejecting this contest." and the note is required. The code says "Add a note of 10 to 500 characters explaining the rejection." and refuses notes shorter than 10 characters, which the specification does not ask for (a note of "Wrong order" is refused).
- **Test:** TC-W7-23 (TC-222), TODO. **Question for Nir:** keep 10 characters and update the spec, or change the code? **Status:** Open.

### CK-11 - A contest that puts a Paid order back to Received leaves it stuck (Medium)
- After approval to Received the order has no payment flag and no retry time. The page shows "Waiting for payment confirmation" and no "Check payment again" button (it appears only with the flag "Payment check pending"), and events are off. The server accepts `POST /api/admin/orders/{id}/payment`, but nothing in the page calls it for this order. The order cannot move on from the page; staff would need another contest to Paid.
- The specification only describes contests to Paid or later (D13, CP-13), so this case is not covered by the spec. **Question for Nir:** is a contest back to Received allowed? If yes, set the flag "Payment check pending" on approval so the existing button appears.
- **Test:** TC-W7-32 (TC-231), TODO. **Status:** Open.

### OBS-22 - Contest number format (Low)
- The order page prints `C-{{c.id}}` (C-1) while the contests list, the refusal messages and the history use C-0001. **Test:** TC-W7-56 (TC-255), TODO. **Status:** Open.

### OBS-23 - `week7:check` does not look at the order limit (Low)
- A wrong `CHECKOUT_ORDERS_PER_WINDOW` (for example 0, abc or 1001) makes every checkout fail with 503 "Checkout limit is not configured correctly." It fails safe (no order, no stock change, TC-W7-52) but a typing mistake on Render would stop all UAT orders, and `npm run week7:check` does not report it. **Suggestion:** add the setting to the check. **Status:** Open.

### OBS-17 - Stock save without loaded stock (Low, carried from Week 6)
- Not retested this week. The Angular editor always sends the stock it loaded. **Status:** Open.

### OBS-20 - Developer edited a QA test file (Low, process, carried)
- The Week 7 package says no QA-owned file was overwritten. I did not compare the Week 6 file with my own copy, so I cannot confirm or deny it. Note that `TC-REPO-01` (qa-week5.test.js) fails in a zip without a `.git` folder; it passes in a Git clone (22 of 22). **Status:** Open (process).

## Notes
- QA edited `qa-week6.test.js` this week: the eight items fixed in Week 7 are now ordinary tests, TC-W6-34 reads the status from the staff detail (CK-07 removed it from the shopper response), and TC-W6-37 keeps a TODO for CK-08. This was the only Week 6 test broken by the Week 7 changes.
- Idle sessions, two-admin sessions, lockout per user name and the fail-closed account settings all pass (TC-232 to TC-235).
- Known developer limitation, not a defect: if the server stops between sending a notification and saving the result, a message can be sent twice or need manual checking. Exactly-once delivery is not claimed.
