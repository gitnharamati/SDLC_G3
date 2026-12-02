# Week 3 — Create products and control visibility

Prepared 2 December 2026 from recorded evidence. Main baseline: 78e47cf. This is a retrospective mapping, not historical approval.

## Original delivery plan

Product creation/editing, placement validation, combination stock and Increment 1 defect fixes.

## Recorded work / current evidence

Signed-in admins could enter product details, choose department/category/room, define sizes and colours, enter stock per combination and set shop visibility. DEV records that product and stock data save together and that a draft survives session expiry. Existing-product editing and photo uploads were identified as next improvements.

## Verification evidence

DEV recorded 9 passing developer checks and a successful build. QA reviewed main at 53a98f4, confirmed BUG-01 regression checks at 9/9 and the public API fix for BUG-07. Browser Add Product cases, particularly visible/hidden products AP-14 and AP-15, were still pending.

## Carry-over and differences

Duplicate names/duplicate submissions were unresolved (BUG-08, OBS-11). Hosted storage persistence was still open in the DEV report. Support for arbitrary option types beyond Size and Colour was not demonstrated; this is a baseline scope gap rather than a new feature being assumed complete.

Stories touched: US-ADM-07, US-ADM-08, US-ADM-10, US-CUS-11, US-ADM-04

Week conclusion: Add Product implemented; QA sign-off was conditional on outstanding browser checks.

## Evidence

- [Dev - Week 3 report / Team_3_Developer_Weekly_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%203%20report/Team_3_Developer_Weekly_Report.docx)
- [QA - Week 3 report / QA_Add_Product_Test_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%203%20report/QA_Add_Product_Test_Report.md)
- [PR 4](https://github.com/gitnharamati/SDLC_G3/pull/4) — reference only, not proof of QA approval.

## Stories for this delivery stage

Chapter placement follows the planned delivery stage; the recorded work above shows actual progress. Criteria are proposed for BA/QA review.

### US-ADM-07 — Create products with details, photos, configurable options and combination stock

As a store admin, I want to create products with details, photos, configurable options and combination stock, so that I can offer complete products in the shop.

Priority: Must. Requirement: ADM-07. Original planned week: 3.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given valid product details and placement, when I confirm creation, then the product and its option combinations are saved together.
- [ ] AC2: Given uploaded photos and valid stock, when the product is published, then customers see its details, photos and combination availability.
- [ ] AC3: Given configurable option types beyond Size and Colour, when required by the original baseline, then support must be demonstrated or a BA-approved scope change recorded.

Current evidence: Product creation exists in the baseline. General configurable option types beyond Size/Colour need evidence or an approved scope decision. Final acceptance pending.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-08 — Save products only with a valid department, category and room

As a store admin, I want to save products only with a valid department, category and room, so that I can keep products in the correct catalogue location.

Priority: Must. Requirement: ADM-08. Original planned week: 3.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given a missing hierarchy level, when I save, then creation is blocked.
- [ ] AC2: Given a room outside the chosen category or department, when I save, then the server rejects the invalid placement.

Current evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.

Acceptance: pending BA criteria review and QA confirmation.

