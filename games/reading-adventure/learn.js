/* The road to an island, without any page code: which skill monsters stand on it (one branch for each kind of question), what state each is in, the guardian, the weapon, first rewards, weak skills. Tested by learn.test.js.
   way (one per boss and difficulty): { n: { M13: node }, hand: { M13|gate: true opened, false locked }, gate: { s, tries, used, last }, weapon: real|temp|legacy, off: [route templates left out], by }
   node: { s: on|ok|review|skip|legacy, rev, at, pay: ids of what it paid, run: the fight going on (screens/route.js) } */
(root => {
  const CURR = root.CURR || (typeof require !== 'undefined' ? require('./content/curriculum.js') : null), G = 'gate';
  const PASSED = ['ok', 'review', 'skip', 'legacy'];
  const nodes = (boss, way = {}) => CURR.nodesOf(boss, way.off || []), road = (boss, way) => { const l = nodes(boss, way); return l.length ? [...l, G] : []; };
  const stat = (way, id) => id === G ? (way.gate || {}).s : ((way.n || {})[id] || {}).s;
  const passed = (way, id) => PASSED.includes(stat(way, id));
  /* shut, open, on (being learnt), ok, review, skip, legacy; the teacher's own opening or locking comes first and never touches the result */
  function state(boss, way, id) {
    const s = stat(way, id), l = road(boss, way), mine = id === G ? null : (CURR.branches(boss, way.off || []).find(b => b.nodes.includes(id)) || { nodes: [] }).nodes, before = mine ? mine.slice(0, mine.indexOf(id)) : l.slice(0, -1), hand = (way.hand || {})[id]; if (hand === false) return 'shut'; if (s) return s === 'fail' ? 'open' : s;
    return hand || l.includes(id) && before.every(x => passed(way, x)) ? 'open' : 'shut';
  }
  const waits = (boss, way, id) => { const l = id === G ? nodes(boss, way) : (CURR.branches(boss, way.off || []).find(b => b.nodes.includes(id)) || { nodes: [id] }).nodes; return (id === G ? l : l.slice(0, l.indexOf(id))).filter(x => !passed(way, x)); };
  const next = (boss, way) => road(boss, way).find(x => ['on', 'open'].includes(state(boss, way, x)));
  /* pieces of the weapon: a real one only for a skill that was passed or taught */
  const pieces = (boss, way) => nodes(boss, way).map(id => ({ id, got: ['ok', 'review', 'legacy'].includes(stat(way, id)), s: stat(way, id) }));
  const ready = (boss, way) => { const l = nodes(boss, way); return !l.length || pieces(boss, way).every(p => p.got) && ['ok', 'legacy'].includes((way.gate || {}).s); };
  /* the weapon in hand: opened for good when the road is complete, lent by the teacher otherwise; one from before the upgrade is never taken away */
  const weapon = (boss, way) => way.weapon === 'legacy' ? 'legacy' : ready(boss, way) ? 'real' : way.weapon === 'temp' ? 'temp' : '';

  /* a guardian counts right team answers only, no bonus */
  const gatePass = (c, n) => n > 0 && 100 * c >= CURR.config.learning.guardianPercent * n;
  /* a boss: C right of N counted, B points from attack bonuses that landed. Whole numbers only, nothing is rounded first */
  function verdict(c, n, b = 0) {
    const L = CURR.config.learning; if (!n) return { over: false, win: false, need: 0 }; const B = Math.max(0, Math.min(L.maxBoostPercentagePoints, b)), sure = 100 * c >= L.bossPercent * n, by = !sure && 100 * c >= L.bonusFloorPercent * n && 100 * c + B * n >= L.bossPercent * n;
    let need = 0; while (100 * (c + need) < L.bossPercent * n && !(100 * (c + need) >= L.bonusFloorPercent * n && 100 * (c + need) + B * n >= L.bossPercent * n)) need++;
    return { over: true, win: sure || by, bonus: by, B, need };
  }

  /* ---------- the ledger of experience: { id, t, k: lesson|guardian|boss|elite|region|final|hand|undo, key, ids, x: points each, cap, extra: points more for the captain, of, why, c: name of the course } ---------- */
  const half = v => Math.floor(v + .5), extra = x => half(x * CURR.config.xp.captainExtraPercent / 100);
  const undone = l => new Set(l.filter(e => e.k === 'undo').map(e => e.of));
  function award(ledger, { id, t, k, key, ids, cap, x, why, repeat }) {
    if (ledger.some(e => e.id === id)) return null; const gone = undone(ledger), had = new Set(key && !repeat ? ledger.filter(e => e.key === key && !gone.has(e.id)).flatMap(e => e.ids) : []), fresh = [...new Set(ids)].filter(i => !had.has(i)); if (!fresh.length || !x) return null;
    const e = { id, t, k, ids: fresh, x, ...(key ? { key } : {}), ...(cap && fresh.includes(cap) ? { cap, extra: extra(x) } : {}), ...(why ? { why } : {}) }; ledger.push(e); return e;
  }
  function undo(ledger, id, t) { const e = ledger.find(x => x.id === id); if (!e || e.k === 'undo' || undone(ledger).has(id)) return null; const u = { id: id + '~', t, k: 'undo', of: id, ids: e.ids, x: -e.x, ...(e.cap ? { cap: e.cap, extra: -e.extra } : {}) }; ledger.push(u); return u; }
  const gainOf = (e, id) => e.ids.includes(id) ? e.x + (e.cap === id ? e.extra : 0) : 0, total = (ledger, id) => ledger.reduce((a, e) => a + gainOf(e, id), 0);

  /* ---------- weak skills: first marked team answers only, by the main skill of the question. seen: [{ sk, ok, t }] ---------- */
  function weak(seen, now = 0) {
    const L = CURR.config.learning, by = {}; seen.forEach(o => { const sk = CURR.skillOf(o.sk), x = by[sk] = by[sk] || { sk, n: 0, bad: 0, t: 0 }; x.n++; if (!o.ok) x.bad++; x.t = Math.max(x.t, o.t || 0); });
    return Object.values(by).map(x => ({ ...x, rate: x.bad / x.n, few: x.n < L.minObservationsForRanking, days: Math.floor((now - x.t) / 864e5), due: now - x.t >= L.reviewAfterDays * 864e5 })).sort((a, b) => a.few - b.few || b.rate - a.rate || b.due - a.due || b.n - a.n);
  }
  /* the seeds of what a class has done before the upgrade: a beaten island keeps everything, its new lessons can be done as extra */
  const legacyWay = boss => ({ n: Object.fromEntries(CURR.nodesOf(boss).map(id => [id, { s: 'legacy' }])), gate: { s: 'legacy', tries: 0, used: [] }, weapon: 'legacy', br: 4 });
  /* a road from an older save, once. Every result stays written down, also of a monster that has left the road. One that was beaten under a name of its branch (YNNG-M03) counts for the one that is left;
     key = the name it was paid under, so that it is not paid twice. A fight that was going on is dropped: it has another shape now */
  function branch(boss, way) {
    if (way.br >= 4) return way; const from = way.br || 1, n = way.n = way.n || {}, now = CURR.nodesOf(boss); way.br = 4;
    Object.keys(n).forEach(x => { const k = boss === 'cao' && x === 'M01' ? 'M19' : CURR.skillOf(x), was = n[x]; if (x !== k && (from < 2 || CURR.INTO[x]) && now.includes(k) && was && PASSED.includes(was.s) && !(n[k] && PASSED.includes(n[k].s))) { n[k] = { s: was.s, ...(was.rev && { rev: was.rev }), ...(was.at && { at: was.at }), ...(was.dup ? {} : { key: x }) }; } });
    Object.keys(n).forEach(x => { if (!n[x]) return; delete n[x].run; if (!now.includes(x) && n[x].s === 'on') delete n[x].s; }); return late(boss, way);
  }
  /* where the guardian has already fallen, a monster that came to the island later counts as passed, so nobody loses the weapon or the way to the boss; it can still be fought as extra */
  function late(boss, way) { const n = way.n; if (['ok', 'legacy'].includes((way.gate || {}).s)) CURR.nodesOf(boss).forEach(x => { if (!(n[x] && PASSED.includes(n[x].s))) n[x] = { ...(n[x] || {}), s: 'legacy' }; }); return way; }
  const api = { branch, G, nodes, road, state, stat, passed, waits, next, pieces, ready, weapon, gatePass, verdict, half, extra, award, undo, undone, gainOf, total, weak, legacyWay };
  if (typeof module !== 'undefined') module.exports = api; root.LEARN = api;
})(typeof window === 'undefined' ? globalThis : window);
