const assert = require('node:assert'), test = require('node:test'), R = require('./rules.js');
const pack = { good: ['dao'], questions: Array.from({ length: 5 }, () => ({ room: 'r1' })) };
const ids = n => Array.from({ length: n }, (_, i) => i), todo = { done: false };
const q = (o = {}) => ({ wrong: [], done: true, evid: [], bonus: [], move: 'atk', ...o }), miss = (n, o) => q({ wrong: ids(n), ...o });
const solo = (rec, o = {}) => R.derive(pack, { mode: 'solo', w: 'dao', present: ids(20), rec, ...o });
const r = (s, t, f, o = {}) => ({ res: [{ s, t, f }], done: true, bonus: [], move: 'atk', ...o });
const tm = (rec, o = {}) => R.derive(pack, { mode: 'team', w: ['dao'], teams: [{}], rec, ...o });

const low = (n, o) => miss(n, { shield: 'fail', ...o }), down = [low(2), low(2), low(2)], is = (d, i) => { const { hearts, ko, last, out } = d.st[i]; return [hearts, ko, last, out]; };

test('HP is one part per question', () => { const d = solo(ids(5).map(() => q(todo))); assert.equal(d.max, 1000); assert.equal(d.part, 200); assert.equal(d.over, null); });
test('a perfect class empties the bar on the last question, not before', () => {
  const four = solo([q(), q(), q(), q(), q(todo)]); assert.equal(four.hp, 200); assert.equal(four.over, null);
  const all = solo(ids(5).map(() => q())); assert.equal(all.hp, 0); assert.equal(all.over, 'win'); });
test('the boss never falls before the last question, whatever the bonuses', () => {
  for (let n = 1; n <= 40; n++) for (let k = 0; k < n; k++) { const d = solo(ids(n).map(i => q(i < k ? { star: true, bonus: [{ k: 'crit' }] } : todo))); assert.ok(d.hp >= (n - k) * d.part / 2, `${k}/${n}`); assert.equal(d.over, null); } });
test('80% right always wins, even when the boss healed', () => {
  const d = solo([q(), q(), q(), q(), miss(20, { shield: 'fail', move: 'heal' })]); assert.equal(d.hp, 250); assert.equal(d.win, true); assert.equal(solo(ids(5).map(() => miss(4)), { w: 'x' }).win, true); });
test('70 to 80% wins only when extra damage brings the boss down to 20%', () => {
  const rec = s => ids(5).map(i => miss(5, { shield: 'fail', ...(i ? {} : { star: s }) })); assert.equal(solo(rec(false)).over, 'lose'); assert.equal(solo(rec(true)).over, 'win'); });
test('below 70% it stays up whatever the bonuses', () => { const d = solo(ids(5).map(() => miss(8, { star: true, shield: 'fail' }))); assert.equal(d.over, 'lose'); assert.ok(d.hp > 200); });
test('the final blow empties the bar only after a win', () => { const rec = ids(5).map(() => miss(3)); assert.equal(solo(rec).hp, 150); assert.equal(solo(rec, { fin: true }).hp, 0); assert.ok(solo(ids(5).map(() => miss(9)), { fin: true }).hp > 0); });
test('star: double damage out, triple damage in', () => {
  assert.equal(solo([q({ star: true }), q(todo)]).per[0].dmg, 400);
  assert.equal(solo([miss(20, { star: true, shield: 'fail' }), q(todo)]).st[0].hearts, 0); assert.equal(solo([miss(20, { star: true, shield: 'fail' }), ...ids(12).map(() => q(todo))]).st[0].hearts, 2);
  assert.equal(solo([q(), miss(20, { star: true, shield: 'fail', move: 'heal' }), q(todo), q(todo), q(todo)]).per[1].healed, 150); });
test('an unfit weapon costs a fifth of the damage', () => assert.equal(solo([q(), q(todo)], { w: 'x' }).per[0].dmg, 160));
test('a skipped question shortens the bar', () => assert.equal(solo([q({ skip: true }), q(), q(), q(), q()]).max, 800));
test('the boss strikes every student who was wrong, and only them', () => {
  const p = solo([miss(1)]); assert.equal(p.per[0].counter, 'pending'); assert.deepEqual(p.per[0].aim, [0]); assert.equal(p.over, null); assert.equal(solo([q()]).per[0].counter, 'none');
  const d = solo([miss(3, { shield: 'fail' }), q(todo)]); assert.deepEqual([0, 2, 3, 19].map(i => d.st[i].hearts), [2, 2, 3, 3]); assert.equal(d.per[0].who[2].lost, 1); assert.equal(d.per[0].who[3].lost, 0); assert.equal(solo([miss(3, { shield: 'ok' }), q(todo)]).st[0].hearts, 3); });
test('three hearts each, five in a fight of ten questions or more', () => { assert.equal(solo(ids(9).map(() => q(todo))).st[0].hearts, 3); assert.equal(solo(ids(13).map(() => q(todo))).st[0].hearts, 5); });
test('time up: the boss strikes everybody once, and not again for the same question', () => {
  assert.equal(solo([q({ done: false, late: true }), q(todo)]).st[4].hearts, 2); const d = solo([miss(20, { late: true }), q(todo)]); assert.equal(d.st[0].hearts, 2); assert.equal(d.per[0].counter, 'none'); });
test('a guard bonus blocks one blow, for the student who has it', () => {
  const d = solo([low(2, { bonus: [{ k: 'guard', who: 0 }] }), low(2), q(todo)]); assert.equal(d.per[0].who[0].by, 'guard'); assert.deepEqual([d.st[0].hearts, d.st[1].hearts], [2, 1]); assert.equal(solo([low(1, { bonus: [{ k: 'stun', who: 0 }] }), q(todo)]).per[0].counter, 'blocked'); });
test('student: no hearts left is a knock-out, one more miss is out, the others play on', () => {
  let d = solo([...down, q(todo), q(todo)], { i: 2 }); assert.deepEqual(is(d, 0), [0, true, false, false]); assert.equal(d.per[2].who[0].ko, true); assert.deepEqual(is(d, 5), [3, false, false, false]); assert.equal(d.over, null); assert.equal(d.up.length, 18);
  d = solo([...down, q(todo), q(todo)], { i: 3 }); assert.deepEqual(is(d, 0), [1, false, true, false]); assert.equal(d.per[3].who[0].risen, true);
  d = solo([...down, miss(1), q(todo)], { i: 3 }); assert.equal(d.pending, true);
  d = solo([...down, low(1), q(todo)], { i: 3 }); assert.deepEqual(is(d, 0), [0, false, false, true]); assert.equal(d.per[3].who[1].held, true); assert.deepEqual(is(d, 1), [1, false, false, false]); assert.deepEqual(d.out, [0]); assert.equal(d.over, null);
  d = solo([...down, low(1), q()], { i: 4 }); assert.equal(d.per[4].who[0].gone, true); assert.equal(d.per[4].count, 19); assert.equal(d.st[0].total, 4); assert.equal(d.st[0].dmg, 0); });
test('student: no guard on a last chance', () => { const d = solo([...down, low(4, { bonus: [{ k: 'guard', who: 0 }, { k: 'guard', who: 3 }] }), q(todo)], { i: 3 }); assert.equal(d.st[0].out, true); assert.equal(d.st[3].hearts, 3); assert.equal(d.per[3].who[3].by, 'guard'); });
test('student: on a last chance time running out waits for the marking', () => { assert.equal(solo([...down, q({ late: true, done: false })], { i: 3 }).st[0].hearts, 1); assert.equal(solo([...down, q({ late: true })], { i: 3 }).per[3].who[0].held, true); assert.equal(solo([...down, low(1, { late: true })], { i: 3 }).st[0].out, true); });
test('the teacher revives one student', () => {
  let d = solo([...down, low(2, { revive: [{ k: 1, h: 2, after: true }] }), q(todo)], { i: 3 }); assert.equal(d.st[0].out, true); assert.deepEqual(is(d, 1), [2, false, false, false]);
  d = solo([...down, low(2), q({ done: false, revive: [{ k: 0, h: 3 }] })], { i: 4 }); assert.equal(d.st[0].hearts, 3); assert.equal(d.st[1].out, true); });
test('the class loses only when nobody is left', () => { const all = ids(4).map(() => low(20)); assert.equal(solo([...all.slice(0, 3), q(todo)], { i: 2 }).over, null); assert.equal(solo([...all, q(todo)], { i: 3 }).over, 'lose'); });
test('a heart bonus gives its owner one back', () => { const d = solo([low(5), low(1, { bonus: [{ k: 'heal', who: 1 }] }), q(todo)]); assert.deepEqual([0, 1, 2].map(i => d.st[i].hearts), [1, 3, 2]); });
test('evidence points count for MVP, not for the boss', () => { const d = solo([q({ evid: [3] }), q(todo)]); assert.deepEqual(d.mvp, [3]); assert.equal(d.max - d.hp, 200); });
test('team: full round 45, star doubles, tank wrong waits for the counter', () => {
  assert.equal(tm([r(1, 1, 1)]).T[0].dmg, 45); assert.equal(tm([r(1, 1, 1, { star: [true] })]).T[0].dmg, 90); assert.equal(tm([r(1, 0, 1)]).pending, true); assert.equal(tm([r(0, 0, 1, { shield: 'fail' }), r(1, 1, 1, todo)]).T[0].hearts, 2); });
const ko = r(0, 0, 0, { star: [true], shield: 'fail' }), bad = o => r(0, 0, 0, { shield: 'fail', ...o }), open = r(1, 1, 1, todo);
test('team: knocked out, back at the next question with a last chance', () => {
  let d = tm([ko, open, open], { i: 0 }); assert.equal(d.per[0][0].ko, true); assert.equal(d.T[0].ko, true); assert.equal(d.over, null);
  d = tm([ko, open, open], { i: 1 }); assert.deepEqual([d.T[0].hearts, d.T[0].last, d.per[1][0].risen, d.per[1][0].back], [1, true, true, 0]);
  d = tm([ko, r(1, 1, 1), open], { i: 1 }); assert.deepEqual([d.per[1][0].held, d.per[1][0].dmg, d.T[0].out, d.T[0].last], [true, 45, false, false]);
  d = tm([ko, r(0, 0, 0), open], { i: 1 }); assert.equal(d.pending, true); });
test('team: wrong again is out, no guard helps, and time running out waits for the marking', () => {
  let d = tm([ko, bad({ bonus: [{ k: 'guard', who: 0 }] }), open], { i: 1 }); assert.deepEqual([d.per[1][0].out, d.T[0].out, d.fell, d.over], [true, true, true, 'lose']);
  d = tm([ko, r(1, 1, 1, { late: true, done: false }), open], { i: 1 }); assert.equal(d.per[1][0].late, 'wait'); assert.equal(d.T[0].out, false);
  assert.equal(tm([ko, r(1, 1, 1, { late: true }), open], { i: 1 }).T[0].out, false); assert.equal(tm([ko, bad({ late: true }), open], { i: 1 }).T[0].out, true); });
test('the teacher revives a team, straight away or before a later question', () => {
  let d = tm([ko, bad({ revive: [{ k: 0, h: 2, after: true }] }), open], { i: 1 }); assert.deepEqual([d.per[1][0].out, d.T[0].out, d.T[0].hearts, d.over], [true, false, 2, null]);
  d = tm([ko, bad(), r(1, 1, 1), r(1, 1, 1, { done: false, revive: [{ k: 0, h: 3 }] })], { i: 3 }); assert.deepEqual([d.per[2][0].gone, d.per[2][0].dmg, d.per[3][0].revived, d.T[0].hearts, d.T[0].last], [true, 0, true, 3, false]); });
test('a team that is out no longer weighs on the others, and cannot win a contest', () => {
  const y = { s: 1, t: 1, f: 1 }, n = { s: 0, t: 0, f: 0 }, two = (a, b, o = {}) => ({ res: [a, b], done: true, bonus: [], move: 'atk', shield: 'fail', ...o }), rec = [two(y, n, { star: [false, true] }), two(y, n), ...ids(6).map(() => two(y, y))];
  const both = m => tm(rec, { mode: m, w: ['dao', 'dao'], teams: [{}, {}], i: 7 }), d = both('team'); assert.equal(d.rate, 8 / 10); assert.equal(d.over, 'win'); assert.deepEqual(both('versus').best, [0]); });
test('versus: a team that beat its boss comes before one with more damage that did not', () => {
  const y = { s: 1, t: 1, f: 1 }, n = { s: 0, t: 0, f: 0 }, two = (a, b, o = {}) => ({ res: [a, b], done: true, bonus: [], move: 'atk', shield: 'ok', ...o });
  const d = tm([two(y, y, { bonus: [{ k: 'crit', who: 1 }, ...ids(6).map(() => ({ k: 'treasure', who: 1 }))] }), two(y, y), two(y, n), two(y, n)], { mode: 'versus', w: ['dao', 'dao'], teams: [{}, {}] });
  assert.ok(d.T[1].score > d.T[0].score); assert.deepEqual([d.T[0].win, d.T[1].win, d.best], [true, false, [0]]); });
test('versus: one boss each, most damage wins among equals, then hearts', () => {
  const two = (a, b, o = {}) => ({ res: [a, b], done: true, bonus: [], move: 'atk', ...o }), y = { s: 1, t: 1, f: 1 }, f = { s: 1, t: 1, f: 0 }, t0 = { s: 1, t: 0, f: 1 };
  const vs = rec => tm(rec, { mode: 'versus', w: ['dao', 'dao'], teams: [{}, {}] });
  let d = vs([two(y, f), two(y, y)]); assert.deepEqual(d.best, [0]); assert.equal(d.over, 'done'); assert.equal(d.T[0].hp, 0); assert.equal(d.T[0].max, 90);
  d = vs([two(y, y), two(y, y)]); assert.deepEqual(d.best, [0, 1]); d = vs([two(t0, y, { shield: 'fail' }), two(y, t0, { shield: 'ok' })]); assert.equal(d.pending, true); });
test('bonuses have no limit; only what would be wasted is left out', () => {
  const lots = ids(30).map(i => ({ k: 'guard', who: i % 2 })); assert.ok(R.bonusPool({ mode: 'solo', rec: [q({ bonus: lots })] }, 0).length > 5); assert.ok(R.bonusPool({ mode: 'versus', rec: [r(1, 1, 1, { bonus: lots })] }, 0).includes('guard'));
  const c = { mode: 'solo', rec: [q({ bonus: [{ k: 'crit', who: 0 }] }), q(todo)], i: 0 }; assert.equal(R.bonusPool(c, 0).includes('crit'), false); assert.equal(R.bonusPool(c, 1).includes('crit'), true); assert.equal(R.bonusPool({ ...c, i: 1 }, 0).includes('crit'), true); assert.equal(R.bonusPool(c, 0, true).includes('heal'), false); });
test('a bonus in hand goes to another team, from that question on', () => {
  const T2 = { teams: [{}, {}], w: ['dao', 'dao'] }, two = (a, b, o) => ({ res: [{ s: a, t: a, f: a }, { s: b, t: b, f: b }], done: true, bonus: [], move: 'atk', shield: 'fail', ...o });
  const b = { mode: 'team', ...T2, i: 2, rec: [two(1, 1, { bonus: [{ k: 'guard', who: 0 }, { k: 'recharge', who: 0 }] }), two(1, 0, { bonus: [{ k: 'power', who: 0 }] }), { ...two(1, 0), done: false }] };
  assert.deepEqual(R.hand(b, R.derive(pack, b), 0).sort(), ['guard', 'power', 'recharge']); assert.deepEqual(R.hand(b, R.derive(pack, b), 1), []); assert.equal(R.give(b, 'guard', 0, 1), true); assert.equal(R.give(b, 'recharge', 0, 1), true); assert.equal(R.give(b, 'mirror', 0, 1), false);
  let d = R.derive(pack, b); assert.deepEqual(d.T.map(t => [t.hearts, t.block.length]), [[3, 0], [2, 1]]); /* the miss before the gift still counts */ assert.deepEqual([R.specialsLeft(b, 0), R.specialsLeft(b, 1)], [1, 2]);
  b.rec[2].done = true; d = R.derive(pack, b); assert.deepEqual([d.per[2][1].by, d.T[1].hearts], ['guard', 2]);
  const s = { mode: 'solo', w: 'dao', present: ids(3), i: 1, rec: [q({ bonus: [{ k: 'armor', who: 0 }, { k: 'hint', who: 0 }] }), q({ ...todo, skip: true }), q(todo)] }; assert.deepEqual(R.hand(s, R.derive(pack, s), 0), ['armor']); R.give(s, 'armor', 0, 2); assert.deepEqual(ids(3).map(i => R.derive(pack, s).st[i].armor), [0, 0, 1]); });
test('bonuses for the next question are only drawn while there is one to come', () => {
  const pool = (rec, i) => R.bonusPool({ mode: 'solo', rec, i }).filter(k => ['combo', 'hint', 'time', 'power'].includes(k)).length;
  assert.equal(pool([q(), q(todo)], 0), 4); assert.equal(pool([q(), q()], 0), 0); assert.equal(pool([q(), q({ done: false, skip: true })], 0), 0); assert.equal(pool([q(), q({ done: false, skip: true }), q(todo)], 0), 4); assert.equal(pool([q(), q(todo)], 1), 0); });
test('combo: the next question that counts deals 1.5 times the damage, for its owner only', () => {
  const c = { bonus: [{ k: 'combo', who: 0 }] }; let d = solo([q(c), q(), q()]); assert.deepEqual(d.per.map(x => x.who[0].dmg), [10, 15, 10]); assert.equal(d.per[1].who[1].dmg, 10);
  d = solo([q(c), { skip: true }, q()]); assert.equal(d.per[2].who[0].dmg, 15);
  const two = { res: [{ s: 1, t: 1, f: 1 }, { s: 1, t: 1, f: 1 }] }; d = tm([r(1, 1, 1, { ...c, ...two }), r(1, 1, 1, two)], { teams: [{}, {}], w: ['dao', 'dao'] }); assert.deepEqual(d.per[1].map(x => x.dmg), [68, 45]); });
test('mirror: the blow is stopped and goes back to the boss', () => {
  const m = { bonus: [{ k: 'mirror', who: 0 }] }; let d = solo([q(m), low(20), q(todo)]); assert.equal(d.per[1].who[0].by, 'mirror'); assert.equal(d.per[1].back, 20); assert.deepEqual([d.st[0].hearts, d.st[1].hearts], [3, 2]); assert.equal(d.hp, 600 - 200 - 20);
  d = tm([r(1, 1, 1, m), r(0, 0, 0), r(1, 1, 1, todo)]); assert.equal(d.per[1][0].back, 20); assert.equal(d.T[0].dmg, 65); assert.equal(d.T[0].hearts, 3); });
test('treasure: 20 more damage, even for a team that was wrong or whose blow was dodged', () => {
  const g = { bonus: [{ k: 'treasure', who: 0 }] }; const d = solo([q(g), q(todo)]); assert.equal(d.st[0].dmg, 30); assert.equal(d.per[0].dmg, 220);
  assert.equal(tm([r(0, 0, 0, { ...g, shield: 'fail' })]).T[0].dmg, 20); const x = tm([r(1, 1, 1, { ...g, def: ['dodge'] })]).per[0][0]; assert.equal(x.dmg, 20); assert.equal(x.def, ''); });
test('the boss defends itself more often the less HP it has, up to 40%', () => {
  const count = hp => { const n = { dodge: 0, counter: 0, '': 0 }; for (let i = 0; i < 1000; i++) n[R.defence((i + .5) / 1000, hp, 100)]++; return [n.dodge, n.counter]; };
  assert.deepEqual(count(100), [50, 50]); assert.deepEqual(count(50), [125, 125]); assert.deepEqual(count(0), [200, 200]); assert.equal(R.defends(-5, 100), .4);
  assert.equal(tm([r(1, 1, 1, { def: ['dodge'] })]).T[0].dmg, 0); assert.equal(tm([r(1, 1, 1, { def: ['shield'], star: [true] })]).T[0].dmg, 45); assert.equal(tm([r(0, 0, 0, { def: ['dodge'], shield: 'ok' })]).per[0][0].def, ''); });
test('a counter: half the damage and half a heart, but never the last half', () => {
  const c = { def: ['counter'] }; let d = tm([r(1, 1, 1, c), open]); assert.deepEqual([d.T[0].dmg, d.T[0].hearts], [23, 2.5]); d = tm([...ids(7).map(() => r(1, 1, 1, c)), open]); assert.deepEqual([d.T[0].hearts, d.T[0].ko], [.5, false]);
  d = tm([r(1, 1, 1, { ...c, bonus: [{ k: 'mirror', who: 0 }] }), open]); assert.deepEqual([d.T[0].dmg, d.T[0].hearts, d.per[0][0].ward], [43, 3, 'mirror']); d = tm([r(1, 1, 1, { ...c, luck: { 0: [.9, .3, .9] } }), open], { sp: { 0: 1 } }); assert.deepEqual([d.per[0][0].slip, d.T[0].hearts], [true, 3]);
  d = solo([q({ def: { 0: 'counter', 1: 'dodge' } }), q(todo)]); assert.deepEqual([0, 1, 2].map(i => [d.st[i].dmg, d.st[i].hearts]), [[5, 2.5], [0, 3], [10, 3]]); assert.equal(d.per[0].right, 20); });
test('a critical hit always lands, a stunned boss does not defend itself once', () => {
  assert.equal(tm([r(1, 1, 1, { def: ['dodge'], bonus: [{ k: 'crit', who: 0 }] })]).T[0].dmg, 90);
  const d = tm([r(1, 1, 1, { bonus: [{ k: 'stun', who: 0 }] }), r(1, 1, 1, { def: ['counter'] }), r(1, 1, 1, { def: ['dodge'] })]); assert.deepEqual(d.per.map(x => x[0].dmg), [45, 45, 0]); assert.equal(d.per[1][0].stunned, true); });
test('talents grow with the rank and are complete at S', () => {
  assert.deepEqual([0, 3, 6, 9].map(k => R.trait(1, k).dodge), [.35, .45, .55, .55]); assert.deepEqual([0, 2, 3, 6].map(k => R.trait(2, k).hearts), [1, 1, 2, 3]); assert.deepEqual([R.trait(4, 5).x, R.trait(4, 6).x], [2, 3]); assert.ok(R.trait(6, 6).t.includes('60%'));
  assert.equal(solo([q(todo)], { sp: { 0: 2 }, rk: { 0: 6 } }).st[0].hearts, 6); assert.equal(solo([q({ luck: { 0: [.5, 0, 0] } }), q(todo)], { sp: { 0: 6 }, rk: { 0: 6 } }).st[0].dmg, 20); });
test('dodging never costs the class the fight', () => { const d = tm(ids(5).map(() => r(1, 1, 1, { def: ['dodge'] }))); assert.equal(d.over, 'win'); assert.ok(d.hp > 0); });

const YES = [0, 0, 0], NO = [.99, .99, .99], sp = n => ({ sp: { 0: n } });
test('traits: eight animals, each with a talent of its own; without dice nothing happens', () => {
  assert.equal(new Set(R.TRAITS.map(t => t.k)).size, 8); assert.equal(solo([q(), q(todo)], sp(6)).st[0].dmg, 10); assert.equal(tm([r(1, 1, 1)], sp(6)).T[0].dmg, 45); });
test('traits: frog strikes twice as hard, rabbit dodges, bear has one heart more and never dodges', () => {
  assert.equal(solo([q({ luck: { 0: [.3, 0, 0] } }), q(todo)], sp(6)).st[0].dmg, 20); assert.equal(solo([q({ luck: { 0: [.3, 0, 0] } }), q(todo)], sp(1)).st[0].dmg, 10); assert.equal(tm([r(1, 1, 1, { luck: { 0: YES } })], sp(6)).T[0].dmg, 90);
  let d = solo([low(2, { luck: { 0: [.9, .3, .9] } }), q(todo)], sp(1)); assert.equal(d.per[0].who[0].dodged, true); assert.deepEqual([d.st[0].hearts, d.st[1].hearts], [3, 2]);
  d = tm([bad({ luck: { 0: [.9, .3, .9] } }), open], sp(1)); assert.equal(d.per[0][0].dodged, true); assert.equal(d.T[0].hearts, 3);
  d = solo([low(1, { luck: { 0: YES } }), q(todo)], sp(2)); assert.deepEqual([d.st[0].hearts, d.st[0].max], [3, 4]); assert.equal(tm([bad({ luck: { 0: YES } }), open], sp(2)).T[0].hearts, 3); });
test('traits: cat scratches back, deer heals, dog rages when hurt, mouse builds a chain', () => {
  let d = solo([low(1, { luck: { 0: [.9, .9, .1] } }), q(todo)], sp(0)); assert.equal(d.per[0].who[0].claw, 20); assert.equal(d.per[0].back, 20); assert.equal(d.st[0].dmg, 20); assert.equal(d.st[0].hearts, 2);
  d = solo([low(2), q({ luck: { 0: YES } }), q(todo)], sp(3)); assert.deepEqual([d.st[0].hearts, d.st[1].hearts], [3, 2]); assert.equal(solo([low(1), q({ luck: { 0: NO } }), q(todo)], sp(3)).st[0].hearts, 2);
  d = solo([q(), low(1), q(), q(todo)], sp(5)); assert.deepEqual([0, 2].map(i => d.per[i].who[0].dmg), [10, 14]);
  d = solo([q(), q(), q(), q(), q(), low(1), q()], sp(7)); assert.deepEqual([0, 1, 2, 3, 4, 6].map(i => d.per[i].who[0].dmg), [10, 12, 13, 15, 15, 10]);
  assert.equal(tm([r(1, 1, 1), r(1, 1, 1)], sp(7)).T[0].dmg, 97);
  assert.equal(tm([bad({ luck: { 0: [.9, .9, .1] } }), open], sp(0)).T[0].dmg, 35); });
test('traits: the bear strikes harder while more than half of its hearts are left', () => {
  assert.equal(tm([r(1, 1, 1)], sp(2)).T[0].dmg, 52); const d = tm([bad(), bad(), r(1, 1, 1), open], sp(2)); assert.equal(d.per[2][0].dmg, 45); });
test('the dice of a question are kept when a mark is corrected', () => { const l = { luck: { 0: [.3, .9, .9] } }; assert.equal(solo([low(1, l), q(todo)], sp(6)).st[0].dmg, 0); assert.equal(solo([q(l), q(todo)], sp(6)).st[0].dmg, 20); });
test('power: 1.5 times the damage on the next two questions', () => { const p = { bonus: [{ k: 'power', who: 0 }] }; assert.deepEqual(solo([q(p), { skip: true }, q(), q(), q()]).per.map(x => x && x.who[0].dmg), [10, null, 15, 15, 10]); assert.deepEqual(tm([r(1, 1, 1, p), r(1, 1, 1), r(1, 1, 1), r(1, 1, 1)]).per.map(x => x[0].dmg), [45, 68, 68, 45]); });
test('armour: one free revival, also on a last chance, and only once', () => {
  const a = { bonus: [{ k: 'armor', who: 0 }] }; let d = solo([low(2, a), low(2), low(2), q(todo), q(todo)], { i: 2 }); assert.equal(d.per[2].who[0].armor, true); assert.deepEqual(is(d, 0), [2, false, false, false]); assert.equal(d.st[1].ko, true); assert.equal(d.st[0].armor, 0);
  d = tm([ko, bad(a), open], { i: 1 }); assert.deepEqual([d.per[1][0].armor, d.T[0].out, d.T[0].hearts, d.T[0].last, d.over], [true, false, 2, false, null]); });

test('experience: full share the first time, half when the same boss falls again, the difference when that is more', () => {
  assert.equal(R.gain(200, .8), 160); assert.equal(R.gain(200, .8, 160), 80); assert.equal(R.gain(200, 1, 60), 140); assert.equal(R.gain(200, 0), 0); assert.equal(R.gain(200, 2), 200);
});

test('a team divides the experience of the boss once, and the captain takes more', () => {
  const p = R.shares(5, 1.5); assert(Math.abs(p.reduce((a, x) => a + x) - 1) < 1e-9); assert(Math.abs(p[0] / p[1] - 1.5) < 1e-9); assert.equal(new Set(p.slice(1)).size, 1); assert.deepEqual(R.shares(1, 1.5), [1]);
});
