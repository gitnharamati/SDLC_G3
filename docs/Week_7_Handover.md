# Week 7 developer update

Prepared 9 December 2026. Base: main at `70cd2c2`. Suggested branch: `feat/week-7-order-workflow`.

## Changes in this package

- Two separately named admin accounts, independent sessions and named audit actors. The legacy single-account settings still work, but a different account must review a contest.
- Open contests with requested status, reason, age and queue count. The raiser can withdraw; a different admin can approve or reject. Self-review, duplicate open contests, stale requests and repeat reviews are refused by the server.
- An open contest pauses shipping events and payment retries. Approval changes the status and saves history in one transaction. Rejection/withdrawal keeps the status. Stock and payment attempts are preserved.
- All seven statuses and system/admin event boundaries retained. The server rejects skipped steps and competing stale events. Delivered orders can reopen through an approved contest.
- Email-first notification queue; SMS only when no email is supplied. Saved records survive restart. Initial attempt plus three retries after 1, 5 and 15 minutes; provider timeouts and terminal failure are recorded. Failure does not undo an order.
- Resend email adapter redirects every test email to the configured team inbox. Twilio adapter requires the test sender. Provider settings and queue results are visible to staff; secrets are not shown.
- Checkout corrections for QA CK-01 to CK-07: field/contact wording, mobile first digit 2–9, zero delivery charge, Toronto dates including daylight saving, attempt-reuse wording, configurable accepted-order limit and private status/payment data removed from the public API and confirmation.
- Checkout drafts survive reload in the same tab. Check saved order appears only for an uncertain network/server failure, addressing OBS-21.
- Thirty-minute idle sessions: real staff requests renew activity; polling `/session` does not keep an unattended portal signed in.
- Earlier hierarchy gap: add/rename departments, categories and rooms, validate the parent and duplicate sibling names, retain existing product placement and audit the change.
- Browser runner gives a clear build-first message if Angular output is missing (OBS-18).

The existing PR 14 identity/review behaviour is preserved. No QA-owned test file is overwritten. Existing developer tests now obtain internal payment state from protected order details, because the public confirmation intentionally omits it.

## Apply locally

1. Start from an up-to-date main with your work committed or backed up. Create `feat/week-7-order-workflow`.
2. Stop the local app. Back up your current SQLite database, including any WAL/SHM sidecars if they exist. Back up hosted data before deploying schema changes.
3. Extract this ZIP into the project root, where `package.json` is. Replace matching source files. No database, uploaded images, `.env`, credentials, dependency folders or build output are included.
4. Run in PowerShell:

```powershell
npm.cmd ci --include=dev
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:browser
```

`npm.cmd run test:week7` runs only the new API workflows. Node 24 is required. Automatic migration 006 adds contest, notification and catalogue-audit tables; it does not reseed or reset inventory, orders or photos. It runs on normal application startup.

For PostgreSQL verification, set `TEST_DATABASE_URL` to a separate disposable test database and run `npm.cmd run test:postgres`. The suites create and remove their own schemas. Do not use the hosted inventory database for automated tests.

## Two local admin accounts

Use different usernames; each password must be 12–256 characters. These commands ask for passwords without displaying them:

```powershell
$week7FirstSecret = Read-Host 'Password for admin1' -AsSecureString
$week7SecondSecret = Read-Host 'Password for admin2' -AsSecureString
$week7FirstLogin = New-Object System.Management.Automation.PSCredential('admin1', $week7FirstSecret)
$week7SecondLogin = New-Object System.Management.Automation.PSCredential('admin2', $week7SecondSecret)
$env:ADMIN_ACCOUNTS_JSON = ConvertTo-Json -Compress -InputObject @(
    @{ username = 'admin1'; password = $week7FirstLogin.GetNetworkCredential().Password },
    @{ username = 'admin2'; password = $week7SecondLogin.GetNetworkCredential().Password }
)
npm.cmd run dev
```

Open `/staff`. Use two separate browsers or one normal and one private window. A second tab in the same browser shares the same sign-in cookie. On Render, set `ADMIN_ACCOUNTS_JSON` as an environment value containing the two account entries; keep it out of Git and chat. Invalid account configuration disables admin access rather than accepting a partial account list. All sessions end on a server restart.

## Test-provider settings

| Variable | Meaning |
| --- | --- |
| `RESEND_API_KEY` | Resend API credential |
| `RESEND_FROM` | Sender permitted by that account |
| `NOTIFICATION_TEST_EMAIL` | Team test inbox; every email is redirected here |
| `TWILIO_ACCOUNT_SID` | Twilio test account SID |
| `TWILIO_AUTH_TOKEN` | Matching test auth token |
| `TWILIO_FROM` | Test sender `+15005550006` |
| `NOTIFICATION_DISABLE_SEND` | `1` blocks external notification requests; automated tests use this protection |
| `CHECKOUT_ORDERS_PER_WINDOW` | Accepted orders per network per 15-minute window; default 5, set 50 for agreed UAT |
| `PAYMENT_SIMULATOR_MODE` | Production must use `always_paid`; local tests also exercise `always_not_paid` and `error` |

Run `npm.cmd run week7:check` to check settings without sending a message or printing secrets. Exit code 1 means required settings are missing/invalid. A passing settings check is not proof of provider acceptance.

The startup worker retries durable pending notifications every 15 seconds when they are due. No credentials are bundled. Without provider settings, orders still save, the customer gets an honest retry/failure message, and staff see the failed/pending attempts.

Twilio test credentials simulate SMS acceptance and do not send a message to a real phone. Its current documentation says new-console accounts cannot create test credentials; existing legacy test credentials remain usable. If the team has no such access, record the SMS provider check as blocked and agree on an alternative with the BA. Do not substitute live credentials or claim handset delivery. Emails in this course build go to the team inbox, not arbitrary shoppers.

Provider HTTP contracts are tested with controlled mocks. Real Resend acceptance/team inbox receipt and Twilio sandbox acceptance still require team settings and QA evidence. Resend idempotency and database claims reduce duplicate sends; an ambiguous external response or process crash can require manual reconciliation. Exactly-once delivery to an external provider is not guaranteed.

References: [Resend Send Email](https://resend.com/docs/api-reference/emails/send-email), [Twilio test credentials](https://www.twilio.com/docs/iam/test-credentials).

## QA handover

1. Admin A places/opens a test order and runs E3–E7; verify only the next event is allowed and the history records its actor and note.
2. Raise a contest as A. Confirm the queue count, paused event controls and server refusal of direct event requests. A must not be able to approve/reject it.
3. Sign in separately as B. Reject with a note, then test withdrawal as A and approval as B on fresh contests. Check unchanged stock/payment records, complete history and resumed next event.
4. Submit simultaneous events/reviews from different admins. One request must succeed and the other must receive the relevant conflict.
5. In a separate local test environment, exercise payment failure/error and retries. Production must refuse a non-success simulator mode.
6. Exercise email and mobile-only orders. Prove email preference, masked contacts, one queued notification and no delivery address in the payload. With provider settings absent, check retries and that the saved order remains.
7. Verify CK-01–07 corrections, Toronto midnight/daylight-saving boundaries, quota configuration and private customer confirmation. Check the saved-order control after a network failure and its absence after a normal cart/quota refusal.
8. Verify the new structure/contest panels at phone/tablet widths and with keyboard navigation. Recheck original product review, photo uploads, editing, stock adjustments and cart flows.
9. Independently run the full API suite, PostgreSQL suite and browsers. Compare the exact PR commit with this base and record your environment and results. No QA acceptance is claimed by the developer checks.

## Scope and remaining decisions

- This package contains Week 7 order/notification work and the listed earlier gaps. It does not add the Week 8 grouped catalogue, multi-add or custom graphics tools.
- Canada-only delivery, zero delivery charge, stock retained on payment failure and Toronto numbering follow the BA build clarifications. BA/product-owner decision records still need to be kept up to date.
- Real payments, refunds, shipping-carrier/POS connections, QR scanning and real SMS delivery are outside this update.
- Test results are development evidence. Hosted configuration, actual provider verification, wider browser/device checks, independent QA, UAT and final product-owner acceptance remain team activities.

## Latest BA Week 7 readiness plan

The BA report added in main `7fcae7f` was reviewed on 9 December. Its UAT pack calls for CK-02/04/06/07 fixes and a reviewed PR for notifications/two-admin support by Friday 11 December. The planned UAT build freeze/tag/deployment is Sunday 13 December, with UAT on 14–17 December. This package supplies the code for those items; it does not certify the hosted settings, external sandbox checks, QA run or deployment. Set the accepted-order limit to 50 on the agreed UAT environment. QA/BA own UAT stock setup and demo-data decisions; this archive does not change hosted inventory.

The BA's release notes/readiness pack describe the pre-update main/live state. They are preserved as authored. After QA and deployment, Nir should update their pending items and configuration list to include `ADMIN_ACCOUNTS_JSON`, `RESEND_FROM`, `NOTIFICATION_TEST_EMAIL` and `CHECKOUT_ORDERS_PER_WINDOW`.

## Requirements and user stories

[Week 7 requirements coverage](Week_7_Requirements_Coverage.md) maps all seven Week 7 stories and 18 acceptance criteria to code, tests and remaining BA readiness gates. The individual Week 7 story files are updated for this package; older combined reports remain dated historical snapshots.
