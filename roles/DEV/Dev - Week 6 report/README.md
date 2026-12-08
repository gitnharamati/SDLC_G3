# SDLC\_G3 - Dev role files - Week 6

Omkumar Patel · Developer · Student ID 0480176  
Home Décor Course Project · Team 3


Team 3 Home Décor — Software Development Life Cycle Omkumar Patel, Developer Prepared: 7 December 2026 Repository reviewed: main, commit 689f391 

## Development completed 

This week’s report covers the work in PRs #12, #13 and #14, now merged into main. It includes guest checkout, a staff workspace and follow-up changes requested by the BA and QA. Checkout and staff work are reported here as Week 6 work, separate from the Week 5 cart update. 

## Checkout and staff workspace 

Customers can enter contact and delivery details, place a test order and receive an order number. The server checks current product data and saves the order with its stock changes. Payment is simulated; no real charge is taken. Staff can view inventory, order details and payment information, adjust stock with a reason, and record the next allowed order event. 

## Product and interface improvements 

The staff portal has a visible entry point. Inventory Adjust scrolls to the form and focuses the stock field. Save or Cancel returns the admin to the earlier list position; a failed save keeps the form open. Product creation now includes an eligibility review and a separate confirmation before saving. Duplicate checks use the product name and its department, category and room, allowing the same name in a different valid location. The storefront also received smoother navigation, a back-to-top button and timed search guidance. 

## Documentation and team work 

I prepared a requirement-linked user story backlog and separate weekly story files, with acceptance criteria, recorded progress and remaining work. These support the BA’s V2 user story document and remain subject to team review. I also reviewed the QA screenshot index and shared notes on evidence gaps and screenshot links. The latest repository commit fixes the Excel image paths. 

## Testing evidence 

QA screenshots show 22 passing checks for qa-week5.test.js, 15 for staff-orders.test.js, 25 storefront browser scenarios and 13 staff browser scenarios. Build and additional navigation checks are also captured. These are December retests of earlier builds, not a fresh full-suite result for commit 689f391 or acceptance of every PR #14 change. Failed initial runs and successful reruns are retained in the evidence. 

## Remaining work 

Complete QA review of the latest merged changes, including product review and duplicate identity. Record the full test-suite result, PostgreSQL checks and the two-network hosted sign-in check. Email/SMS delivery, two-admin order contesting, hierarchy editing and the inactivity-timeout change are not confirmed delivered in reviewed main. Additional completion code was prepared separately and needs integration and QA. Final browser coverage, BA scope decisions and UAT remain open. 

References: PR #12; PR #13; PR #14; QA evidence 

