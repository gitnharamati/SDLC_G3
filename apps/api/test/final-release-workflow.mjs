import assert from 'node:assert/strict';
import {reader} from '../src/order-store.js';
import {placeOrder,orderDetail} from '../src/orders.js';
import {deliverNotification,requestNotificationRetry,sendProvider,providerReadiness} from '../src/notifications.js';
import {payload} from './staff-workflow.mjs';
export async function finalReleaseWorkflow(t,db){
 const q=reader(db);await q('UPDATE product_variants SET stock=100 WHERE id=1');
 await t.test('DR-01: safe failure codes expose no provider body, key or customer contact',async()=>{
  const order=await placeOrder(db,payload());await q('UPDATE notifications SET next_attempt_at=? WHERE order_id=?',['2000-01-01T00:00:00Z',order.id]);
  const env={RESEND_API_KEY:'private-key-do-not-print',RESEND_FROM:'team@example.com',NOTIFICATION_TEST_EMAIL:'team@example.com'};
  await deliverNotification(db,order.id,m=>sendProvider(m,env,async()=>({ok:false,status:403,json:async()=>({message:'private-key-do-not-print'})})));
  const detail=await orderDetail(db,order.id);assert.equal(detail.notificationDiagnostics[detail.notifications[0].id],'failed:email_credentials_or_sender');assert.ok(!JSON.stringify(detail.notifications).includes('private-key'));
 });
 await t.test('DR-01: retry preserves original attempts, is audited and refuses cooldown/accepted jobs',async()=>{
  const prior={};for(const key of ['RESEND_API_KEY','RESEND_FROM','NOTIFICATION_TEST_EMAIL','NOTIFICATION_DISABLE_SEND'])prior[key]=process.env[key];
  try{
   Object.assign(process.env,{RESEND_API_KEY:'test-only',RESEND_FROM:'team@example.com',NOTIFICATION_TEST_EMAIL:'team@example.com',NOTIFICATION_DISABLE_SEND:'0'});
   const order=await placeOrder(db,payload());
   await q("UPDATE notifications SET state='failed',attempts=4,next_attempt_at=NULL WHERE order_id=?",[order.id]);
   await requestNotificationRetry(db,order.id,'alice');await assert.rejects(requestNotificationRetry(db,order.id,'bob'),e=>e.code==='NOTIFICATION_COOLDOWN');
   const [job]=await q('SELECT * FROM notifications WHERE order_id=?',[order.id]);assert.equal(job.max_attempts,8);assert.equal(job.attempts,4);assert.equal(job.retry_requested_by,'alice');
   await deliverNotification(db,order.id,async()=> 'sandbox-accepted');const detail=await orderDetail(db,order.id);
   assert.equal(detail.notifications[0].attempts,5);assert.equal(detail.notifications[0].state,'sent');assert.equal(detail.history.at(-1).event,'NOTIFICATION_RETRY');assert.equal(detail.history.at(-1).actor,'alice');
   await assert.rejects(requestNotificationRetry(db,order.id,'bob'),e=>e.code==='NOTIFICATION_SENT');
  }finally{for(const [key,value]of Object.entries(prior))if(value===undefined)delete process.env[key];else process.env[key]=value;}
 });
 await t.test('DR-01: unconfigured retry is refused without consuming budget or changing stock',async()=>{
  const order=await placeOrder(db,payload()),before=await q('SELECT stock FROM product_variants WHERE id=1');const prior=process.env.NOTIFICATION_DISABLE_SEND;process.env.NOTIFICATION_DISABLE_SEND='1';
  try{await assert.rejects(requestNotificationRetry(db,order.id,'alice'),e=>e.code==='NOTIFICATION_CONFIGURATION');assert.deepEqual(await q('SELECT stock FROM product_variants WHERE id=1'),before);}
  finally{if(prior===undefined)delete process.env.NOTIFICATION_DISABLE_SEND;else process.env.NOTIFICATION_DISABLE_SEND=prior;}
 });
 await t.test('catalogue API retains explicit placement IDs and excludes hidden products',async()=>{
  const {getProducts}=await import('../src/catalogue.js');const all=await getProducts(db);assert.ok(all.every(p=>p.departmentId&&p.categoryId&&p.roomId));
  await q('UPDATE products SET available=0 WHERE id=3');assert.ok(!(await getProducts(db)).some(p=>p.id===3));await q('UPDATE products SET available=1 WHERE id=3');
 });
}
