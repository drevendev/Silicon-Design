'use strict';

// All labels and patterns are authored here. URL parameters select fixed options only.
const paths = {
  brand: 'M3 9 9 3M3 16 16 3M6 20 20 6M13 20 20 13M3 9l10 11M10 3l10 10',
  loom: 'M4 3v18M20 3v18M4 6h16M4 17h16M8 6v11M12 6v11M16 6v11',
  orders: 'M9 5h11M9 12h11M9 19h11M4 5h.5M4 12h.5M4 19h.5',
  moon: 'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z',
  weave: 'M2.5 12 8 6h8l5.5 6-5.5 6H8ZM9 12h6',
  ready: 'M3 16l5-8 4 8 4-8 5 8',
  hold: 'M8 5v14M16 5v14',
  done: 'M4 12l5 5L20 6',
  inspect: 'M3 12Q12-2 21 12Q12 26 3 12ZM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0'
};

function glyph(key) {
  return `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="${paths[key]}"/></svg>`;
}

const byId = id => document.getElementById(id);
if (byId('dark')) {
  for (const control of document.querySelectorAll('.samples button')) {
    control.insertAdjacentHTML('afterbegin', `<span>${glyph('weave')}</span>`);
  }
} else {
  start();
}

// Three new, repeating weave drafts. All information for operating the loom is in HTML.
function swatch(job, key, sample = false) {
  const size = sample ? 2 : 5;
  const colors = ['#162c40', '#e56437', '#ffd06e', '#97cbbd', '#fff2cd'];
  const paths = colors.map(() => '');
  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 32; x++) {
      const dx = Math.abs(x - 15.5);
      const dy = Math.abs(y - 11.5);
      const band = Math.floor(dx * .75 + dy);
      const run = (x + y + Math.floor(x / 8) * 4) % 12;
      const hook = Math.min(x % 16, 15 - x % 16);
      const rise = (y + 24 - hook) % 12;
      const color = [
        [2,2,1,1,0,4,0,3,3,0,0,0,1,1,1,4,0,0,3,3,3,0,4,2][band],
        ((x >> 3) + (y >> 3)) % 2 ? (run < 5 ? 3 : 0) : (run < 8 ? 4 : 1),
        [0,0,4,3,3,0,2,2,1,1,1,1][rise]
      ][job.id];
      paths[color] += `M${x} ${y}h1v1h-1Z`;
    }
  }
  const id = key + job.id;
  const width = 32 * size, height = 24 * size;
  const cells = paths.map((path, i) => `<path fill="${colors[i]}" d="${path}"/>`).join('');
  return `<svg aria-hidden="true" class="fabric" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <pattern id="grid${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}">
        <path stroke="currentColor" class="thread" d="M1 0v${size}"/>
      </pattern>
      <pattern id="draft${id}" patternUnits="userSpaceOnUse" width="${width}" height="${height}">
        <g transform="scale(${size})">${cells}</g>
      </pattern>
      <pattern id="yarn${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}">
        <path stroke="#181323" opacity=".4" d="M0 .5h${size}"/>
        <path stroke="#fff4c9" opacity=".28" d="M1 1.5h${size-2}"/>
        <path stroke="#281e28" opacity=".18" d="M.5 0v${size}"/>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#grid${id})"/>
    <svg class="woven" width="100%" height="100%" overflow="hidden">
      <rect width="100%" height="100%" fill="url(#draft${id})"/>
      <rect width="100%" height="100%" fill="url(#yarn${id})"/>
    </svg>
  </svg>`;
}

function start() {
  const params = new URLSearchParams(location.search);
  let ru = params.get('lang') === 'ru';
  let night = params.get('theme') === 'night';
  let queue = false, current = 0;
  const jobs = [
    { id: 0, name: ['Copper tide', 'Медный прилив'], made: 88, length: 144 },
    { id: 1, name: ['North window', 'Северное окно переплётной мастерской'], made: 56, length: 96 },
    { id: 2, name: ['Reed banks', 'Камышовые берега'], made: 72, length: 120, hold: true }
  ];
  const t = (en, russian) => ru ? russian : en;
  const title = job => job.name[Number(ru)];
  const tag = job => '№ ' + (317 + job.id);
  const number = value => value.toLocaleString(t('en-US', 'ru-RU'));
  const word = rows => t('rows', rows === 24 ? 'ряда' : 'рядов');
  const remaining = job => job.hold ? 0 : Math.min(24, job.length - job.made);
  const work = byId('work');

  function update(job) {
    const row = byId('job' + job.id);
    const count = remaining(job);
    const state = job.hold ? 'hold' : count ? 'ready' : 'done';
    const label = {
      hold: t('Waiting for dye', 'Ожидает окрашивания'),
      ready: t('In progress', 'В работе'),
      done: t('Finished', 'Готово')
    }[state];
    const status = row.querySelector('.state');
    status.dataset.state = state;
    status.innerHTML = glyph(state) + label;
    const action = row.querySelector('.weave');
    const command = count ? t('Weave', 'Соткать') + ' ' + count + ' ' + word(count) : t('Weave', 'Соткать');
    action.innerHTML = glyph('weave') + command;
    action.setAttribute('aria-label', command + ', ' + title(job));
    action.disabled = !count;
    row.querySelector('.made').textContent = number(job.made);
    row.querySelector('.woven').setAttribute('height', 100 * job.made / job.length + '%');
  }

  function counter() {
    const total = jobs.reduce((sum, job) => sum + job.made, 9999768);
    byId('counter').innerHTML = t('Total rows woven', 'Всего соткано рядов') + `<b>${number(total)}</b>`;
  }

  function jobView(job) {
    const name = title(job);
    const heading = queue
      ? `<button type="button" class="inspect" aria-label="${t('Open on loom', 'Открыть на станке')}, ${name}">${glyph('inspect')}${name}</button>`
      : name;
    return `<article class="job" id="job${job.id}" aria-labelledby="name${job.id}">
      ${swatch(job, 'job')}
      <div class="spec">
        <div>
          <div class="tag"><span class="order-number">${tag(job)}</span>
            <p class="state" id="state${job.id}" tabindex="-1"></p>
          </div>
          <h2 tabindex="-1" id="name${job.id}">${heading}</h2>
        </div>
        <p class="amount"><strong class="made"></strong> ${t('of', 'из')} ${number(job.length)}
          <span>${t('rows', 'рядов')}</span></p>
        <button type="button" class="weave" aria-describedby="state${job.id}"></button>
      </div>
    </article>`;
  }

  function appearance() {
    document.documentElement.dataset.theme = night ? 'night' : 'day';
    byId('night').setAttribute('aria-pressed', String(night));
  }

  function render() {
    document.documentElement.lang = t('en', 'ru');
    const pageTitle = queue ? t('Production orders', 'Заказы фабрики') : t('On the loom', 'На станке');
    document.title = pageTitle + ' / ' + t('Twill', 'Саржа');
    byId('page-title').textContent = pageTitle;
    byId('brand').innerHTML = glyph('brand') + t('Twill', 'Саржа');
    byId('language').textContent = t('Русский', 'English');
    byId('language').lang = t('ru', 'en');
    byId('night').innerHTML = glyph('moon') + t('Night', 'Ночь');
    byId('loom').innerHTML = glyph('loom') + t('Loom', 'Станок');
    byId('orders').innerHTML = glyph('orders') + t('Orders', 'Заказы');
    byId(queue ? 'orders' : 'loom').setAttribute('aria-current', 'page');
    byId(queue ? 'loom' : 'orders').removeAttribute('aria-current');
    byId('notice').textContent = t('Fictional mill. Reload to reset the orders.',
      'Учебная фабрика. Перезагрузите страницу, чтобы вернуть исходные заказы.');
    appearance();
    counter();
    work.classList.toggle('queue', queue);
    const shown = queue ? jobs : [jobs[current]];
    work.innerHTML = shown.map(jobView).join('');
    for (const job of shown) update(job);
    if (!queue) {
      work.insertAdjacentHTML('beforeend', `<div class="samples" role="group" aria-label="${t('Patterns', 'Узоры')}">
        ${jobs.map(job => `<button class="sample" data-job="${job.id}" aria-pressed="${job.id === current}">
          ${swatch(job, 'thumb', true)}<span><b>${tag(job)}</b>${title(job)}</span>
        </button>`).join('')}
      </div>`);
    }
  }

  byId('night').onclick = () => { night = !night; appearance(); };
  byId('language').onclick = () => { ru = !ru; render(); };
  byId('loom').onclick = () => { queue = false; render(); };
  byId('orders').onclick = () => { queue = true; render(); };
  work.onclick = event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.matches('.sample')) {
      current = Number(button.dataset.job);
      render();
      byId('name' + current).focus({preventScroll: true});
      work.querySelector('.job').scrollIntoView({block: 'nearest'});
      return;
    }
    const job = jobs.find(item => byId('job' + item.id) === button.closest('.job'));
    if (button.matches('.inspect')) {
      current = job.id;
      queue = false;
      render();
      byId('name' + current).focus();
      return;
    }
    if (button.matches('.weave')) {
      job.made += remaining(job);
      update(job);
      counter();
      if (button.disabled) byId('state' + job.id).focus();
    }
  };
  render();
}
