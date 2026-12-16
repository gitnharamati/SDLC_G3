# QA Final Retest Report

**Tester:** Romit Tejani (0476882), QA / Tester
**Project:** Team 3 Home Decor E-Commerce Website
**Date:** 15 December 2026
**Build:** final development candidate in the `SDLC_G3-main` zip (no commit hash)
**Environment:** Linux, Node 24.24.0, headless Chromium, PostgreSQL 16, disposable databases. No messages were sent to outside providers.

This report adds to the Week 7 and Week 8 reports. Where a case was pending there, the result here replaces it.

## 1. Results

| Run | Result |
|---|---|
| API tests | 313: 305 pass, 0 fail, 8 todo (open findings) |
| Production build | Pass |
| Browser checks | 76 pass |
| PostgreSQL tests | 63 of 63 pass |

The Week 7 and Week 8 browser cases were run for two admins, order events, contests, checkout corrections, catalogue page, multi-add, phone widths and idle sign-out. All cases are in `A_test_ss_Index.xlsx` (341 rows: 310 pass, 15 open, 3 partial, 11 blocked, 2 observations).

## 2. New findings

| ID | Severity | Finding | Steps | Expected / actual |
|---|---|---|---|---|
| CK-14 | Low | Broken banner images when the fallback artwork also fails | Block `/art/*.svg`, open `/catalogue` | Expected: the image is hidden. Actual: department and category banners show as broken images with alt text. A single missing category file falls back correctly. |
| OBS-25 | Low | Breadcrumb links are 32 px high | 375 px width; open `/shop`, a product and `/cart` | TC-118 asks for 44 px tap targets. "Home" and "Collection" are 32 px. |

Likely cause of CK-14: when the image already points to the fallback file, setting the same address again may not raise a second error, so it is never hidden.

## 3. Still open

| ID | Severity | Finding |
|---|---|---|
| CK-08 / DR-01 | High | No real email or SMS provider acceptance |
| CK-11 | Medium | Contest back to Received leaves the order stuck |
| CK-12 | Medium | Staff retry can lose a notification attempt's result |
| CK-09, CK-10, CK-13, OBS-22, OBS-23 | Low | As logged in Weeks 7 and 8 |

OBS-17 and OBS-20 are carried as logged.

## 4. Not verified

These are marked Blocked or Partial in the workbook: real Resend and Twilio acceptance, the hosted site and UAT data, Firefox, Safari and Edge, physical phones, and screen-reader checks.

## 5. Recommendation

QA cannot yet recommend the 18 December release: DR-01 (High) is open. UAT can continue with it recorded as a known failure. CK-12 and CK-11 need a fix or a decision. The other open items are Low.
