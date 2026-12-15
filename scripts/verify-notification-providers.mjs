// Explicit operator check: sends sandbox requests only, never changes inventory/orders.
import {sendProvider,providerReadiness} from '../apps/api/src/notifications.js';
const channels=process.argv.slice(2);
if(!channels.length||channels.some(c=>!['--email','--sms'].includes(c))){console.error('Use npm.cmd run notification:verify -- --email --sms. This sends test-provider requests.');process.exit(1);}
const state=providerReadiness();
for(const option of new Set(channels)){
 const channel=option.slice(2);
 if(!(process.env.NOTIFICATION_DISABLE_SEND!=='1')||!state[channel]){console.error(channel+': settings are missing or sending is disabled. Run npm.cmd run release:check.');process.exitCode=1;continue;}
 const label='VERIFY-'+Date.now();
 try{
  const id=await sendProvider({channel,contact:channel==='sms'?'5005550006':process.env.NOTIFICATION_TEST_EMAIL,orderId:label,orderNumber:label,text:'Home Décor sandbox configuration check '+label+'. Test message. No payment was taken.'});
  console.log(JSON.stringify({channel,checkedAt:new Date().toISOString(),result:'provider accepted',providerReference:id,scope:channel==='sms'?'Twilio test request; no handset delivery':'Team test inbox only; verify receipt separately'}));
 }catch(error){console.error(JSON.stringify({channel,result:'not verified',reason:error.code||'provider connection failed'}));process.exitCode=1;}
}
