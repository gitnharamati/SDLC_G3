# Week 5 — Cart and storefront follow-up

Prepared 2 December 2026. Baseline: main at 78e47cf. Retrospective mapping for BA/QA review; not historical approval.

## Weekly goal

Complete option selection, cart lines/totals/quantity/removal, admin price/stock sync and availability checks.

## Progress recorded

DEV records a persistent guest cart, size/colour choices, quantity changes, removal, CAD totals and server revalidation. Adding to cart does not reserve stock. The single search field, Filter and sort controls, improved option controls, signed-in Admin navigation, stable IDs, sign-in limits and the then-current duplicate-placement rule were also recorded.

## Testing recorded

DEV recorded 107 passing API checks, 27 PostgreSQL checks, 20 initial browser scenarios and a successful build. QA Week 5 recorded 38 cases: 32 passed and 6 not run, with no failures; it closed SG-01–09 in code and gave conditional Increment 2 acceptance. QA used Node 22 with dependency stand-ins and explicitly did not independently confirm the full Node 24, PostgreSQL or browser runs.

## Remaining work

Hosted proxy testing (OBS-13), live demo data (OBS-14), reload price notice (OBS-15) and outstanding browser/HTTP checks remained in the report. The BA demo dated 25 November also required suitable sold-out/hidden demo data and review of public demo content. Checkout/staff code was present in main but explicitly excluded from the Week 5 DEV/QA scope; it belongs to the later increment.

Week conclusion: Cart/storefront conditionally accepted; open cases and data checks still required.

## Evidence

- [Dev - Week 5 report / Omkumar_Dev_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%205%20report/Omkumar_Dev_Report.docx)
- [QA - Week 5 report / QA_Week5_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%205%20report/QA_Week5_Report.md)
- [BA - Week 5 report / Increment 2 Demo - Feedback Log.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%205%20report/Increment%202%20Demo%20-%20Feedback%20Log.docx)
- [PR 11](https://github.com/gitnharamati/SDLC_G3/pull/11) — reference only, not proof of QA approval.

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-CUS-12 — Have Add to cart enabled only after choosing all required options

Epic: EP-CUS. Requirement: CUS-12. Priority: Must. Original planned week: 5. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to have Add to cart enabled only after choosing all required options, so that I can avoid adding an incomplete item.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given a required option is missing, when I view the product, then Add to cart is disabled.
AC2: Given every required option and a valid quantity for an in-stock combination, when I finish selection, then Add to cart is enabled.
AC3: Given an out-of-stock combination, when I select it, then it cannot be added.

Dependencies: US-CUS-11

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-13 — Add a product with its chosen options and quantity

Epic: EP-CUS. Requirement: CUS-13. Priority: Must. Original planned week: 5. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to add a product with its chosen options and quantity, so that I can keep the exact item I intend to order.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given complete valid options and quantity, when I add an item, then the cart shows those options and quantity.
AC2: Given the same combination already in the cart, when I add it again, then quantities combine without exceeding available stock.

Dependencies: US-CUS-11

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-14 — See correct line totals and the cart total

Epic: EP-CUS. Requirement: CUS-14. Priority: Must. Original planned week: 5. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to see correct line totals and the cart total, so that I can know the cost of my selected items.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given two units at $24.99, when I view the line, then the line total is $49.98.
AC2: Given another item at $49.99, when the cart totals both lines, then the total is $99.97.
AC3: Given a modified price sent by the browser, when totals are calculated by the server, then the stored server price is used.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-15 — Change quantities and remove cart items

Epic: EP-CUS. Requirement: CUS-15. Priority: Must. Original planned week: 5. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to change quantities and remove cart items, so that I can update my selection before checkout.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given a cart line, when I change its valid quantity, then line and cart totals update.
AC2: Given a removed line, when the cart updates, then that line no longer contributes to the total.
AC3: Given a quantity above current stock, when I update the cart, then the quantity is refused or capped with a clear message.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-09 — Update prices and stock and show customers the changes

Epic: EP-ADM. Requirement: ADM-09. Priority: Must. Original planned week: 5. Reporting week: 5.

Status: Conditional QA acceptance

As a store admin, I want to update prices and stock and show customers the changes, so that I can keep the storefront accurate.

This week: Current prices/stock revalidated; reload price notice OBS-15 and live-data checks remained open.

Acceptance criteria:

AC1: Given an updated product price or stock quantity, when customers next load current data, then the new value is shown.
AC2: Given a stale admin stock value, when I save an edit, then it does not overwrite a newer stock change silently.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-10 — Mark a product unavailable

Epic: EP-ADM. Requirement: ADM-10. Priority: Must. Original planned week: 5. Reporting week: 5.

Status: Conditional QA acceptance

As a store admin, I want to mark a product unavailable, so that I can stop customers ordering an item I cannot supply.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given a product marked unavailable, when customers browse, then it cannot be newly added to the cart.
AC2: Given that product in an old cart, when the cart or checkout is validated, then the server prevents purchase.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-01 — Browse products by category

Epic: EP-CUS. Requirement: CUS-01. Priority: Must. Original planned week: 4. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to browse products by category, so that I can find the type of item I need.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given the shop is open, when I choose Cushions, Bed sheets or Curtains, then matching available products are listed.
AC2: Given a category is selected, when I open a product, then I can see its details.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-02 — Search for a product by name

Epic: EP-CUS. Requirement: CUS-02. Priority: Must. Original planned week: 4. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to search for a product by name, so that I can find a known product quickly.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given a matching product name, when I submit a search, then matching products appear.
AC2: Given a name with different letter case or surrounding spaces, when I search, then the same matching products appear.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-04 — Filter products by category and price

Epic: EP-CUS. Requirement: CUS-04. Priority: Must. Original planned week: 4. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to filter products by category and price, so that I can narrow the collection to suitable items.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given category selections and a price range, when I apply filters, then every result satisfies the active selections and range.
AC2: Given prices equal to the minimum or maximum, when I filter, then those products remain included.
AC3: Given filters are cleared, when the results update, then the search term is retained according to the Increment 2 specification.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-05 — See a clear message when nothing matches

Epic: EP-CUS. Requirement: CUS-05. Priority: Must. Original planned week: 4. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to see a clear message when nothing matches, so that I can understand why no products are shown.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given a search or filter with no matches, when results load, then a clear no-results message is shown.
AC2: Given no results, when I change the search or clear filters, then matching products can be displayed again.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-06 — Filter products by room

Epic: EP-CUS. Requirement: CUS-06. Priority: Should. Original planned week: 4. Reporting week: 5.

Status: Conditional QA acceptance

As a shopper, I want to filter products by room, so that I can find items for the room I am furnishing.

This week: Covered by the recorded cart/storefront increment. QA acceptance was conditional; six cases and live/browser checks remained open.

Acceptance criteria:

AC1: Given a selected room, when I apply the filter, then results belong to that room.
AC2: Given room and category filters, when both are applied, then products satisfy both groups.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-11 — See the options and stock for a product

Epic: EP-CUS. Requirement: CUS-11. Priority: Must. Original planned week: 4. Reporting week: 5.

Status: Partial option scope; QA follow-up

As a shopper, I want to see the options and stock for a product, so that I can choose a combination that is available.

This week: Size/colour selection improved. Support beyond these option types still needs proof or an approved scope change.

Acceptance criteria:

AC1: Given a product, when I open its options, then its configured option types and values are shown.
AC2: Given a selected combination, when I inspect stock, then the quantity belongs to that combination.
AC3: Given an option type other than Size or Colour, when the product is configured with it, then it can be represented and selected, or the BA records an approved scope change.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-01 — Sign in with valid admin credentials

Epic: EP-ADM. Requirement: ADM-01. Priority: Must. Original planned week: 2. Reporting week: 5.

Status: Conditional QA acceptance

As a store admin, I want to sign in with valid admin credentials, so that I can access store management tools.

This week: Signed-in navigation and sign-in-limit follow-up recorded. Hosted proxy testing OBS-13 remained open.

Acceptance criteria:

AC1: Given valid configured credentials, when I sign in, then the admin workspace opens.
AC2: Given a successful sign-in, when I navigate within the staff area, then the authenticated session is recognised.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-02 — Receive a clear refusal for invalid credentials

Epic: EP-ADM. Requirement: ADM-02. Priority: Must. Original planned week: 2. Reporting week: 5.

Status: Conditional QA acceptance

As a store admin, I want to receive a clear refusal for invalid credentials, so that I can know that access was not granted.

This week: Signed-in navigation and sign-in-limit follow-up recorded. Hosted proxy testing OBS-13 remained open.

Acceptance criteria:

AC1: Given an invalid username or password, when I sign in, then access is refused with a clear message.
AC2: Given invalid credentials, when the response is inspected, then it contains no password or session secret.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.
