// Scope this strict graphic check to links whose contract is text only.
// A map, a sorting control or a functional disclosure is outside that contract.
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {checkRenderedCopy} from '../tools/rendered-copy.mjs';

const {chromium,expect}=createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const browser=await chromium.launch();
const out=path.resolve(process.argv[2] || '.test-links');
await mkdir(out,{recursive:true});
const errors=[];

async function decoration(link) {
  return link.evaluate(a=>{
    const issues=[];
    const arrow=/[↗⬈⤴➚➶]/u;
    if (arrow.test(a.textContent) || arrow.test(a.ariaLabel || '')) issues.push('text');
    const allowed=a.matches('.frame-image') ? 'img[src="assets/field-notes-alley.jpg"]' : null;
    if ([...a.querySelectorAll('svg,img,canvas,picture,object')].some(item=>!allowed || !item.matches(allowed))) issues.push('graphic');
    for(const node of [a,...a.querySelectorAll('*')]){
      for (const part of [null,'::before','::after']){
        const css=getComputedStyle(node,part);
        if (part && css.content==='none') continue;
        if (part && !['normal','""'].includes(css.content)) issues.push(part);
        if (/url\(/.test(css.backgroundImage) || css.maskImage!=='none') issues.push('image');
        if (/icon|awesome|symbol/i.test(css.fontFamily)) issues.push('icon font');
      }
    }
    return issues;
  });
}

async function verify(page,link,label) {
  await expect(link).toHaveAccessibleName(label);
  assert.deepEqual(await decoration(link),[]);
  await link.hover();
  assert.deepEqual(await decoration(link),[]);
  await page.mouse.move(0,0);
  await link.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(link).toBeFocused();
  assert.ok(await link.evaluate(a=>parseFloat(getComputedStyle(a).outlineWidth)>0));
  assert.deepEqual(await decoration(link),[]);
  await checkRenderedCopy(page,label);
}

try {
  for(const width of [320,1100]){
    const page=await browser.newPage({viewport:{width,height:820}});
    page.setDefaultTimeout(4500);
    page.on('pageerror',e=>errors.push(e.message));
    await page.setContent('<style>a:focus-visible {outline:2px solid} .bad:hover::after{content:"\\2197"} .masked{mask-image:url(mark.svg)}</style><button>Previous</button> <a href="#research">Research ↗</a><h2 id="research">Study</h2>');
    const sample=page.locator('a');
    assert.deepEqual(await decoration(sample),['text']);
    await sample.evaluate(a=>{a.textContent='Research';a.className='bad'});
    await sample.hover();
    assert.deepEqual(await decoration(sample),['::after']);
    await sample.evaluate(a=>{a.className='masked';a.insertAdjacentHTML('beforeend','<svg><path d="M1 9L9 1H3M9 1V7"/></svg>')});
    assert.deepEqual(await decoration(sample),['graphic','image']);
    await sample.evaluate(a=>{a.className='';a.querySelector('svg').remove()});
    await verify(page,sample,'Research');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#research$/);

    await page.goto(new URL('../examples/specimen.html?example=dispatch',import.meta.url).href);
    for(const name of ['dispatch','mosslight','field-notes']){
      if(name!=='dispatch') await page.locator('[data-example="'+name+'"]').click();
      if(name==='field-notes') await page.waitForURL(/field-notes-directions\.html/);
      const link=page.locator('#brief-link');
      await expect(link).toHaveAttribute('href','https://github.com/drevendev/Silicon-Design/blob/master/examples/'+name+'.DESIGN.md');
      await verify(page,link,'Design decisions');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await link.locator('xpath=ancestor::footer').screenshot({path:path.join(out,name+'-'+width+'.png')});
    }
    for (const dir of ['contact','reading','atlas']) {
      await page.locator('[data-direction="'+dir+'"]').click();
      for (const control of await page.locator('.wordmark,.frame-image,.book-link').all()){
        await control.hover();
        assert.deepEqual(await decoration(control),[]);
        await control.focus();
        assert.deepEqual(await decoration(control),[]);
      }
      await page.locator('.book-link').click();
      assert.deepEqual(await decoration(page.locator('.empty-book')),[]);
      await page.locator('.empty-book').click();
      await checkRenderedCopy(page,dir);
    }
    await page.goto(new URL('../examples/craft/links-original.html',import.meta.url).href);
    assert.ok((await decoration(page.locator('a.brand'))).includes('text'));
    await page.goto(new URL('../examples/craft/links.html',import.meta.url).href);
    for (const a of await page.locator('a').all()) {
      await a.hover();
      assert.deepEqual(await decoration(a),[]);
      await a.focus();
      assert.deepEqual(await decoration(a),[]);
    }
    await page.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Verified link controls and all three briefs at 320 and 1100 px.');
} finally { await browser.close(); }
