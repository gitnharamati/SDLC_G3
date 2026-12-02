# Week 1 — Catalogue foundation

Prepared 2 December 2026. Baseline: main at 78e47cf. Retrospective mapping for BA/QA review; not historical approval.

## Weekly goal

Architecture, data model, test strategy and a running application foundation.

## Progress recorded

The DEV report records Angular connected to an Express API and SQLite, three sample products, one department, three categories and five rooms per category. Stock is stored for size/colour combinations. Product information and the options/stock view were available before the later shopping features.

## Testing recorded

DEV recorded 4 passing automated checks and a successful build. QA recorded 23 cases: 5 passed, 2 failed and 16 not run. BUG-01 covered invalid variant combinations; BUG-02 covered unavailable products being shown. DEV and QA reports have different dates, so this chapter follows their Week 1 labels rather than inventing a common delivery date.

## Remaining work

Admin access, editing, search, filters, cart and checkout were not built. Seed structure does not mean hierarchy editing was complete. Early product display is partial progress against later product-detail stories.

Week conclusion: Foundation delivered with known defects; full later product stories not accepted in this week.

## Evidence

- [Dev - Week 1 report / Omkumar_0480176_DEV_Week_1_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%201%20report/Omkumar_0480176_DEV_Week_1_Report.docx)
- [QA - Week 1 report / QA_Week1_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%201%20report/QA_Week1_Report.md)
- [PR 1](https://github.com/gitnharamati/SDLC_G3/pull/1) — reference only, not proof of QA approval.

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-ADM-06 — Start with the agreed catalogue hierarchy

Epic: EP-ADM. Requirement: ADM-06. Priority: Must. Original planned week: 2. Reporting week: 1.

Status: Implemented; acceptance pending

As a store admin, I want to start with the agreed catalogue hierarchy, so that I can have a consistent launch structure.

This week: Seed hierarchy implemented; restart/data checks recorded. This is not hierarchy editing.

Acceptance criteria:

AC1: Given an empty database, when seed data is created, then it contains Home Décor, the three agreed categories and five rooms under each category.
AC2: Given an existing database, when the application restarts, then seed data is not duplicated and existing inventory is retained.

Dependencies: Database schema and agreed seed data; no admin session needed for startup seed.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-NFR-03 — Have the server enforce prices, stock and permissions

Epic: EP-NFR. Requirement: NFR-03. Priority: Must. Original planned week: 1–8. Reporting week: 1.

Status: Partial implementation

As a store owner, I want to have the server enforce prices, stock and permissions, so that I can prevent browser manipulation affecting orders or inventory.

This week: Database validation started. BUG-01 and BUG-02 remained open; later order/permission criteria were not in scope.

Acceptance criteria:

AC1: Given modified browser price, stock or role values, when a request reaches the server, then trusted server data and permission checks determine the result.
AC2: Given invalid or stale data, when validation fails, then no unauthorised or partial write occurs.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-10 — View product photos, description, material and price

Epic: EP-CUS. Requirement: CUS-10. Priority: Must. Original planned week: 4. Reporting week: 1.

Status: Partial implementation

As a shopper, I want to view product photos, description, material and price, so that I can decide whether a product suits my needs.

This week: Early product details displayed; uploaded product photos were not available.

Acceptance criteria:

AC1: Given an available product, when I open its details, then its photos, description, material and CAD price are displayed.
AC2: Given no uploaded photo, when I view the product, then an appropriate fallback is shown without a broken image.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-CUS-11 — See the options and stock for a product

Epic: EP-CUS. Requirement: CUS-11. Priority: Must. Original planned week: 4. Reporting week: 1.

Status: Partial implementation

As a shopper, I want to see the options and stock for a product, so that I can choose a combination that is available.

This week: Size/colour stock display implemented. Invalid variant combinations remained a defect; general option types were not demonstrated.

Acceptance criteria:

AC1: Given a product, when I open its options, then its configured option types and values are shown.
AC2: Given a selected combination, when I inspect stock, then the quantity belongs to that combination.
AC3: Given an option type other than Size or Colour, when the product is configured with it, then it can be represented and selected, or the BA records an approved scope change.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.
