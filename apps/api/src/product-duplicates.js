export class ProductConflictError extends Error {
  constructor(code, matches) {
    super('A product with this name already exists in this department, category and room. Update the existing product instead.');
    this.code = code;
    this.matches = matches;
  }
}
export function duplicateDecision(products, input) {
  const matches = products.filter(p => p.id !== input.excludeId && p.roomId === input.roomId &&
    p.name.trim().toLowerCase() === input.name.trim().toLowerCase());
  if (matches.length) throw new ProductConflictError('PRODUCT_EXISTS', matches.map(summary));
  return [];
}
function summary(p) {
  return { id: p.id, name: p.name, department: p.department, category: p.category, room: p.room };
}
export function logDuplicate(db, event, input, matches) {
  const values = [event, input.name, input.roomId, JSON.stringify(matches)];
  if (db.kind === 'postgres') return db.pool.query('INSERT INTO product_audit(event, name, room_id, matches) VALUES($1,$2,$3,$4)', values);
  db.prepare('INSERT INTO product_audit(event, name, room_id, matches) VALUES(?,?,?,?)').run(...values);
}
