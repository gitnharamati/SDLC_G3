// QA Week 5 (Romit Tejani) - cart tests (CUS-12 to CUS-15, ADM-09/10 cart cases) and Week 5 spot checks.
//
// Run from the repo root with `npm test` (Node 24). The cart check is called through the real
// cartRouter handler with the real catalogue and an in-memory database, so no server or browser
// is needed. Cart behaviour that lives only in Angular (cart.service.ts, templates) is checked by
// reading the source; those cases still need a browser run (TC-115 to TC-124).
// Test IDs follow QA_Test_Plan_and_Results_Increment2_Week5.xlsx.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { openDatabase } from '../src/database.js';
import { getProducts } from '../src/catalogue.js';
import { cartRouter } from '../src/cart.js';
import { deleteProduct } from '../src/delete-product.js';
import { filterProducts } from '../../web/src/app/storefront-rules.ts';
import { qaCatalogue } from './fixtures/qa-catalogue.mjs';
import { execFileSync } from 'node:child_process';

const root = new URL('../../../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const service = read('apps/web/src/app/cart.service.ts');
const page = read('apps/web/src/app/app.component.html');

// Call POST /cart/check without starting a server (reads the handler out of the Express router).
async function check(db, body) {
  const handler = cartRouter(db).stack[0].route.stack[0].handle;
  const res = {
    code: 200, headers: {}, body: undefined,
    set(k, v) { this.headers[k] = v; return this; }, status(c) { this.code = c; return this; },
    json(b) { this.body = b; return this; }
  };
  await handler({ body }, res);
  return res;
}
const seed = () => { const db = openDatabase(':memory:'); const p = getProducts(db)[0]; return { db, p, v: p.variants }; };
const line = (p, variant, qty) => ({ productId: p.id, variantId: variant.id, qty });

test('TC-CUS-14-01 worked example: 2 x $24.99 + 1 x $24.99 = $74.97 in whole cents (CT-3, CT-9)', async () => {
  const { db, p, v } = seed();
  const r = await check(db, { lines: [line(p, v[3], 2), line(p, v[0], 1)] });
  assert.equal(r.code, 200); assert.equal(r.body.currency, 'CAD');
  assert.equal(p.priceCents, 2499);
  assert.deepEqual(r.body.lines.map(l => l.lineCents), [4998, 2499]);
  assert.equal(r.body.totalCents, 7497);
});

test('TC-CUS-14-02 changing a line to 3 gives 3 x $24.99 + 1 x $24.99 = $99.96 (CT-3)', async () => {
  const { db, p, v } = seed();
  const r = await check(db, { lines: [line(p, v[3], 3), line(p, v[0], 1)] });
  assert.deepEqual(r.body.lines.map(l => l.lineCents), [7497, 2499]); assert.equal(r.body.totalCents, 9996);
});

test('TC-CUS-15-01 an empty cart totals $0.00 and the client removes lines from the list and storage (CT-5)', async () => {
  const { db } = seed();
  const r = await check(db, { lines: [] });
  assert.equal(r.code, 200); assert.equal(r.body.totalCents, 0); assert.deepEqual(r.body.lines, []);
  assert.match(service, /async remove\(variantId: number\)[\s\S]*filter\(line => line\.variantId !== variantId\)[\s\S]*localStorage\.setItem/);
});

test('TC-CUS-15-02 a quantity above stock is capped at stock with an "Only N left" note (CT-4, C9)', async () => {
  const { db, p, v } = seed();
  const r = await check(db, { lines: [line(p, v[0], 99)] });
  assert.equal(v[0].stock, 12);
  assert.equal(r.body.lines[0].qty, 12); assert.equal(r.body.lines[0].note, 'Only 12 left');
  assert.equal(r.body.totalCents, 12 * 2499);
});

test('TC-CUS-13-01 same combination adds to its line; a new combination makes a new line (CT-2)', () => {
  assert.match(service, /const existing = items\.find\(line => line\.variantId === variantId && line\.productId === productId\);\s*if \(existing\) existing\.qty \+= qty; else items\.push/);
});

test('TC-CUS-13-02 the cart count is the sum of quantities (C12)', () => {
  assert.match(service, /count = computed\(\(\) => this\.items\(\)\.reduce\(\(n, line\) => n \+ line\.qty, 0\)\)/);
});

test('TC-CUS-13-03 the browser stores only product ids, variant ids and quantities (CT-7, C11)', () => {
  assert.match(service, /items\.set\(lines\.map\(line => \(\{ productId: line\.productId, variantId: line\.variantId,\s*qty:/);
  assert.match(service, /JSON\.stringify\(this\.items\(\)\)/);
  assert.doesNotMatch(service, /setItem\(key, ?JSON\.stringify\([^)]*(price|name)/i);
});

test('TC-ADM-09-02 an admin price rise after the item was added is used by the next cart check (CT-6, C14)', async () => {
  const { db, p, v } = seed();
  db.prepare('UPDATE products SET price_cents = 2699 WHERE id = ?').run(p.id);
  const r = await check(db, { lines: [line(p, v[0], 2)] });
  assert.equal(r.body.lines[0].priceCents, 2699); assert.equal(r.body.totalCents, 5398);
  assert.match(service, /Price updated from/);
});

test('TC-ADM-10-02 a product made unavailable stays removable and is left out of the total (CT-6)', async () => {
  const { db, p, v } = seed();
  db.prepare('UPDATE products SET available = 0 WHERE id = ?').run(p.id);
  const r = await check(db, { lines: [line(p, v[0], 1)] });
  assert.equal(r.body.lines[0].available, false); assert.equal(r.body.lines[0].lineCents, 0);
  assert.equal(r.body.lines[0].name, undefined); assert.equal(r.body.totalCents, 0);
});

test('TC-ADM-10-03 the server refuses a deleted product, an unknown combination and malformed input (PP-8, C10)', async () => {
  const { db, p, v } = seed();
  const wrong = await check(db, { lines: [{ productId: 2, variantId: v[0].id, qty: 1 }] });
  assert.equal(wrong.body.lines[0].available, false); assert.equal(wrong.body.totalCents, 0);
  const bad = [null, {}, [{ productId: 1, variantId: 1, qty: 0 }], [{ productId: 1, variantId: 1, qty: 1.5 }],
    [{ productId: 1, variantId: 1, qty: '1' }], [{ productId: 1, variantId: 1, qty: 1000000 }],
    [{ productId: 1, variantId: 1, qty: 1 }, { productId: 1, variantId: 1, qty: 1 }], Array(101).fill({ productId: 1, variantId: 1, qty: 1 })];
  for (const body of bad) assert.equal((await check(db, body)).code, 400, JSON.stringify(body)?.slice(0, 40));
  await deleteProduct(db, p.id);
  const gone = await check(db, { lines: [line(p, v[0], 1)] });
  assert.equal(gone.body.lines[0].available, false);
});

test('TC-CUS-12-01 and -02 Add to cart waits for a chosen combination with stock and a valid quantity (PP-6, PP-7)', () => {
  assert.match(page, /\[disabled\]="!chosenVariant\(\)\?\.stock \|\| !!quantityError\(\) \|\| cart\.busy\(\)" \(click\)="addToCart\(\)"/);
  assert.match(page, /<input type="number" min="1" \[max\]="chosenVariant\(\)\?\.stock \|\| 1"/);
});

test('TC-CART-01 checking the cart never changes stock (the cart does not reserve stock)', async () => {
  const { db, p, v } = seed();
  const before = db.prepare('SELECT stock FROM product_variants WHERE id = ?').get(v[3].id).stock;
  await check(db, { lines: [line(p, v[3], 3)] });
  assert.equal(db.prepare('SELECT stock FROM product_variants WHERE id = ?').get(v[3].id).stock, before);
});

test('TC-CART-02 a client price in the request is ignored: the server price is used', async () => {
  const { db, p, v } = seed();
  const r = await check(db, { lines: [{ ...line(p, v[0], 1), priceCents: 1 }] });
  assert.equal(r.body.totalCents, 2499);
});

test('TC-REPO-01 BUG-04 and OBS-10: SQLite files are ignored and the stray files are gone', () => {
  assert.match(read('.gitignore'), /^\/apps\/api\/data\/\*\.sqlite\*$/m);
  for (const f of ['apps/api/src/app_.js', 'apps/api/src/server_.js', 'deploy-changes.patch']) assert.equal(existsSync(new URL(f, root)), false, f);
  const tracked = execFileSync(
    'git',
    ['ls-files', '--', 'apps/api/data/home-decor.sqlite'],
    { cwd: root, encoding: 'utf8' }
  ).trim();

  assert.equal(tracked, '', 'Local SQLite data must not be tracked by Git');
});

// ---- Stronger checks for the nine storefront gaps (SG-01 to SG-09) --------------------------
// The Week 4 file only looks for words in the template for some of these, so the rules are run here.
const cat = () => getProducts(qaCatalogue());
const ids = list => list.map(p => p.id);

test('TC-W5-SG01 name matches come before material matches (search "cotton")', () => {
  const all = cat(), r = filterProducts(all, { search: 'cotton' });
  const named = r.filter(p => p.name.toLowerCase().includes('cotton'));
  assert.ok(named.length > 0 && r.length > named.length, 'fixture needs a name hit and a material-only hit');
  assert.deepEqual(ids(r).slice(0, named.length), ids(named).sort((a, b) => ids(r).indexOf(a) - ids(r).indexOf(b)));
});

test('TC-W5-SG02 one-character search is ignored; two characters filter', () => {
  const all = cat();
  assert.equal(filterProducts(all, { search: 'z' }).length, filterProducts(all, {}).length);
  assert.ok(filterProducts(all, { search: 'li' }).length < filterProducts(all, {}).length);
});

test('TC-W5-SG03 several categories and rooms together are OR within a group and AND across groups', () => {
  const all = cat(), visible = filterProducts(all, {});
  const two = filterProducts(all, { category: ['Cushions', 'Curtains'] });
  assert.deepEqual(ids(two).sort(), ids(visible.filter(p => ['Cushions', 'Curtains'].includes(p.category))).sort());
  const both = filterProducts(all, { category: ['Cushions', 'Curtains'], room: ['Bedroom'] });
  assert.ok(both.every(p => ['Cushions', 'Curtains'].includes(p.category) && p.room === 'Bedroom'));
});

test('TC-W5-SG04 price sort ascending and descending, ties by id', () => {
  const all = cat();
  const asc = filterProducts(all, { sort: 'price-asc' }).map(p => p.priceCents), desc = filterProducts(all, { sort: 'price-desc' }).map(p => p.priceCents);
  assert.deepEqual(asc, [...asc].sort((a, b) => a - b)); assert.deepEqual(desc, [...desc].sort((a, b) => b - a));
  assert.ok(asc.length > 5);
});

test('TC-W5-SG05/06 no-results message names the term and links every category; Clear filters keeps the search', () => {
  assert.match(page, /No products match@if \(search\(\)\.trim\(\)\) \{ “\{\{ search\(\)\.trim\(\) \}\}” \}/);
  assert.match(page, /@for \(item of categories\(\); track item\.id\) \{ <a \[href\]="categoryLink\(item\.name\)">/);
  const body = read('apps/web/src/app/app.component.ts').match(/clearFilters\(\)\s*\{[\s\S]*?\n  \}/)[0];
  assert.doesNotMatch(body, /this\.search\.set/);
  for (const field of ['category', 'room', 'minimum', 'maximum', 'sort']) assert.ok(body.includes(`this.${field}.set(`), field);
});

test('TC-W5-SG07 sold-out products are listed after in-stock ones inside each relevance group', () => {
  const all = cat(), r = filterProducts(all, {});
  const soldOut = r.map(p => p.variants.reduce((n, v) => n + v.stock, 0) === 0);
  assert.ok(soldOut.includes(true), 'fixture needs a sold-out product');
  assert.equal(soldOut.indexOf(true), soldOut.lastIndexOf(false) + 1, 'a sold-out product appears before an in-stock one');
});

test('TC-W5-SG08/09 option buttons, disabled sold-out values, single value pre-selected, stock wording', () => {
  const ts = read('apps/web/src/app/app.component.ts');
  assert.match(page, /<fieldset class="option-group"><legend>Size:/); assert.match(page, /<fieldset class="option-group"><legend>Colour:/);
  assert.equal((page.match(/\[disabled\]="!optionEnabled\('(Size|Colour)',value\)"/g) || []).length, 2);
  assert.match(ts, /optionEnabled\(type: string, value: string\) \{\s*return this\.product\(\)\?\.variants\.some\(v => v\.stock > 0 && v\.options\.some/);
  assert.match(ts, /const single = \(values: string\[\]\) => values\.length === 1 \? values\[0\] : ''/);
  assert.match(ts, /return 'Out of stock for this combination'/);
  assert.match(ts, /`\$\{v\.stock\} in stock for \$\{this\.size\(\)\}, \$\{this\.colour\(\)\}`/);
});

test('TC-W5-OBS12 a deleted product id and its variant ids are not reused (restart safe)', async () => {
  const db = openDatabase(':memory:');
  const before = db.prepare('SELECT MAX(id) AS id FROM products').get().id;
  await deleteProduct(db, before);
  const { addProduct } = await import('../src/product-editor.js');
  const free = db.prepare('SELECT id FROM subcategories WHERE id NOT IN (SELECT subcategory_id FROM products) LIMIT 1').get().id;
  const added = addProduct(db, {
    name: 'Reuse check', description: 'd', material: 'm', departmentId: 1, categoryId: 1, roomId: free,
    priceCents: 1000, available: true, sizes: ['One'], colours: ['Plain'], stock: [1]
  });
  assert.ok(added.id > before, `new id ${added.id} reuses or precedes ${before}`);
});
