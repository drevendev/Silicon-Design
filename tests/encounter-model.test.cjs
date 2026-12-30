'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {snapshot, recruits, last} = require('../examples/encounter/model.js');

test('The same four offers become one affordable captain and two companions', () => {
  assert.deepEqual(Object.values(recruits).map(r=>[r.gear,r.health,r.speed,r.reach,r.cost]),[
    ['kite',8,2,1,3],['bow',4,4,3,2],['bell',5,1,2,2],['spear',7,3,2,3]
  ]);
  for (const [id,r] of Object.entries(recruits)) {
    const initial = snapshot(id,0);
    assert.ok(initial.team.includes(id));
    assert.equal(new Set(initial.team).size,3);
    assert.equal(initial.purse,3-r.cost);
    assert.equal(initial.next,'scout');
    assert.deepEqual(initial.history,[]);
    const result = snapshot(id,last);
    assert.deepEqual(result.team,initial.team);
    assert.equal(result.purse,initial.purse);
    assert.equal(result.hp.soot,2);
    assert.equal(result.hp.moss,5);
  }
  assert.throws(()=>snapshot('unknown',0),RangeError);
  for (const i of [-1,0.5,last+1]) assert.throws(()=>snapshot('ash',i),RangeError);
});

test('Intent cannot reveal a roll, contact commits once and settlement preserves each result', () => {
  const turn = frame => snapshot('ash',frame);
  const hits = [
    ['scout',['soot'],8,4,false,1],
    ['hammer',['ash'],8,4,true,2],
    ['furnace',['ash','soot'],4,0,true,4],
    ['moss',['soot'],4,2,true,5]
  ];
  for (const [i,[actor,targets,ash,soot,split,count]] of hits.entries()) {
    const aim = turn(3*i+1), contact = turn(3*i+2), after = turn(3*i+3);
    assert.equal(aim.actor,actor);
    assert.deepEqual(aim.targets,targets);
    assert.deepEqual(aim.history,turn(3*i).history);
    assert.deepEqual(contact.hp,{ash,soot,moss:5});
    assert.equal(contact.split,split);
    assert.equal(contact.history.length,count);
    assert.deepEqual(contact.history,after.history);
    assert.deepEqual(contact.hp,after.hp);
    assert.equal(after.split,split);
  }
  assert.deepEqual(turn(last).history.map(e=>[e.result,e.change]),
    [['miss',0],['split',0],['hit',-4],['hit',-4],['revive',2]]);
  assert.equal(turn(4).split,false);
  assert.equal(turn(last).next,null);
});

test('Flint has no shield. The sweep fells two and the bell returns only Soot', () => {
  assert.equal(snapshot('flint',5).hp.flint,4);
  assert.deepEqual(snapshot('flint',8).hp,{flint:0,soot:0,moss:5});
  const result = snapshot('flint',last);
  assert.equal(result.split,false);
  assert.deepEqual(result.hp,{flint:0,soot:2,moss:5});
});
