# Week 2 — Secure admin access

Prepared 2 December 2026. Baseline: main at 78e47cf. Retrospective mapping for BA/QA review; not historical approval.

## Weekly goal

Admin sign-in, session protection, password hashing, hierarchy maintenance and seed data.

## Progress recorded

DEV records sign-in/sign-out, rejection of incorrect passwords, a shared shop/admin theme, responsive layout and the existing stock display. The seed hierarchy existed, but the weekly report does not demonstrate an interface for adding and editing all hierarchy levels.

## Testing recorded

DEV recorded 5 passing checks and a successful build. QA independently recorded 31 cases: 26 passed, 3 failed and 2 observations. Its automated run had 24 pass, 0 fail and 4 TODO out of 28. Manual browser checks passed, but BUG-01, BUG-02 and the new global-lockout BUG-03 remained open.

## Remaining work

Product/stock editing was next; search, cart, checkout and payments were not built. US-ADM-05 remained unproven despite being planned for Week 2. Global lockout and session-expiry behaviour needed follow-up.

Week conclusion: Admin access independently checked, with security and regression defects still open.

## Evidence

- [Dev - Week 2 report / Team_3_Week_2_Developer_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%202%20report/Team_3_Week_2_Developer_Report.docx)
- [QA - Week 2 report / QA_Week2_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%202%20report/QA_Week2_Report.md)

## Weekly story cards

The original planned week and this week’s recorded progress are separate. Repeated IDs show progress over time. Story points and acceptance dates are not recorded.

### US-ADM-01 — Sign in with valid admin credentials

Epic: EP-ADM. Requirement: ADM-01. Priority: Must. Original planned week: 2. Reporting week: 2.

Status: Implemented; follow-up open

As a store admin, I want to sign in with valid admin credentials, so that I can access store management tools.

This week: Valid sign-in and sign-out independently checked; session-expiry follow-up remained.

Acceptance criteria:

AC1: Given valid configured credentials, when I sign in, then the admin workspace opens.
AC2: Given a successful sign-in, when I navigate within the staff area, then the authenticated session is recognised.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-02 — Receive a clear refusal for invalid credentials

Epic: EP-ADM. Requirement: ADM-02. Priority: Must. Original planned week: 2. Reporting week: 2.

Status: Implemented; follow-up open

As a store admin, I want to receive a clear refusal for invalid credentials, so that I can know that access was not granted.

This week: Wrong-password rejection checked. Global lockout BUG-03 remained open.

Acceptance criteria:

AC1: Given an invalid username or password, when I sign in, then access is refused with a clear message.
AC2: Given invalid credentials, when the response is inspected, then it contains no password or session secret.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-03 — Have admin pages protected by sign-in

Epic: EP-ADM. Requirement: ADM-03. Priority: Must. Original planned week: 2. Reporting week: 2.

Status: Implemented; follow-up open

As a store admin, I want to have admin pages protected by sign-in, so that I can keep management information private.

This week: Session-protected admin access recorded; session-expiry follow-up remained.

Acceptance criteria:

AC1: Given no valid admin session, when I open a staff page directly, then management data is not displayed.
AC2: Given an expired session, when I request staff data, then sign-in is required again.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-04 — Have staff changes checked by the server

Epic: EP-ADM. Requirement: ADM-04. Priority: Must. Original planned week: 2. Reporting week: 2.

Status: Implemented; follow-up open

As a store admin, I want to have staff changes checked by the server, so that I can prevent unauthorised inventory and order changes.

This week: Admin request protection recorded; product editing and later write routes were not yet delivered.

Acceptance criteria:

AC1: Given no valid session, when a product, stock or staff-order write is requested directly, then the server refuses it.
AC2: Given a valid session but a missing required request header, when a protected write is requested, then it is refused.
AC3: Given public guest checkout, when it is used, then it follows its own validated public route. This story does not prohibit guest order creation.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-05 — Add and edit departments, categories and rooms

Epic: EP-ADM. Requirement: ADM-05. Priority: Must. Original planned week: 2. Reporting week: 2.

Status: Planned; evidence missing

As a store admin, I want to add and edit departments, categories and rooms, so that I can maintain the catalogue structure.

This week: Planned, but adding/editing hierarchy levels was not demonstrated in this week.

Acceptance criteria:

AC1: Given valid hierarchy information, when I add a level, then it is saved under the correct parent.
AC2: Given an existing level, when I rename it, then its ID and product relationships remain stable.
AC3: Given an invalid parent or duplicate sibling name, when I save, then the change is rejected.

Dependencies: US-ADM-01, US-ADM-04

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-NFR-02 — Have admin passwords protected as hashes

Epic: EP-NFR. Requirement: NFR-02. Priority: Must. Original planned week: 2. Reporting week: 2.

Status: Implemented; follow-up open

As a store owner, I want to have admin passwords protected as hashes, so that I can reduce exposure of readable credentials.

This week: Password protection was part of the admin implementation; retain QA evidence before final acceptance.

Acceptance criteria:

AC1: Given configured admin credentials, when authentication data is stored or inspected, then passwords are not persisted as readable text.
AC2: Given application logs, API responses and repository files, when inspected, then passwords and database credentials are not exposed.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-ADM-06 — Start with the agreed catalogue hierarchy

Epic: EP-ADM. Requirement: ADM-06. Priority: Must. Original planned week: 2. Reporting week: 2.

Status: Implemented; follow-up open

As a store admin, I want to start with the agreed catalogue hierarchy, so that I can have a consistent launch structure.

This week: Existing seed hierarchy retained; not evidence of a hierarchy maintenance interface.

Acceptance criteria:

AC1: Given an empty database, when seed data is created, then it contains Home Décor, the three agreed categories and five rooms under each category.
AC2: Given an existing database, when the application restarts, then seed data is not duplicated and existing inventory is retained.

Dependencies: Database schema and agreed seed data; no admin session needed for startup seed.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.

### US-NFR-01 — Use customer flows on phone and desktop browsers

Epic: EP-NFR. Requirement: NFR-01. Priority: Must. Original planned week: 1–8. Reporting week: 2.

Status: Implemented; follow-up open

As a shopper, I want to use customer flows on phone and desktop browsers, so that I can shop on my normal device.

This week: Responsive layout and manual browser checks recorded; full device/browser acceptance was not established.

Acceptance criteria:

AC1: Given agreed current desktop and phone browsers, when the end-to-end customer flow is tested, then the required controls and content are usable.
AC2: Given narrow screen widths, when I navigate and submit forms, then required controls are not hidden or blocked.
AC3: Given automated Chromium checks only, when readiness is reported, then other browser and physical-device coverage remains explicitly pending.

Dependencies: None beyond the shared application and test data.

BA: Nir Haramati. DEV: Omkumar Patel. QA: Romit Tejani. Acceptance: see weekly verification; no approval added by this reconstruction.
