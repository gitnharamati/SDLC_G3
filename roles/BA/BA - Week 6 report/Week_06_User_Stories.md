# Week 6 — Guest checkout and safe order creation

Prepared 2 December 2026. Baseline: main at 78e47cf. Retrospective mapping for BA/QA review; not historical approval.

## Weekly goal

Guest checkout, required-field validation, unique order number, test-order notice, current-data checks, transactional stock and concurrency.

## Progress recorded

Main at 78e47cf includes PR 12 checkout/staff work and PR 13 QA/inventory-navigation follow-up. BA Week 6 comments, checked against main, confirm most checkout behaviour and identify ten changes/build items. The separate DEV completion package adds proposed refinements, notification adapters, two-admin contests and hierarchy tools; its application, merge and deployment are not confirmed.

## Testing recorded

No independent Week 6 QA report or Week 6 DEV report is present in this reviewed repository snapshot. The prepared completion package records developer validation of 161 API/SQLite checks, 48 PostgreSQL checks, 60 Chromium browser scenarios and a successful build. Those results concern that separate package, not proof of its presence on main or the live site.

## Remaining work

BA clarifications include field wording, mobile validation, zero delivery charge, private status/payment information, configurable UAT order quota, stock edit concurrency and Toronto order dates. Email/SMS provider verification remains open. Proposed D15–D18 still need team confirmation. The new name+placement duplicate rule and pre-save review are later changes, not the earlier Week 5 rule.

Week conclusion: Implementation and refinements recorded; independent acceptance and exact live-release coverage pending.

## Evidence

- [BA - Week 6 report / Increment 3 Specification Order Status, Payment, Contesting & Notification.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- [BA - Week 6 report / comments 1.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/comments%201.docx)
- [BA - Week 6 report / UAT Scripts End-to-end Test Order.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/UAT%20Scripts%20End-to-end%20Test%20Order.docx)
- [PR 12](https://github.com/gitnharamati/SDLC_G3/pull/12) — reference only, not proof of QA approval.
- [PR 13](https://github.com/gitnharamati/SDLC_G3/pull/13) — reference only, not proof of QA approval.
- [PR 14](https://github.com/gitnharamati/SDLC_G3/pull/14) — reference only, not proof of QA approval.

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-CUS-19 — Check out without creating an account

Epic: EP-CUS. Requirement: CUS-19. Priority: Must. Original planned week: 6. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a shopper, I want to check out without creating an account, so that I can place a test order as a guest.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given a valid cart and no customer account, when I open checkout, then I can enter order details.
AC2: Given valid required details, when I submit, then no account registration is required.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-20 — See field messages for missing contact and delivery details

Epic: EP-CUS. Requirement: CUS-20. Priority: Must. Original planned week: 6. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a shopper, I want to see field messages for missing contact and delivery details, so that I can correct the order before submitting it.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given missing required fields, when I submit checkout, then no order is created.
AC2: Given a missing or invalid field, when validation fails, then a message appears beside that field.
AC3: Given contact details, when I submit, then at least a valid email address or mobile number is required according to the agreed checkout specification.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-21 — Receive a unique order number

Epic: EP-CUS. Requirement: CUS-21. Priority: Must. Original planned week: 6. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a shopper, I want to receive a unique order number, so that I can identify my order later.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given a successful checkout, when confirmation is shown, then a unique order number is present.
AC2: Given simultaneous successful orders, when their numbers are compared, then no number is duplicated.
AC3: Given a retry with the same checkout attempt, when the original order already exists, then it is returned without another stock deduction.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-22 — See that checkout is a test

Epic: EP-CUS. Requirement: CUS-22. Priority: Must. Original planned week: 6. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a shopper, I want to see that checkout is a test, so that I can understand that no real payment was taken.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given a confirmed test order, when I read confirmation, then it clearly states this is a test order and no real payment was taken.
AC2: Given the test payment flow, when it runs, then no real card charge is made.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-23 — Have my order checked against current prices, options and stock

Epic: EP-CUS. Requirement: CUS-23. Priority: Must. Original planned week: 6. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a shopper, I want to have my order checked against current prices, options and stock, so that I can avoid ordering from outdated browser data.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given a changed price, when I submit checkout, then the server uses current data and follows the agreed price-change confirmation rule.
AC2: Given invalid options or insufficient stock, when I submit, then the order is rejected with no partial stock change.
AC3: Given a hidden or removed product, when I submit an old cart, then it cannot be ordered.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-12 — Reduce stock for each ordered combination

Epic: EP-ADM. Requirement: ADM-12. Priority: Must. Original planned week: 6. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to reduce stock for each ordered combination, so that I can keep inventory aligned with accepted sales.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given an accepted order for quantity two, when the order commits, then stock for that exact combination decreases by two.
AC2: Given a different combination, when the order commits, then its stock is unchanged.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-13 — Save an order and its stock changes together

Epic: EP-ADM. Requirement: ADM-13. Priority: Must. Original planned week: 6. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to save an order and its stock changes together, so that I can avoid incomplete order records or stock deductions.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given failure while saving an order or a dependent row, when the transaction rolls back, then neither the order nor its stock deduction remains.
AC2: Given successful processing, when the transaction commits, then both order records and stock changes persist.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-14 — Prevent two customers buying the same last unit

Epic: EP-ADM. Requirement: ADM-14. Priority: Must. Original planned week: 6. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to prevent two customers buying the same last unit, so that I can avoid overselling.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given one unit and two simultaneous valid checkouts, when both compete, then only one order succeeds.
AC2: Given that competition, when the database is checked, then stock is zero rather than negative, and only one matching purchase is stored.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-15 — View order numbers, items, customer details and statuses

Epic: EP-ADM. Requirement: ADM-15. Priority: Must. Original planned week: 7. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to view order numbers, items, customer details and statuses, so that I can manage and trace customer orders.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given an authenticated session, when I open the orders list and details, then the order number, items, customer details and status are available.
AC2: Given an unauthenticated request, when those staff details are requested, then private customer information is not returned.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-16 — Track orders through the seven agreed statuses

Epic: EP-ADM. Requirement: ADM-16. Priority: Must. Original planned week: 7. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to track orders through the seven agreed statuses, so that I can understand each order's progress.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given an order, when its status is shown, then it uses Received, Paid, In assembly, Ready to ship, Handed to shipper, On its way or Delivered to customer.
AC2: Given a normal order flow, when valid events occur, then the statuses progress in the agreed order.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-17 — Have operational events advance orders

Epic: EP-ADM. Requirement: ADM-17. Priority: Must. Original planned week: 7. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to have operational events advance orders, so that I can keep status changes linked to real actions.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given payment confirmation, when the event is processed, then Received advances to Paid.
AC2: Given the appropriate next operational event, when it is recorded, then the corresponding next status and history entry are saved.
AC3: Given an invalid or stale event, when it is submitted, then it cannot skip the agreed normal sequence.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-18 — Record operational events instead of freely editing statuses

Epic: EP-ADM. Requirement: ADM-18. Priority: Must. Original planned week: 7. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to record operational events instead of freely editing statuses, so that I can keep order changes controlled and traceable.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given a normal order, when I use staff controls, then I record a permitted event rather than directly choosing an arbitrary status.
AC2: Given an exceptional correction, when I request it, then it goes through the contesting process.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-19 — Use a simulated payment result

Epic: EP-ADM. Requirement: ADM-19. Priority: Must. Original planned week: 7. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to use a simulated payment result, so that I can test the order lifecycle without taking real money.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given the baseline simulator, when it succeeds, then it returns success and advances the order to Paid.
AC2: Given the later specification's configured failure scenario, when it is exercised, then failure is recorded and the order is not falsely marked Paid.
AC3: Given either scenario, when the simulator runs, then no real financial transaction occurs. BA confirmation is required where the baseline always-success rule differs from later specifications.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-09 — Update prices and stock and show customers the changes

Epic: EP-ADM. Requirement: ADM-09. Priority: Must. Original planned week: 5. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store admin, I want to update prices and stock and show customers the changes, so that I can keep the storefront accurate.

This week: Stock edit concurrency refinement is in the separate prepared package; application, deployment and independent QA are unconfirmed.

Acceptance criteria:

AC1: Given an updated product price or stock quantity, when customers next load current data, then the new value is shown.
AC2: Given a stale admin stock value, when I save an edit, then it does not overwrite a newer stock change silently.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-NFR-03 — Have the server enforce prices, stock and permissions

Epic: EP-NFR. Requirement: NFR-03. Priority: Must. Original planned week: 1–8. Reporting week: 6.

Status: Code recorded; independent acceptance pending

As a store owner, I want to have the server enforce prices, stock and permissions, so that I can prevent browser manipulation affecting orders or inventory.

This week: Checkout/staff code exists in reviewed main; later refinements are in a separate prepared package. Developer test totals are not independent QA sign-off.

Acceptance criteria:

AC1: Given modified browser price, stock or role values, when a request reaches the server, then trusted server data and permission checks determine the result.
AC2: Given invalid or stale data, when validation fails, then no unauthorised or partial write occurs.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.
