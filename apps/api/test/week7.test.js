import test from 'node:test';import assert from 'node:assert/strict';import {once} from 'node:events';
import {openDatabase} from '../src/database.js';import {createApp} from '../src/app.js';import {releaseWorkflow,providerWorkflow} from './release-workflow.mjs';
import {payload} from './staff-workflow.mjs';import {placeOrder} from '../src/orders.js';
test('Week 7 SQLite workflows',async t=>{const db=openDatabase(':memory:');try{await releaseWorkflow(t,db)}finally{db.close()}});
test('Resend redirect/idempotency and Twilio sandbox adapter use controlled mocks',providerWorkflow);
test('two independent admin sessions, actor attribution and public confirmation boundaries',async()=>{
 const db=openDatabase(':memory:');const accounts=[{username:'alice',password:'alice-test-password-only'},{username:'bob',password:'bob-test-password-only'}];const server=createApp(db,{accounts}).listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;
 const post=(path,body,Cookie='')=>fetch(base+'/api'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Request':'1','X-Checkout-Request':'1',Cookie},body:JSON.stringify(body)});
 try{
  const a=(await post('/admin/login',accounts[0])).headers.get('set-cookie').split(';')[0],b=(await post('/admin/login',accounts[1])).headers.get('set-cookie').split(';')[0];
  assert.equal((await (await fetch(base+'/api/admin/session',{headers:{Cookie:a}})).json()).username,'alice');
  const response=await post('/checkout/orders',payload());const {order}=await response.json();assert.equal(response.status,201);assert.ok(!('status'in order));assert.ok(!('paymentFlag'in order));
  const raised=await post('/admin/orders/'+order.id+'/contests',{expectedStatus:'Paid',requestedStatus:'Received',reason:'Review this test correction'},a);assert.equal(raised.status,201);const c=await raised.json();assert.equal((await post('/admin/contests/'+c.id+'/approve',{},a)).status,409);assert.equal((await post('/admin/contests/'+c.id+'/approve',{},b)).status,200);
  const detail=await (await fetch(base+'/api/admin/orders/'+order.id,{headers:{Cookie:a}})).json();assert.equal(detail.order.history.at(-1).actor,'bob');
  assert.equal((await post('/admin/catalogue/department',{name:'Unauthorised'})).status,401);
 }finally{await new Promise(r=>server.close(r));db.close()}
});
test('UAT order limit is configurable without weakening default validation',async()=>{const db=openDatabase(':memory:');const prior=process.env.CHECKOUT_ORDERS_PER_WINDOW;try{process.env.CHECKOUT_ORDERS_PER_WINDOW='6';for(let i=0;i<6;i++)await placeOrder(db,payload(),'always_paid','one-uat-network');await assert.rejects(placeOrder(db,payload(),'always_paid','one-uat-network'),e=>e.code==='CHECKOUT_RATE_LIMIT');}finally{if(prior===undefined)delete process.env.CHECKOUT_ORDERS_PER_WINDOW;else process.env.CHECKOUT_ORDERS_PER_WINDOW=prior;db.close()}});
test('Toronto order dates handle winter and daylight saving offsets',async()=>{const {orderDay}=await import('../src/orders.js');assert.equal(orderDay('2026-12-03T01:00:00.000Z'),'261202');assert.equal(orderDay('2026-07-01T03:00:00.000Z'),'260630');});

import {week7Acceptance} from './week7-workflow.mjs';
test('Week 7 specification acceptance matrix on SQLite',async t=>{const db=openDatabase(':memory:');try{await week7Acceptance(t,db)}finally{db.close()}});
test('session polling does not extend idle time; actual staff activity does',async t=>{
 const db=openDatabase(':memory:');const server=createApp(db,{password:'week7-test-password-only'}).listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;const real=Date.now;let clock=real();Date.now=()=>clock;
 try{const login=await fetch(base+'/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Request':'1'},body:JSON.stringify({password:'week7-test-password-only'})});const Cookie=login.headers.get('set-cookie').split(';')[0];clock+=29*60000;assert.equal((await fetch(base+'/api/admin/workspace',{headers:{Cookie}})).status,200);clock+=29*60000;assert.equal((await fetch(base+'/api/admin/session',{headers:{Cookie}})).status,200);clock+=2*60000;assert.equal((await fetch(base+'/api/admin/session',{headers:{Cookie}})).status,401);}finally{Date.now=real;await new Promise(r=>server.close(r));db.close();}
});
