# Product identity and confirmation

BA clarification dated 29 November 2026 replaces the earlier placement-only rule.

Identity is name + department + category + room. Room IDs already identify a room within a category and department; the placement relationship is validated first. Name comparison trims outer spaces and ignores case. Different names can share placement; the same name can occur elsewhere without an acknowledgement. Exact duplicates return HTTP 409 PRODUCT_EXISTS on both create and rename. Hidden products count as existing products. Existing records are not merged, deleted or renumbered.

Review product calls the protected POST /api/admin/products/confirm endpoint. It validates the complete draft, hierarchy, options, stock, price and attached photos, with no product or audit insertion. The admin then chooses Confirm product and save or Back to editing. A changed draft must pass review again. All inputs remain available after errors. The save endpoint repeats validation; a successful preview is not an exemption.

The shared confirmProduct(input, context, checks) interface runs mandatory input validation and an extensible list of eligibility rules. Adapters provide current placement validity and existing records for SQLite and PostgreSQL. New rules can be registered in productChecks or supplied by an alternative confirmation policy. The same duplicate rule is called from edit validation, excluding the edited product's own ID. PostgreSQL creation and renaming share an advisory transaction lock; SQLite uses BEGIN IMMEDIATE for writes. This prevents two simultaneous supported API writes from creating the same identity after both pass preview. Direct manual database writes are outside this application guard.

Product IDs, variant IDs, photos, stock and order links do not change when a product is renamed. The system cannot infer that a newly named item is the same physical manufacturer product: that requires stable external identifiers.

Scanning and variant SKU mappings to POS/ERP are recommended future work. No scanner, SKU IQ connector or real-time external sync is included in this change. A SKU normally identifies a size/colour variant rather than replacing the product's internal ID.

Validation: 147 API/SQLite checks including current main QA Week 5 tests; 40 PostgreSQL checks; 25 storefront browser scenarios; Angular build passed. Developer-owned tests for the earlier placement-only rule were updated to the BA's new rule. QA-owned acceptance tests were not edited. Browser evidence checks exact duplicates, confirmation without writes, Back to editing, different names in one placement and successful confirmed creation. Current main at preparation: c6cdecf. Apply on a new branch from updated main after PR 13.
