import test from 'node:test';import assert from 'node:assert/strict';import {once}from'node:events';
import {openDatabase}from'../src/database.js';import{createApp}from'../src/app.js';import{finalReleaseWorkflow}from'./final-release-workflow.mjs';
import{placeOrder}from'../src/orders.js';import{payload}from'./staff-workflow.mjs';
test('Final release SQLite regression',async t=>{const db=openDatabase(':memory:');try{await finalReleaseWorkflow(t,db)}finally{db.close()}});
test('notification retry route rejects guests and missing admin request headers',async()=>{
 const db=openDatabase(':memory:'),order=await placeOrder(db,payload());const server=createApp(db,{password:'final-test-password-only'}).listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port;
 try{
  const request=(path,body={},headers={})=>fetch(base+path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
  const route='/api/admin/orders/'+order.id+'/notification/retry';assert.equal((await request(route,{}, {'X-Admin-Request':'1'})).status,401);
  const login=await request('/api/admin/login',{password:'final-test-password-only'},{'X-Admin-Request':'1'});const Cookie=login.headers.get('set-cookie').split(';')[0];assert.equal((await request(route,{}, {Cookie})).status,403);
 }finally{await new Promise(r=>server.close(r));db.close();}
});
