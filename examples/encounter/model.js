'use strict';

// The displayed state depends only on the draft and the stopped frame.
// Playback, inspection and illustration never resolve a second hit.
const watch = (() => {
  const recruits = {
    ash:   {gear:'kite',  health:8, speed:2, reach:1, cost:3, seat:'front'},
    soot:  {gear:'bow',   health:4, speed:4, reach:3, cost:2, seat:'rear'},
    moss:  {gear:'bell',  health:5, speed:1, reach:2, cost:2, seat:'right'},
    flint: {gear:'spear', health:7, speed:3, reach:2, cost:3, seat:'front'}
  };
  const phases = ['intent','contact','settled'];
  const actors = ['scout','hammer','furnace','moss'];
  const last = phases.length * actors.length;
  function snapshot(pick, frame) {
    if (!Object.hasOwn(recruits,pick) || !Number.isInteger(frame) || frame < 0 || frame > last) {
      throw new RangeError('Unknown recruit or frame');
    }
    const lead = pick === 'flint' ? pick : 'ash';
    const team = [lead, 'moss', 'soot'];
    const hp = Object.fromEntries(team.map(id => [id, recruits[id].health]));
    const targets = [['soot'], [lead], [lead, 'soot'], ['soot']];
    const event = Math.floor((frame - 1) / phases.length);
    const phase = frame ? phases[(frame - 1) % phases.length] : 'formation';
    const history = [];
    let split = false;
    function record(actor, id, result, change) {
      hp[id] += change;
      history.push({actor, id, result, change, after:hp[id]});
    }
    if (frame >= 2) record('scout', 'soot', 'miss', 0);
    if (frame >= 5) {
      split = lead === 'ash';
      record('hammer', lead, split ? 'split' : 'hit', split ? 0 : -3);
    }
    if (frame >= 8) for (const id of targets[2]) record('furnace', id, 'hit', -4);
    if (frame >= 11) record('moss', 'soot', 'revive', 2);
    return {
      pick, frame, lead, team, hp, split, history, phase, event,
      purse:3 - recruits[pick].cost,
      actor:actors[event] || null,
      targets:targets[event] || [],
      next:actors[event + 1] || null
    };
  }
  return {recruits, actors, last, snapshot};
})();
if (typeof module !== 'undefined') module.exports = watch;
