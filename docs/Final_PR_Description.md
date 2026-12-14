# Complete the Release 1 catalogue and resolve dry-run UI findings

Adds the grouped catalogue, fixed artwork and minimum multi-add stretch. Fixes disappearing stale-order errors, duplicate checkout warnings and empty-note history separators. Adds safe notification diagnostics and audited retries after provider configuration is corrected; it does not claim actual email/SMS delivery.

Includes Week 8 DEV Word/PDF report, updated Week 8 story progress, all 47 baseline requirement mappings, developer validation logs and the final handover. The existing Week 7 report remains included.

## Validation

- API/SQLite: 217 passed, 0 failed, 9 existing QA TODO markers retained.
- PostgreSQL: 63 passed, 0 failed on a disposable local database.
- Chromium: 76 browser scenarios passed, including 18 new release cases and desktop/phone widths.
- Angular production build passed.
- Production dependency audit: 0 vulnerabilities.
- No hosted database or real provider settings were changed.

## Review notes

Migration 007 adds notification retry metadata without resetting data. Review the small TC-W6-34 compatibility change: payment assertions now read internal orderDetail, preserving BC-13 privacy in the shopper response. No other QA tests or TODO markers are changed.

DR-01 needs actual configured test-provider acceptance and email receipt. Independent QA, hosted account/settings checks, UAT and product-owner acceptance remain pending. Admin graphics upload, preferred partial-add and real payments remain deferred/outside the agreed Release 1 candidate.
