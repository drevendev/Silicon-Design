'use strict';
const byId = id => document.getElementById(id);
const ru = new URLSearchParams(location.search).get('lang') === 'ru';
const t = (en, russian) => ru ? russian : en;
document.documentElement.lang = t('en', 'ru');
const item = t('Saltproof signal lantern', 'Непромокаемый сигнальный фонарь дальнего плавания');
const money = n => n + t('\u00a0g', '\u00a0з.');
const lots = [
  { id: 'A17', vendor: t('Heron', 'Цапля'), price: 4 },
  { id: 'B42', vendor: t('Finch', 'Зяблик'), price: 6 },
];
const schedules = [
  t('Heron first', 'Сначала Цапля'),
  t('Finch first', 'Сначала Зяблик'),
  t('Together, A first', 'Вместе, сначала A'),
  t('Together, B first', 'Вместе, сначала B'),
];
let funds, tick, timer, opener;
byId('title').textContent = t('Trading quay', 'Торговый причал');
byId('intro').textContent = t('Fictional exercise. Inspect a lantern by name. Start the clock when ready.',
  'Учебный пример. Нажмите на название фонаря для осмотра. Запустите отсчёт, когда будете готовы.');
byId('start').textContent = t('Start clock', 'Запустить отсчёт');
byId('reset').textContent = t('Reset', 'Сначала');
byId('dock').textContent = t('Transactions', 'Покупки');
byId('outside').textContent = t('Review balance', 'Посмотреть остаток');
byId('outside').onclick = () => showReader(byId('outside'), byId('dock').textContent, byId('funds').textContent);
byId('empty').textContent = t('No purchases yet.', 'Покупок пока нет.');
byId('schedule').ariaLabel = t('Departure order', 'Порядок отплытия');
schedules.forEach((s, i) => byId('schedule').add(new Option(s, i)));
byId('close').textContent = t('Back', 'Назад');
function restoreTarget(target) {
  target.focus({preventScroll:true});
  const rect = target.getBoundingClientRect();
  if (rect.top < 4 || rect.bottom > innerHeight - 4) target.scrollIntoView({block:'center'});
}
byId('close').onclick = () => byId('reader').close();
byId('reader').addEventListener('close', () => {
  const target = opener.isConnected && opener.checkVisibility({visibilityProperty:true}) ? opener : byId('dock');
  restoreTarget(target);
});

function showReader(node, title, body) {
  opener = node;
  byId('detail').textContent = title;
  byId('contents').textContent = body;
  byId('reader').showModal();
}

function quote(lot) {
  byId('funds').textContent = t('Purse ', 'Кошелёк ') + money(funds);
  byId('stock-' + lot.id).textContent = t('In stock ', 'Остаток ') + lot.stock;
  for (const n of [1, 2]) {
    const button = byId('buy' + n + '-' + lot.id);
    button.setAttribute('aria-disabled', String(lot.stock < n));
  }
  byId('reason-' + lot.id).textContent = lot.stock === 0 ? t('Sold out', 'Распродано')
    : lot.stock === 1 ? t('Only one left', 'Остался один') : '';
}

function buy(lot, n) {
  if (lot.gone || lot.stock < n || funds < n * lot.price) return;
  lot.stock -= n;
  funds -= n * lot.price;
  const entry = document.createElement('li');
  entry.textContent = lot.vendor + ' ' + lot.id + ', +' + n + ', −' + money(n * lot.price);
  byId('ledger').prepend(entry);
  byId('ledger').scrollTop = 0;
  byId('empty').hidden = true;
  quote(lot);
}

function mount(lot) {
  lot.stock = 3;
  lot.gone = false;
  const el = document.createElement('article');
  lot.el = el;
  el.className = 'lot';
  el.setAttribute('aria-label', lot.vendor + ' ' + lot.id);
  el.innerHTML = `
    <div class="store">
      <div class="quote"><h2>${lot.vendor} ${lot.id}</h2><span class="clock"></span></div>
      <img class="beacon" src="../assets/atelier/signal.webp" alt="">
      <button class="name" id="open-${lot.id}">${item}</button>
      <div class="tags"><span>${t('Glass', 'Стекло')}</span><span>${t('Rank II', 'Ранг II')}</span></div>
      <p>${t('Each lamp lights two buoys on night crossings. Day crossings use no fuel.',
        'В ночном рейсе освещает два буя. В дневном рейсе топливо не расходуется.')}</p>
      <div class="quote"><strong>${money(lot.price)} ${t('each', 'за штуку')}</strong><span id="stock-${lot.id}"></span></div>
      <div class="actions">${[1, 2].map(n => `
        <button id="buy${n}-${lot.id}"><span>${t('Buy', 'Купить')} ${n} (${money(n * lot.price)})</span></button>`).join('')}
      </div>
      <p class="reason" id="reason-${lot.id}"></p>
    </div>
    <div class="travel" hidden>
      <h2 tabindex="-1" id="gone-${lot.id}">${lot.vendor} ${lot.id}</h2>
      <p>${t('Sailing to North Pier', 'В пути к Северной пристани')}</p>
    </div>`;
  byId('vendors').append(el);
  const name = byId('open-' + lot.id);
  name.onclick = () => showReader(name, lot.vendor + ' ' + lot.id, item + ', ' + money(lot.price));
  for (const n of [1, 2]) byId('buy' + n + '-' + lot.id).onclick = () => buy(lot, n);
  quote(lot);
}

function updateClock() {
  const focused = document.activeElement;
  const inDialog = byId('reader').open;
  const owner = lots.find(lot => lot.el.contains(inDialog ? opener : focused));
  const order = byId('schedule').value === '3' ? [...lots].reverse() : lots;
  for (const lot of order) {
    if (lot.gone) continue;
    const left = lot.deadline - tick;
    lot.el.querySelector('.clock').textContent = left + t(' s', ' с');
    if (left > 0) continue;
    lot.gone = true;
    // Keep the content-sized footprint, with its old controls out of the tab order.
    lot.el.querySelector('.store').style.visibility = 'hidden';
    lot.el.querySelector('.travel').hidden = false;
  }
  const done = lots.every(lot => lot.gone);
  if (done) {
    clearInterval(timer);
    byId('vendors').replaceChildren();
  }
  if (owner?.gone) {
    const target = done ? byId('dock') : byId('gone-' + owner.id);
    if (inDialog) opener = target;
    else restoreTarget(target);
  }
}

function reset() {
  clearInterval(timer);
  funds = 40;
  tick = 0;
  byId('vendors').replaceChildren();
  byId('ledger').replaceChildren();
  byId('empty').hidden = false;
  byId('start').disabled = byId('schedule').disabled = false;
  lots.forEach(mount);
}

byId('start').onclick = () => {
  const mode = Number(byId('schedule').value);
  lots.forEach((lot, i) => { lot.deadline = mode < 2 && i !== mode ? 12 : 6; });
  byId('start').disabled = byId('schedule').disabled = true;
  updateClock();
  timer = setInterval(() => { tick++; updateClock(); }, 1000);
  byId('reset').focus();
};
byId('reset').onclick = reset;
reset();
