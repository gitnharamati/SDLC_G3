# Bug Log - Increment 2 (Week 5 build)

Tester: Romit Tejani. Status key: Open / Partly fixed / Closed. Build: main as received 29 November 2026 (Week 5 work, PR 11). Week 4 state is in the Week 4 bug log.

## Closed this week

| ID | Title | How closed |
|---|---|---|
| SG-01 to SG-09 | Nine storefront gaps | Tests TC-69, 70, 76, 77, 79, 80, 89, 90, 91 and TC-W5-SG01 to SG09. Browser look still to run (TC-131) |
| BUG-08 | Duplicate products | Same placement blocked, same name needs confirmation; both are logged according to the developer record. TC-58. HTTP check TC-130 pending. New additions only; old duplicates kept |
| BUG-04 | SQLite file in Git | Ignore rule active, no .sqlite file in main. TC-59. Check TC-133 on your clone |
| OBS-10 | Stray files | Files gone. TC-60 |
| BUG-03 | Lockout rule | Per username + address, 15 minutes, spec message. TC-61 by code review. Behaviour test TC-129 pending |
| OBS-12 | Deleted ids reused | TC-100 and TC-W5-OBS12 |

## Open

### OBS-13 - Lockout may be shared behind the host proxy (Medium if unset)
- `req.ip` is the real client only when `TRUST_PROXY_HOPS` matches Render. The developer added admin-only diagnostics at `GET /api/admin/session` (proxyHops, clientAddress) but did not change Render.
- **To verify (TC-132):** sign in as admin on the live site, open `/api/admin/session`, repeat from a second network, then send 6 wrong passwords from one network and sign in from the other. **Status:** Open.

### OBS-14 - Hosted demo data (Low)
- The QA fixture now has a sold-out and an unavailable product and clean materials, so TC-102 and TC-103 pass on the fixture. The hosted data was not changed (spec C16). **Owner:** Nir. **Status:** Partly fixed.

### OBS-15 - "Price updated" note lost after reload (Low)
- Spec CT-6 and C14 want "Price updated from $24.99 to $26.99". The cart keeps only ids and quantities (C11), so the old price is known only in the same page session. After a reload the new price shows with no note.
- **Question for Nir:** accept, or store prices (conflicts with C11). **Test:** TC-111. **Status:** Open.

### OBS-16 - Developer edited the QA test file; some checks are weak (Low)
- `qa-week4.test.js` now has a "Week 5 maintenance" header. Weak checks: TC-CUS-04-06 (word "sort" in template), TC-CUS-11-04 (`[disabled]` in template), TC-CUS-11-05 (wording string in the component), RT-BUG-03 (constant 15 minutes only), RT-BUG-04 (any active rule containing "sqlite").
- Replaced by real rule checks in `qa-week5.test.js` (TC-W5-SG01 to SG09). **Status:** Open (process).

## Notes
- Developer reports 107 automated checks, 27 PostgreSQL checks, 20 browser scenarios and a passing build. QA has not reproduced the Express-based, PostgreSQL and browser results yet (report section 7).
- The cart does not reserve stock and the old duplicate placements are kept: both are documented developer decisions.
- Dependency audit: README reports no production findings and 16 moderate development-tool findings.
