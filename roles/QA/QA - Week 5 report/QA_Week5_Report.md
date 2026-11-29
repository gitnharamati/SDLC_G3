# QA Week 5 Report

**Tester:** Romit Tejani (0476882), QA / Tester
**Project:** Team 3 Home Decor E-Commerce Website
**Build tested:** `main` as received on 29 November 2026. It contains the Week 5 developer work (PR 11: cart, storefront gap fixes, duplicate-product rule, stable ids, sign-in limit, repository cleanup). It also contains later checkout, staff and order work (PR 12), which is outside this report.
**Report date:** 29 November 2026
**Hours spent:** ____ (fill in)
**Test environment:** Automated checks run on Node 22 against the repository code, with stand-ins for the `express`, `multer`, `sharp` and `pg` packages, which could not be installed there. Express, PostgreSQL, Angular build and browser checks are listed in section 7 and still need to be run on Node 24.

## 1. Summary

The Week 5 work does what the developer's report says. The cart works for every case in Nir's Increment 2 specification that could be checked without a browser, and all nine storefront gaps from Week 4 (SG-01 to SG-09) are closed. BUG-08, BUG-04, BUG-03, OBS-10 and OBS-12 are closed in the code. 32 of 38 test cases pass; 6 are not run because they need Node 24, a browser or the live site. No case fails and no new blocking bug was found.

Two items stay open: OBS-13 (the sign-in limit behind Render's proxy must be checked on the live site from two networks) and OBS-14 (the demo data on the hosted site, which only the test fixture has been fixed for). One new low observation: the cart's "Price updated" note disappears after a page reload (OBS-15).

I also found that the developer had edited my Week 4 test file. Five of its checks only look for a word in the page, so they could pass even if the feature were broken. I added stronger tests in `qa-week5.test.js` (OBS-16).

Recommendation: accept the cart and the storefront for Increment 2, on condition that the six "not run" checks in section 7 pass on Node 24, in a browser and on the live site.

## 2. Scope and method

Following the proposal's QA plan (slide 8), Nir's Week 5 plan and the Dev handover: retest every open Week 4 finding, run the cart cases (CUS-12 to CUS-15) that were written in Week 4, rerun the Increment 1 regression, and check the developer's claims against the code.

- Read the developer's Week 5 report and validation record, the Increment 2 specification (rules CT-1 to CT-9, PP-1 to PP-12, C1 to C16) and the code: `cart.js`, `cart.service.ts`, `storefront-rules.ts`, `app.component.ts` and `.html`, `admin.js`, `product-editor.js`, `.gitignore`.
- Ran the existing `qa-week4.test.js` and `qa-regression.test.js` on the Week 5 code.
- Wrote `apps/api/test/qa-week5.test.js` (22 tests). The cart tests call the real cart handler with the real catalogue and an in-memory database. Expected amounts are calculated by hand, for example 2 x $24.99 + 1 x $24.99 = $74.97, not taken from the app.
- Wrote 38 test cases in `QA_Test_Plan_and_Results_Increment2_Week5.xlsx`. Retests keep their Week 4 IDs; the cart cases moved here from Week 4.

Automated results (Node 22): `qa-week4.test.js` 50 tests, **50 pass**, 0 fail, 0 todo (Week 4: 33 pass, 17 todo). `qa-regression.test.js` 9 of 9 pass. `qa-week5.test.js` 22 of 22 pass. The developer's Express-based suites, the 27 PostgreSQL tests, the build and the 20 browser scenarios were not run here: see section 7. These are the developer's results and not independently confirmed yet.

## 3. Retest of Week 4 findings

| ID | Finding | Result | Evidence |
|---|---|---|---|
| SG-01 | Name matches not first | **Closed** | TC-69, TC-W5-SG01 |
| SG-02 | Search ran on 1 character | **Closed** | TC-70, TC-W5-SG02 |
| SG-03 | Single-select filters | **Closed** | TC-76, TC-W5-SG03 (OR within a group, AND across) |
| SG-04 | No price sort | **Closed** | TC-77, TC-W5-SG04 |
| SG-05 | No-results wording, term, category links | **Closed** | TC-79 (browser look TC-131) |
| SG-06 | Clear filters cleared the search | **Closed** | TC-80 |
| SG-07 | Sold-out products not last | **Closed** | TC-89, TC-W5-SG07 |
| SG-08 | Drop-downs, nothing disabled or pre-selected | **Closed in code** | TC-90: buttons, disabled values, single value pre-selected. Browser look TC-131 |
| SG-09 | Wording | **Closed** | TC-91 |
| BUG-08 | Duplicate products accepted | **Closed** (HTTP check TC-130 pending) | TC-58. Same placement blocked, same name needs confirmation. Applies to new additions only; old duplicates are kept |
| BUG-04 | SQLite file tracked in Git | **Closed** (TC-133 pending) | Ignore rule active, no `.sqlite` file in main |
| OBS-10 | Stray files | **Closed** | TC-60 |
| BUG-03 | Lockout rule | **Closed in code** (TC-129 pending) | Per username + address, 15 minutes, spec message |
| OBS-12 | Deleted ids reused | **Closed** | TC-100, TC-W5-OBS12 |
| OBS-13 | Lockout behind Render | **Open** | Needs TC-132 on the live site. Dev added admin-only proxy diagnostics but did not change Render |
| OBS-14 | Demo data | **Partly fixed** | QA fixture has a sold-out and an unavailable product and clean materials. Hosted data unchanged |

## 4. Cart and Increment 2 results

| Requirement | Result | Notes |
|---|---|---|
| CUS-12 Add to cart | Pass | Disabled until a combination with stock and a valid quantity is chosen (TC-92, TC-114) |
| CUS-13 Cart lines, count, persistence | Pass (code review) | Same combination merges, count is total quantity, only ids and quantities stored (TC-108 to TC-110). Reload and new tab need TC-131 |
| CUS-14 Totals in CAD | Pass | $74.97 and $99.96 worked examples, whole cents, server price used even if the browser sends another (TC-104, TC-105, TC-126) |
| CUS-15 Quantity and remove | Pass | Quantity above stock is capped with "Only N left"; empty cart and removal (TC-106, TC-107) |
| ADM-09 / CT-6 price change | Pass with gap | New price and total appear. The "Price updated" note only shows within the same page session (OBS-15) |
| ADM-10 / PP-8 unavailable products | Pass | Marked "No longer available", $0 line, no private details, server refuses bad input (TC-112, TC-113) |
| Cart does not reserve stock | Pass | As documented (TC-125) |
| CT-1, CT-9 cart page | Pass | Photo, name link, options, unit price, line total, Delivery "Calculated at checkout" (TC-127) |
| Increment 1 regression | Pass | 9 of 9 plus ADM-REG tests (TC-128) |

CT-8 (checkout shown but disabled) is not tested: this build already has checkout from PR 12, which is outside this report.

## 5. Issues

| ID | Title | Severity | Owner |
|---|---|---|---|
| OBS-13 | Behind Render the client IP may be the proxy, so one lockout counter may be shared. Check from two networks (TC-132) | Medium if unset | Omkumar, then QA |
| OBS-14 | Demo data on the hosted site has no sold-out or unavailable product | Low | Nir |
| OBS-15 | "Price updated from X to Y" note is lost after a reload. The cart stores no prices (C11), so it cannot be shown. Spec CT-6 and C14 expect it | Low | Nir to decide |
| OBS-16 | The developer edited `qa-week4.test.js`. TC-CUS-04-06 only looks for the word "sort", TC-CUS-11-04 for `[disabled]`, TC-CUS-11-05 for a wording string, RT-BUG-03 for the 15-minute constant and RT-BUG-04 for any rule containing "sqlite". They could pass even if the feature were broken. Stronger versions are in `qa-week5.test.js` | Low | Omkumar: tell QA before editing QA files |

**Observation, not logged as a bug:** a size or colour value is disabled only when every combination with it has no stock. A pair with no stock is still selectable and then reads "Out of stock for this combination", which matches C8.

## 6. Questions

**For Omkumar:** Please confirm TRUST_PROXY_HOPS on Render and tell me when the hosted version is ready for TC-132. Can QA test files be changed only after QA agrees (OBS-16)?

**For Nir:** Do you accept that the BUG-08 block applies only to new additions and that old duplicate placements stay (the dev kept them on purpose)? Should the price-change note work after a reload (OBS-15)? That would need the cart to store prices, which C11 forbids. Please add a sold-out and an unavailable product to the hosted data (OBS-14, C16).

## 7. Still to run on your computer (Node 24)

| Check | Result |
|---|---|
| `npm ci`, `npm test` (full suite, developer + QA): tests ____, passed ____, failed ____, todo ____ | |
| `npm run build` | |
| TC-129 and TC-130 (sign-in limit and duplicate rule over HTTP) are in `week5.test.js` and run with `npm test` | |
| TC-131: browser pass on the cart and storefront, together with TC-115 to TC-124 from the Week 4 workbook | |
| TC-132: live site, two networks | |
| TC-133: `git ls-files apps/api/data` shows nothing | |

## 8. Check against the proposal's completion checks (slide 8)

| Completion check | Status |
|---|---|
| Required features work | Catalogue, search, filters, product page, cart and admin product management work. Guest checkout and order numbers are outside Week 5 |
| Totals and stock are correct | Cart totals match hand-calculated amounts; stock per combination is correct and is not reserved by the cart |
| Admin access is protected | Guest, forged cookie and header checks passed earlier. Sign-in limit is now per username and address over 15 minutes; the live-site check (OBS-13) is open |

## 9. Files in this submission

| File | Purpose |
|---|---|
| `QA_Week5_Report.pdf` | This report (the file to submit) |
| `QA_Test_Plan_and_Results_Increment2_Week5.xlsx` | 38 test cases with results |
| `Bug_Log.md` | Open and closed issues |
| `apps/api/test/qa-week5.test.js` | New automated tests (run with `npm test`) |
