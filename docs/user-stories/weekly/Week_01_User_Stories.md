# Week 1 — Catalogue foundation

Prepared 2 December 2026 from recorded evidence. Main baseline: 78e47cf. This is a retrospective mapping, not historical approval.

## Original delivery plan

Architecture, data model, test strategy and a running application foundation.

## Recorded work / current evidence

The DEV report records Angular connected to an Express API and SQLite, three sample products, one department, three categories and five rooms per category. Stock is stored for size/colour combinations. Product information and the options/stock view were available before the later shopping features.

## Verification evidence

DEV recorded 4 passing automated checks and a successful build. QA recorded 23 cases: 5 passed, 2 failed and 16 not run. BUG-01 covered invalid variant combinations; BUG-02 covered unavailable products being shown. DEV and QA reports have different dates, so this chapter follows their Week 1 labels rather than inventing a common delivery date.

## Carry-over and differences

Admin access, editing, search, filters, cart and checkout were not built. Seed structure does not mean hierarchy editing was complete. Early product display is partial progress against later product-detail stories.

Stories touched: US-ADM-06, US-CUS-10, US-CUS-11, US-NFR-03

Week conclusion: Foundation delivered with known defects; full later product stories not accepted in this week.

## Evidence

- [Dev - Week 1 report / Omkumar_0480176_DEV_Week_1_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%201%20report/Omkumar_0480176_DEV_Week_1_Report.docx)
- [QA - Week 1 report / QA_Week1_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%201%20report/QA_Week1_Report.md)
- [PR 1](https://github.com/gitnharamati/SDLC_G3/pull/1) — reference only, not proof of QA approval.

## Stories for this delivery stage

Chapter placement follows the planned delivery stage; the recorded work above shows actual progress. Criteria are proposed for BA/QA review.

### US-ADM-06 — Start with the agreed catalogue hierarchy

As a store admin, I want to start with the agreed catalogue hierarchy, so that I can have a consistent launch structure.

Priority: Must. Requirement: ADM-06. Original planned week: 2.

Dependencies: Database schema and agreed seed data; no admin session needed for startup seed.

- [ ] AC1: Given an empty database, when seed data is created, then it contains Home Décor, the three agreed categories and five rooms under each category.
- [ ] AC2: Given an existing database, when the application restarts, then seed data is not duplicated and existing inventory is retained.

Current evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.

Acceptance: pending BA criteria review and QA confirmation.

### US-NFR-03 — Have the server enforce prices, stock and permissions

As a store owner, I want to have the server enforce prices, stock and permissions, so that I can prevent browser manipulation affecting orders or inventory.

Priority: Must. Requirement: NFR-03. Original planned week: 1–8.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given modified browser price, stock or role values, when a request reaches the server, then trusted server data and permission checks determine the result.
- [ ] AC2: Given invalid or stale data, when validation fails, then no unauthorised or partial write occurs.

Current evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.

Acceptance: pending BA criteria review and QA confirmation.

