# Week 8 — Catalogue, optional scope and release acceptance

Prepared 2 December 2026 from recorded evidence. Main baseline: 78e47cf. This is a retrospective mapping, not historical approval.

## Original delivery plan

Grouped full catalogue, graphics per level, optional multi-add, cross-browser checks, UAT fixes and release go/no-go.

## Recorded work / current evidence

This is a forward plan. The reviewed Week 8 BA folder contains a README only. The separate DEV completion package contains a grouped catalogue, fixed artwork and minimum multi-add, but delivery and independent acceptance are not confirmed. Admin graphics upload/palette is proposed for Release 2 in the BA Increment 4 document.

## Verification evidence

Required evidence includes catalogue grouping/counts, minimum multi-add option gating, agreed desktop/phone browser coverage, UAT scripts and results, regression and a release decision. The BA plan lists build freeze on 13 December and UAT on 14–17 December; these are planned dates.

## Carry-over and differences

Q22 concerns deferring multi-add, Q23 covers palette instead of CSS and admin graphics deferral, and Q24 concerns fixed artwork as only partial CUS-09 coverage. Keep original graphics criteria visible until the BA approves a change. The minimum multi-add and preferred partial-add are alternatives, not two mandatory implementations.

Stories touched: No outcome report yet.

Week conclusion: Planned; optional scope decisions and final acceptance outstanding.

## Evidence

- [BA - Week 6 report / Increment 4 Specification Catalogue Page, Graphics per Level & Multi-add to Cart.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- [BA - Week 6 report / comments 2.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/comments%202.docx)
- [BA - Week 6 report / UAT Scripts End-to-end Test Order.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/UAT%20Scripts%20End-to-end%20Test%20Order.docx)
- [BA - Week 8 report / README.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%208%20report/README.md)

## Stories for this delivery stage

Chapter placement follows the planned delivery stage; the recorded work above shows actual progress. Criteria are proposed for BA/QA review.

### US-CUS-07 — Browse the whole catalogue on one page

As a shopper, I want to browse the whole catalogue on one page, so that I can explore the complete available collection.

Priority: Should. Requirement: CUS-07. Original planned week: 8.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given the catalogue link, when I open it, then the available catalogue is shown on one page.
- [ ] AC2: Given a hidden product, when I browse the public catalogue, then it is excluded.

Current evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-08 — See the catalogue grouped by department, category and room

As a shopper, I want to see the catalogue grouped by department, category and room, so that I can understand where each product belongs.

Priority: Should. Requirement: CUS-08. Original planned week: 8.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given the catalogue page, when it loads, then products are grouped under their department, category and room.
- [ ] AC2: Given products in different rooms, when I view the groups, then each product appears under its assigned placement.

Current evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-09 — See graphics assigned to each catalogue level

As a shopper, I want to see graphics assigned to each catalogue level, so that I can recognise the department, category or room visually.

Priority: Should. Requirement: CUS-09. Original planned week: 8.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given graphics assigned to a catalogue level, when I open that level, then its assigned banner, icon and styling are displayed.
- [ ] AC2: Given a missing graphic, when the page loads, then the content remains usable with an agreed fallback.

Current evidence: Partial or deferred scope. Fixed artwork is not equivalent to admin-assigned CSS, banners and icons. BA decision and acceptance are pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-16 — Add several selected products in one action

As a shopper, I want to add several selected products in one action, so that I can build my cart with fewer repeated steps.

Priority: Should. Requirement: CUS-16. Original planned week: 8.

Dependencies: US-CUS-11

- [ ] AC1: Given several selected products with complete options, when I choose Add selected, then all are added in one action.
- [ ] AC2: Given an item that is no longer available, when I submit, then it is not added and the result identifies the problem.

Current evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-17 — See required options beside each selected list item

As a shopper, I want to see required options beside each selected list item, so that I can finish my choices before a multi-item add.

Priority: Should. Requirement: CUS-17. Original planned week: 8.

Dependencies: US-CUS-11

- [ ] AC1: Given a product selected on a list, when its options are incomplete, then required option controls and guidance appear.
- [ ] AC2: Given all options chosen, when I inspect the selection, then the selected values remain visible.

Current evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-18 — Receive clear handling of incomplete multi-item selections

As a shopper, I want to receive clear handling of incomplete multi-item selections, so that I can know which items still need a choice.

Priority: Should. Requirement: CUS-18. Original planned week: 8.

Dependencies: US-CUS-11

- [ ] AC1: Given any selected item has missing options, when the minimum multi-add flow is used, then Add selected remains disabled.
- [ ] AC2: Given all selected items have valid options, when I use Add selected, then all valid selected items are added.
- [ ] AC3: Given the preferred partial-add alternative is chosen instead, when only some selections are complete, then complete items are added and remaining items are listed. The BA must approve which alternative is accepted.

Current evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-11 — Assign CSS, banners and icons to catalogue levels

As a store admin, I want to assign CSS, banners and icons to catalogue levels, so that I can control the appearance of each level.

Priority: Should. Requirement: ADM-11. Original planned week: 8.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given a selected department, category or room, when I save permitted graphics, then its CSS, banners and icon are retained.
- [ ] AC2: Given assigned graphics, when a customer visits that level, then the graphics are displayed.
- [ ] AC3: Given a proposed palette or fixed-art replacement, when that alternative is chosen, then the BA records the approved scope change rather than treating it as full original coverage.

Current evidence: Partial or deferred scope. Fixed artwork is not equivalent to admin-assigned CSS, banners and icons. BA decision and acceptance are pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-NFR-01 — Use customer flows on phone and desktop browsers

As a shopper, I want to use customer flows on phone and desktop browsers, so that I can shop on my normal device.

Priority: Must. Requirement: NFR-01. Original planned week: 1–8.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given agreed current desktop and phone browsers, when the end-to-end customer flow is tested, then the required controls and content are usable.
- [ ] AC2: Given narrow screen widths, when I navigate and submit forms, then required controls are not hidden or blocked.
- [ ] AC3: Given automated Chromium checks only, when readiness is reported, then other browser and physical-device coverage remains explicitly pending.

Current evidence: Developer Chromium checks exist; full agreed cross-browser, device and independent QA evidence remains pending.

Acceptance: pending BA criteria review and QA confirmation.

