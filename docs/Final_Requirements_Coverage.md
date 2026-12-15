# Final requirements coverage

Prepared 12 December 2026. Base main: `9799e5b`. This maps all 47 baseline requirements to the development candidate. It is not an independent QA verdict or product-owner acceptance. Existing weekly evidence remains dated; the tables below describe this branch.

Sources: BA Week 6 Increment 4 Specification; BA Week 8 UAT Dry Run Results (11 December) and Release 2 Backlog; existing story cards in `docs/user-stories/Story_Backlog.csv`. New browser cases are in `tests/browser/final.mjs`, API cases in `apps/api/test/final-release.test.js` and `final-release-workflow.mjs`. Week 7 tests remain included.

| Requirement / story | Scope | Development status | Code and evidence |
| --- | --- | --- | --- |
| CUS-01 / US-CUS-01 | Browse products by category | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-02 / US-CUS-02 | Search for a product by name | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-03 / US-CUS-03 | Reach product details within three clicks from home | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-04 / US-CUS-04 | Filter products by category and price | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-05 / US-CUS-05 | See a clear message when nothing matches | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-06 / US-CUS-06 | Filter products by room | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-07 / US-CUS-07 | Browse the whole catalogue on one page | Implemented; final independent acceptance pending | app.component.ts/html; final browser catalogue cases |
| CUS-08 / US-CUS-08 | See the catalogue grouped by department, category and room | Implemented; final independent acceptance pending | app.component.ts/html; final browser catalogue cases |
| CUS-09 / US-CUS-09 | See graphics assigned to each catalogue level | Partial: fixed/inherited artwork implemented; admin-assigned graphics deferred | catalogue-graphics.ts; angular.json assets; final browser graphics/fallback cases |
| CUS-10 / US-CUS-10 | View product photos, description, material and price | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-11 / US-CUS-11 | See the options and stock for a product | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-12 / US-CUS-12 | Have Add to cart enabled only after choosing all required options | Implemented; final independent acceptance pending | app.component.ts/html; storefront-rules.ts; storefront/QA regression |
| CUS-13 / US-CUS-13 | Add a product with its chosen options and quantity | Implemented; final independent acceptance pending | cart.service.ts; cart.js; cart and checkout browser/API regression |
| CUS-14 / US-CUS-14 | See correct line totals and the cart total | Implemented; final independent acceptance pending | cart.service.ts; cart.js; cart and checkout browser/API regression |
| CUS-15 / US-CUS-15 | Change quantities and remove cart items | Implemented; final independent acceptance pending | cart.service.ts; cart.js; cart and checkout browser/API regression |
| CUS-16 / US-CUS-16 | Add several selected products in one action | Minimum multi-add stretch implemented; preferred partial-add deferred; BA/QA acceptance pending | app.component.ts/html; final browser multi-add/gating/20-item limit cases |
| CUS-17 / US-CUS-17 | See required options beside each selected list item | Minimum multi-add stretch implemented; preferred partial-add deferred; BA/QA acceptance pending | app.component.ts/html; final browser multi-add/gating/20-item limit cases |
| CUS-18 / US-CUS-18 | Receive clear handling of incomplete multi-item selections | Minimum multi-add stretch implemented; preferred partial-add deferred; BA/QA acceptance pending | app.component.ts/html; final browser multi-add/gating/20-item limit cases |
| CUS-19 / US-CUS-19 | Check out without creating an account | Implemented; final independent acceptance pending | checkout.component.ts/html; checkout-rules.js; orders.js; QA Week 6 and developer transaction/race tests |
| CUS-20 / US-CUS-20 | See field messages for missing contact and delivery details | Implemented; final independent acceptance pending | checkout.component.ts/html; checkout-rules.js; orders.js; QA Week 6 and developer transaction/race tests |
| CUS-21 / US-CUS-21 | Receive a unique order number | Implemented; final independent acceptance pending | checkout.component.ts/html; checkout-rules.js; orders.js; QA Week 6 and developer transaction/race tests |
| CUS-22 / US-CUS-22 | See that checkout is a test | Implemented; final independent acceptance pending | checkout.component.ts/html; checkout-rules.js; orders.js; QA Week 6 and developer transaction/race tests |
| CUS-23 / US-CUS-23 | Have my order checked against current prices, options and stock | Implemented; final independent acceptance pending | checkout.component.ts/html; checkout-rules.js; orders.js; QA Week 6 and developer transaction/race tests |
| CUS-24 / US-CUS-24 | Receive my order number on screen and by email or SMS | Partial verification: queue/adapters/recovery implemented; actual provider acceptance blocked by team configuration | notifications.js; final-release-workflow.mjs; provider verification CLI; DR-01 remains open |
| ADM-01 / US-ADM-01 | Sign in with valid admin credentials | Implemented; final independent acceptance pending | admin.js; admin.component.ts; authentication and permission suites |
| ADM-02 / US-ADM-02 | Receive a clear refusal for invalid credentials | Implemented; final independent acceptance pending | admin.js; admin.component.ts; authentication and permission suites |
| ADM-03 / US-ADM-03 | Have admin pages protected by sign-in | Implemented; final independent acceptance pending | admin.js; admin.component.ts; authentication and permission suites |
| ADM-04 / US-ADM-04 | Have staff changes checked by the server | Implemented; final independent acceptance pending | admin.js; admin.component.ts; authentication and permission suites |
| ADM-05 / US-ADM-05 | Add and edit departments, categories and rooms | Implemented; final independent acceptance pending | hierarchy.js; staff-workspace.component.ts/html; Week 7 structure tests |
| ADM-06 / US-ADM-06 | Start with the agreed catalogue hierarchy | Implemented; final independent acceptance pending | database.js/schema/seed; foundation tests |
| ADM-07 / US-ADM-07 | Create products with details, photos, configurable options and combination stock | Release 1 Size/Colour products and photos implemented; other option types remain deferred | product-editor.js; product-confirmation.js; photos.js; product/browser tests |
| ADM-08 / US-ADM-08 | Save products only with a valid department, category and room | Implemented; final independent acceptance pending | product-editor.js; product-confirmation.js; placement and review tests |
| ADM-09 / US-ADM-09 | Update prices and stock and show customers the changes | Implemented; final independent acceptance pending | update-product.js; product-editor; catalogue and stale-stock regression |
| ADM-10 / US-ADM-10 | Mark a product unavailable | Implemented; final independent acceptance pending | update-product.js; product-editor; catalogue and stale-stock regression |
| ADM-11 / US-ADM-11 | Assign CSS, banners and icons to catalogue levels | Deferred under BA Release 2 backlog; requires scope decision Q23; not implemented | Original criteria retained; no CSS or admin graphics upload claimed |
| ADM-12 / US-ADM-12 | Reduce stock for each ordered combination | Implemented; final independent acceptance pending | orders.js; order-store.js; staff-workflow.mjs; rollback/last-unit concurrency suites |
| ADM-13 / US-ADM-13 | Save an order and its stock changes together | Implemented; final independent acceptance pending | orders.js; order-store.js; staff-workflow.mjs; rollback/last-unit concurrency suites |
| ADM-14 / US-ADM-14 | Prevent two customers buying the same last unit | Implemented; final independent acceptance pending | orders.js; order-store.js; staff-workflow.mjs; rollback/last-unit concurrency suites |
| ADM-15 / US-ADM-15 | View order numbers, items, customer details and statuses | Implemented; final independent acceptance pending | orders.js; contests.js; staff workspace; Week 7 SQLite/PostgreSQL/browser cases |
| ADM-16 / US-ADM-16 | Track orders through the seven agreed statuses | Implemented; final independent acceptance pending | orders.js; contests.js; staff workspace; Week 7 SQLite/PostgreSQL/browser cases |
| ADM-17 / US-ADM-17 | Have operational events advance orders | Implemented; final independent acceptance pending | orders.js; contests.js; staff workspace; Week 7 SQLite/PostgreSQL/browser cases |
| ADM-18 / US-ADM-18 | Record operational events instead of freely editing statuses | Implemented; final independent acceptance pending | orders.js; contests.js; staff workspace; Week 7 SQLite/PostgreSQL/browser cases |
| ADM-19 / US-ADM-19 | Use a simulated payment result | Implemented; final independent acceptance pending | orders.js; contests.js; staff workspace; Week 7 SQLite/PostgreSQL/browser cases |
| ADM-20 / US-ADM-20 | Raise and review a disputed order status | Implemented; final independent acceptance pending | orders.js; contests.js; staff workspace; Week 7 SQLite/PostgreSQL/browser cases |
| NFR-01 / US-NFR-01 | Use customer flows on phone and desktop browsers | Chromium developer coverage only; other engines, physical devices and UAT pending | Browser suite includes desktop, tablet, 375/360 px; no full cross-browser acceptance claimed |
| NFR-02 / US-NFR-02 | Have admin passwords protected as hashes | Implemented; final independent acceptance pending | admin.js salted scrypt; authentication tests |
| NFR-03 / US-NFR-03 | Have the server enforce prices, stock and permissions | Implemented; final independent acceptance pending | API routes, server validation, transactions and request/session guards; API/browser regression |

## Remaining release gates

DR-01 needs actual test-provider acceptance and email receipt. DR-02 and DR-03 have code fixes and developer browser regressions. DR-04 is a BA script clarification. Hosted accounts, quota, data cleanup, reviewed merge, backup, freeze/tag/deploy, wider browsers, UAT and product-owner sign-off remain in `Final_Release_Closure_Checklist.md`.

No row marked Implemented means accepted by QA. ADM-11, full CUS-09 and preferred partial-add remain explicitly deferred/partial. Real payments and refunds follow the BA Release 2 plan.
