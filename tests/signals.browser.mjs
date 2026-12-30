import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {checkRenderedCopy} from '../tools/rendered-copy.mjs';

const {chromium,expect}=createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const browser=await chromium.launch();
const out=path.resolve(process.argv[2] || '.test-signals');
await mkdir(out,{recursive:true});
const errors=[];
const file=new URL('../examples/signals/index.html',import.meta.url);
const counter=async (page,key,value)=>expect(page.locator('#'+key)).toHaveText(String(value));
const tabTo=async (page,selector)=>{
  for(let n=0;n<12;n++){
    await page.keyboard.press('Tab');
    if(await page.locator(selector).evaluate(node=>node===document.activeElement)) return;
  }
  assert.fail('Tab did not reach '+selector);
};

async function journey(width,lang) {
  const page=await browser.newPage({viewport:{width,height:480},reducedMotion:width===320?'reduce':'no-preference'});
  page.setDefaultTimeout(4000);
  page.on('pageerror',e=>errors.push(e.message));
  const el=id=>page.locator('#'+id);
  const press=key=>page.keyboard.press(key);
  async function check(state,photo=false){
    await checkRenderedCopy(page,state);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),state);
    if(photo) await page.screenshot({path:path.join(out,[lang,width,state].join('-')+'.png'),fullPage:true});
  }
  await page.clock.install();
  await page.goto(file.href+'?lang='+lang);
  await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(el('still')).toHaveAttribute('aria-pressed',String(width===320));
  await check('initial');
  await tabTo(page,'#flash');
  assert.ok(await el('flash').evaluate(b=>parseFloat(getComputedStyle(b).outlineWidth)>=2));
  await press('Enter');
  await counter(page,'hits',1);
  await expect(el('catch')).toHaveAccessibleName(lang==='ru'?/Поймать осколок [1-6] с/:/Catch shard [1-6] s/);
  const top=()=>el('drop').evaluate(node=>node.getBoundingClientRect().top+scrollY);
  const start=await top();
  await page.clock.runFor(1300);
  assert.equal((await top())>start,width!==320);
  await check('night',true);
  await press('Tab');
  await expect(el('catch')).toBeFocused();
  await page.clock.fastForward(6100);
  await expect(el('flash')).toBeFocused();
  await expect(el('flash')).toBeInViewport();
  await check('expiry');
  await press('Space');
  await counter(page,'hits',2);
  await press('Tab');
  await expect(el('catch')).toBeFocused();
  await el('pause').click();
  const frozen=await el('seconds').textContent();
  await page.clock.fastForward(8000);
  await expect(el('seconds')).toHaveText(frozen);
  await check('paused');
  await press('Enter');
  await expect(el('flash')).toBeFocused();
  await tabTo(page,'#catch');
  await page.clock.fastForward(6100);
  await expect(el('flash')).toBeFocused();
  await press('Enter');
  await counter(page,'hits',3);
  await el('day').click();
  await check('dawn',true);
  await el('mono').click();
  await page.locator('summary').click();
  for(const size of [14,16,18]){
    const row=page.locator('#sizes p').nth((size-14)/2);
    const sizes=await row.locator('svg').evaluateAll(all=>all.map(x=>x.getBoundingClientRect().width));
    assert.deepEqual(sizes,[size,size,size]);
    assert.match(await row.ariaSnapshot(),lang==='ru'?/Осколки/:/Shards/);
  }
  await check('mono',true);
  await page.clock.fastForward(6100);
  await expect(page.locator('summary')).toBeFocused();
  await el('buy').click();
  await counter(page,'coins',1);
  await expect(el('lens')).toBeVisible();
  await expect(el('fork')).toBeHidden();
  await expect(el('flash')).toBeFocused();
  await press('Space');
  await expect(page.locator('#posts .lit')).toHaveCount(2);
  await check('far',true);
  await press('Tab');
  await press('Space');
  await expect(el('flash')).toBeFocused();
  await counter(page,'shards',1);
  await counter(page,'coins',4);
  await el('buy').click();
  await counter(page,'coins',1);
  await expect(el('fork')).toBeVisible();
  await page.reload();
  await expect(el('lens')).toBeVisible();
  await expect(el('fork')).toBeVisible();
  await expect(page.locator('#posts .lit, #flash.pulse')).toHaveCount(0);
  await counter(page,'hits',4);
  await counter(page,'coins',1);
  await check('restored');
  await el('flash').click();
  await expect(page.locator('#posts .lit')).toHaveCount(3);
  await counter(page,'hits',5);
  await el('drop').click();
  await counter(page,'shards',2);
  await counter(page,'coins',4);
  await check('complete',true);
  await el('buy').click();
  await expect(el('shop')).toBeHidden();
  await el('pause').click();
  await page.clock.fastForward(3100);
  await expect(el('result')).toBeHidden();
  await el('pause').click();
  await page.clock.fastForward(2600);
  await expect(page.locator('h2')).toBeFocused();
  await expect(el('replay')).toBeInViewport({ratio:1});
  await check('finale',true);
  await el('replay').click();
  await page.clock.fastForward(2600);
  await counter(page,'coins',4);
  await el('return').click();
  await expect(el('flash')).toBeFocused();
  await check('return');
  await page.close();
}

try{
  for(const width of [320,1100]) for(const lang of ['en','ru']) await journey(width,lang);
  const narrow=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:320,height:480}});
  await narrow.clock.install();
  await narrow.goto(file.href+'?lang=ru');
  // A wider face used to enlarge the action into the falling shard's lane.
  await narrow.addStyleTag({content:'#flash span{letter-spacing:1.75px}'});
  await narrow.locator('#flash span').tap();
  await narrow.clock.runFor(3850);
  const target=await narrow.locator('#drop').boundingBox();
  const lamp=await narrow.locator('#flash').boundingBox();
  assert.ok(target.x+target.width+6<=lamp.x,'Insufficient gap between '+JSON.stringify({target,lamp}));
  const caption=await narrow.locator('#flash span').boundingBox();
  assert.ok(caption.x>=lamp.x && caption.x+caption.width<=lamp.x+lamp.width);
  await narrow.touchscreen.tap(lamp.x+3,lamp.y+24);
  await counter(narrow,'hits',2);
  await counter(narrow,'shards',0);
  await narrow.close();
  const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>Object.defineProperty(window,'sessionStorage',{get(){throw new Error('denied')}}));
  await page.goto(file.href);
  await expect(page.locator('#storage')).toBeVisible();
  const highlight=selector=>page.locator(selector).evaluate(node=>getComputedStyle(node).webkitTapHighlightColor);
  for(const selector of ['#flash','#flash svg','#flash span']) {
    assert.equal(await highlight(selector),'rgba(0, 0, 0, 0)');
  }
  assert.notEqual(await highlight('#pause'),'rgba(0, 0, 0, 0)');
  for(let i=1;i<=4;i++){
    await page.locator(i%2?'#flash svg':'#flash span').tap();
    await counter(page,'hits',i);
    await counter(page,'coins',i);
    await expect(page.locator('#drop')).toBeVisible();
    await checkRenderedCopy(page,'touch '+i);
  }
  await page.reload();
  await counter(page,'hits',0);
  assert.deepEqual(errors,[]);
  console.log('Night watch passed in EN and RU at 320 and 1100, plus emulated touch at 390.');
}finally{await browser.close()}
