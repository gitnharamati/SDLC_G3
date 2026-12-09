# SDLC\_G3 - QA role files

Week 6 report (Romit Tejani, QA)

# **QA Week 6 Report** 

**Tester:** Romit Tejani (0476882), QA / Tester **Project:** Team 3 Home Decor E-Commerce Website 

**Build tested:** <mark>main</mark> at commit <mark>689f391</mark> (6 December 2026). It contains the checkout, staff, inventory and order-limit work from PR 12, the QA follow-up from PR 13 and PR 14 (product identity and review step, merged 4 December). The checkout code is the same as at <mark>e8f9970 ,</mark> where my first runs and screenshots were taken. The separate developer completion package (notifications, two-admin contests, hierarchy tools, 161 checks) is not in the repository, so it is not tested. **Report date:** 6 December 2026 **Hours spent:** 6 

**Test environment:** The new automated tests <mark>( qa-week6.test.js )</mark> were first run in a Linux review environment on Node 22 with all packages installed <mark>( npm ci</mark> ), then on Node v24.23.0 on Windows on 6 December 2026 in a clean clone of <mark>main</mark> (commit <mark>689f391</mark> ), with the same result: 47 tests, 38 pass, 0 fail, 9 todo. The developerʼs suites, the build and the browser tests were run on Node v24.23.0 on Windows between 3 and 5 December 2026, in a clean clone of <mark>main .</mark> The checkout browser cases were run on the local app on 6 and 7 December 2026 (screenshots in the <mark>evidence</mark> folder). 

## **1. Summary** 

Guest checkout and safe order creation work as the Week 6 stories require. Every automated check for US-CUS-19 to US-CUS-23 and US-ADM-12 to US-ADM-14 passes: a guest can order with no account, the server repeats every check, order numbers are unique, a changed price or stock refuses the whole order with no partial change, stock goes down for the exact combination only, a failure rolls everything back, and the last unit is sold once, even with 12 orders racing for 3 units. 

The new tests found nine differences from Nirʼs 18 build clarifications (BC-1 to BC-18). They make up eight issues (CK-01 to CK-08). The ones that matter most before UAT starts on 14 December: the order number takes its date in UTC, so an order placed after 7 p.m. Toronto time gets the next dayʼs date (CK-04); the limit of 5 orders per network in 15 minutes is fixed in the code and will block testers who share a network (CK-06); the shopperʼs confirmation shows the order status and payment flag, which the spec keeps for admins (CK-07); and a mobile number may start with 0 or 1 (CK-02). Email and SMS notification is still not built (CK-08, CUS-24). 

One BA item is already done. BC-17 (stock edits after a sale) is marked “change neededˮ, but the product editor already sends the stock it loaded and the server refuses a stale save (TC-180). I recorded only a small observation (OBS-17). 

I also answered the six review points in the developerʼs <mark>PR12</mark> _ <mark>QA</mark> _ <mark>Response.md</mark> (section 3), recorded the results of four Week 5 checks (section 9) and retested PR 14 (section 6). 

PR 14 replaces the Week 5 duplicate rule with the BAʼs identity rule (name + department + category + room). Five new independent tests pass (section 6). I also found that the developer edited my <mark>qa-week5.test.js</mark> again, although the PR note says QA-owned tests were not edited (OBS-20). 

Results: <mark>qa-week6.test.js</mark> has 47 tests, **38 pass** , 0 fail, **9 todo** (the open items). In the review environment (Node 22) the whole suite with it is 194 tests, 185 pass, 0 fail, 9 todo, and the developerʼs own 147 tests all pass in repeat runs. Test cases: 67 in the workbook, 54 Pass, 10 Open, 3 Partial. Of the 10 checkout browser cases (6 and 7 December), 6 pass, 1 is Open as expected (TC-193 shows the delivery and status wording, CK-03 and CK-07) and 3 are partial (one screenshot is missing, noted for each) (section 7). Recommendation: accept guest checkout and order creation for Increment 3 as a partial acceptance, on condition that CK-02, CK-04, CK-06 and CK-07 are fixed before the 13 December build freeze, CK-08 is built before UAT. 

## **2. Scope and method** 

Following Nirʼs Week 6 plan (“Guest checkout and safe order creationˮ), the Week 6 user stories, the Increment 3 specification (build clarifications BC-1 to BC-18) and the UAT scripts A to D. 

- Read the stories, the specification, the UAT scripts, <mark>PR12</mark> _ <mark>QA</mark> _ <mark>Response.md</mark> and the code: <mark>checkout-rules.js</mark> , <mark>checkout.js , orders.js , order-store.js , update-product.js , delete-product.js</mark> , <mark>checkout.component.html</mark> and <mark>.ts .</mark> Wrote <mark>apps/api/test/qa-week6.test.js</mark> (47 tests: 42 for checkout and order creation, 5 for PR 14). It uses disposable in-memory databases and loopback servers. Expected wording and amounts come from the specification, not from the app. Races are run with simultaneous requests. A trigger forces a failure inside the order transaction to prove the rollback. 

- Open items are marked <mark>todo</mark> in the file, so <mark>npm test</mark> stays green and the tests start passing when the code changes. Wrote 67 cases in <mark>QA</mark> _ <mark>Test</mark> _ <mark>Plan</mark> _ <mark>and</mark> _ <mark>Results</mark> _ <mark>Increment3</mark> _ <mark>Week6.xlsx</mark> (TC-131 to TC-199). 

- Not covered: email and SMS notification (CUS-24, not built), order status steps and payment rules beyond the checkout (ADM-16 to ADM-19), contesting (ADM-20), the developer completion package, the 27 PostgreSQL tests (no disposable database) and the hosted data. 

## **3. Response to the PR 12 review points** 

|**#**|**Developerʼs point**|**Result**|**Evidence**|
|---|---|---|---|
|1|Category links and three-click<br>browsing restored|**Accepted**|TC-135:<br>qa-week4.test.js50 of<br>50 on Node 24; browser scenario<br>passes; live walk-through|
|2|week5.test.js now expects|**Accepted, with advice**|TC-136: a new database is at|
||schema version of at least 3||version 5, so the check still proves|



||||data is kept. Add one exact-<br>version test so a surprise jump is<br>noticed|
|---|---|---|---|
|3|Exhausted payment checks show<br>manual review|**Accepted**|TC-137:<br>staff-orders.test.js<br>15 of 15; browser scenario passes|
|4|Order quota and request guard|**Behaviour accepted, policy open**|TC-138, TC-170 to TC-172. The<br>limit must become a setting (CK-<br>06)|
|5|Browser evidence is repeatable|**Accepted, one finding**|TC-139: 52 scenarios pass after a<br>build. Without a build the first run<br>fails with a confusing message<br>(OBS-18)|
|6|PostgreSQL command fails clearly<br>without a test database|**Accepted**|TC-140: exit code 1 and a clear<br>message. The PostgreSQL suites<br>are outside this report|



## **4. Results by story** 

|**Story**|**Result**|**Evidence**|
|---|---|---|
|US-CUS-19 Check out without an account|Pass|TC-141|
|US-CUS-20 Field messages|Pass for behaviour; wording differs (CK-01,<br>CK-02)|TC-143 to TC-151, TC-184|
|US-CUS-21 Unique order number|Pass; date uses UTC (CK-04)|TC-152 to TC-157|
|US-CUS-22 Checkout is a test|Pass|TC-158, TC-159|
|US-CUS-23 Current prices, options and stock|Pass|TC-160 to TC-163|
|US-ADM-12 Reduce stock for each<br>combination|Pass|TC-164|
|US-ADM-13 Order and stock saved together|Pass|TC-165, TC-166|
|US-ADM-14 No two customers buy the last<br>unit|Pass|TC-167 to TC-169|



## **5. The 18 build clarifications (BC-1 to BC-18)** 

|**BC**|**Result**|**Notes**|
|---|---|---|
|1|Built|13 provinces, no country field (TC-142)|
|2|Built on the page; server differs|The page shows the spec wording for every<br>field (TC-184). The serverʼs own messages for<br>name, street address and city say “Enter a<br>valid …ˮ (CK-01)|
|3|Not built|“Enter an email or a 10-digit mobile number.ˮ<br>on the page and on the server (CK-01)|
|4|Partly|Length and format checked. First digit 2 to 9<br>not checked (CK-02). “+1ˮ for SMS depends<br>on notification|
|5|Built|All problems at once; server repeats the<br>checks (TC-143, TC-151)|
|6|Not built|Checkout says “Calculated at checkoutˮ (CK-<br>03); seen in the browser (TC-193)|
|7|Built|Notes “Price changed to $26.99ˮ, “Only N<br>leftˮ, “No longer availableˮ (TC-160, TC-161)|
|8|Partly|Format and running number correct; date<br>taken in UTC (CK-04)|
|9|Built|Same attempt returns the saved order (TC-<br>155)|
|10|Partly|Refused with ATTEMPT_REUSED; wording<br>differs (CK-05)|
|11|Partly|5 orders per 15 minutes, 40 requests a minute<br>and the cap work. The order limit is not a|



|||setting (CK-06). The sixth order is refused in<br>the browser (TC-191)|
|---|---|---|
|12|Built|Stock stays reduced; order stays Received<br>(TC-174)|
|13|Not built|Page and API show status and payment flag<br>(CK-07); seen in the browser (TC-193)|
|14, 15|Not built|The confirmation says “Email and SMS<br>delivery are not connected in this previewˮ<br>(CK-08)|
|16|Built|SIM- plus 6 digits (TC-159)|
|17|Built|Editor and Adjust stock refuse stale stock (TC-<br>180, TC-181); see OBS-17|
|18|Built|Exact message “This product has orders. Hide<br>it instead.ˮ (TC-182)|



## **6. PR 14: product identity and review step** 

BAʼs clarification of 29 November replaces the Week 5 rule (placement blocked, same name needs confirmation). A product is now identified by name + department + category + room. The admin presses Review product, which checks everything and writes nothing, then confirms or goes back. 

|**Check**|**Result**|**Test**|
|---|---|---|
|Exact duplicate (case and outer spaces<br>ignored) gets 409 PRODUCT_EXISTS; hidden<br>products count|Pass|TC-195|
|Different name in the same room, and the<br>same name in another room, are accepted with<br>no acknowledgement|Pass|TC-195|
|Review product adds no product, option, audit<br>or photo rows; needs a session; bad drafts get<br>400; saving checks again|Pass|TC-196|
|Renaming follows the same rule and keeps the<br>product, option and stock ids|Pass|TC-197|
|Two admins saving the same new product at<br>once create one|Pass|TC-198|
|Review and save need the admin request<br>header|Pass|TC-199|



Two notes. First, the Week 5 results for BUG-08 (TC-58, TC-130) describe the old rule and are now out of date. Second, the developer edited my <mark>qa-week5.test.js</mark> (formatting and <mark>TC-REPO-01 )</mark> , although <mark>Product</mark> _ <mark>Identity</mark> _ <mark>Confirmation.md</mark> says QA-owned tests were not edited (OBS-20). The <mark>TC-REPO-01</mark> change is the one I planned: it now asks Git what is tracked (OBS-19 closed). It needs a real Git checkout, so it will fail in a zip download without <mark>.git .</mark> 

## **7. Browser results (6 and 7 December)** 

Run on the local app in a clean clone of <mark>main ( 689f391 )</mark> with a fresh database file, in the Brave browser. Screenshots are in the <mark>evidence</mark> folder and the workbook lists them for each case. 

|**Case**|**Result**|**What I saw**|
|---|---|---|
|TC-183 Guest checkout|Pass|Cart total $89.97, order placed, cart empty.<br>The confirmation for this exact order was not<br>captured; the confirmation for order HD-<br>261207-0003 shows the HD- number, the test-<br>order text, the line and the total|
|TC-184 Messages|Pass|A message beside every problem field at once,<br>first field focused, typed text kept. The page<br>shows the spec wording for name, street, city,<br>postal code, province and mobile|
|TC-185 Mobile only|Partial|The page accepts a mobile number with no<br>email. A bad postal code held back the submit,<br>so “Number ending in 123ˮ was not captured|
|TC-186 Test order|Pass|Test notices on checkout and confirmation; no<br>card fields|



|TC-188 Last unit|Pass|Two windows: one confirmation, the other<br>“Only 0 leftˮ with a $0.00 total; staff stock 0|
|---|---|---|
|TC-189 Dropped connection|Pass|Offline error with Check saved order; “No<br>saved order was found…ˮ; one order<br>afterwards|
|TC-190 Staff view|Partial|Orders Paid and stock reduced; the order<br>detail page (lines, E1, E2) was not captured|
|TC-191 Order limit|Pass|Sixth order refused with the specified<br>message|
|TC-192 Phone width and keyboard|Partial|320 px fits with messages beside the fields;<br>390 px and keyboard-only not captured|
|TC-193 Delivery and status|Open|“Delivery: Calculated at checkoutˮ (CK-03);<br>“Status: Paidˮ shown to the shopper (CK-07)|



The confirmation also says “Email and SMS delivery are not connected in this previewˮ (CK-08) and hides most of the contact <mark>( q•••@gmail.com</mark> ). 

## **8. Issues** 

|**ID**|**Severity**|**Finding**|**Test**|
|---|---|---|---|
|CK-01|Low|The serverʼs messages for name,<br>street address and city say “Enter<br>a valid …ˮ (the page itself shows<br>the spec wording), and the “no<br>email or mobileˮ message differs<br>on the page and the server (BC-2,<br>BC-3)|TC-145, TC-147, TC-184|
|CK-02|Medium|Mobile numbers starting with 0 or<br>1 are accepted (BC-4)|TC-149|
|CK-03|Low|Checkout still says “Delivery:<br>Calculated at checkoutˮ (BC-6)|TC-176|
|CK-04|Medium|Order date uses UTC: 9:30 p.m.<br>Toronto on 14 December gives<br>HD-261215-0001 (BC-8)|TC-154|
|CK-05|Low|Wording of the “checkout already<br>usedˮ message (BC-10)|TC-157|
|CK-06|Medium (High for UAT)|The limit of 5 orders per network<br>is written into<br>orders.js;BC-11<br>wants a setting, 50 on the UAT<br>site|TC-173, TC-191|
|CK-07|Medium|The confirmation page and the API<br>response show order status and<br>payment flag to shoppers (BC-13)|TC-175, TC-193|
|CK-08|High (schedule)|Email and SMS notification not<br>built (CUS-24, BC-14, BC-15).<br>Needed before the 13 December<br>freeze|TC-177|
|OBS-17|Low|If a product has no orders yet, the<br>API accepts a stock save without<br>the stock it loaded. The Angular<br>editor always sends it|TC-180|
|OBS-21|Low|The “Check saved orderˮ button<br>also appears beside “Too many<br>new test orders from this networkˮ<br>and “Your cart changedˮ, where<br>no saved order can exist|TC-188, TC-191|
|OBS-18|Low|npm run test:browser fails with<br>“expected 4, received 0ˮ if the<br>web app was not built. A clear<br>message or an automatic build<br>would help|TC-139|
|OBS-19|Low (closed)|My<br>TC-REPO-01failed on a|TC-134|



|||machine with a local<br>home-<br>decor.sqlite . The developer<br>changed it in PR 14 to check what<br>Git tracks, which is what I wanted||
|---|---|---|---|
|OBS-20|Low|The developer edited<br>qa-<br>week5.test.js(formatting and<br>TC-REPO-01)although the PR note<br>says QA tests were not edited.<br>Please ask before changing QA<br>files. The new<br>TC-REPO-01needs<br>gitand a<br>.gitfolder|TC-134|



## **9. Carry-over from Week 5** 

|**Case**|**Result**|
|---|---|
|TC-131 browser pass|**Pass.**52 scenarios after a build (first run failed because the app was<br>not built)|
|TC-132 live site, two networks (OBS-13)|**Pass.**Lockout on one network, sign-in from the other. The two<br>clientAddressvalues were not captured|
|TC-133 database file not tracked (BUG-04)|**Pass.**<br>git ls-files apps/api/data printed nothing|
|TC-134 npm ci, npm test, build on Node 24|**Pass**with OBS-19: 146 tests, 145 pass, 1 fail on my first run; 22 of 22 in<br>a clean clone|



## **10. Questions** 

1. **Nir:** what should the order-limit setting be called, and what is the default outside UAT (BC-11)? 

2. **Nir / Omkumar:** should the API stop returning status and payment data for shoppers, and not only the page (BC-13)? 

3. **Nir:** BC-8 uses Toronto time. Confirm that daylight saving is handled by the time zone (America/Toronto) and not a fixed offset. 

4. **Omkumar:** when will the completion package (notification, contests) be on <mark>main ?</mark> I cannot test it before then, and the UAT dry run is on 9 December. 

5. **Nir:** the UAT scripts use products from the hosted demo data (for example Total Blackout Curtain Panel). The local sample data has only three products. Which data will UAT use (OBS-14)? 

## **11. Check against the Week 6 plan** 

|**Plan item**|**Result**|
|---|---|
|Guest checkout|Pass (TC-141)|
|Required-field validation|Pass for behaviour; three messages differ (CK-01, CK-02)|
|Unique order number|Pass; date issue (CK-04)|
|Test-order notice|Pass (TC-158)|
|Current-data checks|Pass (TC-160 to TC-163)|
|Transactional stock|Pass (TC-164 to TC-166)|
|Concurrency|Pass (TC-167 to TC-169)|



## **12. Files in this submission** 

<mark>QA</mark> _ <mark>Week6</mark> _ <mark>Report.pdf</mark> (this report), <mark>QA</mark> _ <mark>Test</mark> _ <mark>Plan</mark> _ <mark>and</mark> _ <mark>Results</mark> _ <mark>Increment3</mark> _ <mark>Week6.xlsx</mark> (67 cases, with a screenshot column), <mark>Bug</mark> _ <mark>Log.md</mark> , the <mark>evidence</mark> folder (16 screenshots) and the test code <mark>apps/api/test/qa-week6.test.js .</mark> 

