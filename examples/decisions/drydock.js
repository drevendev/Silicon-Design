'use strict';
const $ = id => document.getElementById(id);
const key = 'nightjar-dock-v1';
const supplies = [
  { id:'G2', name:'Glass', cell:'B2' }, { id:'W4', name:'Wick', cell:'C2' },
  { id:'R1', name:'Reed I', cell:'A1' }, { id:'R2', name:'Reed I', cell:'A2' },
  { id:'R3', name:'Reed I', cell:'A3' },
];
const oldReed = { id:'R9', name:'Reed I', cell:'C3', origins:[] };
const offers = [
  { name:'Twine', requires:'Reed II', makes:'Mooring rope' },
  { name:'Oil', requires:'Lamp', makes:'Beacon' },
  { name:'Paint', requires:'Hull', makes:'Flagship' },
];
const initial = () => ({ balance:7, log:[], inventory:[oldReed] });
const progress = portProgress(key, saved => {
  const replay = initial();
  if (saved.log.length) resolveTurn(replay);
  if (saved.pick) takeOffer(replay, offers.find(offer => offer.name === saved.pick));
  return replay;
});
let state = progress.load() || initial();
let inspected;
let hovered;
let focused;

function resolveTurn(run) {
  const results = [
    { id:'L7', name:'Lamp', kind:'replace', origins:supplies.slice(0,2) },
    { id:'R8', name:'Reed II', kind:'rank', origins:supplies.slice(2) },
  ];
  run.balance += supplies.length;
  run.inventory.push(...results);
  run.log.push({ turn:4, gain:supplies.length, results });
}

function resolve() {
  if (state.log.length) return;
  resolveTurn(state);
  save();
  $('board').classList.add('show');
  $('heading').focus({ preventScroll:true });
}

function save(restart = false) {
  progress.save(state, restart);
  render();
}

// Only this public hint is available to the face, hover and touch reader.
function partner(offer) {
  return state.inventory.find(piece => piece.name === offer.requires);
}

function preview(offer) {
  document.querySelectorAll('.match').forEach(el => el.classList.remove('match'));
  if (!offer || state.pick) {
    $('hint').textContent = state.pick ? 'Chosen for turn 5 — ' + state.pick : 'Inspect a possible pairing before taking an offer.';
    return;
  }
  const piece = partner(offer);
  if (!piece) {
    $('hint').textContent = offer.name + ' has no known partner.';
    return;
  }
  $('pack-' + piece.id).classList.add('match');
  for (const input of piece.origins) $(input.cell).classList.add('match');
  $('hint').textContent = offer.name + ' can make ' + offer.makes + ' with one stored ' +
    piece.name + ' (' + piece.id + ' from ' + piece.origins.map(p => p.cell).join(', ') +
    '). Place them together on turn 5.';
}

function clear() {
  inspected = hovered = focused = null;
  document.querySelectorAll('#offers [aria-pressed]').forEach(button => button.setAttribute('aria-pressed','false'));
  preview(null);
}

function emblem(piece) {
  // Both reed ranks deliberately share artwork.
  const asset = piece.name.startsWith('Reed') ? 'reeds.svg' :
    '../assets/atelier/' + ({Glass:'prism', Wick:'cord', Lamp:'signal'})[piece.name] + '.webp';
  return '<img alt="" src="' + asset + '">';
}

function render() {
  const turn = state.log[0];
  $('resolve').disabled = !!turn;
  $('balance').textContent = state.balance + ' supplies';
  $('record').hidden = !turn;
  $('board').replaceChildren();
  for (const row of '123') for (const column of 'ABC') {
    const cell = document.createElement('div');
    cell.id = column + row;
    const input = [...supplies, oldReed].find(piece => piece.cell === cell.id);
    const result = turn?.results.find(r => r.origins.some(p => p.id === input?.id));
    cell.className = result?.kind || (input ? '' : 'blank');
    cell.innerHTML = '<small>' + cell.id + '</small>';
    if (input) {
      cell.innerHTML += emblem(input) + '<strong>' + input.name + '</strong>' + input.id;
      if (result) {
        const label = document.createElement('b');
        label.textContent = '+1 → ' + result.id;
        cell.append(label);
      }
      else cell.innerHTML += input.id === oldReed.id ? ' (idle)' : ' (+1)';
    }
    $('board').append(cell);
  }
  if (!turn) return;
  const describe = result => result.origins.map(p => p.name + ' ' + p.id).join(' + ');
  const [lamp,reed] = turn.results;
  $('replacement').textContent = describe(lamp) + ' paid +2, then became one Lamp L7. First yield on turn 5.';
  $('rank').textContent = describe(reed) + ' paid +3, then ranked up to one Reed II R8. First yield on turn 5.';
  $('pack').innerHTML = '<strong>Inventory</strong> ';
  for (const piece of state.inventory) {
    const tag = document.createElement('span');
    tag.id = 'pack-' + piece.id;
    tag.innerHTML = emblem(piece);
    tag.append(piece.name + ' ' + piece.id);
    $('pack').append(tag);
  }
  $('offers').hidden = !!state.pick;
  clear();
}

for (const offer of offers) {
  const row = document.createElement('div');
  row.className = 'cue';
  const inspect = document.createElement('button');
  inspect.textContent = 'Inspect ' + offer.name;
  inspect.setAttribute('aria-pressed','false');
  const take = document.createElement('button');
  take.textContent = 'Take ' + offer.name;
  row.onpointerenter = e => {
    if (e.pointerType === 'mouse') { hovered = offer; preview(offer); }
  };
  row.onpointerleave = () => { hovered = null; preview(focused || inspected); };
  row.addEventListener('focusin', () => {
    if (inspected && inspected !== offer) clear();
    focused = offer;
    preview(offer);
  });
  row.addEventListener('focusout', e => {
    if (!row.contains(e.relatedTarget)) {
      focused = null;
      preview(hovered || inspected);
    }
  });
  inspect.onclick = () => {
    const active = inspected === offer;
    clear();
    if (!active) {
      inspected = offer;
      inspect.setAttribute('aria-pressed','true');
      preview(offer);
    }
  };
  take.onclick = () => commit(offer);
  row.append(inspect,take);
  $('offers').append(row);
}
const skip = document.createElement('button');
skip.textContent = 'Skip offers';
skip.onclick = () => commit(null);
function takeOffer(run, offer) {
  run.pick = offer?.name || 'No offer';
  run.log.push(offer ? { take:offer.name } : { skip:true });
}
function commit(offer) {
  if (state.pick || !state.log.length) return;
  takeOffer(state, offer);
  save();
  $('restart').focus();
}
$('offers').append(skip);
document.addEventListener('keydown', e => { if (e.key === 'Escape') clear(); });
$('resolve').onclick = resolve;
$('restart').onclick = () => {
  state = initial();
  $('board').classList.remove('show');
  clear();
  save(true);
  $('resolve').focus();
};
render();
