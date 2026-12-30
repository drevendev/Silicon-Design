'use strict';
const saveKey='silicon.night-watch.v1';
const initial={level:0,hits:0,shards:0,coins:0};
const prices=[2,3];
const paid=[0,2,5];
function loadWatch(){
  try {
    const saved=JSON.parse(sessionStorage.getItem(saveKey));
    if (saved && Object.keys(initial).every(key=>Number.isSafeInteger(saved[key]) && saved[key]>=0)
        && saved.level<=2 && saved.shards<=saved.hits
        && saved.coins===saved.hits+saved.shards*2-paid[saved.level]) return saved;
  } catch { byId('storage').hidden=false; }
  return {...initial};
}
const watch=loadWatch();
const flash=byId('flash'), bonus=byId('catch'), buy=byId('buy'), pause=byId('pause');
const icons={
  shards:'M10 0l6 5-4 3 6 1-8 11L1 9z',
  hits:'M10 0l2 5 6-3-3 6 5 2-5 2 3 6-6-3-2 5-2-5-6 3 3-6-5-2 5-2-3-6 6 3z',
  coins:'M10 1a9 9 0 1 1 0 18 9 9 0 1 1 0-18M8 5v10h4V5z'
};
const names={shards:t('Shards','Осколки'), hits:t('Hits','Удары'),coins:t('Coins','Монеты')};
function icon(key){
  return '<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+icons[key]+'"/></svg>';
}
function line(values,example=false){
  return Object.keys(icons).map(key=>'<span>'+icon(key)+'<span class="term">'+names[key]+'</span> <b'+
    (example?'':' id="'+key+'"')+'>'+values[key]+'</b></span>').join(' ');
}
const sample={shards:3,hits:7,coins:13};
byId('sizes').innerHTML=[14,16,18].map(size=>'<p style="font-size:'+size+'px">'+
  '<small>'+size+' px</small>'+line(sample,true)+'</p>').join('');
document.querySelector('.floats').innerHTML=icon('hits')+icon('coins');
const lifetime=6000;
let remaining=0, pulse=0, finale=0, paused=false, finished=false;
let last=performance.now();
function tell(text){byId('message').textContent=text;}

function refresh(){
  try{ sessionStorage.setItem(saveKey,JSON.stringify(watch)); }
  catch{ byId('storage').hidden=false; }
  const level=watch.level;
  byId('bay').classList.toggle('long',level>0);
  byId('bay').classList.toggle('split',level>1);
  byId('score').innerHTML=line(watch);
  byId('fittings').textContent=[
    t('Near post only. Fit a brass ring to reach the far post.','Ближний пост. Кольцо продлит луч до дальнего.'),
    t('Long lens fitted. Add a fork to light the side channel.','Дальняя линза на месте. Разветвитель добавит боковой луч.'),
    t('Long lens and splitter fitted. Keep signalling or begin your watch.','Линза и разветвитель на месте. Давайте сигналы или начните вахту.')
  ][level];
  buy.textContent=level===2?t('Start the night watch','Начать ночную вахту'):
    [t('Long lens','Дальняя линза'),t('Splitter','Разветвитель')][level]+' ('+prices[level]+t(' coins)',' монеты)');
  controls();
}
function controls(){
  flash.disabled=paused || finished || finale>0;
  buy.disabled=flash.disabled || (watch.level<2 && watch.coins<prices[watch.level]);
  bonus.disabled=flash.disabled || !remaining;
  pause.disabled=finished;
  pause.textContent=paused?t('Resume','Продолжить'):t('Pause','Пауза');
}
function light(count){
  for(const row of ['beams','posts']) {
    [...byId(row).children].forEach((el,i)=>el.classList.toggle('lit',i<count));
  }
}
function renderTime(){
  byId('drop').hidden=!remaining;
  byId('seconds').textContent=remaining ? Math.ceil(remaining/1000)+t(' s',' с') : '';
  if (remaining){
    const ratio=remaining/lifetime;
    const still=document.body.classList.contains('still');
    byId('timer').setAttribute('stroke-dasharray',(still?Math.ceil(ratio*6)/6:ratio)*100+' 100');
    byId('drop').style.top=(still ? 18 : 4+56*(1-ratio))+'%';
    document.querySelectorAll('.floats svg').forEach((svg,i)=>{
      svg.style.transform=still?'none':'translateY('+Math.sin(7*ratio+i*2)*22+'px)';
    });
  }
  flash.classList.toggle('pulse',pulse>0);
}
function tick(){
  const now=performance.now();
  const elapsed=now-last;
  last=now;
  if (paused || !(remaining || pulse || finale)) return;
  if (remaining){
    remaining=Math.max(0,remaining-elapsed);
    if (!remaining){
      const returnFocus=document.activeElement===bonus;
      controls();
      tell(t('Shard gone. Flash again.','Осколок исчез. Дайте сигнал.'));
      if (returnFocus) flash.focus();
    }
  }
  pulse=Math.max(0,pulse-elapsed);
  if(finale){
    finale=Math.max(0,finale-elapsed);
    light(finale>1600?1:finale>800?2:3);
    if(!finale){
      finished=true;
      controls();
      byId('result').hidden=false;
      byId('final').textContent=t('Three posts lit. Signals before the watch','Горят три огня. Сигналов до вахты')+' — '+watch.hits;
      tell(t('Watch complete.','Вахта окончена.'));
      byId('result').querySelector('h2').focus({preventScroll:true});
      byId('result').scrollIntoView({block:'end'});
    }
  }
  renderTime();
}
function togglePause(){
  tick();
  if (finished) return;
  paused=!paused;
  controls();
  (paused || finale ? pause : flash).focus();
}
pause.onclick=togglePause;
document.addEventListener('visibilitychange',()=>{
  if (document.hidden && !paused && (remaining || finale)) togglePause();
});
flash.onclick=()=>{
  tick();
  watch.hits++;
  watch.coins++;
  remaining=lifetime;
  pulse=320;
  light(watch.level+1);
  tell([t('Near post','Ближний пост'),t('Near and far posts','Ближний и дальний'),t('All three posts','Все три поста')][watch.level]+t('. +1 coin.','. +1 монета.'));
  refresh();
  renderTime();
};
bonus.onclick=()=>{
  tick();
  if (!remaining) return;
  watch.shards++;
  watch.coins+=2;
  remaining=0;
  tell(t('Shard caught. +2 coins.','Осколок пойман. +2 монеты.'));
  refresh();
  renderTime();
  flash.focus();
};
function startFinale(){
  last=performance.now();
  remaining=pulse=0;
  finale=2400;
  finished=false;
  byId('shop').hidden=byId('result').hidden=true;
  light(1);
  controls();
  renderTime();
  tell(t('Night watch in progress.','Идёт ночная вахта.'));
  pause.focus();
}
buy.onclick=()=>{
  if (watch.level===2) return startFinale();
  watch.coins-=prices[watch.level];
  watch.level++;
  tell(watch.level===1?t('Ring fitted. Try the far post.','Кольцо на месте. Зажгите дальний пост.'):
    t('Fork fitted. Try both beams.','Разветвитель на месте. Испытайте оба луча.'));
  refresh();
  flash.focus();
};
byId('replay').onclick=startFinale;
byId('return').onclick=()=>{
  finished=false;
  byId('result').hidden=true;
  byId('shop').hidden=false;
  controls();
  tell(t('Ready to signal.','Фонарь готов.'));
  flash.focus();
};
refresh();
tell(t('Flash for a coin. Catch a shard for two.','Сигнал даёт монету. Осколок даёт две.'));
setInterval(tick,50);
