import {atomic,reader,now,OrderError} from './order-store.js';
export function maskContact(value,channel){return channel==='email'?value[0]+'•••@'+value.split('@')[1]:'the number ending in '+value.slice(-3);}
export function notificationText(order,customer,state){
 const channel=customer.email?'email':'sms',contact=customer.email||customer.mobile;
 if(state==='sent')return channel==='email'?'We sent your order number to '+maskContact(contact,channel)+'.':'We sent your order number by text to '+maskContact(contact,channel)+'.';
 if(state==='failed')return "We couldn't send your order number. Please keep it: "+order.order_number+'. Contact the store for help.';
 return "We couldn't send your order number just now and will try again. Please keep it: "+order.order_number+'.';
}
class NotificationFailure extends Error { constructor(code){super(code==='email_settings_missing'?'Email provider settings missing':code==='sms_test_settings_missing'?'Twilio test credentials and magic sender required':code);this.code=code;} }
export async function sendProvider(message,env=process.env,request=fetch){
 if(request===fetch&&(process.env.NODE_TEST_CONTEXT||env.NOTIFICATION_DISABLE_SEND==='1'))throw new NotificationFailure('sending_disabled');
 const signal=AbortSignal.timeout(5000);
 if(message.channel==='email'){
  if(!env.RESEND_API_KEY||!env.RESEND_FROM||!env.NOTIFICATION_TEST_EMAIL)throw new NotificationFailure('email_settings_missing');
  const result=await request('https://api.resend.com/emails',{method:'POST',signal,headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'home-decor-order-'+(message.notificationKey||message.orderId)},body:JSON.stringify({from:env.RESEND_FROM,to:[env.NOTIFICATION_TEST_EMAIL],subject:'Your Home Décor test order '+message.orderNumber,text:message.text})});
  if(!result.ok)throw new NotificationFailure(result.status===401||result.status===403?'email_credentials_or_sender':result.status===429?'email_rate_limited':'email_provider_rejected');const body=await result.json();if(typeof body.id!=='string')throw new NotificationFailure('email_response_unconfirmed');return body.id;
 }
 if(!/^AC[a-f0-9]{32}$/i.test(env.TWILIO_ACCOUNT_SID||'')||!env.TWILIO_AUTH_TOKEN||env.TWILIO_FROM!=='+15005550006')throw new NotificationFailure('sms_test_settings_missing');
 const result=await request('https://api.twilio.com/2010-04-01/Accounts/'+env.TWILIO_ACCOUNT_SID+'/Messages.json',{method:'POST',signal,headers:{Authorization:'Basic '+Buffer.from(env.TWILIO_ACCOUNT_SID+':'+env.TWILIO_AUTH_TOKEN).toString('base64'),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({From:env.TWILIO_FROM,To:'+1'+message.contact,Body:message.text.slice(0,160)})});
 if(!result.ok)throw new NotificationFailure(result.status===401||result.status===403?'sms_credentials_rejected':result.status===429?'sms_rate_limited':'sms_provider_rejected');const body=await result.json();if(typeof body.sid!=='string')throw new NotificationFailure('sms_response_unconfirmed');return body.sid;
}
export async function deliverNotification(db,orderId,provider=sendProvider){
 const work=await atomic(db,async(q,lock)=>{
  const [job]=await q('SELECT * FROM notifications WHERE order_id=?'+lock,[orderId]);
  if(!job||['sent','failed'].includes(job.state)||job.next_attempt_at>now())return;
  if(job.attempts>=job.max_attempts){await q("UPDATE notifications SET state='failed',next_attempt_at=NULL WHERE id=?",[job.id]);return;}
  const [order]=await q('SELECT * FROM orders WHERE id=?',[orderId]);
  const lines=await q('SELECT name,options_json,quantity,price_cents FROM order_lines WHERE order_id=? ORDER BY id',[orderId]);
  const total=(order.total_cents/100).toFixed(2);
  const items=lines.map(l=>l.name+' ('+JSON.parse(l.options_json).map(o=>o.value).join(', ')+') x '+l.quantity+' — $'+(l.price_cents*l.quantity/100).toFixed(2)+' CAD').join('\n');
  const smsText='Home Décor: test order '+order.order_number+' received. Total $'+total+' CAD. No payment was taken.';
  const firstName=JSON.parse(order.customer_json).fullName.split(/\s+/)[0];
  
  const text=job.channel==='email'?'Hi '+firstName+', thank you for your order. Your order number is '+order.order_number+'.\n'+items+'\nTotal: $'+total+' CAD\nThis is a test order. No payment was taken.\nPlease keep this number if you contact us about your order.':smsText;
  await q("UPDATE notifications SET state='sending',attempts=attempts+1,next_attempt_at=? WHERE id=?",[new Date(Date.now()+60000).toISOString(),job.id]);
  return {job,orderId,notificationKey:order.attempt_id,orderNumber:order.order_number,channel:job.channel,contact:job.intended_contact,text,attempt:job.attempts+1,maxAttempts:job.max_attempts};
 });
 if(!work)return;
 let result='failed',providerId='',failureCode='';
 try{providerId=await provider(work);result='accepted';}catch(error){failureCode=(error instanceof NotificationFailure?error.code:error?.name==='TimeoutError'?'provider_timeout':'provider_connection_failed');}
 await atomic(db,async(q,lock)=>{
  const [current]=await q('SELECT * FROM notifications WHERE id=?'+lock,[work.job.id]);
  if(current.attempts!==work.attempt||current.state!=='sending')return;
  const exhausted=work.attempt>=work.maxAttempts;
  await q('INSERT INTO notification_attempts(notification_id,attempt_no,result,provider_id,created_at,error_code) VALUES(?,?,?,?,?,?)',[work.job.id,work.attempt,result,providerId,now(),failureCode]);
  const next=result==='accepted'||exhausted?null:new Date(Date.now()+[60000,300000,900000][(work.attempt-1)%4]).toISOString();
  await q('UPDATE notifications SET state=?,next_attempt_at=?,provider_id=? WHERE id=?',[result==='accepted'?'sent':exhausted?'failed':'pending',next,providerId,work.job.id]);
 });
}
export async function processNotifications(db){for(const row of await reader(db)("SELECT order_id FROM notifications WHERE state IN ('pending','sending') AND next_attempt_at<=? ORDER BY id LIMIT 20",[now()]))await deliverNotification(db,row.order_id);}

export function providerReadiness(env=process.env){return {email:!!(env.RESEND_API_KEY&&env.RESEND_FROM&&env.NOTIFICATION_TEST_EMAIL),sms:!!(/^AC[a-f0-9]{32}$/i.test(env.TWILIO_ACCOUNT_SID||'')&&env.TWILIO_AUTH_TOKEN&&env.TWILIO_FROM==='+15005550006')};}

// Retry is explicit, authenticated and audited; never resend an accepted message.
export async function requestNotificationRetry(db,orderId,actor){
  await atomic(db,async(q,lock)=>{
    const [job]=await q('SELECT * FROM notifications WHERE order_id=?'+lock,[orderId]);
    if(!job)throw new OrderError('Notification not found.','NOT_FOUND',404);
    if(job.state==='sent')throw new OrderError('The provider already accepted this notification.','NOTIFICATION_SENT',409);
    if(job.state==='sending')throw new OrderError('A notification attempt is already running.','NOTIFICATION_BUSY',409);
    if(job.attempts>=20)throw new OrderError('Notification retry limit reached. Check the provider log before further action.','NOTIFICATION_LIMIT',409);
    if(job.retry_requested_at && Date.now()-Date.parse(job.retry_requested_at)<60000)throw new OrderError('Wait one minute before requesting another notification retry.','NOTIFICATION_COOLDOWN',429,{retryAfter:60});
    const ready=providerReadiness();
    if(process.env.NOTIFICATION_DISABLE_SEND==='1'||!ready[job.channel==='email'?'email':'sms'])throw new OrderError('Configure and enable the test notification provider before retrying.','NOTIFICATION_CONFIGURATION',503);
    const timestamp=now();
    await q("UPDATE notifications SET state='pending',next_attempt_at=?,max_attempts=?,retry_requested_at=?,retry_requested_by=? WHERE id=?",[timestamp,Math.min(20,job.attempts+4),timestamp,actor,job.id]);
    const [order]=await q('SELECT status FROM orders WHERE id=?',[orderId]);
    await q('INSERT INTO order_history(order_id,event,old_status,new_status,actor,note,created_at) VALUES(?,?,?,?,?,?,?)',[orderId,'NOTIFICATION_RETRY',order.status,order.status,actor,'Test notification retry requested',timestamp]);
  });
  return {queued:true};
}
