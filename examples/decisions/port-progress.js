'use strict';

// Each port writes a deterministic snapshot. Restore only a state reachable
// through its own rules, leaving unreadable data alone until an explicit restart.
function portProgress(key, rebuild, ru = false) {
  const notice = document.getElementById('storage-status');
  const promise = document.getElementById('persistence');
  let blocked = false;
  function warn(invalid) {
    blocked = true;
    promise.hidden = true;
    notice.hidden = false;
    notice.textContent = invalid
      ? (ru ? 'Сохранение не читается. Игра идёт без записи. «Начать заново» заменит сохранение.'
            : 'Unreadable progress. Playing without saving. Restart to replace the saved game.')
      : (ru ? 'Не удалось сохранить игру. При перезагрузке изменения могут пропасть.'
            : 'Saving unavailable. Changes may be lost on reload.');
  }
  return {
    load() {
      let raw;
      try { raw = sessionStorage.getItem(key); }
      catch { warn(false); return null; }
      if (raw === null) return null;
      try {
        const saved = JSON.parse(raw);
        const replay = rebuild(saved);
        if (replay && JSON.stringify(replay) === JSON.stringify(saved)) return replay;
      } catch { /* Invalid JSON or incomplete snapshot. */ }
      warn(true);
      return null;
    },
    save(state, restart = false) {
      if (blocked && !restart) return;
      try {
        sessionStorage.setItem(key, JSON.stringify(state));
        blocked = false;
        promise.hidden = false;
        notice.hidden = true;
      } catch { warn(false); }
    }
  };
}
