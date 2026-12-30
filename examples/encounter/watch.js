'use strict';
const byId = id => document.getElementById(id);
const ru = new URLSearchParams(location.search).get('lang') === 'ru';
const t = (en, russian) => ru ? russian : en;
document.documentElement.lang = t('en','ru');
const title = t('The Ash Gate','Зольные врата');
const labels = {
  ash:t('Ash','Пепел'), soot:t('Soot','Сажа'), moss:t('Moss','Мох'), flint:t('Flint','Кремень'),
  scout:t('Scout','Разведчик'), hammer:t('Hammer','Молот'), furnace:t('Furnace','Печь'),
  kite:t('Kite shield','Щит'), bow:t('Bow','Лук'), bell:t('Bell','Колокол'), spear:t('Spear','Копьё'),
  broken:t('Split shield','Щит расколот'),
  front:t('Front left','Слева впереди'), rear:t('Rear left','Слева сзади'), right:t('Front right','Справа впереди'),
  health:t('Health','Здоровье'), speed:t('Speed','Скорость'), reach:t('Reach','Дальность'), cost:t('Cost','Цена'),
  intent:t('Aim','Замах'), contact:t('Impact','Удар'), settled:t('After','Итог'), formation:t('Formation','Строй'),
  miss:t('Miss','Промах'), split:t('Split','Раскол'), hit:t('Hit','Урон'), revive:t('Revived','Возврат')
};
const stamp = `<svg class="stamp" aria-hidden="true" viewBox="0 0 42 46">
  <path d="M2 3L21 12L40 3L35 30L21 43L7 30Z" fill="#ffc36d" stroke="#1b1721" stroke-width="2"/>
  <path d="M8 13L21 20L34 13L29 27L21 25L12 27Z" fill="#171c26"/>
  <path d="M21 25L24 28L21 34L18 28Z" fill="#ac3e2e"/>
</svg>`;
const coin = '<span class="coin" aria-hidden="true"></span>';
document.title = title;
document.querySelector('header').innerHTML = ink.library + `
  <h1>${stamp} ${title}</h1>
  <span id="fiction">${t('Fictional silent exercise','Учебная сцена без звука')}</span>
  <nav>
    <button id="redraft" hidden>${t('Redraft','Новый наём')}</button>
    <button id="questions">${t('Questions','Вопросы')}</button>
    <a id="language" lang="${t('ru','en')}" href="index.html${ru ? '' : '?lang=ru'}">${t('Русский','English')}</a>
  </nav>`;
function stats(id, inspect=false) {
  return ['health','speed','reach','cost'].map(key =>
    `<span class="stat">${inspect && key === 'health' ? t('Max health','Максимум здоровья') : labels[key]}<b>${key === 'cost' ? coin : ''}${watch.recruits[id][key]}</b></span>`
  ).join('');
}

byId('draft').innerHTML = `
  <div class="brief">
    <h2>${t('Hire a captain','Выберите капитана')}</h2>
    <strong>${coin}${t('3 brass','3 монеты')}</strong>
  </div>
  <p>${t('Ash, Soot and Moss guard the gate. Hire Flint to replace Ash. Your captain wears the gold seal.',
    'Ворота охраняют Пепел, Сажа и Мох. Если нанять Кремня, он сменит Пепла. Золотая печать отмечает капитана.')}</p>
  <div id="offers">${Object.entries(watch.recruits).map(([id,r])=>`
    <button class="offer ${id}" id="hire-${id}">
      <span class="portrait">${ink.figure(id)}</span>
      <span class="name">${labels[id]}</span>
      <span class="gear">${labels[r.gear]}</span>
      ${stats(id)}
      <span class="hire">${t('Hire','Нанять')}</span>
    </button>`).join('')}</div>
  <p class="hint">${t('For the shield drill, hire Ash. You can try another captain at any time.',
    'Для упражнения со щитом выберите Пепла. Сменить капитана можно в любой момент.')}</p>`;
const preference = matchMedia('(prefers-reduced-motion: reduce)');
byId('encounter').innerHTML = `
  <div id="call" role="status" aria-atomic="true">
    <b id="phase"></b><span id="caption"></span><span id="next"></span>
  </div>
  <div id="court">
    <svg id="paths" aria-hidden="true"></svg>
    <div id="units"></div>
    <div id="panel" aria-hidden="true" hidden>${ink.figure('soot')}</div>
  </div>
  <div id="playback">
    <button id="play" class="primary"></button>
    <button id="previous">${t('Back','Назад')}</button>
    <button id="advance">${t('Step','Шаг')}</button>
    <button id="speed" aria-pressed="false">2×</button>
    <button id="restart">${t('Rewind','В начало')}</button>
    <span id="progress" aria-hidden="true">${'<i></i>'.repeat(watch.last)}</span>
  </div>
  <p class="hint">${t('Select a fighter to pause and inspect. Close to return. Play resumes only on command.',
    'Нажмите на бойца для паузы и осмотра. После возврата бой продолжится только по вашей команде.')}</p>
  <div id="options">
    <fieldset id="view"><legend>${t('Focus','Вид')}</legend>
      <button id="field" aria-pressed="true">${t('Field','Поле')}</button>
      <button id="roster" aria-pressed="false">${t('Roster','Список')}</button>
    </fieldset>
    <fieldset id="return"><legend>${t('Revival','Возвращение')}</legend>
      <button id="quiet" aria-pressed="true">${t('In place','На месте')}</button>
      <button id="illustrated" aria-pressed="false">${t('Illustrated','С портретом')}</button>
      <button id="failure" aria-pressed="false">${t('Broken example','Плохой пример')}</button>
    </fieldset>
    <fieldset><legend>${t('Display','Отображение')}</legend>
      <button id="reduced" aria-pressed="${preference.matches}">${t('Less motion','Без движения')}</button>
      <button id="unpainted" aria-pressed="false">${t('No art','Без рисунков')}</button>
    </fieldset>
  </div>
  <p class="hint" id="warning" hidden>${t('Intentional failure. The returning portrait hides the ranks. The front and rear fighters then trade places on screen only.',
    'Намеренная ошибка. Портрет закрывает строй. Затем бойцы меняются местами только на экране.')}</p>`;
byId('back').textContent = t('Back','Назад');

let current, timer = null;
const pressed = id => byId(id).getAttribute('aria-pressed') === 'true';
const setPressed = (id, value) => byId(id).setAttribute('aria-pressed',String(value));
const unit = id => byId('unit-' + id);
const gear = id => labels[id === 'ash' && current.split ? 'broken' : watch.recruits[id].gear];
const period = () => pressed('speed') ? 900 : 1800;
const running = () => timer !== null;

function story() {
  const ash = current.lead === 'ash';
  const lines = [
    t('Scout takes aim at Soot.','Разведчик целится в Сажу.'),
    t('Miss! Soot keeps all 4 health.','Промах! У Сажи по-прежнему 4 здоровья.'),
    t('Soot holds the rear with 4 health.','Сажа в заднем ряду. Здоровье 4.'),
    ash ? t('Hammer swings at Ash.','Молот занесён над Пеплом.') : t('Hammer swings at Flint.','Молот занесён над Кремнем.'),
    ash ? t('The shield takes 3 and splits.','Щит принимает 3 урона и раскалывается.') : t('Flint takes 3 damage.','Кремень теряет 3 здоровья.'),
    ash ? t('Ash still has 8 health. The shield is broken.','У Пепла всё ещё 8 здоровья. Щит расколот.') : t('Flint has 4 health left.','У Кремня осталось 4 здоровья.'),
    t('Furnace aims down the left column.','Печь целится в левый ряд.'),
    ash ? t('Ash and Soot each lose 4. Soot falls.','Пепел и Сажа теряют по 4. Сажа падает.') : t('Flint and Soot each lose 4. Both fall.','Кремень и Сажа теряют по 4. Оба падают.'),
    ash ? t('Ash stands at 4. Soot lies in the rear.','У Пепла осталось 4. Сажа лежит сзади.') : t('Both left positions are down.','Оба бойца слева повержены.'),
    t('Moss raises the bell for Soot.','Мох поднимает колокол для Сажи.'),
    t('The bell brings Soot back with 2 health.','Звон возвращает Сажу с 2 здоровья.'),
    ash ? t('Soot stands again. Ash keeps the split shield.','Сажа снова в строю. У Пепла расколот щит.') : t('Soot stands again. Flint stays down.','Сажа снова в строю. Кремень повержен.')
  ];
  return current.frame ? lines[current.frame - 1] :
    t(`Captain ${labels[current.pick]}. Brass left: ${current.purse}.`,`Капитан — ${labels[current.pick]}. Осталось монет: ${current.purse}.`);
}
function sockets(id) {
  return `<span class="sockets" aria-hidden="true">${[1,2,3,4,5].map(n=>
    `<i class="${id === 'soot' && n === 3 ? 'vacant' : ''}"></i>`).join('')}</span>`;
}
function mount(id) {
  const r = watch.recruits[id];
  const button = document.createElement('button');
  button.id = 'unit-' + id;
  button.className = 'unit ' + (r ? r.seat : id);
  button.innerHTML = `
    <span class="figure"></span>
    <span class="placard">
      <b>${id === current.pick ? stamp : ''}${labels[id]}${r ? '<span class="hp"></span>' : ''}</b>
      ${r ? `<span class="held"></span><span class="meter"></span>${sockets(id)}` : ''}
    </span>
    <strong class="delta" hidden></strong>`;
  button.onclick = () => inspect(id);
  byId('units').append(button);
}
function describe(id) {
  const r = watch.recruits[id];
  if (!r) return labels[id];
  return [
    labels[id], current.pick === id ? t('Captain','Капитан') : '',
    labels[r.seat], gear(id), labels.health + ' ' + current.hp[id] + '/' + r.health,
    id === 'soot' ? t('Socket 3 of 5 vacant','Из 5 ячеек пуста третья') : t('All 5 sockets filled','Все 5 ячеек заняты')
  ].filter(Boolean).join('. ');
}
function paintUnit(id) {
  const el = unit(id), r = watch.recruits[id];
  const down = current.hp[id] === 0;
  const show = current.phase === 'intent' || current.phase === 'contact';
  el.classList.toggle('source',show && current.actor === id);
  el.classList.toggle('target',show && current.targets.includes(id));
  el.classList.toggle('down',down);
  el.setAttribute('aria-label', t('Inspect ','Осмотр. ') + describe(id));
  if (r) {
    el.querySelector('.hp').textContent = current.hp[id] + '/' + r.health;
    el.querySelector('.held').textContent = gear(id);
    el.querySelector('.meter').style.setProperty('--level', current.hp[id] / r.health * 100 + '%');
  }
  const image = el.querySelector('.figure');
  const variant = id === 'ash' && current.split ? 'broken' : id;
  if (image.dataset.variant !== variant) {
    image.innerHTML = ink.figure(variant);
    image.dataset.variant = variant;
  }
  const delta = el.querySelector('.delta');
  delta.hidden = !(current.phase === 'contact' && current.targets.includes(id));
  if (!delta.hidden) {
    const change = current.history.find(entry => entry.id === id && entry.actor === current.actor);
    delta.textContent = change.change > 0 ? '+' + change.change :
      change.change < 0 ? '−' + -change.change : labels[change.result];
  }
}

function trace() {
  const paths = byId('paths');
  paths.replaceChildren();
  if (!current || !['intent','contact'].includes(current.phase)) return;
  const court = byId('court').getBoundingClientRect();
  const point = id => {
    const part = pressed('unpainted') ? '.placard' : '.figure';
    const rect = (pressed('roster') ? unit(id) : unit(id).querySelector(part)).getBoundingClientRect();
    const x = rect.left - court.left + rect.width / 2;
    const edge = x < court.width / 2 ? rect.right : rect.left;
    return {
      x:pressed('roster') ? edge - court.left : x,
      y:rect.top - court.top + rect.height / 2
    };
  };
  const from = point(current.actor);
  for (const id of current.targets) {
    const to = point(id);
    const mid = court.width * .5;
    const startY = !pressed('roster') && current.actor === 'furnace' ? to.y : from.y;
    const path = document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',`M${from.x},${from.y} C${mid},${startY} ${mid},${to.y} ${to.x},${to.y}`);
    paths.append(path);
  }
}
new ResizeObserver(trace).observe(byId('court'));

function paint() {
  const {frame, phase, event, next} = current;
  const court = byId('court');
  const lost = pressed('failure');
  court.dataset.frame = frame;
  court.dataset.phase = phase;
  court.classList.toggle('roster',pressed('roster'));
  court.classList.toggle('unpainted',pressed('unpainted'));
  court.classList.toggle('reduced',pressed('reduced'));
  court.classList.toggle('lost',lost && frame === 12);
  byId('warning').hidden = !lost;
  byId('panel').hidden = frame !== 11 || pressed('quiet') || pressed('unpainted');
  byId('panel').classList.toggle('failure',lost);
  byId('phase').textContent = lost && frame >= 11
    ? t('Broken example','Плохой пример')
    : (frame ? (event + 1) + '/4  ' : '') + labels[phase];
  byId('caption').textContent = story();
  byId('next').textContent = next ? t('Next: ','Далее: ') + labels[next] : '';
  [...byId('progress').children].forEach((tick,i) => tick.classList.toggle('lit',i < frame));
  for (const id of [...watch.actors.slice(0,3),...current.team]) paintUnit(id);
  byId('previous').setAttribute('aria-disabled',String(frame === 0));
  byId('advance').setAttribute('aria-disabled',String(frame === watch.last));
  byId('play').textContent = running() ? t('Pause','Пауза') : frame === watch.last ? t('Replay','Повтор') : t('Play','Пуск');
  court.classList.toggle('running',running());
  trace();
}

function pause() {
  clearTimeout(timer);
  timer = null;
  byId('court').classList.remove('running');
  if (current) byId('play').textContent = current.frame === watch.last ? t('Replay','Повтор') : t('Play','Пуск');
}
function move(frame, play=false) {
  pause();
  current = watch.snapshot(current.pick,frame);
  if (play && frame < watch.last) timer = setTimeout(() => move(frame+1,true),period());
  paint();
}
for (const id of Object.keys(watch.recruits)) byId('hire-' + id).onclick = () => {
  current = watch.snapshot(id,0);
  byId('units').replaceChildren();
  for (const name of [...watch.actors.slice(0,3),...current.team]) mount(name);
  byId('draft').hidden = true;
  byId('encounter').hidden = byId('redraft').hidden = false;
  paint();
  window.scrollTo(0,0);
  byId('play').focus({preventScroll:true});
  byId('play').scrollIntoView({block:'nearest'});
};
byId('redraft').onclick = () => {
  pause();
  const pick = current.pick;
  current = null;
  byId('draft').hidden = false;
  byId('encounter').hidden = byId('redraft').hidden = true;
  byId('hire-' + pick).focus();
};
byId('play').onclick = () => {
  if (running()) pause();
  else move(current.frame === watch.last ? 0 : current.frame,true);
};
byId('advance').onclick = () => { if (current.frame < watch.last) move(current.frame + 1); };
byId('previous').onclick = () => { if (current.frame) move(current.frame - 1); };
byId('restart').onclick = () => move(0);
document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });

for (const group of ['view','return']) {
  for (const button of byId(group).querySelectorAll('button')) button.onclick = () => {
    for (const option of byId(group).querySelectorAll('button')) setPressed(option.id, option === button);
    paint();
  };
}
for (const id of ['unpainted','reduced','speed']) byId(id).onclick = () => {
  setPressed(id,!pressed(id));
  if (id === 'speed' && running()) move(current.frame,true);
  else paint();
};
preference.addEventListener('change',() => {
  setPressed('reduced',preference.matches);
  if (current) paint();
});

function read(caller, heading, body) {
  pause();
  byId('reader-title').textContent = heading;
  byId('body').innerHTML = body;
  caller.focus({preventScroll:true});
  byId('reader').showModal();
  byId('reader').scrollTop = 0;
}
function inspect(id) {
  const history = current.history.filter(entry => entry.id === id || entry.actor === id);
  const items = history.map(e => `<li>${labels[e.actor]} / ${labels[e.id]}<br>
    ${labels[e.result]} ${e.change ? (e.change > 0 ? '+' : '') + e.change : ''}
    <strong>${labels.health} ${e.after}</strong></li>`);
  read(unit(id),labels[id],`
    ${pressed('unpainted') ? '' : ink.figure(id === 'ash' && current.split ? 'broken' : id)}
    <p>${describe(id)}</p>
    ${watch.recruits[id] ? stats(id,true) : ''}
    <h3>${t('Observed events','Прошедшие события')}</h3>
    ${items.length ? '<ol>'+items.join('')+'</ol>' : t('None yet.','Пока нет.')}`);
}
byId('questions').onclick = () => read(byId('questions'),t('After watching','После просмотра'),`
  <p>${t('Before giving hints, note the view, speed, motion, artwork and frame. Record each answer, uncertain guess and mistaken identity separately.',
    'До подсказок отметьте вид, скорость, движение, рисунки и кадр. Запишите каждый ответ, сомнение и случай путаницы отдельно.')}</p>
  <ol>
    <li>${t('Who was your captain? Which choice mattered later?','Кто был капитаном? Какое решение повлияло на бой?')}</li>
    <li>${t('Who acted on whom? What changed?','Кто на кого подействовал? Что изменилось?')}</li>
    <li>${t('Who fell? Who returned, and where?','Кто упал? Кто и где вернулся?')}</li>
    <li>${t('Where was the empty socket?','Где была пустая ячейка?')}</li>
  </ol>
  <h3>${t('Preference','Впечатление')}</h3>
  <p>${t('Which felt more like playing? Why? Neither is a valid answer. No responses are collected.',
    'Где было больше ощущения игры? Почему? Можно отвергнуть оба варианта. Ответы не собираются.')}</p>`);
