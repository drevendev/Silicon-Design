'use strict';
const inspect = t('Inspect archer','Осмотреть лучника');
const skip = t('Skip to result','Перейти к результату');
const claim = t('Claim 1 point','Получить очко');
const events = t('Event list','Журнал событий');
const score = t('Total 15','Счёт 15');
const result = t('Best shot 9 points. Previous shots 2 and 4.', 'Лучший выстрел 9 очков. Прошлые выстрелы 2 и 4.');
const mapTitle = t('Sight tree','Карта прицелов');
const nodes = [
  [t('Bow','Лук'), t('Starting equipment.','Начальное оружие.'), 0, 0],
  [t('Glass','Стекло'), t('Keep the aiming line visible until the arrow lands, even behind the long reeds on the eastern bank.',
    'Сохраняет линию прицеливания до попадания стрелы, даже когда траекторию закрывают высокие заросли камыша у восточного берега.'), 95, -71],
  [t('Cord','Тетива'), t('Hold an extra second.','Даёт лишнюю секунду.'), 95, 71],
  [t('Sun','Солнце'), t('See in glare.','Помогает при ярком свете.'), 213, -71],
  [t('Wind','Ветер'), t('See the drift.','Показывает снос.'), 213, 71],
];
document.querySelector('main').innerHTML = `
  <section id="round">
    <div class="row"><h2>${t('The last arrow','Последняя стрела')}</h2>
      <button id="side" aria-pressed="false">${t('Side score','Счёт сбоку')}</button></div>
    <div id="play">
      <div id="field">
        <svg aria-hidden="true" viewBox="0 0 840 340" preserveAspectRatio="xMidYMid slice">
          <rect width="840" height="340" fill="#ffce79"/>
          <circle cx="266" cy="134" r="95" fill="#fff1bc"/>
          <path fill="#d68550" d="M0 162L112 84 164 161 228 141 338 179 404 95 434 121 554 70 654 150 750 90 840 150V340H0Z"/>
          <path fill="#6b8876" d="M0 153L145 195 198 172 374 219 604 136 660 170 840 130V340H0Z"/>
          <path fill="#26545a" d="M0 190L220 259 490 230 605 209 840 170V340H0Z"/>
          <path fill="#16313a" d="M0 279Q330 207 840 294V340H0Z"/>
          <g fill="#16313a">${[15,69,125,195,665,748,820].map((x,i)=>
            `<path transform="translate(${x} ${130+i%3*35})" d="M0 0l38 124h-34v45h-9v-45h-31Z"/>`).join('')}</g>
          <path fill="none" stroke="#242c30" stroke-width="4" d="M352 60l9 5 10-7m8-18 9 5 9-7m-68 5 7 4 9-5"/>
        </svg>
        <button id="target" aria-label="${t('Shoot the final arrow','Последний выстрел')}">
          <span id="arrow" hidden>↙</span>
        </button>
        <b id="hit" hidden>+9</b>
      </div>
      <aside hidden id="tally" aria-label="${t('Score','Счёт')}">6</aside>
    </div>
    <div class="footer"><div class="row tools" id="actions"><button id="archer">${inspect}</button><button id="skip">${skip}</button></div>
    <div id="result" hidden>
      <h3 id="score" role="status">${score}</h3>
      <p>${result}</p><button class="primary" id="claim"><span>${claim}</span></button>
    </div></div>
  </section>
  ${sheet('inspect', t('Archer / Reed','Лучник / Тростник'),`
    <p>${t('Two shots. One arrow left.','Два выстрела. Осталась одна стрела.')}</p>
    <button id="events">${events}</button>
    <div id="log" hidden><p>${t('First 2, second 4.','Первый 2, второй 4.')}</p>
      <button id="finish">${skip}</button></div>`)}
  <section id="tree" hidden>
    <h2 tabindex="-1" id="treeTitle">${mapTitle}</h2>
    <div class="row tools">
      <button id="out" aria-label="${t('Zoom out','Отдалить')}">−</button>
      <button id="in" aria-label="${t('Zoom in','Приблизить')}">+</button>
      <button id="fit">${t('Overview','Обзор')}</button>
      <button id="history">${t('Last round','Итоги тура')}</button>
    </div>
    <div id="canvas" tabindex="0" role="group" aria-labelledby="treeTitle">
      <svg aria-hidden="true" id="edges"></svg>
      ${nodes.map(([title],i)=>`<button class="node" data-index="${i}" id="node${i}" ${i>2?'hidden':''}>${title}</button>`).join('')}
    </div>
    <div id="detail">
      <p id="description" aria-live="polite"></p>
      <button id="buy" class="primary"></button>
    </div>
  </section>
  ${sheet('report',score,`<p>${result}</p>`)}`;

let finished = false;
byId('archer').onclick = () => {
  byId('log').hidden = true;
  openSheet('inspect',byId('archer'));
};
byId('events').onclick = () => {
  byId('log').hidden = false;
  focusOn(byId('finish'));
};
byId('side').onclick = () => {
  const counter = byId('tally');
  counter.hidden = !counter.hidden;
  byId('side').setAttribute('aria-pressed',String(!counter.hidden));
};
function settle(inPlace) {
  byId('field').classList.add('settled');
  byId('tally').textContent = '15';
  byId('result').hidden = false;
  // A direct shot must not scroll the report under the pointer. Keyboard
  // users need a visible focus destination, even in a short window.
  if (inPlace) byId('claim').focus({preventScroll:true});
  else focusOn(byId('claim'));
}
function shoot(event) {
  if (finished) return;
  finished = true;
  if (byId('inspect').open) byId('inspect').close();
  byId('side').disabled = byId('target').disabled = true;
  byId('actions').hidden = true;
  byId('hit').hidden = byId('arrow').hidden = false;
  const direct = event.currentTarget === byId('target');
  const pointer = direct && event.detail > 0;
  if (direct && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setTimeout(() => settle(pointer),350);
  } else settle(pointer);
}
for (const id of ['target','finish','skip']) byId(id).onclick = shoot;
byId('claim').onclick = () => {
  byId('round').hidden = true;
  byId('tree').hidden = false;
  overview();
  focusOn(byId('treeTitle'));
};
byId('history').onclick = () => openSheet('report',byId('history'));

const canvas = byId('canvas');
const buttons = [...canvas.querySelectorAll('button')];
let selected = 0, owned = null, scale = 1, x = 0, y = 0;
function draw() {
  const cx = canvas.clientWidth/2, cy = canvas.clientHeight/2;
  const points = nodes.map(([, ,u,v]) => [cx+x+u*scale,cy+y+v*scale]);
  const paths = [];
  buttons.forEach((button,i) => {
    const [left,top] = points[i];
    button.style.left = left + 'px';
    button.style.top = top + 'px';
    button.setAttribute('aria-pressed',String(i===selected));
    if (i && !button.hidden) {
      const [a,b] = points[i<3?0:i-2];
      paths.push(`<path d="M${a} ${b} L${left} ${top}"/>`);
    }
  });
  byId('edges').innerHTML = paths.join('');
}
function describe() {
  byId('description').textContent = nodes[selected][0] + '. ' + nodes[selected][1];
  byId('buy').setAttribute('aria-disabled',String(!selected || owned !== null));
  byId('buy').textContent = !selected || selected === owned ? t('Equipped','Установлено') :
    owned === null ? t('Buy for 1 point','Купить за 1 очко') : t('No points left','Нет очков');
}
function reveal(i) {
  const [, ,u,v] = nodes[i];
  const dx = (canvas.clientWidth - buttons[i].offsetWidth)/2-5;
  const dy = (canvas.clientHeight - buttons[i].offsetHeight)/2-5;
  x = Math.max(-dx-u*scale,Math.min(x,dx-u*scale));
  y = Math.max(-dy-v*scale,Math.min(y,dy-v*scale));
  draw();
}
function overview() {
  scale = Math.min(1.35,(canvas.clientWidth-100)/(owned ? 213 : 95),(canvas.clientHeight-64)/142);
  x = -(owned ? 213 : 95)*scale/2;
  y = 0;
  draw();
  describe();
}
function zoom(change,u,v) {
  const next = Math.min(2.4,Math.max(Math.min(scale,.8),scale*change));
  x = u - (u-x)*next/scale;
  y = v - (v-y)*next/scale;
  scale = next;
  draw();
}
for (const id of ['in','out']) byId(id).onclick = () => {
  zoom(id==='in'?1.25:.8,x+nodes[selected][2]*scale,y+nodes[selected][3]*scale);
  reveal(selected);
};
byId('fit').onclick = overview;
byId('buy').onclick = () => {
  if (!selected || owned !== null) return;
  owned = selected;
  buttons[selected+2].hidden = false;
  describe();
  draw();
};
for (const [i,button] of buttons.entries()) {
  button.onfocus = () => { if (button.matches(':focus-visible')) reveal(i); };
  button.onclick = event => {
    if (event.detail && moved) return;
    selected = i;
    reveal(i);
    describe();
  };
}
window.addEventListener('resize',()=>{ if (!byId('tree').hidden) reveal(selected); });
canvas.onkeydown = e => {
  const step = {ArrowLeft:[25,0],ArrowRight:[-25,0],ArrowUp:[0,25],ArrowDown:[0,-25]}[e.key];
  if (!step) return;
  e.preventDefault();
  x += step[0]; y += step[1];
  if (e.target === canvas) draw();
  else reveal(buttons.indexOf(e.target));
};
const fingers = new Map();
let moved = false;
const span = ([a,b]) => Math.hypot(a.x-b.x,a.y-b.y);
canvas.onpointerdown = e => {
  if (!fingers.size) moved = false;
  e.target.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if (fingers.size>1) moved = true;
};
canvas.onpointermove = e => {
  const prev = fingers.get(e.pointerId);
  if (!prev) return;
  const dx = e.clientX-prev.x, dy = e.clientY-prev.y;
  if (!moved && Math.hypot(dx,dy)<5) return;
  moved = true;
  const before = [...fingers.values()];
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if (fingers.size===1) {
    x+=dx; y+=dy; draw();
  } else if (fingers.size===2 && span(before)>0) {
    const [a,b] = before, box = canvas.getBoundingClientRect();
    zoom(span([...fingers.values()])/span(before),
      (a.x+b.x-box.width)/2-box.left,(a.y+b.y-box.height)/2-box.top);
  }
};
canvas.onpointerup = canvas.onpointercancel = e => fingers.delete(e.pointerId);
