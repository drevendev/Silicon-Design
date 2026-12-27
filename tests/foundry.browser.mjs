import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { checkRenderedCopy } from '../tools/rendered-copy.mjs';

const { chromium, expect } = createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const out = path.resolve(process.argv[2] || '../foundry-evidence');
await mkdir(out, {recursive:true});
const browser = await chromium.launch();
const errors = [], results = [];
const shot = (page, file) => page.screenshot({path:path.join(out,file+'.png'),fullPage:true});
const url = (file,lang) => new URL('../examples/foundry/'+file+'.html?lang='+lang,import.meta.url).href;
async function open(file,lang,width,large=false) {
  const page = await browser.newPage({viewport:{width,height:820},hasTouch:true});
  page.setDefaultTimeout(3500);
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url(file,lang));
  if (large) await page.addStyleTag({content:'html {font-size:125%}'});
  return page;
}

async function fit(page,state) {
  await checkRenderedCopy(page,state);
  const clipped = await page.evaluate(() => {
    const bad = [];
    for (const e of document.querySelectorAll('html,dialog,section,button,h1,h2,h3,.unit,.product,.cell,article,output')) {
      if (!e.checkVisibility()) continue;
      if (e.scrollWidth > e.clientWidth+1) bad.push([e.id||e.tagName,e.scrollWidth,e.clientWidth]);
      if (e.matches('button') && e.getBoundingClientRect().height<43.9) bad.push(e.id);
    }
    return bad;
  });
  assert.deepEqual(clipped,[],state+' '+JSON.stringify(clipped));
}

async function workshop(lang,width) {
  const page = await open('index',lang,width);
  const el = id => page.locator('#'+id);
  const state = async name => {
    await fit(page,name);
    await expect(el('state')).toContainText((lang==='en' ?
      {idle:'Ready',queued:'Queued',running:'Running',paused:'Paused',completed:'Collected',blocked:'Blocked'} :
      {idle:'Готово',queued:'В очереди',running:'В работе',paused:'На паузе',completed:'Получено',blocked:'Нет сырья'})[name]);
  };
  await state('idle');
  await shot(page,'workshop-'+lang+width);
  await el('rail').click();
  await fit(page,'rail');
  if (width>420) assert.equal((await el('frame').boundingBox()).width,420);
  await el('modal').tap();
  await el('history').locator('summary').click();
  await fit(page,'open details in dialog');
  await el('history').locator('summary').press('Enter');
  await fit(page,'closed details');
  await page.keyboard.press('Escape');
  await expect(el('modal')).toBeFocused();
  await el('wide').click();
  await el('qty').fill('2');
  await state('blocked');
  await el('qty').focus();
  await page.setViewportSize({width:820,height:390});
  await expect(el('qty')).toHaveValue('2');
  await expect(el('qty')).toBeFocused();
  await fit(page,'rotation');
  await page.setViewportSize({width,height:820});
  await el('qty').fill('1');
  const offsets = () => page.evaluate(() => ['advance','pause','change'].map(id=>{
    const e=document.getElementById(id);
    return [e.offsetLeft,e.offsetTop];
  }));
  const before = await offsets();
  await el('advance').press('Enter');
  await state('queued');
  await expect(el('balance')).toContainText(/3, \D+ 0/);
  assert.deepEqual(await offsets(),before);
  await el('advance').press('Enter');
  await state('running');
  await expect(el('stock')).toContainText('0');
  await expect(el('nextCost')).toContainText('3 (0)');
  assert.deepEqual(await offsets(),before);
  await el('pause').click();
  await state('paused');
  assert.deepEqual(await offsets(),before);
  await el('change').tap();
  await expect(el('state')).toContainText(/Lens|Линза/);
  await expect(el('next')).toContainText(/Prism|Призма/);
  await expect(el('nextCost')).toContainText('4 (0)');
  await el('clock').press('Enter');
  await expect(el('timeDetail')).toContainText(/8.*12/);
  await page.keyboard.press('Escape');
  await expect(el('clock')).toBeFocused();
  await el('advance').tap();
  await el('advance').tap();
  await state('completed');
  await expect(el('state')).toContainText(/Lens|Линза/);
  await el('change').click();
  const next = el('nextCost').locator('button');
  const recipe = el('recipeCost').locator('button');
  for (const [i,value] of ['0','2','3','2','?','12345678','3'].entries()) {
    const caller = i%2 ? recipe : next;
    if (i%2) await caller.tap();
    else await caller.press('Enter');
    await page.locator('[data-stock="'+i+'"]').click();
    if (i%2) await el('book').locator('form button').tap();
    else await page.keyboard.press('Escape');
    await expect(caller).toBeFocused();
    await expect(next).toContainText('3 ('+value+')');
    await expect(next).toHaveAccessibleName(await recipe.getAttribute('aria-label'));
    assert.equal(await next.innerText(),await recipe.innerText());
    await fit(page,'stock '+i);
  }
  await expect(next).toContainText(/Make room|Освободить/);
  await expect(el('help')).toHaveAccessibleName(/Help|Помощь/);
  await el('help').hover();
  await expect(el('hint')).toBeHidden();
  await el('help').tap();
  await expect(el('helpPanel')).toBeVisible();
  await page.keyboard.press('Escape');
  await el('clock').focus();
  await page.keyboard.press('Tab');
  await expect(el('effect')).toBeFocused();
  await expect(el('hint')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(el('hint')).toBeHidden();
  await el('effect').hover();
  await expect(el('hint')).toBeVisible();
  await expect(el('effect')).toHaveAccessibleName(/Polishing|Шлифовка/);
  assert.equal(await el('effect').getAttribute('title'),null);
  await page.keyboard.press('Escape');
  await expect(el('hint')).toBeHidden();
  await el('effect').tap();
  await expect(el('effectPanel')).toBeVisible();
  await page.keyboard.press('Escape');
  await el('powerB').tap();
  await expect(el('powerB')).toHaveAttribute('aria-pressed','false');
  await el('draftA').fill('7');
  await el('pickB').press('Enter');
  await el('parts').tap();
  await page.keyboard.press('Escape');
  await expect(el('parts')).toBeFocused();
  await el('remove').press('Enter');
  await page.keyboard.press('Escape');
  await expect(el('remove')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(el('confirm')).toBeVisible();
  await el('confirm').locator('form button').tap();
  await expect(el('pickB')).toContainText(/Lens|Линза/);
  await el('manual').tap();
  await expect(el('reading')).toContainText('B');
  await el('manualPanel').locator('form button').tap();
  await expect(el('manual')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(el('pickB')).toBeFocused();
  await el('pickA').click();
  await expect(el('identity')).toContainText('A');
  await page.keyboard.press('Escape');
  await el('clearB').dblclick();
  await expect(el('pickB')).toContainText(/Lens|Линза/);
  await page.keyboard.press('Escape');
  await el('pickB').tap();
  await el('remove').tap();
  await el('yes').tap();
  await expect(el('pickB')).toBeFocused();
  await expect(el('pickB')).toContainText(/Empty|Пусто/);
  await el('pickB').tap();
  await el('parts').tap();
  await page.locator('[data-part="1"]').tap();
  await expect(el('identity')).toContainText(/Prism|Призма/);
  await el('manual').tap();
  await el('expire').tap();
  await expect(el('lines')).toBeFocused();
  await expect(el('draftA')).toHaveValue('7');
  const ids = () => el('catalog').locator('li').evaluateAll(rows=>rows.map(r=>r.dataset.id));
  assert.deepEqual(await ids(),['glass','lens','lens-blue','prism']);
  await el('auto').tap();
  assert.deepEqual(await ids(),['glass','lens','prism']);
  await el('rare').tap();
  await expect(el('empty')).toBeVisible();
  await el('all').tap();
  assert.deepEqual(await ids(),['lens-blue']);
  await page.addStyleTag({content:'html {font-size:125%}'});
  await fit(page,'enlarged');
  // Simulate a later edit whose label is assembled only on interaction.
  await page.evaluate(() => {
    document.getElementById('change').addEventListener('click', () => {
      const bad = String.fromCharCode(0xb0 + 7);
      document.getElementById('state').setAttribute('aria-label',['A',bad,'B'].join(' '));
    },{once:true});
  });
  await checkRenderedCopy(page,'revision idle');
  await el('change').click();
  await assert.rejects(checkRenderedCopy(page,'revision click'),new RegExp('revision click.*'+lang+' #state aria-label'));
  await el('state').evaluate(e=>e.removeAttribute('aria-label'));
  await fit(page,'revision corrected');
  await page.evaluate(() => {
    const css = document.createElement('style');
    css.id = 'badStyle';
    css.textContent = '#change::after {content:"' + String.fromCharCode(183) + '"}';
    document.head.append(css);
  });
  await assert.rejects(checkRenderedCopy(page,'pseudo'),/#change ::after/);
  await el('badStyle').evaluate(e=>e.remove());
  await fit(page,'corrected style');
  results.push({lang,width,workshop:'passed'});
  await page.close();
}

async function range(lang,width) {
  const page = await open('range',lang,width,true);
  const el = id => page.locator('#'+id);
  const centre = async id => {
    const b = await el(id).boundingBox();
    return [b.x+b.width/2,b.y+b.height/2];
  };
  const pathLog = [];
  async function record(step,id) {
    const button = el(id);
    await button.scrollIntoViewIfNeeded();
    const [x,y] = await centre(id);
    const [hit,focus] = await page.evaluate(([x,y])=>[
      document.elementFromPoint(x,y)?.closest('button')?.id,document.activeElement.id || document.activeElement.tagName
    ],[x,y]);
    assert.equal(hit,id);
    pathLog.push({step,expected:id,hit,focus});
  }
  await fit(page,'board');
  await el('archer').focus();
  await record('board','archer');
  await el('archer').press('Enter');
  await record('fighter','events');
  await el('events').press('Enter');
  await expect(el('finish')).toBeFocused();
  await record('log','finish');
  await page.keyboard.press('Escape');
  await expect(el('archer')).toBeFocused();
  await el('skip').press('Enter');
  await expect(el('claim')).toBeFocused();
  await record('manual close','claim');
  await page.keyboard.press('Enter');
  await expect(el('treeTitle')).toBeFocused();

  await page.reload();
  await page.addStyleTag({content:'html {font-size:125%}'});
  await el('archer').tap();
  await el('events').tap();
  await el('finish').tap();
  await expect(el('inspect')).toBeHidden();
  await expect(el('claim')).toBeFocused();
  await record('skip in log','claim');
  await fit(page,'result');
  const box = await el('claim').boundingBox();
  // Negative controls exist only for this check, never on a visitor's path.
  await page.evaluate(() => {
    const bad = document.createElement('div');
    bad.id = 'obsolete';
    bad.style.cssText = 'position:fixed;inset:0;opacity:0;z-index:99';
    document.body.append(bad);
  });
  await page.mouse.click(box.x+4,box.y+box.height/2);
  await expect(el('tree')).toBeHidden();
  await el('obsolete').evaluate(e=>e.remove());
  await page.touchscreen.tap(box.x+4,box.y+box.height/2);
  await expect(el('treeTitle')).toBeFocused();
  await fit(page,'map');
  await el('tree').scrollIntoViewIfNeeded();
  const canvas = await el('canvas').boundingBox();
  const drag = await centre('node1');
  await page.mouse.move(...drag);
  await page.mouse.down();
  await page.mouse.move(drag[0]-22,drag[1]+13,{steps:5});
  await page.mouse.up();
  await expect(el('node0')).toHaveAttribute('aria-pressed','true');
  await expect(el('node3')).toBeHidden();
  const middle = [canvas.x+canvas.width/2,canvas.y+canvas.height/2];
  const distance = async () => (await centre('node1'))[0]-(await centre('node0'))[0];
  const initial = await distance();
  const cdp = await page.context().newCDPSession(page);
  for (const [type,d] of [['touchStart',40],['touchMove',53],['touchEnd',0]]) {
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:d ? [
      {x:middle[0]-d,y:middle[1],id:1},{x:middle[0]+d,y:middle[1],id:2}] : []});
  }
  await expect.poll(distance).toBeGreaterThan(initial);
  await el('fit').click();
  await el('node1').press('Enter');
  await el('in').click();
  await expect(el('node1')).toBeInViewport({ratio:1});
  const positions = () => Promise.all(['node0','node1','node2'].map(centre));
  const before = await positions();
  await el('buy').tap();
  await expect(el('node3')).not.toHaveAttribute('hidden');
  assert.deepEqual(await positions(),before);
  await el('history').press('Enter');
  await expect(el('report')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(el('history')).toBeFocused();
  assert.deepEqual(await positions(),before);
  await el('fit').tap();
  await expect(el('node3')).toBeInViewport({ratio:1});
  await shot(page,'map-'+lang+width);
  await page.setViewportSize({width:820,height:390});
  await el('node1').press('ArrowRight');
  await el('node1').press('Enter');
  await fit(page,'short map');
  await el('node1').scrollIntoViewIfNeeded();
  await expect(el('node1')).toBeInViewport({ratio:1});

  await page.setViewportSize({width,height:820});
  for (const side of [false,true]) {
    await page.reload();
    await page.emulateMedia({reducedMotion:side?'reduce':'no-preference'});
    if (side) await el('side').tap();
    const overlap = () => page.evaluate(() => {
      const a = document.getElementById('language').getBoundingClientRect();
      const b = document.getElementById('skip').getBoundingClientRect();
      return a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top;
    });
    const collision = await page.addStyleTag({content:'#skip,#language{position:fixed;left:2px;top:2px}'});
    assert.ok(await overlap());
    await collision.evaluate(e=>e.remove());
    assert.ok(!await overlap());
    if (!side) await page.clock.install();
    const target = await el('target').boundingBox();
    await el('target').tap();
    await expect(el('hit')).toBeVisible();
    if (!side) {
      assert.deepEqual(await el('target').boundingBox(),target);
      await page.clock.fastForward(400);
    }
    await expect(el('result')).toBeVisible();
    assert.deepEqual(await el('target').boundingBox(),target);
    await expect(el('tree')).toBeHidden();
    await shot(page,'range-'+lang+width+'-'+Number(side));
    if (side) {
      const b = await el('claim').boundingBox();
      await page.mouse.click(b.x+b.width-5,b.y+b.height/2);
    } else await el('claim').locator('span').click();
    await expect(el('tree')).toBeVisible();
  }
  results.push({lang,width,pathLog});
  await page.close();
}

try {
  for (const width of [1400,320]) for (const lang of ['ru','en']) {
    await range(lang,width);
    await workshop(lang,width);
  }
  assert.deepEqual(errors,[]);
  await writeFile(path.join(out,'foundry.json'), JSON.stringify({chromium:browser.version(),results},null,2)+'\n');
  console.log('Foundry passed',results.length);
} finally {
  await browser.close();
}
