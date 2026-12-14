# Week 8 — Catalogue, optional scope and release acceptance

Updated 12 December 2026 against main 9799e5b, the Week 8 BA dry-run report and Increment 4 spec. Status is for the supplied branch, not a deployed release or QA approval.

## Weekly goal

Grouped full catalogue, graphics per level, optional multi-add, cross-browser checks, UAT fixes and release go/no-go.

## Progress recorded

The final development candidate adds the grouped catalogue, fixed artwork and minimum multi-add stretch. It also fixes DR-02/DR-03 and adds safe DR-01 diagnostics/recovery. Actual notification-provider acceptance remains pending. Admin graphics and preferred partial-add remain deferred under the BA Release 2 plan.

## Testing recorded

Developer API, PostgreSQL and Chromium regressions are included in docs/validation/Final_*. Independent QA, other browser/physical-device checks, UAT and the release decision remain pending. The BA plan lists build freeze on 13 December and UAT on 14–17 December; no completed outcome is invented.

## Remaining work

Q22 concerns deferring multi-add, Q23 covers palette instead of CSS and admin graphics deferral, and Q24 concerns fixed artwork as only partial CUS-09 coverage. Keep original graphics criteria visible until the BA approves a change. The minimum multi-add and preferred partial-add are alternatives, not two mandatory implementations.

Week conclusion: development candidate prepared; partial/deferred scope and final acceptance remain explicit.

## Evidence

- [BA - Week 6 report / Increment 4 Specification Catalogue Page, Graphics per Level & Multi-add to Cart.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- [BA - Week 6 report / comments 2.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/comments%202.docx)
- [BA - Week 6 report / UAT Scripts End-to-end Test Order.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/UAT%20Scripts%20End-to-end%20Test%20Order.docx)
- [BA - Week 8 report / README.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%208%20report/README.md)

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-CUS-07 — Browse the whole catalogue on one page

Epic: EP-CUS. Requirement: CUS-07. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Ready for QA; see criterion-specific scope and evidence

As a shopper, I want to browse the whole catalogue on one page, so that I can explore the complete available collection.

This week: Implemented in the final candidate with developer browser checks. Minimum multi-add waits for all options; the preferred partial-add alternative is deferred. Reviewed merge, deployment and independent acceptance remain pending.

Acceptance criteria:

AC1: Given the catalogue link, when I open it, then the available catalogue is shown on one page.
AC2: Given a hidden product, when I browse the public catalogue, then it is excluded.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-08 — See the catalogue grouped by department, category and room

Epic: EP-CUS. Requirement: CUS-08. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Ready for QA; see criterion-specific scope and evidence

As a shopper, I want to see the catalogue grouped by department, category and room, so that I can understand where each product belongs.

This week: Implemented in the final candidate with developer browser checks. Minimum multi-add waits for all options; the preferred partial-add alternative is deferred. Reviewed merge, deployment and independent acceptance remain pending.

Acceptance criteria:

AC1: Given the catalogue page, when it loads, then products are grouped under their department, category and room.
AC2: Given products in different rooms, when I view the groups, then each product appears under its assigned placement.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-09 — See graphics assigned to each catalogue level

Epic: EP-CUS. Requirement: CUS-09. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Partial, fixed artwork only

As a shopper, I want to see graphics assigned to each catalogue level, so that I can recognise the department, category or room visually.

This week: Fixed artwork only partially covers the original graphics scope. Q23/Q24 and any Release 2 deferral require BA confirmation.

Acceptance criteria:

AC1: Given graphics assigned to a catalogue level, when I open that level, then its assigned banner, icon and styling are displayed.
AC2: Given a missing graphic, when the page loads, then the content remains usable with an agreed fallback.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-16 — Add several selected products in one action

Epic: EP-CUS. Requirement: CUS-16. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Ready for QA; see criterion-specific scope and evidence

As a shopper, I want to add several selected products in one action, so that I can build my cart with fewer repeated steps.

This week: Implemented in the final candidate with developer browser checks. Minimum multi-add waits for all options; the preferred partial-add alternative is deferred. Reviewed merge, deployment and independent acceptance remain pending.

Acceptance criteria:

AC1: Given several selected products with complete options, when I choose Add selected, then all are added in one action.
AC2: Given an item that is no longer available, when I submit, then it is not added and the result identifies the problem.

Dependencies: US-CUS-11

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-17 — See required options beside each selected list item

Epic: EP-CUS. Requirement: CUS-17. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Ready for QA; see criterion-specific scope and evidence

As a shopper, I want to see required options beside each selected list item, so that I can finish my choices before a multi-item add.

This week: Implemented in the final candidate with developer browser checks. Minimum multi-add waits for all options; the preferred partial-add alternative is deferred. Reviewed merge, deployment and independent acceptance remain pending.

Acceptance criteria:

AC1: Given a product selected on a list, when its options are incomplete, then required option controls and guidance appear.
AC2: Given all options chosen, when I inspect the selection, then the selected values remain visible.

Dependencies: US-CUS-11

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-18 — Receive clear handling of incomplete multi-item selections

Epic: EP-CUS. Requirement: CUS-18. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Ready for QA; see criterion-specific scope and evidence

As a shopper, I want to receive clear handling of incomplete multi-item selections, so that I can know which items still need a choice.

This week: Implemented in the final candidate with developer browser checks. Minimum multi-add waits for all options; the preferred partial-add alternative is deferred. Reviewed merge, deployment and independent acceptance remain pending.

Acceptance criteria:

AC1: Given any selected item has missing options, when the minimum multi-add flow is used, then Add selected remains disabled.
AC2: Given all selected items have valid options, when I use Add selected, then all valid selected items are added.
AC3: Given the preferred partial-add alternative is chosen instead, when only some selections are complete, then complete items are added and remaining items are listed. The BA must approve which alternative is accepted.

Dependencies: US-CUS-11

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-11 — Assign CSS, banners and icons to catalogue levels

Epic: EP-ADM. Requirement: ADM-11. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Deferred to Release 2

As a store admin, I want to assign CSS, banners and icons to catalogue levels, so that I can control the appearance of each level.

This week: Fixed artwork only partially covers the original graphics scope. Q23/Q24 and any Release 2 deferral require BA confirmation.

Acceptance criteria:

AC1: Given a selected department, category or room, when I save permitted graphics, then its CSS, banners and icon are retained.
AC2: Given assigned graphics, when a customer visits that level, then the graphics are displayed.
AC3: Given a proposed palette or fixed-art replacement, when that alternative is chosen, then the BA records the approved scope change rather than treating it as full original coverage.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-NFR-01 — Use customer flows on phone and desktop browsers

Epic: EP-NFR. Requirement: NFR-01. Priority: Must. Original planned week: 1–8. Reporting week: 8.

Status: Chromium checked; wider coverage pending

As a shopper, I want to use customer flows on phone and desktop browsers, so that I can shop on my normal device.

This week: Developer Chromium checks do not establish the full agreed desktop, phone and browser coverage; final UAT remains planned.

Acceptance criteria:

AC1: Given agreed current desktop and phone browsers, when the end-to-end customer flow is tested, then the required controls and content are usable.
AC2: Given narrow screen widths, when I navigate and submit forms, then required controls are not hidden or blocked.
AC3: Given automated Chromium checks only, when readiness is reported, then other browser and physical-device coverage remains explicitly pending.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

## Final evidence

See [all 47 baseline requirements](../../../docs/Final_Requirements_Coverage.md) and the [release closure checklist](../../../docs/Final_Release_Closure_Checklist.md). Fixed graphics are partial CUS-09; ADM-11 is deferred. Chromium checks do not establish full NFR-01 acceptance.
