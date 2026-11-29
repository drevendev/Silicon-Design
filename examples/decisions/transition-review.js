'use strict';

const byId = (id) => document.getElementById(id);

// The ornament bounds are [144, 256] × [63, 177]. The centre is painted.
// A patch around (156, 76) lies outside the glass shape but inside the bounds.
const canvas = byId('ornament');
const drawing = canvas.getContext('2d');
const sky = drawing.createImageData(canvas.width, canvas.height);
for (let y = 0; y < canvas.height; y += 1) {
  for (let x = 0; x < canvas.width; x += 1) {
    const index = (y * canvas.width + x) * 4;
    const grain = ((x * 113 ^ y * 191 ^ x * y * 17) & 15) - 7;
    const cloud = 0.16 * y + 7 * Math.sin((x + y * 2) / 55);
    sky.data.set([14 + cloud + grain, 21 + cloud + grain, 42 + cloud * 1.4 + grain, 255], index);
  }
}

function drawScene() {
  const mode = byId('layer').value;
  drawing.putImageData(sky, 0, 0);
  if (mode === 'rectangle') {
    drawing.fillStyle = '#3d526f';
    drawing.fillRect(144, 63, 112, 114);
  }
  if (mode === 'ornament' || mode === 'rectangle') {
    const glass = drawing.createLinearGradient(159, 74, 241, 169);
    glass.addColorStop(0, '#d8f5efc9');
    glass.addColorStop(0.45, '#5fa6ba65');
    glass.addColorStop(1, '#96d7c6aa');
    drawing.beginPath();
    drawing.ellipse(200, 120, 55, 56, 0, 0, Math.PI * 2);
    drawing.fillStyle = glass;
    drawing.fill();
    drawing.lineWidth = 2;
    drawing.strokeStyle = '#cdfbf5bb';
    drawing.stroke();
    drawing.beginPath();
    drawing.moveTo(175, 127);
    drawing.quadraticCurveTo(195, 91, 225, 110);
    drawing.quadraticCurveTo(207, 151, 175, 127);
    drawing.strokeStyle = '#fff4ccbc';
    drawing.stroke();
  }
  canvas.setAttribute('aria-label', {
    ornament: 'Translucent glass ornament against a textured night sky',
    hidden: 'Textured night sky with the ornament hidden',
    rectangle: 'Glass ornament with a visible rectangular backing',
    missing: 'Textured night sky with the requested ornament missing',
  }[mode]);
}
byId('layer').addEventListener('change', drawScene);
drawScene();

const guideStorageKey = 'nightjar-inspection-guide';
const guideWindow = byId('guide-window');
const guideActions = byId('guide-actions');
const guideStart = byId('guide-start');
const guideStatus = byId('guide-status');
const settings = byId('open-settings');
let scrollFrame;
let guideResult = '';

try {
  const savedResult = localStorage.getItem(guideStorageKey);
  if (savedResult === 'skipped' || savedResult === 'continued') guideResult = savedResult;
} catch {
  guideStatus.textContent = 'Guide ready. Local storage is unavailable.';
}
if (guideResult) {
  settings.hidden = false;
  guideStatus.textContent = `Guide ${guideResult}. Settings is available.`;
}

function startGuide() {
  cancelAnimationFrame(scrollFrame);
  guideWindow.scrollTop = 0;
  const moving = byId('moving-target').checked;
  byId(moving ? 'moving-dock' : 'fixed-dock').append(guideActions);
  guideActions.hidden = false;
  // Keep enough of the moving action visible for the press, then let it scroll away.
  if (moving) {
    guideWindow.scrollTop = byId('moving-dock').getBoundingClientRect().top - guideWindow.getBoundingClientRect().top - 24;
  }
  settings.hidden = true;
  guideStatus.textContent = 'Guide active.';
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const initialScroll = guideWindow.scrollTop;
  const startedAt = performance.now();
  function scroll(now) {
    const distance = Math.max(0, (now - startedAt - 220) * 0.12);
    guideWindow.scrollTop = initialScroll + Math.min(distance, 240);
    if (distance < 240) scrollFrame = requestAnimationFrame(scroll);
  }
  scrollFrame = requestAnimationFrame(scroll);
}

function finishGuide(result) {
  if (guideActions.hidden) return;
  cancelAnimationFrame(scrollFrame);
  guideResult = result;
  guideActions.hidden = true;
  settings.hidden = false;
  try {
    localStorage.setItem(guideStorageKey, result);
    guideStatus.textContent = `Guide ${result}. Settings is available.`;
  } catch {
    guideStatus.textContent = `Guide ${result} for this visit. Local storage is unavailable.`;
  }
  settings.focus();
}

guideStart.addEventListener('click', startGuide);
byId('guide-skip').addEventListener('click', () => finishGuide('skipped'));
byId('guide-continue').addEventListener('click', () => finishGuide('continued'));
settings.addEventListener('click', () => {
  byId('settings-state').textContent = `Guide ${guideResult}.`;
  byId('settings-panel').showModal();
});

const recordPanel = byId('record-panel');
const rulesPanel = byId('rules-panel');
let recordOpener;
for (const button of document.querySelectorAll('#record-rail button')) {
  button.addEventListener('click', () => {
    recordOpener = button;
    byId('record-title').textContent = button.textContent;
    recordPanel.showModal();
  });
}
byId('open-rules').addEventListener('click', () => rulesPanel.showModal());

function onDismiss(panel, closeButton, restoreFocus) {
  const dismiss = (event) => {
    event.preventDefault();
    panel.close();
    restoreFocus();
  };
  // Restore focus in the same event as dismissal, before another Tab can run.
  panel.addEventListener('cancel', dismiss);
  closeButton.addEventListener('click', dismiss);
}

onDismiss(rulesPanel, byId('close-rules'), () => byId('open-rules').focus());
onDismiss(recordPanel, byId('close-record'), () => {
  recordOpener.scrollIntoView({ block: 'nearest', inline: 'center' });
  recordOpener.focus({ preventScroll: true });
});

const saves = {
  early: { name: 'Nightjar', station: 'West dock', deliveries: 3, day: 2 },
  late: { name: 'Nightjar', station: 'North crossing', deliveries: 18, day: 9 },
};
const saveStorageKey = 'nightjar-inspection-active-save';
const saveList = byId('save-list');
const saveStatus = byId('save-status');
const confirmSave = byId('confirm-save');
const cancelSave = byId('cancel-save');
let activeSave = 'early';
let selectedSave = '';
let pendingWrite;

function progress(save) {
  return `Day ${save.day} · ${save.station} · ${save.deliveries} deliveries`;
}

try {
  const storedSave = localStorage.getItem(saveStorageKey);
  if (Object.hasOwn(saves, storedSave)) activeSave = storedSave;
  else if (storedSave !== null) saveStatus.textContent = 'Unrecognized local selection. Showing the initial sample.';
} catch {
  saveStatus.textContent = 'Local storage is unavailable. Original exports are still available.';
}

const saveChoices = Object.entries(saves).map(([id, save]) => {
  const card = document.createElement('div');
  const title = document.createElement('h3');
  title.textContent = save.name;
  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'selected-save';
  input.value = id;
  const label = document.createElement('label');
  label.className = 'inline';
  label.append(input, ' ' + progress(save));
  const download = document.createElement('a');
  download.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(save, null, 2));
  download.download = `nightjar-${id}.json`;
  download.textContent = `Export day ${save.day} original`;
  card.append(title, label, download);
  saveList.append(card);
  input.addEventListener('change', () => {
    selectedSave = id;
    updateSaves();
  });
  return input;
});

function updateSaves() {
  const save = saves[activeSave];
  byId('active-save').textContent = `Active save: ${save.name} · ${progress(save)}`;
  confirmSave.disabled = Boolean(pendingWrite) || !selectedSave || selectedSave === activeSave;
  cancelSave.disabled = !selectedSave;
  for (const input of saveChoices) {
    input.checked = input.value === selectedSave;
    input.disabled = Boolean(pendingWrite);
  }
}

confirmSave.addEventListener('click', () => {
  const next = selectedSave;
  saveStatus.textContent = `Saving day ${saves[next].day} locally. Cancel before the write completes.`;
  // The delay simulates pending I/O; the subsequent localStorage write is real.
  pendingWrite = setTimeout(() => {
    pendingWrite = undefined;
    const returnChoice = saveChoices.find((input) => input.value === next);
    try {
      localStorage.setItem(saveStorageKey, next);
      activeSave = next;
      selectedSave = '';
      saveStatus.textContent = `Day ${saves[next].day} saved locally.`;
    } catch {
      saveStatus.textContent = 'Local write failed. The active save and both original exports are unchanged.';
    }
    updateSaves();
    returnChoice.focus();
  }, 1400);
  updateSaves();
  cancelSave.focus();
});

cancelSave.addEventListener('click', () => {
  clearTimeout(pendingWrite);
  pendingWrite = undefined;
  const cancelledChoice = saveChoices.find((input) => input.value === selectedSave);
  selectedSave = '';
  saveStatus.textContent = 'Cancelled. The active save is unchanged.';
  updateSaves();
  cancelledChoice.focus();
});
updateSaves();
