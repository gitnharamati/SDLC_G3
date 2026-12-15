# Week 8 — Catalogue, optional scope and release acceptance

Updated 14 December 2026 against main after PR 16 (34bb8cc), the QA Week 8 report, the developer's Week 8 report, the BA UAT dry-run report of 11 December and the Increment 4 specification. QA results are at data and code level; browser checks, UAT and product-owner sign-off are still to come.

## Weekly goal

Grouped full catalogue, graphics per level, optional multi-add, cross-browser checks, UAT fixes and release go/no-go.

## Progress recorded

PR 16 is merged into main. It adds the grouped catalogue page, fixed artwork per category with fallbacks and the minimum multi-add (up to 20 products). It fixes DR-02 (second admin saw no message) and DR-03 (repeated cart warnings), and adds a staff Retry order notification control and a provider verification command for DR-01. No real email or SMS provider has accepted a message yet, so DR-01 stays open. Admin graphics upload (ADM-11) and the preferred partial multi-add are deferred to Release 2.

## Testing recorded

QA wrote 31 new tests for Week 8: 28 pass, 0 fail, 3 to-do for open findings. The full suite is 313 tests: 304 pass, 8 to-do, and 1 that needs a Git checkout. QA accepts the catalogue page, artwork and multi-add at data and code level; no browser could be run in QA's environment, so the browser cases (TC-338 to TC-348) move to UAT. The developer's last runs passed 277 API, 63 PostgreSQL and 76 Chromium checks and the production build. New findings: CK-12 (Medium, staff retry can lose an attempt's result), CK-13 (Low, "1 items added") and OBS-24 (new levels show the living-room artwork). QA cannot yet recommend the 18 December release while DR-01 is open.

## Remaining work

Close DR-01 with real provider evidence (TC-349, TC-350), fix or decide CK-12, decide CK-11, run the browser retests in UAT, and record which browsers and phones UAT used (NFR-01). BA decisions recorded in the Release 1 user-story compilation: the minimum multi-add is the Release 1 standard (Q22); fixed artwork is partial CUS-09 coverage and admin graphics with a colour palette move to Release 2 (Q23, Q24), pending the product owner's written confirmation. OBS-24 (fallback artwork for new levels) needs a BA decision.

Week conclusion: Week 8 scope built and merged; five Should stories pass QA at code level, CUS-09 is partial, ADM-11 is deferred, and release sign-off waits on DR-01 and UAT.

## Evidence

- [BA - Week 6 report / Increment 4 Specification Catalogue Page, Graphics per Level & Multi-add to Cart.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/Increment%204%20Specification%20Catalogue%20Page%2C%20Graphics%20per%20Level%20%26%20Multi-add%20to%20Cart.docx)
- [BA - Week 6 report / comments 2.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/comments%202.docx)
- [BA - Week 6 report / UAT Scripts End-to-end Test Order.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%206%20report/UAT%20Scripts%20End-to-end%20Test%20Order.docx)
- [BA - Week 8 report / README.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/BA/BA%20-%20Week%208%20report/README.md)

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-CUS-07 — Browse the whole catalogue on one page

Epic: EP-CUS. Requirement: CUS-07. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Passed QA at data and code level; browser check in UAT

As a shopper, I want to browse the whole catalogue on one page, so that I can explore the complete available collection.

This week: Built in PR 16. QA Week 8: every visible product appears once, hidden products and empty levels are left out, and /catalogue opens on a direct visit (TC-317, TC-318, TC-320, TC-321). Browser look in UAT (TC-338, TC-339).

Acceptance criteria:

AC1: Given the catalogue link, when I open it, then the available catalogue is shown on one page.
AC2: Given a hidden product, when I browse the public catalogue, then it is excluded.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: QA Week 8 results above; product-owner sign-off pending UAT.

### US-CUS-08 — See the catalogue grouped by department, category and room

Epic: EP-CUS. Requirement: CUS-08. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Passed QA at data and code level; browser check in UAT

As a shopper, I want to see the catalogue grouped by department, category and room, so that I can understand where each product belongs.

This week: Built in PR 16. QA Week 8: each product sits under its own department, category and room, sold-out last, and a renamed room keeps its products (TC-317, TC-319). Browser look in UAT (TC-338).

Acceptance criteria:

AC1: Given the catalogue page, when it loads, then products are grouped under their department, category and room.
AC2: Given products in different rooms, when I view the groups, then each product appears under its assigned placement.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: QA Week 8 results above; product-owner sign-off pending UAT.

### US-CUS-09 — See graphics assigned to each catalogue level

Epic: EP-CUS. Requirement: CUS-09. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Partly met: fixed artwork only (BA decision, Q24)

As a shopper, I want to see graphics assigned to each catalogue level, so that I can recognise the department, category or room visually.

This week: Fixed artwork for the department and categories, room override and fallback built in PR 16 and passed by QA (TC-322, TC-323, TC-325); the SVG files hold no scripts or outside links. AC1 for admin-assigned graphics depends on US-ADM-11, deferred. OBS-24: new levels show the living-room picture.

Acceptance criteria:

AC1: Given graphics assigned to a catalogue level, when I open that level, then its assigned banner, icon and styling are displayed.
AC2: Given a missing graphic, when the page loads, then the content remains usable with an agreed fallback.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: QA Week 8 results above; product-owner sign-off pending UAT.

### US-CUS-16 — Add several selected products in one action

Epic: EP-CUS. Requirement: CUS-16. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Passed QA at code and server level; browser check in UAT

As a shopper, I want to add several selected products in one action, so that I can build my cart with fewer repeated steps.

This week: Minimum multi-add built in PR 16: one unit each through the normal cart check; a refused item is named and stays selected (TC-327, TC-328). CK-13 (Low): one item reads "1 items added to your cart." Browser look in UAT (TC-341, TC-344).

Acceptance criteria:

AC1: Given several selected products with complete options, when I choose Add selected, then all are added in one action.
AC2: Given an item that is no longer available, when I submit, then it is not added and the result identifies the problem.

Dependencies: US-CUS-11

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: QA Week 8 results above; product-owner sign-off pending UAT.

### US-CUS-17 — See required options beside each selected list item

Epic: EP-CUS. Requirement: CUS-17. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Passed QA at code level; browser check in UAT

As a shopper, I want to see required options beside each selected list item, so that I can finish my choices before a multi-item add.

This week: Built in PR 16: guidance and Size and Colour choices on each selected card; chosen values stay pressed and a single option is preselected (TC-326).

Acceptance criteria:

AC1: Given a product selected on a list, when its options are incomplete, then required option controls and guidance appear.
AC2: Given all options chosen, when I inspect the selection, then the selected values remain visible.

Dependencies: US-CUS-11

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: QA Week 8 results above; product-owner sign-off pending UAT.

### US-CUS-18 — Receive clear handling of incomplete multi-item selections

Epic: EP-CUS. Requirement: CUS-18. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Passed QA at code level (minimum behaviour); preferred partial add deferred

As a shopper, I want to receive clear handling of incomplete multi-item selections, so that I can know which items still need a choice.

This week: Add selected stays disabled until every selected item is complete (TC-326, TC-329). AC3, the preferred partial add, is not built; the BA accepts the minimum behaviour for Release 1 (Q22).

Acceptance criteria:

AC1: Given any selected item has missing options, when the minimum multi-add flow is used, then Add selected remains disabled.
AC2: Given all selected items have valid options, when I use Add selected, then all valid selected items are added.
AC3: Given Release 1, then the minimum behaviour (AC1) is the accepted one; the preferred partial add is a Release 2 option (Q22).

Dependencies: US-CUS-11

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: QA Week 8 results above; product-owner sign-off pending UAT.

### US-ADM-11 — Assign CSS, banners and icons to catalogue levels

Epic: EP-ADM. Requirement: ADM-11. Priority: Should. Original planned week: 8. Reporting week: 8.

Status: Deferred to Release 2

As a store admin, I want to assign CSS, banners and icons to catalogue levels, so that I can control the appearance of each level.

This week: Not built, as agreed: QA Week 8 confirms there is no endpoint and extra fields are ignored (TC-324). Release 2 replaces the CSS file with a palette of 8 accent colours (Q23, awaiting the product owner).

Acceptance criteria:

AC1: Given a selected department, category or room, when I save permitted graphics, then its CSS, banners and icon are retained.
AC2: Given assigned graphics, when a customer visits that level, then the graphics are displayed.
AC3: Given the risk of an uploaded stylesheet, then the CSS file is replaced by a palette of 8 accent colours; fixed artwork counts as partial coverage only (Q23, Q24).

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: QA Week 8 results above; product-owner sign-off pending UAT.

### US-NFR-01 — Use customer flows on phone and desktop browsers

Epic: EP-NFR. Requirement: NFR-01. Priority: Must. Original planned week: 1–8. Reporting week: 8.

Status: Partly verified: not accepted by QA; Chromium only

As a shopper, I want to use customer flows on phone and desktop browsers, so that I can shop on my normal device.

This week: Developer Chromium checks at desktop, tablet, 375 and 360 px only. Other browsers and physical phones are checked in UAT (TC-346, TC-348, TC-351), and UAT records which ones were used.

Acceptance criteria:

AC1: Given agreed current desktop and phone browsers, when the end-to-end customer flow is tested, then the required controls and content are usable.
AC2: Given narrow screen widths, when I navigate and submit forms, then required controls are not hidden or blocked.
AC3: Given automated Chromium checks only, when readiness is reported, then other browser and physical-device coverage remains explicitly pending.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: QA Week 8 results above; product-owner sign-off pending UAT.

## Final evidence

See [all 47 baseline requirements](../../../docs/Final_Requirements_Coverage.md) and the [release closure checklist](../../../docs/Final_Release_Closure_Checklist.md). QA's position per requirement is in the QA Week 8 workbook (sheet Requirement position) and the BA traceability matrix of 14 December. Fixed graphics are partial CUS-09; ADM-11 is deferred; Chromium checks do not establish full NFR-01 acceptance.
