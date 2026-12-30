'use strict';
const $ = id => document.getElementById(id);
const session = Decisions.session(() => sessionStorage, 'silicon-desk-1', Decisions.restoreDesk, false, () => localStorage);
let state = session.state ?? Decisions.desk(), lang = new URLSearchParams(location.search).get('lang') === 'ru' ? 'ru' : 'en', lastId = 0;
const stageCopy={preparing:['Preparing input','Подготовка исходника'],processing:['Preparing the reading copy','Обработка материала'],checking:['Checking the copy','Проверка копии'],saving:['Saving the copy','Сохранение копии'],stopping:['Stop requested; waiting for worker release','Остановка запрошена; ожидается освобождение исполнителя']};
const results={success:['Reading copy saved. Open copy.','Копия сохранена. Открыть копию.'],no_inputs:['No input. Add a source before another attempt.','Нет исходника. Добавьте источник перед новой попыткой.'],no_match:['No matching passage. Adjust the selection.','Совпадений нет. Измените выбор.'],incompatible:['Input is incompatible. Review supported text.','Исходник несовместим. Проверьте формат текста.'],draft:['Unreviewed draft retained. Open draft.','Черновик сохранён без проверки. Открыть черновик.'],processing_error:['Processing failed. Open attempt details.','Обработка не удалась. Открыть сведения о попытке.'],save_error:['Saving failed. Unsaved draft retained here. Open draft.','Сохранение не удалось. Несохранённый черновик остаётся здесь. Открыть черновик.'],stopped:['Stopped; no new copy. Open attempt.','Остановлено; новой копии нет. Открыть попытку.']};
const text=pair=>pair[lang==='ru'?1:0];
function send(action) {
  const r = Decisions.work(state,action);
  if (!session.save(r.state) && session.issue === 'changed') {
    render();
    return {state, outcome:'unchanged'};
  }
  state = r.state;
  if (state.job) lastId = state.job.id;
  render();
  return r;
}
const noticeNodes=new Map(),attemptNodes=new Map();
function openAttempt(id,button) {
  const a = state.attempts.find(x=>x.id===id);
  // Let the dialog restore the caller before the next keyboard action.
  button.focus({preventScroll:true});
  $('reader-title').textContent=`${lang==='ru'?'Попытка':'Attempt'} ${id} / ${a.workspace}`;$('reader-result').textContent=text(results[a.result]);$('reader-source').textContent=`attempt-${id} / workspace-${a.workspace} / ${a.result}\n${lang==='ru'?'Полный исходник: ':'Exact source: '}${a.input||'∅'}\n\n${a.draft?(a.saved?text(['Saved simulated copy: ','Сохранённая копия в симуляции: ']):text(['Retained unsaved/unreviewed draft: ','Несохранённый или непроверенный черновик: ']))+a.draft:text(['No draft exists for this outcome.','Черновика для этого исхода нет.'])}`;$('reader').showModal();$('close-reader').focus();
}
function itemNode(a,notice){const el=document.createElement('article');el.className=notice?'notice':'attempt';const p=document.createElement('p'),open=document.createElement('button');open.id=(notice?'notice-':'attempt-')+a.id;open.onclick=()=>openAttempt(a.id,open);el.append(p,open);if(notice){const dismiss=document.createElement('button');dismiss.className='dismiss';dismiss.onclick=()=>{send({type:'dismiss',id:a.id});$('attempt-log').open=true;$('attempt-'+a.id).focus();};el.append(dismiss);}return el;}
function render(){document.documentElement.lang=lang;$('lang').value=lang;$('title').textContent=text(['The document desk','Стол подготовки документов']);$('simulation').textContent=text(['Deterministic simulation. Use Advance stage; no service is running.','Детерминированная симуляция. Этапы переключаются вручную; реального сервиса нет.']);$('selected').textContent=text(['Selected workspace ','Выбрано пространство '])+state.selected;
$('storage-status').textContent = Decisions.storageNotice(session.issue, lang);
$('storage-status').hidden = !session.issue;
$('tab-note').textContent = Decisions.tabNotice(session, lang);
$('tab-note').hidden = Boolean(session.issue);
$('reset').textContent = text(['Reset desk in this tab','Сбросить состояние стола в этой вкладке']);
for(const id of ['A','B'])$('workspace-'+id).setAttribute('aria-pressed',String(state.selected===id));$('schedule').checked=state.scheduling;$('schedule-label').textContent=text(['Automatic scheduling','Автоматическое расписание']);
$('ownership').textContent=state.job?text(['Worker belongs to ','Исполнитель занят пространством '])+state.job.workspace+text(['. This selected command affects ','. Выбранная команда относится к '])+state.selected+'.':text(['Worker idle. Scheduling ','Исполнитель свободен. Расписание '])+text(state.scheduling?['enabled.','включено.']:['paused. Manual work runs once.','приостановлено. Ручная команда запускает одну попытку.']);
$('start').textContent=text(['Prepare one copy','Подготовить одну копию']);$('start').disabled=Boolean(state.job);$('pause').textContent=text(['Request stop','Запросить остановку']);$('pause').disabled=!state.job||state.job.stage==='stopping';$('stage').textContent=state.job?`#${state.job.id} / ${state.job.workspace}: ${text(stageCopy[state.job.stage])}`:text(['Idle; outcomes remain below.','Ожидание; результаты попыток остаются ниже.']);$('history-label').textContent=text(['Attempt history','История попыток'])+', '+state.attempts.length;
for(const a of state.attempts){for(const [map,container,isNotice] of [[attemptNodes,$('history'),false],[noticeNodes,$('notices'),true]]){if(!map.has(a.id)){map.set(a.id,itemNode(a,isNotice));container.append(map.get(a.id));}const el=map.get(a.id);el.hidden=isNotice&&(state.dismissed.includes(a.id)||state.attempts.some(later=>later.workspace===a.workspace&&later.id>a.id));el.querySelector('p').textContent=`#${a.id} / ${a.workspace}: ${text(results[a.result])}`;el.querySelector('button').textContent=text(['Open attempt ','Открыть попытку '])+a.id;if(isNotice)el.querySelector('.dismiss').textContent=text(['Dismiss','Скрыть']);}}
$('readiness').textContent=state.check?.pending?text(['Check pending for configuration ','Проверка конфигурации '])+state.check.id:state.ready?text(['Readiness observed for current configuration.','Готовность текущей конфигурации проверена.']):text(['Current configuration has no successful check.','Для текущей конфигурации нет успешной проверки.']);}
for(const id of ['A','B'])$('workspace-'+id).onclick=()=>send({type:'select',id});$('schedule').onchange=()=>send({type:'schedule',enabled:$('schedule').checked});$('start').onclick=()=>send({type:'start',scenario:$('scenario').value});$('pause').onclick=()=>send({type:'pause'});$('advance').onclick=()=>send({type:'reply',id:state.job?.id||lastId});$('ack').onclick=()=>send({type:'reply',id:state.job?.id||lastId,stopped:true});$('check').onclick=()=>send({type:'check'});$('config').onclick=()=>send({type:'config'});$('checked').onclick=()=>send({type:'checked'});$('lang').onchange=()=>{lang=$('lang').value;render();};$('close-reader').onclick=()=>$('reader').close();
$('reset').onclick=()=>{if (session.reset()) location.reload(); else render();};
window.deskQA={state:()=>JSON.parse(JSON.stringify(state)),send};render();
