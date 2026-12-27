'use strict';
const ore = t('Ore','Руда');
const names = [t('Lens','Линза'), t('Prism','Призма')];
const stage = [t('Choose','Выбрать'), t('Cast','Отлить'), t('Collect','Забрать')];
const counts = [
  [t('Zero','Ноль'),0,0], [t('One short','Не хватает 1'),2,0],
  [t('Enough','Хватает'),3,0], [t('Reserved','Резерв'),4,2],
  [t('Unknown','Неизвестно'),null,0], [t('Long','Много'),12345678,0],
  [t('Bin full','Нет места'),3,0,true]
];
const guide = t('Stock book','Склад');
const stockChoices = counts.map(([label],i) => `<button data-stock="${i}">${label}</button>`).join('');
const address = key => t('Line ', 'Линия ') + key + ', ' + t('slot 2','место 2');
const choice = t('Choose a part','Выбор детали');
const clear = t('Clear','Очистить');
const more = t('Time calculation','Расчёт времени');
const tip = t('Polishing cuts two seconds from the next cast.', 'Шлифовка ускорит следующую отливку на две секунды.');
const inventory = t('On hand','В наличии');
const free = t('Available','Свободно');
const reserved = t('Reserved','Резерв');
const full = t('Make room','Освободить место');
const stateNames = {
  idle:t('Ready','Готово к пуску'), queued:t('Queued','В очереди'),
  running:t('Running','В работе'), paused:t('Paused','На паузе'),
  completed:t('Collected','Получено'), blocked:t('Blocked','Нет сырья')
};
const label = t('Batch','Партия');
const example = t('A training shift. Advance one step per press.','Учебная смена. Одно нажатие делает один шаг.');
document.querySelector('main').innerHTML = `
  <div class="row tools">
    <strong>${t('Panel','Панель')}</strong>
    <button id="wide">${t('Page','Страница')}</button>
    <button id="rail">${t('Rail','Колонка')}</button>
    <button id="modal">${t('Dialog','Диалог')}</button>
  </div>
  <div id="mount"><div id="frame"><section aria-labelledby="jobTitle">
    <div class="row"><h2 id="jobTitle">${t('01 / Lens furnace','01 / Печь')}</h2>
      <button id="help">${t('Help','Помощь')}</button></div>
    <p>${example}</p>
    <ol class="steps">${stage.map((s,i)=>`<li><b>0${i+1}</b>${s}</li>`).join('')}</ol>
    <div class="product">
      <svg id="partArt" viewBox="0 0 100 80" width="100" height="80" aria-hidden="true">
        <ellipse cx="46" cy="68" rx="42" ry="7" fill="#e1ceb0"/>
        <g transform="rotate(-28 50 40)">
          <g id="lens">
            <ellipse cx="46" cy="41" rx="40" ry="26" fill="#153d48"/>
            <ellipse cx="51" cy="36" rx="40" ry="26" fill="#da8644" stroke="#153d48" stroke-width="3"/>
            <ellipse cx="51" cy="36" rx="32" ry="20" fill="#ffc15d" stroke="#153d48" stroke-width="2"/>
            <path d="M25 35Q40 13 68 25L54 25Q38 25 25 35" fill="#fff5c8"/>
            <path d="M35 50Q70 58 79 34Q66 48 35 50" fill="#bb5529"/>
          </g>
          <g id="prism" style="display:none" stroke="#153d48" stroke-width="3" stroke-linejoin="round">
            <path fill="#ffc15d" d="M12 52L44 9 90 31 64 72Z"/>
            <path fill="#c66b31" d="M44 9L64 72 90 31Z"/>
          </g>
        </g>
      </svg>
      <h3><span id="productName"></span>
        <small>${t('Optics, amber glass','Оптика, янтарное стекло')}</small></h3>
      <span class="unit" id="price"></span>
      <span class="unit" id="stock"></span>
      <label>${label} <input id="qty" type="number" value="1" min="1" max="9" required></label>
    </div>
    <div id="operation">
      <article>
        <h3>${t('Furnace','Печь')}</h3>
        <output id="state" aria-live="polite"></output>
        <button id="advance" class="primary"></button>
        <button id="pause">${t('Pause','Пауза')}</button>
      </article>
      <article>
        <h3 id="next"></h3>
        <div id="nextCost"></div>
        <button id="change">${t('Switch recipe','Сменить рецепт')}</button>
      </article>
    </div>
    <div class="row">
      <button id="clock" aria-label="${more}"></button>
      <button id="effect" aria-label="${t('Polishing','Шлифовка')}" aria-describedby="hint">✧</button>
    </div>
    <div id="hint" role="tooltip" hidden>${tip}</div>
    <hr>
    <h3>${t('Recipe book','Книга рецептов')}</h3>
    <div id="recipeCost"></div>
    <p id="balance"></p>
    <details id="history"><summary>${t('Why the counts differ','Почему числа различаются')}</summary>
      <p>${t('A queued job reserves its ore. Starting spends that reservation. A pause keeps the paid glass in the furnace. Incoming shipments cannot fund an order until they arrive.',
      'Заказ в очереди резервирует руду. При запуске резерв списывается. На паузе стекло остаётся в печи. Поставка доступна только после разгрузки.')}</p>
    </details>
  </section></div></div>
  <dialog id="host" aria-label="${t('Furnace','Печь')}"><form method="dialog"><button>${back}</button></form></dialog>
  ${sheet('helpPanel', t('Furnace','Печь'), `<p>${t('Queue the last three ore. Start the job and change the recipe. Check which batch you collect.',
    'Поставьте в очередь последние три куска руды. Запустите печь и смените рецепт. Проверьте, что выдаст печь.')}</p>`)}
  ${sheet('effectPanel',t('Polishing','Шлифовка'),`<p>${tip}</p><p>${t('Available at rank 4.','Доступно с ранга 4.')}</p>`)}
  ${sheet('timing',more,'<p id="timeDetail"></p>')}
  ${sheet('book',guide,`<p>${t('Simulate a delivery or reservation while reading.','Измените поставку или резерв во время чтения.')}</p>
    <div class="row">${stockChoices}</div><p id="bookBalance" role="status"></p>`)}
  <section>
    <h2 tabindex="-1" id="lines">${t('02 / Assembly lines','02 / Сборка')}</h2>
    ${['A','B'].map(key=>`<div id="line${key}" class="row cell">
      <button id="pick${key}">${address(key)}<br><span>${names[0]}</span></button>
      <button id="power${key}" aria-label="${t('Enable ','Включить ')}${address(key)}" aria-pressed="true">${t('On','Вкл.')}</button>
      <label>${label} <input type="number" id="draft${key}" aria-label="${label} ${address(key)}" min="1" value="1"></label>
      <button class="clear" id="clear${key}" aria-label="${clear} ${address(key)}">×</button></div>`).join('')}
  </section>
  ${sheet('pick',choice,`<p id="identity"></p><div class="row">
    <button id="parts">${choice}</button><button id="manual">${guide}</button>
    <button id="remove">${clear}</button></div>`)}
  ${sheet('partsPanel',choice,`<div class="row">${names.map((n,i)=>`<button data-part="${i}">${n}</button>`).join('')}</div>`)}
  ${sheet('manualPanel',guide,`<p id="reading"></p><button id="expire">${t('Simulate removal','Убрать ячейку')}</button>`)}
  ${sheet('confirm',clear,`<p id="question"></p><button id="yes">${clear}</button>`)}
  <section>
    <h2>${t('03 / Order of study','03 / Порядок обучения')}</h2>
    <p>${t('Rank 3','Ранг 3')}</p>
    <ul class="milestones">
      <li>◆ ${t('Prism available to buy for 4 ore','Призма доступна за 4 руды')}</li>
      <li>✧ ${t('Faster cooling active','Охлаждение уже ускорено')}</li>
      <li>◷ ${t('New action in the workshop — cast a lens','Новое действие в цехе — отлить линзу')}</li>
    </ul>
    <div class="row" id="filters">
      <button id="all">${t('Manual','Вручную')}</button><button id="auto">${t('Automatic','Автомат')}</button>
      <button id="rare">${t('Rare only','Только редкие')}</button>
    </div>
    <ol id="catalog"></ol>
    <p id="empty" hidden>${t('No eligible parts. Clear the rarity filter.','Нет подходящих деталей. Снимите фильтр редкости.')}</p>
    <p>${t('Configured order','Заданная очередь')}: ${names[1]} → ${names[0]}</p>
  </section>`;

let stock = 3, held = 0, binFull = false, plan = 0, job = null, receipt = null, phase = 'idle';
const batch = () => byId('qty').validity.valid ? byId('qty').valueAsNumber : null;
const available = () => stock === null ? null : stock - held;
const price = () => 3 + plan;
const required = () => batch() === null ? null : batch() * price();
const seconds = index => index ? 12 : 8;
const enough = () => required() !== null && available() !== null && available() >= required();
const time = index => seconds(index) + t(' s',' с');
function cost(id) {
  const box = byId(id);
  let link = box.querySelector('button');
  if (!link) {
    link = document.createElement('button');
    link.onclick = () => openSheet('book', link);
    box.append(link);
  }
  const action = binFull ? full : available() === null ? t('Check stock','Уточнить запас') :
    batch() === null ? t('Enter 1–9','Введите 1–9') : !enough() ? t('Restock','Пополнить') : guide;
  link.textContent = ore + ' ' + (required() ?? '?') + ' (' + (available() ?? '?') + ') ' + action;
  link.classList.toggle('warn', !enough() || binFull);
  link.setAttribute('aria-label', names[plan] + ', ' + ore + ' ' + (required() ?? '?') + ', ' +
    free + ' ' + (available() ?? '?') + ', ' + action);
}

function paint() {
  byId('price').textContent = t('Unit','Цена') + ' ◆ ' + price();
  byId('productName').textContent = plan ? t('Prism for a signal lamp','Призма сигнального фонаря') :
    t('Long-range signalling lens','Сигнальная линза дальнего действия');
  byId('lens').style.display = plan ? 'none' : '';
  byId('prism').style.display = plan ? '' : 'none';
  document.querySelector('[data-stock="4"]').disabled = phase === 'queued';
  const status = !job && !receipt && (!enough() || binFull) ? 'blocked' : phase;
  const step = !job ? 0 : phase === 'queued' ? 1 : 2;
  document.querySelectorAll('.steps li').forEach((el,i) => {
    if (i===step) el.setAttribute('aria-current','step');
    else el.removeAttribute('aria-current');
  });
  byId('stock').textContent = inventory + ' ' + (stock ?? '?');
  byId('balance').textContent = byId('bookBalance').textContent =
    reserved + ' ' + held + ', ' + free + ' ' + (available() ?? '?') + t(', due tomorrow 5', ', завтра придёт 5');
  const item = job || receipt;
  const current = item ? names[item.plan] + ' × ' + item.count + ', ' + time(item.plan) : '';
  const reason = batch() === null ? t('Enter 1–9','Введите 1–9') : binFull ? full :
    available() === null ? t('Check stock','Уточните запас') : stateNames.blocked;
  byId('state').textContent = status === 'blocked' ? reason : stateNames[phase] + ' ' + current;
  byId('next').textContent = t('Next','Далее') + ' / ' + names[plan] + ' × ' + (batch() ?? '?');
  byId('advance').textContent = phase === 'queued' ? t('Start','Пуск') :
    phase === 'running' ? stage[2] : phase === 'paused' ? t('Resume','Продолжить') : t('Queue','В очередь');
  byId('advance').setAttribute('aria-disabled', String(!job && (!enough() || binFull)));
  byId('pause').setAttribute('aria-disabled', String(phase !== 'running'));
  byId('clock').textContent = '◷ ' + time(plan);
  byId('clock').setAttribute('aria-label', more + ', ' + time(plan));
  byId('timeDetail').textContent = (job ? current + '. ' : '') +
    t('Next cast','Далее') + ' ' + names[plan] + ', ' + time(plan) + ' = 6 + ' + (seconds(plan)-6);
  for (const id of ['nextCost','recipeCost']) cost(id);
}
byId('advance').onclick = () => {
  if (!job) {
    if (!enough() || binFull) return;
    receipt = null;
    job = {plan, count:batch(), cost:required()};
    held += job.cost;
    phase = 'queued';
  } else if (phase === 'queued') {
    stock -= job.cost;
    held -= job.cost;
    phase = 'running';
  } else if (phase === 'paused') phase = 'running';
  else {
    receipt = job;
    job = null;
    phase = 'completed';
  }
  paint();
};
byId('pause').onclick = () => {
  if (phase === 'running') { phase = 'paused'; paint(); }
};
byId('qty').oninput = paint;
byId('change').onclick = () => { plan = 1-plan; paint(); };
for (const el of document.querySelectorAll('[data-stock]')) {
  el.onclick = () => {
    const [,amount,reserve,filled] = counts[el.dataset.stock];
    const queued = phase === 'queued' ? job.cost : 0;
    if (queued && amount === null) return;
    stock = amount === null ? null : amount + queued;
    held = reserve + queued;
    binFull = Boolean(filled);
    paint();
  };
}
for (const [id,panel] of [['help','helpPanel'],['clock','timing'],['effect','effectPanel']]) {
  byId(id).onclick = () => openSheet(panel,byId(id));
}
const effect = byId('effect');
const hideHint = () => { byId('hint').hidden = true; };
effect.onpointerenter = event => { if (event.pointerType === 'mouse') byId('hint').hidden = false; };
effect.onfocus = () => { if (effect.matches(':focus-visible')) byId('hint').hidden = false; };
effect.onpointerleave = effect.onblur = hideHint;
document.addEventListener('keydown', e => { if (e.key === 'Escape') hideHint(); });
document.addEventListener('click',hideHint);
byId('wide').onclick = () => byId('frame').classList.remove('rail');
byId('rail').onclick = () => byId('frame').classList.add('rail');
byId('modal').onclick = () => {
  byId('host').append(byId('frame'));
  openSheet('host',byId('modal'));
};
byId('host').onclose = () => {
  if (!byId('host').open) byId('mount').append(byId('frame'));
};
paint();

let active = null;
const cells = new Map();
for (const key of ['A','B']) {
  const cell = {key, opener:byId('pick'+key), label:byId('pick'+key).querySelector('span')};
  cells.set(key,cell);
  cell.opener.onclick = () => {
    active = cell;
    byId('identity').textContent = address(key) + ', ' + cell.label.textContent;
    openSheet('pick',cell.opener);
  };
  const power = byId('power'+key);
  power.onclick = () => {
    const on = power.getAttribute('aria-pressed') !== 'true';
    power.setAttribute('aria-pressed',String(on));
    power.textContent = on ? t('On','Вкл.') : t('Off','Выкл.');
  };
  const reset = byId('clear'+key);
  reset.onclick = () => confirmClear(cell,reset);
}
function confirmClear(cell,caller) {
  const panel = byId('confirm');
  byId('question').textContent = address(cell.key) + ', ' + cell.label.textContent + '?';
  byId('yes').onclick = () => {
    if (panel.open && cells.get(cell.key) === cell) {
      cell.label.textContent = t('Empty','Пусто');
      panel.close();
      if (byId('pick').open) byId('pick').close();
      focusOn(cell.opener);
    } else panel.close();
  };
  panel.onclose = () => { if (!panel.open) byId('yes').onclick = null; };
  openSheet('confirm',caller);
}
byId('remove').onclick = () => confirmClear(active,byId('remove'));
byId('parts').onclick = () => openSheet('partsPanel',byId('parts'));
for (const el of document.querySelectorAll('[data-part]')) {
  el.onclick = () => {
    active.label.textContent = names[el.dataset.part];
    byId('identity').textContent = address(active.key) + ', ' + active.label.textContent;
    byId('partsPanel').close();
  };
}
byId('manual').onclick = () => {
  byId('reading').textContent = byId('identity').textContent;
  openSheet('manualPanel',byId('manual'));
};
byId('expire').onclick = () => {
  cells.delete(active.key);
  byId('line'+active.key).remove();
  byId('manualPanel').close();
  byId('pick').close();
  focusOn(byId('lines'));
};

const parts = [
  ['glass', t('Glass','Стекло'), true],
  ['lens',names[0],true],
  ['lens-blue',t('Blue lens','Синяя линза'),false],
  ['prism',names[1],true],
];
let automatic = false, rare = false;
function catalog() {
  const rows = parts.filter(([, ,eligible]) => (!automatic || eligible) && (!rare || !eligible));
  byId('catalog').innerHTML = rows.map(([id,text])=>`<li data-id="${id}">${text}</li>`).join('');
  byId('empty').hidden = rows.length > 0;
  byId('all').setAttribute('aria-pressed',String(!automatic));
  byId('auto').setAttribute('aria-pressed',String(automatic));
  byId('rare').setAttribute('aria-pressed',String(rare));
}
byId('all').onclick = () => { automatic=false; catalog(); };
byId('auto').onclick = () => { automatic=true; catalog(); };
byId('rare').onclick = () => { rare=!rare; catalog(); };
catalog();
