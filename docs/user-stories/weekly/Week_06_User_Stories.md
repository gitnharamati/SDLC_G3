# Week 6 — Guest checkout and safe order creation

Prepared 2 December 2026 from recorded evidence. Main baseline: 78e47cf. This is a retrospective mapping, not historical approval.

## Original delivery plan

Guest checkout, required-field validation, unique order number, test-order notice, current-data checks, transactional stock and concurrency.

## Recorded work / current evidence

Main at 78e47cf includes PR 12 checkout/staff work and PR 13 QA/inventory-navigation follow-up. BA Week 6 comments, checked against main, confirm most checkout behaviour and identify ten changes/build items. The separate DEV completion package adds proposed refinements, notification adapters, two-admin contests and hierarchy tools; its application, merge and deployment are not confirmed.

## Verification evidence

No independent Week 6 QA report or Week 6 DEV report is present in this reviewed repository snapshot. The prepared completion package records developer validation of 161 API/SQLite checks, 48 PostgreSQL checks, 60 Chromium browser scenarios and a successful build. Those results concern that separate package, not proof of its presence on main or the live site.

## Carry-over and differences

BA clarifications include field wording, mobile validation, zero delivery charge, private status/payment information, configurable UAT order quota, stock edit concurrency and Toronto order dates. Email/SMS provider verification remains open. Proposed D15–D18 still need team confirmation. The new name+placement duplicate rule and pre-save review are later changes, not the earlier Week 5 rule.

Stories touched: US-CUS-19, US-CUS-20, US-CUS-21, US-CUS-22, US-CUS-23, US-ADM-12, US-ADM-13, US-ADM-14, US-ADM-15, US-ADM-16, US-ADM-17, US-ADM-18, US-ADM-19, US-ADM-09, US-NFR-03

Week conclusion: Implementation and refinements recorded; independent acceptance and exact live-release coverage pending.

## Evidence

- [BA - Week 6 report / Increment 3 Specification Order Status, Payment, Contesting & Notification.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- [BA - Week 6 report / comments 1.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/comments%201.docx)
- [BA - Week 6 report / UAT Scripts End-to-end Test Order.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/UAT%20Scripts%20End-to-end%20Test%20Order.docx)
- [PR 12](https://github.com/gitnharamati/SDLC_G3/pull/12) — reference only, not proof of QA approval.
- [PR 13](https://github.com/gitnharamati/SDLC_G3/pull/13) — reference only, not proof of QA approval.
- [PR 14](https://github.com/gitnharamati/SDLC_G3/pull/14) — reference only, not proof of QA approval.

## Stories for this delivery stage

Chapter placement follows the planned delivery stage; the recorded work above shows actual progress. Criteria are proposed for BA/QA review.

### US-CUS-19 — Check out without creating an account

As a shopper, I want to check out without creating an account, so that I can place a test order as a guest.

Priority: Must. Requirement: CUS-19. Original planned week: 6.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

- [ ] AC1: Given a valid cart and no customer account, when I open checkout, then I can enter order details.
- [ ] AC2: Given valid required details, when I submit, then no account registration is required.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-20 — See field messages for missing contact and delivery details

As a shopper, I want to see field messages for missing contact and delivery details, so that I can correct the order before submitting it.

Priority: Must. Requirement: CUS-20. Original planned week: 6.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

- [ ] AC1: Given missing required fields, when I submit checkout, then no order is created.
- [ ] AC2: Given a missing or invalid field, when validation fails, then a message appears beside that field.
- [ ] AC3: Given contact details, when I submit, then at least a valid email address or mobile number is required according to the agreed checkout specification.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-21 — Receive a unique order number

As a shopper, I want to receive a unique order number, so that I can identify my order later.

Priority: Must. Requirement: CUS-21. Original planned week: 6.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

- [ ] AC1: Given a successful checkout, when confirmation is shown, then a unique order number is present.
- [ ] AC2: Given simultaneous successful orders, when their numbers are compared, then no number is duplicated.
- [ ] AC3: Given a retry with the same checkout attempt, when the original order already exists, then it is returned without another stock deduction.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-22 — See that checkout is a test

As a shopper, I want to see that checkout is a test, so that I can understand that no real payment was taken.

Priority: Must. Requirement: CUS-22. Original planned week: 6.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

- [ ] AC1: Given a confirmed test order, when I read confirmation, then it clearly states this is a test order and no real payment was taken.
- [ ] AC2: Given the test payment flow, when it runs, then no real card charge is made.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-23 — Have my order checked against current prices, options and stock

As a shopper, I want to have my order checked against current prices, options and stock, so that I can avoid ordering from outdated browser data.

Priority: Must. Requirement: CUS-23. Original planned week: 6.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

- [ ] AC1: Given a changed price, when I submit checkout, then the server uses current data and follows the agreed price-change confirmation rule.
- [ ] AC2: Given invalid options or insufficient stock, when I submit, then the order is rejected with no partial stock change.
- [ ] AC3: Given a hidden or removed product, when I submit an old cart, then it cannot be ordered.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-12 — Reduce stock for each ordered combination

As a store admin, I want to reduce stock for each ordered combination, so that I can keep inventory aligned with accepted sales.

Priority: Must. Requirement: ADM-12. Original planned week: 6.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given an accepted order for quantity two, when the order commits, then stock for that exact combination decreases by two.
- [ ] AC2: Given a different combination, when the order commits, then its stock is unchanged.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-13 — Save an order and its stock changes together

As a store admin, I want to save an order and its stock changes together, so that I can avoid incomplete order records or stock deductions.

Priority: Must. Requirement: ADM-13. Original planned week: 6.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given failure while saving an order or a dependent row, when the transaction rolls back, then neither the order nor its stock deduction remains.
- [ ] AC2: Given successful processing, when the transaction commits, then both order records and stock changes persist.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-14 — Prevent two customers buying the same last unit

As a store admin, I want to prevent two customers buying the same last unit, so that I can avoid overselling.

Priority: Must. Requirement: ADM-14. Original planned week: 6.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given one unit and two simultaneous valid checkouts, when both compete, then only one order succeeds.
- [ ] AC2: Given that competition, when the database is checked, then stock is zero rather than negative, and only one matching purchase is stored.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

