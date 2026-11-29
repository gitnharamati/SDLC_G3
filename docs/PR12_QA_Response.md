# PR 12 review response

This patch addresses the review on commit 6a779529bb7fed09bceb1d8a44cee0e8f8b7b851. PR 12 has since been merged. Apply this follow-up on fix/qa-review-and-inventory-navigation, created from the updated main branch. Independent QA approval and BA decisions remain open.

## Scope of the combined PR

- Storefront: collection layout, single search, filter disclosure, validation popup and scroll controls.
- Staff: portal entry, protected overview, inventory search, stock adjustment audit and stale-stock checks.
- Checkout: guest validation, authoritative prices, atomic orders and stock changes, order snapshots and repeat-attempt protection.
- Orders and payment: seven event-driven statuses, a payment simulator, durable retry scheduling and order history.
- Review patch: checkout limits, an explicit exhausted-retry state, restored category-link acceptance case and repeatable browser evidence.

## Review points

1. TC-CUS-01-01 is restored to its category-link wording and Browse by category assertion. Real category links now appear inside the collapsed Filter & sort controls. No duplicate category navigation row was added above the collection. Please verify the links and three-click browsing behaviour.
2. The week5.test.js migration assertion now requires at least schema version 3 rather than exactly 3 or 4. The original test's inventory-preservation checks are unchanged. Orders require version 4; persisted checkout quotas require version 5. The developer-owned order, migration and quota tests exercise these additions. This acceptance-test adjustment is explicitly submitted for QA review, not treated as approved.
3. Four unsuccessful automatic payment checks leave the order Received and now show Automatic checks exhausted — manual review needed in the staff list/payment view and an explanation in order details. The manual Check payment again action remains available. An outage does not mean a payment was declined. Stock stays reduced, following the current BA PS-4/CP-8 rule; no automatic stock return or timeout cancellation has been invented. Q16 and the final stock-release policy still require BA confirmation.
4. Checkout now limits each client network to five accepted new orders per fixed fifteen-minute window. Quotas are updated atomically in the database, persist across app restarts and are shared across app instances using that database. Saved-attempt retries do not consume a second quota or stock reservation. Rejected transactions roll back the quota update. A separate per-process burst guard allows forty requests per minute to checkout/recovery, including malformed traffic. Both return HTTP 429 and Retry-After. These are test-store safeguards, not proof against distributed abuse. Shared-IP users share the quota. The existing trusted-proxy setting must be verified on Render; untrusted forwarding headers do not select a new client.
5. Browser sources, a controlled photo fixture, a runner and saved text results are committed under tests/browser, scripts and docs/validation. Tests use disposable in-memory SQLite data and a loopback server. The original 35 scenarios are reproducible, with footer, popup, scrolling and exhausted-payment checks added. Chromium viewport checks are not physical-device or Safari certification.
6. The normal PostgreSQL command now exits unsuccessfully with a clear message if TEST_DATABASE_URL is absent. It does not present skipped PostgreSQL tests as a successful verification run. Email/SMS providers, two-admin contests, full BA scenario sign-off and hosted proxy verification remain pending. This PR is a partial Increment 3 implementation, not full acceptance of that increment.

## Reproduce checks

Use Node 24 from the repository root. After extracting, run npm ci --include=dev to install the exact lockfile, then:

```powershell
npm.cmd test
npm.cmd run build
npx.cmd playwright install chromium
npm.cmd run test:browser
```

The browser runner writes test-results/browser/results.txt and screenshots. Generated output is ignored by Git. No installed Chrome profile or production account is used. PLAYWRIGHT_CHROMIUM_EXECUTABLE is an optional absolute path to a Chromium executable; leaving it unset uses Playwright's managed browser.

For PostgreSQL, set TEST_DATABASE_URL to an explicitly disposable test database and run npm.cmd run test:postgres. Both PostgreSQL suites create isolated schemas and remove them afterwards. Never use the live inventory URL. Hosted proxy testing is a separate QA step; this patch does not change Render settings.

Recorded developer results are attached as text under docs/validation. They are not independent QA acceptance. Do not merge until the review is complete.

Rate-limit policy changes HTTP load-test expectations: many requests from one IP may receive 429 before an out-of-stock 409. Test stock races with separate controlled test clients and test the same-network quota separately. The existing direct service concurrency checks isolate the stock rule; the new quota tests exercise concurrent client admission. Please review the quota policy with BA before merge.

## BA inventory navigation follow-up

Selecting Adjust scrolls to the adjustment quantity field and places keyboard focus there after Angular renders the form. Save refreshes inventory before restoring the previous scroll position and focus to the original Adjust button. Cancel also returns there. Search and stock-level filters are retained. If a saved row no longer matches a stock filter, focus returns to the inventory table. The browser clamps the scroll position when the page becomes shorter. Reduced-motion users receive an immediate transition. Failed saves preserve the draft for correction rather than navigating away.

This follow-up is based on main b40282b (the merged PR 12). It includes all files from the pending QA patch, plus the inventory navigation implementation and browser checks. No database, uploaded photos, credentials, node_modules or build output are included.

Remaining BA scope is explicit: real email/SMS delivery and delivery retry tracking, two-admin contest approval and account support, final unpaid-stock-release policy, and complete rollback/concurrency acceptance remain open. The simulator remains a fake payment service. These features are not claimed complete by this maintenance patch. No Render setting is changed. The migration adds a quota table and preserves existing product, order and photo data.

Recorded follow-up validation: 124 API/SQLite checks, 40 PostgreSQL checks and 52 Chromium browser scenarios; production build passed. These are developer results. QA should retest before merge.
