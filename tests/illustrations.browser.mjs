// Verify identity across state changes and offline packaging, separately from visual judgement.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium,expect}=createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const browser=await chromium.launch();
const errors=[];
async function open(path,width) {
  const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('requestfailed',request=>errors.push(request.url().slice(0,100)));
  await page.goto(new URL('../examples/'+path,import.meta.url).href);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),path+' '+width);
  return page;
}
try {
  for (const width of [320,390,1280]) {
    const page=await open('specimen.html?example=dispatch',width);
    for(const [id,asset] of [[18,'turntable'],[19,'radio'],[17,'lamp']]){
      await page.locator('[data-job="'+id+'"]').click();
      const img=page.locator('#repair-object');
      await img.evaluate(el=>el.decode());
      assert.equal(await img.getAttribute('src'),'assets/atelier/'+asset+'.webp');
    }
    const submit=page.locator('#release-form button');
    await page.locator('[value="original"]').check();
    await submit.click();
    await expect(page.locator('#dispatch-error')).toBeVisible();
    await page.locator('[value="corrected"]').check();
    await submit.click();
    await expect(page.locator('#receipt-copy')).toContainText('18a High Street');
    await page.locator('#undo-job').click();
    await expect(page.locator('[value="corrected"]')).toBeChecked();
    await page.locator('[data-example=mosslight]').click();
    await page.locator('#game-scene img').evaluateAll(imgs=>Promise.all(imgs.map(el=>el.decode())));
    await expect(page.locator('#craft-button')).toBeInViewport({ratio:1});
    await page.locator('#craft-button').click();
    await expect(page.locator('#timber')).toHaveText('2');
    await expect(page.locator('#resin')).toHaveText('1');
    await page.locator('#hang-button').click();
    await expect(page.locator('.world-complete')).toHaveCSS('opacity','1');
    await page.locator('.making-journal summary').click();
    await expect(page.locator('#journal-progress')).toContainText('iron hook');
    await page.locator('#reset-game').click();
    await expect(page.locator('.world-complete')).toHaveCSS('opacity','0');
    await page.close();
  }
  for(const name of ['exchange','exchange-plain','exchange-engraved','exchange-luminous']){
    const page=await open('decisions/'+name+'.html?lang=ru',800);
    const images=await page.locator('.offer .lantern').evaluateAll(elements=>Promise.all(elements.map(async el=>{
      const img=new Image();
      img.src=getComputedStyle(el).backgroundImage.slice(5,-2);
      await img.decode();
      return img.src;
    })));
    assert.equal(new Set(images).size,5);
    if(name!=='exchange') assert.ok(images.every(src=>src.startsWith('data:image/webp;base64,')));
    const shape=selector=>page.locator(selector).evaluate(el=>getComputedStyle(el).backgroundImage.slice(5,-2));
    await page.locator('#inspect-copy-1').click();
    assert.equal(await shape('#reader-art .lantern')===images[1],true);
    for (const id of ['choose','preview','confirm','hang']) await page.locator('#'+id).click();
    assert.equal(await shape('#lights .lantern')===images[1],true);
    await expect(page.locator('#path-text')).toContainText('Стеклянный мотылёк');
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Verified repair objects, address, undo, painted bridge, journal and lantern identity in four builds.');
} finally { await browser.close(); }
