# Week 4 — Storefront and product management

Prepared 2 December 2026 from recorded evidence. Main baseline: 78e47cf. This is a retrospective mapping, not historical approval.

## Original delivery plan

Category browsing, search, category/room/price filters, product pages and stock display.

## Recorded work / current evidence

DEV records category links, search by name/description/material, filters, URL-retained choices, results counts, no-results handling and product detail pages. Admin work included existing-product editing, photos and confirmed deletion. The later Week 4 DEV report records PostgreSQL deployment and the BA upload/redeployment check, while an earlier report variant still lists these as pending.

## Verification evidence

The later DEV report records 49 passing checks, 20 storefront browser checks and a successful build before the Edit-scroll update; PR 9 was open at that report date. QA Week 4, re-issued on 29 November, records 58 cases: 32 passed, 16 failed and 10 needed a browser. Its recommendation was conditional on nine specification gaps and older issues being fixed or accepted.

## Carry-over and differences

The two DEV report variants describe different points in time and are not counted as two deliveries. Cart was not part of Week 4. Search ranking/minimum length, multi-select filters, sorting, no-results details and option presentation required Week 5 follow-up. Live proxy behaviour remained unconfirmed.

Stories touched: US-CUS-01, US-CUS-02, US-CUS-03, US-CUS-04, US-CUS-05, US-CUS-06, US-CUS-10, US-CUS-11, US-ADM-07, US-ADM-09, US-ADM-10

Week conclusion: Storefront implemented with documented acceptance gaps; not an unconditional Increment 2 sign-off.

## Evidence

- [Dev - Week 4 report / Omkumar_DEV_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%204%20report/Omkumar_DEV_Report.docx)
- [Dev - Week 4 report / Omkumar_DEV_Report2.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%204%20report/Omkumar_DEV_Report2.docx)
- [QA - Week 4 report / QA_Week4_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%204%20report/QA_Week4_Report.md)
- [PR 6](https://github.com/gitnharamati/SDLC_G3/pull/6) — reference only, not proof of QA approval.
- [PR 7](https://github.com/gitnharamati/SDLC_G3/pull/7) — reference only, not proof of QA approval.
- [PR 9](https://github.com/gitnharamati/SDLC_G3/pull/9) — reference only, not proof of QA approval.

## Stories for this delivery stage

Chapter placement follows the planned delivery stage; the recorded work above shows actual progress. Criteria are proposed for BA/QA review.

### US-CUS-01 — Browse products by category

As a shopper, I want to browse products by category, so that I can find the type of item I need.

Priority: Must. Requirement: CUS-01. Original planned week: 4.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given the shop is open, when I choose Cushions, Bed sheets or Curtains, then matching available products are listed.
- [ ] AC2: Given a category is selected, when I open a product, then I can see its details.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-02 — Search for a product by name

As a shopper, I want to search for a product by name, so that I can find a known product quickly.

Priority: Must. Requirement: CUS-02. Original planned week: 4.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given a matching product name, when I submit a search, then matching products appear.
- [ ] AC2: Given a name with different letter case or surrounding spaces, when I search, then the same matching products appear.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-03 — Reach product details within three clicks from home

As a shopper, I want to reach product details within three clicks from home, so that I can find product information without a long journey.

Priority: Must. Requirement: CUS-03. Original planned week: 4.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given the home page, when I use the normal category and product links, then a product detail view is reachable within three clicks.
- [ ] AC2: Given phone and desktop layouts, when I follow that path, then the same three-click limit is met.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-04 — Filter products by category and price

As a shopper, I want to filter products by category and price, so that I can narrow the collection to suitable items.

Priority: Must. Requirement: CUS-04. Original planned week: 4.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given category selections and a price range, when I apply filters, then every result satisfies the active selections and range.
- [ ] AC2: Given prices equal to the minimum or maximum, when I filter, then those products remain included.
- [ ] AC3: Given filters are cleared, when the results update, then the search term is retained according to the Increment 2 specification.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-05 — See a clear message when nothing matches

As a shopper, I want to see a clear message when nothing matches, so that I can understand why no products are shown.

Priority: Must. Requirement: CUS-05. Original planned week: 4.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given a search or filter with no matches, when results load, then a clear no-results message is shown.
- [ ] AC2: Given no results, when I change the search or clear filters, then matching products can be displayed again.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-06 — Filter products by room

As a shopper, I want to filter products by room, so that I can find items for the room I am furnishing.

Priority: Should. Requirement: CUS-06. Original planned week: 4.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given a selected room, when I apply the filter, then results belong to that room.
- [ ] AC2: Given room and category filters, when both are applied, then products satisfy both groups.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-10 — View product photos, description, material and price

As a shopper, I want to view product photos, description, material and price, so that I can decide whether a product suits my needs.

Priority: Must. Requirement: CUS-10. Original planned week: 4.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given an available product, when I open its details, then its photos, description, material and CAD price are displayed.
- [ ] AC2: Given no uploaded photo, when I view the product, then an appropriate fallback is shown without a broken image.

Current evidence: Existing baseline implementation; Week 5 QA gives conditional acceptance for Increment 2. Browser/live checks and any later changes require confirmation.

Acceptance: pending BA criteria review and QA confirmation.

### US-CUS-11 — See the options and stock for a product

As a shopper, I want to see the options and stock for a product, so that I can choose a combination that is available.

Priority: Must. Requirement: CUS-11. Original planned week: 4.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given a product, when I open its options, then its configured option types and values are shown.
- [ ] AC2: Given a selected combination, when I inspect stock, then the quantity belongs to that combination.
- [ ] AC3: Given an option type other than Size or Colour, when the product is configured with it, then it can be represented and selected, or the BA records an approved scope change.

Current evidence: Size/Colour stock is recorded from Week 1 and refined in Week 4–5. Arbitrary configured option types beyond Size/Colour are not demonstrated; BA scope decision or implementation evidence is required.

Acceptance: pending BA criteria review and QA confirmation.

