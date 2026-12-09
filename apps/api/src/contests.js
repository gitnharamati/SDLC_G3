import {atomic,reader,OrderError,statuses,now} from './order-store.js';
export const contestNumber=id=>'C-'+String(id).padStart(4,'0');
const fail=(text,code)=>{throw new OrderError(text,code,409)};
export async function raiseContest(db,id,input,actor){
 return atomic(db,async(q,lock)=>{
  const [order]=await q('SELECT * FROM orders WHERE id=?'+lock,[id]);if(!order)throw new OrderError('Order not found.','NOT_FOUND',404);
  if(order.status!==input?.expectedStatus)fail("This order's status has just changed. Here is the latest version.",'STATUS_CHANGED');
  if(!statuses.includes(input.requestedStatus))throw new OrderError('Choose one of the seven order statuses.');
  if(input.requestedStatus===order.status)fail('Choose a status different from the current one.','SAME_STATUS');
  const reason=typeof input.reason==='string'?input.reason.trim():'';
  if(reason.length<10||reason.length>500)fail('Write a reason of 10 to 500 characters.','REASON_LENGTH');
  const [open]=await q("SELECT id FROM order_contests WHERE order_id=? AND state='Open'",[id]);
  if(open)fail('This order already has an open contest ('+contestNumber(open.id)+').','CONTEST_OPEN');
  const [saved]=await q('INSERT INTO order_contests(order_id,status_when_raised,requested_status,reason,raised_by,raised_at) VALUES(?,?,?,?,?,?) RETURNING id',[id,order.status,input.requestedStatus,reason,actor,now()]);
  return {id:saved.id,number:contestNumber(saved.id)};
 });
}
export async function resolveContest(db,id,action,input,actor){
 if(!['approve','reject','withdraw'].includes(action))throw new OrderError('Unknown contest action.');
 await atomic(db,async(q,lock)=>{
  const [link]=await q('SELECT order_id FROM order_contests WHERE id=?',[id]);if(!link)throw new OrderError('Contest not found.','NOT_FOUND',404);
  const [order]=await q('SELECT * FROM orders WHERE id=?'+lock,[link.order_id]);
  const [contest]=await q('SELECT * FROM order_contests WHERE id=?'+lock,[id]);
  if(contest.state!=='Open')fail('This contest has already been resolved.','CONTEST_CLOSED');
  if(action==='withdraw'&&actor!==contest.raised_by)fail('Only the admin who raised the contest can withdraw it.','NOT_RAISER');
  if(action!=='withdraw'&&actor===contest.raised_by)fail('You raised this contest, so another admin must review it.','SELF_REVIEW');
  const note=typeof input?.note==='string'?input.note.trim():'';
  if(note.length>500||(action==='reject'&&note.length<10))fail('Add a note of 10 to 500 characters explaining the rejection.','NOTE_REQUIRED');
  const state={approve:'Approved',reject:'Rejected',withdraw:'Withdrawn'}[action];const at=now();
  if(action==='approve')await q('UPDATE orders SET status=?,payment_flag=?,next_payment_at=NULL WHERE id=?',[contest.requested_status,statuses.indexOf(contest.requested_status)>=1?'':order.payment_flag,order.id]);
  await q('UPDATE order_contests SET state=?,reviewed_by=?,reviewed_at=?,review_note=? WHERE id=?',[state,actor,at,note,id]);
  await q('INSERT INTO order_history(order_id,event,old_status,new_status,actor,note,created_at) VALUES(?,?,?,?,?,?,?)',[order.id,'CONTEST',order.status,action==='approve'?contest.requested_status:order.status,actor,contestNumber(id)+' '+state+'; raised by '+contest.raised_by+'; '+contest.reason+'; '+note+(action==='approve'&&order.payment_flag&&statuses.indexOf(contest.requested_status)>=1?'; cleared '+order.payment_flag:''),at]);
 });return {saved:true};
}
export async function listContests(db){return (await reader(db)('SELECT c.*,o.order_number FROM order_contests c JOIN orders o ON o.id=c.order_id ORDER BY c.raised_at,c.id')).map(c=>({...c,number:contestNumber(c.id),ageDays:Math.max(0,Math.floor((Date.now()-Date.parse(c.raised_at))/86400000))}));}
