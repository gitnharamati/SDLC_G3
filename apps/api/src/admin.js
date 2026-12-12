import {providerReadiness,requestNotificationRetry} from './notifications.js';
import {getCatalogue} from './catalogue.js';
import {saveLevel} from './hierarchy.js';
import {raiseContest,resolveContest,listContests} from './contests.js';
import { previewProduct } from './product-confirmation.js';
import { orderResponse } from './checkout.js';
import { listOrders, orderDetail, recordEvent, adjustStock, settlePayment, processDuePayments, paymentMode } from './orders.js';
import { reader, OrderError } from './order-store.js';
import { ProductConflictError } from './product-duplicates.js';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { Router } from 'express';
import { getProducts } from './catalogue.js';
import { deleteProduct } from './delete-product.js';
import { updateProduct } from './update-product.js';
import { receivePhotos, preparePhotos, changePhotos, productPhotos, photoResponse, PhotoInputError } from './photos.js';
import { addProduct, ProductInputError } from './product-editor.js';

const cookieName = 'decor_admin';
const sessionMs = 30 * 60 * 1000;
const failureWindowMs = 15 * 60 * 1000;

export function adminRouter(db, { password, username = 'admin', secure = false, accounts = null, paymentMode: configuredPaymentMode } = {}) {
  const router = Router();
  const mode = paymentMode(configuredPaymentMode);
  let configured=accounts;
  if(configured===null&&process.env.ADMIN_ACCOUNTS_JSON){try{configured=JSON.parse(process.env.ADMIN_ACCOUNTS_JSON);}catch{configured=[];}}
  if(configured===null)configured=[{username,password}];
  const users=new Map();
  if(Array.isArray(configured)&&configured.length<=20){for(const account of configured){
    if(typeof account?.username!=='string'||!account.username.trim()||account.username.length>64||typeof account.password!=='string'||account.password.length<12||account.password.length>256||users.has(account.username.trim())){users.clear();break;}
    const salt=randomBytes(16);users.set(account.username.trim(),{salt,hash:scryptSync(account.password,salt,32)});
  }}
  const enabled=users.size>0;
  const dummySalt=randomBytes(16),dummyHash=scryptSync('unused-dummy-password',dummySalt,32);
  const sessions = new Map();
  const cookieOptions = { httpOnly: true, sameSite: 'strict', secure, path: '/api/admin' };
  const failuresByClient = new Map();
  let nextCleanup = 0;

  function token(req) {
    return req.headers.cookie?.match(/(?:^|;\s*)decor_admin=([a-f0-9]{64})(?:;|$)/)?.[1];
  }
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!enabled) return res.status(503).json({ error: 'Admin access is not configured.' });
    if (req.method === 'POST' && req.get('X-Admin-Request') !== '1') {
      return res.status(403).json({ error: 'Request not allowed.' });
    }
    next();
  });
  router.post('/login', (req, res) => {
    const now = Date.now();
    const suppliedUsername = typeof req.body?.username === 'string' ? req.body.username.trim().slice(0,64) : 'admin';
    const validUsername = req.body?.username === undefined || (typeof req.body.username === 'string' && req.body.username.trim().length > 0 && req.body.username.trim().length <= 64);
    const client = JSON.stringify([suppliedUsername, req.ip]);
    if (now >= nextCleanup) {
      for (const [ip, entry] of failuresByClient) {
        if (entry.resetAt <= now) failuresByClient.delete(ip);
      }
      nextCleanup = now + failureWindowMs;
    }
    const previous = failuresByClient.get(client);
    const current = previous?.resetAt > now ? previous : { count: 0, resetAt: now + failureWindowMs };
    if (current.count >= 5) {
      res.set('Retry-After', String(Math.ceil((current.resetAt - now) / 1000)));
      return res.status(429).json({ error: 'Too many attempts from this device. Try again in 15 minutes.' });
    }
    const candidate = req.body?.password;
    const account=users.get(suppliedUsername);
    const matches=typeof candidate==='string'&&candidate.length<=256&&timingSafeEqual(account?.hash||dummyHash,scryptSync(candidate,account?.salt||dummySalt,32));
    if (!validUsername || !account || !matches) {
      current.count++;
      if (current.count === 5) current.resetAt = now + failureWindowMs;
      failuresByClient.set(client, current);
      return res.status(401).json({ error: 'Incorrect password.' });
    }
    failuresByClient.delete(client);
    for (const [key, entry] of sessions) if (entry.expires <= now) sessions.delete(key);
    sessions.delete(token(req));
    const key = randomBytes(32).toString('hex');
    sessions.set(key, {expires:now + sessionMs,username:suppliedUsername});
    res.cookie(cookieName, key, { ...cookieOptions, maxAge: sessionMs });
    return res.json({ signedIn: true });
  });
  function requireSession(req, res, next) {
    const key = token(req);
    if ((sessions.get(key)?.expires ?? 0) <= Date.now()) {
      sessions.delete(key);
      return res.status(401).json({ error: 'Sign in to open the admin area.' });
    }
    const entry=sessions.get(key);
    // Session status polling must not keep an unattended dashboard signed in.
    if(req.path !== '/session'){entry.expires=Date.now()+sessionMs;res.cookie(cookieName,key,{...cookieOptions,maxAge:sessionMs});}
    req.adminUsername = entry.username;
    next();
  }
  router.get('/session', requireSession, (req, res) => res.json({ signedIn: true, username:req.adminUsername, proxyHops: req.app.get('trust proxy'), clientAddress: req.ip }));
  const input = req => {
    if (!req.is('multipart/form-data')) return req.body;
    try { return JSON.parse(req.body.product); }
    catch { throw new ProductInputError('The product form could not be read.'); }
  };
  const idFrom = req => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) throw new ProductInputError('Invalid product ID.');
    return id;
  };
  const handleInputError = (error, res, next) => {
    if (error?.status && error?.code) return orderResponse(error, res, next);
    if (error instanceof ProductConflictError) return res.status(409).json({ error: error.message, code: error.code, matches: error.matches });
    if (error instanceof ProductInputError || error instanceof PhotoInputError) {
      return res.status(400).json({ error: error.message });
    }
    return next(error);
  };
  const staffId=req=>{const id=Number(req.params.id);if(!Number.isSafeInteger(id)||id<1)throw new OrderError('Invalid record ID.');return id;};
  router.get('/contests',requireSession,async(req,res,next)=>{try{return res.json({contests:await listContests(db)});}catch(e){return orderResponse(e,res,next);}});
  router.post('/orders/:id/contests',requireSession,async(req,res,next)=>{try{return res.status(201).json(await raiseContest(db,staffId(req),req.body,req.adminUsername));}catch(e){return orderResponse(e,res,next);}});
  router.post('/contests/:id/:action',requireSession,async(req,res,next)=>{try{return res.json(await resolveContest(db,staffId(req),req.params.action,req.body,req.adminUsername));}catch(e){return orderResponse(e,res,next);}});
  router.post('/catalogue/:level',requireSession,async(req,res,next)=>{try{return res.json(await saveLevel(db,req.params.level,req.body,req.adminUsername));}catch(e){return orderResponse(e,res,next);}});
  router.get('/workspace', requireSession, async (_req,res,next) => {
    try {
      await processDuePayments(db,mode);
      const products=await getProducts(db,true),orders=await listOrders(db);
      const inventory=products.flatMap(p=>p.variants.map(v=>({productId:p.id,variantId:v.id,name:p.name,category:p.category,room:p.room,available:p.available,sku:v.sku,stock:v.stock,options:v.options})));
      return res.json({adminAccountCount:users.size,notificationProviders:providerReadiness(),products,inventory,orders,adjustments:await reader(db)('SELECT * FROM stock_adjustments ORDER BY id DESC LIMIT 100'),contests:await listContests(db),departments:await getCatalogue(db),username:_req.adminUsername,metrics:{products:products.length,units:inventory.reduce((n,v)=>n+v.stock,0),low:inventory.filter(v=>v.stock>0&&v.stock<=5).length,out:inventory.filter(v=>v.stock===0).length,orders:orders.length,attention:orders.filter(o=>o.status!=='Delivered to customer').length,paymentProblems:orders.filter(o=>o.paymentFlag).length},paymentMode:mode});
    } catch(error){return orderResponse(error,res,next);}
  });
  router.get('/orders/:id', requireSession, async(req,res,next)=>{try{return res.json({order:await orderDetail(db,staffId(req))});}catch(error){return orderResponse(error,res,next);}});
  router.post('/orders/:id/events', requireSession, async(req,res,next)=>{try{return res.json({order:await recordEvent(db,staffId(req),req.body,req.adminUsername)});}catch(error){return orderResponse(error,res,next);}});
  router.post('/orders/:id/notification/retry', requireSession, async(req,res,next)=>{try{return res.json(await requestNotificationRetry(db,staffId(req),req.adminUsername));}catch(error){return orderResponse(error,res,next);}});
  router.post('/orders/:id/payment', requireSession, async(req,res,next)=>{try{await settlePayment(db,staffId(req),mode,true);return res.json({order:await orderDetail(db,staffId(req))});}catch(error){return orderResponse(error,res,next);}});
  router.post('/inventory/:id', requireSession, async(req,res,next)=>{try{return res.json(await adjustStock(db,staffId(req),req.body,req.adminUsername));}catch(error){return orderResponse(error,res,next);}});
  router.get('/products', requireSession, async (_req, res) => res.json({ products: await getProducts(db, true) }));
  router.get('/photos/:id', requireSession, photoResponse(db, true));
  router.post('/products/confirm', requireSession, receivePhotos, async(req,res,next)=>{try{await preparePhotos(req.files);return res.json(await previewProduct(db,input(req)));}catch(error){return handleInputError(error,res,next);}});
  router.post('/products', requireSession, receivePhotos, async (req, res, next) => {
    try {
      const photos = await preparePhotos(req.files);
      return res.status(201).json({ product: await addProduct(db, input(req), photos) });
    } catch (error) { return handleInputError(error, res, next); }
  });
  router.post('/products/:id/delete', requireSession, async (req, res, next) => {
    try {
      const id = idFrom(req);
      if (req.body?.confirmProductId !== id) throw new ProductInputError('Confirm the product before deleting it.');
      if (!await deleteProduct(db, id)) return res.status(404).json({ error: 'Product not found. It may already have been deleted.' });
      return res.json({ deleted: true, id });
    } catch (error) { return handleInputError(error, res, next); }
  });
  router.post('/products/:id', requireSession, async (req, res, next) => {
    try {
      if (!await updateProduct(db, idFrom(req), req.body, req.adminUsername)) return res.status(404).json({ error: 'Product not found.' });
      return res.json({ saved: true });
    } catch (error) { return handleInputError(error, res, next); }
  });
  router.get('/products/:id/photos', requireSession, async (req, res, next) => {
    try { return res.json({ photos: await productPhotos(db, idFrom(req)) }); }
    catch (error) { return handleInputError(error, res, next); }
  });
  router.post('/products/:id/photos', requireSession, receivePhotos, async (req, res, next) => {
    try {
      let keepIds;
      try { keepIds = JSON.parse(req.body.keepIds); }
      catch { throw new PhotoInputError('The photo selection could not be read.'); }
      const photos = await preparePhotos(req.files);
      const id = idFrom(req);
      if (!await changePhotos(db, id, keepIds, photos)) return res.status(404).json({ error: 'Product not found.' });
      return res.json({ photos: await productPhotos(db, id) });
    } catch (error) { return handleInputError(error, res, next); }
  });
  router.post('/logout', (req, res) => {
    sessions.delete(token(req));
    res.clearCookie(cookieName, cookieOptions).status(204).end();
  });
  return router;
}
