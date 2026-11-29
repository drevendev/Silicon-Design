import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, realpath, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium, expect } = require(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const out = path.resolve(process.argv[2] || '../silicon-zoom-evidence');
await mkdir(out, { recursive: true });
const scratchParent = await realpath(out);
const scratch = await realpath(await mkdtemp(path.join(scratchParent, '.silicon-native-zoom-')));
assert.equal(path.dirname(scratch), scratchParent);
const extension = path.join(scratch, 'extension');
await mkdir(extension);
await writeFile(path.join(extension, 'manifest.json'), JSON.stringify({
  name: 'Silicon Design local zoom check',
  version: '1.0',
  manifest_version: 3,
  background: { service_worker: 'worker.js' },
}));
await writeFile(path.join(extension, 'worker.js'), "self.addEventListener('install', () => self.skipWaiting());\n");

const files = {};
for (const name of ['controls.html', 'decisions.css']) {
  files[name] = await readFile(new URL('../examples/decisions/' + name, import.meta.url));
}
const server = createServer((request, response) => {
  const name = request.url.slice(1);
  if (!Object.hasOwn(files, name)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': name.endsWith('.css') ? 'text/css; charset=utf-8' : 'text/html; charset=utf-8' });
  response.end(files[name]);
});
await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
const origin = 'http://127.0.0.1:' + server.address().port;

let context;
try {
  context = await chromium.launchPersistentContext(path.join(scratch, 'profile'), {
    channel: 'chromium',
    viewport: null,
    args: ['--window-size=1280,900', '--disable-extensions-except=' + extension, '--load-extension=' + extension],
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker');
  const page = context.pages()[0];
  const cdp = await context.newCDPSession(page);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(origin + '/controls.html');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#error-toggle').click();
  await page.getByText('Read full original / Полный оригинал', { exact: true }).click();
  const captureScale = () => page.evaluate(() => ({
    width: innerWidth, clientWidth: document.documentElement.clientWidth,
    documentWidth: document.documentElement.scrollWidth,
    outer: outerWidth, dpr: devicePixelRatio,
    rootFont: getComputedStyle(document.documentElement).fontSize,
    pinchScale: visualViewport.scale,
  }));
  const setZoom = (factor) => worker.evaluate(async (zoom) => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.tabs.setZoom(tab.id, zoom);
    return chrome.tabs.getZoom(tab.id);
  }, factor);
  const zooms = [];
  const baseline = await captureScale();
  for (const factor of [1, 2, 4]) {
    const browserZoom = await setZoom(factor);
    assert.ok(Math.abs(browserZoom - factor) < 0.001);
    await expect.poll(async () => Math.round((await captureScale()).dpr * 100) / 100).toBe(factor);
    const metrics = await captureScale();
    assert.equal(metrics.outer, baseline.outer);
    assert.ok(Math.abs(metrics.width - baseline.width / factor) <= 1);
    if (factor === 4) assert.ok(metrics.width >= 300 && metrics.width <= 320);
    assert.equal(metrics.documentWidth, metrics.clientWidth, 'no page-wide horizontal overflow');
    assert.equal(metrics.rootFont, '16px');
    assert.equal(metrics.pinchScale, 1);
    await expect(page.locator('#error')).toBeVisible();
    await expect(page.locator('#full-record')).toBeVisible();
    // Playwright's full-page clip uses CSS dimensions even at native tab zoom.
    // Use Chromium's matching screenshot coordinates to retain the full raster.
    const { contentSize, cssContentSize } = await cdp.send('Page.getLayoutMetrics');
    const { data } = await cdp.send('Page.captureScreenshot', {
      format: 'png', captureBeyondViewport: true, clip: { ...contentSize, scale: 1 },
    });
    const png = Buffer.from(data, 'base64');
    const screenshot = { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
    assert.ok(Math.abs(screenshot.width - metrics.width * factor) <= factor);
    assert.ok(Math.abs(screenshot.height - cssContentSize.height * factor) <= factor);
    await writeFile(path.join(out, `browser-zoom-${factor * 100}.png`), png);
    zooms.push({ browserZoom, ...metrics, screenshot });
  }

  const source = page.locator('#source');
  const text = await source.inputValue();
  await source.focus();
  const modifier = process.platform === 'darwin' ? 'Meta' : 'Control';
  await page.keyboard.press(modifier + '+a');
  await page.keyboard.press(modifier + '+c');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(copied.replace(/\r\n/g, '\n'), text);
  await page.locator('#ordinary').press('Enter');
  await expect(page.locator('#reader')).toBeVisible();
  await expect(page.locator('#dialog-record')).toContainText('Полный исходник доступен');
  await page.keyboard.press('Escape');
  await expect(page.locator('#ordinary')).toBeFocused();
  await expect(page.locator('#source')).toHaveValue(text);
  assert.deepEqual(errors, []);

  await setZoom(1);
  await expect.poll(async () => (await captureScale()).dpr).toBe(1);
  await page.addStyleTag({ content: ':root { font-size: 200%; }' });
  const cssTextEnlargement = await captureScale();
  assert.equal(cssTextEnlargement.rootFont, '32px');
  assert.equal(cssTextEnlargement.width, baseline.width);
  assert.equal(cssTextEnlargement.dpr, 1);
  await writeFile(path.join(out, 'native-zoom.json'), JSON.stringify({
    node: process.version,
    platform: process.platform,
    chromium: context.browser().version(),
    zooms,
    cssTextEnlargement,
    at400Percent: ['expanded original and error shown', 'keyboard copy preserves full original',
      'record opens with Enter and Escape restores opener'],
    sourceSha256: Object.fromEntries(Object.entries(files).map(([name, bytes]) =>
      [name, createHash('sha256').update(bytes).digest('hex')])),
  }, null, 2) + '\n');
  console.log(`Native Chromium tab zoom at 100%, 200% and 400% passed; ${zooms.at(-1).width} CSS px at 400%`);
} finally {
  try {
    await context?.close();
  } finally {
    server.close();
    await rm(scratch, { recursive: true, force: true });
  }
}
