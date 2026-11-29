import {fileURLToPath} from 'node:url';
import {mkdirSync} from 'node:fs';
mkdirSync(new URL('../../test-results/browser/',import.meta.url),{recursive:true});
import {expect} from 'playwright/test';
import {chromium} from 'playwright';
import {once} from 'node:events';
import {openDatabase} from '../../apps/api/src/database.js';
import {createApp} from '../../apps/api/src/app.js';
const db=openDatabase(':memory:');const server=createApp(db,{password:'local-test-password-only'}).listen(0,'127.0.0.1');await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}`;let browser;
try{
 browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||undefined,args:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?['--disable-gpu','--disable-software-rasterizer','--use-gl=disabled','--no-zygote','--single-process']:[]});
 const context=await browser.newContext({viewport:{width:1280,height:720}});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.scrollCalls=[];const a=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(o){window.scrollCalls.push(o);return a.call(this,o)};const b=window.scrollTo.bind(window);window.scrollTo=(...args)=>{window.scrollCalls.push(args[0]);return b(...args)}});
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:720});await page.emulateMedia({reducedMotion:'no-preference'});await page.goto(base+'/');await expect(page.locator('.product')).toHaveCount(3);await expect(page.getByRole('button',{name:'Back to top',exact:true})).toHaveCount(0);
  await page.getByRole('link',{name:/Explore the collection/}).click();
  await expect.poll(()=>page.evaluate(()=>Math.abs(scrollY-Math.min(document.getElementById('collection-products').getBoundingClientRect().top+scrollY-20,document.documentElement.scrollHeight-innerHeight)))).toBeLessThan(4);
  await expect(page.locator('#collection-products')).toBeFocused();
  if(!(await page.evaluate(()=>window.scrollCalls.some(x=>x?.behavior==='smooth'))))throw Error('No smooth scroll');
  const top=page.getByRole('button',{name:'Back to top',exact:true});await expect(top).toBeVisible();await top.click();await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);await expect(top).toHaveCount(0);await expect(page.locator('#page-top')).toBeFocused();
  if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))throw Error('Overflow');
  console.log('PASS smooth product scroll, focus, button appearance and return to top at '+width+'px');
 }
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto(base+'/');await expect(page.locator('.product')).toHaveCount(3);await page.getByRole('link',{name:/Explore the collection/}).focus();await page.keyboard.press('Enter');await expect(page.locator('#collection-products')).toBeFocused();
 if((await page.evaluate(()=>window.scrollCalls.at(-1).behavior))!=='instant')throw Error('Reduced motion not respected on Explore');
 await page.getByRole('button',{name:'Back to top',exact:true}).focus();await page.keyboard.press('Enter');await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
 if((await page.evaluate(()=>window.scrollCalls.at(-1).behavior))!=='instant')throw Error('Reduced motion not respected on Top');
 console.log('PASS keyboard operation and reduced motion for both controls');
 await page.goto(base+'/shop?category=Cushions');await expect(page.locator('.product')).toHaveCount(1);await page.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await page.getByRole('button',{name:'Back to top',exact:true}).click();await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);await expect(page.locator('.product')).toHaveCount(1);if(!page.url().includes('category=Cushions'))throw Error('Lost filters');
 console.log('PASS back to top preserves applied filters');
 await page.goto(base+'/shop');await expect(page.locator('.product')).toHaveCount(3);await page.getByRole('button',{name:'Filter and sort',exact:true}).click();await expect(page.getByRole('checkbox',{name:'Cushions',exact:true})).toBeVisible();
 console.log('PASS filter panel remains usable');
 if(errors.length)throw Error(errors.join('\n'));
}finally{await browser?.close();await new Promise(r=>server.close(r));db.close();}
