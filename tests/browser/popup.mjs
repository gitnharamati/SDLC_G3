import {fileURLToPath} from 'node:url';
import {mkdirSync} from 'node:fs';
mkdirSync(new URL('../../test-results/browser/',import.meta.url),{recursive:true});
import {expect} from 'playwright/test';
import {chromium} from 'playwright';
import {once} from 'node:events';import {openDatabase} from '../../apps/api/src/database.js';import {createApp} from '../../apps/api/src/app.js';
const db=openDatabase(':memory:');const server=createApp(db,{}).listen(0,'127.0.0.1');await once(server,'listening');const base=`http://127.0.0.1:${server.address().port}`;let browser;
try{
 browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE||undefined,args:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?['--disable-gpu','--disable-software-rasterizer','--use-gl=disabled','--no-zygote','--single-process']:[]});const page=await browser.newPage();
 await page.goto(base+'/');await expect(page.locator('.product')).toHaveCount(3);await page.clock.install();
 const show=async()=>{await page.getByRole('button',{name:'Search',exact:true}).click();await expect(page.getByRole('alert')).toBeVisible()};
 await show();await page.clock.runFor(4500);await expect(page.getByRole('alert')).toBeVisible();await page.clock.runFor(600);await expect(page.getByRole('alert')).toHaveCount(0);console.log('PASS automatic dismissal at five seconds');
 await show();await page.clock.runFor(3000);await show();await page.clock.runFor(2500);await expect(page.getByRole('alert')).toBeVisible();await page.clock.runFor(2500);await expect(page.getByRole('alert')).toHaveCount(0);console.log('PASS repeat submissions reset the timer');
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:720});await page.goto(base+'/');await expect(page.locator('.product')).toHaveCount(3);await show();
  await page.evaluate(()=>{document.getElementById('collection-products').focus({preventScroll:true});window.scrollTo({top:550,behavior:'instant'});window.dispatchEvent(new Event('scroll'))});
  await expect(page.getByRole('alert')).toHaveCount(0);await expect(page.locator('#collection-products')).toBeFocused();if(await page.evaluate(()=>scrollY)<500)throw Error('Scroll was pulled back');
  console.log('PASS scroll dismisses without stealing focus at '+width+'px');
 }
 await page.goto(base+'/');await show();await page.getByRole('searchbox').fill('cotton');await expect(page.getByRole('alert')).toHaveCount(0);await page.getByRole('button',{name:'Search',exact:true}).click();await expect(page.locator('.product')).toHaveCount(1);console.log('PASS typing dismissal and valid search retained');
}finally{await browser?.close();await new Promise(r=>server.close(r));db.close();}
