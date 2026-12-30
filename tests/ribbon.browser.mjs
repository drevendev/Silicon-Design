// Original silent clip. Check what is shown, without inferring what anyone read.
import {createRequire} from 'node:module';
import {mkdir, writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import {checkRenderedCopy} from '../tools/rendered-copy.mjs';

const {chromium,expect}=createRequire(import.meta.url)(process.env.SILICON_BROWSER_PACKAGE || '@playwright/test');
const out=path.resolve(process.argv[2] || '.test-ribbon');
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
const checks=[], errors=[];
const signs = [
  [['ash','gain'],['soot','gain']],
  [['ash','loss'],['soot','loss']],
  [['ash','gain'],['soot','loss']],
  [['moss','loss','gain']],
  []
];
const readings = [['5/8','3/4','2/3'],['7/8','4/4','2/3'],['5/8','3/4','2/3'],
  ['6/8','2/4','2/3'],['6/8','2/4','2/3'],['6/8','2/4','2/3']];
const breakdowns = [['5 → 7','3 → 4'],['7 → 6','6 → 5','4 → 3'],['5 → 6','3 → 2'],['2 → 1','1 → 2'],[]];

async function journey(width,lang) {
  const ru=lang==='ru', label=lang+'-'+width;
  const names=ru?{ash:'Пепел',soot:'Сажа',moss:'Мох'}:{ash:'Ash',soot:'Soot',moss:'Moss'};
  const page=await browser.newPage({viewport:{width,height:820}});
  page.setDefaultTimeout(5000);
  page.on('pageerror',e=>errors.push(label+' '+e.message));
  page.on('requestfailed',request=>errors.push(request.url()));
  await page.clock.install({time:new Date('2026-12-30T12:00:00Z')});
  await page.clock.pauseAt(new Date('2026-12-30T12:00:10Z'));
  await page.goto(new URL('../examples/signals/ribbon.html?lang='+lang,import.meta.url).href);
  const pick=selector=>page.locator(selector);
  const shot=name=>page.screenshot({path:path.join(out,label+'-'+name+'.jpg'),quality:90,fullPage:true});
  async function inspect(state) {
    await checkRenderedCopy(page,label+' '+state);
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('main, table, td, th, .target, .overhead')]
      .filter(el=>el.offsetWidth && el.scrollWidth>el.clientWidth+1)
      .map(el=>[el.className || el.id || el.tagName,el.scrollWidth,el.clientWidth]));
    assert.deepEqual(overflow,[],label+' '+state+' '+JSON.stringify(overflow));
  }
  const press=async id=>{await pick(id).press('Enter');await inspect(id);};
  const meters=async n=>assert.deepEqual((await pick('.meter').allTextContents()).map(s=>s.trim()),readings[n]);
  const hidden=async n=>{
    for(let i=n;i<5;i++){
      assert.equal(await pick('#effect-'+i).textContent(),'');
      assert.equal(await pick('#record-'+i).textContent(),'');
      await expect(pick('#read-'+i)).toBeHidden();
    }
    if(n<5) await expect(pick('#key')).toBeHidden();
  };
  await expect(pick('html')).toHaveAttribute('lang',lang);
  assert.equal(await pick('audio,video').count(),0);
  await inspect('opening');
  await shot('opening');
  for(let i=0;i<5;i++){
    await expect(pick('#court')).toHaveAttribute('data-phase','intent');
    await expect(pick('#row-'+i)).toHaveAttribute('aria-current','step');
    await meters(i);
    await hidden(i);
    const report = pick('#phase .announce');
    for (const [id] of signs[i]) await expect(report).toContainText(names[id]);
    assert.doesNotMatch(await pick('#phase').textContent(),/gain|loss|прибавка|потеря|[+−]\d/);
    if(i===1){
      assert.equal(await pick('#poisons .mark:first-child svg').count(),2);
      assert.equal(await pick('#poisons .pip').textContent(),'1');
    }
    await press('#step');
    await expect(pick('#court')).toHaveAttribute('data-phase','contact');
    await meters(i+1);
    await hidden(i+1);
    const effects=pick('#effect-'+i);
    const recipients=await effects.locator('.target').evaluateAll(nodes=>nodes.map(el=>[
      el.firstChild.textContent.trim(),...[...el.querySelectorAll('.mark')].map(mark=>mark.classList[1])]));
    assert.deepEqual(recipients,signs[i].map(([id,...kinds])=>[names[id],...kinds]));
    for(const [id,...kinds] of signs[i]) {
      const direction = kind => ru ? (kind==='gain'?'прибавка':'потеря') : kind;
      await expect(report).toContainText(names[id]+' '+kinds.map(direction).join(', '));
    }
    const marks=await effects.locator('.mark').evaluateAll(nodes=>nodes.map(el=>({
      named:!!el.getAttribute('aria-label'), width:el.querySelector('svg').getBoundingClientRect().width
    })));
    assert.ok(marks.length && marks.every(m=>m.named && m.width===16));
    if(i===1){
      assert.equal(await pick('#poisons .pip').textContent(),'0');
      const court=await pick('#court').boundingBox();
      const badge=await pick('#poisons').boundingBox();
      assert.ok(badge.x>=court.x && badge.x+badge.width<=court.x+court.width,JSON.stringify({badge,court}));
      // The scripted JS clock does not freeze CSS transforms. Seek both
      // endpoints so a faster renderer cannot hide a clipping regression.
      for (const fraction of [0,.5,1]){
        const flash=await pick('.burst').evaluate((node,progress)=>{
          const [motion]=node.getAnimations();
          motion.pause();
          motion.currentTime=motion.effect.getTiming().duration*progress;
          const {x,width}=node.getBoundingClientRect();
          return {x,width};
        },fraction);
        assert.ok(flash.x<court.x && flash.x+flash.width>court.x,JSON.stringify({fraction,flash,court}));
      }
      assert.equal(await pick('#party .gain').count(),0);
    }
    if(i===4) assert.equal(await effects.locator('.unknown').count(),1);
    const button='#read-'+i, detail='#record-'+i;
    await expect(pick(button)).toHaveAccessibleName(new RegExp(ru?'Разбор':'Read'));
    await expect(pick(detail)).toBeEmpty();
    await press(button);
    await expect(pick(button)).toHaveAttribute('aria-expanded','true');
    assert.deepEqual(await pick(detail+' li span:last-child').allTextContents(),breakdowns[i]);
    if(i===4) await expect(pick(detail)).toContainText(ru?'неизвестны':'No reliable');
    if(i===1 || i===3) await shot('contact-'+i);
    await press(button);
    await expect(pick(button)).toBeFocused();
    await press('#step');
    await meters(i+1);
    await expect(pick('#court')).toHaveAttribute('data-phase','after');
    assert.equal(await pick('#poisons,.burst').count(),0);
    if(i<4) await press('#step');
  }
  await press('#key summary');
  await page.clock.runFor(20);
  await expect(pick('#legend svg')).toHaveCount(3);
  await press('#rewind');
  await hidden(0);
  await press('#mono');
  await press('#dense');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(pick('#still')).toHaveAttribute('aria-pressed','true');
  assert.match(await pick('main').evaluate(el=>getComputedStyle(el).filter),/grayscale/);
  await press('#play');
  await page.clock.runFor(1200);
  await press('#read-0');
  await page.clock.runFor(3000);
  await meters(1);
  await expect(pick('#court')).toHaveAttribute('data-phase','contact');
  await press('#read-0');
  await press('#play');
  await page.clock.runFor(3600);
  await expect(pick('.burst')).toHaveCSS('animation-name','none');
  await press('#play');
  await page.clock.runFor(1800);
  await expect(pick('#poisons')).toBeVisible();
  await press('#play');
  await page.clock.runFor(12000);
  await expect(pick('#step')).toHaveAttribute('aria-disabled','true');
  await expect(pick('#play')).toHaveText(ru?'Пуск':'Play');
  await meters(5);
  await press('#key summary');
  await page.clock.runFor(20);
  await inspect('dense settled');
  await shot('dense');
  await press('#play');
  await hidden(0);
  await meters(0);
  await press('#rewind');
  checks.push({width,lang,events:5,phases:15});
  await page.close();
}

try {
  for (const width of [320,1100]) for(const lang of ['ru','en']) await journey(width,lang);
  assert.deepEqual(errors,[]);
  await writeFile(path.join(out,'ribbon.json'),JSON.stringify({chromium:browser.version(),checks,errors},null,2)+'\n');
  console.log('Ribbon passed',checks.length,'journeys');
} finally {
  await browser.close();
}
