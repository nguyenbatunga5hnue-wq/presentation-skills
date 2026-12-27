const assert = require('node:assert'), test = require('node:test'), R = require('./rules.js');
const pack = { good: ['dao'], needRate: .8, hearts: 2, questions: Array.from({ length: 5 }, () => ({ room: 'r1' })) };
const ids = n => Array.from({ length: n }, (_, i) => i);
const q = (o = {}) => ({ w: 'dao', wrong: [], done: true, evid: [], bonus: [], ...o });
const solo = (rec, n = 20) => R.derive(pack, { mode: 'solo', present: ids(n), rec });
const tm = (rec, teams = 1) => R.derive(pack, { mode: 'team', teams: Array(teams).fill({}), rec });
const r = (s, t, f, o = {}) => ({ w: ['dao'], res: [{ s, t, f }], done: true, bonus: [], ...o });

test('solo: 20 students, 5 questions, boss has 800 HP', () => assert.equal(solo(ids(5).map(() => q({ done: false }))).max, 800));
test('solo: four fully right questions win', () => assert.equal(solo([q(), q(), q(), q(), q({ done: false })]).over, 'win'));
test('solo: a wrong weapon halves the damage', () => assert.equal(solo([q({ w: 'x' }), ...ids(4).map(() => q({ done: false }))]).hp, 700));
test('solo: a skipped question lowers HP and need', () => { const d = solo([q({ skip: true }), q(), q(), q(), q()]); assert.equal(d.need, 4); assert.equal(d.max, 800); });
test('solo: exactly half right gives no counterattack', () => assert.equal(solo([q({ wrong: ids(10) })]).per[0].counter, 'none'));
test('solo: under half right waits for the shield, then costs a heart', () => {
  assert.equal(solo([q({ wrong: ids(11) })]).per[0].counter, 'pending');
  assert.equal(solo([q({ wrong: ids(11), shield: 'fail' }), q({ done: false })]).hearts, 1); });
test('solo: guard bonus blocks the next counterattack only', () => {
  const d = solo([q({ bonus: [{ k: 'guard' }] }), q({ wrong: ids(15) }), q({ wrong: ids(15) }), q({ done: false })]);
  assert.equal(d.per[1].counter, 'blocked'); assert.equal(d.per[2].counter, 'pending'); });
test('solo: evidence points count for MVP, not for the boss', () => { const d = solo([q({ evid: [3] }), q({ done: false })]); assert.deepEqual(d.mvp, [3]); assert.equal(d.max - d.hp, 200); });
test('solo: no hearts left loses', () => assert.equal(solo([q({ wrong: ids(20), shield: 'fail' }), q({ wrong: ids(20), shield: 'fail' }), q({ done: false })]).over, 'lose'));
test('team: four rounds give 135 HP per team', () => assert.equal(tm(ids(4).map(() => r(1, 1, 1, { done: false }))).each, 135));
test('team: full round deals 45, critical doubles', () => { assert.equal(tm([r(1, 1, 1)]).T[0].dmg, 45); assert.equal(tm([r(1, 1, 1, { bonus: [{ k: 'crit', who: 0 }] })]).T[0].dmg, 90); });
test('team: at zero hearts it rests one round and returns with one', () => {
  const d = tm([r(0, 0, 1), r(0, 0, 1), r(0, 0, 1), r(1, 1, 1), r(0, 1, 0, { done: false })]);
  assert.equal(d.per[3][0].resting, true); assert.equal(d.per[3][0].dmg, 0); assert.equal(d.T[0].hearts, 1); });
test('bonus limits', () => {
  assert.equal(R.bonusPool({ mode: 'solo', rec: [q({ bonus: [{ k: 'crit' }] })] }).includes('crit'), false);
  assert.equal(R.bonusPool({ mode: 'team', rec: [r(1, 1, 1, { bonus: [{ k: 'heal', who: 0 }, { k: 'stun', who: 0 }] })] }, 0).length, 0); });
