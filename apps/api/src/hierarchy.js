import {atomic,OrderError,now} from './order-store.js';
const levels={department:['departments',null],category:['categories','department_id'],room:['subcategories','category_id']};
export async function saveLevel(db,level,input,actor){
 if(!levels[level])throw new OrderError('Unknown catalogue level.');
 const name=typeof input?.name==='string'?input.name.trim():'';const id=input?.id;
 if(!name||name.length>60||(id!==undefined&&(!Number.isSafeInteger(id)||id<1)))throw new OrderError('Use a name of 1 to 60 characters and a valid ID.');
 const [table,parent]=levels[level];
 return atomic(db,async(q,lock)=>{
  if(db.kind==='postgres')await q('SELECT pg_advisory_xact_lock(210313)');
  let parentId=input.parentId;
  if(id){const [old]=await q('SELECT * FROM '+table+' WHERE id=?'+lock,[id]);if(!old)throw new OrderError('Catalogue level not found.','NOT_FOUND',404);if(parent)parentId=old[parent];}
  if(parent){if(!Number.isSafeInteger(parentId)||parentId<1)throw new OrderError('Choose a valid parent.');const parentTable=level==='category'?'departments':'categories';if(!(await q('SELECT id FROM '+parentTable+' WHERE id=?',[parentId])).length)throw new OrderError('Parent not found.');}
  const matches=await q('SELECT id,name FROM '+table+(parent?' WHERE '+parent+'=?':''),parent?[parentId]:[]);
  if(matches.some(v=>v.id!==id&&v.name.trim().toLowerCase()===name.toLowerCase()))throw new OrderError('That name already exists under this parent.','LEVEL_EXISTS',409);
  let record=id;
  if(id)await q('UPDATE '+table+' SET name=? WHERE id=?',[name,id]);
  else {const [row]=await q('INSERT INTO '+table+'(name'+(parent?','+parent:'')+') VALUES(?'+(parent?',?':'')+') RETURNING id',parent?[name,parentId]:[name]);record=row.id;}
  await q('INSERT INTO catalogue_audit(level,record_id,name,actor,created_at) VALUES(?,?,?,?,?)',[level,record,name,actor,now()]);return {id:record,name};
 });
}
