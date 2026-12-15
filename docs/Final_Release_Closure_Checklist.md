# Release 1 closure checklist

12 December 2026. Code candidate based on main 9799e5b. Do not mark project acceptance complete from developer tests alone.

| Item | Evidence/status | Owner |
| --- | --- | --- |
| Week 7 lifecycle and two-admin contests | Included from merged PR 15; regression tests supplied | DEV / QA retest |
| Week 8 grouped catalogue and fixed graphics | Implemented in this branch; browser evidence supplied | DEV / QA review |
| Minimum multi-add stretch | Implemented; preferred partial-add remains deferred | BA / QA scope acceptance |
| DR-02 stale event feedback | Fixed and browser regression supplied | QA retest |
| DR-03 repeated warnings and quantity explanation | Fixed and browser regression supplied | QA retest |
| DR-01 email/SMS | Adapter, safe diagnostics and recovery implemented; actual configured provider acceptance not verified | Hosting operator / QA |
| Two real hosted staff identities | Code supports them; configure privately and prove independent actors | Hosting operator / QA |
| UAT quota 50, payment always_paid, proxy setting | Operator verifies actual host configuration | Hosting operator / QA |
| QA TODO reconciliation | Nine existing markers retained; compare against current code and independent run | Romit |
| QA TC-W6-34 contract edit | Two result lookups changed to internal orderDetail; same assertions retained | Romit review |
| UAT stock and demo product names | See BA Week 8 dry-run report; no automated production reset | Nir / Romit |
| Script A1/B8 clarification | Room navigation wording and reopening editor before price restoration | Nir |
| Phone and other browser evidence | Automated Chromium widths provided; wider browser/physical-device checks pending | QA |
| Reviewed PR and exact commit | Not pushed/merged by this package | Team |
| Database backup, build freeze, tag, deployment and smoke test | Planned release operations; record evidence | Team |
| UAT 14–17 December | Tester results, defect retests and product-owner acceptance pending | BA / QA / product owner |
| Final release 18 December | Depends on readiness and acceptance; no release claimed here | Team |

ADM-11 is explicitly deferred under the BA Release 2 backlog. CUS-09 is fixed artwork only. Final requirements coverage lists all 47 baseline requirements without presenting a partial/deferred requirement as Done.
