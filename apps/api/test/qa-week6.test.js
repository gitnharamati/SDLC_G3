// QA Week 6: guest checkout and safe order creation (CUS-19 to CUS-23, ADM-12 to ADM-14).
// Independent of the developer's tests. Uses disposable in-memory databases and loopback servers.
// Tests marked todo describe open items from the BA build clarifications (BC-1 to BC-18); they report as TODO,
// not as failures, and start passing when the developer changes the behaviour.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDatabase } from '../src/database.js';
import { createApp } from '../src/app.js';
import { placeOrder, orderDetail, recoverOrder, paymentMode, settlePayment } from '../src/orders.js';
import { updateProduct } from '../src/update-product.js';
import { deleteProduct } from '../src/delete-product.js';

const root = new URL('../../../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const html = read('apps/web/src/app/checkout.component.html');
const checkoutTs = read('apps/web/src/app/checkout.component.ts');
const ordersSource = read('apps/api/src/orders.js');

const customer = { fullName: 'QA Tester', email: 'qa.tester@example.com', mobile: '', address1: '100 Queen St W', address2: '', city: 'Toronto', province: 'ON', postalCode: 'M5H 2N2', notes: '' };
const line = (variantId = 1, qty = 1, priceCents = 2499, productId = 1) => ({ productId, variantId, qty, priceCents });
const body = (over = {}, lines = [line()]) => ({ attemptId: randomUUID(), customer: { ...customer, ...over }, lines });
const stock = (db, id) => db.prepare('SELECT stock FROM product_variants WHERE id=?').get(id).stock;
const count = (db, table) => Number(db.prepare(`SELECT COUNT(*) n FROM ${table}`).get().n);
const problems = async (over, db = openDatabase(':memory:')) => {
  try { await placeOrder(db, body(over)); return null; } catch (e) { return e.code === 'CHECKOUT_FIELDS' ? e.extra.fields : { code: e.code, message: e.message }; }
};
const noPeriod = text => String(text ?? '').replace(/\.$/, '');
async function serve(db, t) {
  const server = createApp(db, { password: 'local-test-password-only' }).listen(0, '127.0.0.1');
  await once(server, 'listening'); t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const post = (path, json, headers = { 'X-Checkout-Request': '1' }) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof json === 'string' ? json : JSON.stringify(json) });
  return { base, post };
}

// ---------- CUS-19, CUS-20: form and validation ----------
test('TC-W6-01 (US-CUS-19) a guest places an order over HTTP with no account, cookie or password', async t => {
  const db = openDatabase(':memory:'); const { post } = await serve(db, t);
  const res = await post('/api/checkout/orders', body());
  assert.equal(res.status, 201);
  const { order } = await res.json();
  assert.match(order.orderNumber, /^HD-\d{6}-\d{4,}$/);
  assert.equal(order.testOrder, true);
  assert.ok(!/type="password"|Create account|Register|Sign in/i.test(html), 'checkout page asks for no sign-in or registration');
});

test('TC-W6-02 (BC-1) delivery is Canada only: 13 provinces and territories, no country field', async () => {
  for (const province of ['AB','BC','MB','NB','NL','NS','NT','NU','ON','PE','QC','SK','YT']) {
    const db = openDatabase(':memory:'); assert.equal(await problems({ province }, db), null, province);
  }
  for (const province of ['', 'ZZ', 'Ontario', 'US', 'on']) assert.ok((await problems({ province }))?.province, `"${province}" refused`);
  const keys = [...checkoutTs.matchAll(/key:'(\w+)'/g)].map(m => m[1]);
  assert.ok(keys.length >= 6 && !keys.includes('country'));
});

test('TC-W6-03 (US-CUS-20 AC1, AC2, BC-5) an empty form shows every message at once and saves nothing', async () => {
  const db = openDatabase(':memory:');
  await assert.rejects(placeOrder(db, body({ fullName: '', address1: '', city: '', province: '', postalCode: '', email: '', mobile: '' })), e => {
    const f = e.extra.fields; assert.equal(e.code, 'CHECKOUT_FIELDS'); assert.equal(e.status, 400);
    for (const key of ['fullName', 'address1', 'city', 'province', 'postalCode', 'email']) assert.ok(f[key], `message for ${key}`);
    return true;
  });
  assert.equal(count(db, 'orders'), 0); assert.equal(stock(db, 1), 12);
});

test('TC-W6-04 (BC-2) province, postal code, email and mobile messages use the specified wording', async () => {
  const f = await problems({ province: '', postalCode: '12345', email: 'not-an-email', mobile: '123' });
  assert.equal(noPeriod(f.province), 'Choose a province or territory');
  assert.equal(noPeriod(f.postalCode), 'Enter a postal code like K1A 0B1');
  assert.equal(noPeriod(f.email), 'Enter an email like name@example.com');
  assert.equal(noPeriod(f.mobile), 'Enter a 10-digit mobile number');
});

test('TC-W6-05 (BC-2) full name, street address and city messages use the specified wording', { todo: 'BC-2: messages still say "Enter a valid ..." with a length hint' }, async () => {
  const f = await problems({ fullName: '', address1: '', city: '' });
  assert.equal(noPeriod(f.fullName), 'Enter your full name');
  assert.equal(noPeriod(f.address1), 'Enter your street address');
  assert.equal(noPeriod(f.city), 'Enter your city');
});

test('TC-W6-06 (US-CUS-20 AC3, BC-3) email or mobile is required; either one alone is accepted', async () => {
  assert.ok((await problems({ email: '', mobile: '' })).email, 'no contact: message beside Email');
  assert.equal(await problems({ email: 'a@example.com', mobile: '' }), null);
  assert.equal(await problems({ email: '', mobile: '416 555 0123' }), null);
});

test('TC-W6-07 (BC-3) the "no email or mobile" message says an order number will be sent', { todo: 'BC-3: wording is "Enter an email or a 10-digit mobile number."' }, async () => {
  assert.equal(noPeriod((await problems({ email: '', mobile: '' })).email), 'Enter an email or a mobile number so we can send your order number');
});

test('TC-W6-08 (BC-4) mobile numbers: spaces, dashes and brackets are removed; length and characters are checked', async () => {
  for (const mobile of ['416 555 0123', '(416) 555-0123', '416-555-0123', '4165550123']) assert.equal(await problems({ mobile }), null, mobile);
  for (const mobile of ['416555012', '41655501234', '416-555-01AB', '++4165550123']) assert.ok((await problems({ mobile }))?.mobile, `${mobile} refused`);
});

test('TC-W6-09 (BC-4) the first digit of a mobile number must be 2 to 9', { todo: 'BC-4: 1234567890 and 0165550123 are still accepted' }, async () => {
  for (const mobile of ['123 456 7890', '016 555 0123']) assert.ok((await problems({ mobile }))?.mobile, `${mobile} should be refused`);
});

test('TC-W6-10 field limits, spaces-only input, postal codes and emails', async () => {
  assert.equal(await problems({ fullName: 'A'.repeat(80), address1: 'B'.repeat(100), city: 'C'.repeat(60), notes: 'N'.repeat(200) }), null);
  const over = await problems({ fullName: 'A'.repeat(81), address1: 'B'.repeat(101), city: 'C'.repeat(61), notes: 'N'.repeat(201) });
  for (const key of ['fullName', 'address1', 'city', 'notes']) assert.ok(over[key], key);
  const blank = await problems({ fullName: '   ', address1: '   ', city: '   ' });
  for (const key of ['fullName', 'address1', 'city']) assert.ok(blank[key], `spaces only: ${key}`);
  for (const postalCode of ['K1A 0B1', 'k1a0b1', 'M5H 2N2']) assert.equal(await problems({ postalCode }), null, postalCode);
  for (const postalCode of ['12345', 'D1A 0B1', 'K1A 0B', 'K1A-0B1x', '']) assert.ok((await problems({ postalCode }))?.postalCode, postalCode);
  for (const email of ['a@b', '@example.com', 'a b@example.com', 'a@@example.com']) assert.ok((await problems({ email }))?.email, email);
});

test('TC-W6-11 (CO-2, BC-5) the server repeats every check over HTTP', async t => {
  const db = openDatabase(':memory:'); const { post } = await serve(db, t);
  assert.equal((await post('/api/checkout/orders', body(), {})).status, 403, 'missing X-Checkout-Request header');
  const bad = await post('/api/checkout/orders', body({ fullName: '', postalCode: 'bad' }));
  assert.equal(bad.status, 400); const data = await bad.json();
  assert.equal(data.code, 'CHECKOUT_FIELDS'); assert.ok(data.fields.fullName && data.fields.postalCode);
  assert.equal(bad.headers.get('cache-control'), 'no-store');
  assert.equal((await post('/api/checkout/orders', '{not json')).status, 400);
  assert.equal(count(db, 'orders'), 0);
});

// ---------- CUS-21: order number ----------
test('TC-W6-12 (US-CUS-21 AC1, BC-8) the confirmation carries an order number HD-YYMMDD-NNNN', async () => {
  const db = openDatabase(':memory:'); const order = await placeOrder(db, body());
  assert.match(order.orderNumber, /^HD-\d{6}-\d{4,}$/);
  const utc = new Date().toISOString().slice(2, 10).replaceAll('-', '');
  const toronto = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: '2-digit', month: '2-digit', day: '2-digit' }).format(new Date()).replaceAll('-', '');
  assert.ok([utc, toronto].includes(order.orderNumber.slice(3, 9)), 'date part is today');
});

test('TC-W6-13 (US-CUS-21 AC2) 25 simultaneous orders get 25 different numbers; the running number only grows', async () => {
  const db = openDatabase(':memory:'); db.prepare('UPDATE product_variants SET stock=100 WHERE id=1').run();
  const orders = await Promise.all(Array.from({ length: 25 }, () => placeOrder(db, body())));
  const numbers = orders.map(o => o.orderNumber);
  assert.equal(new Set(numbers).size, 25);
  const running = numbers.map(n => Number(n.split('-')[2])).sort((a, b) => a - b);
  assert.deepEqual(running, [...running].sort((a, b) => a - b)); assert.equal(new Set(running).size, 25);
  assert.equal(stock(db, 1), 75);
});

test('TC-W6-14 (BC-8, D18) the order date is the date in Toronto, not UTC', { todo: 'BC-8: the date is taken from the UTC timestamp, so orders after 7 p.m. Toronto time get the next day' }, async () => {
  const db = openDatabase(':memory:');
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-15T02:30:00Z') }); // 9:30 p.m. Toronto on 14 Dec 2026
  try { assert.match((await placeOrder(db, body())).orderNumber, /^HD-261214-\d{4,}$/); } finally { mock.timers.reset(); }
});

test('TC-W6-15 (US-CUS-21 AC3, BC-9) repeating the same attempt returns the same order, one deduction, one payment', async () => {
  const db = openDatabase(':memory:'); const same = body(); const first = await placeOrder(db, same);
  const again = await placeOrder(db, same);
  assert.equal(again.id, first.id); assert.equal(again.orderNumber, first.orderNumber);
  assert.equal(stock(db, 1), 11); assert.equal(count(db, 'orders'), 1); assert.equal(count(db, 'payment_attempts'), 1);
  assert.equal((await recoverOrder(db, same.attemptId)).orderNumber, first.orderNumber);
  await assert.rejects(recoverOrder(db, randomUUID()), e => e.code === 'NOT_FOUND' && e.status === 404);
});

test('TC-W6-16 (BC-10) the same attempt with different details is refused and changes nothing', async () => {
  const db = openDatabase(':memory:'); const first = body(); await placeOrder(db, first);
  await assert.rejects(placeOrder(db, { ...first, lines: [line(1, 3)] }), e => e.code === 'ATTEMPT_REUSED' && e.status === 409);
  assert.equal(stock(db, 1), 11); assert.equal(count(db, 'orders'), 1);
});

test('TC-W6-17 (BC-10) the reuse message says the checkout was already used', { todo: 'BC-10: wording still says "This checkout attempt already belongs to another order."' }, async () => {
  const db = openDatabase(':memory:'); const first = body(); await placeOrder(db, first);
  await assert.rejects(placeOrder(db, { ...first, lines: [line(1, 3)] }), e => e.message === 'This checkout was already used for another order. Reload the page to start again.');
});

// ---------- CUS-22: test order ----------
test('TC-W6-18 (US-CUS-22 AC1, AC2) the page says it is a test, and there is no card entry', () => {
  assert.ok(html.includes('This is a test order. No payment was taken.'));
  assert.ok(/no money will be charged/i.test(html));
  const keys = [...checkoutTs.matchAll(/key:'(\w+)'/g)].map(m => m[1]);
  assert.ok(!keys.some(k => /card|cvv|cvc|expiry/i.test(k)), 'no card fields');
});

test('TC-W6-19 (US-CUS-22 AC2, BC-16) the payment simulator is fake and refuses unsafe modes in production', async () => {
  const db = openDatabase(':memory:'); const order = await placeOrder(db, body());
  const detail = await orderDetail(db, order.id);
  assert.match(detail.payments[0].reference, /^SIM-\d{6}$/); assert.equal(detail.payments[0].reference, 'SIM-' + String(order.id).padStart(6, '0'));
  const before = process.env.NODE_ENV; process.env.NODE_ENV = 'production';
  try { assert.throws(() => paymentMode('always_not_paid')); assert.equal(paymentMode('always_paid'), 'always_paid'); } finally { if (before === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = before; }
});

// ---------- CUS-23: current data ----------
test('TC-W6-20 (US-CUS-23 AC1, BC-7) a changed price refuses the whole order with a note, then a new attempt works', async () => {
  const db = openDatabase(':memory:'); db.prepare('UPDATE products SET price_cents=2699 WHERE id=1').run();
  await assert.rejects(placeOrder(db, body()), e => e.code === 'CART_CHANGED' && e.status === 409 && e.extra.lineErrors[0].note === 'Price changed to $26.99');
  assert.equal(count(db, 'orders'), 0); assert.equal(stock(db, 1), 12);
  const ok = await placeOrder(db, body({}, [line(1, 1, 2699)])); assert.equal(ok.totalCents, 2699);
});

test('TC-W6-21 (US-CUS-23 AC2, BC-7) not enough stock or a wrong option pair: no order, no partial stock change', async () => {
  const db = openDatabase(':memory:');
  await assert.rejects(placeOrder(db, body({}, [line(1, 2), line(3, 1)])), e => e.extra.lineErrors.some(l => l.variantId === 3 && l.note === 'Only 0 left'));
  assert.equal(stock(db, 1), 12, 'the valid line was not deducted'); assert.equal(count(db, 'orders'), 0);
  await assert.rejects(placeOrder(db, body({}, [line(7, 1, 4999, 1)])), e => e.extra.lineErrors[0].note === 'No longer available');
  await assert.rejects(placeOrder(db, body({}, [line(1, 13)])), e => e.extra.lineErrors[0].note === 'Only 12 left');
  assert.equal(count(db, 'orders'), 0);
});

test('TC-W6-22 (US-CUS-23 AC3) a hidden or deleted product in an old cart cannot be ordered', async () => {
  const db = openDatabase(':memory:'); db.prepare('UPDATE products SET available=0 WHERE id=1').run();
  await assert.rejects(placeOrder(db, body()), e => e.extra.lineErrors[0].note === 'No longer available');
  db.prepare('UPDATE products SET available=1 WHERE id=1').run(); assert.equal(await deleteProduct(db, 3), true);
  await assert.rejects(placeOrder(db, body({}, [line(11, 1, 3999, 3)])), e => e.extra.lineErrors[0].note === 'No longer available');
  assert.equal(count(db, 'orders'), 0);
});

test('TC-W6-23 cart tampering: client prices, quantities, duplicates and totals are checked on the server', async () => {
  const db = openDatabase(':memory:');
  await assert.rejects(placeOrder(db, body({}, [line(1, 1, 1)])), e => e.extra.lineErrors[0].note === 'Price changed to $24.99');
  for (const bad of [line(1, 0), line(1, -1), line(1, 1.5), line(1, 1_000_000), line(1, 1, 0)]) await assert.rejects(placeOrder(db, body({}, [bad])), e => e.code === 'INVALID_INPUT' && e.status === 400);
  await assert.rejects(placeOrder(db, body({}, [line(1), line(1)])), e => e.code === 'INVALID_INPUT');
  await assert.rejects(placeOrder(db, body({}, [])), e => e.code === 'INVALID_INPUT');
  await assert.rejects(placeOrder(db, { ...body(), attemptId: 'not-a-uuid' }), e => e.code === 'INVALID_INPUT');
  db.prepare('UPDATE products SET price_cents=9999999 WHERE id=1').run(); db.prepare('UPDATE product_variants SET stock=999999 WHERE id=1').run();
  await assert.rejects(placeOrder(db, body({}, [line(1, 11, 9999999)])), e => e.message.includes('below $1,000,000'));
  assert.equal(count(db, 'orders'), 0);
});

// ---------- ADM-12, ADM-13, ADM-14 ----------
test('TC-W6-24 (US-ADM-12) stock goes down by the ordered quantity for that exact combination only', async () => {
  const db = openDatabase(':memory:'); const before = db.prepare('SELECT id,stock FROM product_variants ORDER BY id').all().map(r => ({ ...r }));
  const order = await placeOrder(db, body({}, [line(1, 2), line(7, 1, 4999, 2)]));
  const after = Object.fromEntries(db.prepare('SELECT id,stock FROM product_variants').all().map(r => [r.id, r.stock]));
  for (const row of before) assert.equal(after[row.id], row.stock - (row.id === 1 ? 2 : row.id === 7 ? 1 : 0), 'variant ' + row.id);
  const detail = await orderDetail(db, order.id); assert.equal(detail.lines.length, 2); assert.equal(detail.totalCents, 2 * 2499 + 4999);
  assert.deepEqual(detail.history.map(h => h.event), ['E1', 'E2']);
});

test('TC-W6-25 (US-ADM-13 AC1) a failure while saving a line rolls back the order, the stock and the quota', async () => {
  const db = openDatabase(':memory:');
  db.exec("CREATE TRIGGER qa_fail BEFORE INSERT ON order_lines WHEN NEW.variant_id=7 BEGIN SELECT RAISE(ABORT,'forced failure'); END");
  await assert.rejects(placeOrder(db, body({}, [line(1, 2), line(7, 1, 4999, 2)]), 'always_paid', 'qa-client'), /forced failure/);
  assert.equal(count(db, 'orders'), 0); assert.equal(count(db, 'order_lines'), 0); assert.equal(count(db, 'order_history'), 0);
  assert.equal(stock(db, 1), 12); assert.equal(stock(db, 7), 6); assert.equal(count(db, 'checkout_limits'), 0);
});

test('TC-W6-26 (US-ADM-13 AC2) a committed order and its stock change are still there after closing and reopening the database', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'qa-w6-')); const file = join(dir, 'w6.sqlite'); let db;
  try {
    db = openDatabase(file); const order = await placeOrder(db, body({}, [line(1, 2)])); db.close();
    db = openDatabase(file); assert.equal(stock(db, 1), 10); assert.equal((await orderDetail(db, order.id)).orderNumber, order.orderNumber);
    assert.equal(count(db, 'order_lines'), 1);
  } finally { try { db.close(); } catch {} rmSync(dir, { recursive: true, force: true }); }
});

test('TC-W6-27 (US-ADM-14 AC1, AC2) two simultaneous checkouts for the last unit: one order, "Only 0 left", stock zero', async () => {
  const db = openDatabase(':memory:'); db.prepare('UPDATE product_variants SET stock=1 WHERE id=7').run();
  const results = await Promise.allSettled([placeOrder(db, body({ fullName: 'Shopper One' }, [line(7, 1, 4999, 2)])), placeOrder(db, body({ fullName: 'Shopper Two' }, [line(7, 1, 4999, 2)]))]);
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
  const lost = results.find(r => r.status === 'rejected').reason;
  assert.equal(lost.code, 'CART_CHANGED'); assert.equal(lost.extra.lineErrors[0].note, 'Only 0 left');
  assert.equal(stock(db, 7), 0); assert.equal(count(db, 'orders'), 1);
  assert.equal(Number(db.prepare('SELECT COUNT(*) n FROM order_lines WHERE variant_id=7').get().n), 1);
});

test('TC-W6-28 (US-ADM-14) the same last-unit race over HTTP: one 201, one 409', async t => {
  const db = openDatabase(':memory:'); db.prepare('UPDATE product_variants SET stock=1 WHERE id=7').run(); const { post } = await serve(db, t);
  const responses = await Promise.all([post('/api/checkout/orders', body({}, [line(7, 1, 4999, 2)])), post('/api/checkout/orders', body({}, [line(7, 1, 4999, 2)]))]);
  assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]); assert.equal(stock(db, 7), 0); assert.equal(count(db, 'orders'), 1);
});

test('TC-W6-29 (US-ADM-14) larger races never oversell: 12 orders for 3 units, and quantity-2 orders for 5 units', async () => {
  let db = openDatabase(':memory:'); db.prepare('UPDATE product_variants SET stock=3 WHERE id=1').run();
  let results = await Promise.allSettled(Array.from({ length: 12 }, () => placeOrder(db, body())));
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 3); assert.equal(stock(db, 1), 0);
  db = openDatabase(':memory:'); db.prepare('UPDATE product_variants SET stock=5 WHERE id=1').run();
  results = await Promise.allSettled(Array.from({ length: 6 }, () => placeOrder(db, body({}, [line(1, 2)]))));
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 2); assert.equal(stock(db, 1), 1); assert.equal(count(db, 'orders'), 2);
});

// ---------- limits (BC-11) ----------
test('TC-W6-30 (BC-11) the sixth new order from one network in 15 minutes gets 429 with Retry-After; others are unaffected', async t => {
  const db = openDatabase(':memory:'); const { post } = await serve(db, t);
  const first = body(); assert.equal((await post('/api/checkout/orders', first)).status, 201);
  for (let i = 0; i < 4; i++) assert.equal((await post('/api/checkout/orders', body())).status, 201);
  const limited = await post('/api/checkout/orders', body());
  assert.equal(limited.status, 429); assert.ok(Number(limited.headers.get('retry-after')) > 0); assert.equal((await limited.json()).code, 'CHECKOUT_RATE_LIMIT');
  assert.equal((await post('/api/checkout/orders', first)).status, 201, 'a saved attempt can still be retried');
  assert.equal(count(db, 'orders'), 5);
  await placeOrder(db, body(), 'always_paid', 'another-network');
});

test('TC-W6-31 (BC-11) a refused order does not use up the quota', async () => {
  const db = openDatabase(':memory:');
  for (let i = 0; i < 8; i++) await assert.rejects(placeOrder(db, body({}, [line(1, 1, 1)]), 'always_paid', 'client-C'));
  for (let i = 0; i < 5; i++) await placeOrder(db, body(), 'always_paid', 'client-C');
  await assert.rejects(placeOrder(db, body(), 'always_paid', 'client-C'), e => e.code === 'CHECKOUT_RATE_LIMIT');
});

test('TC-W6-32 (BC-11) the 41st checkout request in a minute gets 429, even for malformed requests', async t => {
  const db = openDatabase(':memory:'); const { post } = await serve(db, t); let last;
  for (let i = 0; i < 40; i++) { last = await post('/api/checkout/recover', { attemptId: 'x' }); assert.notEqual(last.status, 429); }
  last = await post('/api/checkout/recover', { attemptId: 'x' });
  assert.equal(last.status, 429); assert.equal((await last.json()).code, 'CHECKOUT_REQUEST_LIMIT'); assert.ok(Number(last.headers.get('retry-after')) > 0);
});

test('TC-W6-33 (BC-11) the five-orders limit is a server setting (50 on the UAT site)', { todo: 'BC-11: the limit is written into orders.js as accepted_orders<5' }, () => {
  assert.ok(!/accepted_orders\s*<\s*5/.test(ordersSource), 'limit should come from a setting');
});

// ---------- payment, confirmation, delivery wording ----------
test('TC-W6-34 (BC-12, D17) when payment is not completed the order stays Received and stock stays reduced; a manual check can settle it', async () => {
  const db = openDatabase(':memory:'); const savedUnpaid = await placeOrder(db, body(), 'always_not_paid');
  const unpaid = await orderDetail(db, savedUnpaid.id);
  assert.equal(unpaid.status, 'Received'); assert.equal(unpaid.paymentFlag, 'Payment not completed'); assert.equal(stock(db, 1), 11);
  const savedOutage = await placeOrder(db, body(), 'error');
  const outage = await orderDetail(db, savedOutage.id); assert.equal(outage.status, 'Received'); assert.equal(outage.paymentFlag, 'Payment check pending'); assert.equal(stock(db, 1), 10);
  await settlePayment(db, outage.id, 'always_paid', true);
  assert.equal((await orderDetail(db, outage.id)).status, 'Paid');
});

test('TC-W6-35 (BC-13) the shopper confirmation does not show the order status or payment flag', { todo: 'BC-13: the confirmation page prints "Status: ..." and the payment flag' }, async () => {
  const order = await placeOrder(openDatabase(':memory:'), body());
  assert.ok(!('status' in order) && !('paymentFlag' in order)); assert.ok(!/Status:/.test(html));
});

test('TC-W6-36 (BC-6, D16) the checkout summary says "Delivery: $0.00 (no delivery charge on test orders)"', { todo: 'BC-6: checkout still says "Delivery: Calculated at checkout."' }, () => {
  assert.ok(html.includes('Delivery: $0.00'));
});

test('TC-W6-37 (BC-14) the confirmation says where the order number was sent', { todo: 'BC-14: email and SMS notification are not connected yet' }, async () => {
  const order = await placeOrder(openDatabase(':memory:'), body());
  assert.match(order.notification, /^We sent your order number/);
});

test('TC-W6-38 the shopper confirmation hides the full contact details and customer record', async () => {
  const db = openDatabase(':memory:');
  const byEmail = await placeOrder(db, body()); assert.ok(!('customer' in byEmail)); assert.equal(byEmail.contact, 'q•••@example.com');
  const bySms = await placeOrder(db, body({ email: '', mobile: '(416) 555-0123' })); assert.equal(bySms.contact, 'Number ending in 123');
  assert.ok(!JSON.stringify([byEmail, bySms]).includes('100 Queen'));
});

test('TC-W6-39 staff order and inventory routes need a signed-in admin', async t => {
  const db = openDatabase(':memory:'); const { base } = await serve(db, t);
  assert.equal((await fetch(base + '/api/admin/orders/1')).status, 401);
  assert.equal((await fetch(base + '/api/admin/inventory/1', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Request': '1' }, body: '{}' })).status, 401);
});

// ---------- ADM-13 / 14 follow-ups: stock edits and deleting products with orders ----------
test('TC-W6-40 (BC-17) the product editor refuses a stock save made after a sale unless it uses the stock it loaded', async () => {
  const db = openDatabase(':memory:'); await placeOrder(db, body());
  const p = db.prepare('SELECT name,description,material,price_cents FROM products WHERE id=1').get();
  const rows = db.prepare('SELECT id,stock FROM product_variants WHERE product_id=1 ORDER BY id').all();
  const edit = withExpected => ({ name: p.name, description: p.description, material: p.material, priceCents: p.price_cents, available: true,
    stock: rows.map(r => ({ id: r.id, quantity: r.stock + 5, ...(withExpected(r) !== undefined ? { expectedStock: withExpected(r) } : {}) })) });
  await assert.rejects(updateProduct(db, 1, edit(() => undefined)), e => e.code === 'STOCK_CHANGED');
  await assert.rejects(updateProduct(db, 1, edit(r => r.stock + 1)), e => e.code === 'STOCK_CHANGED');
  assert.equal(stock(db, 1), 11);
  assert.equal(await updateProduct(db, 1, edit(r => r.stock)), true); assert.equal(stock(db, 1), 16);
});

test('TC-W6-41 (BC-17) Adjust stock refuses a save when the stock changed meanwhile and keeps an audit row', async () => {
  const db = openDatabase(':memory:'); const { adjustStock } = await import('../src/orders.js');
  await placeOrder(db, body()); // stock 12 -> 11
  await assert.rejects(adjustStock(db, 1, { quantity: 20, expectedStock: 12, reason: 'Stock count' }, 'admin'), e => e.code === 'STOCK_CHANGED');
  assert.equal(stock(db, 1), 11);
  assert.deepEqual(await adjustStock(db, 1, { quantity: 20, expectedStock: 11, reason: 'Stock count' }, 'admin'), { saved: true });
  assert.equal(stock(db, 1), 20); assert.equal(count(db, 'stock_adjustments'), 1);
});

test('TC-W6-42 (BC-18) a product with orders cannot be deleted: "This product has orders. Hide it instead."', async () => {
  const db = openDatabase(':memory:'); await placeOrder(db, body());
  await assert.rejects(deleteProduct(db, 1), e => e.code === 'PRODUCT_HAS_ORDERS' && e.message === 'This product has orders. Hide it instead.');
  assert.equal(count(db, 'products'), 3); assert.equal(count(db, 'orders'), 1); assert.equal(count(db, 'order_lines'), 1);
  assert.equal(await deleteProduct(db, 3), true);
});

// ---------- PR 14: product identity and review step (BA clarification of 29 November) ----------
const adminPassword = 'local-test-password-only';
const productInput = { name: 'QA identity cushion', description: 'QA test item', material: 'Cotton', priceCents: 2499, departmentId: 1, categoryId: 1, roomId: 1, available: true, sizes: ['One'], colours: ['Sand'], stock: [5] };
async function adminServer(db, t) {
  const server = createApp(db, { password: adminPassword }).listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  const login = await fetch(base + '/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Request': '1' }, body: JSON.stringify({ password: adminPassword }) });
  assert.equal(login.status, 200); const Cookie = login.headers.get('set-cookie').split(';')[0];
  const post = (path, json, extra = { Cookie }) => fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Request': '1', ...extra }, body: JSON.stringify(json) });
  return { post, base, Cookie };
}

test('TC-W6-43 (PR 14) a product is identified by name + department + category + room; names ignore case and outer spaces', async t => {
  const db = openDatabase(':memory:'); const { post } = await adminServer(db, t);
  assert.equal((await post('/admin/products', productInput)).status, 201);
  const exact = await post('/admin/products', { ...productInput, name: '  qa IDENTITY cushion ' });
  assert.equal(exact.status, 409); assert.equal((await exact.json()).code, 'PRODUCT_EXISTS');
  assert.equal((await post('/admin/products', { ...productInput, name: 'A different cushion' })).status, 201, 'different name, same room');
  assert.equal((await post('/admin/products', { ...productInput, roomId: 2 })).status, 201, 'same name, other room, no acknowledgement needed');
  db.prepare('UPDATE products SET available=0 WHERE id=1').run();
  assert.equal((await post('/admin/products', { ...productInput, name: 'Linen square cushion', roomId: 4 })).status, 409, 'a hidden product still counts');
  assert.equal(count(db, 'products'), 6);
});

test('TC-W6-44 (PR 14) Review product changes nothing, needs a session, and saving checks again', async t => {
  const db = openDatabase(':memory:'); const { post, base } = await adminServer(db, t);
  const before = [count(db, 'products'), count(db, 'product_variants'), count(db, 'product_audit'), count(db, 'product_photos')];
  const ok = await post('/admin/products/confirm', productInput); assert.equal(ok.status, 200); assert.equal((await ok.json()).eligible, true);
  assert.deepEqual([count(db, 'products'), count(db, 'product_variants'), count(db, 'product_audit'), count(db, 'product_photos')], before);
  assert.equal((await post('/admin/products/confirm', productInput, {})).status, 401, 'no session');
  assert.equal((await fetch(base + '/admin/products/confirm', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status, 403, 'no request header');
  assert.equal((await post('/admin/products/confirm', { ...productInput, stock: [-1] })).status, 400);
  assert.equal((await post('/admin/products/confirm', { ...productInput, categoryId: 2 })).status, 400, 'room does not belong to the category');
  assert.equal((await post('/admin/products', productInput)).status, 201); // someone else saves it after our preview
  const second = await post('/admin/products', productInput);
  assert.equal(second.status, 409, 'a good preview is not an exemption'); assert.equal((await second.json()).code, 'PRODUCT_EXISTS');
  assert.equal((await post('/admin/products/confirm', productInput)).status, 409, 'preview now sees the duplicate');
});

test('TC-W6-45 (PR 14) renaming enforces the same identity rule and keeps the product, option and stock ids', async () => {
  const db = openDatabase(':memory:');
  const edit = (id, name) => { const p = db.prepare('SELECT description,material,price_cents FROM products WHERE id=?').get(id);
    const stock = db.prepare('SELECT id,stock FROM product_variants WHERE product_id=? ORDER BY id').all(id).map(r => ({ id: r.id, quantity: r.stock }));
    return { name, description: p.description, material: p.material, priceCents: p.price_cents, available: true, stock }; };
  const variantsBefore = db.prepare('SELECT id,stock FROM product_variants WHERE product_id=1 ORDER BY id').all().map(r => ({ ...r }));
  const same = db.prepare('SELECT subcategory_id FROM products WHERE id=1').get().subcategory_id;
  db.prepare('UPDATE products SET subcategory_id=? WHERE id=2').run(same); // product 2 now shares the room of product 1
  await assert.rejects(updateProduct(db, 2, edit(2, ' LINEN square CUSHION ')), e => e.code === 'PRODUCT_EXISTS');
  assert.equal(await updateProduct(db, 1, edit(1, 'LINEN SQUARE CUSHION')), true, 'changing only the letter case of its own name is allowed');
  assert.equal(await updateProduct(db, 2, edit(2, 'Renamed cotton sheet')), true);
  assert.equal(db.prepare('SELECT name FROM products WHERE id=2').get().name, 'Renamed cotton sheet');
  assert.deepEqual(db.prepare('SELECT id,stock FROM product_variants WHERE product_id=1 ORDER BY id').all().map(r => ({ ...r })), variantsBefore);
  assert.equal(count(db, 'products'), 3);
});

test('TC-W6-46 (PR 14) two admins saving the same new product at the same moment create only one', async t => {
  const db = openDatabase(':memory:'); const { post } = await adminServer(db, t);
  const results = await Promise.all([post('/admin/products', productInput), post('/admin/products', { ...productInput, name: ' QA IDENTITY cushion' })]);
  assert.deepEqual(results.map(r => r.status).sort(), [201, 409]); assert.equal(count(db, 'products'), 4);
});

test('TC-W6-47 (PR 14) the review step is protected like every other admin write', async t => {
  const db = openDatabase(':memory:'); const { post } = await adminServer(db, t);
  assert.equal((await post('/admin/products/confirm', productInput, { 'X-Admin-Request': '' })).status, 403);
  assert.equal((await post('/admin/products', productInput, { 'X-Admin-Request': '' })).status, 403);
  assert.equal(count(db, 'products'), 3);
});
