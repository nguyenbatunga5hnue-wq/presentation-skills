const assert = require('node:assert'), test = require('node:test'), S = require('./save.js'), F = require('./test/fixture-v1.js');
const RANKS = [['C', 0], ['C+', 150], ['B', 450], ['B+', 900]], old = s => s.xp ?? Object.values(s.rec).filter(r => r.ok).length * 100, L = require('./learn.js');
const opt = { xpOf: old, weaponOf: b => ({ sau: 'chimsau', nhen: 'kim', cu: 'daibang' }[b]), rankOf: x => RANKS.filter(r => x >= r[1]).pop()[0], xpNow: (s, c) => s.xp0 === undefined ? old(s) : s.xp0 + L.total(c.ledger || [], s.id) };
const mem = (o = {}, room = Infinity) => ({ d: { ...o }, get(k) { return this.d[k] ?? null; }, set(k, v) { if (Object.entries(this.d).reduce((a, [q, x]) => a + (q === k ? 0 : x.length), 0) + v.length > room) throw new Error('QuotaExceededError'); this.d[k] = v; } });
const KEYS = { old: 'v1', now: 'v2', copy: 'goc' }, raw = JSON.stringify(F.save);
test('P0-01: moving twice gives the same save and loses nothing', () => {
  const a = S.migrate(F.save, 1000, opt), b = S.migrate(a, 2000, opt); assert.deepEqual(b, a); assert.deepEqual(S.reconcile(F.save, a, opt), []); assert.equal(JSON.stringify(F.save), raw); assert.deepEqual(a.chuaBiet, { giu: 'nguyên' });
  assert.deepEqual(a.cls.st.map(s => s.xp0), [480, 0, 100]); assert.equal(a.cls.st[0].id === a.cls.st[1].id, false); assert.equal(a.cls.st.length, 3); });
test('a beaten island stays passed on its own difficulty, an opened weapon stays, others start afresh', () => {
  const a = S.migrate(F.save, 1000, opt); assert.equal(a.ways.sau.weapon, 'legacy'); assert.equal(a.ways.sau.gate.s, 'legacy'); assert.equal(a.ways.nhen.weapon, 'legacy'); assert.deepEqual(a.ways.nhen.n, {}); assert.equal(a.ways.cu, undefined); assert.ok(a.lv[4].ways.nhen.gate); assert.deepEqual(a.open, F.save.open); });
test('a fight of single students is kept to look at; a team fight goes on under its own rules', () => {
  const a = S.migrate(F.save, 1000, opt); assert.equal(a.battle, null); assert.equal(a.legacy.length, 1); assert.deepEqual(a.legacy[0].battle, F.save.battle); assert.deepEqual(a.shelf.cB.battle, F.save.shelf.cB.battle); assert.equal(a.shelf.cB.battle.law, undefined); });
test('the check before switching sees a lost student, changed points and a lost field', () => {
  const a = S.migrate(F.save, 1000, opt), x = S.copy(a); x.cls.st.pop(); assert.ok(S.reconcile(F.save, x, opt).length); const y = S.copy(a); y.cls.st[0].xp0 = 1; assert.match(S.reconcile(F.save, y, opt)[0], /Lan/); const z = S.copy(a); delete z.squads; assert.match(S.reconcile(F.save, z, opt)[0], /squads/); });
test('first start: the old save is only read, a dated copy is kept, the second start reads the new one', () => {
  const m = mem({ v1: raw }), a = S.boot(m, KEYS, 1000, opt); assert.ok(a.moved && a.kept); assert.equal(m.d.v1, raw); const c = JSON.parse(m.d.goc); assert.equal(c.sum, S.sum(raw)); assert.equal(c.raw, raw); const b = S.boot(m, KEYS, 5000, opt); assert.equal(b.moved, undefined); assert.deepEqual(b.save, a.save); });
test('P0-02: no room, or an error while writing, leaves the old save whole and says so', () => {
  const m = mem({ v1: raw }, raw.length + 50), a = S.boot(m, KEYS, 1000, opt); assert.match(a.held, /đầy/); assert.deepEqual(m.d, { v1: raw });
  const broken = mem({ v2: 'cũ' }); broken.set = function (k, v) { this.d[k] = v.slice(0, 5); }; assert.equal(S.put(broken, 'v2', 'mới hoàn toàn'), false); const junk = S.boot(mem({ v1: '{"v":1}' }), KEYS, 1, opt); assert.ok(junk.held); });
test('a backup file comes back the same, and a damaged one is refused', () => {
  const a = S.migrate(F.save, 1000, opt), t = S.pack(a, F.reads, 9), b = S.unpack(t); assert.deepEqual(b, { save: a, reads: F.reads, at: 9 }); assert.throws(() => S.unpack(t.replace('Lan', 'Lam')), /hỏng/); assert.throws(() => S.unpack('xin chào'), /không đọc/); assert.throws(() => S.unpack('{"a":1}'), /không phải/); assert.deepEqual(S.unpack(raw).save, F.save); });
test('going back: the old version opens its own save again, new events are kept in a file', () => {
  const m = mem({ v1: raw }), a = S.boot(m, KEYS, 1000, opt).save; L.award(a.ledger, { id: 'n1', k: 'hand', ids: ['s2'], x: 10 }); assert.ok(S.put(m, 'v2', JSON.stringify(a))); const file = S.pack(a, F.reads, 3); delete m.d.v2; assert.equal(m.get('v1'), raw); assert.deepEqual(JSON.parse(m.get('v1')), F.save); assert.equal(S.unpack(file).save.ledger[0].x, 10); });
