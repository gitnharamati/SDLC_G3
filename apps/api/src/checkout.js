import { Router } from 'express';
import { placeOrder, recoverOrder, paymentMode } from './orders.js';
import { OrderError } from './order-store.js';
export function orderResponse(error,res,next){if(error instanceof OrderError){if(error.status===429)res.set('Retry-After',String(error.extra.retryAfter||60));return res.status(error.status).json({error:error.message,code:error.code,...error.extra});}return next(error);}
export function checkoutRouter(db,options={}) {
  const router=Router(),mode=paymentMode(options.paymentMode);
  router.use((_req,res,next)=>{res.set('Cache-Control','no-store');next();});
  const clients=new Map();
  router.use((req,res,next)=>{
    const time=Date.now();
    for(const [key,value] of clients)if(value.until<=time)clients.delete(key);
    const key=req.ip, entry=clients.get(key)||{count:0,until:time+60000};
    if(entry.count>=40||(!clients.has(key)&&clients.size>=10000)){res.set('Retry-After','60');return res.status(429).json({error:'Too many checkout requests. Please wait a minute.',code:'CHECKOUT_REQUEST_LIMIT'});}
    entry.count++;clients.set(key,entry);next();
  });
  router.post('/orders',async(req,res,next)=>{
    if(req.get('X-Checkout-Request')!=='1')return res.status(403).json({error:'Request not allowed.'});
    try{return res.status(201).json({order:await placeOrder(db,req.body,mode,req.ip)});}catch(error){return orderResponse(error,res,next);}
  });
  router.post('/recover',async(req,res,next)=>{
    if(req.get('X-Checkout-Request')!=='1')return res.status(403).json({error:'Request not allowed.'});
    try{return res.json({order:await recoverOrder(db,req.body?.attemptId)});}catch(error){return orderResponse(error,res,next);}
  });return router;
}
