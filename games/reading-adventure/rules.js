/* Battle rules. Everything is derived from the per-question records, so undo, going back
   to an old question and correcting a mark always give the right totals.

   Boss HP is one equal part per question, so it lasts exactly as long as the questions do:
   - while a question is unanswered the boss keeps at least half of that question's part, whatever the bonuses did;
   - after the last question the boss falls if the class was right at least 80% of the time, or at least 70% and
     bonuses or the star brought its HP down to 20%. Below 70% it never falls.
   Weapons are chosen before the fight: b.w (one for the class, or one per team). */
(function (root) {
  const ROLES = { s: { name: 'Hỗ trợ', dmg: 10 }, t: { name: 'Đỡ đòn', dmg: 15 }, f: { name: 'Đấu sĩ', dmg: 20 } };
  const HEARTS = 5, TEAM_HEARTS = 3, PART = 45, OFF = .8, PASS = .8, FLOOR = .7, WEAK = .2, STAR = { deal: 2, take: 3 }, DEFEND = .3, HEAL = .25, E = 1e-9;
  const isGood = (pack, w) => pack.good.includes(w);
  const activeIdx = b => b.rec.map((r, i) => i).filter(i => !b.rec[i].skip);

  /* one boss: HP goes down with damage, up with healing, never above full */
  const foe = (part, count) => {
    const max = part * count; let raw = max;
    return {
      max, part, hurt: d => { raw -= d; }, heal: k => { const h = Math.round(part * HEAL * k), was = raw; raw = Math.min(max, raw + h); return raw - was; },
      end(left, rate, fin) { const weak = raw <= max * WEAK + E, win = !left && count > 0 && (rate >= PASS - E || rate >= FLOOR - E && weak); let hp = Math.max(0, raw, left * part / 2); if (!left && !win) hp = Math.max(hp, max * WEAK + 1); return { hp: fin && win ? 0 : Math.min(max, Math.round(hp)), win }; }
    };
  };

  function solo(pack, b) {
    const act = activeIdx(b), n = b.present.length, F = foe(n * 10, act.length), good = isGood(pack, b.w), st = {};
    b.present.forEach(id => st[id] = { dmg: 0, right: 0, total: 0, evid: 0 });
    const block = []; let hearts = HEARTS, dead = false, hits = 0, tries = 0; const per = [];
    b.rec.forEach((r, i) => {
      if (r.skip) { per[i] = null; return; }
      const k = r.star ? STAR.take : 1, out = { star: !!r.star, late: '', counter: 'none', by: '', lost: 0, healed: 0, dmg: 0, right: 0, hit: 0, crit: false };
      const strike = () => { if (block.length) { out.by = block.shift(); return 'blocked'; } if (r.move === 'heal') { out.healed = F.heal(k); return 'healed'; } out.lost = Math.min(hearts, k); hearts -= out.lost; if (!hearts) dead = true; return 'hurt'; };
      if (r.late) out.late = strike(); if (!r.done) { per[i] = r.late ? out : null; return; }
      const bonus = r.bonus || []; out.crit = bonus.some(x => x.k === 'crit'); out.hit = (good ? 10 : 10 * OFF) * (out.crit ? 2 : 1) * (r.star ? STAR.deal : 1);
      b.present.forEach(id => { st[id].total++; tries++; if (!r.wrong.includes(id)) { out.right++; hits++; st[id].right++; st[id].dmg += out.hit; } if ((r.evid || []).includes(id)) st[id].evid += 5; });
      bonus.forEach(x => { if (x.k === 'heal') hearts = Math.min(HEARTS, hearts + 1); if (x.k === 'guard' || x.k === 'stun') block.push(x.k); });
      out.dmg = out.right * out.hit; F.hurt(out.dmg);
      if (!r.late && out.right * 2 < n) out.counter = r.shield === 'ok' ? 'shielded' : r.shield === 'fail' ? strike() : block.length ? strike() : 'pending';
      per[i] = out;
    });
    const left = act.filter(i => !b.rec[i].done).length, pending = per.some(p => p && p.counter === 'pending'), rate = tries ? hits / tries : 0, e = F.end(left, rate, b.fin), win = e.win && !dead;
    const totals = b.present.map(id => ({ id, ...st[id], score: st[id].dmg + st[id].evid })).sort((x, y) => y.score - x.score), best = totals.length ? totals[0].score : 0;
    return { max: F.max, part: F.part, hp: e.hp, hearts, maxHearts: HEARTS, block, dead, rate, per, st, totals, mvp: best ? totals.filter(t => t.score === best).map(t => t.id) : [], win, left, pending, over: dead ? 'lose' : left || pending || !act.length ? null : win ? 'win' : 'lose' };
  }

  /* 'team': all teams against one boss. 'versus': one boss per team, most damage wins, then hearts. */
  function team(pack, b) {
    const act = activeIdx(b), n = b.teams.length, vs = b.mode === 'versus', one = vs ? null : foe(PART * n, act.length);
    const T = b.teams.map(() => ({ dmg: 0, base: 0, healed: 0, hearts: TEAM_HEARTS, rest: false, block: [], right: 0, foe: one || foe(PART, act.length) })), per = [];
    b.rec.forEach((r, i) => {
      if (r.skip) { per[i] = null; return; }
      const row = per[i] = T.map((t, k) => ({ resting: t.rest, dmg: 0, note: '', star: !!(r.star || [])[k], counter: 'none', by: '', late: '', lost: 0, healed: 0, crit: false }));
      const strike = (t, out) => {
        if (t.block.length) { out.by = t.block.shift(); out.note = 'Đã chặn đòn của boss'; return 'blocked'; } const m = out.star ? STAR.take : 1;
        if (r.move === 'heal') { out.healed = t.foe.heal(m); t.healed += out.healed; out.note = `Boss hồi ${out.healed} máu`; return 'healed'; }
        out.lost = Math.min(t.hearts, m); t.hearts -= out.lost; out.note = `Mất ${out.lost} tim`; return 'hurt';
      };
      T.forEach((t, k) => { if (r.late && !t.rest) row[k].late = strike(t, row[k]); });
      if (!r.done) return;
      T.forEach((t, k) => {
        const out = row[k], res = r.res[k], mine = (r.bonus || []).filter(x => x.who === k);
        if (t.rest) { t.rest = false; t.hearts = 1; out.note = 'Nghỉ lượt này, trở lại với 1 tim'; return; }
        const base = ['s', 't', 'f'].reduce((a, z) => a + (res[z] ? ROLES[z].dmg : 0), 0); t.right += res.s + res.t + res.f; t.base += base; out.crit = mine.some(x => x.k === 'crit');
        out.def = base ? (r.def || [])[k] || '' : ''; out.note = { dodge: 'Boss né đòn', shield: 'Khiên của boss đỡ một nửa' }[out.def] || '';
        out.dmg = Math.round(base * (isGood(pack, b.w[k]) ? 1 : OFF) * (out.crit ? 2 : 1) * (out.star ? STAR.deal : 1) * ({ dodge: 0, shield: .5 }[out.def] ?? 1)); t.dmg += out.dmg; t.foe.hurt(out.dmg);
        if (res.s && t.hearts < TEAM_HEARTS) t.hearts++;
        mine.forEach(x => { if (x.k === 'heal') t.hearts = Math.min(TEAM_HEARTS, t.hearts + 1); if (x.k === 'guard' || x.k === 'stun') t.block.push(x.k); });
        if (!res.t && !r.late) out.counter = r.shield === 'fail' || t.block.length ? strike(t, out) : 'pending';
        if (t.hearts <= 0) { t.hearts = 0; t.rest = true; }
      });
    });
    const left = act.filter(i => !b.rec[i].done).length, pending = per.some(p => p && p.some(x => x.counter === 'pending')), full = PART * act.length || 1;
    const out = T.map(({ foe: f, ...t }) => ({ ...t, score: t.dmg - (vs ? t.healed : 0), rate: t.base / full, ...(vs ? { max: f.max, part: f.part, ...f.end(left, t.base / full, b.fin) } : {}) }));
    const base = { per, T: out, left, pending, max: 0, hp: 0, part: 0 }, over = !left && !pending && act.length > 0;
    if (vs) {
      const best = out.reduce((a, t) => !a || t.score > a.score || t.score === a.score && t.hearts > a.hearts ? t : a, null);
      return { ...base, win: out.some(t => t.win), best: out.map((t, k) => k).filter(k => out[k].score > 0 && out[k].score === best.score && out[k].hearts === best.hearts), over: over ? 'done' : null };
    }
    const rate = T.reduce((a, t) => a + t.base, 0) / (full * n), e = one.end(left, rate, b.fin);
    return { ...base, max: one.max, part: one.part, hp: e.hp, win: e.win, rate, over: over ? e.win ? 'win' : 'lose' : null };
  }

  const derive = (pack, b) => b.mode === 'solo' ? solo(pack, b) : team(pack, b);

  /* What may still be drawn: solo 3 per fight, team 2 per team, one critical hit each. */
  function bonusPool(b, who) {
    const grp = b.mode !== 'solo', all = b.rec.flatMap(r => r.bonus || []), mine = grp ? all.filter(x => x.who === who) : all;
    if (mine.length >= (grp ? 2 : 3)) return [];
    return ['crit', 'heal', 'guard', 'stun', 'recharge'].filter(k => k !== 'crit' || !mine.some(x => x.k === 'crit'));
  }
  /* The weapon's power: once per fight for the class, or for each team (k); every recharge bonus gives one more. r.power lists who used it on a question. */
  const specialsLeft = (b, k = 0) => 1 + b.rec.flatMap(r => r.bonus || []).filter(x => x.k === 'recharge' && (b.mode === 'solo' || x.who === k)).length - b.rec.flatMap(r => r.power || []).filter(x => x === k).length;
  /* Hope star: once per fight for the class, or once per team. Free to move until the question it is on is answered. */
  const starAt = (b, k) => b.rec.findIndex(r => b.mode === 'solo' ? r.star : (r.star || [])[k]);
  /* The boss answers with a strike or by healing; healing makes no sense while it is still at full HP. */
  const nextMove = (canHeal, rnd) => canHeal && rnd < .4 ? 'heal' : 'atk';

  /* Against teams the boss defends itself in 30% of the blows: half of those it dodges (no damage), half it raises a shield (half damage).
     Winning still follows the share of right answers, so luck never costs the class the fight. */
  const defence = rnd => rnd < DEFEND / 2 ? 'dodge' : rnd < DEFEND ? 'shield' : '';

  /* Rooms to review after a loss: rooms of the questions most often missed, plus the room of a weapon that fits. */
  function review(pack, b, rooms) {
    const score = {}, grp = b.mode !== 'solo';
    b.rec.forEach((r, i) => {
      if (r.skip || !r.done) return; const room = pack.questions[i].room;
      score[room] = (score[room] || 0) + (grp ? r.res.reduce((a, x) => a + 3 - x.s - x.t - x.f, 0) / (3 * r.res.length) : r.wrong.length / b.present.length);
    });
    if ([].concat(b.w).some(w => !isGood(pack, w))) { const fit = rooms.find(x => pack.good.includes(x.w)); if (fit) score[fit.id] = (score[fit.id] || 0) + 1; }
    return Object.entries(score).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]);
  }
  const api = { ROLES, HEARTS, TEAM_HEARTS, PART, STAR, isGood, derive, bonusPool, specialsLeft, starAt, nextMove, defence, review };
  if (typeof module !== 'undefined') module.exports = api; root.RULES = api;
})(typeof window === 'undefined' ? globalThis : window);
