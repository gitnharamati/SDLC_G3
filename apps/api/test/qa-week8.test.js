// QA Week 8: final release candidate. Notification recovery and diagnostics (DR-01 support), DR-02, DR-03,
// grouped catalogue and fixed graphics (CUS-07, CUS-08, CUS-09), minimum multi-add (CUS-16, CUS-17, CUS-18),
// ADM-11 deferral, requirements coverage document, release scripts.
// Independent of the developer's final-release tests. Disposable in-memory databases, loopback servers and mock
// provider functions only: no message is sent to any outside provider and no hosted data is touched.
// Page checks are static reads of the Angular sources (no browser here); the browser cases are in the workbook.
// Tests marked todo are open findings (see Bug_Log.md): they report as TODO and start passing when the code changes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openDatabase } from '../src/database.js';
import { createApp } from '../src/app.js';
import { placeOrder, orderDetail } from '../src/orders.js';
import { deliverNotification, requestNotificationRetry, sendProvider } from '../src/notifications.js';

const root = new URL('../../../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const appHtml = read('apps/web/src/app/app.component.html');
const appTs = read('apps/web/src/app/app.component.ts');
const staffTs = read('apps/web/src/app/staff-workspace.component.ts');
const staffHtml = read('apps/web/src/app/staff-workspace.component.html');
const checkoutHtml = read('apps/web/src/app/checkout.component.html');
const cartTs = read('apps/web/src/app/cart.service.ts');
const css = read('apps/web/src/styles.css');

const ALICE = { username: 'alice', password: 'alice-qa-password-12' };
const BOB = { username: 'bob', password: 'bob-qa-password-1234' };
const customer = { fullName: 'QA Tester', email: 'qa.tester@example.com', mobile: '', address1: '100 Queen St W', address2: '', city: 'Toronto', province: 'ON', postalCode: 'M5H 2N2', notes: '' };
const body = (over = {}, qty = 1) => ({ attemptId: randomUUID(), customer: { ...customer, ...over }, lines: [{ productId: 1, variantId: 1, qty, priceCents: 2499 }] });
const q = (db, sql, ...v) => db.prepare(sql).all(...v);
const one = (db, sql, ...v) => db.prepare(sql).get(...v);
const PAST = '2000-01-01T00:00:00.000Z';
const providerEnv = { RESEND_API_KEY: 're_QA_W8_SECRET', RESEND_FROM: 'Store <t@example.org>', NOTIFICATION_TEST_EMAIL: 'team@example.org', TWILIO_ACCOUNT_SID: 'AC' + 'd'.repeat(32), TWILIO_AUTH_TOKEN: 'TWILIO_QA_W8_SECRET', TWILIO_FROM: '+15005550006' };
const withEnv = async (vars, fn) => {
  const prior = {}; for (const k of Object.keys(vars)) { prior[k] = process.env[k]; if (vars[k] === undefined) delete process.env[k]; else process.env[k] = vars[k]; }
  try { return await fn(); } finally { for (const k of Object.keys(vars)) { if (prior[k] === undefined) delete process.env[k]; else process.env[k] = prior[k]; } }
};
const configured = fn => withEnv({ ...providerEnv, NOTIFICATION_DISABLE_SEND: undefined }, fn);

async function serve(t, db = openDatabase(':memory:')) {
  const server = createApp(db, { accounts: [ALICE, BOB] }).listen(0, '127.0.0.1'); await once(server, 'listening'); t.after(() => server.close());
  const base = 'http://127.0.0.1:' + server.address().port;
  const call = (method, path, json, cookie = '', headers = { 'X-Admin-Request': '1', 'X-Checkout-Request': '1' }) => fetch(base + '/api' + path, { method, headers: { 'Content-Type': 'application/json', ...headers, ...(cookie ? { Cookie: cookie } : {}) }, body: json === undefined ? undefined : JSON.stringify(json) });
  const login = async a => (await call('POST', '/admin/login', a)).headers.get('set-cookie').split(';')[0];
  const a = await login(ALICE), b = await login(BOB);
  return { db, base, call, a, b, post: (p, j, c, h) => call('POST', p, j ?? {}, c, h), get: (p, c) => call('GET', p, undefined, c), order: (over, qty) => placeOrder(db, body(over, qty)), detail: async (id, c = a) => (await (await call('GET', '/admin/orders/' + id, undefined, c)).json()).order };
}
const note = (db, id) => one(db, 'SELECT * FROM notifications WHERE order_id=?', id);
const due = db => db.prepare('UPDATE notifications SET next_attempt_at=?').run(PAST);

// ============ Notification recovery (DR-01 support) ============
test('TC-W8-01 the retry route needs a staff session and the admin header; an unknown order is 404', async t => {
  const s = await serve(t); const o = await s.order();
  assert.equal((await s.call('POST', '/admin/orders/' + o.id + '/notification/retry', {}, '')).status, 401);
  assert.equal((await s.call('POST', '/admin/orders/' + o.id + '/notification/retry', {}, s.a, {})).status, 403);
  await configured(async () => assert.equal((await s.post('/admin/orders/9999/notification/retry', {}, s.a)).status, 404));
  assert.equal(note(s.db, o.id).state, 'pending'); assert.equal(q(s.db, "SELECT * FROM order_history WHERE event='NOTIFICATION_RETRY'").length, 0);
});

test('TC-W8-02 retry is refused (and nothing changes) while settings are missing, while sending is blocked, after the provider accepted, and while an attempt runs', async t => {
  const s = await serve(t); const o = await s.order(); const before = { ...note(s.db, o.id) };
  await withEnv({ RESEND_API_KEY: undefined, RESEND_FROM: undefined, NOTIFICATION_TEST_EMAIL: undefined, NOTIFICATION_DISABLE_SEND: undefined }, async () => { const r = await s.post('/admin/orders/' + o.id + '/notification/retry', {}, s.a); assert.equal(r.status, 503); assert.equal((await r.json()).code, 'NOTIFICATION_CONFIGURATION'); });
  await withEnv({ ...providerEnv, NOTIFICATION_DISABLE_SEND: '1' }, async () => assert.equal((await s.post('/admin/orders/' + o.id + '/notification/retry', {}, s.a)).status, 503));
  assert.deepEqual({ ...note(s.db, o.id) }, before); assert.equal(q(s.db, "SELECT * FROM order_history WHERE event='NOTIFICATION_RETRY'").length, 0);
  await configured(async () => {
    s.db.prepare("UPDATE notifications SET state='sending'").run(); let r = await s.post('/admin/orders/' + o.id + '/notification/retry', {}, s.a); assert.equal(r.status, 409); assert.equal((await r.json()).code, 'NOTIFICATION_BUSY');
    s.db.prepare("UPDATE notifications SET state='pending'").run(); due(s.db); await deliverNotification(s.db, o.id, async () => 'ref-1'); assert.equal(note(s.db, o.id).state, 'sent');
    r = await s.post('/admin/orders/' + o.id + '/notification/retry', {}, s.a); assert.equal(r.status, 409); assert.equal((await r.json()).code, 'NOTIFICATION_SENT'); assert.equal(note(s.db, o.id).state, 'sent');
  });
});

test('TC-W8-03 a retry queues a new bounded cycle, keeps earlier attempts, records the actor, and is rate limited to one a minute and 20 attempts in all', async t => {
  const s = await serve(t); const o = await s.order(); const fail = async () => { throw new Error('x'); };
  for (let i = 0; i < 3; i++) { due(s.db); await deliverNotification(s.db, o.id, fail); } // 4 attempts, failed
  assert.equal(note(s.db, o.id).state, 'failed'); assert.equal(q(s.db, 'SELECT * FROM notification_attempts').length, 4);
  await configured(async () => {
    const r = await s.post('/admin/orders/' + o.id + '/notification/retry', {}, s.a); assert.equal(r.status, 200); assert.deepEqual(await r.json(), { queued: true });
    const n = note(s.db, o.id); assert.deepEqual([n.state, n.attempts, n.max_attempts, n.retry_requested_by], ['pending', 4, 8, 'alice']); assert.ok(Date.parse(n.next_attempt_at) <= Date.now() + 1000);
    assert.equal(q(s.db, 'SELECT * FROM notification_attempts').length, 4, 'earlier attempts kept');
    const h = q(s.db, "SELECT * FROM order_history WHERE event='NOTIFICATION_RETRY'"); assert.equal(h.length, 1); assert.equal(h[0].actor, 'alice'); assert.equal(h[0].old_status, h[0].new_status); assert.equal(h[0].note, 'Test notification retry requested');
    const again = await s.post('/admin/orders/' + o.id + '/notification/retry', {}, s.b); assert.equal(again.status, 429); assert.equal((await again.json()).code, 'NOTIFICATION_COOLDOWN');
    s.db.prepare("UPDATE notifications SET state='failed', attempts=20, retry_requested_at=?").run(PAST); const cap = await s.post('/admin/orders/' + o.id + '/notification/retry', {}, s.a); assert.equal(cap.status, 409); assert.equal((await cap.json()).code, 'NOTIFICATION_LIMIT');
    s.db.prepare("UPDATE notifications SET attempts=18").run(); assert.equal((await s.post('/admin/orders/' + o.id + '/notification/retry', {}, s.a)).status, 200); assert.equal(note(s.db, o.id).max_attempts, 20, 'never more than 20 in all');
  });
  assert.equal((await orderDetail(s.db, o.id)).status, 'Paid');
});

test('TC-W8-04 the retry cycle sends at most the new attempts, then stops as failed; an accepted answer ends it and is never resent', async t => {
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body()); let calls = 0; const fail = async () => { calls++; throw new Error('x'); };
  for (let i = 0; i < 3; i++) { due(db); await deliverNotification(db, o.id, fail); }
  await configured(() => requestNotificationRetry(db, o.id, 'alice'));
  for (let i = 0; i < 6; i++) { due(db); await deliverNotification(db, o.id, fail); }
  assert.equal(calls, 3 + 4, 'four new attempts, no more'); assert.equal(note(db, o.id).state, 'failed');
  await configured(() => { db.prepare('UPDATE notifications SET retry_requested_at=?').run(PAST); return requestNotificationRetry(db, o.id, 'bob'); });
  due(db); await deliverNotification(db, o.id, async () => 'ref-ok'); assert.equal(note(db, o.id).state, 'sent');
  due(db); let again = 0; await deliverNotification(db, o.id, async () => { again++; return 'dup'; }); assert.equal(again, 0, 'accepted message is not resent');
  assert.equal(one(db, 'SELECT provider_id FROM notifications').provider_id, 'ref-ok');
});

test('TC-W8-05 (DR-01 diagnostics) failure codes are safe, specific and saved per attempt: settings, rejected credentials, rate limit, provider error, timeout, connection', async () => {
  const msg = { channel: 'email', orderId: 7, orderNumber: 'HD-1', contact: 'shopper@example.com', text: 'x' }; const sms = { ...msg, channel: 'sms', contact: '6135550123' };
  const code = async (m, env, res, raise) => { try { await sendProvider(m, env, async () => { if (raise) throw raise; return { ok: false, status: res, json: async () => ({ secret: 'LEAK' }) }; }); } catch (e) { assert.ok(!/LEAK|re_QA|shopper@example|6135550123/.test(e.message), 'message is safe'); return e.code; } };
  const mail = { RESEND_API_KEY: 'k', RESEND_FROM: 'f', NOTIFICATION_TEST_EMAIL: 't@x.org' }; const tw = { TWILIO_ACCOUNT_SID: 'AC' + 'e'.repeat(32), TWILIO_AUTH_TOKEN: 't', TWILIO_FROM: '+15005550006' };
  assert.equal(await code(msg, {}, 0), 'email_settings_missing'); assert.equal(await code(sms, {}, 0), 'sms_test_settings_missing');
  assert.equal(await code(msg, mail, 401), 'email_credentials_or_sender'); assert.equal(await code(msg, mail, 403), 'email_credentials_or_sender'); assert.equal(await code(msg, mail, 429), 'email_rate_limited'); assert.equal(await code(msg, mail, 500), 'email_provider_rejected'); assert.equal(await code(msg, mail, 422), 'email_provider_rejected');
  assert.equal(await code(sms, tw, 401), 'sms_credentials_rejected'); assert.equal(await code(sms, tw, 403), 'sms_credentials_rejected'); assert.equal(await code(sms, tw, 429), 'sms_rate_limited'); assert.equal(await code(sms, tw, 500), 'sms_provider_rejected');
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body());
  const run = async raise => { due(db); await deliverNotification(db, o.id, async () => { throw raise; }); return one(db, 'SELECT error_code FROM notification_attempts ORDER BY id DESC').error_code; };
  const timeout = new Error('contact shopper@example.com key re_QA'); timeout.name = 'TimeoutError';
  assert.equal(await run(timeout), 'provider_timeout'); assert.equal(await run(new Error('connect ECONNREFUSED token=abc shopper@example.com')), 'provider_connection_failed');
  assert.equal(one(db, 'SELECT error_code FROM notification_attempts WHERE attempt_no=1').error_code, 'sending_disabled', 'first attempt in tests is the blocked-sending code');
  assert.ok(!/shopper@|token=|re_QA/.test(JSON.stringify(q(db, 'SELECT * FROM notification_attempts'))), 'no raw provider text stored');
});

test('TC-W8-06 staff see the last result code and never a secret, a response body or the shopper contact; accepted orders show no retry control', async t => {
  await configured(async () => {
    const s = await serve(t); const o = await s.order(); due(s.db); await deliverNotification(s.db, o.id, async () => { throw new Error('re_QA_W8_SECRET qa.tester@example.com'); });
    const d = await s.detail(o.id); const n = d.notifications[0]; assert.equal(d.notificationDiagnostics[n.id], 'failed:provider_connection_failed');
    const all = JSON.stringify([d, await (await s.get('/admin/workspace', s.a)).json()]); for (const bad of ['re_QA_W8_SECRET', 'TWILIO_QA_W8_SECRET', 'd'.repeat(32)]) assert.ok(!all.includes(bad), 'no secret ' + bad.slice(0, 6));
    const fresh = await s.order(); assert.equal((await s.detail(fresh.id)).notificationDiagnostics[(await s.detail(fresh.id)).notifications[0].id], 'failed:sending_disabled');
    assert.match(staffHtml, /n\.state!=='sent' && n\.state!=='sending'[\s\S]{0,400}Retry order notification/); assert.match(staffHtml, /do not prove delivery/);
  });
});

test('TC-W8-07 the idempotency key is the same for every attempt of one order (safe retries), whichever cycle sends it', async () => {
  const seen = []; const env = { RESEND_API_KEY: 'k', RESEND_FROM: 'f', NOTIFICATION_TEST_EMAIL: 't@x.org' };
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body()); const real = one(db, 'SELECT attempt_id FROM orders WHERE id=?', o.id).attempt_id;
  const capture = async m => { seen.push(m.notificationKey); return await sendProvider(m, env, async (u, i) => ({ ok: true, json: async () => ({ id: 'em_1' }), _key: i.headers['Idempotency-Key'] })); };
  due(db); await deliverNotification(db, o.id, async m => { seen.push(m.notificationKey); throw new Error('x'); }); due(db); await deliverNotification(db, o.id, async m => { seen.push(m.notificationKey); throw new Error('x'); });
  assert.deepEqual(seen, [real, real]); let key; await sendProvider({ channel: 'email', orderId: o.id, notificationKey: real, orderNumber: 'HD', contact: 'a@b.ca', text: '' }, env, async (u, i) => { key = i.headers['Idempotency-Key']; return { ok: true, json: async () => ({ id: 'e' }) }; });
  assert.equal(key, 'home-decor-order-' + real); assert.equal(capture.length, 1);
});

test('TC-W8-08 (CK-12) a staff retry requested after attempt 1 or 2 gets every later attempt recorded, with no error from the retry schedule', { todo: 'CK-12: retry cycles use (attempt-1)%4 as the delay index, so when attempts is not a multiple of 4 the 4th attempt after the retry computes an invalid date, throws, and its result is lost' }, async () => {
  const db = openDatabase(':memory:'); const o = await placeOrder(db, body()); const fail = async () => { throw new Error('x'); };
  await configured(() => requestNotificationRetry(db, o.id, 'alice')); assert.equal(note(db, o.id).attempts, 1);
  for (let i = 0; i < 5; i++) { due(db); await assert.doesNotReject(deliverNotification(db, o.id, fail)); }
  assert.equal(q(db, 'SELECT * FROM notification_attempts').length, 5, 'every attempt has a saved result'); assert.equal(note(db, o.id).state, 'failed');
});

test('TC-W8-10 migrations 007 and 008 add the recovery and diagnostic columns with safe defaults and keep existing orders, stock and notifications across a restart', async () => {
  const db = openDatabase(':memory:'); const cols = t => q(db, 'PRAGMA table_info(' + t + ')').map(c => c.name);
  for (const c of ['max_attempts', 'retry_requested_at', 'retry_requested_by']) assert.ok(cols('notifications').includes(c), c); assert.ok(cols('notification_attempts').includes('error_code'));
  const o = await placeOrder(db, body()); const n = note(db, o.id); assert.deepEqual([n.max_attempts, n.retry_requested_at, n.retry_requested_by], [4, null, '']);
  assert.equal(one(db, 'SELECT stock FROM product_variants WHERE id=1').stock, 11);
  for (const f of ['007-notification-recovery', '008-notification-diagnostics']) for (const dir of ['migrations', 'postgres']) assert.ok(existsSync(fileURLToPath(new URL('apps/api/src/' + dir + '/' + f + '.sql', root))), dir + '/' + f);
  assert.ok(!/DROP |DELETE FROM|UPDATE products|UPDATE product_variants/i.test(read('apps/api/src/migrations/007-notification-recovery.sql') + read('apps/api/src/migrations/008-notification-diagnostics.sql')), 'migrations only add columns');
});

test('TC-W8-11 release scripts: release:check exits 1 and says what is wrong (including blocked sending); notification:verify refuses without settings and prints no secret', () => {
  const run = (script, args, env) => spawnSync(process.execPath, [fileURLToPath(new URL('scripts/' + script, root)), ...args], { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8', timeout: 20000 });
  const good = { ADMIN_ACCOUNTS_JSON: JSON.stringify([ALICE, BOB]), ...providerEnv, CHECKOUT_ORDERS_PER_WINDOW: '50' };
  const blocked = run('check-release-settings.mjs', [], { ...good, NOTIFICATION_DISABLE_SEND: '1' }); assert.equal(blocked.status, 1); assert.match(blocked.stdout, /disabled by NOTIFICATION_DISABLE_SEND/);
  const ok = run('check-release-settings.mjs', [], good); assert.equal(ok.status, 0); assert.match(ok.stdout, /External sending: enabled/); assert.match(ok.stdout, /UAT quota: 50/); assert.ok(!/re_QA|TWILIO_QA|alice-qa|bob-qa/.test(ok.stdout + ok.stderr));
  assert.equal(run('check-release-settings.mjs', [], {}).status, 1);
  const none = run('verify-notification-providers.mjs', ['--email', '--sms'], {}); assert.equal(none.status, 1); assert.match(none.stderr, /settings are missing or sending is disabled/);
  const off = run('verify-notification-providers.mjs', ['--email'], { ...providerEnv, NOTIFICATION_DISABLE_SEND: '1' }); assert.equal(off.status, 1); assert.ok(!/re_QA|TWILIO_QA/.test(off.stdout + off.stderr));
  assert.equal(run('verify-notification-providers.mjs', [], good).status, 1, 'needs an explicit channel'); assert.equal(run('verify-notification-providers.mjs', ['--phone'], good).status, 1);
});
test('TC-W8-12 (OBS-23) release:check also reports a wrong CHECKOUT_ORDERS_PER_WINDOW', { todo: 'OBS-23: the check prints the value but does not fail for 0, abc or 1001, which make every checkout return 503' }, () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('scripts/check-release-settings.mjs', root))], { env: { PATH: process.env.PATH, ADMIN_ACCOUNTS_JSON: JSON.stringify([ALICE, BOB]), ...providerEnv, CHECKOUT_ORDERS_PER_WINDOW: '1001' }, encoding: 'utf8' });
  assert.equal(r.status, 1);
});

// ============ DR-02 and DR-03 ============
test('TC-W8-13 (DR-02) a refused second event keeps the refusal visible while the latest order loads; success text clears; empty notes leave no stray separator', () => {
  assert.match(staffTs, /openOrder\(id:number,clearError=true\)\{if\(clearError\)\{this\.error\.set\(''\);this\.message\.set\(''\);\}/);
  assert.match(staffTs, /if\(e\.status===409\)this\.openOrder\(o\.id,false\)/); assert.match(staffTs, /private fail\(e:any\)\{this\.message\.set\(''\);/);
  assert.match(staffHtml, /\{\{ h\.created_at \| date:'medium' \}\}@if\(h\.note\)\{ · \{\{ h\.note \}\}\}/, 'note and separator only when a note exists');
});
test('TC-W8-14 (DR-02, server side) the second of two same-event requests gets 409 with the specification message and exactly one history line is kept', async t => {
  const s = await serve(t); const o = await s.order(); const [r1, r2] = await Promise.all([1, 2].map(i => s.post('/admin/orders/' + o.id + '/events', { event: 'E3', expectedStatus: 'Paid' }, i === 1 ? s.a : s.b)));
  assert.deepEqual([r1.status, r2.status].sort(), [200, 409]); const j = await (r1.status === 409 ? r1 : r2).json(); assert.equal(j.code, 'STATUS_CHANGED'); assert.match(j.error, /status has just changed/); assert.equal(q(s.db, "SELECT * FROM order_history WHERE event='E3'").length, 1);
});

test('TC-W8-15 (DR-03) a sold-out cart line keeps the requested quantity, pays nothing, and carries one message; a partly available line is trimmed with one message', async t => {
  const s = await serve(t); s.db.prepare('UPDATE product_variants SET stock=0 WHERE id=1').run(); s.db.prepare('UPDATE product_variants SET stock=2 WHERE id=2').run();
  const lines = (await (await s.post('/cart/check', { lines: [{ productId: 1, variantId: 1, qty: 3 }, { productId: 1, variantId: 2, qty: 5 }] })).json()).lines;
  const [gone, some] = lines; assert.deepEqual([gone.qty, gone.requestedQty, gone.lineCents, gone.note], [0, 3, 0, 'Only 0 left']); assert.deepEqual([some.qty, some.requestedQty, some.note], [2, 5, 'Only 2 left']); assert.equal(some.lineCents, 2 * 2499);
  assert.equal(lines.filter(l => l.note).length, 2, 'one message each');
  assert.match(cartTs, /qty: line\.stock===0 \? \(line\.requestedQty \|\| line\.qty \|\| 1\)/); assert.match(checkoutHtml, /Qty \{\{ line\.requestedQty \|\| line\.qty \}\}/);
  assert.equal((checkoutHtml.match(/lineMessage\(line\)/g) || []).length, 1, 'one message per line in the summary'); assert.ok(!/@for \(problem of lineErrors\(\)/.test(checkoutHtml), 'old second loop removed');
});
test('TC-W8-16 (DR-03, server side) the order is still refused for a sold-out or over-quantity line: no order, no stock change', async t => {
  const s = await serve(t); s.db.prepare('UPDATE product_variants SET stock=1 WHERE id=1').run();
  const r = await s.post('/checkout/orders', body({}, 2)); assert.ok([409, 422].includes(r.status), String(r.status)); assert.equal(q(s.db, 'SELECT * FROM orders').length, 0); assert.equal(one(s.db, 'SELECT stock FROM product_variants WHERE id=1').stock, 1);
  s.db.prepare('UPDATE product_variants SET stock=0 WHERE id=1').run(); assert.ok([409, 422].includes((await s.post('/checkout/orders', body({}, 1))).status)); assert.equal(q(s.db, 'SELECT * FROM orders').length, 0);
});
test('TC-W8-17 (DR-03) a price change is announced once per line and forgotten when the cart is emptied', () => {
  assert.match(cartTs, /priceNotices = new Map<number,string>\(\)/); assert.match(cartTs, /this\.priceNotices\.clear\(\)/); assert.match(cartTs, /this\.priceNotices\.delete\(variantId\)/);
});

// ============ US-CUS-07, 08: grouped catalogue ============
const groupPage = (hierarchy, products) => hierarchy.map(d => ({ ...d, categories: d.categories.map(c => ({ ...c, rooms: c.subcategories.map(r => ({ ...r, products: products.filter(p => p.roomId === r.id).sort((x, y) => Number(x.variants.every(v => v.stock === 0)) - Number(y.variants.every(v => v.stock === 0)) || x.name.localeCompare(y.name)) })).filter(r => r.products.length) })).filter(c => c.rooms.length) })).filter(d => d.categories.length);
test('TC-W8-18 (CUS-07 AC1, CUS-08 AC1, AC2) the page built from the public data lists every visible product exactly once, under its own department, category and room, sold-out last', async t => {
  const s = await serve(t); const h = (await (await s.get('/catalogue')).json()).departments; const products = (await (await s.get('/products')).json()).products;
  const page = groupPage(h, products); const flat = page.flatMap(d => d.categories.flatMap(c => c.rooms.flatMap(r => r.products.map(p => ({ id: p.id, room: r.name, cat: c.name, dep: d.name })))));
  assert.equal(flat.length, products.length); assert.equal(new Set(flat.map(f => f.id)).size, products.length, 'no product twice');
  for (const f of flat) { const p = products.find(x => x.id === f.id); assert.deepEqual([f.room, f.cat, f.dep], [p.room, p.category, p.department]); }
  s.db.prepare('UPDATE product_variants SET stock=0 WHERE product_id=?').run(products[0].id); const after = groupPage(h, (await (await s.get('/products')).json()).products); const room = after.flatMap(d => d.categories.flatMap(c => c.rooms)).find(r => r.products.some(p => p.id === products[0].id));
  assert.equal(room.products.at(-1).id, products[0].id, 'sold-out product is last in its room');
});
test('TC-W8-19 (CUS-07 AC2) a hidden product is not in the public data the page uses, and a new empty department, category or room adds no empty heading', async t => {
  const s = await serve(t); const all = (await (await s.get('/products')).json()).products; s.db.prepare('UPDATE products SET available=0 WHERE id=?').run(all[0].id);
  const pub = (await (await s.get('/products')).json()).products; assert.ok(!pub.some(p => p.id === all[0].id)); assert.equal(pub.length, all.length - 1);
  const staff = (await (await s.get('/admin/products', s.a)).json()).products; assert.ok(staff.some(p => p.id === all[0].id), 'staff still see it');
  const dep = await (await s.post('/admin/catalogue/department', { name: 'Outdoor' }, s.a)).json(); const cat = await (await s.post('/admin/catalogue/category', { name: 'Garden', parentId: dep.id }, s.a)).json(); await s.post('/admin/catalogue/room', { name: 'Patio', parentId: cat.id }, s.a);
  const h = (await (await s.get('/catalogue')).json()).departments; assert.ok(h.some(d => d.name === 'Outdoor')); assert.ok(!groupPage(h, pub).some(d => d.name === 'Outdoor'), 'empty department not shown on the page');
  assert.ok(pub.every(p => h.flatMap(d => d.categories.flatMap(c => c.subcategories)).some(r => r.id === p.roomId)), 'every visible product has a room in the hierarchy');
});
test('TC-W8-20 (CUS-08) renaming a room is shown on the page without moving its products', async t => {
  const s = await serve(t); const h0 = (await (await s.get('/catalogue')).json()).departments; const prods = (await (await s.get('/products')).json()).products; const room = h0.flatMap(d => d.categories.flatMap(c => c.subcategories)).find(r => prods.some(p => p.roomId === r.id)); const before = prods.filter(p => p.roomId === room.id).map(p => p.id).sort();
  assert.equal((await s.post('/admin/catalogue/room', { id: room.id, name: 'Renamed room' }, s.a)).status, 200);
  const h1 = (await (await s.get('/catalogue')).json()).departments; const page = groupPage(h1, (await (await s.get('/products')).json()).products); const shown = page.flatMap(d => d.categories.flatMap(c => c.rooms)).find(r => r.id === room.id);
  assert.equal(shown.name, 'Renamed room'); assert.deepEqual(shown.products.map(p => p.id).sort(), before);
});
test('TC-W8-21 (CUS-07, CUS-08) the page: route, nav link, one h1, h2/h3/h4 levels, counts, jump links with focus, reduced motion, states, hidden for staff', () => {
  assert.match(appTs, /isCataloguePage=window\.location\.pathname\.replace\(\/\\\/\$\/,''\)==='\/catalogue'/); assert.match(appHtml, /@if\(!isAdmin\)\{<a href="\/catalogue"/);
  assert.match(appHtml, /<h1 id="catalogue-title">/); for (const h of ['<h2>{{d.name}}</h2>', '<h3 tabindex="-1"', '<h4>{{r.name}} ({{r.products.length}})</h4>']) assert.ok(appHtml.includes(h), h);
  assert.match(appHtml, /aria-label="Jump to category"[\s\S]*categoryCount\(c\)/); assert.match(appTs, /target\?\.focus\(\{preventScroll:true\}\)/); assert.match(appTs, /prefers-reduced-motion: reduce/);
  for (const s of ['Loading catalogue…', 'role="alert"', 'Try again', 'No products are available right now.']) assert.ok(appHtml.includes(s), s);
  assert.match(appTs, /document\.title='Catalogue \| Home Décor'/); assert.match(appHtml, /@if \(showBackToTop\(\) && !selectedCount\(\)\)/);
});
test('TC-W8-22 the server serves the app for /catalogue (a direct visit or reload) when the web build exists', async t => {
  const dist = fileURLToPath(new URL('apps/web/dist/home-decor/browser/index.html', root)); if (!existsSync(dist)) return t.skip('run npm run build first');
  const s = await serve(t); const r = await fetch(s.base + '/catalogue'); assert.equal(r.status, 200); assert.match(await r.text(), /<app-root/);
});

// ============ US-CUS-09 / ADM-11: graphics ============
test('TC-W8-23 (CUS-09 AC1, AC2) fixed artwork per department and category, room override, a fallback for anything missing; every file exists and is a plain SVG', async () => {
  const g = await import(new URL('apps/web/src/app/catalogue-graphics.ts', root));
  assert.equal(g.levelGraphic(1), '/art/cushion.svg'); assert.equal(g.levelGraphic(2), '/art/bedding.svg'); assert.equal(g.levelGraphic(3), '/art/curtain.svg'); assert.equal(g.departmentGraphic(1), '/art/living-room.svg');
  assert.equal(g.levelGraphic(99), '/art/living-room.svg', 'unknown category'); assert.equal(g.levelGraphic(99, undefined, 42), '/art/living-room.svg', 'unknown department'); assert.equal(g.levelGraphic(1, 12345), '/art/cushion.svg', 'room without its own art inherits the category');
  const art = fileURLToPath(new URL('apps/web/src/art/', root)); const files = readdirSync(art).filter(f => f.endsWith('.svg')); assert.deepEqual(files.sort(), ['bedding.svg', 'curtain.svg', 'cushion.svg', 'living-room.svg']);
  for (const f of files) { const svg = readFileSync(art + f, 'utf8'); assert.match(svg, /^\s*(<\?xml[^>]*>\s*)?<svg[\s>]/); assert.ok(!/<script|onload=|onerror=|javascript:|<foreignObject|xlink:href="http/i.test(svg), f + ' has no script or external reference'); assert.ok(svg.length < 60000, f + ' is small'); }
  for (const p of Object.values(g.catalogueGraphics)) assert.ok(existsSync(art + p.split('/').pop()), p);
});
test('TC-W8-24 (CUS-09 AC2) a broken image is replaced once by the fallback and then hidden, so the page never shows a broken icon; banners have a bounded height and alt text, icons are hidden from screen readers', () => {
  assert.match(appTs, /graphicFailed\(event:Event\)\{const img=event\.target as HTMLImageElement;if\(img\.dataset\['fallback'\]\)img\.hidden=true;else\{img\.dataset\['fallback'\]='1';img\.src=levelGraphic\(0\);\}\}/);
  assert.match(css, /\.level-banner \{[^}]*height:200px;[^}]*object-fit:cover/); assert.match(css, /max-width:600px\)\{[^}]*\.level-banner\{height:120px/);
  assert.match(appHtml, /class="level-icon"[^>]*alt=""[^>]*aria-hidden="true"/); assert.ok(/class="level-banner" \[src\]="departmentGraphic\(d\.id\)" \[alt\]="d\.name"/.test(appHtml)); assert.match(appHtml, /category\(\)\.length===1/);
  assert.match(read('apps/web/angular.json'), /"glob":"\*\.svg","input":"src\/art","output":"\/art\/"/);
});
test('TC-W8-25 (ADM-11, Q23, Q24) admin graphics are deferred: no endpoint saves CSS, banners or icons, and the coverage document says so', async t => {
  const s = await serve(t); for (const p of ['/admin/catalogue/graphics', '/admin/graphics', '/admin/catalogue/banner', '/admin/catalogue/css']) assert.ok([400, 404].includes((await s.post(p, { css: 'body{}', banner: 'x' }, s.a)).status), p);
  const hit = await s.post('/admin/catalogue/department', { name: 'WithArt', banner: '/art/x.svg', css: 'x', icon: 'i' }, s.a); const dep = await hit.json(); assert.deepEqual(Object.keys(dep).sort().filter(k => ['banner', 'css', 'icon'].includes(k)), [], 'extra graphics fields are ignored, not stored');
  const csv = read('docs/Final_Requirements_Coverage.csv'); assert.match(csv, /^ADM-11,[^\n]*Deferred under BA Release 2 backlog/m); assert.match(csv, /^CUS-09,[^\n]*Partial/m);
});
test('TC-W8-26 (observation OBS-24) a department or category made with the Week 7 tools shows the living-room artwork as its banner', () => {
  // Documents current behaviour. Left as a pass so the report can cite it; BA decides whether a neutral picture is wanted (Q23/Q24).
  const src = read('apps/web/src/app/catalogue-graphics.ts'); assert.match(src, /departmentGraphic = \(id:number\) => catalogueGraphics\['department:'\+id\] \|\| '\/art\/living-room\.svg'/);
});

// ============ US-CUS-16, 17, 18: minimum multi-add ============
test('TC-W8-27 (CUS-16, CUS-17, CUS-18) select, per-card Size and Colour with guidance, selected values visible, Add selected disabled until complete, sold-out items cannot be selected, 20 items at most', () => {
  assert.match(appHtml, /type="checkbox"[^>]*\[disabled\]="!totalStock\(item\)\|\|selectionBusy\(\)"/); assert.match(appHtml, /Choose a size and colour to add this item\./);
  assert.match(appHtml, /aria-label\]="'Size for '\+item\.name"/); assert.match(appHtml, /aria-label\]="'Colour for '\+item\.name"/); assert.match(appHtml, /\[attr\.aria-pressed\]="choice\.size===v"/); assert.match(appHtml, /\[attr\.aria-pressed\]="choice\.colour===v"/);
  assert.match(appHtml, /Choose options for \{\{incomplete\(\)\}\} more item\(s\)/); assert.match(appHtml, /\[disabled\]="selectionBusy\(\)\|\|!!incomplete\(\)\|\|cart\.busy\(\)"[^>]*>Add selected to cart/);
  assert.match(appTs, /this\.selectedCount\(\)>=20/); assert.match(appTs, /You can add up to 20 items at a time\./); assert.match(appTs, /\.checked=false/);
  assert.match(appTs, /sizes\.length===1\?sizes\[0\]:''/); assert.match(appTs, /incomplete=computed\(\(\)=>this\.products\(\)\.filter\(p=>this\.selection\(\)\[p\.id\]&&!this\.selectedVariant\(p\)\?\.stock\)\.length\)/);
});
test('TC-W8-28 (CUS-16 AC2, CUS-18 AC2) one unit of each chosen product is added through the normal cart check; a refused item stays selected and is named; the message goes away by itself or by the close button', () => {
  assert.match(appTs, /this\.cart\.add\(p\.id,v\.id,1,p\.priceCents\)/); assert.match(appTs, /else notes\.push\(p\.name\+': '\+this\.cart\.error\(\)\)/); assert.match(appTs, /delete next\[p\.id\]/);
  assert.match(appTs, /window\.setTimeout\(\(\)=>this\.multiMessage\.set\(''\),7000\)/); assert.match(appHtml, /aria-label="Dismiss selection message"/); assert.match(appHtml, /role="status"/);
  assert.match(appTs, /this\.selection\.set\(\{\}\); this\.added\.set\(''\)/, 'opening the cart clears the selection');
});
test('TC-W8-29 (CUS-16 AC2) the server refuses a sold-out choice: it is not added and the answer names the problem', async t => {
  const s = await serve(t); s.db.prepare('UPDATE product_variants SET stock=0 WHERE id=1').run();
  const l = (await (await s.post('/cart/check', { lines: [{ productId: 1, variantId: 1, qty: 1 }, { productId: 1, variantId: 2, qty: 1 }] })).json()).lines; assert.equal(l[0].qty, 0); assert.equal(l[0].lineCents, 0); assert.match(l[0].note, /Only 0 left|No longer available/); assert.equal(l[1].note, ''); assert.equal(l[1].qty, 1);
});
test('TC-W8-30 (CK-13) the result message reads correctly for one item and for none: "1 item added", not "1 items added"', { todo: 'CK-13: the message is built as count+" items added to your cart." with no singular form, so one item reads "1 items added to your cart."' }, () => {
  assert.ok(!/count\+' items added to your cart\./.test(appTs), 'singular wording is handled');
});

// ============ Coverage document and TODO reconciliation ============
test('TC-W8-31 the final coverage list has all 47 baseline requirements, each with story, status and evidence; nothing partial or deferred is shown as Done', () => {
  const csv = text => { const out = []; let row = [], cell = '', quoted = false; for (let i = 0; i < text.length; i++) { const ch = text[i]; if (quoted) { if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') quoted = false; else cell += ch; } else if (ch === '"') quoted = true; else if (ch === ',') { row.push(cell); cell = ''; } else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); out.push(row); row = []; cell = ''; } else cell += ch; } if (cell || row.length) { row.push(cell); out.push(row); } return out; };
  const lines = csv(read('docs/Final_Requirements_Coverage.csv')).slice(1).filter(r => r.length > 1); assert.equal(lines.length, 47); assert.equal(new Set(lines.map(l => l[0])).size, 47);
  const rows = Object.fromEntries(lines.map(c => [c[0], { dev: c[3], qa: c.at(-1), story: c[1], evidence: c[4] }])); for (const [id, r] of Object.entries(rows)) { assert.match(r.story, /^US-/, id); assert.ok(r.evidence.length > 3, id); }
  for (const [id, r] of Object.entries(rows)) { assert.ok(r.dev.length > 10, id); assert.ok(!/^Done$/i.test(r.dev), id + ' not marked Done'); }
  assert.match(rows['ADM-11'].dev, /Deferred/); assert.match(rows['CUS-09'].dev, /Partial/); assert.match(rows['CUS-24'].dev, /Partial verification/); assert.match(rows['NFR-01'].dev, /Chromium developer coverage only/);
  for (const id of ['CUS-16', 'CUS-17', 'CUS-18']) assert.match(rows[id].dev, /preferred partial-add deferred/);
  for (const f of ['docs/Final_Release_Closure_Checklist.md', 'docs/Final_Developer_Handover.md', 'docs/Final_Requirements_Coverage.md']) assert.ok(existsSync(fileURLToPath(new URL(f, root))), f);
  assert.match(read('docs/Final_Release_Closure_Checklist.md'), /DR-01 email\/SMS \| .*not verified/);
});
test('TC-W8-32 TODO reconciliation: the markers in the API test files are exactly the open findings in the Week 7 and Week 8 bug logs', () => {
  const dir = fileURLToPath(new URL('apps/api/test/', root)); const found = [];
  for (const f of readdirSync(dir).filter(x => x.endsWith('.test.js'))) for (const m of readFileSync(dir + f, 'utf8').matchAll(/test\('((?:TC|BUG)-[A-Z0-9-]+)[^\n]*?\{ todo: '([^']*)'/g)) found.push(f + ':' + m[1]);
  const expected = ['qa-week6.test.js:TC-W6-37', 'qa-week7.test.js:TC-W7-11', 'qa-week7.test.js:TC-W7-23', 'qa-week7.test.js:TC-W7-32', 'qa-week7.test.js:TC-W7-56', 'qa-week8.test.js:TC-W8-08', 'qa-week8.test.js:TC-W8-12', 'qa-week8.test.js:TC-W8-30'];
  assert.deepEqual(found.sort(), expected.sort());
});
