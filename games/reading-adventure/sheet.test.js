/* What a question may show before its answer is open, the proof of a NOT GIVEN, the boss's task for a question, and the branches of the roads. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs');
const CURR = require('./content/curriculum.js'), RD = require('./readings.js'), SPELL = require('./content/spells.js'), L = require('./learn.js'), SAVE = require('./save.js');
const secs = { A: ['The town opened a public park in 2005. Local volunteers planted fifty trees along the river.'], B: ['The park now has a playground. The town plans to add a cafe next year.'] };
const q36 = { no: '36', sec: 'A', q: 'The park opened in 2005.', a: 'TRUE', hl: 'The town opened a public park in 2005.', why: 'Cùng năm 2005.' }, q37 = { no: '37', sec: 'A', q: 'Volunteers planted sixty trees along the river.', a: 'FALSE', hl: 'Local volunteers planted fifty trees along the river.', why: 'Cùng một lần trồng, bài ghi fifty.' }, q38 = { no: '38', q: 'The park was funded by a local company.', a: 'NOT GIVEN', known: 'Thị trấn mở công viên năm 2005.', lack: 'Ai trả tiền.' };
const pack = (...qs) => RD.build({ groups: [{ t: 'tfng', questions: qs }] }, secs, {});
test('questions 36 to 38: the paragraphs on screen are the same for the whole group', () => {
  const p = pack(q36, q37, q38); assert.equal(p.questions.length, 3); assert.deepEqual(p.questions.map(q => RD.scope(p, q).join()), ['A,B', 'A,B', 'A,B']);
  const given = pack(q36, q37); assert.deepEqual(given.questions.map(q => RD.scope(given, q).join()), ['A', 'A']); const self = RD.selfFind(given); assert.deepEqual(self.questions.map(q => RD.scope(self, q).join()), ['A,B', 'A,B']);
  const mixed = RD.selfFind({ groups: [{ t: 'tfng' }], passage: { '1A': [''], '1B': [''], '2A': [''] }, questions: [{ t: 'tfng', g: 0, sec: ['1B'], a: 'TRUE' }] }); assert.deepEqual(RD.scope(mixed, mixed.questions[0]), ['1A', '1B'], 'two readings are never mixed');
  const h = RD.selfFind({ groups: [{ t: 'headings' }], passage: secs, questions: [{ t: 'headings', g: 0, sec: ['B'], a: 'i' }] }); assert.deepEqual(RD.scope(h, h.questions[0]), ['B']);
});
test('a NOT GIVEN is proved by what the passage says and what it leaves out', () => {
  const g = { t: 'tfng', questions: [] }, f = q => RD.faults(g, q, secs).map(x => x.t); assert.deepEqual(f(q38), []); assert.deepEqual(f({ ...q38, et: 'missing', lack: '' }), ['Chưa chọn đoạn', 'Chưa ghi dữ kiện nào còn thiếu', 'Chưa có câu trong bài để đối chiếu']);
  const q = pack(q36, q38).questions[1]; assert.equal(q.known, q38.known); assert.equal(q.lack, q38.lack); assert.deepEqual(JSON.parse(JSON.stringify(q)).lack, q38.lack);
});
test('the task of the boss fits the kind of question, or there is none', () => {
  const marked = (q, skill) => { const x = { ...q, skill }; x.skillMark = RD.mark(x); return x; }, ask = (g, q) => RD.trick(RD.build({ groups: [{ questions: [q], ...g }] }, secs, {}).questions[0], SPELL.tricks), T = { t: 'tfng' }, id = z => z && z.type + '/' + z.skill;
  assert.equal(id(ask(T, marked(q37, 'M05'))), 'TFNG/M05'); assert.equal(id(ask(T, marked(q38, 'M11'))), 'TFNG/M11'); assert.equal(id(ask({ ...T, yn: true }, marked(q38, 'M11'))), 'YNNG/M11');
  assert.equal(ask(T, marked(q37, 'M18')), null, 'an opinion task never comes to TRUE/FALSE'); assert.equal(ask(T, marked(q37, 'M19')), null, 'nor one about options'); assert.equal(ask(T, marked(q36, 'M05')), null, 'one number is not two');
  assert.equal(ask(T, { ...q37, skill: 'M05' }), null, 'a skill nobody confirmed'); assert.equal(ask(T, { ...marked(q37, 'M05'), q: 'Volunteers planted seventy trees along the river.' }), null, 'changed after it was confirmed'); assert.equal(ask(T, q37), null);
  const mc = { sec: 'A', q: 'What did volunteers do?', o: { A: 'Planted trees', B: 'Opened a park', C: 'Built a cafe' }, a: 'A', hl: 'Local volunteers planted fifty trees along the river.', traps: [['B', 'thị trấn mở']] }; assert.equal(id(ask({ t: 'mcq' }, marked(mc, 'M19'))), 'MC1/M19'); assert.equal(ask({ t: 'mcq' }, marked({ ...mc, traps: [] }, 'M19')), null);
  assert(SPELL.tricks.every(z => CURR.skills[z.skill] && (z.type === 'MC1' ? CURR.routes.MC1 : CURR.routes[z.type]).nodes.includes(z.skill)), 'every task belongs to its route');
});
test('branches: every kind of question has its own, with its own state', () => {
  const all = Object.values(CURR.routes).reduce((n, r) => n + r.nodes.length, 0), bosses = [...new Set(Object.values(CURR.routes).map(r => r.boss))], ids = bosses.flatMap(b => CURR.nodesOf(b).map(x => b + '/' + x)); assert.equal(ids.length, all, 'no monster is lost'); assert.equal(new Set(ids).size, all, 'and none stands twice under one name');
  bosses.forEach(b => CURR.branches(b).forEach(z => assert.deepEqual(z.nodes.map(CURR.skillOf), CURR.routes[z.route].nodes, z.route)));
  const way = { n: { M03: { s: 'ok' } }, br: 1 }, [tf, yn] = CURR.branches('coc'); assert(tf.nodes.includes('M03') && yn.nodes.includes('YNNG-M03')); assert(!L.passed(way, 'YNNG-M03'));
  assert.equal(L.state('coc', way, tf.nodes[0]), 'open'); assert.equal(L.state('coc', way, yn.nodes[0]), 'open', 'both branches begin open'); assert.equal(L.state('coc', way, yn.nodes[1]), 'shut'); const G = L.G; tf.nodes.forEach(x => way.n[x] = { s: 'ok' }); assert.equal(L.state('coc', way, G), 'shut', 'the guardian waits for every branch'); assert.equal(L.state('coc', { ...way, off: ['YNNG'] }, G), 'open', 'a branch that is not taught holds nobody back');
  assert.deepEqual(CURR.branches('coc', ['TFNG'])[0].nodes, yn.nodes, 'names do not change when a branch is left out');
});
test('an older save: what was beaten counts on both branches, once, and is not paid for again', () => {
  const way = { n: { M03: { s: 'ok', at: 5, pay: ['e1'] } } }; L.branch('coc', way); assert.equal(way.n['YNNG-M03'].s, 'ok'); assert.equal(way.n['YNNG-M03'].dup, 1); assert.equal(way.n['YNNG-M03'].pay, undefined); const once = JSON.stringify(way); L.branch('coc', way); assert.equal(JSON.stringify(way), once); const fresh = { n: {}, br: 1 }; L.branch('coc', fresh); assert.deepEqual(fresh.n, {});
});
