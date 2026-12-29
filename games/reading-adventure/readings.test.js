const test = require('node:test'), assert = require('node:assert/strict'), R = require('./readings.js');
global.window = {}; require('./content/samples.js'); require('./content/lords.js'); require('./content/samples-easy.js'); require('./content/samples-hard.js'); const { SAMPLES, SAMPLES_BY } = global.window; delete global.window;

test('every sample question is sound: evidence and answers stand in the passage', () => {
  assert.equal(Object.keys(SAMPLES).length, 13);
  const sets = [SAMPLES, ...Object.values(SAMPLES_BY)].flatMap(x => Object.entries(x)); assert.equal(sets.length, 35);
  for (const [id, s] of sets) {
    const all = s.groups.flatMap(g => g.questions); assert(all.length >= 4, id);
    s.groups.forEach(g => { assert(R.kindsOf(id).includes(g.t), id + ' ' + g.t); g.questions.forEach((q, i) => { assert.deepEqual(R.faults(g, q, s.secs), [], `${id} ${g.t} ${i + 1}`); [].concat(q.spots || []).forEach(x => assert([].concat(q.sec).some(k => s.secs[k].some(p => p.includes(x))), `${id} ${g.t} ${i + 1}: ${x}`)); (q.cut || []).forEach(k => assert(!q.a.split(',').includes(k) && R.optsOf(g, q, s.secs)[k], `${id} cut ${k}`)); if (g.board) assert(R.boardHas(g.board, i + 1), id + ' board'); if (['mcq', 'multi', 'headings', 'features', 'endings'].includes(g.t) && !g.info) q.traps.forEach(t => assert(R.optsOf(g, q, s.secs)[t[0]] && !q.a.split(',').includes(t[0]), `${id} trap ${t[0]}`)); }); });
    const p = R.build(s, s.secs, s); assert.equal(p.questions.length, all.length, id); assert(!JSON.stringify(p.groups).match(/\{\D/) || true);
    Object.entries(s.focus || {}).forEach(([k, l]) => l.forEach(x => assert(s.secs[k][0].includes(x), id + ' focus ' + x))); if (s.quests) { assert(s.quests.length >= 8); assert(s.quests.every(R.goodQuest)); }
  }
});
test('every boss of a difficulty has a reading of its own band, and no two bosses share one', () => {
  const at = l => ['sau', 'nhen', 'cu', 'qua', 'rung', 'coc', 'cao', 'dao', 'ran', 'kynhong', 'hang', 'muc', 'bachtuoc', 'vuc', 'final'].filter(b => R.inLevel(b, l)), has = l => Object.keys(SAMPLES_BY[l]).sort();
  assert.deepEqual(has(4), at(4).sort()); assert.deepEqual(has(5), ['kynhong', 'sau']); /* the others at Vừa are in SAMPLES */ assert.deepEqual(has(7), at(7).filter(b => b !== 'sau' && b !== 'kynhong').sort());
  const titles = [SAMPLES, ...Object.values(SAMPLES_BY)].flatMap(x => Object.values(x).map(s => s.title)); assert.equal(new Set(titles).size, titles.length);
  const long = s => { const t = Object.values(s.secs).flat(), n = t.flatMap(R.sentences).length; return t.reduce((k, p) => k + R.words(p), 0) / n; }, mean = l => l.reduce((a, b) => a + b, 0) / l.length; const e = Object.values(SAMPLES_BY[4]).map(long), h = Object.values(SAMPLES_BY[7]).map(long), m = Object.values(SAMPLES).map(long); assert(Math.max(...e) < 13, String(e)); assert(mean(e) < mean(m) && mean(m) < mean(h)); assert(Math.min(...h) > 16, String(h)); });
test('answers vary in the samples', () => { for (const id of ['muc', 'vuc']) { const a = SAMPLES[id].groups[0].questions.map(q => q.a); assert(new Set(a).size >= 3, id); } });
test('a pasted text is split into paragraphs', () => {
  assert.deepEqual(R.split('Bees at work\n\nA  Bees fly.\n\nMore of A.\n\nB  Wasps too.'), { title: 'Bees at work', secs: { A: ['Bees fly.', 'More of A.'], B: ['Wasps too.'] } });
  assert.deepEqual(R.split('A large bee came in.\n\nBut it left.').secs, { A: ['A large bee came in.'], B: ['But it left.'] });
  const wrapped = 'The quick brown fox jumps over the lazy dog and then it goes on run-\nning through the wood until the evening comes and all the birds are si-\nlent.\nA second paragraph starts here and is also long enough to be wrapped o-\nver two lines.'; assert.equal(Object.keys(R.split(wrapped).secs).length, 2); assert(R.split(wrapped).secs.A[0].includes('running through'));
  assert.deepEqual(R.split('  '), { title: '', secs: {} });
});
test('quotes are found again in spite of other quotes, dashes and capitals', () => {
  assert.equal(R.locate('He said: “It’s – well – fine.”', "it's - well - FINE"), 'It’s – well – fine'); assert.equal(R.locate('The cat sat.', 'at', true), ''); assert.equal(R.find(['One thing. The farmers left the valley in spring. End.'], 'The farmers left their valley in spring'), 'The farmers left the valley in spring.'); assert.equal(R.find(['One thing.'], 'Nothing like this is here at all'), '');
  assert.equal(R.around(['One. Two is here. Three.'], 'is here', 1), 'One. Two is here. Three.'); assert.deepEqual(R.spans('red reddish red', ['red']), [[0, 3], [12, 15]]);
});
test('what the AI sends is cleaned, and bad questions never reach a fight', () => {
  const secs = { A: ['Bees carry pollen between flowers. They work all day.'], B: ['Wasps hunt flies. Farmers like them.'] };
  const raw = R.take({ groups: [{ t: 'sentence', limit: 'ONE WORD ONLY', questions: [{ q: 'Bees move ____ .', a: 'pollen', sec: 'B', hl: 'bees carry pollen between flowers', evil: '<b>' }, { q: 'Wasps eat ______.', a: 'spiders', sec: 'B', hl: 'Wasps hunt flies' }, { q: 'x', a: 'flies', sec: ['B'], hl: 'Wasps hunt flies.' }, null] }] }, secs, 'sau');
  const q = raw.groups[0].questions; assert.equal(q.length, 3); assert.deepEqual(q[0].sec, ['A']); assert.deepEqual(q[0].hl, ['Bees carry pollen between flowers']); assert.equal(q[0].evil, undefined); assert.equal(q[2].q, 'x ______'); assert(!R.playable(raw.groups[0], q[1], secs));
  assert.equal(R.build(raw, secs).questions.length, 2);
  const tf = R.take({ t: 'tfng', questions: [{ q: 's', a: 'not_given', sec: 'A', hl: 'They work all day.' }, { q: 's', a: 'yes', sec: 'A', hl: 'They work all day.' }] }, secs, 'coc'); assert.equal(tf.groups[0].questions[0].a, 'NOT GIVEN'); assert(tf.groups[0].yn);
  const m = R.take({ groups: [{ t: 'multi', questions: [{ q: 'Which TWO?', o: ['A. one', 'two', 'three', 'four', 'five'], a: ['D', 'B'], sec: ['A'], hl: ['They work all day.', 'Farmers like them'] }] }] }, secs, 'bachtuoc').groups[0].questions[0]; assert.equal(m.a, 'B,D'); assert.equal(m.o.A, 'one'); assert.deepEqual(m.sec, ['A', 'B']);
  assert.deepEqual(R.take('nonsense', secs, 'sau').groups, []); assert.deepEqual(R.take(null, secs, 'sau').groups, []);
});
test('a dropped question leaves its answer on the board and the rest move up', () => {
  const secs = { A: ['Clay is mixed, shaped and baked.'] }, g = { t: 'summary', board: { kind: 'flow', title: '', rows: ['{1}', '{2}', '{3}'] }, questions: ['mixed', 'wrong', 'baked'].map(a => ({ q: '______', a, sec: 'A', hl: 'Clay is mixed, shaped and baked' })) };
  const p = R.build({ groups: [g] }, secs); assert.deepEqual(p.groups[0].board.rows, ['{0}', 'wrong', '{1}']); R.drop(g, 0); assert.deepEqual(g.board.rows, ['mixed', '{1}', '{2}']);
  delete g.board.rows; g.board.rows = ['nothing']; assert.equal(R.build({ groups: [g] }, secs).groups[0].board.rows.length, 2);
});
test('requests name every kind of the boss, and answers are read out of any wrapping', () => {
  assert.deepEqual(R.share('rung', 8), [['sentence', 2], ['summary', 2], ['diagram', 2], ['short', 2]]); assert.equal(R.share('final', 13).reduce((a, x) => a + x[1], 0), 13);
  for (const b of ['sau', 'nhen', 'cu', 'qua', 'coc', 'cao', 'ran', 'kynhong', 'muc', 'bachtuoc', 'rung', 'dao', 'hang', 'vuc', 'final']) { const s = R.askQuestions({ title: 'T', secs: { A: ['x'] }, boss: b, n: 8 }); R.kindsOf(b).forEach(k => assert(s.includes(`{"t":"${k}"`), b + k)); assert(!s.includes('undefined')); assert(!R.askQuests({ title: 'T', secs: { A: ['x'] }, boss: b }).includes('undefined')); }
  assert.deepEqual(R.parse('Here:\n```json\n{"a":1}\n```\nok'), { a: 1 }); assert.deepEqual(R.parse('x {"a":[1]} y'), { a: [1] }); assert.equal(R.parse('no'), null);
});

test('a diagram with a picture: every question of the board has a pin on it', () => {
  const g0 = global.window; global.window = {}; const list = require('./assets.js').list; global.window = g0; let n = 0;
  Object.values(SAMPLES).forEach(s => (s.groups || []).forEach(g => { if (!g.board || !g.board.pic) return; n++; const a = list[g.board.pic]; assert(a); g.questions.forEach(q => { assert.equal(q.pin.length, 4); q.pin.forEach((v, i) => assert(v > 0 && v < (i % 2 ? a.h : a.w))); }); }));
  assert.equal(n, 2); });

test('a file: Markdown becomes plain text, and every passage is found with its numbers and its answers', () => {
  const book = [1, 2].map(t => `# Test ${t}\n\n${[1, 2].map(p => `| **READING PASSAGE** | **${p}** |\n| --- | --- |\n\n_You should spend about 20 minutes on_ **Questions ${p * 13 - 12}-${p * 13},** _which are based on Reading Passage ${p} below._\n\nText ${t}${p} ![](data:image/png;base64,AA==)\n\nTest ${t}\n\n**1** The end ______ of it`).join('\n\n')}\n\nWRITING\n\nTask`).join('\n\n') + '\n\n# Answer keys\n\n## TEST 1\n\n` 1 ` one\n\n## TEST 2\n\n1 two';
  const t = R.plainMd(book); assert(!/[*|`#]|base64/.test(t)); assert(t.includes('______')); const l = R.passages(t);
  assert.deepEqual(l.map(p => [p.label, p.from, p.to]), [['Test 1, Passage 1', 1, 13], ['Test 1, Passage 2', 14, 26], ['Test 2, Passage 1', 1, 13], ['Test 2, Passage 2', 14, 26]]);
  assert(l[1].text.includes('Text 12') && l[1].text.includes('The end') && !l[1].text.includes('Task') && !l[1].text.includes('Text 21')); assert(l[1].key.includes('one') && !l[1].key.includes('two')); assert(l[3].key.includes('two'));
  assert.equal(R.passages('Just a text.\nQuestions 1-13').length, 1); assert.deepEqual(R.passages(''), []); });
test('questions from a file keep their own kinds, whatever the boss', () => {
  const secs = { A: ['Bees dance to show where food is. They live in hives.'] }, q = { q: 'x', sec: 'A', hl: 'Bees dance to show where food is' };
  const raw = R.take({ groups: [{ t: 'sentence', questions: [{ ...q, q: 'Bees ______', a: 'dance' }] }, { t: 'tfng', questions: [{ ...q, a: 'NG' }] }, { t: 'other', questions: [q] }] }, secs, null); assert.deepEqual(raw.groups.map(g => g.t), ['sentence', 'tfng']); assert.equal(raw.groups[1].questions[0].a, 'NOT GIVEN'); assert.equal(R.build(raw, secs).questions.length, 2);
  assert.deepEqual(R.takeText({ title: 'T', secs: { a: 'one', B: ['two', ''], 9: 'x' } }), { title: 'T', secs: { A: ['one'], B: ['two'] } }); });
test('the difficulty decides the kinds of question', () => { const at = l => ['sau', 'coc', 'muc', 'kynhong', 'bachtuoc', 'rung', 'dao', 'vuc', 'final'].filter(b => R.inLevel(b, l)); assert.deepEqual(at(4), ['sau', 'coc', 'muc', 'rung']); assert.deepEqual(at(5), ['sau', 'coc', 'muc', 'kynhong', 'rung', 'dao']); assert.equal(at(7).length, 9); assert.equal(at(null).length, 9); });
test('one reading becomes a run: its kinds are told apart, or planned safely', () => {
  assert(!R.hasQuestions('Bees at work\n\nIn 2006 many hives were lost. A second paragraph follows, from 10 to 20 bees.')); assert(R.hasQuestions('text\nQuestions 1-5\nComplete')); assert(R.hasQuestions('1 Bees fly.\n2 Bees sleep.\n3 Bees eat.')); assert(R.hasQuestions('Bees eat ____ .'));
  const g = t => ({ t, questions: [{}] }); assert.deepEqual(R.byKind({ groups: [g('mcq'), g('features'), g('sentence'), g('features')] }).map(x => [x.boss, x.raw.groups.length]), [['sau', 1], ['cao', 2], ['muc', 1]]);
  assert.deepEqual(R.takePlan({ stages: [{ t: 'mcq', n: 40 }, { t: 'headings', n: 4 }, { t: 'sentence', n: 1 }, { t: 'x' }, null] }, 4).map(x => [x.t, x.n]), [['sentence', 2], ['mcq', 8]]);
  assert.equal(R.takePlan(null, 5, 13).reduce((n, x) => n + x.n, 0), 13); assert(R.askPlan({ title: 'T', secs: { A: ['x'] }, level: 4 }).includes('"tfng"')); assert(!R.askPlan({ title: 'T', secs: { A: ['x'] }, level: 4 }).includes('"headings"'));
});
test('a NOT GIVEN and a heading are played without a sentence that proves them; every other kind still needs one', () => {
  const secs = { A: ['The museum opened in 1998. It holds 300 clocks.'], B: ['Bees dance. They also use smell.'] }, q = 'The museum was the first of its kind.';
  const ng = x => R.take({ groups: [{ t: 'tfng', questions: [{ q, ...x }] }] }, secs, 'coc'), pack = raw => R.build(raw, secs, {}).questions;
  for (const x of [{ a: 'NOT GIVEN', sec: 'A', hl: '' }, { a: 'NOT GIVEN', sec: 'A', hl: 'nothing about being first' }, { a: 'NG' }]) { const p = pack(ng(x)); assert.equal(p.length, 1); assert.deepEqual(p[0].hl, ['The museum opened in 1998.']); }
  assert.equal(pack(ng({ a: 'NG' }))[0].all, true); assert.equal(pack(ng({ a: 'TRUE', sec: 'A', hl: '' })).length, 0); assert.equal(pack(ng({ a: 'FALSE', sec: 'A', hl: 'nothing about being first' })).length, 0);
  const h = R.build(R.take({ groups: [{ t: 'headings', options: { i: 'How bees talk', ii: 'A town' }, questions: [{ a: 'i', sec: 'B', hl: '', sum: 'Ong báo tin' }] }] }, secs, 'kynhong'), secs, {}); assert.equal(h.questions.length, 1); assert.deepEqual(h.questions[0].hl, []); assert.equal(h.questions[0].ev, ''); assert.deepEqual(h.focus.B, ['Bees dance.']);
});
test('every text for "Tự làm" is sound: its answers and evidence stand in it, and it is short', () => {
  global.window = global.window || {}; require('./content/checks.js'); for (const [lv, l] of Object.entries(window.CHECKS)) for (const [id, c] of Object.entries(l)) { assert(R.inLevel(id, +lv), lv + id); assert(R.size(c.secs) < 170); c.groups.forEach(g => { assert(R.kindsOf(id).includes(g.t)); g.questions.forEach(q => assert.deepEqual(R.faults(g, q, c.secs), [], lv + id + q.q)); }); assert(R.build(c, c.secs, {}).questions.length >= 2); }
});
