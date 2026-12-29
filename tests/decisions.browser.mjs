// Actual Chromium input/render checks on original fixtures. No model or human study.
import {createServer} from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';import {pathToFileURL} from 'node:url';import {createRequire} from 'node:module';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),pw=process.env.SILICON_BROWSER_PACKAGE||'@playwright/test',{chromium}=require(pw),root=process.cwd(),out=path.resolve(process.argv[2]||'../decision-evidence');await fs.mkdir(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
  '.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg'};
const server=createServer(async(req,res)=>{
  try {
    const target=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
    if(!target.startsWith(root+path.sep))throw Error();
    const body=await fs.readFile(target);
    res.writeHead(200,{'Content-Type':mime[path.extname(target)]||'text/plain'});
    res.end(body);
  } catch {res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await chromium.launch(),context=await browser.newContext({viewport:{width:800,height:600},deviceScaleFactor:1,acceptDownloads:true}),page=await context.newPage(),checks=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
const record=(name,details)=>checks.push({name,details});
const go=async(file,w=800,h=600)=>{await page.setViewportSize({width:w,height:h});const [name,query]=file.split('?'),url=process.env.SILICON_FIXTURE_FILE_MODE?pathToFileURL(path.join(root,'examples/decisions',name)).href+(query?'?'+query:''):origin+'/examples/decisions/'+file;await page.goto(url);await page.evaluate(()=>document.fonts.ready);};
const reset=async()=>{await page.evaluate(()=>localStorage.clear());await page.reload();};
const shot=async name=>page.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:88,fullPage:true});
const fits=async()=>{const info=await page.evaluate(()=>({url:location.href,width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(x=>x.getBoundingClientRect().right>innerWidth+1||x.scrollWidth>x.clientWidth+2).map(x=>({tag:x.tagName,id:x.id,width:x.getBoundingClientRect().width,scroll:x.scrollWidth,client:x.clientWidth,text:x.textContent.slice(0,70)})).slice(0,8)}));if(info.scroll>info.width){await shot('overflow-diagnostic');await fs.writeFile(path.join(out,'overflow-diagnostic.json'),JSON.stringify(info,null,2));}assert.ok(info.scroll<=info.width,JSON.stringify(info));};
const choose=async(id='copy-0')=>{await page.locator('#inspect-'+id).click();await page.locator('#choose').click();};
const close=async()=>{await page.keyboard.press('Escape');await page.locator('dialog').waitFor({state:'hidden'});};
async function recovery(file, width, language) {
 const desk = file === 'desk', key = desk ? 'silicon-desk-1' : 'silicon-nightjar-1';
 await go(file+'.html?lang='+language,width,800);
 await reset();
 const original = await page.evaluate(({desk,key})=>{
   let state;
   if (desk) {
     state = {...Decisions.desk(), serial:1, attempts:[null]};
   } else {
     state = Decisions.game();
     for (const type of ['choose','preview','commit']) state = Decisions.command(state,{type,id:'copy-0'}).state;
     state.accepted[0].copy.id = state.accepted[0].fact.id = 'missing';
   }
   const raw = JSON.stringify(state);
   localStorage.setItem(key,raw);
   return raw;
 },{desk,key});
 await page.reload();
 const status = page.locator('#storage-status');
 assert.match(await status.innerText(), language === 'ru' ? /прочитать/ : /unreadable/i);
 if (desk) {
   await page.locator('#start').click();
   assert.equal(await page.evaluate(()=>deskQA.state().job.id),1);
   assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),original);
 } else {
   assert.equal(await page.locator('#raw').textContent(),original);
   assert.equal(await page.locator('#hang').isDisabled(),true);
   await choose();
   assert.equal(await page.evaluate(k=>localStorage.getItem(k+'-original'),key),original);
   await page.reload();
   assert.equal(await page.locator('#raw').textContent(),original);
   assert.match(await page.locator('#recovery-title').innerText(), language === 'ru' ? /прочитать/ : /cannot be read/);
 }
 await fits();
 await shot(file+'-recovery-'+width);
 await page.locator('#lab summary').first().click();
 await Promise.all([page.waitForEvent('load'),page.locator('#reset').click()]);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),key),null);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k+'-original'),key),null);
 assert.equal(await status.isVisible(),false);
 const denied = await context.newPage();
 denied.on('pageerror',e=>errors.push(e.message));
 await denied.addInitScript(()=>{
   Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Denied','SecurityError');}});
 });
 await denied.setViewportSize({width,height:800});
 await denied.goto(page.url());
 assert.match(await denied.locator('#storage-status').innerText(),language==='ru'?/недоступно/:/unavailable/);
 if (desk) await denied.locator('#start').click();
 else {
   await denied.locator('#inspect-copy-0').click();
   await denied.locator('#choose').click();
 }
 await denied.locator('#lab summary').first().click();
 await denied.locator('#reset').click();
 assert.match(await denied.locator('#storage-status').innerText(),language==='ru'?/сброс/:/reset/);
 assert.equal(await denied.evaluate(isDesk=>isDesk?deskQA.state().job.id===1:exchangeQA.state().draft.id==='copy-0',desk),true);
 await denied.close();
}
try{
 if(!process.env.SILICON_FIXTURE_FILE_MODE) {
   assert.equal((await context.request.get(origin+'/missing-fixture.webp')).status(),404);
   assert.equal((await context.request.get(origin+'/examples/decisions/reeds.svg')).headers()['content-type'],'image/svg+xml');
 }
 for(const [width,language] of [[320,'ru'],[1100,'en']]) {
   for(const file of ['exchange','desk']) await recovery(file,width,language);
 }
 record('recovery of malformed records','Both fixtures reject invalid nested records, retain exact originals until explicit reset, and report a denied storage getter or reset while preserving the active session at 320 RU and 1100 EN.');
 await go('exchange.html');await reset();await fits();assert.equal(await page.locator('.offer').count(),5);assert.ok((await page.locator('.offers').boundingBox()).y+(await page.locator('.offers').boundingBox()).height<600);await shot('exchange-800');
 await choose();await page.locator('#preview').click();await page.locator('#note').fill('Ёжик — retain this exact note');await close();assert.equal(await page.evaluate(()=>exchangeQA.state().funds),30);assert.equal(await page.evaluate(()=>document.activeElement.id),'preview');assert.equal(await page.evaluate(()=>exchangeQA.state().draft.note),'Ёжик — retain this exact note');await page.reload();assert.match(await page.locator('#guide').textContent(),/ready to preview/);await page.locator('#preview').click();await page.evaluate(()=>exchangeQA.send({type:'stock',id:'copy-0',stock:0}));await page.locator('#confirm').click();assert.match(await page.locator('#refusal').textContent(),/nothing charged/);assert.equal(await page.evaluate(()=>exchangeQA.state().accepted.length),0);await shot('stale-refusal');await close();record('draft/refusal/reload','Native edit, Escape and preview focus; exact note survives reload. Changed stock refuses with 30 tokens and no result.');
 await reset();await choose();await page.locator('#preview').click();await page.locator('#confirm').click();assert.equal(await page.evaluate(()=>exchangeQA.state().funds),24);assert.equal(await page.evaluate(()=>exchangeQA.state().hung.length),0);await page.reload();assert.equal(await page.evaluate(()=>exchangeQA.effects()),0);assert.match(await page.locator('#guide').textContent(),/ready.*Hang/);await page.locator('#hang').click();assert.equal(await page.evaluate(()=>exchangeQA.state().hung.length),1);assert.equal(await page.evaluate(()=>exchangeQA.state().offers[0].remaining),1);await page.locator('#lab').locator('summary').first().click();await page.locator('#rerender').click();assert.equal(await page.evaluate(()=>exchangeQA.effects()),1);await page.locator('#skip').click();await page.reload();assert.match(await page.locator('#guide').textContent(),/skipped/);record('accepted event and required choice','One charge, no automatic hanging, durable unmet guide, one physical use consumed; reload/render do not replay feedback; explicit skip persists.');
 await reset();for(const [mode,width,language] of [['flow',800,'en'],['fixed',800,'en'],['flow',320,'ru'],['fixed',320,'ru']]){await page.setViewportSize({width,height:700});await page.locator('#lang').selectOption(language);await page.locator('#lab').locator('summary').first().click();await page.locator('#layout').selectOption(mode);await page.locator('#hint-toggle').click();const button=page.locator('#inspect-copy-1');await button.scrollIntoViewIfNeeded();const rect=()=>button.evaluate(x=>{const b=x.getBoundingClientRect();return {x:b.x+scrollX,y:b.y+scrollY,width:b.width,height:b.height};});const a=await rect();await button.hover();await page.waitForTimeout(250);const b=await rect();assert.deepEqual(a,b);for(const x of [3,a.width-3]){await button.click({position:{x,y:a.height/2}});assert.match(await page.locator('#reader-rule').textContent(),language==='ru'?/Редакция 1/:/Revision 1/);assert.match(await page.locator('#reader-rule').textContent(),language==='ru'?/экземпляра: 1/:/1 use remaining/);await close();assert.equal(await page.evaluate(()=>document.activeElement.id),'inspect-copy-1');}
 await choose('copy-1');await page.locator('#preview').click();await page.locator('#confirm').click();await page.locator('#hang').click();assert.equal(await page.evaluate(()=>exchangeQA.state().hung.length),1);await reset();}
 record('stationary native targets and changing action layout','Both native edge clicks open exact legacy physical copy after artwork hover. With coaching shown, unforced Preview/Confirm/Hang work in flow and fixed modes; Escape returns to mounted caller.');
 await reset();await choose('copy-1');await page.locator('#preview').click();await page.locator('#confirm').click();await page.locator('#lab').locator('summary').first().click();await page.locator('#lab details summary').click();await page.locator('#accepted-copy-1').click();await page.evaluate(()=>{document.getElementById('lang').value='ru';document.getElementById('lang').dispatchEvent(new Event('change'));});assert.match(await page.locator('#reader-rule').textContent(),/Редакция 1/);await close();assert.equal(await page.evaluate(()=>document.activeElement.id),'accepted-copy-1');assert.equal(await page.evaluate(()=>exchangeQA.state().accepted[0].copy.id),'copy-1');record('exact Inspect return across locale','An accepted physical legacy copy keeps its choice and revision while locale changes; native Escape restores its still-mounted history button.');
 await reset();await page.evaluate(()=>localStorage.setItem('silicon-nightjar-1','{"format":1,"offers":[],"accepted":[]}'));await page.reload();assert.equal(await page.locator('#recovery').isVisible(),true);assert.match(await page.locator('#raw').textContent(),/offers/);await page.locator('#deny-download').click();assert.match(await page.locator('#download-status').textContent(),/blocked/);const download=page.waitForEvent('download');await page.locator('#diagnostic').click();const d=await download;await d.saveAs(path.join(out,'diagnostic.txt'));assert.equal(await fs.readFile(path.join(out,'diagnostic.txt'),'utf8'),await page.locator('#raw').textContent());await shot('recovery');await choose();await page.reload();assert.match(await page.locator('#raw').textContent(),/offers/);assert.ok(await page.evaluate(()=>exchangeQA.state().draft));await reset();await page.locator('#lab').locator('summary').first().click();await page.locator('#deny').check();await choose();assert.match(await page.locator('#storage-status').textContent(),/saving is unavailable/);assert.ok(await page.evaluate(()=>exchangeQA.state().draft));record('recovery and denied storage','Malformed structured original renders intact. Simulated blocked download preserves it; an actual browser download has exact bytes. UI only claims requested transport. Denied storage preserves current draft with failure status.');
 for(const variant of ['plain','engraved','luminous']){await go('exchange-'+variant+'.html',800,600);await reset();await fits();await page.locator('#lang').focus();await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'inspect-copy-0');assert.equal(await page.locator('#inspect-copy-0').evaluate(x=>getComputedStyle(x).outlineWidth),'3px');await shot('material-'+variant+'-800');await choose();await page.locator('#preview').click();await page.locator('#confirm').click();assert.equal(await page.evaluate(()=>exchangeQA.state().funds),24);await go('exchange-'+variant+'.html?lang=ru',320,700);await fits();await shot('material-'+variant+'-320');}
 record('complete material artifacts','All three inline HTML files operate with identical state/costs; keyboard focus actually set before capture. Matched 800 and 320 CSS px/RU captures retained.');
 await go('desk.html');await reset();await page.locator('#start').click();await page.locator('#workspace-B').click();assert.match(await page.locator('#ownership').textContent(),/belongs to A/);assert.equal(await page.locator('#start').isDisabled(),true);await page.reload();assert.equal(await page.evaluate(()=>deskQA.state().job.stage),'preparing');await page.locator('#lab summary').click();for(let i=0;i<4;i++)await page.locator('#advance').click();assert.equal(await page.evaluate(()=>deskQA.state().attempts[0].workspace),'A');assert.equal(await page.evaluate(()=>deskQA.state().scheduling),false);await page.locator('#notice-1').click();assert.match(await page.locator('#reader-title').textContent(),/1 \/ A/);await close();assert.equal(await page.evaluate(()=>document.activeElement.id),'notice-1');await page.locator('.notice .dismiss').click();await page.locator('#scenario').selectOption('save_error');await page.locator('#start').click();for(let i=0;i<4;i++)await page.locator('#advance').click();assert.equal(await page.locator('#notice-1').isVisible(),false);assert.equal(await page.locator('#notice-2').isVisible(),true);await page.reload();assert.equal(await page.locator('#notice-1').isVisible(),false);await shot('desk-outcomes');record('workspace/stages/exact outcome/resume','A owns work while B is selected; command unavailable with reason. Stage resumes after reload. Manual completion leaves scheduling paused. Exact notice opens A/1 and restores focus; dismissed notice stays dismissed when new save-failed attempt appears.');
 await reset();await page.locator('#start').click();await page.locator('#pause').click();assert.equal(await page.evaluate(()=>deskQA.state().job.stage),'stopping');await page.locator('#lab summary').click();await page.locator('#advance').click();assert.equal(await page.evaluate(()=>deskQA.state().attempts.length),0);await page.locator('#ack').click();await page.locator('#advance').click();assert.equal(await page.evaluate(()=>deskQA.state().attempts.length),1);assert.equal(await page.evaluate(()=>deskQA.state().attempts[0].result),'stopped');await page.locator('#check').click();await page.locator('#config').click();await page.locator('#checked').click();assert.equal(await page.evaluate(()=>deskQA.state().ready),false);await page.locator('#check').click();await page.locator('#checked').click();assert.equal(await page.evaluate(()=>deskQA.state().ready),true);
 for(const scenario of ['no_inputs','no_match','incompatible','draft','processing_error','save_error']){await page.locator('#scenario').selectOption(scenario);await page.locator('#start').click();for(let i=0;i<4;i++)await page.locator('#advance').click();assert.equal(await page.evaluate(()=>deskQA.state().attempts.at(-1).result),scenario);}record('stop/late replies/outcome distinctions/readiness','Stopping waits for acknowledgement; late duplicate creates no result. Changed configuration rejects pending success; a current check succeeds. All six adverse outcomes retain distinct data/copy.');
 const opener = await page.locator('#notices article:visible button[id]').first().getAttribute('id');
 await page.locator('#'+opener).click();
 const deskFocus = await page.evaluate(async () => {
   const reader = document.getElementById('reader');
   const closed = new Promise(resolve=>reader.addEventListener('close',resolve,{once:true}));
   document.getElementById('close-reader').click();
   const restored = document.activeElement.id;
   document.getElementById('start').focus();
   await closed;
   return [restored,document.activeElement.id];
 });
 assert.deepEqual(deskFocus,[opener,'start']);
 record('desk focus after modal return','The opener receives focus immediately and the next focus move survives the delayed close event.');
 await go('controls.html',800,700);await page.locator('#source').fill('Ёжик / йод / 🕯️ / exact source');await page.locator('#kind').focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');assert.match(await page.locator('#kind').inputValue(),/Compact preview/);await page.locator('#check').focus();await page.keyboard.press('Space');assert.equal(await page.locator('#check').isChecked(),true);await page.locator('#ordinary').click();assert.equal(await page.locator('#dialog-record').textContent(),'Ёжик / йод / 🕯️ / exact source');await close();assert.equal(await page.evaluate(()=>document.activeElement.id),'ordinary');await page.locator('#compact').focus();
 await page.keyboard.press('Enter');assert.equal(await page.locator('#preference').isVisible(),true);const glyph=await page.locator('#compact').boundingBox();assert.equal(glyph.width,44);assert.equal(glyph.height,44);await page.locator('#error-toggle').click();await shot('controls-error-800');

 // Move focus before the queued close event fires, independent of runner speed.
 await page.locator('#ordinary').click();
 const focusAfterClose=await page.evaluate(async () => {
   const reader=document.getElementById('reader');
   const closed=new Promise(resolve=>reader.addEventListener('close',resolve,{once:true}));
   document.getElementById('close-reader').click();
   const restored=document.activeElement.id;
   document.getElementById('compact').focus();
   await closed;
   return {restored,next:document.activeElement.id};
 });
 assert.deepEqual(focusAfterClose,{restored:'ordinary',next:'compact'});
 await page.keyboard.press('Enter');
 assert.equal(await page.locator('#preference').isVisible(),false);
 assert.equal(await page.locator('#compact').getAttribute('aria-expanded'),'false');
 assert.equal(await page.locator('#reader').isVisible(),false);
 record('focus after dialog return','After Return restores the opener, moving focus immediately survives the queued close event. Enter collapses the preference without reopening the record.');
 for(const file of ['exchange.html?lang=ru','desk.html?lang=ru','controls.html'])for(const w of [1280,640,320]){await go(file,w,900);await fits();await shot(file.split('.')[0]+'-'+w);}
 await go('controls.html',390,844);await page.addStyleTag({content:':root{font-size:200%}'});assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize),'32px');await fits();await page.locator('#ordinary').click();await close();await shot('controls-text200');await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});assert.equal(await page.evaluate(()=>matchMedia('(forced-colors:active)').matches),true);await page.locator('#compact').click();assert.equal(await page.locator('#preference').isVisible(),true);await shot('controls-forced');
 await go('exchange.html');await reset();await choose();await page.locator('#preview').click();await page.locator('#confirm').click();assert.equal(await page.locator('#path').evaluate(x=>getComputedStyle(x).animationName),'none');await page.locator('#hang').click();assert.equal(await page.evaluate(()=>exchangeQA.state().funds),24);assert.equal(await page.evaluate(()=>exchangeQA.state().hung.length),1);await page.emulateMedia({forcedColors:'none',reducedMotion:'no-preference'});await reset();await page.locator('#settings-label').click();await page.locator('#motion').uncheck();await choose();await page.locator('#preview').click();await page.locator('#confirm').click();assert.equal(await page.locator('#path').evaluate(x=>getComputedStyle(x).animationName),'none');assert.equal(await page.evaluate(()=>exchangeQA.state().funds),24);record('native controls/reflow/text/motion/forced colors','Real select arrows/Enter, checkbox Space, editor entry, dialog Escape/return and glyph Enter. All pages at 1280/640/320; CSS text enlargement measured 32px separately from zoom. Running forced-colors and reduced-motion emulation; semantic outcomes unchanged and animation none; explicit Motion off also preserves the purchase. Physical devices/AT/actual browser zoom not observed.');
 await go('exchange.html');await reset();await choose();
 const pairs=await page.evaluate(()=>{
  const style=x=>getComputedStyle(x),rgb=v=>v.match(/[\d.]+/g).slice(0,3).map(Number),lum=v=>rgb(v).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4;}).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0),rows=[];
  const add=(name,foreground,background,minimum)=>{const a=lum(foreground),b=lum(background);rows.push({name,foreground,background,minimum,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)});};
  const base=style(document.documentElement).backgroundColor,card=document.querySelector('.offer'),stop=style(card).backgroundImage.match(/rgb\([^)]*\)/)[0];
  add('body',style(document.body).color,base,4.5);add('offer supporting text against lightest gradient endpoint',style(card.querySelector('.effect')).color,stop,4.5);add('offer price against lightest gradient endpoint',style(card.querySelector('.price')).color,stop,4.5);
  const primary=document.getElementById('preview');add('enabled primary',style(primary).color,style(primary).backgroundColor,4.5);add('error',style(document.getElementById('storage-status')).color,base,4.5);
  for(const [i,offer] of [...document.querySelectorAll('.offer')].entries())add('vector outline '+i,style(offer.querySelector('svg g')).stroke,stop,3);
  return rows;
 });for(const pair of pairs)assert.ok(pair.ratio>=pair.minimum,JSON.stringify(pair));await fs.writeFile(path.join(out,'resolved-pairs.json'),JSON.stringify({scope:'Actual computed text/control/vector colours. Gradient endpoint is a conservative declared substrate, not a painted-pixel measurement. Disabled opacity, every gradient pixel and forced-colours system mappings are not certified.',pairs},null,2)+'\n');record('resolved role pairs','Ten scoped unrounded foreground/substrate checks, including actual SVG stroke inheritance and gradient endpoint; separate from pixel inspection and compliance.');
 // Two pages read the same initial state. B must not silently replace A's later save.
 for (const file of ['exchange.html','desk.html']) {
   await go(file);
   await reset();
   const stale=await context.newPage();
   stale.on('pageerror',e=>errors.push(e.message));
   try {
     await stale.goto(page.url()+'?lang=ru');
     if (file==='exchange.html') {
       await choose();
       await page.click('#preview');
       await page.click('#confirm');
       await stale.click('#inspect-copy-1');
       await stale.click('#choose');
       assert.equal(await stale.evaluate(()=>exchangeQA.state().draft.id),'copy-1');
     } else {
       await page.click('#start');
       await stale.click('#workspace-B');
       assert.equal(await stale.evaluate(()=>deskQA.state().selected),'B');
     }
     assert.match(await stale.innerText('#storage-status'),/изменены в другой вкладке/);
     await stale.locator('#lab > summary').click();
     await stale.click('#reset');
     assert.match(await stale.innerText('#storage-status'),/изменены в другой вкладке/);
     await page.reload();
     if (file==='exchange.html') {
       const saved=await page.evaluate(()=>exchangeQA.state());
       assert.equal(saved.funds,24);
       assert.equal(saved.accepted[0].copy.id,'copy-0');
       assert.equal(saved.hung.length,0);
     } else {
       assert.equal(await page.evaluate(()=>deskQA.state().job.workspace),'A');
     }
   } finally { await stale.close(); }
 }
 record('sequential edits in two tabs','Stale edits and resets preserve a newer order and a desk job. Simultaneous writes are outside this check.');
 assert.deepEqual(errors,[]);
 const hashes={};for(const f of ['model.js','exchange.html','exchange.js','desk.html','desk.js','controls.html','decisions.css','exchange-plain.html','exchange-engraved.html','exchange-luminous.html'])hashes[f]=createHash('sha256').update(await fs.readFile(path.join(root,'examples/decisions',f))).digest('hex');
 await fs.writeFile(path.join(out,'browser.json'),JSON.stringify({date:new Date().toISOString().slice(0,10),environment:{platform:process.platform,node:process.version,chromium:browser.version(),transport:process.env.SILICON_FIXTURE_FILE_MODE?'file URLs':'loopback HTTP',dpr:1,scale:'100% default browser scale; viewport resize; separately measured CSS text 200%'},checks,source_sha256:hashes,page_errors:errors,untested:['actual browser zoom','native devices/touch/controller','screen reader/AT','audio/listening','human preference/comprehension/attachment','fresh model generation/activation/cost']},null,2)+'\n');console.log(JSON.stringify({passed:checks.length,output:out}));
}finally{await browser.close();server.close();}
