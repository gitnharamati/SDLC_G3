// QA Week 7: order lifecycle, payment simulator, two-admin contests, order-number notification,
// checkout corrections (CK-01 to CK-07), hierarchy tools and idle sessions.
// Stories: US-CUS-24, US-ADM-15 to US-ADM-20. Independent of the developer's tests.
// Expected wording and behaviour come from the Increment 3 specification (ST, PS, CP, NT rules, AC-20-n),
// the Week 7 user stories and the build clarifications, not from the code.
// Disposable in-memory databases and loopback servers only. External notification calls are never made:
// provider tests use mock request functions. Tests marked todo are open findings (see Bug_Log.md); they report
// as TODO, keep `npm test` green, and start passing when the code changes.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openDatabase } from '../src/database.js';
import { createApp } from '../src/app.js';
import { placeOrder, orderDetail, paymentMode, settlePayment, processDuePayments, orderDay } from '../src/orders.js';
import { deliverNotification, processNotifications, sendProvider, providerReadiness, maskContact } from '../src/notifications.js';
import { statuses } from '../src/order-store.js';

const root = new URL('../../../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const staffHtml = read('apps/web/src/app/staff-workspace.component.html');
const checkoutTs = read('apps/web/src/app/checkout.component.ts');
const ordersSource = read('apps/api/src/orders.js');

const SEVEN = ['Received', 'Paid', 'In assembly', 'Ready to ship', 'Handed to shipper', 'On its way', 'Delivered to customer'];
const ALICE = { username: 'alice', password: 'alice-qa-password-12' };
const BOB = { username: 'bob', password: 'bob-qa-password-1234' };
const customer = { fullName: 'QA Tester', email: 'qa.tester@example.com', mobile: '', address1: '100 Queen St W', address2: '', city: 'Toronto', province: 'ON', postalCode: 'M5H 2N2', notes: 'Leave at side door' };
const body = (over = {}, qty = 1) => ({ attemptId: randomUUID(), customer: { ...customer, ...over }, lines: [{ productId: 1, variantId: 1, qty, priceCents: 2499 }] });
const q = (db, sql, ...v) => db.prepare(sql).all(...v);
const one = (db, sql, ...v) => db.prepare(sql).get(...v);
const stock = db => one(db, 'SELECT stock FROM product_variants WHERE id=1').stock;
const history = (db, id) => q(db, 'SELECT * FROM order_history WHERE order_id=? ORDER BY id', id);

async function serve(t, { db = openDatabase(':memory:'), accounts = [ALICE, BOB], secure = false } = {}) {
  const server = createApp(db, { accounts, secure }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = (method, path, json, cookie = '', extra = {}) => fetch(base + '/api' + path, {
    method, headers: { 'Content-Type': 'application/json', 'X-Admin-Request': '1', 'X-Checkout-Request': '1', ...(cookie ? { Cookie: cookie } : {}), ...extra },
    body: json === undefined ? undefined : JSON.stringify(json)
  });
  const post = (path, json, cookie) => call('POST', path, json ?? {}, cookie);
  const get = (path, cookie) => call('GET', path, undefined, cookie);
  const login = async account => { const r = await post('/admin/login', account); assert.equal(r.status, 200); return r.headers.get('set-cookie').split(';')[0]; };
  const a = await login(ALICE).catch(() => ''); const b = await login(BOB).catch(() => '');
  const order = async (over, qty, mode = 'always_paid') => placeOrder(db, body(over, qty), mode);
  const detail = async (id, cookie = a) => (await (await get('/admin/orders/' + id, cookie)).json()).order;
  const event = (id, ev, expectedStatus, cookie = a, note) => post('/admin/orders/' + id + '/events', { event: ev, expectedStatus, ...(note !== undefined ? { note } : {}) }, cookie);
  const raise = (id, expectedStatus, requestedStatus, reason = 'Event was recorded on the wrong order', cookie = a) => post('/admin/orders/' + id + '/contests', { expectedStatus, requestedStatus, reason }, cookie);
  return { db, base, post, get, a, b, order, detail, event, raise, login };
}
const advanceTo = async (s, id, target) => {
  const chain = [['E3', 'Paid'], ['E4', 'In assembly'], ['E5', 'Ready to ship'], ['E6', 'Handed to shipper'], ['E7', 'On its way']];
  for (const [ev, from] of chain) { if (statuses.indexOf(from) >= statuses.indexOf(target)) break; assert.equal((await s.event(id, ev, from)).status, 200); }
};
const withEnv = async (vars, fn) => {
  const prior = {}; for (const k of Object.keys(vars)) { prior[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k]; }
  try { return await fn(); } finally { for (const k of Object.keys(vars)) { if (prior[k] === undefined) delete process.env[k]; else process.env[k] = prior[k]; } }
};

// ============ US-ADM-15: staff access to orders ============
test('TC-W7-01 (US-ADM-15 AC2) every staff order, contest and catalogue request is refused without a session, and no customer data leaks', async t => {
  const s = await serve(t); const o = await s.order();
  const calls = [['GET', '/admin/workspace'], ['GET', '/admin/orders/' + o.id], ['GET', '/admin/contests'], ['POST', '/admin/orders/' + o.id + '/events', { event: 'E3', expectedStatus: 'Paid' }],
    ['POST', '/admin/orders/' + o.id + '/contests', { expectedStatus: 'Paid', requestedStatus: 'Received', reason: 'Not signed in at all' }], ['POST', '/admin/contests/1/approve', {}],
    ['POST', '/admin/orders/' + o.id + '/payment', {}], ['POST', '/admin/inventory/1', { quantity: 1, expectedStock: 12, reason: 'no session' }], ['POST', '/admin/catalogue/department', { name: 'Sneaky' }]];
  for (const [m, p, j] of calls) {
    const r = await s.post === undefined ? null : await fetch(s.base + '/api' + p, { method: m, headers: { 'Content-Type': 'application/json', 'X-Admin-Request': '1' }, body: m === 'POST' ? JSON.stringify(j ?? {}) : undefined });
    assert.equal(r.status, 401, m + ' ' + p); const text = await r.text();
    assert.ok(!/QA Tester|qa\.tester|100 Queen|M5H/.test(text), 'no customer data in ' + p);
  }
  assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', o.id).status, 'Paid');
});

test('TC-W7-02 (US-ADM-15 AC1) a signed-in admin sees order number, items, customer details and status in the list and the detail', async t => {
  const s = await serve(t); const o = await s.order({}, 2);
  const ws = await (await s.get('/admin/workspace', s.a)).json(); const row = ws.orders.find(x => x.id === o.id);
  assert.equal(row.orderNumber, o.orderNumber); assert.equal(row.status, 'Paid'); assert.equal(row.customer.fullName, 'QA Tester');
  const d = await s.detail(o.id);
  assert.equal(d.orderNumber, o.orderNumber); assert.equal(d.status, 'Paid'); assert.equal(d.customer.email, 'qa.tester@example.com'); assert.equal(d.customer.address1, '100 Queen St W');
  assert.equal(d.lines.length, 1); assert.equal(d.lines[0].qty, 2); assert.equal(d.lines[0].lineCents, 4998); assert.equal(d.totalCents, 4998);
  assert.ok(d.lines[0].options.length === 2, 'size and colour saved with the line');
});

test('TC-W7-03 (CK-07, NT-6) the shopper response and the recovery response hold no staff data and mask the contact', async t => {
  const s = await serve(t); const b = body();
  const created = (await (await s.post('/checkout/orders', b)).json()).order;
  const allowed = new Set(['id', 'orderNumber', 'totalCents', 'createdAt', 'lines', 'testOrder', 'contact', 'notification']);
  for (const k of Object.keys(created)) assert.ok(allowed.has(k), 'unexpected shopper field: ' + k);
  const recovered = (await (await s.post('/checkout/recover', { attemptId: b.attemptId })).json()).order;
  assert.deepEqual(Object.keys(recovered).sort(), Object.keys(created).sort());
  const text = JSON.stringify([created, recovered]);
  assert.ok(!text.includes('qa.tester@example.com') && !text.includes('100 Queen') && !text.includes('M5H 2N2') && !text.includes('Leave at side door'));
  assert.equal(created.contact, 'q•••@example.com');
  const mobile = (await (await s.post('/checkout/orders', body({ email: '', mobile: '6135550123' }))).json()).order;
  assert.equal(mobile.contact, 'Number ending in 123');
});

// ============ US-ADM-16, 17, 18: statuses and events ============
test('TC-W7-04 (US-ADM-16 AC1, AC2; US-ADM-17 AC1, AC2; ST-1, ST-6) an order runs E1 to E7 in order, one admin event at a time, with actor and note in the history', async t => {
  const s = await serve(t); assert.deepEqual(statuses, SEVEN);
  const o = await s.order({}, 1, 'always_paid');
  let d = await s.detail(o.id); assert.equal(d.status, 'Paid'); assert.equal(d.nextEvent, 'E3');
  const steps = [['E3', 'Paid', 'In assembly', s.a], ['E4', 'In assembly', 'Ready to ship', s.b], ['E5', 'Ready to ship', 'Handed to shipper', s.a], ['E6', 'Handed to shipper', 'On its way', s.b], ['E7', 'On its way', 'Delivered to customer', s.a]];
  for (const [ev, from, to, who] of steps) {
    const r = await s.event(o.id, ev, from, who, 'note ' + ev); assert.equal(r.status, 200); d = (await r.json()).order; assert.equal(d.status, to);
  }
  assert.equal(d.nextEvent, null);
  const h = d.history; assert.deepEqual(h.map(x => x.event), ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7']);
  assert.deepEqual(h.map(x => x.new_status), SEVEN);
  assert.equal(h[0].actor, 'System'); assert.equal(h[1].actor, 'System'); assert.match(h[1].note, /^SIM-\d{6}$/);
  assert.deepEqual(h.slice(2).map(x => x.actor), ['alice', 'bob', 'alice', 'bob', 'alice']); assert.equal(h[4].note, 'note E5');
  assert.ok(h.every(x => /^\d{4}-\d\d-\d\dT/.test(x.created_at)));
});

test('TC-W7-05 (US-ADM-17 AC3; ST-2, ST-5) skipping a step is refused with WRONG_EVENT and nothing changes', async t => {
  const s = await serve(t); const o = await s.order();
  for (const ev of ['E4', 'E5', 'E6', 'E7', 'E3x']) {
    const r = await s.event(o.id, ev, 'Paid'); assert.equal(r.status, 409, ev); const j = await r.json();
    assert.ok(['WRONG_EVENT', 'SYSTEM_EVENT'].includes(j.code), ev + ' ' + j.code);
  }
  const r = await s.event(o.id, 'E5', 'Paid'); assert.equal((await r.json()).error, 'This order is Paid. The next step is Assembly started.');
  assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', o.id).status, 'Paid'); assert.equal(history(s.db, o.id).length, 2);
  await s.event(o.id, 'E3', 'Paid'); const again = await s.event(o.id, 'E3', 'In assembly'); assert.equal(again.status, 409);
  assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', o.id).status, 'In assembly');
});

test('TC-W7-06 (ST-3, US-ADM-18) E1, E2 and unknown events cannot be sent by an admin; there is no request that sets a status directly', async t => {
  const s = await serve(t); const o = await s.order({}, 1, 'always_not_paid');
  for (const ev of ['E1', 'E2', 'E8', 'status', '', undefined]) {
    const r = await s.event(o.id, ev, 'Received'); assert.equal(r.status, 409, String(ev)); assert.equal((await r.json()).code, 'SYSTEM_EVENT');
  }
  const direct = await s.post('/admin/orders/' + o.id + '/events', { event: 'E3', status: 'Delivered to customer', expectedStatus: 'Received' }, s.a); assert.equal(direct.status, 409);
  for (const p of ['/status', '/set-status']) assert.equal((await s.post('/admin/orders/' + o.id + p, { status: 'Delivered to customer' }, s.a)).status, 404, p);
  for (const m of ['PUT', 'PATCH']) assert.ok([404, 405].includes((await fetch(s.base + '/api/admin/orders/' + o.id, { method: m, headers: { 'Content-Type': 'application/json', 'X-Admin-Request': '1', Cookie: s.a }, body: '{"status":"Delivered to customer"}' })).status), m);
  assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', o.id).status, 'Received'); assert.equal(history(s.db, o.id).length, 1);
  const filter = staffHtml.match(/<select[^>]*orderFilter\(\)/); assert.ok(filter, 'the only order status select on the orders list is a filter');
});

test('TC-W7-07 (CP-11 / ST-7) a stale or missing expected status is refused with STATUS_CHANGED', async t => {
  const s = await serve(t); const o = await s.order();
  for (const expected of ['Received', 'In assembly', undefined, 'paid']) {
    const r = await s.event(o.id, 'E3', expected); assert.equal(r.status, 409); assert.equal((await r.json()).code, 'STATUS_CHANGED', String(expected));
  }
  assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', o.id).status, 'Paid');
});

test('TC-W7-08 notes: up to 200 characters kept (trimmed), 201 refused, no change on refusal', async t => {
  const s = await serve(t); const o = await s.order();
  assert.equal((await s.event(o.id, 'E3', 'Paid', s.a, 'x'.repeat(201))).status, 400); assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', o.id).status, 'Paid');
  assert.equal((await s.event(o.id, 'E3', 'Paid', s.a, '  ' + 'y'.repeat(200) + '  ')).status, 200);
  assert.equal(history(s.db, o.id).at(-1).note, 'y'.repeat(200));
});

test('TC-W7-09 (ST-7, AC-20-8 style) two admins recording the same event at once: one is applied, the other gets STATUS_CHANGED', async t => {
  const s = await serve(t);
  for (let i = 0; i < 5; i++) {
    const o = await s.order(); const [r1, r2] = await Promise.all([s.event(o.id, 'E3', 'Paid', s.a), s.event(o.id, 'E3', 'Paid', s.b)]);
    assert.deepEqual([r1.status, r2.status].sort(), [200, 409]); const loser = r1.status === 409 ? r1 : r2; assert.equal((await loser.json()).code, 'STATUS_CHANGED');
    assert.equal(history(s.db, o.id).filter(x => x.event === 'E3').length, 1);
  }
});

test('TC-W7-10 (ST-1) Delivered to customer is final: no next event; an event is refused and nothing changes', async t => {
  const s = await serve(t); const o = await s.order(); await advanceTo(s, o.id, 'Delivered to customer');
  const d = await s.detail(o.id); assert.equal(d.status, 'Delivered to customer'); assert.equal(d.nextEvent, null);
  const r = await s.event(o.id, 'E7', 'Delivered to customer'); assert.equal(r.status, 409); assert.equal(history(s.db, o.id).length, 7);
});
test('TC-W7-11 (ST-5 message table) refusal wording matches the specification', { todo: 'CK-09: ORDER_COMPLETE, CONTEST_OPEN number and STATUS_CHANGED wording differ from the specification' }, async t => {
  const s = await serve(t); const o = await s.order(); await advanceTo(s, o.id, 'Delivered to customer');
  const done = await (await s.event(o.id, 'E7', 'Delivered to customer')).json();
  assert.equal(done.code, 'ORDER_COMPLETE'); assert.equal(done.error, 'This order has been delivered. No further steps.');
  const o2 = await s.order(); const c = await (await s.raise(o2.id, 'Paid', 'Received')).json();
  const paused = await (await s.event(o2.id, 'E3', 'Paid')).json();
  assert.equal(paused.code, 'CONTEST_OPEN'); assert.equal(paused.error, 'This order has an open contest (' + c.number + '). Events resume when it is resolved.');
  const stale = await (await s.event(o2.id, 'E3', 'Received', s.a)).json();
  assert.equal(stale.error, 'This order\'s status has just changed. Here is the latest version.');
});

// ============ US-ADM-19: payment simulator ============
test('TC-W7-12 (US-ADM-19 AC1, PS-3) always_paid: Paid, one E2 by System with a SIM- reference, one attempt for the exact total', async t => {
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body({}, 3));
  const d = await orderDetail(db, o.id); assert.equal(d.status, 'Paid'); assert.equal(d.paymentFlag, ''); assert.equal(d.payments.length, 1);
  assert.equal(d.payments[0].result, 'paid'); assert.equal(d.payments[0].amount_cents, 7497); assert.match(d.payments[0].reference, /^SIM-\d{6}$/);
  assert.equal(d.history.filter(h => h.event === 'E2').length, 1); assert.equal(stock(db), 9);
});

test('TC-W7-13 (US-ADM-19 AC2, PS-4, BC-12) always_not_paid: never Paid, flag "Payment not completed", stock stays reduced, a manual re-check does not mark Paid', async t => {
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body({}, 2), 'always_not_paid');
  let d = await orderDetail(db, o.id); assert.equal(d.status, 'Received'); assert.equal(d.paymentFlag, 'Payment not completed'); assert.equal(stock(db), 10);
  assert.equal(d.payments[0].result, 'not paid'); assert.equal(d.history.filter(h => h.event === 'E2').length, 0); assert.equal(d.nextEvent, null);
  await settlePayment(db, o.id, 'always_not_paid', true); d = await orderDetail(db, o.id); assert.equal(d.status, 'Received'); assert.equal(stock(db), 10);
});

test('TC-W7-14 (PS-5) error mode: flag "Payment check pending", retries 1 minute apart, 4 attempts in all, then manual check; never Paid by error', async t => {
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body(), 'error');
  let d = await orderDetail(db, o.id); assert.equal(d.status, 'Received'); assert.equal(d.paymentFlag, 'Payment check pending'); assert.equal(d.payments[0].result, 'no answer');
  const gap = Date.parse(d.nextPaymentAt) - Date.now(); assert.ok(gap > 50000 && gap <= 61000, 'next check about one minute away: ' + gap);
  await processDuePayments(db, 'error'); assert.equal((await orderDetail(db, o.id)).paymentAttempts, 1, 'nothing is due yet');
  for (let i = 0; i < 3; i++) { db.prepare('UPDATE orders SET next_payment_at=? WHERE id=?').run('2000-01-01T00:00:00.000Z', o.id); await processDuePayments(db, 'error'); }
  d = await orderDetail(db, o.id); assert.equal(d.paymentAttempts, 4); assert.equal(d.paymentRetryExhausted, true); assert.equal(d.nextPaymentAt, null); assert.equal(d.status, 'Received');
  await processDuePayments(db, 'error'); assert.equal((await orderDetail(db, o.id)).paymentAttempts, 4, 'no fifth automatic attempt');
  await settlePayment(db, o.id, 'always_paid', true); assert.equal((await orderDetail(db, o.id)).status, 'Paid');
});

test('TC-W7-15 (PS-6) production refuses every mode except always_paid; the app also refuses to start with it', async () => {
  await withEnv({ NODE_ENV: 'production' }, () => {
    for (const m of ['always_not_paid', 'error', 'ALWAYS_PAID', 'free', '']) assert.throws(() => paymentMode(m), /always_paid/, m || '(empty)');
    assert.equal(paymentMode('always_paid'), 'always_paid');
    assert.throws(() => createApp(openDatabase(':memory:'), { accounts: [ALICE, BOB], paymentMode: 'always_not_paid' }));
  });
  await withEnv({ NODE_ENV: 'test' }, () => { assert.equal(paymentMode('error'), 'error'); assert.throws(() => paymentMode('maybe')); });
});

test('TC-W7-16 (US-ADM-19 AC3) no real money moves: no network call in any payment mode and no payment gateway in the order code', async () => {
  const real = globalThis.fetch; let calls = 0; globalThis.fetch = (...a) => { calls++; return real(...a); };
  try { const db = openDatabase(':memory:'); for (const m of ['always_paid', 'always_not_paid', 'error']) { const o = await placeOrder(db, body(), m); await settlePayment(db, o.id, m, true); } }
  finally { globalThis.fetch = real; }
  assert.equal(calls, 0); assert.ok(!/fetch\(|https?:\/\/|stripe|paypal|square/i.test(ordersSource.replace(/import[^\n]*\n/g, '')), 'orders.js contains no payment-service call');
});

// ============ US-ADM-20: contests ============
test('TC-W7-17 (AC-20-1, US-ADM-20 AC1) raising a contest saves requested status, reason, raiser and original status; the list shows it with a C- number, age and count', async t => {
  const s = await serve(t); const o = await s.order(); await s.event(o.id, 'E3', 'Paid'); await s.event(o.id, 'E4', 'In assembly');
  const r = await s.raise(o.id, 'Ready to ship', 'In assembly', 'Ten characters'); assert.equal(r.status, 201); const c = await r.json(); assert.match(c.number, /^C-\d{4}$/);
  const row = one(s.db, 'SELECT * FROM order_contests WHERE id=?', c.id);
  assert.deepEqual([row.state, row.status_when_raised, row.requested_status, row.raised_by, row.reason], ['Open', 'Ready to ship', 'In assembly', 'alice', 'Ten characters']);
  const list = (await (await s.get('/admin/contests', s.b)).json()).contests; assert.equal(list.length, 1); assert.equal(list[0].number, c.number); assert.equal(list[0].order_number, o.orderNumber); assert.equal(list[0].ageDays, 0);
  const ws = await (await s.get('/admin/workspace', s.b)).json(); assert.equal(ws.orders.find(x => x.id === o.id).openContest, true);
});

test('TC-W7-18 (CP-2, AC-20-3) refusals when raising: 9 or 501 characters, same status, unknown status, unknown order; stale status', async t => {
  const s = await serve(t); const o = await s.order();
  const cases = [['Paid', 'Received', 'too short', 409, 'REASON_LENGTH'], ['Paid', 'Received', 'x'.repeat(501), 409, 'REASON_LENGTH'], ['Paid', 'Paid', 'Same status requested', 409, 'SAME_STATUS'],
    ['Paid', 'Shipped', 'Not one of the seven', 400, 'INVALID_INPUT'], ['Received', 'Received', 'Stale status seen by admin', 409, 'STATUS_CHANGED'], ['Paid', 'Received', '   short   ', 409, 'REASON_LENGTH']];
  for (const [exp, req, reason, status, code] of cases) { const r = await s.raise(o.id, exp, req, reason); assert.equal(r.status, status, reason); assert.equal((await r.json()).code, code, reason); }
  assert.equal((await s.raise(9999, 'Paid', 'Received')).status, 404);
  assert.equal((await s.raise(o.id, 'Paid', 'Received', 'a'.repeat(10))).status, 201); assert.equal((await s.raise(o.id, 'Paid', 'Received', 'b'.repeat(500), s.b)).status, 409);
  assert.equal(q(s.db, 'SELECT * FROM order_contests').length, 1);
});

test('TC-W7-19 (CP-5) one open contest per order, even from the other admin; wording names the number', async t => {
  const s = await serve(t); const o = await s.order(); const c = await (await s.raise(o.id, 'Paid', 'Received')).json();
  const r = await s.raise(o.id, 'Paid', 'In assembly', 'Second attempt by bob', s.b); assert.equal(r.status, 409); const j = await r.json();
  assert.equal(j.code, 'CONTEST_OPEN'); assert.equal(j.error, 'This order already has an open contest (' + c.number + ').');
  const [r1, r2] = await Promise.all([s.raise((await s.order()).id, 'Paid', 'Received', 'Race one by alice', s.a), s.raise(o.id + 1, 'Paid', 'Received', 'Race two by bob here', s.b)]); assert.ok([r1.status, r2.status].includes(201));
});

test('TC-W7-20 (AC-20-4, US-ADM-20 AC2, CP-3) the raiser cannot approve or reject their own contest; the contest stays Open and the status is unchanged', async t => {
  const s = await serve(t); const o = await s.order(); const c = await (await s.raise(o.id, 'Paid', 'Received')).json();
  for (const [action, note] of [['approve', ''], ['approve', 'Self approval note'], ['reject', 'Self rejection note here']]) {
    const r = await s.post('/admin/contests/' + c.id + '/' + action, { note }, s.a); assert.equal(r.status, 409, action); const j = await r.json();
    assert.equal(j.code, 'SELF_REVIEW'); assert.equal(j.error, 'You raised this contest, so another admin must review it.');
  }
  assert.equal(one(s.db, 'SELECT state FROM order_contests WHERE id=?', c.id).state, 'Open'); assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', o.id).status, 'Paid');
});

test('TC-W7-21 (AC-20-5, AC-20-13, US-ADM-20 AC3, CP-8) approval by the other admin: status changes, history names contest, both admins, reason and note; stock and payment records unchanged; next event resumes', async t => {
  const s = await serve(t); const o = await s.order(); await advanceTo(s, o.id, 'Ready to ship');
  const c = await (await s.raise(o.id, 'Ready to ship', 'In assembly', 'Wrongly recorded E4')).json();
  const before = { stock: stock(s.db), pay: q(s.db, 'SELECT * FROM payment_attempts'), };
  const r = await s.post('/admin/contests/' + c.id + '/approve', { note: 'Confirmed with the shipping room' }, s.b); assert.equal(r.status, 200);
  const d = await s.detail(o.id); assert.equal(d.status, 'In assembly'); assert.equal(d.nextEvent, 'E4');
  const line = d.history.at(-1); assert.equal(line.event, 'CONTEST'); assert.equal(line.old_status, 'Ready to ship'); assert.equal(line.new_status, 'In assembly'); assert.equal(line.actor, 'bob');
  for (const part of [c.number, 'alice', 'Wrongly recorded E4', 'Confirmed with the shipping room', 'Approved']) assert.ok(line.note.includes(part), part);
  assert.equal(stock(s.db), before.stock); assert.deepEqual(q(s.db, 'SELECT * FROM payment_attempts'), before.pay);
  const row = one(s.db, 'SELECT * FROM order_contests WHERE id=?', c.id); assert.deepEqual([row.state, row.reviewed_by], ['Approved', 'bob']);
  assert.equal((await s.event(o.id, 'E4', 'In assembly')).status, 200);
});

test('TC-W7-22 (US-ADM-20 AC3, CP-9) rejection keeps the status and the contest on record; a note is needed, an approval note is optional', async t => {
  const s = await serve(t); const o = await s.order(); const c = await (await s.raise(o.id, 'Paid', 'Received')).json();
  assert.equal((await s.post('/admin/contests/' + c.id + '/reject', {}, s.b)).status, 409);
  const rej = await s.post('/admin/contests/' + c.id + '/reject', { note: 'Order was recorded correctly' }, s.b); assert.equal(rej.status, 200);
  const d = await s.detail(o.id); assert.equal(d.status, 'Paid'); assert.equal(d.contests[0].state, 'Rejected'); assert.equal(d.contests[0].reviewed_by, 'bob'); assert.equal(d.contests[0].review_note, 'Order was recorded correctly');
  assert.equal(d.history.at(-1).event, 'CONTEST'); assert.equal(d.history.at(-1).new_status, 'Paid'); assert.equal(d.nextEvent, 'E3');
  const c2 = await (await s.raise(o.id, 'Paid', 'Received')).json(); assert.equal((await s.post('/admin/contests/' + c2.id + '/approve', {}, s.b)).status, 200);
});
test('TC-W7-23 (spec NOTE_REQUIRED) rejecting needs a note; the wording and the minimum length match the specification', { todo: 'CK-10: message says "10 to 500 characters"; the specification asks only for "a note explaining why" and gives its own wording' }, async t => {
  const s = await serve(t); const o = await s.order(); const c = await (await s.raise(o.id, 'Paid', 'Received')).json();
  const empty = await (await s.post('/admin/contests/' + c.id + '/reject', {}, s.b)).json(); assert.equal(empty.code, 'NOTE_REQUIRED'); assert.equal(empty.error, 'Add a note explaining why you are rejecting this contest.');
  assert.equal((await s.post('/admin/contests/' + c.id + '/reject', { note: 'Wrong' }, s.b)).status, 200, 'a short but real note is accepted');
});

test('TC-W7-24 (AC-20-7, CP-7) only the raiser can withdraw; withdrawal keeps the status, records the history and resumes events; nobody can act on a closed contest', async t => {
  const s = await serve(t); const o = await s.order(); const c = await (await s.raise(o.id, 'Paid', 'Received')).json();
  const other = await s.post('/admin/contests/' + c.id + '/withdraw', {}, s.b); assert.equal(other.status, 409); assert.equal((await other.json()).code, 'NOT_RAISER');
  assert.equal((await s.post('/admin/contests/' + c.id + '/withdraw', {}, s.a)).status, 200);
  const d = await s.detail(o.id); assert.equal(d.status, 'Paid'); assert.equal(d.contests[0].state, 'Withdrawn'); assert.match(d.history.at(-1).note, /Withdrawn/); assert.equal(d.nextEvent, 'E3');
  for (const [action, who] of [['approve', s.b], ['reject', s.b], ['withdraw', s.a]]) { const r = await s.post('/admin/contests/' + c.id + '/' + action, { note: 'Too late to act now' }, who); assert.equal(r.status, 409); const j = await r.json(); assert.equal(j.code, 'CONTEST_CLOSED'); assert.equal(j.error, 'This contest has already been resolved.'); }
  assert.equal((await s.post('/admin/contests/' + c.id + '/explode', {}, s.b)).status, 400); assert.equal((await s.post('/admin/contests/9999/approve', {}, s.b)).status, 404);
  assert.equal((await s.raise(o.id, 'Paid', 'Received', 'Raised again after close')).status, 201);
});

test('TC-W7-25 (AC-20-2, ST-5, CP-4) an open contest pauses events and automatic payment checks; resolving it resumes both', async t => {
  const s = await serve(t); const paid = await s.order(); const c = await (await s.raise(paid.id, 'Paid', 'Received')).json();
  const refused = await s.event(paid.id, 'E3', 'Paid'); assert.equal(refused.status, 409); assert.equal((await refused.json()).code, 'CONTEST_OPEN');
  assert.equal((await s.detail(paid.id)).nextEvent, null); assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', paid.id).status, 'Paid');
  const slow = await placeOrder(s.db, body(), 'error'); const c2 = await (await s.raise(slow.id, 'Received', 'Paid', 'Payment confirmed by phone', s.b)).json();
  s.db.prepare('UPDATE orders SET next_payment_at=? WHERE id=?').run('2000-01-01T00:00:00.000Z', slow.id);
  await processDuePayments(s.db, 'always_paid'); await s.post('/admin/orders/' + slow.id + '/payment', {}, s.a);
  assert.equal((await orderDetail(s.db, slow.id)).paymentAttempts, 1, 'no payment attempt while contest is open'); assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', slow.id).status, 'Received');
  await s.post('/admin/contests/' + c.id + '/withdraw', {}, s.a); assert.equal((await s.event(paid.id, 'E3', 'Paid')).status, 200);
  await s.post('/admin/contests/' + c2.id + '/withdraw', {}, s.b); await processDuePayments(s.db, 'always_paid'); assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', slow.id).status, 'Paid');
});

test('TC-W7-26 (AC-20-8, CP-10) two reviews of the same contest at once: one applied, the other CONTEST_CLOSED; approve and reject cannot both win', async t => {
  const s = await serve(t); const carol = { username: 'carol', password: 'carol-qa-password-12' };
  const s3 = await serve(t, { accounts: [ALICE, BOB, carol] }); const c3 = await s3.login(carol);
  for (let i = 0; i < 4; i++) {
    const o = await s3.order(); const c = await (await s3.raise(o.id, 'Paid', 'Received', 'Raced contest ' + i + ' reason')).json();
    const [r1, r2] = await Promise.all([s3.post('/admin/contests/' + c.id + '/approve', { note: 'approved' }, s3.b), s3.post('/admin/contests/' + c.id + '/reject', { note: 'rejected for reason' }, c3)]);
    assert.deepEqual([r1.status, r2.status].sort(), [200, 409]); const loser = r1.status === 409 ? r1 : r2; assert.equal((await loser.json()).code, 'CONTEST_CLOSED');
    const rows = q(s3.db, "SELECT * FROM order_history WHERE order_id=? AND event='CONTEST'", o.id); assert.equal(rows.length, 1);
    const st = one(s3.db, 'SELECT state FROM order_contests WHERE id=?', c.id).state; assert.equal(one(s3.db, 'SELECT status FROM orders WHERE id=?', o.id).status, st === 'Approved' ? 'Received' : 'Paid');
  }
});

test('TC-W7-27 (AC-20-10, D12) a delivered order can be reopened by an approved contest and the delivery button comes back', async t => {
  const s = await serve(t); const o = await s.order(); await advanceTo(s, o.id, 'Delivered to customer');
  const c = await (await s.raise(o.id, 'Delivered to customer', 'On its way', 'Delivery was recorded in error')).json(); await s.post('/admin/contests/' + c.id + '/approve', {}, s.b);
  const d = await s.detail(o.id); assert.equal(d.status, 'On its way'); assert.equal(d.nextEvent, 'E7'); assert.equal((await s.event(o.id, 'E7', 'On its way')).status, 200);
});

test('TC-W7-28 (AC-20-11, D13, CP-13) a contest to Paid settles a "Payment not completed" order: flag cleared, attempts unchanged, history says which flag was cleared, next event E3', async t => {
  const s = await serve(t); const o = await s.order({}, 1, 'always_not_paid'); const attempts = q(s.db, 'SELECT * FROM payment_attempts');
  const c = await (await s.raise(o.id, 'Received', 'Paid', 'Customer paid by e-transfer')).json(); await s.post('/admin/contests/' + c.id + '/approve', { note: 'Checked bank' }, s.b);
  const d = await s.detail(o.id); assert.equal(d.status, 'Paid'); assert.equal(d.paymentFlag, ''); assert.equal(d.nextEvent, 'E3'); assert.deepEqual(q(s.db, 'SELECT * FROM payment_attempts'), attempts);
  assert.match(d.history.at(-1).note, /cleared Payment not completed/); assert.equal(stock(s.db), 11);
});

test('TC-W7-29 (AC-20-12, CP-4) a failure inside approval rolls back both the contest and the order', async t => {
  const s = await serve(t); const o = await s.order(); const c = await (await s.raise(o.id, 'Paid', 'Received')).json();
  s.db.exec("CREATE TRIGGER qa_fail_history BEFORE INSERT ON order_history WHEN NEW.event='CONTEST' BEGIN SELECT RAISE(ABORT,'forced failure'); END;");
  const r = await s.post('/admin/contests/' + c.id + '/approve', {}, s.b); assert.equal(r.status, 500);
  assert.equal(one(s.db, 'SELECT state FROM order_contests WHERE id=?', c.id).state, 'Open'); assert.equal(one(s.db, 'SELECT status FROM orders WHERE id=?', o.id).status, 'Paid');
  s.db.exec('DROP TRIGGER qa_fail_history'); assert.equal((await s.post('/admin/contests/' + c.id + '/approve', {}, s.b)).status, 200);
});

test('TC-W7-30 (CP-14) open contests are listed oldest first with their age in days', async t => {
  const s = await serve(t); const ids = []; for (let i = 0; i < 3; i++) { const o = await s.order(); ids.push((await (await s.raise(o.id, 'Paid', 'Received', 'Contest number ' + i + ' reason')).json()).id); }
  s.db.prepare('UPDATE order_contests SET raised_at=? WHERE id=?').run(new Date(Date.now() - 3 * 86400000 - 1000).toISOString(), ids[2]);
  const list = (await (await s.get('/admin/contests', s.b)).json()).contests; assert.deepEqual(list.map(c => c.id), [ids[2], ids[0], ids[1]]); assert.equal(list[0].ageDays, 3);
});

test('TC-W7-31 (AC-20-13, ST-6) history lines are append-only: every approved, rejected and withdrawn contest stays on the order', async t => {
  const s = await serve(t); const o = await s.order();
  for (const [action, who, note] of [['approve', s.b, ''], ['reject', s.b, 'Not needed any more'], ['withdraw', s.a, '']]) {
    const cur = (await s.detail(o.id)).status; const target = cur === 'Paid' ? 'Received' : 'Paid'; const c = await (await s.raise(o.id, cur, target, 'Contest cycle ' + action + ' reason')).json(); assert.equal((await s.post('/admin/contests/' + c.id + '/' + action, { note }, who)).status, 200);
  }
  const d = await s.detail(o.id); assert.deepEqual(d.contests.map(c => c.state), ['Approved', 'Rejected', 'Withdrawn']); assert.equal(d.history.filter(h => h.event === 'CONTEST').length, 3);
  assert.ok(!/UPDATE order_history|DELETE FROM order_history/i.test(read('apps/api/src/contests.js') + read('apps/api/src/orders.js') + read('apps/api/src/admin.js')));
});

test('TC-W7-32 (BC-13, D13) a contest that puts a Paid order back to Received leaves it with a way to settle payment', { todo: 'CK-11: after approval to Received no payment flag or retry is set, so the page offers no "Check payment again" and the order is stuck at Received' }, async t => {
  const s = await serve(t); const o = await s.order(); const c = await (await s.raise(o.id, 'Paid', 'Received', 'Paid by mistake, undo it')).json(); await s.post('/admin/contests/' + c.id + '/approve', {}, s.b);
  const d = await s.detail(o.id); assert.equal(d.status, 'Received');
  assert.ok(d.paymentFlag === 'Payment check pending' || d.nextPaymentAt || d.nextEvent, 'staff can move this order on, and the page shows how');
});

// ============ Two-admin accounts and sessions ============
test('TC-W7-33 (D7) two accounts have separate sessions: names in /session, independent logout, one wrong password does not affect the other', async t => {
  const s = await serve(t); assert.notEqual(s.a, s.b);
  assert.equal((await (await s.get('/admin/session', s.a)).json()).username, 'alice'); assert.equal((await (await s.get('/admin/session', s.b)).json()).username, 'bob');
  for (let i = 0; i < 5; i++) assert.equal((await s.post('/admin/login', { username: 'alice', password: 'wrong-wrong-wrong' })).status, 401);
  const locked = await s.post('/admin/login', ALICE); assert.equal(locked.status, 429); assert.ok(Number(locked.headers.get('retry-after')) > 0);
  assert.equal((await s.post('/admin/login', BOB)).status, 200);
  assert.equal((await s.post('/admin/logout', {}, s.a)).status, 204); assert.equal((await s.get('/admin/session', s.a)).status, 401); assert.equal((await s.get('/admin/session', s.b)).status, 200);
  assert.equal((await s.post('/admin/login', { username: 'Bob', password: BOB.password })).status, 401, 'user names are case-sensitive');
  assert.equal((await s.post('/admin/login', { username: 'bob', password: ALICE.password })).status, 401, 'alice password does not open bob');
});

test('TC-W7-34 invalid account settings disable admin access completely (fail closed): short password, duplicate names, empty list, bad JSON, too many', async t => {
  const bad = [[{ username: 'a', password: 'short' }, BOB], [ALICE, { username: 'alice', password: 'another-long-password' }], [], Array.from({ length: 21 }, (_, i) => ({ username: 'u' + i, password: 'long-password-' + i + 'xxxx' })), [{ username: '', password: 'long-enough-password' }], [ALICE, { username: 'x'.repeat(65), password: 'long-enough-password' }], [ALICE, { username: 'z', password: 'p'.repeat(257) }]];
  for (const accounts of bad) { const s = await serve(t, { accounts }); for (const p of ['/admin/session', '/admin/workspace']) assert.equal((await s.get(p)).status, 503, JSON.stringify(accounts).slice(0, 40)); assert.equal((await s.post('/admin/login', ALICE)).status, 503); }
  await withEnv({ ADMIN_ACCOUNTS_JSON: '{not json', ADMIN_PASSWORD: 'fallback-password-1234' }, async () => { const db = openDatabase(':memory:'); const server = createApp(db, { password: 'fallback-password-1234' }).listen(0, '127.0.0.1'); await once(server, 'listening'); t.after(() => server.close());
    assert.equal((await fetch('http://127.0.0.1:' + server.address().port + '/api/admin/session')).status, 503); });
});

test('TC-W7-35 cookie flags and the legacy single-account setting', async t => {
  const s = await serve(t, { secure: true }); const r = await s.post('/admin/login', ALICE); const cookie = r.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/i); assert.match(cookie, /SameSite=Strict/i); assert.match(cookie, /Path=\/api\/admin/); assert.match(cookie, /Secure/i); assert.equal(r.headers.get('cache-control'), 'no-store');
  assert.equal((await fetch(s.base + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ALICE) })).status, 403, 'POST needs X-Admin-Request');
  const db = openDatabase(':memory:'); const server = createApp(db, { username: 'solo', password: 'solo-qa-password-1234' }).listen(0, '127.0.0.1'); await once(server, 'listening'); t.after(() => server.close());
  const ok = await fetch('http://127.0.0.1:' + server.address().port + '/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Request': '1' }, body: JSON.stringify({ username: 'solo', password: 'solo-qa-password-1234' }) }); assert.equal(ok.status, 200);
});

test('TC-W7-36 (idle sessions, 30 minutes) polling /session never extends a session; real staff requests do', async t => {
  const s = await serve(t); mock.timers.enable({ apis: ['Date'], now: Date.now() }); t.after(() => mock.timers.reset());
  const bob = await s.login(BOB);
  mock.timers.tick(29 * 60000); assert.equal((await s.get('/admin/session', bob)).status, 200); mock.timers.tick(2 * 60000); assert.equal((await s.get('/admin/session', bob)).status, 401, 'polling did not extend');
  const alice = await s.login(ALICE); mock.timers.tick(20 * 60000); assert.equal((await s.get('/admin/workspace', alice)).status, 200); mock.timers.tick(20 * 60000); assert.equal((await s.get('/admin/session', alice)).status, 200, 'activity extended');
  mock.timers.tick(31 * 60000); assert.equal((await s.get('/admin/workspace', alice)).status, 401);
});

// ============ US-CUS-24: order-number notification ============
test('TC-W7-37 (NT-2, NT-1) one queued notification per order: email when an email is given (even with a mobile), SMS only without an email; the order is saved whatever happens', async () => {
  const db = openDatabase(':memory:');
  const both = await placeOrder(db, body({ email: 'both@example.com', mobile: '6135550123' })); const sms = await placeOrder(db, body({ email: '', mobile: '6135550199' })); const mail = await placeOrder(db, body());
  const rows = q(db, 'SELECT * FROM notifications ORDER BY order_id'); assert.equal(rows.length, 3);
  assert.deepEqual(rows.map(r => r.channel), ['email', 'sms', 'email']); assert.equal(rows[0].intended_contact, 'both@example.com'); assert.equal(rows[1].intended_contact, '6135550199');
  for (const o of [both, sms, mail]) assert.ok(one(db, 'SELECT id FROM orders WHERE id=?', o.id));
  await assert.rejects(placeOrder(db, body({ email: '', mobile: '' })), e => e.code === 'CHECKOUT_FIELDS'); assert.equal(q(db, 'SELECT * FROM notifications').length, 3);
});

test('TC-W7-38 (NT-4, NT-5) with no provider configured the order is saved, the first attempt is recorded as failed, and the confirmation says it will try again', async () => {
  await withEnv({ RESEND_API_KEY: undefined, RESEND_FROM: undefined, NOTIFICATION_TEST_EMAIL: undefined, TWILIO_ACCOUNT_SID: undefined, TWILIO_AUTH_TOKEN: undefined, TWILIO_FROM: undefined }, async () => {
    const db = openDatabase(':memory:'); const o = await placeOrder(db, body());
    assert.equal(o.notification, "We couldn't send your order number just now and will try again. Please keep it: " + o.orderNumber + '.');
    const n = one(db, 'SELECT * FROM notifications'); assert.equal(n.state, 'pending'); assert.equal(n.attempts, 1); assert.equal(q(db, 'SELECT * FROM notification_attempts')[0].result, 'failed');
    assert.equal((await orderDetail(db, o.id)).status, 'Paid'); assert.deepEqual(providerReadiness({}), { email: false, sms: false });
  });
});

test('TC-W7-39 (NT-4 table) an accepted email or SMS shows the specified confirmation wording with the contact masked', async () => {
  const db = openDatabase(':memory:'); const accept = async () => 'provider-ref-1';
  const due = () => db.prepare('UPDATE notifications SET next_attempt_at=?').run('2000-01-01T00:00:00.000Z');
  const e = await placeOrder(db, body({ email: 'jane.doe@example.com' })); due(); await deliverNotification(db, e.id, accept);
  assert.equal(one(db, 'SELECT state FROM notifications WHERE order_id=?', e.id).state, 'sent');
  const shown = (await orderDetail(db, e.id, true)).notification; assert.equal(shown, 'We sent your order number to j•••@example.com.');
  const m = await placeOrder(db, body({ email: '', mobile: '6135550567' })); due(); await deliverNotification(db, m.id, accept);
  assert.equal((await orderDetail(db, m.id, true)).notification, 'We sent your order number by text to the number ending in 567.');
  assert.equal(maskContact('jane.doe@example.com', 'email'), 'j•••@example.com'); assert.equal(one(db, 'SELECT provider_id FROM notifications WHERE order_id=?', e.id).provider_id, 'provider-ref-1');
});

test('TC-W7-40 (NT-5, US-CUS-24 AC3) failures are retried after 1, 5 and 15 minutes, four attempts in all, then it stops as failed; the order is never changed; not-yet-due work is not sent', async () => {
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body()); let calls = 0; const failing = async () => { calls++; throw new Error('refused'); };
  const expected = [60000, 300000, 900000]; const nId = () => one(db, 'SELECT * FROM notifications WHERE order_id=?', o.id);
  let n = nId(); assert.equal(n.attempts, 1); let gap = Date.parse(n.next_attempt_at) - Date.now(); assert.ok(Math.abs(gap - expected[0]) < 5000, 'first retry in 1 minute: ' + gap);
  await deliverNotification(db, o.id, failing); assert.equal(calls, 0, 'not due yet, nothing sent'); assert.equal(nId().attempts, 1);
  for (let i = 1; i <= 3; i++) {
    db.prepare('UPDATE notifications SET next_attempt_at=? WHERE order_id=?').run('2000-01-01T00:00:00.000Z', o.id); await deliverNotification(db, o.id, failing); n = nId(); assert.equal(n.attempts, i + 1);
    if (i < 3) { gap = Date.parse(n.next_attempt_at) - Date.now(); assert.ok(Math.abs(gap - expected[i]) < 5000, 'retry ' + (i + 1) + ' gap ' + gap); assert.equal(n.state, 'pending'); }
  }
  assert.equal(n.state, 'failed'); assert.equal(n.next_attempt_at, null); assert.equal(q(db, 'SELECT * FROM notification_attempts WHERE result=?', 'failed').length, 4);
  db.prepare('UPDATE notifications SET next_attempt_at=? WHERE order_id=?').run('2000-01-01T00:00:00.000Z', o.id); await deliverNotification(db, o.id, failing); assert.equal(nId().attempts, 4, 'no fifth attempt');
  assert.equal((await orderDetail(db, o.id, true)).notification, "We couldn't send your order number. Please keep it: " + o.orderNumber + '. Contact the store for help.');
  assert.equal((await orderDetail(db, o.id)).status, 'Paid'); assert.equal(stock(db), 11);
});

test('TC-W7-41 (NT-6) the message holds the order number, items, total and test line, never the delivery address; SMS under 160 characters', async () => {
  const db = openDatabase(':memory:'); const seen = []; const capture = async m => { seen.push(m); return 'ref'; };
  const due = () => db.prepare('UPDATE notifications SET next_attempt_at=?').run('2000-01-01T00:00:00.000Z');
  const e = await placeOrder(db, body({ fullName: 'Jane Doe' }, 3)); due(); await deliverNotification(db, e.id, capture);
  const s = await placeOrder(db, body({ email: '', mobile: '6135550123' }, 3)); due(); await deliverNotification(db, s.id, capture);
  const [mail, sms] = seen; assert.equal(mail.channel, 'email'); assert.equal(sms.channel, 'sms');
  for (const part of ['Hi Jane, thank you for your order.', 'Your order number is ' + e.orderNumber + '.', 'x 3', '$74.97 CAD', 'Total: $74.97 CAD', 'This is a test order. No payment was taken.', 'Please keep this number if you contact us about your order.']) assert.ok(mail.text.includes(part), part);
  assert.equal(sms.text, 'Home Décor: test order ' + s.orderNumber + ' received. Total $74.97 CAD. No payment was taken.'); assert.ok(sms.text.length < 160);
  for (const m of seen) for (const secret of ['100 Queen', 'M5H', 'Toronto', 'Leave at side door']) assert.ok(!m.text.includes(secret), secret);
});

test('TC-W7-42 (NT-7, D11) Resend: every email goes to the team test inbox, never the shopper; stable idempotency key; refusal and unconfirmed answers count as failures', async () => {
  const env = { RESEND_API_KEY: 're_test_key', RESEND_FROM: 'Store <test@example.org>', NOTIFICATION_TEST_EMAIL: 'team@example.org' }; const calls = [];
  const ok = async (url, init) => { calls.push({ url, init }); return { ok: true, json: async () => ({ id: 'em_123' }) }; };
  const msg = { channel: 'email', orderId: 7, orderNumber: 'HD-261211-0007', contact: 'shopper@example.com', text: 'Hello' };
  assert.equal(await sendProvider(msg, env, ok), 'em_123'); await sendProvider(msg, env, ok);
  const sent = JSON.parse(calls[0].init.body); assert.deepEqual(sent.to, ['team@example.org']); assert.ok(!JSON.stringify(sent).includes('shopper@example.com')); assert.equal(sent.from, env.RESEND_FROM);
  assert.equal(calls[0].url, 'https://api.resend.com/emails'); assert.equal(calls[0].init.headers.Authorization, 'Bearer re_test_key'); assert.equal(calls[0].init.headers['Idempotency-Key'], calls[1].init.headers['Idempotency-Key']);
  assert.equal(sent.subject, 'Your Home Décor test order HD-261211-0007'); assert.ok(calls[0].init.signal instanceof AbortSignal, 'a timeout signal is used');
  await assert.rejects(sendProvider(msg, env, async () => ({ ok: false, json: async () => ({}) }))); await assert.rejects(sendProvider(msg, env, async () => ({ ok: true, json: async () => ({}) })));
  for (const k of Object.keys(env)) await assert.rejects(sendProvider(msg, { ...env, [k]: '' }, ok), /settings missing/, k);
});

test('TC-W7-43 (NT-7) Twilio: test credentials and the magic sender +15005550006 only; accepted only with a message id; body under 160', async () => {
  const env = { TWILIO_ACCOUNT_SID: 'AC' + 'a'.repeat(32), TWILIO_AUTH_TOKEN: 'token', TWILIO_FROM: '+15005550006' }; const calls = [];
  const ok = async (url, init) => { calls.push({ url, init }); return { ok: true, json: async () => ({ sid: 'SM1' }) }; };
  const msg = { channel: 'sms', orderId: 7, orderNumber: 'HD-261211-0007', contact: '6135550123', text: 'x'.repeat(300) };
  assert.equal(await sendProvider(msg, env, ok), 'SM1'); const form = new URLSearchParams(calls[0].init.body);
  assert.equal(form.get('To'), '+16135550123'); assert.equal(form.get('From'), '+15005550006'); assert.equal(form.get('Body').length, 160); assert.match(calls[0].init.headers.Authorization, /^Basic /);
  for (const bad of [{ TWILIO_FROM: '+16135550000' }, { TWILIO_ACCOUNT_SID: 'ACshort' }, { TWILIO_AUTH_TOKEN: '' }]) await assert.rejects(sendProvider(msg, { ...env, ...bad }, ok), /Twilio test credentials/);
  await assert.rejects(sendProvider(msg, env, async () => ({ ok: true, json: async () => ({}) }))); await assert.rejects(sendProvider(msg, env, async () => ({ ok: false, json: async () => ({}) })));
  assert.deepEqual(providerReadiness({ ...env, RESEND_API_KEY: 'k', RESEND_FROM: 'f', NOTIFICATION_TEST_EMAIL: 't' }), { email: true, sms: true });
});

test('TC-W7-44 (D11, no outside traffic from tests) the real provider function refuses to call out under the test runner or with NOTIFICATION_DISABLE_SEND=1', async () => {
  const real = globalThis.fetch; let calls = 0; globalThis.fetch = () => { calls++; throw new Error('should not be reached'); };
  try { await assert.rejects(sendProvider({ channel: 'email', orderId: 1, contact: 'a@b.ca', text: '' }, { RESEND_API_KEY: 'k', RESEND_FROM: 'f', NOTIFICATION_TEST_EMAIL: 't@x.ca' }), /disabled/); } finally { globalThis.fetch = real; }
  assert.equal(calls, 0);
});

test('TC-W7-45 (NT-5 durable) a queued notification survives a restart (file database) and the retry resumes from the saved attempt count', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'qa-w7-')); const file = join(dir, 'restart.sqlite');
  try {
    let db = openDatabase(file); const o = await placeOrder(db, body()); const before = one(db, 'SELECT * FROM notifications'); db.close();
    db = openDatabase(file); const after = one(db, 'SELECT * FROM notifications'); assert.deepEqual([after.state, after.attempts, after.order_id], [before.state, before.attempts, o.id]); assert.equal(after.next_attempt_at, before.next_attempt_at);
    db.prepare('UPDATE notifications SET next_attempt_at=?').run('2000-01-01T00:00:00.000Z'); await processNotifications(db); assert.equal(one(db, 'SELECT attempts FROM notifications').attempts, 2); assert.equal(q(db, 'SELECT * FROM orders').length, 1); db.close();
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('TC-W7-46 two workers claiming the same notification send it once', async () => {
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body()); db.prepare('UPDATE notifications SET next_attempt_at=?').run('2000-01-01T00:00:00.000Z'); let calls = 0;
  await Promise.all([1, 2, 3, 4].map(() => deliverNotification(db, o.id, async () => { calls++; await new Promise(r => setTimeout(r, 20)); return 'ref'; })));
  assert.equal(calls, 1); assert.equal(one(db, 'SELECT state FROM notifications').state, 'sent'); assert.deepEqual(q(db, 'SELECT result FROM notification_attempts ORDER BY id').map(r => r.result), ['failed', 'accepted']);
});

test('TC-W7-47 (US-CUS-24 AC3) staff see notification channel, state, attempts and provider reference, and the provider status, but never a secret', async t => {
  await withEnv({ RESEND_API_KEY: 're_QA_SECRET_VALUE', RESEND_FROM: 'Store <t@example.org>', NOTIFICATION_TEST_EMAIL: 'team@example.org', TWILIO_ACCOUNT_SID: 'AC' + 'b'.repeat(32), TWILIO_AUTH_TOKEN: 'TWILIO_QA_SECRET', TWILIO_FROM: '+15005550006' }, async () => {
    const s = await serve(t); const o = await s.order(); const ws = await (await s.get('/admin/workspace', s.a)).json(); const d = await s.detail(o.id);
    assert.deepEqual(ws.notificationProviders, { email: true, sms: true }); assert.equal(d.notifications.length, 1); assert.deepEqual(Object.keys(d.notifications[0]).sort(), ['attempts', 'channel', 'id', 'next_attempt_at', 'provider_id', 'state']);
    const all = JSON.stringify([ws, d, await (await s.get('/admin/contests', s.a)).json()]); for (const secret of ['re_QA_SECRET_VALUE', 'TWILIO_QA_SECRET', 'b'.repeat(32)]) assert.ok(!all.includes(secret), 'secret not exposed');
  });
});

test('TC-W7-48 npm run week7:check exits 1 and says what is missing; with every setting present it exits 0; secrets are never printed', () => {
  const run = env => spawnSync(process.execPath, [fileURLToPath(new URL('scripts/check-release-settings.mjs', root))], { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' });
  const empty = run({}); assert.equal(empty.status, 1); assert.match(empty.stdout, /Valid distinct admin entries: 0/); assert.match(empty.stdout, /missing RESEND_API_KEY/);
  const good = run({ ADMIN_ACCOUNTS_JSON: JSON.stringify([ALICE, BOB]), RESEND_API_KEY: 're_SECRET_ABC', RESEND_FROM: 'f@x.org', NOTIFICATION_TEST_EMAIL: 't@x.org', TWILIO_ACCOUNT_SID: 'AC' + 'c'.repeat(32), TWILIO_AUTH_TOKEN: 'SECRET_TOKEN', TWILIO_FROM: '+15005550006' });
  assert.equal(good.status, 0); assert.ok(!/SECRET|alice-qa|bob-qa/.test(good.stdout + good.stderr));
  assert.equal(run({ ADMIN_ACCOUNTS_JSON: JSON.stringify([ALICE]), RESEND_API_KEY: 'k', RESEND_FROM: 'f', NOTIFICATION_TEST_EMAIL: 't', TWILIO_ACCOUNT_SID: 'AC' + 'c'.repeat(32), TWILIO_AUTH_TOKEN: 't', TWILIO_FROM: '+15005550006' }).status, 1, 'one admin is not enough');
});

// ============ Checkout corrections CK-02, CK-04, CK-06 (boundary retests) ============
test('TC-W7-49 (CK-04, BC-8) order dates use Toronto time across midnight, daylight saving and new year', () => {
  const day = [['2026-12-12T01:30:00Z', '261211'], ['2026-12-12T04:59:59Z', '261211'], ['2026-12-12T05:00:00Z', '261212'], ['2027-03-14T06:59:00Z', '270314'], ['2027-03-14T07:00:00Z', '270314'], ['2027-03-15T03:59:59Z', '270314'], ['2027-03-15T04:00:00Z', '270315'],
    ['2026-11-01T05:30:00Z', '261101'], ['2026-11-02T04:59:59Z', '261101'], ['2026-11-02T05:00:00Z', '261102'], ['2026-07-01T03:59:59Z', '260630'], ['2026-07-01T04:00:00Z', '260701'], ['2027-01-01T04:59:59Z', '261231'], ['2027-01-01T05:00:00Z', '270101']];
  for (const [utc, expected] of day) assert.equal(orderDay(utc), expected, utc);
});
test('TC-W7-50 (CK-04) an order placed at 9:30 p.m. Toronto time on 14 December is numbered with 14 December', async t => {
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-15T02:30:00Z') }); t.after(() => mock.timers.reset());
  const o = await placeOrder(openDatabase(':memory:'), body()); assert.match(o.orderNumber, /^HD-261214-\d{4}$/);
});

test('TC-W7-51 (CK-06, BC-11) five orders per network per 15 minutes by default; 50 with CHECKOUT_ORDERS_PER_WINDOW=50; other networks and saved retries are not counted', async () => {
  const run = async (limit, n) => withEnv({ CHECKOUT_ORDERS_PER_WINDOW: limit }, async () => {
    const db = openDatabase(':memory:'); db.exec('UPDATE product_variants SET stock=1000'); let ok = 0, refused = 0, last;
    for (let i = 0; i < n; i++) { try { await placeOrder(db, body(), 'always_paid', 'uat-net'); ok++; } catch (e) { refused++; last = e; } }
    return { db, ok, refused, last };
  });
  const d = await run(undefined, 7); assert.deepEqual([d.ok, d.refused], [5, 2]); assert.equal(d.last.code, 'CHECKOUT_RATE_LIMIT'); assert.equal(d.last.status, 429); assert.equal(d.last.message, 'Too many new test orders from this network. Please try again later.');
  assert.equal(stock(d.db), 995);
  const u = await run('50', 52); assert.deepEqual([u.ok, u.refused], [50, 2]);
  await withEnv({ CHECKOUT_ORDERS_PER_WINDOW: undefined }, async () => { const b = body(); const db = openDatabase(':memory:'); for (let i = 0; i < 5; i++) await placeOrder(db, body(), 'always_paid', 'n1'); const again = await placeOrder(db, body(), 'always_paid', 'n2'); assert.ok(again.id); });
});
test('TC-W7-52 (CK-06) a wrong limit setting fails safe: no order is saved and no stock is taken; the message does not name the setting value', async () => {
  for (const bad of ['0', '-3', 'abc', '1001', '2.5']) await withEnv({ CHECKOUT_ORDERS_PER_WINDOW: bad }, async () => {
    const db = openDatabase(':memory:'); await assert.rejects(placeOrder(db, body(), 'always_paid', 'net'), e => e.code === 'CONFIGURATION' && e.status === 503 && !e.message.includes(bad)); assert.equal(stock(db), 12); assert.equal(q(db, 'SELECT * FROM orders').length, 0);
  });
});

// ============ Hierarchy tools (carry-over from Week 6 gap) ============
test('TC-W7-53 add and rename department, category and room: needs a session, trims names, audits the actor, refuses duplicates under the same parent only, keeps product placement', async t => {
  const s = await serve(t); const cat = async () => (await (await s.get('/admin/workspace', s.a)).json()).departments;
  assert.equal((await fetch(s.base + '/api/admin/catalogue/department', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Admin-Request': '1' }, body: '{"name":"X"}' })).status, 401);
  const dep = await (await s.post('/admin/catalogue/department', { name: '  Outdoor  ' }, s.a)).json(); assert.equal(dep.name, 'Outdoor');
  assert.equal((await s.post('/admin/catalogue/department', { name: ' outdoor ' }, s.b)).status, 409);
  const c1 = await (await s.post('/admin/catalogue/category', { name: 'Garden', parentId: dep.id }, s.a)).json(); const c2 = await s.post('/admin/catalogue/category', { name: 'GARDEN', parentId: dep.id }, s.a); assert.equal(c2.status, 409); assert.equal((await c2.json()).code, 'LEVEL_EXISTS');
  const dep2 = await (await s.post('/admin/catalogue/department', { name: 'Indoor' }, s.b)).json(); assert.equal((await s.post('/admin/catalogue/category', { name: 'Garden', parentId: dep2.id }, s.b)).status, 200, 'same name under a different parent is allowed');
  const room = await (await s.post('/admin/catalogue/room', { name: 'Patio', parentId: c1.id }, s.b)).json(); assert.equal((await s.post('/admin/catalogue/room', { name: 'patio', parentId: c1.id }, s.b)).status, 409);
  for (const [lvl, j] of [['department', { name: '' }], ['department', { name: 'x'.repeat(61) }], ['category', { name: 'Ok' }], ['category', { name: 'Ok', parentId: 99999 }], ['room', { name: 'Ok', parentId: 99999 }], ['floor', { name: 'Ok' }], ['department', { name: 'Fine', id: -1 }], ['department', { name: 'Fine', id: 99999 }]]) assert.ok([400, 404].includes((await s.post('/admin/catalogue/' + lvl, j, s.a)).status), lvl + JSON.stringify(j));
  const before = q(s.db, 'SELECT id FROM products').length; const first = (await cat())[0];
  assert.equal((await s.post('/admin/catalogue/department', { id: first.id, name: 'Renamed ' + first.name }, s.a)).status, 200); assert.equal(q(s.db, 'SELECT id FROM products').length, before);
  assert.equal((await s.post('/admin/catalogue/department', { id: dep.id, name: 'Indoor' }, s.a)).status, 409, 'rename onto a sibling name');
  const audit = q(s.db, 'SELECT level,name,actor FROM catalogue_audit ORDER BY id'); assert.deepEqual(audit.slice(0, 2).map(a => [a.level, a.name, a.actor]), [['department', 'Outdoor', 'alice'], ['category', 'Garden', 'alice']]); assert.ok(audit.some(a => a.level === 'room' && a.actor === 'bob') && room.id);
});

// ============ Static checks of the staff and checkout pages ============
test('TC-W7-54 (ST-4, AC-20-2) the order page offers only the next event button; contest review buttons depend on who raised it; paused orders say why', () => {
  assert.match(staffHtml, /@if \(o\.nextEvent\)[\s\S]*eventNames\[o\.nextEvent\]/); assert.match(staffHtml, /Events paused while a contest is open/); assert.match(staffHtml, /Waiting for payment confirmation/);
  assert.match(staffHtml, /c\.raised_by===store\.username\)\{<button[^>]*>Withdraw<\/button>\}@else\{<button[\s\S]*Approve correction[\s\S]*Reject contest/);
  assert.ok(!/ngModel\)?\]?="o\.status|\[\(ngModel\)\]="status"/.test(staffHtml), 'no editable order status');
});
test('TC-W7-55 (OBS-21) the "Check saved order" button is shown only for a lost connection or a server error, and the draft is kept in the tab only and cleared after the order', () => {
  assert.match(checkoutTs, /recoveryNeeded\.set\(e\.status===0\|\|e\.status>=500\)/); assert.ok(!/localStorage/.test(checkoutTs)); assert.match(checkoutTs, /sessionStorage\.removeItem\('home-decor-checkout-draft'\)/);
});
test('TC-W7-56 (OBS-22) a contest has one number format everywhere: C-0001, not C-1', { todo: 'OBS-22: the order page prints C-{{c.id}} (C-1) while the contests list and the refusal messages use C-0001' }, () => {
  assert.ok(!/C-\{\{c\.id\}\}/.test(staffHtml), 'order page uses c.number');
});
