// Two independent pages in one browser context. Synthetic, offline, keyboard input.
import assert from 'node:assert/strict';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {checkRenderedCopy} from '../tools/rendered-copy.mjs';

const {chromium, expect} = createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const out = path.resolve(process.argv[2] || '.test-tabs');
await mkdir(out, {recursive:true});
const root = path.resolve('examples');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml'};
const server = createServer(async (req,res) => {
  try {
    const file = path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
    const type = types[path.extname(file)];
    if (!type || !file.startsWith(root+path.sep)) throw Error('Outside fixture');
    const bytes = await readFile(file);
    res.writeHead(200,{'Content-Type':type});
    res.end(bytes);
  } catch { res.writeHead(404); res.end(); }
});
const browser = await chromium.launch();
const checks = [], errors = [];
const gameKey = 'silicon-nightjar-1', deskKey = 'silicon-desk-1';
const game = page => page.evaluate(()=>exchangeQA.state());
const desk = page => page.evaluate(()=>deskQA.state());
const shared = (page,key) => page.evaluate(k=>localStorage.getItem(k),key);
const press = async (page,selector) => {
  await page.locator(selector).press('Enter');
  await checkRenderedCopy(page,selector);
};
const picture = async (page,name) => {
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),name);
  await page.screenshot({path:path.join(out,name+'.jpg'),fullPage:true,quality:88});
};

async function prepare(page, copy, note) {
  await press(page,'#inspect-copy-'+copy);
  await press(page,'#choose');
  await press(page,'#preview');
  await page.locator('#note').focus();
  await page.keyboard.insertText(note);
  await checkRenderedCopy(page,'edited note');
}

async function together(left, right, resetRight) {
  // Both key presses must be down together before either action can fire.
  const pages = [left,right];
  await Promise.all(pages.map(async page => {
    await page.locator(page===right && resetRight ? '#reset' : '#confirm').focus();
    await page.keyboard.down('Space');
  }));
  assert.ok((await game(left)).preview);
  if (!resetRight) assert.ok((await game(right)).preview);
  await Promise.all([
    ...(resetRight ? [right.waitForEvent('load')] : []),
    ...pages.map(page=>page.keyboard.up('Space'))
  ]);
  await Promise.all(pages.map(page=>checkRenderedCopy(page,'simultaneous release')));
}

function orders(state, ids) {
  assert.deepEqual(state.accepted.map(x=>x.copy.id),ids.map(id=>'copy-'+id));
  assert.deepEqual(state.accepted.map(x=>x.fact.cost),ids.map(id=>6+id));
  assert.equal(state.funds,ids.reduce((total,id)=>total-6-id,30));
  assert.deepEqual(state.hung,[]);
  assert.equal(state.draft,null);
}

async function exercise(transport,base,width,lang) {
  const context = await browser.newContext({viewport:{width,height:820}});
  const label = transport+'-'+width+'-'+lang;
  const url = file => base+file+'.html?lang='+lang;
  context.setDefaultTimeout(7500);
  context.on('page',page=>page.on('pageerror',err=>errors.push(label+' '+err.message)));
  const a = await context.newPage(), b = await context.newPage();
  try {
    await Promise.all([a.goto(url('exchange')),b.goto(url('exchange'))]);
    // Prove the two pages can see the same legacy store before testing isolation.
    await a.evaluate(()=>localStorage.setItem('test-marker','shared'));
    assert.equal(await shared(b,'test-marker'),'shared');
    await Promise.all([prepare(a,0,'A / copper'),prepare(b,1,'Б / стекло')]);
    await together(a,b,false);
    await Promise.all([a.reload(),b.reload()]);
    orders(await game(a),[0]);
    orders(await game(b),[1]);
    assert.equal((await game(b)).accepted[0].note,'Б / стекло');
    assert.equal(await shared(a,gameKey),null);
    await expect(a.locator('#hang')).toBeEnabled();
    await expect(b.locator('#hang')).toBeEnabled();
    await picture(a,label+'-order');
    await prepare(a,2,'A / paper');
    await press(b,'#lab > summary');
    await together(a,b,true);
    await Promise.all([a.reload(),b.reload()]);
    orders(await game(a),[0,2]);
    orders(await game(b),[]);
    for (const variant of ['plain','engraved','luminous']) {
      await a.goto(url('exchange-'+variant));
      orders(await game(a),[0,2]);
      await checkRenderedCopy(a,variant);
    }
    await press(a,'#hang');
    await a.reload();
    assert.deepEqual((await game(a)).hung,['accepted-1']);
    await expect(a.locator('#hang')).toBeEnabled();
    checks.push({label,case:'overlapping confirmations, confirmation and reset, three material variants'});

    // Both tabs receive the same pre-upgrade worker. No edits may reach that shared record.
    const legacy = await a.evaluate(key=>{
      const state = Decisions.work(Decisions.desk(),{type:'start'}).state;
      const raw = JSON.stringify(state);
      localStorage.setItem(key,raw);
      return raw;
    },deskKey);
    await Promise.all([a.goto(url('desk')),b.goto(url('desk'))]);
    assert.deepEqual(await desk(a),await desk(b));
    assert.equal((await desk(b)).job.workspace,'A');
    await press(a,'#workspace-B');
    await press(a,'#lab > summary');
    for (let step=0; step<4; step++) await press(a,'#advance');
    await press(a,'#notices .dismiss');
    const completed = await desk(a);
    assert.equal(completed.attempts[0].workspace,'A');
    assert.equal(completed.attempts[0].saved,true);
    assert.deepEqual(completed.dismissed,[1]);
    assert.equal(completed.selected,'B');
    await press(b,'#pause');
    await press(b,'#lab > summary');
    await press(b,'#ack');
    await b.reload();
    assert.equal((await desk(b)).attempts[0].result,'stopped');
    await press(b,'#lab > summary');
    await Promise.all([b.waitForEvent('load'),b.locator('#reset').press('Enter')]);
    await Promise.all([a.reload(),b.reload()]);
    assert.deepEqual(await desk(a),completed);
    assert.equal((await desk(b)).serial,0);
    assert.equal(await shared(b,deskKey),legacy);
    await expect(a.locator('#notice-1')).toBeHidden();
    await press(a,'#attempt-log > summary');
    await press(a,'#attempt-1');
    await a.keyboard.press('Escape');
    await expect(a.locator('#attempt-1')).toBeFocused();
    await picture(a,label+'-history');
    checks.push({label,case:'older job vs completed and dismissed attempt, reset without reimport'});

    await a.goto(url('exchange'));
    assert.deepEqual((await game(a)).hung,['accepted-1']);
    // Simulate an old document restored after another view changed this tab's record.
    const note = 'Night / ночная смена';
    await prepare(a,3,note);
    await a.evaluate(key=>{
      const state = JSON.parse(sessionStorage.getItem(key));
      state.preview = null;
      state.draft = null;
      sessionStorage.setItem(key,JSON.stringify(state));
    },gameKey);
    await press(a,'#confirm');
    await expect(a.locator('#reader-storage')).toBeVisible();
    await expect(a.locator('#reader-storage')).toContainText(lang==='ru'?'Ничего не списано':'Nothing charged');
    await expect(a.locator('#confirm')).toBeHidden();
    await expect(a.locator('#refusal')).toBeEmpty();
    await expect(a.locator('#close-reader')).toBeInViewport({ratio:1});
    await expect(a.locator('#note')).toBeFocused();
    const selection = await a.locator('#note').evaluate(el=>el.value.slice(el.selectionStart,el.selectionEnd));
    assert.equal(selection,note);
    assert.equal((await game(a)).funds,16);
    await picture(a,label+'-conflict');
    await a.reload();
    assert.equal((await game(a)).draft,null);
    await prepare(a,3,selection);
    await a.keyboard.press('Escape');
    await expect(a.locator('#preview')).toBeFocused();
    await a.reload();
    assert.equal((await game(a)).draft.note,note);
    assert.equal((await game(a)).funds,16);
    checks.push({label,case:'refused stale confirmation, select text and re-enter by keyboard after reload'});

    await b.addInitScript(()=>{
      Object.defineProperty(window,'sessionStorage',{get(){throw new DOMException('Denied','SecurityError');}});
    });
    await b.goto(url('exchange'));
    await prepare(b,0,'in memory');
    await expect(b.locator('#reader-storage')).toBeVisible();
    await b.keyboard.press('Escape');
    await expect(b.locator('#storage-status')).toBeVisible();
    await press(b,'#lab > summary');
    await press(b,'#reset');
    assert.equal((await game(b)).draft.note,'in memory');
    await b.reload();
    orders(await game(b),[]);
    await b.goto(url('desk'));
    await expect(b.locator('#storage-status')).toBeVisible();
    await press(b,'#start');
    assert.equal((await desk(b)).job.id,1);
    await b.reload();
    assert.equal((await desk(b)).serial,0);
    assert.equal(await shared(a,deskKey),legacy);
    assert.equal(await shared(a,gameKey),null);
    assert.equal((await game(a)).draft.note,note);
    checks.push({label,case:'denied tab storage, no shared-store fallback or cross-tab loss'});
  } finally { await context.close(); }
}

try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const http = 'http://127.0.0.1:'+server.address().port+'/decisions/';
  const file = pathToFileURL(path.join(root,'decisions')).href+'/';
  for (const [mode,base] of [['http',http],['file',file]]) {
    for (const width of [320,1100]) {
      for (const lang of ['ru','en']) await exercise(mode,base,width,lang);
    }
  }
  assert.deepEqual(errors,[]);
  await writeFile(path.join(out,'tabs.json'),JSON.stringify({chromium:browser.version(),checks,errors},null,2)+'\n');
  console.log('Tab isolation passed',checks.length);
} finally {
  await browser.close();
  server.close();
}
