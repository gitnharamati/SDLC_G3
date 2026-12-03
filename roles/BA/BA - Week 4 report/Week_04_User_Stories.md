# Week 4 — Storefront and product management

Prepared 2 December 2026. Baseline: main at 78e47cf. Retrospective mapping for BA/QA review; not historical approval.

## Weekly goal

Category browsing, search, category/room/price filters, product pages and stock display.

## Progress recorded

DEV records category links, search by name/description/material, filters, URL-retained choices, results counts, no-results handling and product detail pages. Admin work included existing-product editing, photos and confirmed deletion. The later Week 4 DEV report records PostgreSQL deployment and the BA upload/redeployment check, while an earlier report variant still lists these as pending.

## Testing recorded

The later DEV report records 49 passing checks, 20 storefront browser checks and a successful build before the Edit-scroll update; PR 9 was open at that report date. QA Week 4, re-issued on 29 November, records 58 cases: 32 passed, 16 failed and 10 needed a browser. Its recommendation was conditional on nine specification gaps and older issues being fixed or accepted.

## Remaining work

The two DEV report variants describe different points in time and are not counted as two deliveries. Cart was not part of Week 4. Search ranking/minimum length, multi-select filters, sorting, no-results details and option presentation required Week 5 follow-up. Live proxy behaviour remained unconfirmed.

Week conclusion: Storefront implemented with documented acceptance gaps; not an unconditional Increment 2 sign-off.

## Evidence

- [Dev - Week 4 report / Omkumar_DEV_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%204%20report/Omkumar_DEV_Report.docx)
- [Dev - Week 4 report / Omkumar_DEV_Report2.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%204%20report/Omkumar_DEV_Report2.docx)
- [QA - Week 4 report / QA_Week4_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%204%20report/QA_Week4_Report.md)
- [PR 6](https://github.com/gitnharamati/SDLC_G3/pull/6) — reference only, not proof of QA approval.
- [PR 7](https://github.com/gitnharamati/SDLC_G3/pull/7) — reference only, not proof of QA approval.
- [PR 9](https://github.com/gitnharamati/SDLC_G3/pull/9) — reference only, not proof of QA approval.

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-CUS-01 — Browse products by category

Epic: EP-CUS. Requirement: CUS-01. Priority: Must. Original planned week: 4. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a shopper, I want to browse products by category, so that I can find the type of item I need.

This week: Storefront behaviour recorded. QA identified specification/browser gaps; Week 5 records the later corrections and conditional acceptance.

Acceptance criteria:

AC1: Given the shop is open, when I choose Cushions, Bed sheets or Curtains, then matching available products are listed.
AC2: Given a category is selected, when I open a product, then I can see its details.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-02 — Search for a product by name

Epic: EP-CUS. Requirement: CUS-02. Priority: Must. Original planned week: 4. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a shopper, I want to search for a product by name, so that I can find a known product quickly.

This week: Storefront behaviour recorded. QA identified specification/browser gaps; Week 5 records the later corrections and conditional acceptance.

Acceptance criteria:

AC1: Given a matching product name, when I submit a search, then matching products appear.
AC2: Given a name with different letter case or surrounding spaces, when I search, then the same matching products appear.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-03 — Reach product details within three clicks from home

Epic: EP-CUS. Requirement: CUS-03. Priority: Must. Original planned week: 4. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a shopper, I want to reach product details within three clicks from home, so that I can find product information without a long journey.

This week: Storefront behaviour recorded. QA identified specification/browser gaps; Week 5 records the later corrections and conditional acceptance.

Acceptance criteria:

AC1: Given the home page, when I use the normal category and product links, then a product detail view is reachable within three clicks.
AC2: Given phone and desktop layouts, when I follow that path, then the same three-click limit is met.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-04 — Filter products by category and price

Epic: EP-CUS. Requirement: CUS-04. Priority: Must. Original planned week: 4. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a shopper, I want to filter products by category and price, so that I can narrow the collection to suitable items.

This week: Storefront behaviour recorded. QA identified specification/browser gaps; Week 5 records the later corrections and conditional acceptance.

Acceptance criteria:

AC1: Given category selections and a price range, when I apply filters, then every result satisfies the active selections and range.
AC2: Given prices equal to the minimum or maximum, when I filter, then those products remain included.
AC3: Given filters are cleared, when the results update, then the search term is retained according to the Increment 2 specification.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-05 — See a clear message when nothing matches

Epic: EP-CUS. Requirement: CUS-05. Priority: Must. Original planned week: 4. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a shopper, I want to see a clear message when nothing matches, so that I can understand why no products are shown.

This week: Storefront behaviour recorded. QA identified specification/browser gaps; Week 5 records the later corrections and conditional acceptance.

Acceptance criteria:

AC1: Given a search or filter with no matches, when results load, then a clear no-results message is shown.
AC2: Given no results, when I change the search or clear filters, then matching products can be displayed again.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-06 — Filter products by room

Epic: EP-CUS. Requirement: CUS-06. Priority: Should. Original planned week: 4. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a shopper, I want to filter products by room, so that I can find items for the room I am furnishing.

This week: Storefront behaviour recorded. QA identified specification/browser gaps; Week 5 records the later corrections and conditional acceptance.

Acceptance criteria:

AC1: Given a selected room, when I apply the filter, then results belong to that room.
AC2: Given room and category filters, when both are applied, then products satisfy both groups.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-10 — View product photos, description, material and price

Epic: EP-CUS. Requirement: CUS-10. Priority: Must. Original planned week: 4. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a shopper, I want to view product photos, description, material and price, so that I can decide whether a product suits my needs.

This week: Storefront behaviour recorded. QA identified specification/browser gaps; Week 5 records the later corrections and conditional acceptance.

Acceptance criteria:

AC1: Given an available product, when I open its details, then its photos, description, material and CAD price are displayed.
AC2: Given no uploaded photo, when I view the product, then an appropriate fallback is shown without a broken image.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-11 — See the options and stock for a product

Epic: EP-CUS. Requirement: CUS-11. Priority: Must. Original planned week: 4. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a shopper, I want to see the options and stock for a product, so that I can choose a combination that is available.

This week: Size/colour stock display recorded; option presentation and general option-type scope required follow-up.

Acceptance criteria:

AC1: Given a product, when I open its options, then its configured option types and values are shown.
AC2: Given a selected combination, when I inspect stock, then the quantity belongs to that combination.
AC3: Given an option type other than Size or Colour, when the product is configured with it, then it can be represented and selected, or the BA records an approved scope change.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-07 — Create products with details, photos, configurable options and combination stock

Epic: EP-ADM. Requirement: ADM-07. Priority: Must. Original planned week: 3. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a store admin, I want to create products with details, photos, configurable options and combination stock, so that I can offer complete products in the shop.

This week: Photo uploads and existing-product management recorded. General configurable options still require evidence or a scope decision.

Acceptance criteria:

AC1: Given valid product details and placement, when I confirm creation, then the product and its option combinations are saved together.
AC2: Given uploaded photos and valid stock, when the product is published, then customers see its details, photos and combination availability.
AC3: Given configurable option types beyond Size and Colour, when required by the original baseline, then support must be demonstrated or a BA-approved scope change recorded.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-09 — Update prices and stock and show customers the changes

Epic: EP-ADM. Requirement: ADM-09. Priority: Must. Original planned week: 5. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a store admin, I want to update prices and stock and show customers the changes, so that I can keep the storefront accurate.

This week: Product editing/availability controls recorded; current-data and browser checks remained part of later acceptance.

Acceptance criteria:

AC1: Given an updated product price or stock quantity, when customers next load current data, then the new value is shown.
AC2: Given a stale admin stock value, when I save an edit, then it does not overwrite a newer stock change silently.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-10 — Mark a product unavailable

Epic: EP-ADM. Requirement: ADM-10. Priority: Must. Original planned week: 5. Reporting week: 4.

Status: Implemented; acceptance gaps open

As a store admin, I want to mark a product unavailable, so that I can stop customers ordering an item I cannot supply.

This week: Product editing/availability controls recorded; current-data and browser checks remained part of later acceptance.

Acceptance criteria:

AC1: Given a product marked unavailable, when customers browse, then it cannot be newly added to the cart.
AC2: Given that product in an old cart, when the cart or checkout is validated, then the server prevents purchase.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.
