import { duplicateDecision } from './product-duplicates.js';
import { ProductInputError, validateProduct } from './product-editor.js';
import { getProducts } from './catalogue.js';
export function confirmProduct(input, context, checks = productChecks) {
  const product = context.edit ? input : validateProduct(input);
  for (const check of checks) check(product, context);
  return product;
}
export const productChecks = Object.freeze([
  (product, context) => { if (!context.placementValid) throw new ProductInputError('Choose a department, category and room that go together.'); },
  (product, context) => duplicateDecision(context.products, {...product, excludeId: context.excludeId})
]);
export async function previewProduct(db, input) {
  const product = validateProduct(input);
  const products = await getProducts(db, true);
  const sql = 'SELECT 1 FROM subcategories s JOIN categories c ON c.id=s.category_id WHERE s.id=? AND c.id=? AND c.department_id=?';
  const values = [product.roomId, product.categoryId, product.departmentId];
  const valid = db.kind === 'postgres' ? (await db.pool.query(sql.replace(/\?/g,(()=>{let i=0;return()=>'$'+(++i)})()),values)).rowCount > 0 : !!db.prepare(sql).get(...values);
  confirmProduct(product, {products, placementValid:valid});
  return {eligible:true, product:{name:product.name,priceCents:product.priceCents,variants:product.stock.length}};
}
