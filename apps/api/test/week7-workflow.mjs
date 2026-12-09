import assert from 'node:assert/strict';
import {reader,statuses} from '../src/order-store.js';
import {placeOrder,orderDetail,recordEvent,settlePayment} from '../src/orders.js';
import {raiseContest,resolveContest,listContests} from '../src/contests.js';
import {deliverNotification} from '../src/notifications.js';
import {payload} from './staff-workflow.mjs';
export async function week7Acceptance(t,db){
 const q=reader(db);await q('UPDATE product_variants SET stock=100 WHERE id=1');await q('UPDATE products SET price_cents=2499 WHERE id=1');
 const create=()=>placeOrder(db,payload());
 await t.test('ADM-16/17/18: seven statuses and exactly E1-E7 in order, with named actors',async()=>{
  const o=await placeOrder(db,payload(),'error');assert.equal((await orderDetail(db,o.id)).status,statuses[0]);await settlePayment(db,o.id,'always_paid',true);
  for(let i=3;i<=7;i++){const before=await orderDetail(db,o.id);const after=await recordEvent(db,o.id,{expectedStatus:before.status,event:'E'+i,note:'Step '+i},'alice');assert.equal(after.status,statuses[i-1]);assert.equal(after.history.at(-1).actor,'alice');}
  const detail=await orderDetail(db,o.id);assert.equal(detail.nextEvent,null);assert.deepEqual(detail.history.map(h=>h.event),['E1','E2','E3','E4','E5','E6','E7']);assert.equal(detail.history[0].actor,'System');assert.equal(detail.history[1].actor,'System');assert.match(detail.history[1].note,/^SIM-\d{6,}$/);
 });
 await t.test('ADM-17/18: wrong/system events and oversized notes preserve state and history',async()=>{
  const o=await create(),before=await orderDetail(db,o.id);
  for(const [input,code] of [[{event:'E5',expectedStatus:'Paid'},'WRONG_EVENT'],[{event:'E1',expectedStatus:'Paid'},'SYSTEM_EVENT'],[{status:'Delivered to customer'},'SYSTEM_EVENT'],[{event:'E3',expectedStatus:'Paid',note:'x'.repeat(201)},'INVALID_INPUT']])await assert.rejects(recordEvent(db,o.id,input,'alice'),e=>e.code===code);
  assert.deepEqual((await orderDetail(db,o.id)).history,before.history);
 });
 await t.test('ADM-17: simultaneous events advance once and reject the stale admin',async()=>{
  const o=await create();const input={event:'E3',expectedStatus:'Paid'};const results=await Promise.allSettled([recordEvent(db,o.id,input,'alice'),recordEvent(db,o.id,input,'bob')]);assert.equal(results.filter(x=>x.status==='fulfilled').length,1);assert.equal(results.find(x=>x.status==='rejected').reason.code,'STATUS_CHANGED');assert.equal((await orderDetail(db,o.id)).history.filter(h=>h.event==='E3').length,1);
 });
 await t.test('ADM-20: stale contest, same status and short reasons are refused',async()=>{
  const o=await create();for(const [input,code] of [[{expectedStatus:'Received',requestedStatus:'Ready to ship',reason:'Valid reason here'},'STATUS_CHANGED'],[{expectedStatus:'Paid',requestedStatus:'Paid',reason:'Valid reason here'},'SAME_STATUS'],[{expectedStatus:'Paid',requestedStatus:'Received',reason:'123456789'},'REASON_LENGTH']])await assert.rejects(raiseContest(db,o.id,input,'alice'),e=>e.code===code);
 });
 await t.test('ADM-20: rejection keeps status; withdrawal restores next event; closed records remain',async()=>{
  const o=await create();const a=await raiseContest(db,o.id,{expectedStatus:'Paid',requestedStatus:'Received',reason:'First review request'},'alice');await assert.rejects(resolveContest(db,a.id,'reject',{},'bob'),e=>e.code==='NOTE_REQUIRED');await resolveContest(db,a.id,'reject',{note:'Retain the current confirmed status'},'bob');assert.equal((await orderDetail(db,o.id)).status,'Paid');assert.equal((await orderDetail(db,o.id)).nextEvent,'E3');
  const b=await raiseContest(db,o.id,{expectedStatus:'Paid',requestedStatus:'Received',reason:'Second review request'},'alice');await resolveContest(db,b.id,'withdraw',{},'alice');const d=await orderDetail(db,o.id);assert.deepEqual(d.contests.map(c=>c.state),['Rejected','Withdrawn']);assert.equal(d.nextEvent,'E3');
 });
 await t.test('ADM-20: delivered orders can reopen only through another admin approval',async()=>{
  const o=await create();for(let i=3;i<=7;i++){const d=await orderDetail(db,o.id);await recordEvent(db,o.id,{expectedStatus:d.status,event:'E'+i},'alice');}const c=await raiseContest(db,o.id,{expectedStatus:'Delivered to customer',requestedStatus:'On its way',reason:'Delivery recorded on the wrong order'},'alice');await resolveContest(db,c.id,'approve',{},'bob');assert.equal((await orderDetail(db,o.id)).nextEvent,'E7');
 });
 await t.test('ADM-20: failed approval transaction rolls back order, contest and history',async()=>{
  const o=await create(),c=await raiseContest(db,o.id,{expectedStatus:'Paid',requestedStatus:'In assembly',reason:'Prove atomic review rollback'},'alice');const before=await orderDetail(db,o.id);
  if(db.kind==='postgres'){await q("CREATE FUNCTION fail_week7_history() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW.event='CONTEST' THEN RAISE EXCEPTION 'forced contest failure'; END IF; RETURN NEW; END $$");await q('CREATE TRIGGER fail_week7_history BEFORE INSERT ON order_history FOR EACH ROW EXECUTE FUNCTION fail_week7_history()');}
  else db.exec("CREATE TRIGGER fail_week7_history BEFORE INSERT ON order_history WHEN NEW.event='CONTEST' BEGIN SELECT RAISE(ABORT,'forced contest failure'); END");
  try{await assert.rejects(resolveContest(db,c.id,'approve',{},'bob'),/forced contest failure/);}finally{await q('DROP TRIGGER fail_week7_history'+(db.kind==='postgres'?' ON order_history':''));if(db.kind==='postgres')await q('DROP FUNCTION fail_week7_history()');}
  const after=await orderDetail(db,o.id);assert.equal(after.status,before.status);assert.deepEqual(after.contests,before.contests);assert.deepEqual(after.history,before.history);
 });
 await t.test('CUS-24: both contacts queue email only, with all line totals and no delivery address',async()=>{
  const input=structuredClone(payload());input.customer.mobile='4165550123';const o=await placeOrder(db,input);await q('UPDATE notifications SET next_attempt_at=? WHERE order_id=?',['2000-01-01T00:00:00Z',o.id]);let calls=0;await deliverNotification(db,o.id,async m=>{calls++;assert.equal(m.channel,'email');assert.equal(m.orderNumber,o.orderNumber);assert.match(m.text,/\$24\.99 CAD/);assert.ok(!m.text.includes(input.customer.address1));return 'email-mock';});assert.equal(calls,1);assert.equal((await q('SELECT * FROM notifications WHERE order_id=?',[o.id])).length,1);
 });
 await t.test('CUS-24: mobile-only notification is one SMS under 160 characters',async()=>{
  const input=structuredClone(payload());input.customer.email='';input.customer.mobile='4165550123';const o=await placeOrder(db,input);await q('UPDATE notifications SET next_attempt_at=? WHERE order_id=?',['2000-01-01T00:00:00Z',o.id]);await deliverNotification(db,o.id,async m=>{assert.equal(m.channel,'sms');assert.ok(m.text.length<160);assert.ok(m.text.includes(o.orderNumber));assert.match(m.text,/No payment was taken/);return 'sms-mock';});assert.match((await orderDetail(db,o.id,true)).notification,/ending in 123/);
 });
 await t.test('CUS-24: retries schedule 1, 5 and 15 minutes; final failure preserves the paid order',async()=>{
  const o=await create();for(const [attempt,minutes] of [[2,5],[3,15]]){await q('UPDATE notifications SET next_attempt_at=? WHERE order_id=?',['2000-01-01T00:00:00Z',o.id]);const start=Date.now();await deliverNotification(db,o.id,async()=>{throw Error('offline')});const [job]=await q('SELECT * FROM notifications WHERE order_id=?',[o.id]);assert.equal(job.attempts,attempt);assert.ok(Math.abs(Date.parse(job.next_attempt_at)-start-minutes*60000)<3000);}await q('UPDATE notifications SET next_attempt_at=? WHERE order_id=?',['2000-01-01T00:00:00Z',o.id]);await deliverNotification(db,o.id,async()=>{throw Error('offline')});const [job]=await q('SELECT * FROM notifications WHERE order_id=?',[o.id]);assert.equal(job.state,'failed');assert.equal((await orderDetail(db,o.id)).status,'Paid');
 });
 await t.test('BC-4/13: bad mobile rejected; public order does not reveal internal workflow',async()=>{
  for(const mobile of ['0165550123','1165550123']){const input=structuredClone(payload());input.customer.mobile=mobile;await assert.rejects(placeOrder(db,input),e=>!!e.extra?.fields?.mobile);}
  const o=await create();for(const field of ['status','paymentFlag','payments','customer','history','contests','notifications','nextPaymentAt'])assert.equal(field in o,false,field);
 });
}
