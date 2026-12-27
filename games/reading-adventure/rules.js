/* Battle rules. Everything is derived from the per-question records, so undo, going back
   to an old question and correcting a mark always give the right totals. */
(function (root) {
  const ROLES = { s: { name: 'Hỗ trợ', dmg: 10 }, t: { name: 'Đỡ đòn', dmg: 15 }, f: { name: 'Đấu sĩ', dmg: 20 } };
  const TEAM_HEARTS = 3;
  const isGood = (pack, w) => pack.good.includes(w);
  const activeIdx = b => b.rec.map((r, i) => i).filter(i => !b.rec[i].skip);

  function solo(pack, b) {
    const act = activeIdx(b), need = Math.ceil(pack.needRate * act.length - 1e-9), n = b.present.length;
    const max = n * need * 10, st = {};
    b.present.forEach(id => st[id] = { dmg: 0, right: 0, total: 0, evid: 0 });
    let dealt = 0, hearts = pack.hearts, block = 0; const per = [];
    b.rec.forEach((r, i) => {
      if (r.skip || !r.done) { per[i] = null; return; }
      const crit = (r.bonus || []).some(x => x.k === 'crit'), hit = (isGood(pack, r.w) ? 10 : 5) * (crit ? 2 : 1);
      let right = 0;
      b.present.forEach(id => {
        st[id].total++;
        if (!r.wrong.includes(id)) { right++; st[id].right++; st[id].dmg += hit; }
        if ((r.evid || []).includes(id)) { st[id].evid += 5; }
      });
      const counter = right * 2 < n; let state = 'none';
      if (counter) { if (block > 0) { block--; state = 'blocked'; } else if (r.shield === 'ok') state = 'shielded'; else if (r.shield === 'fail') { hearts--; state = 'hurt'; } else state = 'pending'; }
      (r.bonus || []).forEach(x => { if (x.k === 'heal') hearts = Math.min(pack.hearts, hearts + 1); if (x.k === 'guard' || x.k === 'stun') block++; });
      dealt += right * hit; per[i] = { hit, right, dmg: right * hit, counter: state, crit };
    });
    const hp = Math.max(0, max - dealt), left = act.filter(i => !b.rec[i].done).length;
    const pending = per.some(p => p && p.counter === 'pending');
    const over = hp === 0 ? 'win' : hearts <= 0 ? 'lose' : left === 0 && act.length && !pending ? 'lose' : null;
    const totals = b.present.map(id => ({ id, ...st[id], score: st[id].dmg + st[id].evid })).sort((x, y) => y.score - x.score);
    const best = totals.length ? totals[0].score : 0;
    return { max, hp, hearts, maxHearts: pack.hearts, need, per, st, totals, mvp: best ? totals.filter(t => t.score === best).map(t => t.id) : [], over, left };
  }

  function team(pack, b) {
    const act = activeIdx(b), each = Math.round(0.75 * 45 * act.length / 5) * 5, max = each * b.teams.length;
    const T = b.teams.map(() => ({ dmg: 0, hearts: TEAM_HEARTS, rest: false, block: 0, right: 0 })), per = [];
    b.rec.forEach((r, i) => {
      if (r.skip) { per[i] = null; return; }
      const row = per[i] = T.map(t => ({ resting: t.rest, dmg: 0, note: '' }));
      if (!r.done) return;
      T.forEach((t, k) => {
        const out = row[k], res = r.res[k], mine = (r.bonus || []).filter(x => x.who === k);
        if (t.rest) { t.rest = false; t.hearts = 1; out.note = 'Nghỉ lượt này, trở lại với 1 tim'; return; }
        let d = 0; if (res.s) d += ROLES.s.dmg; if (res.t) d += ROLES.t.dmg; if (res.f) d += ROLES.f.dmg;
        t.right += res.s + res.t + res.f;
        d *= isGood(pack, r.w[k]) ? 1 : 0.5; if (mine.some(x => x.k === 'crit')) d *= 2;
        if (res.s && t.hearts < TEAM_HEARTS) t.hearts++;
        if (!res.t) { if (t.block > 0) { t.block--; out.note = 'Đã chặn phản công'; } else { t.hearts--; out.note = 'Mất 1 tim'; } }
        mine.forEach(x => { if (x.k === 'heal') t.hearts = Math.min(TEAM_HEARTS, t.hearts + 1); if (x.k === 'guard' || x.k === 'stun') t.block++; });
        if (t.hearts <= 0) { t.hearts = 0; t.rest = true; }
        out.dmg = d; t.dmg += d;
      });
    });
    const dealt = T.reduce((a, t) => a + t.dmg, 0), hp = Math.max(0, max - dealt), left = act.filter(i => !b.rec[i].done).length;
    return { max, hp, each, per, T, left, over: hp === 0 ? 'win' : left === 0 && act.length ? 'lose' : null };
  }

  const derive = (pack, b) => b.mode === 'team' ? team(pack, b) : solo(pack, b);

  /* What may still be drawn: solo 3 per fight, team 2 per team, one critical hit each. */
  function bonusPool(b, who) {
    const all = b.rec.flatMap(r => r.bonus || []), mine = b.mode === 'team' ? all.filter(x => x.who === who) : all;
    if (mine.length >= (b.mode === 'team' ? 2 : 3)) return [];
    return ['crit', 'heal', 'guard', 'stun', 'recharge'].filter(k => k !== 'crit' || !mine.some(x => x.k === 'crit'));
  }
  const specialsLeft = b => 1 + b.rec.flatMap(r => r.bonus || []).filter(x => x.k === 'recharge').length - (b.special || 0);

  /* Rooms to review after a loss: rooms of the questions most often missed, plus weapons that did not fit. */
  function review(pack, b, rooms) {
    const score = {};
    b.rec.forEach((r, i) => {
      if (r.skip || !r.done) return; const room = pack.questions[i].room;
      const miss = b.mode === 'team' ? r.res.reduce((a, x) => a + 3 - x.s - x.t - x.f, 0) / (3 * r.res.length) : r.wrong.length / b.present.length;
      score[room] = (score[room] || 0) + miss;
      const bad = b.mode === 'team' ? r.w.some(w => !isGood(pack, w)) : !isGood(pack, r.w);
      if (bad) { const fit = rooms.find(x => pack.good.includes(x.w)); if (fit) score[fit.id] = (score[fit.id] || 0) + .5; }
    });
    return Object.entries(score).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  }
  const api = { ROLES, TEAM_HEARTS, isGood, derive, bonusPool, specialsLeft, review };
  if (typeof module !== 'undefined') module.exports = api; root.RULES = api;
})(typeof window === 'undefined' ? globalThis : window);
