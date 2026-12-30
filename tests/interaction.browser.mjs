// Issue 14. Default mode exercises public controls. A local adapter supplies the
// three self-contained screens for the authorized reviewer, outside this checkout.
import assert from 'node:assert/strict';
import { readFile, realpath } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const fixture = path.join(root, 'benchmarks/2026-11-07-forward/fictional');
const adapter = {
  board: {
    file: 'board.html', trigger: '#priority-trigger', label: 'span:first-child',
    icon: '#partial', popup: '#priority', menuButton: '#owner', menu: '#owners',
    lastOption: '#owners button:last-child', search: '#search', query: 'N-101',
    rows: '#rows tr:visible', anchor: '.scroll', cards: '.card'
  },
  reports: {
    file: 'reports.html', mode: '#mode', after: 'Comfortable view', anchor: '#list',
    status: '#observation', search: '#search', query: 'N-101', inspect: '#inspect',
    close: '#close', remove: '#remove', undo: '#undo'
  },
  matrix: { file: 'matrix.html', scroll: '.scroll', corner: '.corner' }
};

function within(parent, child) {
  const relative = path.relative(parent, child);
  return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

async function sources(file) {
  const config = await realpath(file);
  assert.ok(!within(root, config) && config.endsWith('.json'));
  const directory = path.dirname(config);
  const screens = JSON.parse(await readFile(config, 'utf8'));
  const files = new Set();
  for (const key of ['board', 'reports', 'matrix']) {
    const screen = screens[key];
    const html = await realpath(path.resolve(directory, screen.file));
    assert.ok(within(directory, html) && !within(root, html) && html.endsWith('.html'));
    files.add(html);
    screen.html = await readFile(html, 'utf8');
  }
  assert.equal(files.size, 3);
  return screens;
}

async function controls(broken) {
  const board = await readFile(broken ? path.join(fixture, 'board-original.html') :
    path.join(root, 'examples/board-repair.html'), 'utf8');
  // Add a known status and a seeded displacement to the in-memory copy only.
  const reports = (await readFile(path.join(fixture, 'recovery.html'), 'utf8'))
    .replace('<div id="list">', '<div id="list"><span id="observation">Not observed</span>') +
    (broken ? '<style>#observation{display:block;width:30px;white-space:nowrap;overflow:hidden}' +
      '#list[style]{margin-top:42px}</style>' : '');
  return {
    board: { ...adapter.board, trigger: '.trigger', html: board },
    reports: { ...adapter.reports, html: reports },
    matrix: { ...adapter.matrix, html: board }
  };
}

// Inspect the painted box before scrolling a clipped parent into compliance.
function readable(node, requireFocus) {
  if (!node.isConnected || (requireFocus && document.activeElement !== node)) return false;
  if (!node.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
      node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1) return false;
  const r = node.getBoundingClientRect();
  if (!r.width || !r.height || r.left < 0 || r.right > document.documentElement.clientWidth ||
      r.top < 0 || r.bottom > document.documentElement.clientHeight) return false;
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    const css = getComputedStyle(parent), b = parent.getBoundingClientRect();
    const left = b.left + parent.clientLeft, top = b.top + parent.clientTop;
    if (css.overflowX !== 'visible' &&
        (r.left < left - 1 || r.right > left + parent.clientWidth + 1)) return false;
    if (css.overflowY !== 'visible' &&
        (r.top < top - 1 || r.bottom > top + parent.clientHeight + 1)) return false;
  }
  if (!requireFocus) return true;
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const dx = Math.min(3, r.width / 2), dy = Math.min(3, r.height / 2);
  return [[x, y], [r.left + dx, y], [r.right - dx, y], [x, r.top + dy], [x, r.bottom - dy]]
    .every(([a, b]) => node.contains(document.elementFromPoint(a, b)));
}

async function checkVisibilityControls(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, offline: true });
  try {
    await page.setContent('<!doctype html><div style="position:fixed;left:40px;top:40px">' +
      '<button style="width:160px;height:60px">Return</button></div><aside></aside>');
    const button = page.locator('button');
    await button.focus();
    assert.ok(await button.evaluate(readable, true));
    for (const [css, focus] of [
      ['visibility:hidden', false], ['opacity:0', false], ['transform:translateX(200px)', true],
      ['width:158px;overflow:hidden', true], ['height:58px;overflow:auto', true]
    ]) {
      const style = await page.addStyleTag({ content: 'div{' + css + '}' });
      if (focus) await button.focus();
      assert.equal(await button.evaluate(readable, focus), false, css);
      await style.evaluate(node => node.remove());
    }
    await button.focus();
    await page.addStyleTag({ content: 'aside{position:fixed;left:190px;top:40px;width:10px;height:60px;background:white}' });
    assert.equal(await button.evaluate(readable, true), false, 'covered edge');
    console.log('Visibility controls caught hidden, transparent, offscreen, clipped and covered targets');
  } finally { await page.close(); }
}

async function check(browser, screens, width, testDismissal = false) {
  const context = await browser.newContext({
    viewport: { width, height: 844 }, offline: true, serviceWorkers: 'block', acceptDownloads: false
  });
  const errors = new Set();
  const fail = code => errors.add(code);
  const page = await context.newPage();
  page.setDefaultTimeout(2500);
  page.on('pageerror', () => fail('runtime'));
  const address = 'https://fixture.invalid/screen';
  let source;
  await context.route('**/*', route => {
    const req = route.request();
    if (req.url() !== address || !req.isNavigationRequest()) return route.abort();
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: source,
      headers: { 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'" }
    });
  });
  const el = selector => page.locator(selector);
  const settle = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  async function load(screen) {
    source = screen.html;
    await page.goto(address);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await settle();
  }
  const position = selector => el(selector).evaluate(node => {
    const r = node.getBoundingClientRect();
    return [r.left + scrollX, r.top + scrollY];
  });
  async function stable(selector, before, code) {
    await settle();
    const after = await position(selector);
    if (before.some((n, i) => Math.abs(n - after[i]) > 1)) fail(code);
  }
  async function placement(button, popup, code) {
    const trigger = await el(button).boundingBox(), menu = await el(popup).boundingBox();
    if (!trigger || !menu) return fail(code);
    const gap = Math.max(menu.y - trigger.y - trigger.height, trigger.y - menu.y - menu.height);
    if (gap < 0 || gap > 20 || menu.x >= trigger.x + trigger.width ||
        menu.x + menu.width <= trigger.x) fail(code);
  }
  async function focused(selector, code) {
    await settle();
    if (!await el(selector).evaluate(readable, true)) fail(code);
  }
  try {
    const { board, reports, matrix } = screens;
    for (const part of ['label', 'icon', 'padding', 'Enter', 'Space']) {
      await load(board);
      const button = el(board.trigger);
      if (await el(board.popup).isVisible()) fail('initial-popup');
      if (part === 'label' || part === 'icon') await button.locator(board[part]).click();
      else if (part === 'padding') await button.click({ position: { x: 3, y: 3 } });
      else await button.press(part);
      await settle();
      if (!await el(board.popup).isVisible()) fail('activate-' + part);
      else {
        await placement(board.trigger, board.popup, 'priority-position');
        if (!await el(board.popup).evaluate(readable)) fail('priority-clip');
        if (testDismissal && part === 'Enter') {
          await page.keyboard.press('Tab');
          await page.keyboard.press('Escape');
          if (await el(board.popup).isVisible()) fail('escape-dismiss');
          await focused(board.trigger, 'escape-focus');
        }
        if (testDismissal && part === 'Space') {
          for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
          if (await el(board.popup).isVisible()) fail('tab-dismiss');
          await focused(board.menuButton, 'tab-focus');
        }
      }
    }
    await load(board);
    await el(board.menuButton).click();
    await settle();
    await placement(board.menuButton, board.menu, 'menu-position');
    if (!await el(board.menu).evaluate(readable) || !await el(board.lastOption).evaluate(readable)) fail('menu-clip');
    else await el(board.lastOption).click();
    if (await el(board.menu).isVisible()) await el(board.menuButton).click();
    const heights = await el(board.cards).evaluateAll(cards => cards.map(c => c.getBoundingClientRect().height));
    assert.ok(heights.length >= 2);
    for (const card of await el(board.cards).all()) {
      if (!await card.evaluate(c => c.scrollHeight <= c.clientHeight + 1 && c.scrollWidth <= c.clientWidth + 1)) {
        fail('card-clip');
      }
    }
    const before = await position(board.anchor);
    const count = await el(board.rows).count();
    await el(board.search).fill(board.query);
    await stable(board.anchor, before, 'search-shift');
    if (count < 2 || await el(board.rows).count() !== 1) fail('search-result');
    if (testDismissal) {
      assert.equal(await el('#count').innerText(), '1 job');
      await el(board.search).fill('N-101Mira');
      assert.equal(await el('#count').innerText(), '0 jobs');
      await el(board.search).press('Escape');
      assert.equal(await el('#count').innerText(), '8 jobs');
      await stable(board.anchor, before, 'clear-shift');
    }

    await load(reports);
    if (!await el(reports.status).evaluate(readable)) fail('status-clip');
    await el(reports.search).fill(reports.query);
    await settle();
    const anchor = await position(reports.anchor);
    await el(reports.mode).click();
    await stable(reports.anchor, anchor, 'mode-shift');
    if ((await el(reports.mode).innerText()).trim() !== reports.after) fail('mode-switch');
    if (!await el(reports.status).evaluate(readable)) fail('status-clip');
    await el(reports.inspect).press('Enter');
    await el(reports.close).press('Space');
    await focused(reports.inspect, 'close-focus');
    await el(reports.inspect).click();
    await el(reports.remove).click();
    await focused(reports.undo, 'removal-focus');
    if (await el(reports.inspect).isVisible()) fail('last-item');
    await el(reports.undo).press('Space');
    await focused(reports.inspect, 'undo-focus');
    if (await el(reports.search).inputValue() !== reports.query) fail('search-context');

    await load(matrix);
    await el(matrix.scroll).scrollIntoViewIfNeeded();
    const corner = await position(matrix.corner);
    const moved = await el(matrix.scroll).evaluate(box => {
      box.scrollTo({ left: 200, top: 120, behavior: 'instant' });
      return box.scrollLeft > 0 && box.scrollTop > 0;
    });
    if (!moved) fail('no-two-axis-scroll');
    await stable(matrix.corner, corner, 'corner-shift');
    if (!await el(matrix.corner).evaluate(node => {
      const r = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(r.left + 5, r.top + 5));
    })) fail('corner-covered');
    return { failures: [...errors].sort(), unequalHeights: new Set(heights).size > 1 };
  } finally { await context.close(); }
}

async function main() {
  const file = process.argv[2];
  if (file === '--template') return console.log(JSON.stringify(adapter, null, 2));
  const screens = file ? await sources(file) : await controls(false);
  const browser = await chromium.launch();
  try {
    if (!file) {
      await checkVisibilityControls(browser);
      const negative = await check(browser, await controls(true), 1280);
      assert.deepEqual(negative.failures, ['activate-Enter', 'activate-Space', 'activate-label',
        'activate-padding', 'corner-covered', 'menu-clip', 'mode-shift', 'priority-position', 'status-clip']);
      console.log('Seeded failures detected:', negative.failures.join(', '));
      const previous = await controls(false);
      previous.board.html = await readFile(path.join(fixture, 'board-fixed.html'), 'utf8');
      assert.deepEqual((await check(browser, previous, 390)).failures, ['menu-clip', 'priority-position']);
      console.log('Earlier board reproduced menu-clip and priority-position at 390 px');
    }
    for (const width of [1280, 390]) {
      const result = await check(browser, screens, width, !file);
      console.log(JSON.stringify({ kind: file ? 'local snapshot' : 'fictional control', width, ...result }));
      if (!file) assert.ok(result.unequalHeights);
      if (result.failures.length) process.exitCode = 1;
    }
  } finally { await browser.close(); }
}

// A private selector, job name, path or source excerpt must not leak via a stack trace.
main().catch(error => {
  console.error(process.argv[2] ? 'Incomplete local check. Review the adapter and offline fixtures privately.' : error);
  process.exitCode = 1;
});
