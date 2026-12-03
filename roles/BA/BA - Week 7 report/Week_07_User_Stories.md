# Week 7 — Order lifecycle, contests and notifications

Prepared 2 December 2026. Baseline: main at 78e47cf. Retrospective mapping for BA/QA review; not historical approval.

## Weekly goal

Seven-status order lifecycle, system/operational events, simulated payment, two-admin contesting, order notifications and Increment 3 regression.

## Progress recorded

This is a forward plan. The reviewed Week 7 BA folder contains a README only; there is no Week 7 outcome report. Some lifecycle tools already exist in main and more functionality is prepared in the DEV completion package, but neither is evidence that Week 7 acceptance took place.

## Testing recorded

Required evidence is a seven-status end-to-end run, concurrent staff-event rejection, two-admin contest review, event pause/resume, real test-provider acceptance and rollback/concurrency regression. No Week 7 independent results are recorded.

## Remaining work

Configure two distinct admins and test-provider accounts. Confirm proposed policy decisions and any notification payload trade-offs. DEV mocks do not prove email/SMS delivery. The BA schedules a QA dry run for 9 December; it is a future milestone, not a completed result.

Week conclusion: Planned; no Week 7 sign-off recorded.

## Evidence

- [BA - Week 6 report / Increment 3 Specification Order Status, Payment, Contesting & Notification.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- [BA - Week 6 report / UAT Scripts End-to-end Test Order.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/UAT%20Scripts%20End-to-end%20Test%20Order.docx)
- [BA - Week 7 report / README.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%207%20report/README.md)

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-CUS-24 — Receive my order number on screen and by email or SMS

Epic: EP-CUS. Requirement: CUS-24. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Planned; no weekly outcome recorded

As a shopper, I want to receive my order number on screen and by email or SMS, so that I can keep a record of the order.

This week: Notification adapters are prepared. Real provider configuration and email/SMS verification remain pending.

Acceptance criteria:

AC1: Given an accepted order, when checkout finishes, then its number appears on screen.
AC2: Given a configured test email or SMS provider and valid contact details, when notification is processed, then the provider accepts a message containing the order number.
AC3: Given provider failure, when notification is retried, then the order remains saved and the notification state is visible to staff. Real provider evidence is required separately from mocks.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-15 — View order numbers, items, customer details and statuses

Epic: EP-ADM. Requirement: ADM-15. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Planned; no weekly outcome recorded

As a store admin, I want to view order numbers, items, customer details and statuses, so that I can manage and trace customer orders.

This week: Some related code already exists, but the Week 7 end-to-end and independent acceptance run has not been recorded.

Acceptance criteria:

AC1: Given an authenticated session, when I open the orders list and details, then the order number, items, customer details and status are available.
AC2: Given an unauthenticated request, when those staff details are requested, then private customer information is not returned.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-16 — Track orders through the seven agreed statuses

Epic: EP-ADM. Requirement: ADM-16. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Planned; no weekly outcome recorded

As a store admin, I want to track orders through the seven agreed statuses, so that I can understand each order's progress.

This week: Some related code already exists, but the Week 7 end-to-end and independent acceptance run has not been recorded.

Acceptance criteria:

AC1: Given an order, when its status is shown, then it uses Received, Paid, In assembly, Ready to ship, Handed to shipper, On its way or Delivered to customer.
AC2: Given a normal order flow, when valid events occur, then the statuses progress in the agreed order.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-17 — Have operational events advance orders

Epic: EP-ADM. Requirement: ADM-17. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Planned; no weekly outcome recorded

As a store admin, I want to have operational events advance orders, so that I can keep status changes linked to real actions.

This week: Some related code already exists, but the Week 7 end-to-end and independent acceptance run has not been recorded.

Acceptance criteria:

AC1: Given payment confirmation, when the event is processed, then Received advances to Paid.
AC2: Given the appropriate next operational event, when it is recorded, then the corresponding next status and history entry are saved.
AC3: Given an invalid or stale event, when it is submitted, then it cannot skip the agreed normal sequence.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-18 — Record operational events instead of freely editing statuses

Epic: EP-ADM. Requirement: ADM-18. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Planned; no weekly outcome recorded

As a store admin, I want to record operational events instead of freely editing statuses, so that I can keep order changes controlled and traceable.

This week: Some related code already exists, but the Week 7 end-to-end and independent acceptance run has not been recorded.

Acceptance criteria:

AC1: Given a normal order, when I use staff controls, then I record a permitted event rather than directly choosing an arbitrary status.
AC2: Given an exceptional correction, when I request it, then it goes through the contesting process.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-19 — Use a simulated payment result

Epic: EP-ADM. Requirement: ADM-19. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Planned; no weekly outcome recorded

As a store admin, I want to use a simulated payment result, so that I can test the order lifecycle without taking real money.

This week: Some related code already exists, but the Week 7 end-to-end and independent acceptance run has not been recorded.

Acceptance criteria:

AC1: Given the baseline simulator, when it succeeds, then it returns success and advances the order to Paid.
AC2: Given the later specification's configured failure scenario, when it is exercised, then failure is recorded and the order is not falsely marked Paid.
AC3: Given either scenario, when the simulator runs, then no real financial transaction occurs. BA confirmation is required where the baseline always-success rule differs from later specifications.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-20 — Raise and review a disputed order status

Epic: EP-ADM. Requirement: ADM-20. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Planned; no weekly outcome recorded

As a store admin, I want to raise and review a disputed order status, so that I can correct errors without an uncontrolled override.

This week: Two-admin contest handling is prepared separately; use distinct admins and record independent QA before acceptance.

Acceptance criteria:

AC1: Given a status correction request and reason, when I raise a contest, then the requested correction is recorded with the actor and original status.
AC2: Given two configured admin accounts, when the raiser tries to approve their own contest, then the server refuses it.
AC3: Given a valid review by the other admin, when it is approved or rejected, then the decision and history are recorded, and only approval applies the requested correction.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.
