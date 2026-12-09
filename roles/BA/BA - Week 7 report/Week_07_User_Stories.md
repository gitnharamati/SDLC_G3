# Week 7 — Order lifecycle, contests and notifications

Updated 9 December 2026 against the BA Week 7 readiness pack and main at 7fcae7f. These statuses describe the supplied feature-branch package, not the deployed site or QA approval.

## Weekly goal

Seven-status order lifecycle, system/operational events, simulated payment, two-admin contesting, order notifications and Increment 3 regression.

## Progress recorded

The package implements the seven Week 7 stories. Order access, lifecycle, events, simulated payment and two-admin contests have developer test evidence. CUS-24 has queue and provider-adapter tests; actual test-provider acceptance remains pending. The BA Week 7 readiness pack, guide, release-note draft and demo are now included.

## Testing recorded

Developer verification: 173 API/SQLite tests, 59 PostgreSQL tests, 58 Chromium scenarios and the Angular build passed. Named story tests cover E1–E7, stale events, two-admin review, pause/resume, rollback, concurrency and notification retries. Provider contracts use mocks. Independent QA and real provider evidence remain pending.

## Remaining work

Configure two admins and test providers on the agreed host; set CHECKOUT_ORDERS_PER_WINDOW to 50 for UAT. QA must independently run the stories and capture provider acceptance. Freeze/tag/deploy is planned for 13 December; UAT is planned for 14–17 December. Neither activity is marked complete.

Week conclusion: code prepared and developer checked; independent QA, hosted setup and acceptance pending.

## Evidence

- [BA - Week 6 report / Increment 3 Specification Order Status, Payment, Contesting & Notification.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/Increment%203%20Specification%20Order%20Status%2C%20Payment%2C%20Contesting%20%26%20Notification.docx)
- [BA - Week 6 report / UAT Scripts End-to-end Test Order.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/UAT%20Scripts%20End-to-end%20Test%20Order.docx)
- [BA - Week 7 report / README.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%207%20report/README.md)

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-CUS-24 — Receive my order number on screen and by email or SMS

Epic: EP-CUS. Requirement: CUS-24. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Partial verification; provider acceptance and QA pending

As a shopper, I want to receive my order number on screen and by email or SMS, so that I can keep a record of the order.

This week: Durable email-first/SMS-only queue, four total attempts, retry history and staff visibility are implemented and mock-tested. AC1 is developer checked. AC2 needs real provider acceptance; AC3 has developer tests but needs QA confirmation. The full story remains partially verified.

Acceptance criteria:

AC1: Given an accepted order, when checkout finishes, then its number appears on screen.
AC2: Given a configured test email or SMS provider and valid contact details, when notification is processed, then the provider accepts a message containing the order number.
AC3: Given provider failure, when notification is retried, then the order remains saved and the notification state is visible to staff. Real provider evidence is required separately from mocks.

Dependencies: US-CUS-13, US-CUS-14, US-CUS-15

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-15 — View order numbers, items, customer details and statuses

Epic: EP-ADM. Requirement: ADM-15. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Ready for QA; developer checks passed

As a store admin, I want to view order numbers, items, customer details and statuses, so that I can manage and trace customer orders.

This week: Implemented in the supplied package and covered by developer API/browser checks. Independent QA acceptance remains pending; see the Week 7 requirements coverage checklist for code and test references.

Acceptance criteria:

AC1: Given an authenticated session, when I open the orders list and details, then the order number, items, customer details and status are available.
AC2: Given an unauthenticated request, when those staff details are requested, then private customer information is not returned.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-16 — Track orders through the seven agreed statuses

Epic: EP-ADM. Requirement: ADM-16. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Ready for QA; developer checks passed

As a store admin, I want to track orders through the seven agreed statuses, so that I can understand each order's progress.

This week: Implemented in the supplied package and covered by developer API/browser checks. Independent QA acceptance remains pending; see the Week 7 requirements coverage checklist for code and test references.

Acceptance criteria:

AC1: Given an order, when its status is shown, then it uses Received, Paid, In assembly, Ready to ship, Handed to shipper, On its way or Delivered to customer.
AC2: Given a normal order flow, when valid events occur, then the statuses progress in the agreed order.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-17 — Have operational events advance orders

Epic: EP-ADM. Requirement: ADM-17. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Ready for QA; developer checks passed

As a store admin, I want to have operational events advance orders, so that I can keep status changes linked to real actions.

This week: Implemented in the supplied package and covered by developer API/browser checks. Independent QA acceptance remains pending; see the Week 7 requirements coverage checklist for code and test references.

Acceptance criteria:

AC1: Given payment confirmation, when the event is processed, then Received advances to Paid.
AC2: Given the appropriate next operational event, when it is recorded, then the corresponding next status and history entry are saved.
AC3: Given an invalid or stale event, when it is submitted, then it cannot skip the agreed normal sequence.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-18 — Record operational events instead of freely editing statuses

Epic: EP-ADM. Requirement: ADM-18. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Ready for QA; developer checks passed

As a store admin, I want to record operational events instead of freely editing statuses, so that I can keep order changes controlled and traceable.

This week: Implemented in the supplied package and covered by developer API/browser checks. Independent QA acceptance remains pending; see the Week 7 requirements coverage checklist for code and test references.

Acceptance criteria:

AC1: Given a normal order, when I use staff controls, then I record a permitted event rather than directly choosing an arbitrary status.
AC2: Given an exceptional correction, when I request it, then it goes through the contesting process.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-19 — Use a simulated payment result

Epic: EP-ADM. Requirement: ADM-19. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Ready for QA; developer checks passed

As a store admin, I want to use a simulated payment result, so that I can test the order lifecycle without taking real money.

This week: Implemented in the supplied package and covered by developer API/browser checks. Independent QA acceptance remains pending; see the Week 7 requirements coverage checklist for code and test references.

Acceptance criteria:

AC1: Given the baseline simulator, when it succeeds, then it returns success and advances the order to Paid.
AC2: Given the later specification's configured failure scenario, when it is exercised, then failure is recorded and the order is not falsely marked Paid.
AC3: Given either scenario, when the simulator runs, then no real financial transaction occurs. BA confirmation is required where the baseline always-success rule differs from later specifications.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-20 — Raise and review a disputed order status

Epic: EP-ADM. Requirement: ADM-20. Priority: Must. Original planned week: 7. Reporting week: 7.

Status: Ready for QA; developer checks passed

As a store admin, I want to raise and review a disputed order status, so that I can correct errors without an uncontrolled override.

This week: Two-admin review, self-review prevention, pause/resume, withdrawal, atomic approval and retained history are implemented. SQLite/PostgreSQL and browser checks passed. Hosted accounts and independent QA acceptance remain pending.

Acceptance criteria:

AC1: Given a status correction request and reason, when I raise a contest, then the requested correction is recorded with the actor and original status.
AC2: Given two configured admin accounts, when the raiser tries to approve their own contest, then the server refuses it.
AC3: Given a valid review by the other admin, when it is approved or rejected, then the decision and history are recorded, and only approval applies the requested correction.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

## Current verification map

See [Week 7 requirements coverage](../../../docs/Week_7_Requirements_Coverage.md) for all seven story IDs, acceptance criteria, code files, test evidence and the BA readiness actions. Historical combined reports retain their original dated snapshots. No approval or deployment is implied.
