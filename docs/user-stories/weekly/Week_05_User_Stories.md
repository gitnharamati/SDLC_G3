# Week 5 — Cart and storefront follow-up

Prepared 2 December 2026 from recorded evidence. Main baseline: 78e47cf. This is a retrospective mapping, not historical approval.

## Original delivery plan

Complete option selection, cart lines/totals/quantity/removal, admin price/stock sync and availability checks.

## Recorded work / current evidence

DEV records a persistent guest cart, size/colour choices, quantity changes, removal, CAD totals and server revalidation. Adding to cart does not reserve stock. The single search field, Filter and sort controls, improved option controls, signed-in Admin navigation, stable IDs, sign-in limits and the then-current duplicate-placement rule were also recorded.

## Verification evidence

DEV recorded 107 passing API checks, 27 PostgreSQL checks, 20 initial browser scenarios and a successful build. QA Week 5 recorded 38 cases: 32 passed and 6 not run, with no failures; it closed SG-01–09 in code and gave conditional Increment 2 acceptance. QA used Node 22 with dependency stand-ins and explicitly did not independently confirm the full Node 24, PostgreSQL or browser runs.

## Carry-over and differences

Hosted proxy testing (OBS-13), live demo data (OBS-14), reload price notice (OBS-15) and outstanding browser/HTTP checks remained in the report. The BA demo dated 25 November also required suitable sold-out/hidden demo data and review of public demo content. Checkout/staff code was present in main but explicitly excluded from the Week 5 DEV/QA scope; it belongs to the later increment.

Stories touched: US-CUS-01, US-CUS-02, US-CUS-04, US-CUS-05, US-CUS-06, US-CUS-11, US-CUS-12, US-CUS-13, US-CUS-14, US-CUS-15, US-ADM-09, US-ADM-10, US-ADM-01, US-ADM-02

Week conclusion: Cart/storefront conditionally accepted; open cases and data checks still required.

## Evidence

- [Dev - Week 5 report / Omkumar_Dev_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%205%20report/Omkumar_Dev_Report.docx)
- [QA - Week 5 report / QA_Week5_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%205%20report/QA_Week5_Report.md)
- [BA - Week 5 report / Increment 2 Demo - Feedback Log.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%205%20report/Increment%202%20Demo%20-%20Feedback%20Log.docx)
- [PR 11](https://github.com/gitnharamati/SDLC_G3/pull/11) — reference only, not proof of QA approval.

## Stories for this delivery stage

Chapter placement follows the planned delivery stage; the recorded work above shows actual progress. Criteria are proposed for BA/QA review.

### US-CUS-12 — Have Add to cart enabled only after choosing all required options

As a shopper, I want to have Add to cart enabled only after choosing all required options, so that I can avoid adding an incomplete item.

Priority: Must. Requirement: CUS-12. Original planned week: 5.

Dependencies: US-CUS-11

- [ ] AC1: Given a required option is missing, when I view the product, then Add to cart is disabled.
- [ ] AC2: Given every required option and a valid quantity for an in-stock combination, when I finish selection, then Add to cart is enabled.
- [ ] AC3: Given an out-of-stock combination, when I select it, then it cannot be added.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-13 — Add a product with its chosen options and quantity

As a shopper, I want to add a product with its chosen options and quantity, so that I can keep the exact item I intend to order.

Priority: Must. Requirement: CUS-13. Original planned week: 5.

Dependencies: US-CUS-11

- [ ] AC1: Given complete valid options and quantity, when I add an item, then the cart shows those options and quantity.
- [ ] AC2: Given the same combination already in the cart, when I add it again, then quantities combine without exceeding available stock.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-14 — See correct line totals and the cart total

As a shopper, I want to see correct line totals and the cart total, so that I can know the cost of my selected items.

Priority: Must. Requirement: CUS-14. Original planned week: 5.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given two units at $24.99, when I view the line, then the line total is $49.98.
- [ ] AC2: Given another item at $49.99, when the cart totals both lines, then the total is $99.97.
- [ ] AC3: Given a modified price sent by the browser, when totals are calculated by the server, then the stored server price is used.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-15 — Change quantities and remove cart items

As a shopper, I want to change quantities and remove cart items, so that I can update my selection before checkout.

Priority: Must. Requirement: CUS-15. Original planned week: 5.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given a cart line, when I change its valid quantity, then line and cart totals update.
- [ ] AC2: Given a removed line, when the cart updates, then that line no longer contributes to the total.
- [ ] AC3: Given a quantity above current stock, when I update the cart, then the quantity is refused or capped with a clear message.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-09 — Update prices and stock and show customers the changes

As a store admin, I want to update prices and stock and show customers the changes, so that I can keep the storefront accurate.

Priority: Must. Requirement: ADM-09. Original planned week: 5.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given an updated product price or stock quantity, when customers next load current data, then the new value is shown.
- [ ] AC2: Given a stale admin stock value, when I save an edit, then it does not overwrite a newer stock change silently.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-10 — Mark a product unavailable

As a store admin, I want to mark a product unavailable, so that I can stop customers ordering an item I cannot supply.

Priority: Must. Requirement: ADM-10. Original planned week: 5.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given a product marked unavailable, when customers browse, then it cannot be newly added to the cart.
- [ ] AC2: Given that product in an old cart, when the cart or checkout is validated, then the server prevents purchase.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

