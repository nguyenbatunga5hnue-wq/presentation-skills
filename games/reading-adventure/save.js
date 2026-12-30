/* Moving older saves to the new shape, checking nothing was lost, and backup files. No page code; tested by save.test.js.
   The old save (v1) is only ever read. The new one (v2) is kept under other names, so going back is opening the old version again: docs/KHOI-PHUC.md. */
(root => {
  const L = root.LEARN || (typeof require !== 'undefined' ? require('./learn.js') : null), CURR = root.CURR || (typeof require !== 'undefined' ? require('./content/curriculum.js') : null);
  const APP = 'ielts-reading-adventure', copy = x => JSON.parse(JSON.stringify(x));
  /* FNV-1a over the text, enough to notice a damaged or edited file */
  const sum = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0') + '-' + s.length; };
  /* the classes of a save: [id, class] with the open one first. Its keys lie in the save itself */
  const classes = x => [[x.id || 'c1', x], ...Object.entries(x.shelf || {})];
  const levels = c => [[c.level || null, c], ...Object.entries(c.lv || {}).filter(([k]) => +k !== c.level).map(([k, v]) => [+k, v])];

  /* what one class gains. xpOf: the experience a student had under the old rules; weaponOf: the weapon of a boss */
  function liftClass(c, now, { xpOf, weaponOf }) {
    c.course = c.course || { id: 'k1', name: 'Khoá đang học', start: now }; c.ledger = c.ledger || []; c.past = c.past || []; c.seenSk = c.seenSk || []; c.sess = c.sess || null; c.lv = c.lv || {};
    (c.cls.st || []).forEach(s => { if (s.xp0 === undefined) s.xp0 = xpOf(s); });
    levels(c).forEach(([lv, z]) => { const ways = z.ways = z.ways || {}; Object.keys(z.beaten || {}).filter(b => z.beaten[b] && CURR.nodesOf(b).length && !ways[b]).forEach(b => ways[b] = L.legacyWay(b)); });
    /* a weapon already won stays usable, its new lessons can still be learnt */
    Object.values(CURR.routes).map(r => r.boss).forEach(b => { if (!c.ways[b] && ((c.arms || {})[b] || (c.weps || {})[weaponOf(b)])) c.ways[b] = { n: {}, weapon: 'legacy' }; });
    /* a fight of single students cannot go on: it is kept to be looked at, with its questions */
    if (c.battle && c.battle.mode === 'solo') { c.legacy = [...(c.legacy || []), { t: now, battle: c.battle, pack: c.pack || null }]; c.battle = null; c.pack = null; }
  }
  function migrate(old, now, opt) {
    if (!old || typeof old !== 'object' || !old.cls) throw new Error('Không phải bản lưu của game này'); if (old.v !== 1 && old.v !== 2) throw new Error('Bản lưu thuộc phiên bản khác: ' + old.v);
    const x = copy(old), raw = JSON.stringify(old); if (old.v === 1) { x.v = 2; x.from = { v: 1, at: now, sum: sum(raw) }; } classes(x).forEach(([, c]) => liftClass(c, now, opt)); x.review = x.review || {}; x.mixes = x.mixes || []; x.show = x.show || 'one'; return x;
  }
  /* the numbers that must be the same before and after */
  const count = (x, { rankOf, xpNow }) => classes(x).map(([id, c]) => ({ id, name: c.cls.name, st: c.cls.st.map(s => [s.id, s.name, xpNow(s, c), rankOf(xpNow(s, c)), s.dmg || 0, s.mvp || 0, JSON.stringify(s.rec || {}), JSON.stringify(s.alone || {})]), log: (c.log || []).length, level: c.level || null, trips: Object.keys(c.trips || {}).sort(), lv: levels(c).map(([k, z]) => [k, Object.keys(z.beaten || {}).filter(b => z.beaten[b]).sort(), JSON.stringify(z.open || {}), JSON.stringify(z.use || {})]) }));
  function reconcile(before, after, opt) {
    const a = count(before, opt), b = count(after, opt), bad = []; if (a.length !== b.length) bad.push(`Số lớp ${a.length} thành ${b.length}`);
    a.forEach(c => { const d = b.find(z => z.id === c.id); if (!d) return bad.push('Mất lớp ' + c.name); if (c.st.length !== d.st.length) bad.push(`${c.name}: ${c.st.length} em thành ${d.st.length}`); c.st.forEach((s, i) => { if (JSON.stringify(s) !== JSON.stringify(d.st[i])) bad.push(`${c.name}: dữ liệu của ${s[1]} bị đổi`); }); ['log', 'level', 'trips', 'lv'].forEach(k => { if (JSON.stringify(c[k]) !== JSON.stringify(d[k])) bad.push(`${c.name}: ${{ log: 'nhật ký trận', level: 'độ khó', trips: 'chuỗi chặng', lv: 'boss đã hạ hoặc quyền mở' }[k]} bị đổi`); }); });
    /* no field may disappear, known or not */
    classes(before).forEach(([id, c]) => { const d = (classes(after).find(z => z[0] === id) || [])[1] || {}; Object.keys(c).filter(k => !(k in d)).forEach(k => bad.push(`Mất trường ${k}`)); }); return bad;
  }
  /* ---------- a file to keep ---------- */
  const pack = (save, reads, at) => { const body = JSON.stringify({ save, reads }); return JSON.stringify({ app: APP, ver: save.v, at, sum: sum(body), body }); };
  function unpack(text) {
    let x; try { x = JSON.parse(text); } catch (e) { throw new Error('Tệp không đọc được'); } if (x && x.app === APP) { if (sum(x.body) !== x.sum) throw new Error('Tệp bị hỏng hoặc đã bị sửa'); const y = JSON.parse(x.body); return { ...y, at: x.at }; }
    if (x && x.cls && x.v) return { save: x, reads: {}, at: x.ts }; throw new Error('Đây không phải tệp sao lưu của game');
  }
  /* write, read back, compare. store: { get, set }. The old text stays when anything fails */
  function put(store, key, text) { const was = store.get(key); try { store.set(key, text); if (store.get(key) !== text) throw new Error('đọc lại không khớp'); return true; } catch (e) { try { if (was !== null && store.get(key) !== was) store.set(key, was); } catch (z) { } return false; } }
  /* the start: the new save if there is one, otherwise the old one moved on a copy. held: nothing was written, the old save goes on being the only one */
  function boot(store, keys, now, opt) {
    const read = k => { try { return JSON.parse(store.get(k)); } catch (e) { return null; } }, cur = read(keys.now); if (cur && cur.v === 2) return { save: cur };
    const raw = store.get(keys.old), old = read(keys.old); if (!old || old.v !== 1) return { save: null };
    let next; try { next = migrate(old, now, opt); } catch (e) { return { save: null, held: e.message }; } const bad = reconcile(old, next, opt); if (bad.length) return { save: null, held: 'Đối soát không khớp: ' + bad.join('; ') };
    const kept = put(store, keys.copy, JSON.stringify({ at: now, sum: sum(raw), raw })); if (!put(store, keys.now, JSON.stringify(next))) return { save: next, held: 'Bộ nhớ trình duyệt đã đầy' }; return { save: next, moved: true, kept };
  }
  /* every road of every class and difficulty gets its branches, once */
  const branches = x => { classes(x).forEach(([, c]) => levels(c).forEach(([, z]) => Object.entries(z.ways || {}).forEach(([b, w]) => w && L.branch(b, w)))); return x; };
  const api = { branches, APP, sum, copy, classes, levels, migrate, reconcile, pack, unpack, put, boot, liftClass };
  if (typeof module !== 'undefined') module.exports = api; root.SAVE = api;
})(typeof window === 'undefined' ? globalThis : window);
