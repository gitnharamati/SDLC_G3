# Week 7 — Order lifecycle, contests and notifications

Prepared 2 December 2026 from recorded evidence. Main baseline: 78e47cf. This is a retrospective mapping, not historical approval.

## Original delivery plan

Seven-status order lifecycle, system/operational events, simulated payment, two-admin contesting, order notifications and Increment 3 regression.

## Recorded work / current evidence

This is a forward plan. The reviewed Week 7 BA folder contains a README only; there is no Week 7 outcome report. Some lifecycle tools already exist in main and more functionality is prepared in the DEV completion package, but neither is evidence that Week 7 acceptance took place.

## Verification evidence

Required evidence is a seven-status end-to-end run, concurrent staff-event rejection, two-admin contest review, event pause/resume, real test-provider acceptance and rollback/concurrency regression. No Week 7 independent results are recorded.

## Carry-over and differences

Configure two distinct admins and test-provider accounts. Confirm proposed policy decisions and any notification payload trade-offs. DEV mocks do not prove email/SMS delivery. The BA schedules a QA dry run for 9 December; it is a future milestone, not a completed result.

Stories touched: No outcome report yet.

Week conclusion: Planned; no Week 7 sign-off recorded.

## Evidence

- [BA - Week 6 report / Increment 3 Specification Order Status, Payment, Contesting & Notification.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- [BA - Week 6 report / UAT Scripts End-to-end Test Order.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/UAT%20Scripts%20End-to-end%20Test%20Order.docx)
- [BA - Week 7 report / README.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%207%20report/README.md)

## Stories for this delivery stage

Chapter placement follows the planned delivery stage; the recorded work above shows actual progress. Criteria are proposed for BA/QA review.

### US-CUS-24 — Receive my order number on screen and by email or SMS

As a shopper, I want to receive my order number on screen and by email or SMS, so that I can keep a record of the order.

Priority: Must. Requirement: CUS-24. Original planned week: 7.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

- [ ] AC1: Given an accepted order, when checkout finishes, then its number appears on screen.
- [ ] AC2: Given a configured test email or SMS provider and valid contact details, when notification is processed, then the provider accepts a message containing the order number.
- [ ] AC3: Given provider failure, when notification is retried, then the order remains saved and the notification state is visible to staff. Real provider evidence is required separately from mocks.

Current evidence: Provider adapters are in the DEV completion package. Actual provider configuration and end-to-end email/SMS verification remain pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-15 — View order numbers, items, customer details and statuses

As a store admin, I want to view order numbers, items, customer details and statuses, so that I can manage and trace customer orders.

Priority: Must. Requirement: ADM-15. Original planned week: 7.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given an authenticated session, when I open the orders list and details, then the order number, items, customer details and status are available.
- [ ] AC2: Given an unauthenticated request, when those staff details are requested, then private customer information is not returned.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-16 — Track orders through the seven agreed statuses

As a store admin, I want to track orders through the seven agreed statuses, so that I can understand each order's progress.

Priority: Must. Requirement: ADM-16. Original planned week: 7.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given an order, when its status is shown, then it uses Received, Paid, In assembly, Ready to ship, Handed to shipper, On its way or Delivered to customer.
- [ ] AC2: Given a normal order flow, when valid events occur, then the statuses progress in the agreed order.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-17 — Have operational events advance orders

As a store admin, I want to have operational events advance orders, so that I can keep status changes linked to real actions.

Priority: Must. Requirement: ADM-17. Original planned week: 7.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given payment confirmation, when the event is processed, then Received advances to Paid.
- [ ] AC2: Given the appropriate next operational event, when it is recorded, then the corresponding next status and history entry are saved.
- [ ] AC3: Given an invalid or stale event, when it is submitted, then it cannot skip the agreed normal sequence.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-18 — Record operational events instead of freely editing statuses

As a store admin, I want to record operational events instead of freely editing statuses, so that I can keep order changes controlled and traceable.

Priority: Must. Requirement: ADM-18. Original planned week: 7.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given a normal order, when I use staff controls, then I record a permitted event rather than directly choosing an arbitrary status.
- [ ] AC2: Given an exceptional correction, when I request it, then it goes through the contesting process.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-19 — Use a simulated payment result

As a store admin, I want to use a simulated payment result, so that I can test the order lifecycle without taking real money.

Priority: Must. Requirement: ADM-19. Original planned week: 7.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given the baseline simulator, when it succeeds, then it returns success and advances the order to Paid.
- [ ] AC2: Given the later specification's configured failure scenario, when it is exercised, then failure is recorded and the order is not falsely marked Paid.
- [ ] AC3: Given either scenario, when the simulator runs, then no real financial transaction occurs. BA confirmation is required where the baseline always-success rule differs from later specifications.

Current evidence: Checkout/order implementation exists in the baseline; Week 5 QA explicitly excludes this later scope. Independent Increment 3 acceptance remains pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-20 — Raise and review a disputed order status

As a store admin, I want to raise and review a disputed order status, so that I can correct errors without an uncontrolled override.

Priority: Must. Requirement: ADM-20. Original planned week: 7.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given a status correction request and reason, when I raise a contest, then the requested correction is recorded with the actor and original status.
- [ ] AC2: Given two configured admin accounts, when the raiser tries to approve their own contest, then the server refuses it.
- [ ] AC3: Given a valid review by the other admin, when it is approved or rejected, then the decision and history are recorded, and only approval applies the requested correction.

Current evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.

Acceptance: pending BA criteria review and QA confirmation.

