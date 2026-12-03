# Week 2 — Secure admin access

Prepared 2 December 2026 from recorded evidence. Main baseline: 78e47cf. This is a retrospective mapping, not historical approval.

## Original delivery plan

Admin sign-in, session protection, password hashing, hierarchy maintenance and seed data.

## Recorded work / current evidence

DEV records sign-in/sign-out, rejection of incorrect passwords, a shared shop/admin theme, responsive layout and the existing stock display. The seed hierarchy existed, but the weekly report does not demonstrate an interface for adding and editing all hierarchy levels.

## Verification evidence

DEV recorded 5 passing checks and a successful build. QA independently recorded 31 cases: 26 passed, 3 failed and 2 observations. Its automated run had 24 pass, 0 fail and 4 TODO out of 28. Manual browser checks passed, but BUG-01, BUG-02 and the new global-lockout BUG-03 remained open.

## Carry-over and differences

Product/stock editing was next; search, cart, checkout and payments were not built. US-ADM-05 remained unproven despite being planned for Week 2. Global lockout and session-expiry behaviour needed follow-up.

Stories touched: US-ADM-01, US-ADM-02, US-ADM-03, US-ADM-04, US-ADM-06, US-NFR-01, US-NFR-02

Week conclusion: Admin access independently checked, with security and regression defects still open.

## Evidence

- [Dev - Week 2 report / Team_3_Week_2_Developer_Report.docx](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/DEV/Dev%20-%20Week%202%20report/Team_3_Week_2_Developer_Report.docx)
- [QA - Week 2 report / QA_Week2_Report.md](https://github.com/gitnharamati/SDLC_G3/blob/main/roles/QA/QA%20-%20Week%202%20report/QA_Week2_Report.md)

## Stories for this delivery stage

Chapter placement follows the planned delivery stage; the recorded work above shows actual progress. Criteria are proposed for BA/QA review.

### US-ADM-01 — Sign in with valid admin credentials

As a store admin, I want to sign in with valid admin credentials, so that I can access store management tools.

Priority: Must. Requirement: ADM-01. Original planned week: 2.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given valid configured credentials, when I sign in, then the admin workspace opens.
- [ ] AC2: Given a successful sign-in, when I navigate within the staff area, then the authenticated session is recognised.

Current evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-02 — Receive a clear refusal for invalid credentials

As a store admin, I want to receive a clear refusal for invalid credentials, so that I can know that access was not granted.

Priority: Must. Requirement: ADM-02. Original planned week: 2.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given an invalid username or password, when I sign in, then access is refused with a clear message.
- [ ] AC2: Given invalid credentials, when the response is inspected, then it contains no password or session secret.

Current evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-03 — Have admin pages protected by sign-in

As a store admin, I want to have admin pages protected by sign-in, so that I can keep management information private.

Priority: Must. Requirement: ADM-03. Original planned week: 2.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given no valid admin session, when I open a staff page directly, then management data is not displayed.
- [ ] AC2: Given an expired session, when I request staff data, then sign-in is required again.

Current evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-04 — Have staff changes checked by the server

As a store admin, I want to have staff changes checked by the server, so that I can prevent unauthorised inventory and order changes.

Priority: Must. Requirement: ADM-04. Original planned week: 2.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given no valid session, when a product, stock or staff-order write is requested directly, then the server refuses it.
- [ ] AC2: Given a valid session but a missing required request header, when a protected write is requested, then it is refused.
- [ ] AC3: Given public guest checkout, when it is used, then it follows its own validated public route. This story does not prohibit guest order creation.

Current evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.

Acceptance: pending BA criteria review and QA confirmation.

### US-ADM-05 — Add and edit departments, categories and rooms

As a store admin, I want to add and edit departments, categories and rooms, so that I can maintain the catalogue structure.

Priority: Must. Requirement: ADM-05. Original planned week: 2.

Dependencies: US-ADM-01, US-ADM-04

- [ ] AC1: Given valid hierarchy information, when I add a level, then it is saved under the correct parent.
- [ ] AC2: Given an existing level, when I rename it, then its ID and product relationships remain stable.
- [ ] AC3: Given an invalid parent or duplicate sibling name, when I save, then the change is rejected.

Current evidence: Implementation is in the separate DEV completion package; commit, deployment and independent QA are not confirmed.

Acceptance: pending BA criteria review and QA confirmation.

### US-NFR-02 — Have admin passwords protected as hashes

As a store owner, I want to have admin passwords protected as hashes, so that I can reduce exposure of readable credentials.

Priority: Must. Requirement: NFR-02. Original planned week: 2.

Dependencies: None beyond the shared application and test data.

- [ ] AC1: Given configured admin credentials, when authentication data is stored or inspected, then passwords are not persisted as readable text.
- [ ] AC2: Given application logs, API responses and repository files, when inspected, then passwords and database credentials are not exposed.

Current evidence: Baseline implementation exists. Consult the corresponding QA report and rerun acceptance on the reviewed release; this backlog does not grant sign-off.

Acceptance: pending BA criteria review and QA confirmation.

