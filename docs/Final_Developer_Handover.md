# Final development handover

Prepared 12 December 2026 by Omkumar Patel. Base: main `9799e5b` (Week 8 Documents, including merged PR 15). Branch: `feat/final-development-completion`.

## Included work

- All merged application features and Week 7 workflows remain included.
- `/catalogue`: all visible products, grouped by department/category/room, matching counts, category jump links, empty state, reused cards and phone layout.
- Fixed department/category artwork and inherited room artwork, category banner/icon on filtered shop pages, fallback handling, build asset copying and bounded banner height.
- Minimum multi-add as the Week 8 stretch: at most 20 products, per-card Size/Colour controls, sold-out restrictions, one-unit additions through the existing cart checks, incomplete-choice gating, retained refused selections and automatic dismissal of result messages.
- DR-02: stale order-event errors remain visible while the latest order loads; unrelated success text clears. Empty history notes have no trailing separator.
- DR-03: one authoritative warning per checkout line; a sold-out line retains the requested quantity for explanation while its payable amount stays zero. Server price/stock checks still decide what can be ordered.
- DR-01 support: safe provider failure codes, authenticated/audited notification retry after configuration repair, cooldown, bounded retry budget and no resend of accepted messages. This supplies recovery tools; it does not prove external provider acceptance.
- Schema migration 007 adds notification recovery metadata on SQLite/PostgreSQL. Existing orders, stock and photos are retained; no reset or hosted data changes are performed.

## Apply to the local repository

Back up your current work and local database first. Create the branch from current main, then extract the archive into the existing repository root, replacing matching files. Do not delete your database or `.git` folder. Dependencies, credentials, databases and build output are excluded.

```powershell
git switch main
git pull --ff-only
git switch -c feat/final-development-completion
```

Run these in a fresh PowerShell terminal at the project root:

```powershell
$env:NODE_ENV = 'development'
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
Remove-Item Env:CHECKOUT_ORDERS_PER_WINDOW -ErrorAction SilentlyContinue
$env:NOTIFICATION_DISABLE_SEND = '1'
npm.cmd ci --include=dev
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:browser
```

The QA suite has nine existing TODO markers, including the real-provider check. A successful `npm test` does not mean those items are independently accepted. Node may display the unverified provider TODO under its failing-tests heading even when the summary says fail 0; no provider success is faked to hide that output. See `docs/validation/Final_API_SQLite.txt` and the closure checklist.

Use `docs/Week_7_Handover.md` for the two-account password prompts, then run `npm.cmd run dev` in that same terminal. Shop: `http://localhost:4200`; catalogue: `/catalogue`; staff: `/staff`. Local startup runs migration 007 automatically. Local SQLite is separate from the hosted inventory unless DATABASE_URL is explicitly configured.

For PostgreSQL tests, use TEST_DATABASE_URL pointing to a disposable test database and `npm.cmd run test:postgres`. Do not use live inventory for automated tests. Individual browser tests also create temporary fixtures and never target Render.

## Render settings and DR-01

Use the existing service's environment settings. Keep all values out of Git and chat. This archive contains no credentials and cannot configure your Render account.

| Setting | Required value or source |
| --- | --- |
| DATABASE_URL | Existing hosted PostgreSQL connection string |
| ADMIN_ACCOUNTS_JSON | At least two distinct usernames/passwords, each password 12–256 characters; use the Week 7 format |
| PAYMENT_SIMULATOR_MODE | `always_paid` in production |
| CHECKOUT_ORDERS_PER_WINDOW | `50` for the agreed UAT build |
| RESEND_API_KEY | Team's Resend credential |
| RESEND_FROM | Sender permitted by that Resend account |
| NOTIFICATION_TEST_EMAIL | Team test inbox; all course emails go here |
| TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN | Matching Twilio test credentials |
| TWILIO_FROM | Test sender `+15005550006` |
| NOTIFICATION_DISABLE_SEND | Remove or set `0` only when intentionally testing configured providers; `1` blocks sends |
| TRUST_PROXY_HOPS | Keep the previously verified hosting setting; this package does not change the trust path |

`npm.cmd run release:check` validates configuration presence and reports whether sending is disabled. It never sends messages and does not prove credential acceptance.

After the operator intentionally configures test-provider credentials in an isolated terminal, this explicit command sends test-provider requests and prints only channel, timestamp and safe provider references:

```powershell
npm.cmd run notification:verify -- --email --sms
```

Email goes only to NOTIFICATION_TEST_EMAIL. The SMS check uses Twilio's test sender and test destination; it does not deliver to a real handset. Capture provider acceptance and separately check email receipt. If test credentials are unavailable, record that blocker with the BA; do not replace this with a claimed successful send or change to live SMS credentials.

For existing orders whose notifications failed before configuration was corrected: open the order in Staff, read the safe last-result code, then choose **Retry order notification**. It queues a new bounded retry cycle, preserves earlier attempts and records the staff actor. Wait for the worker (every 15 seconds), then refresh the order. Accepted notifications cannot be resent from this control. A timeout or unknown external response may require checking provider logs before retrying.

DR-01 stays open until actual provider checks succeed. The order stays saved if its notification fails.

## QA test compatibility change

Only TC-W6-34 in `apps/api/test/qa-week6.test.js` is adapted: it now obtains payment status/flags from internal `orderDetail` after `placeOrder`. Its assertions on Received, flags, stock and recovery are retained. The shopper response intentionally excludes internal workflow fields under BC-13. No QA criteria or TODO markers are removed. Romit should review this small compatibility edit with the PR. Developer tests independently verify that the public API still omits the fields.

## Release boundary

This is a development candidate for Release 1, not product-owner sign-off. The BA Increment 4 spec places admin graphics upload/CSS or palette and preferred partial-add in Release 2, pending Q23/Q24/Q22 decisions. This package adds the minimum multi-add stretch, not the preferred partial-add alternative. Fixed graphics remain partial CUS-09 coverage; ADM-11 is deferred, not marked complete. Real payments/refunds, scanning/POS, taxes and carrier services remain Release 2/outside Release 1.

UAT fixture reset, real-brand replacement and script edits A1/B8 remain BA/QA actions. The package never alters live inventory automatically. Reports describe development evidence separately from QA, provider checks, deployment, physical devices and UAT.
