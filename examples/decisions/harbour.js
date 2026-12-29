'use strict';
const $ = id => document.getElementById(id);
const ru = new URLSearchParams(location.search).get('lang') === 'ru';
const t = (en, russian) => ru ? russian : en;
const supplies = n => n + t(' supplies', ' ед. припасов');
document.documentElement.lang = t('en', 'ru');
const scenarios = [
  t('First port', 'Первая гавань'),
  t('Empty hold', 'Пустой трюм'),
  t('Workshop closed', 'Мастерская закрыта'),
  t('Final port', 'Последняя гавань')
];
const offers = [
  [t('Twin lens', 'Сдвоенная линза'), t('Signal twice at night.', 'Два сигнала в ночном рейсе.')],
  [t('Storm glass', 'Штормовое стекло'), t('Keep the light in rain.', 'Сохраняет свет в проливной дождь.')],
  [t('Long wick', 'Удлинённый фитиль'), t('Light one more buoy.', 'Освещает ещё один буй.')]
];
const key = 'nightjar-crossing-v1';
let state, effect;
const fee = { sail: 7, repair: 8 };

function initial(scenario) {
  return { scenario, left: 3, total: scenario === 1 ? 0 : 2, choice: 0, route: null, turns: [] };
}

const progress = portProgress(key, saved => {
  const { scenario, choice, route, turns } = saved;
  if (!Number.isInteger(scenario) || !scenarios[scenario] ||
      !Number.isInteger(choice) || !offers[choice] || !Array.isArray(turns) || turns.length > 3) return null;
  const replay = initial(scenario);
  replay.choice = choice;
  for (let i = 0; i < turns.length; i++) workShift(replay);
  if (route !== null) {
    if (typeof route !== 'string' || !Object.hasOwn(fee, route) || replay.total < fee[route]) return null;
    depart(replay, route);
  }
  return replay;
}, ru);

function start(restart = false) {
  state = initial($('scenario').selectedIndex);
  save(restart);
}

function save(restart = false) {
  progress.save(state, restart);
  paint();
}

function stopEffect() {
  clearTimeout(effect);
  $('play').classList.remove('reveal');
  if (document.activeElement === $('skip')) ($('work').disabled ? $('sail') : $('work')).focus();
  $('skip').disabled = true;
}

function workShift(run) {
  const inputs = [['W4', 2], ['H1', 1]];
  const gain = inputs.reduce((sum, [,amount]) => sum + amount, 0);
  run.total += gain;
  run.left--;
  run.turns.push({ inputs, gain, total: run.total });
}

function gather() {
  if (!state.left || state.route) return;
  stopEffect();
  workShift(state);
  save();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('skip').disabled = false;
    $('play').classList.add('reveal');
    effect = setTimeout(stopEffect, 1100);
  }
  $('report-title').focus({ preventScroll:true });
  // Reveal the result and the first complete offer together below the sticky objective.
  const first = $('offers').hidden ? $('result') : $('offers').firstElementChild;
  const bottom = first.getBoundingClientRect().bottom + 16;
  if (bottom > innerHeight) {
    const top = $('report-title').getBoundingClientRect().top - $('objective').offsetHeight - 12;
    window.scrollBy(0, Math.min(top, bottom - innerHeight));
  }
}

function depart(run, route) {
  run.route = route;
  run.total -= fee[route];
  run.visit = run.left > 0 && run.scenario !== 2;
}

function settle(route) {
  const price = fee[route];
  if (state.route || state.total < price) return;
  stopEffect();
  depart(state, route);
  save();
  $('arrival').focus();
  window.scrollTo(0, 0);
}

function paint() {
  const { scenario, total, left, route, turns, visit, choice } = state;
  $('scenario').selectedIndex = scenario;
  $('port').textContent = route
    ? scenario === 3 ? t('Home waters', 'Родной берег') : t('North Pier', 'Северная пристань')
    : t('The last crossing', 'Последний переход');
  $('landscape').classList.toggle('compact', !!turns.length && !route);
  $('landscape').classList.toggle('arrived', !!route);
  $('stock').textContent = supplies(total);
  $('due').textContent = route ? t('Arrived', 'Прибыли') : left === 0 ? t('Departure now', 'Пора отплывать')
    : left === 1 ? t('Last turn', 'Последний ход') : t(left + ' turns left', 'Осталось ходов — ' + left);
  $('play').hidden = !!route;
  $('receipt').hidden = !route;
  if (route) {
    $('arrival').textContent = route === 'sail' ? t('Passage booked', 'Проезд оплачен') : t('Ship repaired', 'Судно отремонтировано');
    $('paid').textContent = '−' + supplies(fee[route]) + t(' paid. ', ' потрачено. ') +
      (visit ? t('One workshop visit earned and used.', 'Получен и использован один визит в мастерскую.')
        : t('No workshop visit.', 'Без посещения мастерской.'));
    $('change').textContent = visit
      ? t('Lantern L2 fitted with ', 'На фонарь L2 установлено улучшение «') + offers[choice][0] +
        t('. Spare S9 received and used before placement. S3 remains aboard.', '». Запчасть S9 получена и использована до размещения. S3 остаётся на борту.')
      : t('Lantern L2 unchanged.', 'Фонарь L2 без изменений.');
    $('next').textContent = scenario === 3 ? t('Voyage complete.', 'Плавание завершено.')
      : t('Next, guide the red sail past the lighthouse.', 'Дальше проведите судно под красным парусом мимо маяка.');
    return;
  }
  const short = Math.max(0, fee.sail - total);
  const closed = scenario === 2;
  $('rates').textContent = short ? t('Need ', 'До оплаты проезда не хватает ') + supplies(short) + t(' for passage.', '.')
    : t('Passage available.', 'Проезд доступен.');
  $('sail').disabled = total < fee.sail;
  $('repair').disabled = total < fee.repair;
  $('benefit').textContent = closed ? t('Workshop closed today.', 'Сегодня мастерская закрыта.')
    : left === 1 && short ? t('Too late for a visit.', 'На визит уже нет времени.')
    : left ? t('Depart early for one workshop visit.', 'Отплывите досрочно и посетите мастерскую один раз.')
    : t('Workshop time has passed.', 'Время посещения мастерской истекло.');
  $('work').classList.toggle('last', left === 1);
  $('work').disabled = !left;
  $('work').textContent = !left ? t('Shift ended', 'Смена окончена')
    : left === 1 ? t('Work final shift (+3)', 'Отработать последнюю смену (+3)')
    : t('Work one shift (+3)', 'Отработать смену (+3)');
  $('cost').textContent = left !== 1 ? '' : short
    ? t('Last chance to afford passage.', 'Последняя возможность оплатить проезд.')
    : closed ? t('Work adds supplies only.', 'Смена даст только припасы.')
    : t('Working now forfeits your workshop visit.', 'Если продолжить работу, вы потеряете визит в мастерскую.');
  $('risk').textContent = left > 1 ? '' : !left
    ? t('Oil exhausted. The beacon is dark.', 'Масло закончилось. Маяк погас.')
    : t('Final shift needs 2 oil. Only 1 remains. The beacon will go dark.', 'На смену нужно 2 ед. масла. Осталась 1. Маяк погаснет.');
  const turn = turns.at(-1);
  $('report').hidden = !turn;
  $('offers').hidden = $('hint').hidden = !left || closed || (left === 1 && short > 0);
  for (const [i, id] of ['mill','helper'].entries()) {
    $(id).classList.toggle('paid', !!turn);
    if (turn) $(id).textContent = turn.inputs[i][0] + ' +' + turn.inputs[i][1];
  }
  if (!turn) {
    $('mill').textContent = t('Workshop W4', 'Мастерская W4');
    $('helper').textContent = t('Helper H1', 'Помощник H1');
  }
  if (turn) {
    $('result').textContent = turn.inputs.map(([id,n]) => id + ' +' + n).join(', ') +
      t(' yielded +', ' принесли +') + supplies(turn.gain) + t('. The hold now has ', '. В трюме стало ') + supplies(turn.total) + '.';
  }
  [...$('offers').children].forEach((el,i) => el.setAttribute('aria-pressed', String(i === choice)));
}

scenarios.forEach(s => $('scenario').add(new Option(s)));
$('scenario').ariaLabel = t('Starting conditions', 'Начальные условия');
$('scenario').onchange = () => { stopEffect(); start(); };
$('restart').textContent = t('Restart', 'Начать заново');
$('again').textContent = t('Replay', 'Повторить');
$('again').onclick = $('restart').onclick = () => { stopEffect(); start(true); $('restart').focus(); };
$('sail').textContent = t('Book passage for ', 'Оплатить проезд за ') + supplies(fee.sail);
$('repair').textContent = t('Repair ship for ', 'Отремонтировать судно за ') + supplies(fee.repair);
$('sail').onclick = () => settle('sail');
$('repair').onclick = () => settle('repair');
$('reserve').textContent = t('H2 excluded (limit 1)', 'H2 вне лимита (1)');
$('work').onclick = gather;
$('skip').textContent = t('Skip effect', 'Пропустить эффект');
$('skip').onclick = stopEffect;
$('report-title').textContent = t('Last shift', 'Последняя выработка');
$('hint').textContent = t('Inspect to select a fitting for L2. Early departure applies the marked fitting.',
  'Осмотрите улучшение для L2, чтобы выбрать его. При досрочном отплытии будет установлено отмеченное улучшение.');
$('more').textContent = t('Read terms', 'Прочитать условия');
$('back').textContent = t('Keep selection', 'Оставить выбор');
$('return').textContent = t('Back to fitting', 'Назад к улучшению');
$('rule-title').textContent = t('One fitting', 'Одно улучшение');
$('rule-copy').textContent = t('A visit includes a spare part. It is consumed on fitting.', 'При посещении вы получите запчасть. Она расходуется при установке.');
$('more').onclick = () => $('rule').showModal();
$('back').onclick = () => $('reader').close();
$('return').onclick = () => $('rule').close();
for (const [i, [name, rule]] of offers.entries()) {
  const button = document.createElement('button');
  button.innerHTML = '<strong>' + name + '</strong>' + rule;
  button.onclick = () => {
    button.focus({preventScroll:true});
    state.choice = i;
    save();
    $('name').textContent = name;
    $('condition').textContent = rule;
    $('reader').showModal();
  };
  $('offers').append(button);
}
$('description').textContent = t('Fictional, silent exercise. Changing the scenario starts over.',
  'Учебный пример без звука. Смена условий начинает игру заново.');
$('persistence').textContent = t('Progress lasts in this tab.', 'Прогресс хранится во вкладке.');
stopEffect();
state = progress.load();
if (state) paint();
else start();
