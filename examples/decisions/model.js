/* Original deterministic teaching models. No network, timers or presentation authority. */
(function (root) {
  'use strict';
  const names = [
    ['Copper wren', 'Медный крапивник'], ['Glass moth', 'Стеклянный мотылёк'],
    ['Paper moon', 'Бумажная луна'], ['Reed star', 'Тростниковая звезда'],
    ['Winter seed', 'Зимнее семечко']
  ];
  const clone = value => JSON.parse(JSON.stringify(value));
  const count = n => Number.isSafeInteger(n) && n >= 0;
  function game() {
    return {format: 1, funds: 30, epoch: 0, offers: names.map((_, i) => ({id: 'copy-' + i, kind: i, revision: i === 1 ? 1 : 2, stock: 1, remaining: i === 1 ? 1 : 2})), draft: null, preview: null, accepted: [], hung: [], skipped: false};
  }
  function fact(copy, lang = 'en') {
    const ru = lang === 'ru', cost = 6 + copy.kind;
    const effect = copy.revision === 1 ? 2 : 3;
    const uses = `${copy.remaining} ${copy.remaining === 1 ? 'use' : 'uses'}`;
    return {id: copy.id, revision: copy.revision, cost, effect, remaining: copy.remaining,
      name: names[copy.kind][ru ? 1 : 0],
      short: ru ? `При подвешивании: +${effect} света (${copy.remaining} примен.)` : `When hung: +${effect} light (${uses})`,
      full: ru ? `Редакция ${copy.revision}. Эффект +${effect} света фиксируется при принятии заказа и срабатывает при подвешивании. Осталось применений у этого экземпляра: ${copy.remaining}. Цена: ${cost}.` : `Revision ${copy.revision}. The +${effect} light effect is captured when this order is accepted and triggers when hung. This physical copy has ${uses} remaining. Price: ${cost}.`};
  }
  function restoreGame(raw) {
    try {
      const s = JSON.parse(raw), base = game();
      if (s?.format !== 1 || !count(s.funds) || !count(s.epoch) || typeof s.skipped !== 'boolean') return null;
      if (!Array.isArray(s.offers) || s.offers.length !== base.offers.length || !Array.isArray(s.accepted) || !Array.isArray(s.hung)) return null;
      if (!s.offers.every((x, i) => x.id === base.offers[i].id && x.kind === i && [1,2].includes(x.revision) && [0,1].includes(x.stock) && count(x.remaining))) return null;
      const selected = s.offers.find(x => x.id === s.draft?.id);
      if (s.draft !== null && (!selected || typeof s.draft.note !== 'string')) return null;
      if (s.preview !== null && (!selected || s.preview.id !== selected.id || !count(s.preview.epoch) || s.preview.epoch > s.epoch || s.preview.cost !== fact(selected).cost)) return null;
      // Each accepted order spends one physical copy. Hanging consumes one use in order.
      if (s.accepted.length > s.offers.length || s.epoch < s.accepted.length || s.hung.length > s.accepted.length) return null;
      const used = new Set();
      let funds = base.funds;
      for (const [i, order] of s.accepted.entries()) {
        const {id, copy, fact: receipt, note} = order;
        const item = s.offers.find(x => x.id === copy.id);
        if (!item || used.has(item.id) || id !== 'accepted-' + (i+1) || typeof note !== 'string') return null;
        if (item.stock !== 0 || copy.stock !== 0 || item.kind !== copy.kind || item.revision !== copy.revision || item.remaining !== copy.remaining) return null;
        const hung = i < s.hung.length;
        if (hung && s.hung[i] !== id) return null;
        if (hung) base.offers[item.kind].remaining--;
        const before = fact({...item, remaining: item.remaining + Number(hung)});
        if (!before.remaining || !['id','cost','effect','revision','remaining'].every(k => receipt[k] === before[k])) return null;
        used.add(item.id);
        funds -= before.cost;
      }
      if (s.funds !== funds || s.offers.some((item,i) => item.remaining !== base.offers[i].remaining)) return null;
      return s;
    } catch { return null; }
  }
  function guide(s) {
    if (s.skipped) return 'skipped';
    if (s.preview) return 'confirm';
    if (s.draft) return 'preview';
    if (s.accepted.length > s.hung.length) return 'hang';
    return s.hung.length ? 'done' : 'choose';
  }
  function command(state, action) {
    const s = clone(state); let outcome = 'unchanged', event = null, reason = null;
    if (action.type === 'choose' && s.offers.some(x => x.id === action.id)) { s.draft = {id: action.id, note: action.note || ''}; s.preview = null; outcome = 'draft'; }
    if (action.type === 'note' && s.draft) s.draft.note = action.note;
    if (action.type === 'preview' && s.draft) { const f = fact(s.offers.find(x => x.id === s.draft.id)); s.preview = {epoch: s.epoch, id: s.draft.id, cost: f.cost}; outcome = 'preview'; }
    if (action.type === 'cancel') { s.preview = null; outcome = 'cancelled'; }
    if (action.type === 'stock') { s.offers.find(x => x.id === action.id).stock = action.stock; s.epoch++; }
    if (action.type === 'commit' && s.preview && s.draft) {
      const item = s.offers.find(x => x.id === s.draft.id), f = fact(item);
      if (s.preview.epoch !== s.epoch || item.stock < 1 || s.funds < f.cost) { outcome = 'refused';reason=item.stock<1?'stock':s.funds<f.cost?'funds':'stale'; }
      else {
        s.funds -= f.cost; item.stock--; s.epoch++;
        event = {id: 'accepted-' + (s.accepted.length + 1), copy: clone(item), fact: f, note: s.draft.note};
        s.accepted.push(event); s.preview = null; s.draft = null; outcome = 'accepted';
      }
    }
    if (action.type === 'hang') {
      const next = s.accepted.find(x => !s.hung.includes(x.id));
      if (next) { s.hung.push(next.id); next.copy.remaining--; s.offers.find(x=>x.id===next.copy.id).remaining=next.copy.remaining; outcome = 'hung'; event = {id: 'hung-' + next.id}; }
    }
    if (action.type === 'skip') s.skipped = true;
    return {state: s, outcome, event, reason};
  }
  function desk() { return {format: 1, selected: 'A', scheduling: false, serial: 0, job: null, attempts: [], dismissed: [], config: 0, check: null, ready: false}; }
  const stages = ['preparing', 'processing', 'checking', 'saving'];
  const scenarios = ['success','no_inputs','no_match','incompatible','draft','processing_error','save_error'];
  function restoreDesk(raw) {
    try {
      const s = JSON.parse(raw);
      const workspace = id => id === 'A' || id === 'B';
      const job = (x, id) => x?.id === id && workspace(x.workspace) && scenarios.includes(x.scenario)
        && (stages.includes(x.stage) || x.stage === 'stopping') && typeof x.input === 'string';
      if (s?.format !== 1 || !workspace(s.selected) || typeof s.scheduling !== 'boolean' || typeof s.ready !== 'boolean' || !count(s.config)) return null;
      if (!Array.isArray(s.attempts) || !Array.isArray(s.dismissed) || s.serial !== s.attempts.length + Number(s.job !== null)) return null;
      if (s.job !== null && !job(s.job, s.serial)) return null;
      for (const [i, a] of s.attempts.entries()) {
        if (!job(a, i + 1)) return null;
        if (a.stage === 'stopping') {
          if (a.result !== 'stopped' || a.saved !== undefined || a.draft !== undefined) return null;
        } else {
          const draft = ['success','draft','save_error'].includes(a.scenario);
          if (a.result !== a.scenario || a.saved !== (a.result === 'success') || (draft ? typeof a.draft !== 'string' : a.draft !== null)) return null;
        }
      }
      if (!s.dismissed.every(id => count(id) && id > 0 && id <= s.attempts.length)) return null;
      if (s.check !== null && (!count(s.check.id) || s.check.id > s.config || typeof s.check.pending !== 'boolean')) return null;
      if (s.ready !== Boolean(s.check && !s.check.pending && s.check.id === s.config)) return null;
      return s;
    } catch { return null; }
  }
  function work(state, action) {
    const s = clone(state); let outcome = 'unchanged';
    if (action.type === 'select') s.selected = action.id;
    if (action.type === 'schedule') s.scheduling = action.enabled;
    if (action.type === 'start' && !s.job) { const scenario=action.scenario||'success';s.job = {id: ++s.serial, workspace: s.selected, stage: 'preparing', scenario, input:scenario==='no_inputs'?'':`Source ${s.selected}: Ёжик / river letter / ${s.serial}`}; outcome = 'started'; }
    if (action.type === 'pause' && s.job && s.job.stage !== 'stopping') { s.job.stage = 'stopping'; outcome = 'stopping'; }
    if (action.type === 'reply' && s.job && action.id === s.job.id) {
      if (s.job.stage === 'stopping') {
        if (action.stopped) { s.attempts.push({...s.job, result: 'stopped'}); s.job = null; outcome = 'stopped'; }
      } else if (action.stopped) { /* An unsolicited stop acknowledgement is not a stage reply. */
      } else if (s.job.stage === 'saving' || s.job.scenario === 'no_inputs') {
        const hasDraft=['success','draft','save_error'].includes(s.job.scenario);
        s.attempts.push({...s.job, result: s.job.scenario, draft:hasDraft?s.job.input+'\nReading copy, synthetic / Копия для чтения, симуляция':null, saved:s.job.scenario==='success'}); s.job = null; outcome = 'finished';
      } else s.job.stage = stages[stages.indexOf(s.job.stage) + 1];
    }
    if (action.type === 'dismiss' && !s.dismissed.includes(action.id)) s.dismissed.push(action.id);
    if (action.type === 'config') { s.config++; s.ready = false; }
    if (action.type === 'check') { s.check = {id: s.config, pending: true}; s.ready = false; }
    if (action.type === 'checked' && s.check?.pending) { s.ready = s.check.id === s.config; s.check.pending = false; outcome = s.ready ? 'ready' : 'stale'; }
    return {state: s, outcome};
  }
  // Each top-level tab writes only its own sessionStorage. Older releases used
  // localStorage. Copy their record once without changing either shared key.
  function session(getStore, key, restore, archive = false, getLegacy = null) {
    const backupKey = key + '-original';
    const resetKey = key + '-reset';
    const result = {state: null, original: null, issue: null, imported: false, save, reset};
    let expected, backup = null, invalid = false;
    function previous() {
      try {
        const old = getLegacy();
        return {raw: old.getItem(key), original: archive ? old.getItem(backupKey) : null};
      } catch {
        // A blocked historical store does not disable a working tab store.
        return null;
      }
    }
    try {
      const store = getStore();
      let raw = store.getItem(key);
      if (archive) backup = store.getItem(backupKey);
      if (getLegacy && raw === null && backup === null && store.getItem(resetKey) === null) {
        const old = previous();
        if (old && (old.raw !== null || old.original !== null)) {
          raw = old.raw;
          backup = old.original;
          result.imported = true;
        }
      }
      if (raw !== null) {
        result.state = restore(raw);
        invalid = result.state === null;
        if (invalid) result.issue = archive && (backup === null || backup === raw) ? 'preserving' : 'invalid';
      }
      result.original = invalid ? raw : backup;
      if (result.imported) {
        if (backup !== null) store.setItem(backupKey, backup);
        try {
          if (raw !== null) store.setItem(key, raw);
        } catch (error) {
          if (backup !== null) store.removeItem(backupKey);
          throw error;
        }
      }
      expected = raw;
    } catch { result.issue = 'unavailable'; }
    // A previous page restored from the back/forward cache may be out of date
    // within this same tab. This guard is separate from cross-tab isolation.
    function current(store) {
      if (expected === undefined) throw Error('Unread session');
      if (store.getItem(key) !== expected || (archive && store.getItem(backupKey) !== backup)) {
        result.issue = 'changed';
        return false;
      }
      return true;
    }
    function save(state) {
      try {
        const store = getStore();
        if (!current(store)) return false;
        if (invalid) {
          if (!archive || (backup !== null && backup !== expected)) {
            result.issue = 'invalid';
            return false;
          }
          if (backup === null) store.setItem(backupKey, expected);
          backup = expected;
        }
        const raw = JSON.stringify(state);
        store.setItem(key, raw);
        expected = raw;
        invalid = false;
        result.issue = null;
        return true;
      } catch { result.issue = 'unavailable'; return false; }
    }
    function reset() {
      try {
        const store = getStore();
        if (!current(store)) return false;
        // Mark before deletion so a reset cannot reimport a previous release.
        if (getLegacy) store.setItem(resetKey, '1');
        store.removeItem(key);
        expected = null;
        if (archive) store.removeItem(backupKey);
        return true;
      } catch { result.issue = 'reset'; return false; }
    }
    return result;
  }
  function storageNotice(issue, language) {
    const messages = {
      preserving: ['This save is unreadable. A new session can be saved only after keeping the original separately.', 'Не удалось прочитать данные. Новый сеанс можно сохранить только после отдельного сохранения исходной записи.'],
      invalid: ['Unreadable local data retained. Changes stay in this tab until reset.', 'Не удалось прочитать данные. Исходная запись сохранена. До сброса изменения останутся в этой вкладке.'],
      unavailable: ['Local saving is unavailable. New changes will be lost on reload.', 'Локальное сохранение недоступно. При обновлении страницы новые изменения пропадут.'],
      changed: ['The saved session changed. Copy any unsaved text, then reload to use the current version.', 'Сохранённый сеанс изменился. Скопируйте несохранённый текст и обновите страницу.'],
      reset: ['Could not finish the reset. This session is still open.', 'Не удалось завершить сброс. Сеанс остаётся открытым.']
    };
    return issue ? messages[issue][language === 'ru' ? 1 : 0] : '';
  }
  function tabNotice(session, language) {
    const ru = language === 'ru';
    if (session.imported) return ru
      ? 'Во вкладке открыта копия прежнего сеанса. При закрытии вкладки новые изменения пропадут.'
      : 'This tab opened a copy of an earlier session. Closing the tab ends this copy.';
    return ru ? 'Сеанс длится до закрытия этой вкладки.' : 'This session lasts until you close this tab.';
  }
  const api = {game, restoreGame, fact, guide, command, desk, restoreDesk, work, session, storageNotice, tabNotice};
  if (typeof module !== 'undefined') module.exports = api; else root.Decisions = api;
})(typeof window === 'undefined' ? globalThis : window);
