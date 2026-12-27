'use strict';
const byId = id => document.getElementById(id);
const ru = new URLSearchParams(location.search).get('lang') === 'ru';
const t = (en, russian) => ru ? russian : en;
document.documentElement.lang = t('en', 'ru');
const range = location.pathname.endsWith('range.html');
const page = range ? 'range.html' : 'index.html';
const suffix = ru ? '?lang=ru' : '';
const name = t('Signal Foundry', 'Сигнальный цех');
document.title = name + (range ? t(' / Range', ' / Тир') : '');
document.querySelector('header').innerHTML = `
  <nav class="row">
    <strong>${t('Fictional exercise', 'Учебный пример')}</strong>
    <a href="index.html${suffix}">${t('Workshop', 'Мастерская')}</a>
    <a href="range.html${suffix}">${t('Range', 'Тир')}</a>
    <a id="language" lang="${t('ru','en')}" href="${page}${ru ? '' : '?lang=ru'}">${t('Русский','English')}</a>
  </nav>
  <h1>${name}</h1>`;

function focusOn(el) {
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest'});
}

// Each nested dialog owns exactly one return address.
function openSheet(id, caller) {
  // Native dialogs restore a live opener synchronously. A delayed close
  // handler could steal a keystroke from the next screen.
  if (document.activeElement !== caller) caller.focus({preventScroll:true});
  byId(id).showModal();
}

const back = t('Back', 'Назад');
function sheet(id, title, body) {
  return `<dialog id="${id}" aria-labelledby="${id}-title">
    <form method="dialog"><button autofocus>${back}</button></form>
    <h2 id="${id}-title">${title}</h2>${body}</dialog>`;
}
