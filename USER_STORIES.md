# User Story Backlog — Team 3 Home Décor

Version 2.0 · Prepared 2 December 2026 · Baseline snapshot: `78e47cf`

This is a separate, reviewable backlog derived from the BA's existing documents. The original two broad user stories are retained as epics and their 47 requirements are split into smaller stories with acceptance criteria. This document was prepared retrospectively for review; it is not a record of weekly story approval or completion at the time the work happened.

Business owner: Nir Haramati (BA). Implementation owner: Omkumar Patel (DEV). Verification owner: Romit Tejani (QA). BA validation of this decomposition and its criteria is pending. The original documents remain unchanged.

## Review rules

- A planned week is copied from the original delivery schedule; it is not an actual completion date.
- Each `US-CUS-xx`, `US-ADM-xx` or `US-NFR-xx` traces one-to-one to the matching existing requirement ID. There are 47 baseline stories: 39 Must and 8 Should.
- Implementation evidence, independent QA acceptance and live deployment are separate. No story is marked Done by this new document.
- Acceptance criteria below are proposed testable decompositions. Later specifications refine the baseline, but a conflict requires a recorded BA decision.
- Supplementary product and usability work is listed separately; it does not silently enlarge or replace the 47-requirement baseline.

## Source documents

- [User stories v.1](roles/BA/BA%20-%20Week%201%20report/User_Stories.docx)
- [User stories v.2](roles/BA/BA%20-%20Week%206%20report/User%20Stories%20v2.docx)
- [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx) 
- [delivery plan](roles/BA/BA%20-%20Week%201%20report/Home%20D%C3%A9cor%20Store%20Delivery%20Plan.html)
- [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- [Increment 4 specification](roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- [QA Week 5 report](roles/QA/QA%20-%20Week%205%20report/QA_Week5_Report.md)

## Epics

| Epic | User outcome | Baseline |
|---|---|---|
| EP-CUS — Customer shopping | Find a suitable product, choose options and place a guest test order. | Original User Story 1; CUS-01–24 |
| EP-ADM — Store management | Securely manage catalogue, products, stock and system-controlled orders. | Original User Story 2; ADM-01–20 |
| EP-NFR — Shared quality | Use the app safely across agreed devices with server-enforced rules. | NFR-01–03 |

## Individual weekly story documents

These pages compare the plan with the actual reports. Weeks 7–8 are forward plans, not completed work.

- [Week 1: Catalogue foundation](docs/user-stories/weekly/Week_01_User_Stories.md)
- [Week 2: Secure admin access](docs/user-stories/weekly/Week_02_User_Stories.md)
- [Week 3: Create products and control visibility](docs/user-stories/weekly/Week_03_User_Stories.md)
- [Week 4: Storefront and product management](docs/user-stories/weekly/Week_04_User_Stories.md)
- [Week 5: Cart and storefront follow-up](docs/user-stories/weekly/Week_05_User_Stories.md)
- [Week 6: Guest checkout and safe order creation](docs/user-stories/weekly/Week_06_User_Stories.md)
- [Week 7: Order lifecycle, contests and notifications](docs/user-stories/weekly/Week_07_User_Stories.md)
- [Week 8: Catalogue, optional scope and release acceptance](docs/user-stories/weekly/Week_08_User_Stories.md)

## Planned weekly delivery

| Week | Planned DEV outcome | Stories | Review evidence required |
|---|---|---|---|
| 1 | Architecture, data model and running foundation. | Foundation for all stories; NFR-03 starts. | Architecture/data model and initial test plan. |
| 2 | Admin access, password protection, hierarchy and seed data. | US-ADM-01–06; US-NFR-02 | Login/permission tests; hierarchy persistence and seed checks. |
| 3 | Product creation/editing and placement; Increment 1 fixes. | US-ADM-07–08; regression of Week 2 | Product and option tests; BA demo and QA report. |
| 4 | Browse, search, filters and product details. | US-CUS-01–06, US-CUS-10–11 | Matching/no-results tests; navigation and product demo. |
| 5 | Option gate, cart, totals, product updates and availability. | US-CUS-12–15, US-ADM-09–10 | Cart arithmetic, persistence, unavailable/stale data and regression evidence. |
| 6 | Guest checkout, validation, order number, stock transaction and concurrency. | US-CUS-19–23, US-ADM-12–14, US-NFR-03 | End-to-end checkout, rollback and two-buyers/last-unit tests. |
| 7 | Staff orders, event-driven lifecycle, test payment, contesting and notifications. | US-CUS-24, US-ADM-15–20 | Seven-status demo, two-admin review and provider integration evidence. |
| 8 | Optional catalogue, graphics, multi-add, UAT and release decision. | US-CUS-07–09, US-CUS-16–18, US-ADM-11, US-NFR-01 | Agreed optional scope; browser/device regression; UAT and go/no-go. |

NFR-01 and NFR-03 apply across increments. Week 8 is the final cross-browser pass, not the first usability check. The schedule is the BA's original plan; later scope decisions must be recorded rather than rewriting history.

## Story index

| Story | Outcome | Priority | Planned week |
|---|---|---|---|
| [US-CUS-01](#us-cus-01) | Browse products by category | Must | 4 |
| [US-CUS-02](#us-cus-02) | Search for a product by name | Must | 4 |
| [US-CUS-03](#us-cus-03) | Reach product details within three clicks from home | Must | 4 |
| [US-CUS-04](#us-cus-04) | Filter products by category and price | Must | 4 |
| [US-CUS-05](#us-cus-05) | See a clear message when nothing matches | Must | 4 |
| [US-CUS-06](#us-cus-06) | Filter products by room | Should | 4 |
| [US-CUS-07](#us-cus-07) | Browse the whole catalogue on one page | Should | 8 |
| [US-CUS-08](#us-cus-08) | See the catalogue grouped by department, category and room | Should | 8 |
| [US-CUS-09](#us-cus-09) | See graphics assigned to each catalogue level | Should | 8 |
| [US-CUS-10](#us-cus-10) | View product photos, description, material and price | Must | 4 |
| [US-CUS-11](#us-cus-11) | See the options and stock for a product | Must | 4 |
| [US-CUS-12](#us-cus-12) | Have Add to cart enabled only after choosing all required options | Must | 5 |
| [US-CUS-13](#us-cus-13) | Add a product with its chosen options and quantity | Must | 5 |
| [US-CUS-14](#us-cus-14) | See correct line totals and the cart total | Must | 5 |
| [US-CUS-15](#us-cus-15) | Change quantities and remove cart items | Must | 5 |
| [US-CUS-16](#us-cus-16) | Add several selected products in one action | Should | 8 |
| [US-CUS-17](#us-cus-17) | See required options beside each selected list item | Should | 8 |
| [US-CUS-18](#us-cus-18) | Receive clear handling of incomplete multi-item selections | Should | 8 |
| [US-CUS-19](#us-cus-19) | Check out without creating an account | Must | 6 |
| [US-CUS-20](#us-cus-20) | See field messages for missing contact and delivery details | Must | 6 |
| [US-CUS-21](#us-cus-21) | Receive a unique order number | Must | 6 |
| [US-CUS-22](#us-cus-22) | See that checkout is a test | Must | 6 |
| [US-CUS-23](#us-cus-23) | Have my order checked against current prices, options and stock | Must | 6 |
| [US-CUS-24](#us-cus-24) | Receive my order number on screen and by email or SMS | Must | 7 |
| [US-ADM-01](#us-adm-01) | Sign in with valid admin credentials | Must | 2 |
| [US-ADM-02](#us-adm-02) | Receive a clear refusal for invalid credentials | Must | 2 |
| [US-ADM-03](#us-adm-03) | Have admin pages protected by sign-in | Must | 2 |
| [US-ADM-04](#us-adm-04) | Have staff changes checked by the server | Must | 2 |
| [US-ADM-05](#us-adm-05) | Add and edit departments, categories and rooms | Must | 2 |
| [US-ADM-06](#us-adm-06) | Start with the agreed catalogue hierarchy | Must | 2 |
| [US-ADM-07](#us-adm-07) | Create products with details, photos, configurable options and combination stock | Must | 3 |
| [US-ADM-08](#us-adm-08) | Save products only with a valid department, category and room | Must | 3 |
| [US-ADM-09](#us-adm-09) | Update prices and stock and show customers the changes | Must | 5 |
| [US-ADM-10](#us-adm-10) | Mark a product unavailable | Must | 5 |
| [US-ADM-11](#us-adm-11) | Assign CSS, banners and icons to catalogue levels | Should | 8 |
| [US-ADM-12](#us-adm-12) | Reduce stock for each ordered combination | Must | 6 |
| [US-ADM-13](#us-adm-13) | Save an order and its stock changes together | Must | 6 |
| [US-ADM-14](#us-adm-14) | Prevent two customers buying the same last unit | Must | 6 |
| [US-ADM-15](#us-adm-15) | View order numbers, items, customer details and statuses | Must | 7 |
| [US-ADM-16](#us-adm-16) | Track orders through the seven agreed statuses | Must | 7 |
| [US-ADM-17](#us-adm-17) | Have operational events advance orders | Must | 7 |
| [US-ADM-18](#us-adm-18) | Record operational events instead of freely editing statuses | Must | 7 |
| [US-ADM-19](#us-adm-19) | Use a simulated payment result | Must | 7 |
| [US-ADM-20](#us-adm-20) | Raise and review a disputed order status | Must | 7 |
| [US-NFR-01](#us-nfr-01) | Use customer flows on phone and desktop browsers | Must | 1–8 |
| [US-NFR-02](#us-nfr-02) | Have admin passwords protected as hashes | Must | 2 |
| [US-NFR-03](#us-nfr-03) | Have the server enforce prices, stock and permissions | Must | 1–8 |

## Detailed stories

### US-CUS-01

As a shopper, I want to browse products by category, so that I can find the type of item I need.

- Epic: EP-CUS
- Requirement: CUS-01; original source: AC1
- Priority: Must
- Planned DEV week: 4
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given the shop is open, when I choose Cushions, Bed sheets or Curtains, then matching available products are listed.
- [ ] AC2: Given a category is selected, when I open a product, then I can see its details.


### US-CUS-02

As a shopper, I want to search for a product by name, so that I can find a known product quickly.

- Epic: EP-CUS
- Requirement: CUS-02; original source: AC1
- Priority: Must
- Planned DEV week: 4
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a matching product name, when I submit a search, then matching products appear.
- [ ] AC2: Given a name with different letter case or surrounding spaces, when I search, then the same matching products appear.


### US-CUS-03

As a shopper, I want to reach product details within three clicks from home, so that I can find product information without a long journey.

- Epic: EP-CUS
- Requirement: CUS-03; original source: AC1
- Priority: Must
- Planned DEV week: 4
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given the home page, when I use the normal category and product links, then a product detail view is reachable within three clicks.
- [ ] AC2: Given phone and desktop layouts, when I follow that path, then the same three-click limit is met.


### US-CUS-04

As a shopper, I want to filter products by category and price, so that I can narrow the collection to suitable items.

- Epic: EP-CUS
- Requirement: CUS-04; original source: AC2
- Priority: Must
- Planned DEV week: 4
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given category selections and a price range, when I apply filters, then every result satisfies the active selections and range.
- [ ] AC2: Given prices equal to the minimum or maximum, when I filter, then those products remain included.
- [ ] AC3: Given filters are cleared, when the results update, then the search term is retained according to the Increment 2 specification.


### US-CUS-05

As a shopper, I want to see a clear message when nothing matches, so that I can understand why no products are shown.

- Epic: EP-CUS
- Requirement: CUS-05; original source: AC2
- Priority: Must
- Planned DEV week: 4
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a search or filter with no matches, when results load, then a clear no-results message is shown.
- [ ] AC2: Given no results, when I change the search or clear filters, then matching products can be displayed again.


### US-CUS-06

As a shopper, I want to filter products by room, so that I can find items for the room I am furnishing.

- Epic: EP-CUS
- Requirement: CUS-06; original source: AC11
- Priority: Should
- Planned DEV week: 4
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a selected room, when I apply the filter, then results belong to that room.
- [ ] AC2: Given room and category filters, when both are applied, then products satisfy both groups.


### US-CUS-07

As a shopper, I want to browse the whole catalogue on one page, so that I can explore the complete available collection.

- Epic: EP-CUS
- Requirement: CUS-07; original source: AC12
- Priority: Should
- Planned DEV week: 8
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 4 specification](roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- Implementation evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given the catalogue link, when I open it, then the available catalogue is shown on one page.
- [ ] AC2: Given a hidden product, when I browse the public catalogue, then it is excluded.


### US-CUS-08

As a shopper, I want to see the catalogue grouped by department, category and room, so that I can understand where each product belongs.

- Epic: EP-CUS
- Requirement: CUS-08; original source: AC12
- Priority: Should
- Planned DEV week: 8
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 4 specification](roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- Implementation evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given the catalogue page, when it loads, then products are grouped under their department, category and room.
- [ ] AC2: Given products in different rooms, when I view the groups, then each product appears under its assigned placement.


### US-CUS-09

As a shopper, I want to see graphics assigned to each catalogue level, so that I can recognise the department, category or room visually.

- Epic: EP-CUS
- Requirement: CUS-09; original source: Story 2, AC12
- Priority: Should
- Planned DEV week: 8
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 4 specification](roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- Implementation evidence: Partial or deferred scope. Fixed artwork is not equivalent to admin-assigned CSS, banners and icons. BA decision and acceptance are pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given graphics assigned to a catalogue level, when I open that level, then its assigned banner, icon and styling are displayed.
- [ ] AC2: Given a missing graphic, when the page loads, then the content remains usable with an agreed fallback.


### US-CUS-10

As a shopper, I want to view product photos, description, material and price, so that I can decide whether a product suits my needs.

- Epic: EP-CUS
- Requirement: CUS-10; original source: AC3
- Priority: Must
- Planned DEV week: 4
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given an available product, when I open its details, then its photos, description, material and CAD price are displayed.
- [ ] AC2: Given no uploaded photo, when I view the product, then an appropriate fallback is shown without a broken image.


### US-CUS-11

As a shopper, I want to see the options and stock for a product, so that I can choose a combination that is available.

- Epic: EP-CUS
- Requirement: CUS-11; original source: AC3; RQ3, RQ4
- Priority: Must
- Planned DEV week: 4
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Size/Colour stock is recorded from Week 1 and refined in Week 4–5. Arbitrary configured option types beyond Size/Colour are not demonstrated; BA scope decision or implementation evidence is required.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a product, when I open its options, then its configured option types and values are shown.
- [ ] AC2: Given a selected combination, when I inspect stock, then the quantity belongs to that combination.
- [ ] AC3: Given an option type other than Size or Colour, when the product is configured with it, then it can be represented and selected, or the BA records an approved scope change.


### US-CUS-12

As a shopper, I want to have Add to cart enabled only after choosing all required options, so that I can avoid adding an incomplete item.

- Epic: EP-CUS
- Requirement: CUS-12; original source: AC10
- Priority: Must
- Planned DEV week: 5
- Dependencies: US-CUS-11
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a required option is missing, when I view the product, then Add to cart is disabled.
- [ ] AC2: Given every required option and a valid quantity for an in-stock combination, when I finish selection, then Add to cart is enabled.
- [ ] AC3: Given an out-of-stock combination, when I select it, then it cannot be added.


### US-CUS-13

As a shopper, I want to add a product with its chosen options and quantity, so that I can keep the exact item I intend to order.

- Epic: EP-CUS
- Requirement: CUS-13; original source: AC4; RQ4
- Priority: Must
- Planned DEV week: 5
- Dependencies: US-CUS-11
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given complete valid options and quantity, when I add an item, then the cart shows those options and quantity.
- [ ] AC2: Given the same combination already in the cart, when I add it again, then quantities combine without exceeding available stock.


### US-CUS-14

As a shopper, I want to see correct line totals and the cart total, so that I can know the cost of my selected items.

- Epic: EP-CUS
- Requirement: CUS-14; original source: AC4
- Priority: Must
- Planned DEV week: 5
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given two units at $24.99, when I view the line, then the line total is $49.98.
- [ ] AC2: Given another item at $49.99, when the cart totals both lines, then the total is $99.97.
- [ ] AC3: Given a modified price sent by the browser, when totals are calculated by the server, then the stored server price is used.


### US-CUS-15

As a shopper, I want to change quantities and remove cart items, so that I can update my selection before checkout.

- Epic: EP-CUS
- Requirement: CUS-15; original source: AC5
- Priority: Must
- Planned DEV week: 5
- Dependencies: None beyond the shared application and test data.
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a cart line, when I change its valid quantity, then line and cart totals update.
- [ ] AC2: Given a removed line, when the cart updates, then that line no longer contributes to the total.
- [ ] AC3: Given a quantity above current stock, when I update the cart, then the quantity is refused or capped with a clear message.


### US-CUS-16

As a shopper, I want to add several selected products in one action, so that I can build my cart with fewer repeated steps.

- Epic: EP-CUS
- Requirement: CUS-16; original source: AC13
- Priority: Should
- Planned DEV week: 8
- Dependencies: US-CUS-11
- Source: [Increment 4 specification](roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- Implementation evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given several selected products with complete options, when I choose Add selected, then all are added in one action.
- [ ] AC2: Given an item that is no longer available, when I submit, then it is not added and the result identifies the problem.


### US-CUS-17

As a shopper, I want to see required options beside each selected list item, so that I can finish my choices before a multi-item add.

- Epic: EP-CUS
- Requirement: CUS-17; original source: AC13
- Priority: Should
- Planned DEV week: 8
- Dependencies: US-CUS-11
- Source: [Increment 4 specification](roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- Implementation evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a product selected on a list, when its options are incomplete, then required option controls and guidance appear.
- [ ] AC2: Given all options chosen, when I inspect the selection, then the selected values remain visible.


### US-CUS-18

As a shopper, I want to receive clear handling of incomplete multi-item selections, so that I can know which items still need a choice.

- Epic: EP-CUS
- Requirement: CUS-18; original source: AC13
- Priority: Should
- Planned DEV week: 8
- Dependencies: US-CUS-11
- Source: [Increment 4 specification](roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- Implementation evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given any selected item has missing options, when the minimum multi-add flow is used, then Add selected remains disabled.
- [ ] AC2: Given all selected items have valid options, when I use Add selected, then all valid selected items are added.
- [ ] AC3: Given the preferred partial-add alternative is chosen instead, when only some selections are complete, then complete items are added and remaining items are listed. The BA must approve which alternative is accepted.


### US-CUS-19

As a shopper, I want to check out without creating an account, so that I can place a test order as a guest.

- Epic: EP-CUS
- Requirement: CUS-19; original source: Story statement
- Priority: Must
- Planned DEV week: 6
- Dependencies: US-CUS-13, US-CUS-14, US-CUS-15
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a valid cart and no customer account, when I open checkout, then I can enter order details.
- [ ] AC2: Given valid required details, when I submit, then no account registration is required.


### US-CUS-20

As a shopper, I want to see field messages for missing contact and delivery details, so that I can correct the order before submitting it.

- Epic: EP-CUS
- Requirement: CUS-20; original source: AC6
- Priority: Must
- Planned DEV week: 6
- Dependencies: US-CUS-13, US-CUS-14, US-CUS-15
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given missing required fields, when I submit checkout, then no order is created.
- [ ] AC2: Given a missing or invalid field, when validation fails, then a message appears beside that field.
- [ ] AC3: Given contact details, when I submit, then at least a valid email address or mobile number is required according to the agreed checkout specification.


### US-CUS-21

As a shopper, I want to receive a unique order number, so that I can identify my order later.

- Epic: EP-CUS
- Requirement: CUS-21; original source: AC7
- Priority: Must
- Planned DEV week: 6
- Dependencies: US-CUS-13, US-CUS-14, US-CUS-15
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a successful checkout, when confirmation is shown, then a unique order number is present.
- [ ] AC2: Given simultaneous successful orders, when their numbers are compared, then no number is duplicated.
- [ ] AC3: Given a retry with the same checkout attempt, when the original order already exists, then it is returned without another stock deduction.


### US-CUS-22

As a shopper, I want to see that checkout is a test, so that I can understand that no real payment was taken.

- Epic: EP-CUS
- Requirement: CUS-22; original source: AC7
- Priority: Must
- Planned DEV week: 6
- Dependencies: US-CUS-13, US-CUS-14, US-CUS-15
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a confirmed test order, when I read confirmation, then it clearly states this is a test order and no real payment was taken.
- [ ] AC2: Given the test payment flow, when it runs, then no real card charge is made.


### US-CUS-23

As a shopper, I want to have my order checked against current prices, options and stock, so that I can avoid ordering from outdated browser data.

- Epic: EP-CUS
- Requirement: CUS-23; original source: AC8; RQ3
- Priority: Must
- Planned DEV week: 6
- Dependencies: US-CUS-13, US-CUS-14, US-CUS-15
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a changed price, when I submit checkout, then the server uses current data and follows the agreed price-change confirmation rule.
- [ ] AC2: Given invalid options or insufficient stock, when I submit, then the order is rejected with no partial stock change.
- [ ] AC3: Given a hidden or removed product, when I submit an old cart, then it cannot be ordered.


### US-CUS-24

As a shopper, I want to receive my order number on screen and by email or SMS, so that I can keep a record of the order.

- Epic: EP-CUS
- Requirement: CUS-24; original source: AC7; RQ5
- Priority: Must
- Planned DEV week: 7
- Dependencies: US-CUS-13, US-CUS-14, US-CUS-15
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Provider adapters are in the DEV completion package. Actual provider configuration and end-to-end email/SMS verification remain pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given an accepted order, when checkout finishes, then its number appears on screen.
- [ ] AC2: Given a configured test email or SMS provider and valid contact details, when notification is processed, then the provider accepts a message containing the order number.
- [ ] AC3: Given provider failure, when notification is retried, then the order remains saved and the notification state is visible to staff. Real provider evidence is required separately from mocks.


### US-ADM-01

As a store admin, I want to sign in with valid admin credentials, so that I can access store management tools.

- Epic: EP-ADM
- Requirement: ADM-01; original source: AC1
- Priority: Must
- Planned DEV week: 2
- Dependencies: None beyond the shared application and test data.
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given valid configured credentials, when I sign in, then the admin workspace opens.
- [ ] AC2: Given a successful sign-in, when I navigate within the staff area, then the authenticated session is recognised.


### US-ADM-02

As a store admin, I want to receive a clear refusal for invalid credentials, so that I can know that access was not granted.

- Epic: EP-ADM
- Requirement: ADM-02; original source: AC1
- Priority: Must
- Planned DEV week: 2
- Dependencies: None beyond the shared application and test data.
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given an invalid username or password, when I sign in, then access is refused with a clear message.
- [ ] AC2: Given invalid credentials, when the response is inspected, then it contains no password or session secret.


### US-ADM-03

As a store admin, I want to have admin pages protected by sign-in, so that I can keep management information private.

- Epic: EP-ADM
- Requirement: ADM-03; original source: AC2
- Priority: Must
- Planned DEV week: 2
- Dependencies: None beyond the shared application and test data.
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given no valid admin session, when I open a staff page directly, then management data is not displayed.
- [ ] AC2: Given an expired session, when I request staff data, then sign-in is required again.


### US-ADM-04

As a store admin, I want to have staff changes checked by the server, so that I can prevent unauthorised inventory and order changes.

- Epic: EP-ADM
- Requirement: ADM-04; original source: AC2
- Priority: Must
- Planned DEV week: 2
- Dependencies: None beyond the shared application and test data.
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given no valid session, when a product, stock or staff-order write is requested directly, then the server refuses it.
- [ ] AC2: Given a valid session but a missing required request header, when a protected write is requested, then it is refused.
- [ ] AC3: Given public guest checkout, when it is used, then it follows its own validated public route. This story does not prohibit guest order creation.


### US-ADM-05

As a store admin, I want to add and edit departments, categories and rooms, so that I can maintain the catalogue structure.

- Epic: EP-ADM
- Requirement: ADM-05; original source: AC10
- Priority: Must
- Planned DEV week: 2
- Dependencies: US-ADM-01, US-ADM-04
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given valid hierarchy information, when I add a level, then it is saved under the correct parent.
- [ ] AC2: Given an existing level, when I rename it, then its ID and product relationships remain stable.
- [ ] AC3: Given an invalid parent or duplicate sibling name, when I save, then the change is rejected.


### US-ADM-06

As a store admin, I want to start with the agreed catalogue hierarchy, so that I can have a consistent launch structure.

- Epic: EP-ADM
- Requirement: ADM-06; original source: AC10
- Priority: Must
- Planned DEV week: 2
- Dependencies: US-ADM-01, US-ADM-04
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given an empty database, when seed data is created, then it contains Home Décor, the three agreed categories and five rooms under each category.
- [ ] AC2: Given an existing database, when the application restarts, then seed data is not duplicated and existing inventory is retained.


### US-ADM-07

As a store admin, I want to create products with details, photos, configurable options and combination stock, so that I can offer complete products in the shop.

- Epic: EP-ADM
- Requirement: ADM-07; original source: AC3; RQ3, RQ4
- Priority: Must
- Planned DEV week: 3
- Dependencies: US-ADM-01, US-ADM-04
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Product creation exists in the baseline. General configurable option types beyond Size/Colour need evidence or an approved scope decision. Final acceptance pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given valid product details and placement, when I confirm creation, then the product and its option combinations are saved together.
- [ ] AC2: Given uploaded photos and valid stock, when the product is published, then customers see its details, photos and combination availability.
- [ ] AC3: Given configurable option types beyond Size and Colour, when required by the original baseline, then support must be demonstrated or a BA-approved scope change recorded.


### US-ADM-08

As a store admin, I want to save products only with a valid department, category and room, so that I can keep products in the correct catalogue location.

- Epic: EP-ADM
- Requirement: ADM-08; original source: AC11
- Priority: Must
- Planned DEV week: 3
- Dependencies: US-ADM-01, US-ADM-04
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a missing hierarchy level, when I save, then creation is blocked.
- [ ] AC2: Given a room outside the chosen category or department, when I save, then the server rejects the invalid placement.


### US-ADM-09

As a store admin, I want to update prices and stock and show customers the changes, so that I can keep the storefront accurate.

- Epic: EP-ADM
- Requirement: ADM-09; original source: AC4
- Priority: Must
- Planned DEV week: 5
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given an updated product price or stock quantity, when customers next load current data, then the new value is shown.
- [ ] AC2: Given a stale admin stock value, when I save an edit, then it does not overwrite a newer stock change silently.


### US-ADM-10

As a store admin, I want to mark a product unavailable, so that I can stop customers ordering an item I cannot supply.

- Epic: EP-ADM
- Requirement: ADM-10; original source: AC5
- Priority: Must
- Planned DEV week: 5
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 2 specification](roles/BA/BA%20-%20Week%203%20report/Increment%202%20Specification%20Storefront%20%26%20Cart.docx)
- Implementation evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a product marked unavailable, when customers browse, then it cannot be newly added to the cart.
- [ ] AC2: Given that product in an old cart, when the cart or checkout is validated, then the server prevents purchase.


### US-ADM-11

As a store admin, I want to assign CSS, banners and icons to catalogue levels, so that I can control the appearance of each level.

- Epic: EP-ADM
- Requirement: ADM-11; original source: AC12
- Priority: Should
- Planned DEV week: 8
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 4 specification](roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- Implementation evidence: Partial or deferred scope. Fixed artwork is not equivalent to admin-assigned CSS, banners and icons. BA decision and acceptance are pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a selected department, category or room, when I save permitted graphics, then its CSS, banners and icon are retained.
- [ ] AC2: Given assigned graphics, when a customer visits that level, then the graphics are displayed.
- [ ] AC3: Given a proposed palette or fixed-art replacement, when that alternative is chosen, then the BA records the approved scope change rather than treating it as full original coverage.


### US-ADM-12

As a store admin, I want to reduce stock for each ordered combination, so that I can keep inventory aligned with accepted sales.

- Epic: EP-ADM
- Requirement: ADM-12; original source: AC6; RQ3
- Priority: Must
- Planned DEV week: 6
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given an accepted order for quantity two, when the order commits, then stock for that exact combination decreases by two.
- [ ] AC2: Given a different combination, when the order commits, then its stock is unchanged.


### US-ADM-13

As a store admin, I want to save an order and its stock changes together, so that I can avoid incomplete order records or stock deductions.

- Epic: EP-ADM
- Requirement: ADM-13; original source: AC6
- Priority: Must
- Planned DEV week: 6
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given failure while saving an order or a dependent row, when the transaction rolls back, then neither the order nor its stock deduction remains.
- [ ] AC2: Given successful processing, when the transaction commits, then both order records and stock changes persist.


### US-ADM-14

As a store admin, I want to prevent two customers buying the same last unit, so that I can avoid overselling.

- Epic: EP-ADM
- Requirement: ADM-14; original source: AC7; RQ3
- Priority: Must
- Planned DEV week: 6
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given one unit and two simultaneous valid checkouts, when both compete, then only one order succeeds.
- [ ] AC2: Given that competition, when the database is checked, then stock is zero rather than negative, and only one matching purchase is stored.


### US-ADM-15

As a store admin, I want to view order numbers, items, customer details and statuses, so that I can manage and trace customer orders.

- Epic: EP-ADM
- Requirement: ADM-15; original source: AC8
- Priority: Must
- Planned DEV week: 7
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given an authenticated session, when I open the orders list and details, then the order number, items, customer details and status are available.
- [ ] AC2: Given an unauthenticated request, when those staff details are requested, then private customer information is not returned.


### US-ADM-16

As a store admin, I want to track orders through the seven agreed statuses, so that I can understand each order's progress.

- Epic: EP-ADM
- Requirement: ADM-16; original source: AC8a
- Priority: Must
- Planned DEV week: 7
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given an order, when its status is shown, then it uses Received, Paid, In assembly, Ready to ship, Handed to shipper, On its way or Delivered to customer.
- [ ] AC2: Given a normal order flow, when valid events occur, then the statuses progress in the agreed order.


### US-ADM-17

As a store admin, I want to have operational events advance orders, so that I can keep status changes linked to real actions.

- Epic: EP-ADM
- Requirement: ADM-17; original source: AC8 note; RQ1
- Priority: Must
- Planned DEV week: 7
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given payment confirmation, when the event is processed, then Received advances to Paid.
- [ ] AC2: Given the appropriate next operational event, when it is recorded, then the corresponding next status and history entry are saved.
- [ ] AC3: Given an invalid or stale event, when it is submitted, then it cannot skip the agreed normal sequence.


### US-ADM-18

As a store admin, I want to record operational events instead of freely editing statuses, so that I can keep order changes controlled and traceable.

- Epic: EP-ADM
- Requirement: ADM-18; original source: Story statement + AC8 note; RQ2
- Priority: Must
- Planned DEV week: 7
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a normal order, when I use staff controls, then I record a permitted event rather than directly choosing an arbitrary status.
- [ ] AC2: Given an exceptional correction, when I request it, then it goes through the contesting process.


### US-ADM-19

As a store admin, I want to use a simulated payment result, so that I can test the order lifecycle without taking real money.

- Epic: EP-ADM
- Requirement: ADM-19; original source: AC8 note; RQ1
- Priority: Must
- Planned DEV week: 7
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given the baseline simulator, when it succeeds, then it returns success and advances the order to Paid.
- [ ] AC2: Given the later specification's configured failure scenario, when it is exercised, then failure is recorded and the order is not falsely marked Paid.
- [ ] AC3: Given either scenario, when the simulator runs, then no real financial transaction occurs. BA confirmation is required where the baseline always-success rule differs from later specifications.


### US-ADM-20

As a store admin, I want to raise and review a disputed order status, so that I can correct errors without an uncontrolled override.

- Epic: EP-ADM
- Requirement: ADM-20; original source: AC8 note; RQ2
- Priority: Must
- Planned DEV week: 7
- Dependencies: US-ADM-01, US-ADM-04
- Source: [Increment 3 specification](roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- Implementation evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given a status correction request and reason, when I raise a contest, then the requested correction is recorded with the actor and original status.
- [ ] AC2: Given two configured admin accounts, when the raiser tries to approve their own contest, then the server refuses it.
- [ ] AC3: Given a valid review by the other admin, when it is approved or rejected, then the decision and history are recorded, and only approval applies the requested correction.


### US-NFR-01

As a shopper, I want to use customer flows on phone and desktop browsers, so that I can shop on my normal device.

- Epic: EP-NFR
- Requirement: NFR-01; original source: Story 1, AC9
- Priority: Must
- Planned DEV week: 1–8
- Dependencies: None beyond the shared application and test data.
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Developer Chromium checks exist; full agreed cross-browser, device and independent QA evidence remains pending.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given agreed current desktop and phone browsers, when the end-to-end customer flow is tested, then the required controls and content are usable.
- [ ] AC2: Given narrow screen widths, when I navigate and submit forms, then required controls are not hidden or blocked.
- [ ] AC3: Given automated Chromium checks only, when readiness is reported, then other browser and physical-device coverage remains explicitly pending.


### US-NFR-02

As a store owner, I want to have admin passwords protected as hashes, so that I can reduce exposure of readable credentials.

- Epic: EP-NFR
- Requirement: NFR-02; original source: Story 2, AC9
- Priority: Must
- Planned DEV week: 2
- Dependencies: None beyond the shared application and test data.
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given configured admin credentials, when authentication data is stored or inspected, then passwords are not persisted as readable text.
- [ ] AC2: Given application logs, API responses and repository files, when inspected, then passwords and database credentials are not exposed.


### US-NFR-03

As a store owner, I want to have the server enforce prices, stock and permissions, so that I can prevent browser manipulation affecting orders or inventory.

- Epic: EP-NFR
- Requirement: NFR-03; original source: Story 1 AC8; Story 2 AC2, AC5
- Priority: Must
- Planned DEV week: 1–8
- Dependencies: None beyond the shared application and test data.
- Source: [requirements baseline](roles/BA/BA%20-%20Week%201%20report/Requirements_List.docx)
- Implementation evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.
- QA acceptance: pending confirmation against the reviewed release.
- BA acceptance: pending review.

Acceptance criteria:

- [ ] AC1: Given modified browser price, stock or role values, when a request reaches the server, then trusted server data and permission checks determine the result.
- [ ] AC2: Given invalid or stale data, when validation fails, then no unauthorised or partial write occurs.


## Supplementary stories from later feedback

These are proposed linked stories, not additional items in the original count of 47. Their exact delivery dates and acceptance require confirmation from the relevant PR and QA evidence.

### SUP-01 — Product identity

As a store admin, I want duplicate checking to use name, department, category and room, so that I can use the same name in a different placement without duplicating the same entry.

- Priority: proposed Must. Links: US-ADM-07, US-ADM-08. Source: later BA feedback and PR 14.
- [ ] The same trimmed, case-insensitive name in the same valid placement is rejected on create and rename.
- [ ] The same name in a different valid placement is allowed.
- [ ] Editing a name retains the product ID, variant links and order history.
- [ ] Existing duplicates are retained unless a separate approved cleanup is performed.
- Evidence: PR 14 / DEV completion package; merge, deployment and QA acceptance not confirmed here.

### SUP-02 — Review before product creation

As a store admin, I want to review an eligible product before confirming it, so that I can correct mistakes before it is saved.

- Priority: proposed Must. Links: US-ADM-07, US-ADM-08. Source: BA confirmation-function request and PR 14.
- [ ] Review checks required fields, valid placement, photos, options, stock and duplicate identity without inserting a product.
- [ ] I can return to edit the draft or explicitly confirm saving it.
- [ ] The final save repeats server validation and duplicate checks, including concurrent submissions.
- Evidence: PR 14 / DEV completion package; QA and deployment confirmation pending.

### SUP-03 — Safe product deletion

As a store admin, I want an explicit delete confirmation and safe restrictions, so that I do not remove the wrong product or damage order history.

- Priority: proposed Must. Links: US-ADM-04, US-ADM-07. Evidence references: PR 6, later order-reference safeguards.
- [ ] Cancel leaves the product and dependent data unchanged.
- [ ] Confirmation deletes only the selected eligible product and its dependent records atomically.
- [ ] A product referenced by an order cannot be deleted and receives a clear message.
- Acceptance: requires current QA evidence; a merged PR alone is not sign-off.

### SUP-04 — Inventory adjustment navigation

As a store admin, I want Adjust to take me to its form and return me to my list position afterwards, so that I can update several stock lines without losing my place.

- Priority: proposed Must. Link: US-ADM-09. Source: BA feedback and PR 13.
- [ ] Adjust scrolls to the form and focuses the quantity control.
- [ ] Save or Cancel returns to the originating list position with a usable fallback if the row is no longer visible.
- [ ] A failed save retains the draft and shows the error instead of pretending the adjustment succeeded.
- Evidence: PR 13 is present in baseline main; current independent retest pending confirmation.

### SUP-05 — Clear search and page navigation

As a shopper, I want one search field and clear navigation feedback, so that I can find products without duplicate controls or persistent overlays.

- Priority: proposed Should. Links: US-CUS-02, US-CUS-03, US-NFR-01. Source: later storefront feedback.
- [ ] There is one search entry point and an empty/whitespace-only search does not execute a catalogue query.
- [ ] Search guidance can be dismissed and automatically disappears after the agreed interval without moving page content.
- [ ] Explore the collection reaches the products; Back to top works without covering other actions and respects reduced motion.
- Acceptance: confirm on the current desktop and phone layouts.

## Decisions and gaps requiring BA/QA confirmation

| Item | Gap or decision | Owner |
|---|---|---|
| General option types | Original CUS-11/ADM-07 require configurable types; Size/Colour support alone is not full original coverage. Demonstrate general support or approve a scope amendment. | BA and DEV |
| Graphics | Fixed artwork/palette does not fully satisfy admin-assigned CSS, banners and icons. Later Increment 4 proposes deferral/alternative graphics; record the decision. | BA |
| Multi-add | Minimum disabled-until-complete behaviour is allowed by CUS-18; preferred partial-add is a separate alternative, not a mandatory second implementation. | BA and QA |
| Payment simulation | Original rule is always-success; later specification describes retry/failure scenarios. Confirm the accepted test configuration. | BA |
| Public checkout permissions | ADM-04 protects staff writes; it must not prohibit validated guest checkout. | BA and QA |
| Notifications | Actual test-provider accounts and recipient policy are required. Mock HTTP checks do not prove provider acceptance or delivery. | BA, DEV and QA |
| Acceptance evidence | Week 5 QA reports 32/38 cases pass and six not run; its recommendation is conditional and excludes later checkout/staff scope. Close remaining checks on the actual release. | QA |
| New package | Prepared DEV completion changes must be committed, reviewed and deployed before they are described as live. | DEV and QA |

## Definition of Ready

A story is ready when the BA confirms the user outcome, priority, acceptance criteria, dependencies, scope decisions and test data. DEV and QA understand the expected behaviour and unresolved questions are recorded.

## Definition of Done

A story is Done only when the agreed criteria pass on an identified build, relevant automated and manual checks have evidence, QA has reviewed the results, blocking defects are resolved, the BA accepts the outcome and the delivery/deployment state is recorded. Passing DEV tests, merging a PR or showing one successful demo is not sufficient by itself.

## How to record progress

Maintain the CSV beside this file with the reviewed commit, PR, test-case IDs, test-result links, QA decision, BA decision and deployment evidence as the team collects them. Use Backlog → Ready → In development → Ready for QA → In QA → Ready for BA acceptance → Done. Use Blocked with a reason when a dependency prevents progress. Record actual dates separately from planned weeks. Do not enter a retrospective completion percentage without accepted-story evidence.
