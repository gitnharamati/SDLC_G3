# Bug Log - Release 1 final candidate (Week 8 build)

Tester: Romit Tejani. Status key: Open / Closed. Build: Week 8 final development candidate (`feat/final-development-completion`, base main `9799e5b`) as received 14 December 2026. Earlier state: `QA - Week 7 report/Bug_Log.md`.

## Closed or fixed this week

| ID | Title | How closed |
|---|---|---|
| DR-02 | Second admin saw no message when two windows recorded the same event | Code and server checks pass: refusal stays while the latest order loads, success text clears (TC-312, TC-313). **Browser confirmation still needed** (TC-342) |
| DR-03 | Price change and "Only 0 left" shown twice; quantity shown as 0 | Server returns requested quantity, 0 payable, one message per line; summary shows one message per line (TC-314 to TC-316). **Browser confirmation still needed** (TC-343) |
| TC-W6-34 review | Developer edit of my Week 6 test | Reviewed: status and flag are read from the staff detail, every assertion kept. Same change I made in Week 7. Accepted |
| OBS-18, OBS-21 | Closed in Week 7 | No change |

## Open

### CK-08 / DR-01 - Order number not shown as sent; no real provider acceptance (High, blocks sign-off under the UAT rule)
- Week 8 adds safe failure codes, a staff **Retry order notification** control (authenticated, audited, one a minute, 20 attempts at most, never for an accepted message), migrations 007 and 008, `release:check` that fails when sending is blocked, and `notification:verify`. All of it passes with mock providers (TC-300 to TC-306, TC-310).
- No Resend or Twilio request has been accepted by a real test account. The developer says so and does not claim otherwise. **Needed:** hosted settings, then `npm run notification:verify -- --email --sms`, then the team inbox and Twilio log (TC-349, TC-350). If there are no Twilio test credentials, the SMS check is Blocked and Nir decides the alternative.
- **Status:** Open. It cannot be closed by mock tests.

### CK-12 - Staff retry can lose an attempt's result (Medium)
- The retry delay is chosen with `(attempt-1)%4`. A staff retry requested when the number of attempts is not a multiple of 4 (for example straight after the first failed attempt at checkout) gives a 4th attempt with delay index 3, which does not exist. The date becomes invalid and a `RangeError: Invalid time value` is thrown.
- Effect, shown with a probe: the attempt's result row is not saved, the notification stays "sending" until the minute is up, the worker's run for that moment stops (it logs "Pending order services will retry"), then one more final attempt happens. No duplicate message is sent (an accepted answer does not reach the faulty line). The recovery control added for DR-01 is the way into it.
- **Test:** TC-W8-08 (TC-307), TODO. **Suggestion:** use the delay list by the position inside the cycle, and keep the delay in range. **Status:** Open.

### CK-13 - "1 items added to your cart" (Low)
- The multi-add result is built as the count plus " items added". One item reads "1 items added to your cart.". **Test:** TC-W8-30 (TC-329), TODO. **Status:** Open.

### CK-09 - Refusal wording differs from the specification (Low)
- Unchanged: `ORDER_COMPLETE` missing; `CONTEST_OPEN` has no contest number; `STATUS_CHANGED` says "Reload the order". **Test:** TC-210, TODO.

### CK-10 - Reject note wording and 10-character minimum (Low)
- Unchanged. **Test:** TC-222, TODO.

### CK-11 - Contest back to Received leaves the order stuck (Medium)
- Unchanged (the specification does not cover a contest to Received). **Test:** TC-231, TODO. **Question for Nir** in the report.

### OBS-22 - Contest shown as C-1 on the order page, C-0001 elsewhere (Low)
- Unchanged. **Test:** TC-255, TODO.

### OBS-23 - `release:check` does not look at a wrong order limit (Low)
- Week 8 prints the value ("UAT quota: ...") but a value like 0, abc or 1001 still passes the check and then every checkout returns 503. **Test:** TC-W8-12 (TC-311), TODO.

### OBS-24 - Fallback artwork for new levels (Low, observation)
- Only department 1 and categories 1 to 3 have artwork. A department, category or room created with the Week 7 tools shows the living-room picture as its banner, so an "Outdoor" department shows a living room. This is the agreed fallback (CUS-09 AC2) and the BA has recorded fixed artwork as partial coverage (Q23, Q24); logged so Nir can decide whether a neutral picture is wanted. **Test:** TC-W8-26 documents it (passes).

### OBS-17 - Stock save without loaded stock (Low, carried)
- Not retested. **Status:** Open.

### OBS-20 - Process notes (Low, carried)
- `TC-REPO-01` fails in a zip without `.git` and passes in a Git clone (22 of 22 here). Dev text says "nine existing TODO markers"; in this package `qa-week6.test.js` has one (TC-W6-37) because the eight fixed items became ordinary tests in Week 7. The whole suite now has 8 markers (see TC-W8-32 for the list).

## Notes
- DR-04 (script B8) and the A1 room-link wording are script fixes for Nir. UAT stock reset, brand-name replacement and the product names are BA/QA actions, not code.
- Independent audit: `npm audit --omit=dev` reports 0 vulnerabilities (same as the developer's file).
- Exactly-once delivery is not claimed by the developer: a stop between sending and saving can resend or need a log check. This is a known limit, not a defect.
