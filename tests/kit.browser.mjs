import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { checkRenderedCopy } from '../tools/rendered-copy.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const out = path.resolve(process.argv[2] || '../kit-evidence');
const file = name => new URL('../examples/kit/' + name, import.meta.url);
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const evidence = {
  system: process.platform, chromium: browser.version(), scale: '100%, DPR 1, CSS pixels',
  source: {}, negative: [], pairs: [], journeys: [], enlargement: [], errors: []
};

// These controls use opaque sRGB backgrounds and one inherited stroke per glyph.
// Reject a new compositing path until the audit can follow it.
function inspect() {
  const faults = [], pairs = [], padding = [];
  const css = element => getComputedStyle(element);
  const name = node => node.id || node.getAttribute('class') || node.localName;
  function light(color) {
    if (!/^rgb\(\d+, \d+, \d+\)$/.test(color)) throw Error('Unsupported colour ' + color);
    const rgb = color.match(/\d+/g).map(x => Number(x) / 255)
      .map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
  }
  function background(node) {
    let bg;
    for (let el = node; el; el = el.parentElement) {
      const s = css(el);
      if (s.filter !== 'none' || s.maskImage !== 'none' || s.backgroundImage !== 'none' ||
          s.opacity !== '1' || s.clipPath !== 'none' || s.mixBlendMode !== 'normal') {
        faults.push(name(el) + ' unsupported paint');
      }
      if (!bg && s.backgroundColor !== 'rgba(0, 0, 0, 0)') bg = s.backgroundColor;
    }
    return bg;
  }
  function pair(node, role, fg, bg, floor) {
    const a = light(fg), b = light(bg);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (ratio < floor) faults.push(name(node) + ' ' + role);
    pairs.push({ role, fg, bg, floor, ratio: +ratio.toFixed(4) });
  }

  for (const el of document.body.querySelectorAll('*')) {
    if (el.closest('script, noscript, svg, style')) continue;
    const s = css(el);
    if ([...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.data.trim())) {
      pair(el, 'text', s.color, background(el), 4.5);
      if (el.scrollWidth > el.clientWidth + 1) faults.push(name(el) + ' horizontal overflow');
    }
    if (el.matches('button')) {
      const rect = el.getBoundingClientRect();
      if (rect.height < 44 || rect.width < 44) faults.push(name(el) + ' small hit area');
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      if (y >= 0 && y < innerHeight && !el.contains(document.elementFromPoint(x, y))) {
        faults.push(name(el) + ' covered centre');
      }
      if (s.borderStyle !== 'none') {
        pair(el, 'boundary', s.borderColor, background(el.parentElement), 3);
      }
    }
    if (el === document.activeElement && s.outlineStyle !== 'none') {
      pair(el, 'focus', s.outlineColor, background(el.parentElement), 3);
    }
  }

  for (const svg of document.querySelectorAll('.glyph')) {
    const shape = svg.querySelector('path');
    const ink = css(shape);
    const owner = svg.closest('button') || svg.parentElement;
    const side = svg.getBoundingClientRect().width / parseFloat(css(document.documentElement).fontSize);
    if (side < 1 || side > 2) faults.push(name(owner) + ' size outside kit range');
    if (ink.fill !== 'none' || ink.stroke !== css(svg).color || svg.children.length !== 1) {
      faults.push(name(owner) + ' unexpected stroke or fill');
    }
    pair(owner, 'glyph', ink.stroke, background(shape), 3);
    const box = shape.getBBox(), half = parseFloat(ink.strokeWidth) / 2;
    const transform = shape.getScreenCTM();
    const first = new DOMPoint(box.x - half, box.y - half).matrixTransform(transform);
    const last = new DOMPoint(box.x + box.width + half, box.y + box.height + half).matrixTransform(transform);
    for (let el = svg; el; el = el.parentElement) {
      const rect = el.getBoundingClientRect();
      const gap = Math.min(first.x - rect.left, first.y - rect.top, rect.right - last.x, rect.bottom - last.y);
      if (el === svg) padding.push(gap);
      if ((el === svg || el === owner || css(el).overflow !== 'visible') && gap < 0) {
        faults.push(name(owner) + ' clipped');
        break;
      }
    }
  }
  if (document.documentElement.scrollWidth > innerWidth) faults.push('document horizontal overflow');
  return { pairs, faults, minGlyphInset: +Math.min(...padding).toFixed(2), glyphs: padding.length };
}

async function newPage(width) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, hasTouch: true });
  page.on('pageerror', e => evidence.errors.push(e.message));
  page.setDefaultTimeout(4000);
  return page;
}

const shot = (page, name) => page.screenshot({path: path.join(out, name + '.png'), fullPage: true});

async function negative() {
  const page = await newPage(880);
  await page.goto(file('failures.html').href);
  await checkRenderedCopy(page, 'negative fixtures');
  await shot(page, 'negative');
  const result = await page.evaluate(inspect);
  evidence.negative = result;
  assert.deepEqual(result.faults.sort(), ['cut clipped', 'dark glyph']);
  await page.close();
}

async function enlarged() {
  const page = await newPage(320);
  await page.goto(file('index.html?lang=ru&theme=night').href);
  await page.locator('[data-job="1"]').click();
  await checkRenderedCopy(page, 'long job');
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
  assert.equal(await page.locator('html').evaluate(el => getComputedStyle(el).fontSize), '32px');
  for (const width of [320, 390, 769, 1041, 1280]) {
    await page.setViewportSize({width, height:800});
    for (const screen of ['loom', 'orders']) {
      await page.locator('#' + screen).click();
      await checkRenderedCopy(page, 'enlarged ' + screen);
      const result = await page.evaluate(inspect);
      assert.deepEqual(result.faults, [], width + ' ' + screen + ' ' + result.faults);
      assert.ok(await page.locator('#orders').evaluate(el => el.clientHeight < 120));
      evidence.enlargement.push({width, screen, rootPixels:32, locale:'ru'});
      if (width === 320 && screen === 'loom') await shot(page, 'enlarged');
    }
  }
  await page.close();
}

async function run(width, lang, theme) {
  const page = await newPage(width);
  const id = [lang, width, theme].join('-');
  const journey = { id, states: [], pairs: [], minGlyphInset: Infinity };
  evidence.journeys.push(journey);
  const get = selector => page.locator(selector);
  const button = get('#job0 .weave');
  const counter = async () => Number((await get('#counter b').innerText()).replace(/\D/g, ''));
  const check = async state => {
    await checkRenderedCopy(page, id + ' ' + state);
    const result = await page.evaluate(inspect);
    if (result.faults.length) await shot(page, id + '-failed-' + state);
    assert.deepEqual(result.faults, [], id + ' ' + state + ' ' + result.faults);
    assert.ok(result.glyphs >= 5);
    journey.states.push(state);
    journey.minGlyphInset = Math.min(journey.minGlyphInset, result.minGlyphInset);
    for (const pair of result.pairs) {
      let index = evidence.pairs.findIndex(p => p.role === pair.role && p.bg === pair.bg && p.fg === pair.fg);
      if (index < 0) index = evidence.pairs.push(pair) - 1;
      if (!journey.pairs.includes(index)) journey.pairs.push(index);
    }
  };
  const rect = () => button.boundingBox();
  const focusIs = async selector => assert.equal(await get(selector).evaluate(el =>
    el.isConnected && document.activeElement === el && getComputedStyle(el).outlineWidth === '3px' &&
    el.getBoundingClientRect().bottom > 0 && el.getBoundingClientRect().top < innerHeight), true, selector);

  await page.goto(file('index.html?lang=' + lang + '&theme=' + theme).href);
  assert.equal(await get('html').getAttribute('lang'), lang);
  assert.equal(await get('html').getAttribute('data-theme'), theme);
  await check('loom');
  await shot(page, id + '-loom');
  assert.equal(await counter(), 9999984);
  const start = await rect();
  const size = async () => get('#job0 .woven').getAttribute('height');
  const first = parseFloat(await size());
  await button.hover();
  await check('hover');
  await get('#orders').focus();
  await page.keyboard.press('Tab');
  await focusIs('#night');
  await check('keyboard');
  await button.press('Enter');
  await focusIs('#job0 .weave');
  await check('enter');
  assert.equal(await counter(), 10000008);
  assert.equal(await get('#job0 .made').innerText(), '112');
  assert.ok(parseFloat(await size()) > first);
  assert.deepEqual(await rect(), start, 'counter growth displaced action');
  await get('#orders').click({ position: { x: 5, y: 8 } });
  await check('orders');
  await shot(page, id + '-orders');
  assert.equal(await get('.queue .job').count(), 3);
  assert.equal(await get('#job0 .made').innerText(), '112');
  const blocked = get('#job2 .weave');
  assert.equal(await blocked.isDisabled(), true);
  assert.equal(await get('#state2').getAttribute('data-state'), 'hold');
  const last = await blocked.boundingBox();
  journey.queueBottom = last.y + last.height;
  if (width === 1280) assert.ok(journey.queueBottom <= 800);
  await blocked.scrollIntoViewIfNeeded();
  const target = await blocked.boundingBox();
  await page.mouse.click(target.x + 12, target.y + 12);
  await check('blocked');
  assert.equal(await counter(), 10000008);
  await button.locator('.glyph').click();
  await check('shuttle');
  assert.equal(await counter(), 10000032);
  assert.match(await button.innerText(), /8/);
  await button.press('Space');
  await check('last-batch');
  await focusIs('#state0');
  assert.equal(await counter(), 10000040);
  assert.equal(await get('#job0 .made').innerText(), '144');
  assert.equal(await button.isDisabled(), true);
  assert.equal(await size(), '100%');
  await get('#job1 .inspect').tap();
  await check('inspect');
  await focusIs('#name1');
  await get('#job1 .weave').tap();
  await check('weave-touch');
  assert.equal(await counter(), 10000064);
  assert.equal(await get('#job1 .made').innerText(), '80');
  await get('#language').click();
  await check('locale');
  assert.equal(await counter(), 10000064);
  assert.equal(await get('html').getAttribute('lang'), lang === 'ru' ? 'en' : 'ru');
  await get('#language').click();
  await check('return-locale');
  await get('#job1 .weave').click({ position: { x: 6, y: 9 } });
  await check('complete');
  await focusIs('#state1');
  assert.equal(await counter(), 10000080);
  await get('[data-job="2"]').press('Space');
  await check('select-blocked');
  await focusIs('#name2');
  assert.equal(await blocked.isDisabled(), true);
  const palette = async () => blocked.evaluate(node => {
    const s = getComputedStyle(node);
    return [s.backgroundColor, s.color, s.borderColor, getComputedStyle(node.querySelector('path')).stroke];
  });
  const a = await palette();
  await get('#night').tap();
  await check('light-change');
  const b = await palette();
  assert.ok(a.every((value, i) => value !== b[i]));
  await get('#orders').press('Enter');
  await check('return');
  assert.deepEqual(await palette(), b);
  assert.equal(await get('[data-state=done]').count(), 2);
  assert.equal(await counter(), 10000080);
  await get('#loom').tap();
  await check('same-selection');
  assert.equal(await get('[data-job="2"]').getAttribute('aria-pressed'), 'true');
  await page.reload();
  await check('reset');
  assert.equal(await counter(), 9999984);
  await page.close();
}

try {
  for (const name of ['index.html', 'kit.js', 'kit.css', 'failures.html', '../../tests/kit.browser.mjs']) {
    evidence.source[name] = createHash('sha256').update(await readFile(file(name))).digest('hex');
  }
  await negative();
  await enlarged();
  for (const width of [1280, 320]) {
    for (const lang of ['en', 'ru']) {
      for (const theme of ['day', 'night']) await run(width, lang, theme);
    }
  }
  assert.deepEqual(evidence.errors, []);
  console.log('Twill OK', evidence.journeys.length, 'journeys', evidence.pairs.length, 'resolved pairs');
} catch (error) {
  evidence.errors.push(error.message);
  throw error;
} finally {
  await writeFile(path.join(out, 'kit.json'), JSON.stringify(evidence, null, 2) + '\n');
  await browser.close();
}
