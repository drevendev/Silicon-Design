import { checkRenderedCopy } from '../tools/rendered-copy.mjs';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const { chromium, expect } = createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const out = path.resolve(process.argv[2] || '../ports-evidence');
await mkdir(out, { recursive:true });
const browser = await chromium.launch();
const errors = [], checks = [];
const file = (name, lang) => new URL('../examples/decisions/' + name + '.html?lang=' + lang, import.meta.url).href;
const shot = (page, name) => page.screenshot({path:path.join(out, name + '.png'), fullPage:true});

async function open(name, width, lang) {
  const page = await browser.newPage({viewport:{width, height:844}, hasTouch:true});
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(4500);
  if (name === 'quay') await page.clock.install();
  await page.goto(file(name,lang));
  return page;
}

async function visibleFocus(page, selector) {
  const el = page.locator(selector);
  await expect(el).toBeFocused();
  await expect(el).toBeInViewport({ratio:1});
  assert.ok(await el.evaluate(e => e.isConnected && e.checkVisibility()));
}

// Exercise dynamic text and responsive pseudo-elements that a source scan can miss.
async function checkCopy(page) {
  await checkRenderedCopy(page, 'port interaction');
  const values = await page.evaluate(() => {
    const texts = [document.body.innerText];
    for (const el of document.body.querySelectorAll('*')) {
      if (!el.checkVisibility() || el.closest('math')) continue;
      texts.push(el.title, el.ariaLabel, el.alt, el.placeholder);
      for (const side of ['::before','::after']) texts.push(getComputedStyle(el, side).content);
    }
    return texts.filter(Boolean).join('\n');
  });
  assert.doesNotMatch(values, /[•‧∙⋅●◦・⦁]/);
}

async function checkFit(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await checkCopy(page);
  const failures = await page.evaluate(() => [...document.querySelectorAll('button, h2, p, .lot')].filter(e =>
    e.checkVisibility() && e.scrollWidth > e.clientWidth + 1).map(e => e.id || e.className));
  assert.deepEqual(failures, []);
}

async function trade(width, lang) {
  const page = await open('quay', width, lang);
  const el = selector => page.locator('#' + selector);
  const buy = el('buy1-A17');
  const next = el('buy1-B42');
  const rect = async () => [await next.boundingBox(), await buy.boundingBox(), await page.evaluate(() => scrollY)];
  await checkFit(page);
  await shot(page, 'quay-' + lang + width);
  await buy.focus();
  const before = await rect();
  const checkCards = async () => {
    const cards = await page.locator('.lot').evaluateAll(lots => lots.map(lot => {
      const bounds = selector => lot.querySelector(selector).getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(lot.querySelector('.name'));
      const lines = [...range.getClientRects()];
      return {lines:lines.length, nameBottom:Math.max(...lines.map(r => r.bottom)),
        effectTop:bounds('.store p').top, effectBottom:bounds('.store p').bottom,
        actionTop:bounds('.actions').top, actionBottom:bounds('.actions').bottom,
        reasonTop:bounds('.reason').top};
    }));
    for (const card of cards) {
      assert.ok(card.nameBottom <= card.effectTop && card.effectBottom <= card.actionTop);
      assert.ok(card.actionBottom <= card.reasonTop);
      if (width === 320 && lang === 'ru') assert.ok(card.lines >= 2);
    }
    return cards.map(c => c.lines);
  };
  const lines = await checkCards();
  const face = await next.locator('span').boundingBox();
  assert.ok(face.height < before[0].height && before[0].height >= 44);
  for (let i=1; i<=3; i++) {
    await page.keyboard.press(i === 2 ? 'Space' : 'Enter');
    assert.deepEqual(await rect(), before);
    await visibleFocus(page, '#buy1-A17');
    await expect(el('ledger').locator('li')).toHaveCount(i);
    await expect(el('ledger').locator('li').first()).toContainText('A17, +1, −4');
    await expect(el('funds')).toContainText(String(40 - i*4));
    await expect(el('stock-A17')).toContainText(String(3-i));
    await expect(el('stock-B42')).toContainText('3');
    if (i===2) {
      await expect(el('buy2-A17')).toHaveAttribute('aria-disabled','true');
      await checkFit(page);
      assert.deepEqual(await checkCards(),lines);
      await shot(page,'blocked-' + lang + width);
    }
  }
  await page.keyboard.press('Enter');
  await expect(el('funds')).toContainText('28');
  await expect(el('stock-A17')).toContainText('0');
  await expect(el('ledger').locator('li')).toHaveCount(3);
  await next.click({position:{x:6,y:2}});
  await expect(el('ledger').locator('li').first()).toContainText('B42, +1, −6');
  await el('buy2-B42').tap();
  await expect(el('funds')).toContainText('10');
  await expect(el('ledger').locator('li').first()).toContainText('B42, +2, −12');
  await expect(el('stock-B42')).toContainText('0');
  await el('reset').click();
  await el('buy2-A17').click();
  await expect(el('stock-A17')).toContainText('1');
  for (const mode of [0,1,2,3]) {
    for (const outside of [false,true]) {
      await el('reset').click();
      await el('schedule').selectOption(String(mode));
      await el('start').click();
      const b = await next.boundingBox();
      await el('open-B42').press('Enter');
      await expect(el('detail')).toContainText('B42');
      await page.keyboard.press('Escape');
      await visibleFocus(page,'#open-B42');
      await page.keyboard.press('Tab');
      await visibleFocus(page,'#buy1-B42');
      if (outside) await el('outside').focus();
      else if (mode===0) await buy.focus();
      const neighbourY = await next.evaluate(e => e.getBoundingClientRect().top + scrollY);
      await page.clock.runFor(6000);
      if (mode < 2) {
        if (mode === 0) {
          assert.equal(await next.evaluate(e => e.getBoundingClientRect().top + scrollY), neighbourY);
          assert.equal((await next.boundingBox()).height,b.height);
        }
        await visibleFocus(page, outside ? '#outside' : mode===0 ? '#gone-A17' : '#gone-B42');
        if (!outside) {
          await page.keyboard.press('Tab');
          await visibleFocus(page,mode===0 ? '#open-B42' : '#outside');
          await el(mode===0 ? 'gone-A17' : 'gone-B42').focus();
        }
        await page.clock.runFor(6000);
      }
      await expect(page.locator('.lot')).toHaveCount(0);
      await visibleFocus(page, outside ? '#outside' : '#dock');
      await page.keyboard.press('Tab');
      await visibleFocus(page, outside ? 'main a' : '#outside');
    }
  }
  // A reader may outlive both vendors. Its return target must survive that change.
  await el('reset').click();
  await el('schedule').selectOption('2');
  await el('start').click();
  await el('open-B42').click();
  await page.clock.runFor(6000);
  await el('close').click();
  await visibleFocus(page,'#dock');
  await checkCopy(page);
  await page.close();
  checks.push({width, lang, lot:'A17', buyHeight:before[1].height, neighbourHeight:before[0].height, faceHeight:face.height,
    nameLines:lines, purchases:3, expiryOrders:4, focusOrigins:['inside','outside']});
}

async function cross(width, lang) {
  const page = await open('harbour', width, lang);
  const el = id => page.locator('#' + id);
  const snapshot = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('nightjar-crossing-v1')));
  const capture = async name => {
    await checkFit(page);
    const offset = await page.evaluate(() => { const y = scrollY; window.scrollTo(0,0); return y; });
    await shot(page,name + '-' + lang + width);
    await page.evaluate(y => window.scrollTo(0,y),offset);
  };
  await capture('opening');
  await el('work').press('Enter');
  await expect(el('play')).toHaveClass('reveal');
  await el('skip').click();
  const first = await snapshot();
  assert.equal(first.left,2);
  assert.equal(first.total,5);
  await expect(page.locator('#offers button').first()).toBeInViewport({ratio:1});
  await capture('turn');
  await el('restart').click();
  await el('work').click();
  await expect(el('play')).not.toHaveClass('reveal');
  assert.deepEqual(await snapshot(),first);
  await el('restart').click();
  await page.emulateMedia({reducedMotion:'reduce'});
  await el('work').tap();
  await expect(el('skip')).toBeDisabled();
  await expect(el('report-title')).toBeFocused();
  assert.deepEqual(await snapshot(),first);
  await el('work').press('Space');
  await expect(el('work')).toHaveClass('primary last');
  assert.equal((await snapshot()).left,1);
  await expect(el('cost')).toContainText(lang==='en'?'forfeits':'потеряете');
  await expect(el('risk')).toContainText('2');
  await visibleFocus(page,'#report-title');
  await expect(page.locator('#offers button').first()).toBeInViewport({ratio:1});
  await expect(el('work')).toBeInViewport({ratio:1});
  await page.screenshot({path:path.join(out,'live-' + lang + width + '.png')});
  assert.ok((await el('report-title').boundingBox()).y >= await el('objective').evaluate(e => e.getBoundingClientRect().bottom));
  const option = page.locator('#offers button').nth(1);
  await option.scrollIntoViewIfNeeded();
  await option.focus();
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press('Enter');
  await el('more').click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(option).toBeFocused();
  await expect(option).toHaveAttribute('aria-pressed','true');
  assert.equal(await page.evaluate(() => scrollY), y);
  await expect(option).toBeInViewport({ratio:1});
  await page.keyboard.press('Tab');
  await expect(page.locator('#offers button').nth(2)).toBeFocused();
  await expect(option).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#offers button').nth(2)).toHaveAttribute('aria-pressed','false');
  await page.keyboard.press('Shift+Tab');
  await expect(option).toBeFocused();
  await capture('boundary');
  const boundary = await snapshot();
  await page.reload();
  assert.deepEqual(await snapshot(),boundary);
  await expect(option).toHaveAttribute('aria-pressed','true');
  await el('repair').tap();
  await expect(el('change')).toContainText('S9');
  await expect(el('change')).toContainText('S3');
  await expect(el('change')).toContainText(lang==='en'?'Storm glass':'Штормовое стекло');
  await page.reload();
  assert.equal((await snapshot()).total,0);
  assert.equal((await snapshot()).visit,true);
  await capture('settled');
  await el('again').click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await el('work').click();
  await page.reload();
  assert.deepEqual(await snapshot(),first);
  await expect(el('play')).not.toHaveClass('reveal');
  await el('work').click();
  await el('work').press('Enter');
  await expect(el('work')).toBeDisabled();
  await page.reload();
  assert.equal((await snapshot()).left,0);
  await el('sail').press('Enter');
  assert.equal((await snapshot()).visit,false);
  assert.equal((await snapshot()).total,4);
  for (const mode of [1,2,3]) {
    await el('scenario').selectOption({index:mode});
    await el('work').click();
    await el('work').tap();
    if (mode===1) {
      await expect(el('sail')).toBeDisabled();
      await expect(el('offers')).toBeHidden();
      await expect(el('cost')).toContainText(lang==='en'?'Last chance':'Последняя возможность');
      await el('work').tap();
    }
    await el('sail').press('Enter');
    assert.equal((await snapshot()).visit,mode===3);
    if (mode===3) await expect(el('next')).toHaveText(lang==='en'?'Voyage complete.':'Плавание завершено.');
  }
  await page.close();
  checks.push({width, lang, crossing:'normal, skip, reduced, reload, nested reader, 2/1/0, shortfall, closed, final'});
}

async function dock(width) {
  const page = await open('drydock',width,'en');
  const get = name => page.getByRole('button',{name,exact:true});
  const read = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('nightjar-dock-v1')));
  const marked = () => page.locator('.match').evaluateAll(nodes => nodes.map(n => n.id));
  await get('Resolve turn').click();
  await page.waitForFunction(() => document.getAnimations().length > 0);
  const paid = await read();
  assert.equal(paid.balance,12);
  assert.deepEqual(paid.inventory.map(p => p.id),['R9','L7','R8']);
  await page.reload();
  await get('Resolve turn').focus();
  await page.keyboard.press('Enter');
  await expect(get('Resolve turn')).toBeDisabled();
  assert.deepEqual(await read(),paid);
  assert.equal(await page.evaluate(() => document.getAnimations().length),0);
  await get('Take Twine').hover();
  assert.deepEqual(await marked(),['A1','A2','A3','pack-R8']);
  await expect(page.locator('#hint')).toContainText('Mooring rope');
  await page.mouse.move(0,0);
  await get('Take Twine').focus();
  await page.keyboard.press('Tab');
  await expect(get('Inspect Oil')).toBeFocused();
  assert.deepEqual(await marked(),['B2','C2','pack-L7']);
  await get('Inspect Paint').focus();
  assert.deepEqual(await marked(),[]);
  await expect(page.locator('#hint')).toContainText('no known partner');
  await get('Inspect Twine').tap();
  assert.deepEqual(await marked(),['A1','A2','A3','pack-R8']);
  await checkFit(page);
  await shot(page,'partner-' + width);
  await page.keyboard.press('Escape');
  assert.deepEqual(await marked(),[]);
  assert.deepEqual(await read(),paid);
  await get('Inspect Oil').tap();
  await page.reload();
  assert.deepEqual(await marked(),[]);
  assert.deepEqual(await read(),paid);
  await get('Inspect Twine').tap();
  await get('Take Twine').tap();
  assert.deepEqual(await marked(),[]);
  assert.deepEqual((await read()).log,[...paid.log,{take:'Twine'}]);
  await page.reload();
  await expect(page.locator('#hint')).toContainText('Twine');
  await page.emulateMedia({reducedMotion:'reduce'});
  await get('Restart').click();
  await get('Resolve turn').press('Enter');
  assert.deepEqual(await read(),paid);
  assert.equal(await page.evaluate(() => document.getAnimations().length),0);
  await get('Inspect Oil').tap();
  await get('Skip offers').press('Enter');
  assert.deepEqual(await marked(),[]);
  assert.deepEqual((await read()).log,[...paid.log,{skip:true}]);
  await checkCopy(page);
  await page.close();
  checks.push({width, dock:'two results, mid-effect reload, reduced motion, preview, switch, close, reload, take and skip'});
}

async function recovery(name, width, lang, fault) {
  const harbour = name === 'harbour';
  const key = harbour ? 'nightjar-crossing-v1' : 'nightjar-dock-v1';
  const page = await open(name, width, lang);
  const action = page.locator(harbour ? '#work' : '#resolve');
  const count = page.locator(harbour ? '#stock' : '#balance');
  const notice = page.locator('#storage-status');
  const read = () => page.evaluate(k => sessionStorage.getItem(k), key);
  const bad = fault === 'syntax' ? '{broken' : JSON.stringify(harbour
    ? {scenario:0, left:3, total:900, choice:0, route:null, turns:[]}
    : {balance:12, log:[{results:[]}], inventory:[]});
  const corrupt = fault === 'syntax' || fault === 'state';
  if (corrupt) await page.evaluate(([k,v]) => sessionStorage.setItem(k,v), [key,bad]);
  else await page.addInitScript(mode => {
    if (mode === 'denied') Object.defineProperty(window, 'sessionStorage', {
      get() { throw new DOMException('Denied', 'SecurityError'); }
    });
    else Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
  }, fault);
  await page.reload();
  await expect(count).toContainText(harbour ? '2' : '7');
  await action.press('Enter');
  await expect(count).toContainText(harbour ? '5' : '12');
  await expect(notice).toBeVisible();
  await expect(page.locator('#persistence')).toBeHidden();
  await checkFit(page);
  if (fault === 'state') await shot(page, name + '-recovery-' + lang + width);
  if (corrupt) assert.equal(await read(), bad);
  await page.locator('#restart').click();
  await expect(count).toContainText(harbour ? '2' : '7');
  await expect(notice).toBeVisible({visible:!corrupt});
  if (corrupt) {
    await page.reload();
    await expect(notice).toBeHidden();
    assert.equal(JSON.parse(await read())[harbour ? 'total' : 'balance'], harbour ? 2 : 7);
  }
  await action.click();
  await expect(count).toContainText(harbour ? '5' : '12');
  await page.close();
  checks.push({name, width, lang, fault});
}

try {
  for (const [width,lang] of [[320,'ru'],[1100,'en']]) {
    for (const fault of ['syntax','state','denied','quota']) {
      await recovery('harbour', width, lang, fault);
      await recovery('drydock', width, 'en', fault);
    }
  }
  for (const width of [1100,320]) await dock(width);
  for (const [width,lang] of [[1100,'en'],[320,'ru'],[1100,'ru'],[320,'en']]) {
    await trade(width,lang);
    await cross(width,lang);
  }
  assert.deepEqual(errors,[]);
  await writeFile(path.join(out,'ports.json'), JSON.stringify({chromium:browser.version(),height:844,checks},null,2)+'\n');
  console.log('Ports passed', checks.length);
} finally {
  await browser.close();
}
