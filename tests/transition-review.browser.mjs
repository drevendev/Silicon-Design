import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium, expect } = require(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const out = path.resolve(process.argv[2] || '../transition-review-evidence');
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const url = new URL('../examples/decisions/transition-review.html', import.meta.url).href;
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));

async function screenshot(name) {
  await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true });
}

async function scene(mode) {
  await page.locator('#layer').selectOption(mode);
  const png = await page.locator('#ornament').screenshot({ path: path.join(out, 'scene-' + mode + '.png') });
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + base64;
    await image.decode();
    const raster = document.createElement('canvas');
    raster.width = image.width;
    raster.height = image.height;
    const ctx = raster.getContext('2d');
    ctx.drawImage(image, 0, 0);
    return [[156, 76], [198, 118]].map(([x, y]) => Array.from(ctx.getImageData(x, y, 4, 4).data));
  }, png.toString('base64'));
}

async function slowClick(moving) {
  await page.locator('#moving-target').setChecked(moving);
  await page.locator('#guide-start').click();
  const choice = page.getByRole('button', { name: 'Skip all' });
  // Keep the viewport stationary and press after the guided scroll has started.
  const initial = await page.locator('#guide-window').evaluate((element) => element.scrollTop);
  await page.waitForFunction((start) => document.querySelector('#guide-window').scrollTop > start + 5, initial);
  const box = await choice.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  assert.equal(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id, [x, y]), 'guide-skip');
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.waitForFunction((start) => document.querySelector('#guide-window').scrollTop > start + 80, initial);
  assert.equal(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.id === 'guide-skip', [x, y]), !moving);
  await page.mouse.up();
}

try {
  await page.goto(url);
  await page.locator('#guide-skip').evaluate((button) => {
    window.skipClickCount = 0;
    button.addEventListener('click', () => { window.skipClickCount += 1; });
  });
  const hidden = await scene('hidden');
  const ornament = await scene('ornament');
  const rectangle = await scene('rectangle');
  const missing = await scene('missing');
  assert.deepEqual(ornament[0], hidden[0], 'unpainted patch inside the bounds');
  assert.notDeepEqual(ornament[1], hidden[1], 'painted patch');
  assert.notDeepEqual(rectangle[0], hidden[0], 'detect rectangular backing');
  assert.notDeepEqual(rectangle[1], hidden[1], 'rectangular backing still contains artwork');
  assert.deepEqual(missing, hidden, 'detect missing artwork via its unchanged painted region');
  await page.locator('#layer').selectOption('ornament');
  await screenshot('review-wide');

  await page.locator('#guide-window').scrollIntoViewIfNeeded();
  await slowClick(true);
  await expect(page.locator('#guide-status')).toHaveText('Guide active.');
  assert.equal(await page.evaluate(() => window.skipClickCount), 0);
  await slowClick(false);
  await expect(page.locator('#guide-status')).toHaveText('Guide skipped. Settings is available.');
  assert.equal(await page.evaluate(() => window.skipClickCount), 1);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.locator('#settings-panel')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Settings', exact: true })).toBeVisible();
  await expect(page.locator('#guide-status')).toContainText('skipped');
  await page.locator('#guide-start').click();
  await page.getByRole('button', { name: 'Continue' }).press('Enter');
  await expect(page.locator('#guide-status')).toContainText('continued');
  await page.locator('#guide-start').click();
  await page.getByRole('button', { name: 'Skip all' }).press('Space');
  await expect(page.locator('#guide-status')).toContainText('skipped');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#guide-start').click();
  await page.getByRole('button', { name: 'Continue' }).press('Enter');
  assert.equal(await page.locator('#guide-window').evaluate((element) => element.scrollTop), 0);
  await expect(page.locator('#guide-status')).toContainText('continued');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const phone = await touch.newPage();
    phone.on('pageerror', (error) => errors.push(error.message));
    await phone.goto(url);
    for (const [button, result] of [['Skip all', 'skipped'], ['Continue', 'continued']]) {
      await phone.locator('#guide-start').tap();
      await phone.waitForFunction(() => document.querySelector('#guide-window').scrollTop > 5);
      await phone.getByRole('button', { name: button }).tap();
      await expect(phone.locator('#guide-status')).toContainText(result);
    }
  } finally {
    await touch.close();
  }

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    const opener = page.locator('#record-opener');
    const next = page.getByRole('button', { name: 'Следующая запись' });
    for (const nested of [false, true]) {
      await opener.focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('#record-panel')).toBeVisible();
      // Reproduce an opener being clipped while its rail remains mounted.
      await page.locator('#record-rail').evaluate((rail) => { rail.scrollLeft = 0; });
      if (nested) {
        await page.keyboard.press('Enter');
        await expect(page.locator('#rules-panel')).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.locator('#open-rules')).toBeFocused();
      }
      await page.keyboard.press('Escape');
      await expect(opener).toBeFocused();
      await expect.poll(() => opener.evaluate((button) => {
        const bounds = button.getBoundingClientRect();
        const rail = button.parentElement.getBoundingClientRect();
        return bounds.left >= rail.left && bounds.right <= rail.right;
      }), { message: `Opener must be visible at ${width}px` }).toBe(true);
      await page.keyboard.press('Tab');
      await expect(next, `Next Tab after ${nested ? 'nested' : 'direct'} close at ${width}px`).toBeFocused();
    }
  }
  await page.locator('#record-opener').press('Enter');
  await page.locator('#open-rules').press('Enter');
  await page.getByRole('button', { name: 'Back to record' }).click();
  await expect(page.locator('#open-rules')).toBeFocused();
  await page.getByRole('button', { name: 'Close record' }).click();
  await expect(page.locator('#record-opener')).toBeFocused();
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);

  const active = page.locator('#active-save');
  const late = page.getByRole('radio', { name: /Day 9/ });
  const status = page.locator('#save-status');
  await expect(active).toContainText('Day 2');
  for (const [day, deliveries] of [[2, 3], [9, 18]]) {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: `Export day ${day} original` }).click(),
    ]);
    const record = JSON.parse(await readFile(await download.path(), 'utf8'));
    assert.equal(record.name, 'Nightjar');
    assert.equal(record.day, day);
    assert.equal(record.deliveries, deliveries);
  }
  await late.check();
  await expect(active).toContainText('Day 2');
  await page.getByRole('button', { name: 'Use selected save' }).click();
  await expect(status).toContainText('Saving day 9');
  await page.getByRole('button', { name: 'Cancel', exact: true }).press('Enter');
  await expect(status).toContainText('Cancelled');
  await page.waitForTimeout(1550);
  await page.reload();
  await expect(active).toContainText('Day 2');
  await late.check();
  await page.getByRole('button', { name: 'Use selected save' }).click();
  await expect(status).toContainText('Day 9 saved locally');
  await page.reload();
  await expect(active).toContainText('Day 9');
  await screenshot('review-narrow');
  assert.deepEqual(errors, []);
  const hashes = {};
  for (const name of ['transition-review.html', 'transition-review.css', 'transition-review.js', 'decisions.css']) {
    const bytes = await readFile(new URL('../examples/decisions/' + name, import.meta.url));
    hashes[name] = createHash('sha256').update(bytes).digest('hex');
  }
  await writeFile(path.join(out, 'transition-review.json'), JSON.stringify({
    node: process.version, platform: process.platform, chromium: browser.version(), transport: 'file URLs',
    viewportWidths: [1280, 390], emulatedTouch: [390, 844],
    checks: ['two screenshot patches distinguish seam and missing-art controls',
      'stationary Skip receives one activation during scrolling; moving target receives none',
      'keyboard Skip and Continue, emulated touch, reduced motion and Skip reload',
      'direct and nested Escape restore a visible opener and the same next Tab; buttons restore focus too',
      'both original exports, pending cancel, and confirmed selection after reload'],
    sourceSha256: hashes,
  }, null, 2) + '\n');
  console.log(`Chromium ${browser.version()}: material, guide, nested focus and save checks passed`);
} finally {
  await browser.close();
}
