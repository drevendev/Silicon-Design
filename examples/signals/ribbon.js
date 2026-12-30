'use strict';

const names = {ash:t('Ash','Пепел'), soot:t('Soot','Сажа'), moss:t('Moss','Мох')};
const max = {ash:8, soot:4, moss:3};
const health = t('health','здоровье');
const charge = t('charges','заряды');
const symbols = {
  heart:'M8 15 2 9Q-1 6 2 3Q5 0 8 4Q11 0 14 3Q17 6 14 9Z',
  bell:'M7 1H9V3Q13 4 13 10L15 12V13H1V12L3 10Q3 4 7 3ZM6 14H10Q8 18 6 14Z',
  gain:'M6 1H10V6H15V10H10V15H6V10H1V6H6Z',
  loss:'M1 6H15V10H1Z',
  unknown:'M8 0L16 8 8 16 0 8ZM8 4 4 8 8 12 12 8Z',
  remedies:'M7 15V10Q-1 11 1 3Q9 3 8 9Q7 0 15 1Q16 10 9 10V15Z',
  status:'M5 1H11V3H10V6L15 13V15H1V13L6 6V3H5ZM7 7L5 10H11L9 7V3H7Z',
  drop:'M8 0Q15 8 13 12Q8 19 3 12Q1 8 8 0Z',
  timer:'M3 1H13V4L10 8L13 12V15H3V12L6 8L3 4ZM5 3V4L8 7L11 4V3Z',
  transfer:'M0 5 5 1V4H14V6H5V9ZM16 11 11 15V12H2V10H11V7Z'
};
const icon = id => `<svg aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" fill-rule="evenodd" d="${symbols[id]}"/></svg>`;
const labels = {
  gain:t('gain','прибавка'), loss:t('loss','потеря'), unknown:t('unclassified','без классификации')
};
const poison = t('poison','яд');
const cure = t('remedy','лечение');
const transfer = t('transfer','передача');
const events = [
  {title:t('Two remedies','Два лекарства'), symbol:'remedies',
    changes:[['ash',2,cure],['soot',1,cure]]},
  {title:t('Poison and bleeding','Яд и кровотечение'), symbol:'status',
    changes:[['ash',-1,poison+' 1'],['ash',-1,poison+' 2'],['soot',-1,t('bleeding','кровотечение')]]},
  {title:t('Transfer','Передача'), symbol:'transfer',
    changes:[['ash',1,transfer],['soot',-1,transfer]]},
  {title:t('Bell','Колокол'), symbol:'bell',
    changes:[['moss',-1,t('ring','звон')],['moss',1,t('recharge','возврат')]]},
  {title:t('Unknown','Неизвестно'), symbol:'unknown', changes:[]}
];
const phases = ['intent','contact','after'];
const phaseNames = [t('Incoming','На очереди'),t('Contact','Действие'),t('After','Итог')];
const last = events.length * phases.length - 1;
let frame = 0, timer = null;

// The same ordered changes drive the board, compact marks and itemized record.
// Collapse repeated signs per recipient only in the compact projection.
function directions(event, who) {
  const signs = event.changes.filter(([id])=>id===who).map(([,n])=>n > 0 ? 'gain' : 'loss');
  if (!event.changes.length) signs.push('unknown');
  return [...new Set(signs)];
}
function marks(event, who) {
  return directions(event,who).map(kind =>
    `<span class="mark ${kind}" role="img" aria-label="${labels[kind]}">${icon(kind)}</span>`).join('');
}
function targets(event) {
  if (!event.changes.length) return marks(event);
  const recipients = [...new Set(event.changes.map(([who])=>who))];
  return recipients.map(who=>
    `<span class="target">${names[who]} ${marks(event,who)}</span>`).join('');
}
function balances(completed) {
  const values = {ash:5, soot:3, moss:2};
  for (const event of events.slice(0,completed)) {
    for (const [id,n] of event.changes) values[id] += n;
  }
  return values;
}
function lines(i) {
  const event = events[i];
  if (!event.changes.length) return t('No reliable source or recipient. The last observed values remain on screen.',
    'Источник и получатель неизвестны. На экране остались последние известные значения.');
  const values = balances(i);
  const entries = event.changes.map(([id,n,cause])=>{
    const before = values[id];
    values[id] += n;
    return `<li><b>${names[id]}, ${cause}</b><span>${id==='moss' ? charge : health} ${n>0?'+'+n:'−'+Math.abs(n)}</span><span>${before} → ${values[id]}</span></li>`;
  });
  return '<ul>'+entries.join('')+'</ul>';
}

function overhead(i, phase, id) {
  const event = events[i];
  if (phase === 2 || !event.changes.some(([who])=>who===id)) return '';
  if (i===1 && id==='ash') {
    const expires = phase===0 ? t('1 turn left','Остался 1 ход') : t('Expired','Действие закончилось');
    return `<span class="badge" id="poisons">
      <span class="mark" role="img" aria-label="${t('Two poison copies','Две дозы яда')}">${icon('status')}${icon('status')}</span>
      <span class="mark pip" role="img" aria-label="${expires}">${icon('timer')}${1-phase}</span>
      ${phase===1 ? marks(event,id) : ''}
    </span>`;
  }
  const cue = phase===0 ? icon(i===1?'drop':event.symbol) : marks(event,id);
  return `<span class="badge">${cue}</span>`;
}

function scene(i, phase, completed) {
  const values = balances(completed);
  const event = events[i];
  const neutral = i===4 && phase===1;
  byId('court').dataset.phase=phases[phase];
  byId('phase').innerHTML = `${i+1}/5 &ensp; ${phaseNames[phase]} &ensp; ${event.title}${neutral ? ' '+marks(event) : ''}`;
  const recipients = [...new Set(event.changes.map(([id])=>id))];
  if (recipients.length && phase!==2) {
    const report = recipients.map(id=>phase===0 ? names[id] :
      names[id]+' '+directions(event,id).map(kind=>labels[kind]).join(', '));
    byId('phase').insertAdjacentHTML('beforeend',`<span class="announce">. ${report.join('. ')}</span>`);
  }
  byId('party').innerHTML = Object.entries(values).map(([id,value])=>{
    const changed = phase===1 && event.changes.some(([who])=>who===id);
    const unit = id==='moss' ? charge : health;
    return `<div id="${id}" class="fighter${changed?' affected':''}">
      <div class="overhead">${overhead(i,phase,id)}</div>
      ${ink.figure(id)}
      <b>${names[id]}</b>
      <span class="meter" role="img" aria-label="${names[id]}, ${unit} ${value}/${max[id]}">
        ${icon(id==='moss'?'bell':'heart')} ${value}/${max[id]}
      </span>
      <div class="track" aria-hidden="true"><i style="width:${value*100/max[id]}%"></i></div>
    </div>`;
  }).join('');
  if (i===1 && phase===1) {
    // Crop only this flash at the edge. The recipient and both copies stay in bounds.
    byId('party').insertAdjacentHTML('beforeend',`<svg class="burst" aria-hidden="true" viewBox="0 0 100 100">
      <path fill="#f3a448" d="M56 2L58 34L88 4L70 38L99 41L75 53L91 79L63 66L61 99L46 72L20 90L32 58L0 56L33 41L23 10L47 33Z"/>
      <path fill="#fff3ac" d="M51 26L56 43L77 31L62 47L76 60L59 57L50 77L44 56L20 48L42 46Z"/>
    </svg>`);
  }
}

function pause() {
  clearInterval(timer);
  timer=null;
  byId('play').textContent=t('Play','Пуск');
}
function render() {
  const i = Math.floor(frame/3), phase = frame % 3;
  const completed = i + Number(phase!==0);
  scene(i,phase,completed);
  events.forEach((event,n)=>{
    const reached = n < completed;
    const row = byId('row-'+n);
    if (i===n) row.setAttribute('aria-current','step');
    else row.removeAttribute('aria-current');
    byId('effect-'+n).innerHTML = reached ? targets(event) : '';
    byId('read-'+n).hidden = !reached;
    if (!reached) {
      byId('read-'+n).setAttribute('aria-expanded','false');
      byId('detail-'+n).hidden = true;
      byId('record-'+n).replaceChildren();
    }
  });
  byId('key').hidden = completed<events.length;
  if (byId('key').hidden) {
    byId('key').open=false;
    byId('legend').replaceChildren();
  }
  byId('step').setAttribute('aria-disabled',String(frame===last));
  if (frame===last) pause();
}
function advance() {
  if (frame<last) {frame++;render();}
}
byId('court').insertAdjacentHTML('beforebegin',ink.library);
events.forEach((event,n)=>{
  byId('events').insertAdjacentHTML('beforeend',`
    <tr id="row-${n}">
      <th scope="row"><span class="forecast">${icon(event.symbol)}${event.title}</span></th>
      <td><div id="effect-${n}" class="targets"></div></td>
      <td><button id="read-${n}" aria-controls="detail-${n}" hidden aria-expanded="false"
        aria-label="${t('Read','Разбор')} ${event.title}">${t('Read','Разбор')}</button></td>
    </tr>
    <tr id="detail-${n}" hidden><td colspan="3" id="record-${n}"></td></tr>`);
  byId('read-'+n).onclick = ()=>{
    pause();
    const detail = byId('detail-'+n);
    detail.hidden = !detail.hidden;
    byId('read-'+n).setAttribute('aria-expanded',String(!detail.hidden));
    byId('record-'+n).innerHTML = detail.hidden ? '' : lines(n);
  };
});
byId('key').ontoggle=()=>{
  byId('legend').innerHTML = byId('key').open ? Object.entries(labels).map(([kind,label])=>
    `<span class="${kind}">${icon(kind)}${label}</span>`).join('') : '';
};
byId('play').onclick=()=>{
  if (timer!==null) return pause();
  if (frame===last) {frame=0;render();}
  byId('play').textContent=t('Pause','Пауза');
  timer=setInterval(advance,1200);
};
byId('step').onclick=()=>{pause();advance();};
byId('rewind').onclick=()=>{pause();frame=0;render();};
byId('dense').onclick=()=>{
  const on=document.body.classList.toggle('dense');
  byId('dense').setAttribute('aria-pressed',String(on));
};
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});
render();
