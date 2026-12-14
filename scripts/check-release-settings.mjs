import {providerReadiness} from '../apps/api/src/notifications.js';
const state=providerReadiness();let count=0,valid=false;
try{const accounts=JSON.parse(process.env.ADMIN_ACCOUNTS_JSON||'[]');if(Array.isArray(accounts)&&accounts.length<=20){const names=new Set();valid=accounts.every(a=>typeof a?.username==='string'&&a.username.trim().length>0&&a.username.length<=64&&typeof a.password==='string'&&a.password.length>=12&&a.password.length<=256&&!names.has(a.username.trim())&&!!names.add(a.username.trim()));if(valid)count=names.size;}}catch{}
console.log('Valid distinct admin entries: '+count+' (at least two are needed for contests)');
console.log('Email test settings: '+(state.email?'present':'missing RESEND_API_KEY, RESEND_FROM or NOTIFICATION_TEST_EMAIL'));
console.log('SMS test settings: '+(state.sms?'present':'missing Twilio test SID/token or magic sender +15005550006'));
console.log('External sending: '+((process.env.NOTIFICATION_DISABLE_SEND!=='1')?'enabled':'disabled by NOTIFICATION_DISABLE_SEND'));
console.log('UAT quota: '+(process.env.CHECKOUT_ORDERS_PER_WINDOW||'5 (set 50 for UAT)'));
console.log('Configuration presence only: provider acceptance still needs verification. No messages were sent and no secret values were printed.');
if(!valid||count<2||!state.email||!state.sms||!(process.env.NOTIFICATION_DISABLE_SEND!=='1'))process.exitCode=1;
