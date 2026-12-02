# Week 3 — Create products and control visibility

Prepared 2 December 2026. Baseline: main at 78e47cf. Retrospective mapping for BA/QA review; not historical approval.

## Weekly goal

Product creation/editing, placement validation, combination stock and Increment 1 defect fixes.

## Progress recorded

Signed-in admins could enter product details, choose department/category/room, define sizes and colours, enter stock per combination and set shop visibility. DEV records that product and stock data save together and that a draft survives session expiry. Existing-product editing and photo uploads were identified as next improvements.

## Testing recorded

DEV recorded 9 passing developer checks and a successful build. QA reviewed main at 53a98f4, confirmed BUG-01 regression checks at 9/9 and the public API fix for BUG-07. Browser Add Product cases, particularly visible/hidden products AP-14 and AP-15, were still pending.

## Remaining work

Duplicate names/duplicate submissions were unresolved (BUG-08, OBS-11). Hosted storage persistence was still open in the DEV report. Support for arbitrary option types beyond Size and Colour was not demonstrated; this is a baseline scope gap rather than a new feature being assumed complete.

Week conclusion: Add Product implemented; QA sign-off was conditional on outstanding browser checks.

## Evidence

- [Dev - Week 3 report / Team_3_Developer_Weekly_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%203%20report/Team_3_Developer_Weekly_Report.docx)
- [QA - Week 3 report / QA_Add_Product_Test_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%203%20report/QA_Add_Product_Test_Report.md)
- [PR 4](https://github.com/gitnharamati/SDLC_G3/pull/4) — reference only, not proof of QA approval.

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-ADM-07 — Create products with details, photos, configurable options and combination stock

Epic: EP-ADM. Requirement: ADM-07. Priority: Must. Original planned week: 3. Reporting week: 3.

Status: Partial scope; QA checks open

As a store admin, I want to create products with details, photos, configurable options and combination stock, so that I can offer complete products in the shop.

This week: Product creation, size/colour combinations and stock implemented. Photos/existing-product editing came later; general option types remained unproven.

Acceptance criteria:

AC1: Given valid product details and placement, when I confirm creation, then the product and its option combinations are saved together.
AC2: Given uploaded photos and valid stock, when the product is published, then customers see its details, photos and combination availability.
AC3: Given configurable option types beyond Size and Colour, when required by the original baseline, then support must be demonstrated or a BA-approved scope change recorded.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-08 — Save products only with a valid department, category and room

Epic: EP-ADM. Requirement: ADM-08. Priority: Must. Original planned week: 3. Reporting week: 3.

Status: Partial scope; QA checks open

As a store admin, I want to save products only with a valid department, category and room, so that I can keep products in the correct catalogue location.

This week: Placement validation and atomic product saves recorded. Outstanding Add Product browser checks prevented full sign-off.

Acceptance criteria:

AC1: Given a missing hierarchy level, when I save, then creation is blocked.
AC2: Given a room outside the chosen category or department, when I save, then the server rejects the invalid placement.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-10 — Mark a product unavailable

Epic: EP-ADM. Requirement: ADM-10. Priority: Must. Original planned week: 5. Reporting week: 3.

Status: Partial scope; QA checks open

As a store admin, I want to mark a product unavailable, so that I can stop customers ordering an item I cannot supply.

This week: Visibility control implemented; public API regression fixed. Visible/hidden browser cases AP-14/AP-15 remained pending.

Acceptance criteria:

AC1: Given a product marked unavailable, when customers browse, then it cannot be newly added to the cart.
AC2: Given that product in an old cart, when the cart or checkout is validated, then the server prevents purchase.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-11 — See the options and stock for a product

Epic: EP-CUS. Requirement: CUS-11. Priority: Must. Original planned week: 4. Reporting week: 3.

Status: Partial scope; QA checks open

As a shopper, I want to see the options and stock for a product, so that I can choose a combination that is available.

This week: BUG-01 regression passed 9/9 for size/colour combinations; general option-type scope remained open.

Acceptance criteria:

AC1: Given a product, when I open its options, then its configured option types and values are shown.
AC2: Given a selected combination, when I inspect stock, then the quantity belongs to that combination.
AC3: Given an option type other than Size or Colour, when the product is configured with it, then it can be represented and selected, or the BA records an approved scope change.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-04 — Have staff changes checked by the server

Epic: EP-ADM. Requirement: ADM-04. Priority: Must. Original planned week: 2. Reporting week: 3.

Status: Partial scope; QA checks open

As a store admin, I want to have staff changes checked by the server, so that I can prevent unauthorised inventory and order changes.

This week: Product creation requires admin protection and server validation; browser acceptance remained incomplete.

Acceptance criteria:

AC1: Given no valid session, when a product, stock or staff-order write is requested directly, then the server refuses it.
AC2: Given a valid session but a missing required request header, when a protected write is requested, then it is refused.
AC3: Given public guest checkout, when it is used, then it follows its own validated public route. This story does not prohibit guest order creation.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.
