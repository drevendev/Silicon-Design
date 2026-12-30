import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { checkRenderedCopy } from '../tools/rendered-copy.mjs';

const { chromium, expect } = createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const out = path.resolve(process.argv[2] || '../encounter-evidence');
await mkdir(out,{recursive:true});
const browser = await chromium.launch();
const errors = [], checks = [];
const local = new URL('../examples/encounter/index.html',import.meta.url);

async function examine(width,lang) {
  const page = await browser.newPage({viewport:{width,height:820},hasTouch:true});
  page.setDefaultTimeout(4000);
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',req=>{ if (!req.url().startsWith('file:')) errors.push(req.url()); });
  const start = Date.UTC(2026,11,30);
  await page.clock.install({time:start});
  await page.clock.pauseAt(start+2500);
  await page.goto(local.href+'?lang='+lang);
  const el = id => page.locator('#'+id);
  const label = lang+'-'+width;
  const shot = name => page.screenshot({path:path.join(out,label+'-'+name+'.png'),fullPage:true,animations:'disabled'});
  async function check(name) {
    await checkRenderedCopy(page,label+' '+name);
    const bad = await page.evaluate(()=>{
      const broken = [];
      for (const e of document.querySelectorAll('html,button,.stat,.placard,.held,.gear,dialog,h2,fieldset,#call,#caption')) {
        if (!e.checkVisibility()) continue;
        if (e.scrollWidth > e.clientWidth+1 || (e.matches('button') && e.getBoundingClientRect().height < 43.9)) {
          broken.push([e.id || e.className,e.scrollWidth,e.clientWidth,e.getBoundingClientRect().height]);
        }
      }
      return broken;
    });
    assert.deepEqual(bad,[],label+' '+name+' '+JSON.stringify(bad));
  }
  async function press(id,key) {
    if (key === 'touch') await el(id).tap();
    else if (key) await el(id).press(key);
    else await el(id).click();
    await check(id);
  }
  const state = async () => page.evaluate(()=>({
    frame:Number(document.getElementById('court').dataset.frame),
    caption:document.getElementById('caption').textContent,
    next:document.getElementById('next').textContent,
    hp:[...document.querySelectorAll('.hp')].map(e=>e.textContent),
    equipment:[...document.querySelectorAll('.held')].map(e=>e.textContent),
    targets:[...document.querySelectorAll('.target')].map(e=>e.id),
    actor:document.querySelector('.source')?.id,
    changes:[...document.querySelectorAll('.delta:not([hidden])')].map(e=>e.textContent)
  }));
  const boxes = () => page.evaluate(()=>[...document.querySelectorAll('.unit, #play')].map(e=>{
    const b = e.getBoundingClientRect();
    return [e.id,b.x,b.y+scrollY,b.width,b.height];
  }));
  await check('draft');
  assert.equal(await page.locator('.offer .stat').count(),16);
  if (width === 1100) assert.ok(await el('offers').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight));
  await shot('draft');
  await press('hire-ash','Enter');
  await expect(el('play')).toBeFocused();
  await shot('formation');
  const field = await boxes();
  const baseline = [await state()];
  for (let frame=1; frame<=12; frame++) {
    await press('advance','Space');
    const data = await state();
    baseline.push(data);
    assert.equal(data.frame,frame);
    assert.deepEqual(await boxes(),field,label+' field shift at '+frame);
    assert.equal(await page.locator('#unit-soot .sockets i:nth-child(3).vacant').count(),1);
    assert.equal(await page.locator('.sockets i').count(),15);
    assert.equal(await page.locator('#paths path').count(),data.targets.length);
    assert.deepEqual(data.hp,[frame<8?'8/8':'4/8','5/5',frame<8?'4/4':frame<11?'0/4':'2/4']);
    assert.equal(await page.locator('#unit-ash use').getAttribute('href'),frame<5?'#owl-ash':'#owl-broken');
    if (frame%3 === 0) assert.deepEqual(data.targets,[]);
    if (frame === 1) {
      await press('unit-soot','Enter');
      await expect(el('reader')).toBeVisible();
      assert.equal(await page.locator('#body li').count(),0);
      await page.keyboard.press('Escape');
      await expect(el('unit-soot')).toBeFocused();
      await check('before miss');
    }
    if ([1,5,8,11,12].includes(frame)) await shot('field-'+frame);
    if (frame === 11) {
      await press('illustrated');
      await expect(el('panel')).toBeVisible();
      assert.deepEqual(await boxes(),field);
      assert.deepEqual(await state(),data);
      await shot('illustrated');
      await press('unit-soot','touch');
      assert.equal(await page.locator('#body li').count(),3);
      await press('back');
      await expect(el('unit-soot')).toBeFocused();
      await expect(el('unit-soot')).toBeInViewport({ratio:1});
      await press('quiet');
    }
  }
  await expect(el('advance')).toBeDisabled();
  await press('advance','Enter');
  assert.deepEqual(await state(),baseline[12]);
  await press('previous');
  await press('failure');
  await expect(el('warning')).toBeVisible();
  await expect(el('panel')).toBeVisible();
  await shot('failure');
  await press('advance');
  assert.deepEqual(await state(),baseline[12]);
  assert.notDeepEqual(await boxes(),field);
  await press('quiet');
  assert.deepEqual(await boxes(),field);
  await press('questions');
  await expect(el('reader')).toBeVisible();
  await press('back');
  await expect(el('questions')).toBeFocused();

  // Replay the exact trace in both presentations with the same virtual clock.
  for (const [view,style,period,noArt] of [
    ['roster','quiet',1800,false],
    ['field','quiet',1800,false],
    ['field','illustrated',1800,false],
    ['field','illustrated',900,false],
    ['field','illustrated',900,true]
  ]) {
    await press('restart');
    await press(view);
    await press(style);
    if (noArt) await press('unpainted');
    if (period===900 && !noArt) {
      await press('speed');
      await page.emulateMedia({reducedMotion:'reduce'});
      await expect(el('reduced')).toHaveAttribute('aria-pressed','true');
    }
    const startBoxes = await boxes();
    await press('play');
    for (let i=1;i<=12;i++) {
      await page.clock.fastForward(period);
      await check('auto '+view+' '+i);
      assert.deepEqual(await state(),baseline[i]);
      assert.deepEqual(await boxes(),startBoxes,label+' '+view+' shift at '+i);
      if (period===900) assert.equal(await el('court').evaluate(e=>e.getAnimations({subtree:true}).length),0);
      if (i===5) {
        await press('unit-ash','Enter');
        await page.clock.fastForward(2*period);
        await page.keyboard.press('Escape');
        await expect(el('unit-ash')).toBeFocused();
        await check('inspection holds playback');
        assert.deepEqual(await state(),baseline[i]);
        await press('play');
      }
      if (i===8 && period===1800 && style==='quiet') await shot(view+'-impact');
      if (i===11) {
        assert.equal(await el('panel').isVisible(),style==='illustrated' && !noArt);
        await press('play');
        await page.clock.fastForward(2*period);
        assert.deepEqual(await state(),baseline[i]);
        await press('play');
      }
    }
  }
  await press('previous');
  await expect(el('panel')).toBeHidden();
  await expect(page.locator('#unit-soot .art')).toBeHidden();
  assert.deepEqual(await state(),baseline[11]);
  assert.deepEqual(await boxes(),field);
  await shot('no-art');
  await press('advance');
  assert.deepEqual(await state(),baseline[12]);
  await press('unpainted');
  for (const id of ['soot','moss','flint']) {
    await press('redraft');
    await press('hire-'+id,'touch');
    await expect(page.locator('#unit-'+id+' .stamp')).toBeVisible();
  }
  await press('play');
  for (let frame=1;frame<=12;frame++) await page.clock.fastForward(900);
  await check('Flint settlement');
  assert.deepEqual((await state()).hp,['0/7','5/5','2/4']);
  checks.push({width,lang,baseline});
  await page.close();
}

try {
  for (const width of [1100,320]) for (const lang of ['en','ru']) await examine(width,lang);
  assert.deepEqual(errors,[]);
  await writeFile(path.join(out,'encounter.json'),JSON.stringify({
    chromium:browser.version(),checks,limits:'Synthetic clock and touch emulation. No player or device trials.'
  },null,2)+'\n');
  console.log('Encounter checked in '+checks.length+' viewport and language pairs.');
} finally {
  await browser.close();
}
