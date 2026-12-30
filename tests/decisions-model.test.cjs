const {test}=require('node:test');const assert=require('node:assert/strict');const D=require('../examples/decisions/model.js');
const choose=s=>D.command(s,{type:'choose',id:'copy-0'}).state;
const preview=s=>D.command(s,{type:'preview'}).state;
test('cancel retains a useful draft; preview never charges',()=>{let s=choose(D.game());s=D.command(s,{type:'note',note:'Ёжик / retain this exact draft'}).state;s=preview(s);s=D.command(s,{type:'cancel'}).state;assert.equal(s.funds,30);assert.equal(s.accepted.length,0);assert.equal(s.draft.note,'Ёжик / retain this exact draft');assert.equal(s.preview,null);assert.equal(D.guide(s),'preview');});
test('stale and unavailable confirmations are atomic, then a refreshed valid order can succeed',()=>{let s=preview(choose(D.game()));s=D.command(s,{type:'stock',id:'copy-0',stock:0}).state;let r=D.command(s,{type:'commit'});assert.equal(r.outcome,'refused');assert.equal(r.reason,'stock');assert.equal(r.event,null);assert.equal(r.state.funds,30);assert.equal(r.state.accepted.length,0);assert.equal(r.state.draft.id,'copy-0');s=D.command(r.state,{type:'stock',id:'copy-0',stock:1}).state;r=D.command(preview(s),{type:'commit'});assert.equal(r.state.funds,24);assert.equal(r.state.offers[0].stock,0);assert.equal(r.state.accepted.length,1);assert.equal(D.guide(r.state),'hang');assert.equal(D.command(r.state,{type:'commit'}).event,null);});
test('required hanging choice is independent of rendering and survives restore/skip',()=>{let s=D.command(preview(choose(D.game())),{type:'commit'}).state;assert.deepEqual(D.restoreGame(JSON.stringify(s)),s);assert.equal(s.hung.length,0);const r=D.command(s,{type:'hang'});assert.equal(r.state.hung.length,1);assert.equal(D.command(r.state,{type:'hang'}).event,null);assert.equal(D.guide(r.state),'done');assert.equal(D.guide(D.command(s,{type:'skip'}).state),'skipped');});
test('compact and full projections preserve legacy physical facts',()=>{const item=D.game().offers[1],f=D.fact(item),ru=D.fact(item,'ru');assert.equal(f.effect,2);assert.equal(f.remaining,1);assert.equal(f.revision,1);assert.match(f.short,/\+2/);assert.match(f.full,/Revision 1/);assert.match(ru.short,/\+2/);assert.equal(D.fact(D.game().offers[0]).effect,3);});
test('unreadable or structurally invalid originals cannot masquerade as restored work',()=>{for(const raw of ['{bad','null','{}','{"format":1,"offers":[],"accepted":[]}',JSON.stringify({...D.game(),funds:-1})])assert.equal(D.restoreGame(raw),null);assert.ok(D.restoreGame(JSON.stringify(D.game())));});
test('one paused-schedule manual attempt owns its workspace and duplicate start is ignored',()=>{let s=D.work(D.desk(),{type:'start'}).state;s=D.work(s,{type:'select',id:'B'}).state;s=D.work(s,{type:'start'}).state;assert.equal(s.job.workspace,'A');assert.equal(s.selected,'B');assert.equal(s.serial,1);assert.equal(s.scheduling,false);});
test('stopping waits for release; late and duplicate replies do not create results',()=>{let s=D.work(D.desk(),{type:'start'}).state;s=D.work(s,{type:'pause'}).state;assert.equal(s.job.stage,'stopping');s=D.work(s,{type:'reply',id:1}).state;assert.equal(s.attempts.length,0);s=D.work(s,{type:'reply',id:1,stopped:true}).state;assert.equal(s.attempts[0].result,'stopped');assert.equal(s.job,null);s=D.work(s,{type:'start'}).state;const before=structuredClone(s);s=D.work(s,{type:'reply',id:1}).state;assert.deepEqual(s,before);});
test('all outcomes stay distinct; duplicate reply cannot append another attempt',()=>{for(const scenario of ['success','no_inputs','no_match','incompatible','draft','processing_error','save_error']){let s=D.work(D.desk(),{type:'start',scenario}).state;for(let i=0;i<4;i++)s=D.work(s,{type:'reply',id:1}).state;assert.equal(s.attempts.length,1);assert.equal(s.attempts[0].result,scenario);assert.equal(Boolean(s.attempts[0].draft),['success','draft','save_error'].includes(scenario));assert.equal(s.attempts[0].saved,scenario==='success');assert.equal(s.job,null);assert.equal(s.scheduling,false);}});
test('old notice stays dismissed, new attempt has a distinct identity, and changed configuration rejects stale readiness',()=>{let s=D.work(D.desk(),{type:'start',scenario:'no_inputs'}).state;s=D.work(s,{type:'reply',id:1}).state;s=D.work(s,{type:'dismiss',id:1}).state;s=D.work(s,{type:'start',scenario:'no_inputs'}).state;s=D.work(s,{type:'reply',id:2}).state;assert.deepEqual(s.dismissed,[1]);assert.deepEqual(s.attempts.map(x=>x.id),[1,2]);s=D.work(s,{type:'check'}).state;s=D.work(s,{type:'config'}).state;s=D.work(s,{type:'checked'}).state;assert.equal(s.ready,false);s=D.work(s,{type:'check'}).state;s=D.work(s,{type:'checked'}).state;assert.equal(s.ready,true);});

test('refusal names the actual unmet condition rather than inventing a change',()=>{let s=preview(choose(D.game()));s.funds=0;const r=D.command(s,{type:'commit'});assert.equal(r.reason,'funds');assert.equal(r.state.funds,0);assert.equal(r.state.accepted.length,0);assert.ok(r.state.draft);});

test('only consistent physical orders and receipts resume, including spent legacy copies',()=>{
  const restore = s => D.restoreGame(JSON.stringify(s));
  const exhausted = D.game();
  exhausted.offers[0].remaining = 0;
  assert.equal(restore(exhausted),null);
  let state = D.command(preview(choose(D.game())),{type:'commit'}).state;
  for (const type of ['choose','preview','commit','hang','hang']) {
    state = D.command(state,{type,id:'copy-1'}).state;
    assert.deepEqual(restore(state),state);
  }
  for (const damage of [
    s=>{s.accepted[0].copy.id=s.accepted[0].fact.id='missing';},
    s=>{s.accepted[0].copy.kind='0';},
    s=>{s.accepted[0].copy.remaining=-1;},
    s=>{s.accepted[0].fact.effect=99;},
    s=>{s.accepted[0].fact=null;},
    s=>{s.accepted[1]={...s.accepted[0],id:'accepted-2'};},
    s=>{s.hung.reverse();},
    s=>{s.funds++;}
  ]) {
    const broken = structuredClone(state);
    damage(broken);
    assert.equal(restore(broken),null);
  }
  const quote = preview(choose(D.game()));
  quote.preview.cost++;
  assert.equal(restore(quote),null);
});

test('a later draft and unplaced orders take priority over a completed lantern',()=>{
  let state = D.command(preview(choose(D.game())),{type:'commit'}).state;
  for (const [type,id,step] of [
    ['hang',null,'done'],['choose','copy-1','preview'],['preview',null,'confirm'],
    ['commit',null,'hang'],['choose','copy-2','preview'],['preview',null,'confirm'],
    ['commit',null,'hang'],['hang',null,'hang'],['hang',null,'done'],
    ['skip',null,'skipped'],['choose','copy-3','skipped']
  ]) {
    state = D.command(state,{type,id}).state;
    assert.equal(D.guide(D.restoreGame(JSON.stringify(state))),step);
  }
});

test('desk resumes all reachable stages and rejects malformed jobs, attempts and notices',()=>{
  const restore = s => D.restoreDesk(JSON.stringify(s));
  let state = D.desk();
  function apply(action) {
    state = D.work(state,action).state;
    assert.deepEqual(restore(state),state);
  }
  for (const scenario of ['success','no_inputs','no_match','incompatible','draft','processing_error','save_error']) {
    apply({type:'start',scenario});
    for(let i=0;i<4;i++) apply({type:'reply',id:state.serial});
  }
  apply({type:'dismiss',id:1});
  apply({type:'check'}); apply({type:'config'}); apply({type:'checked'});
  apply({type:'check'}); apply({type:'checked'});
  apply({type:'start'}); apply({type:'pause'}); apply({type:'reply',id:state.serial,stopped:true});
  apply({type:'start'});
  for (const damage of [
    s=>{s.attempts[0]=null;},s=>{s.attempts[0].result='missing';},
    s=>{s.attempts[1].id=1;},s=>{s.attempts[1].workspace='C';},
    s=>{s.dismissed.push(900);},s=>{s.job.stage='unknown';},
    s=>{s.job.scenario='constructor';},s=>{s.check.pending=true;}
  ]) {
    const broken = structuredClone(state);
    damage(broken);
    assert.equal(restore(broken),null);
  }
  assert.equal(D.restoreDesk('{'),null);
});

function storage(data = new Map()) {
  return {
    getItem:key=>data.get(key)??null,
    setItem:(key,raw)=>data.set(key,raw),
    removeItem:key=>data.delete(key)
  };
}

test('saving never replaces a different original or a newer session already in storage',()=>{
  const data = new Map(), store = storage(data);
  const load = ()=>D.session(()=>store,'game',D.restoreGame,true);
  data.set('game','{broken');
  data.set('game-original','');
  assert.equal(load().save(D.game()),false);
  assert.equal(data.get('game'),'{broken');
  assert.equal(data.get('game-original'),'');
  data.clear();
  const first=load(), second=load();
  assert.ok(first.save(D.game()));
  assert.ok(first.save(choose(D.game())));
  assert.equal(second.save(D.game()),false);
  assert.equal(second.issue,'changed');
  assert.equal(second.reset(),false);
  assert.deepEqual(load().state,choose(D.game()));
  data.set('game','');
  const denied=load();
  store.setItem=()=>{throw Error('quota');};
  assert.equal(denied.save(D.game()),false);
  assert.equal(denied.issue,'unavailable');
  assert.equal(data.get('game'),'');
});

test('independent tabs copy a legacy order and diagnostic once and never write shared keys',()=>{
  const order = D.command(preview(choose(D.game())),{type:'commit'}).state;
  const raw = JSON.stringify(order), original = '{malformed';
  const shared = new Map([['game',raw],['game-original',original]]);
  const historic = {getItem:key=>shared.get(key)??null};
  const open = store => D.session(()=>store,'game',D.restoreGame,true,()=>historic);
  const a = storage(), b = storage();
  const first = open(a), second = open(b);
  assert.equal(first.imported,true);
  assert.equal(first.original,original);
  assert.deepEqual(second.state,order);
  assert.ok(first.save(D.command(first.state,{type:'hang'}).state));
  assert.ok(second.reset());
  assert.equal(b.getItem('game-original'),null);
  assert.equal(open(b).state,null);
  assert.equal(open(b).imported,false);
  assert.equal(open(a).imported,false);
  assert.equal(open(a).original,original);
  assert.deepEqual(open(a).state.hung,['accepted-1']);
  assert.equal(shared.get('game'),raw);
  assert.equal(shared.get('game-original'),original);
});

test('a failed migration retains the old record and a failed reset keeps the active data',()=>{
  const historic = storage(), tab = storage(), set = tab.setItem;
  const raw = JSON.stringify(choose(D.game()));
  historic.setItem('game',raw);
  historic.setItem('game-original','');
  const load = ()=>D.session(()=>tab,'game',D.restoreGame,true,()=>historic);
  tab.setItem=(key,value)=>{if(key==='game') throw Error('full'); set(key,value);};
  const blocked = load();
  assert.equal(blocked.issue,'unavailable');
  assert.equal(blocked.state.draft.id,'copy-0');
  assert.equal(tab.getItem('game-original'),null);
  assert.equal(blocked.save(D.game()),false);
  assert.equal(historic.getItem('game'),raw);
  tab.setItem=set;
  const session = load();
  assert.equal(session.issue,null);
  tab.setItem=()=>{throw Error('full');};
  assert.equal(session.reset(),false);
  assert.equal(session.issue,'reset');
  assert.equal(tab.getItem('game'),raw);
  assert.equal(tab.getItem('game-original'),'');
});

test('unavailable shared storage leaves the private tab operable',()=>{
  const store=storage();
  const load=()=>D.session(()=>store,'desk',D.restoreDesk,false,()=>{throw Error('denied');});
  const started = D.work(D.desk(),{type:'start'}).state;
  assert.ok(load().save(started));
  assert.deepEqual(load().state,started);
  assert.ok(load().reset());
  assert.equal(load().state,null);
});
