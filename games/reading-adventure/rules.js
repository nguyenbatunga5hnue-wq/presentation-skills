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
  const COMBO = 1.5, GIFT = 20, BACK = 20, BONUS = { solo: 5, team: 3 };
  /* Out of hearts means knocked out for the rest of that question. At the next one the hero gets up with one heart and a last chance:
     wrong again, or no answer, and it is out of the fight until the teacher revives it (r.revive: [{ k: team, h: hearts, after: pressed once this question was over, safe: pressed after time ran out, so that blow is past }]).
     u: { hearts, ko, last, out }. begin() is what happens when a question starts, end() when it is over; both note it in the row. */
  const revive = (u, r, k, after, row, max) => { if (u.out && (r.revive || []).some(x => (x.k || 0) === k && !!x.after === after)) { const x = r.revive.filter(x => (x.k || 0) === k && !!x.after === after).pop(); Object.assign(u, { out: false, ko: false, last: false, hearts: Math.min(max, x.h) }); row.revived = true; if (!after) row.safe = !!x.safe; } };
  const begin = (u, r, k, row, max) => { revive(u, r, k, false, row, max); if (u.out) row.gone = true; else if (u.ko) { Object.assign(u, { ko: false, last: true, hearts: 1 }); row.risen = true; } row.last = u.last; };
  const end = (u, r, k, row, max, i, ok) => { if (!row.gone && u.hearts <= 0) { u.hearts = 0; if (u.last) { u.out = true; u.outAt = i; u.last = false; row.out = true; } else { u.ko = true; row.ko = true; } } else if (u.last && ok) { u.last = false; row.held = true; } revive(u, r, k, true, row, max); };
  const isGood = (pack, w) => pack.good.includes(w);
  const activeIdx = b => b.rec.map((r, i) => i).filter(i => !b.rec[i].skip);

  /* bonuses that wait for the next question: x1.5 damage, a hint, extra time. "Next" is by number, leaving out skipped questions */
  const BLOCKS = ['guard', 'stun', 'mirror'], LATER = ['combo', 'hint', 'time'];
  const carried = (b, i = b.i, k) => { let j = i - 1; while (j >= 0 && b.rec[j].skip) j--; return j < 0 || !b.rec[j].done ? [] : (b.rec[j].bonus || []).filter(x => LATER.includes(x.k) && (k === undefined || x.who === k)); };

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
    const block = [], u = { hearts: HEARTS, ko: false, last: false, out: false, outAt: -1 }; let hits = 0, tries = 0; const per = [];
    b.rec.forEach((r, i) => {
      if (r.skip) { per[i] = null; return; }
      const k = r.star ? STAR.take : 1, out = { star: !!r.star, late: '', counter: 'none', by: '', lost: 0, healed: 0, back: 0, dmg: 0, right: 0, hit: 0, crit: false, combo: carried(b, i).some(x => x.k === 'combo') }; if (r.done || r.late || i === b.i) begin(u, r, 0, out, HEARTS);
      const strike = () => { if (u.last) { out.lost = u.hearts; u.hearts = 0; return 'hurt'; } if (block.length) { out.by = block.shift(); if (out.by === 'mirror') F.hurt(out.back = Math.round(F.part / 4)); return 'blocked'; } if (r.move === 'heal') { out.healed = F.heal(k); return 'healed'; } out.lost = Math.min(u.hearts, k); u.hearts -= out.lost; return 'hurt'; };
      if (r.late && !out.gone && !out.safe) out.late = u.last ? 'wait' : strike(); if (!r.done) { per[i] = r.late || i === b.i ? out : null; return; }
      const bonus = r.bonus || []; out.crit = bonus.some(x => x.k === 'crit'); out.hit = (good ? 10 : 10 * OFF) * (out.crit ? 2 : 1) * (out.combo ? COMBO : 1) * (r.star ? STAR.deal : 1);
      b.present.forEach(id => { st[id].total++; tries++; if (!r.wrong.includes(id)) { out.right++; hits++; st[id].right++; st[id].dmg += out.hit; } if ((r.evid || []).includes(id)) st[id].evid += 5; });
      let gift = 0; bonus.forEach(x => { if (x.k === 'heal' && !out.gone) u.hearts = Math.min(HEARTS, u.hearts + 1); if (BLOCKS.includes(x.k)) block.push(x.k); if (x.k === 'treasure') { gift += GIFT; if (st[x.who]) st[x.who].dmg += GIFT; } });
      out.dmg = out.right * out.hit + gift; F.hurt(out.dmg);
      const ok = out.right * 2 >= n; if (!ok && !out.gone && (!r.late || u.last || out.safe)) out.counter = r.shield === 'ok' ? 'shielded' : r.shield === 'fail' || block.length && !u.last ? strike() : 'pending';
      end(u, r, 0, out, HEARTS, i, ok); per[i] = out;
    });
    const left = act.filter(i => !b.rec[i].done).length, pending = per.some(p => p && p.counter === 'pending'), rate = tries ? hits / tries : 0, e = F.end(left, rate, b.fin), dead = u.out, win = e.win && !dead;
    const totals = b.present.map(id => ({ id, ...st[id], score: st[id].dmg + st[id].evid })).sort((x, y) => y.score - x.score), best = totals.length ? totals[0].score : 0;
    return { max: F.max, part: F.part, hp: e.hp, ...u, maxHearts: HEARTS, block, dead, rate, per, st, totals, mvp: best ? totals.filter(t => t.score === best).map(t => t.id) : [], win, left, pending, over: dead ? 'lose' : left || pending || !act.length ? null : win ? 'win' : 'lose' };
  }

  /* 'team': all teams against one boss. 'versus': one boss per team, most damage wins, then hearts. */
  function team(pack, b) {
    const act = activeIdx(b), n = b.teams.length, vs = b.mode === 'versus', one = vs ? null : foe(PART * n, act.length);
    const T = b.teams.map(() => ({ dmg: 0, base: 0, healed: 0, hearts: TEAM_HEARTS, ko: false, last: false, out: false, outAt: -1, missed: 0, block: [], right: 0, foe: one || foe(PART, act.length) })), per = [];
    b.rec.forEach((r, i) => {
      if (r.skip) { per[i] = null; return; }
      const row = per[i] = T.map((t, k) => ({ dmg: 0, note: '', star: !!(r.star || [])[k], counter: 'none', by: '', late: '', lost: 0, healed: 0, back: 0, crit: false, combo: carried(b, i, k).some(x => x.k === 'combo') }));
      if (r.done || r.late || i === b.i) T.forEach((t, k) => { begin(t, r, k, row[k], TEAM_HEARTS); if (row[k].gone) t.missed++; });
      const strike = (t, out) => {
        if (t.last) { out.lost = t.hearts; t.hearts = 0; out.note = 'Hết cơ hội cuối'; return 'hurt'; }
        if (t.block.length) { out.by = t.block.shift(); out.note = 'Đã chặn đòn của boss'; if (out.by === 'mirror') { out.back = BACK; t.dmg += BACK; t.foe.hurt(BACK); out.note = `Gương trả lại ${BACK} sát thương`; } return 'blocked'; } const m = out.star ? STAR.take : 1;
        if (r.move === 'heal') { out.healed = t.foe.heal(m); t.healed += out.healed; out.note = `Boss hồi ${out.healed} máu`; return 'healed'; }
        out.lost = Math.min(t.hearts, m); t.hearts -= out.lost; out.note = `Mất ${out.lost} tim`; return 'hurt';
      };
      T.forEach((t, k) => { if (r.late && !row[k].gone && !row[k].safe) row[k].late = t.last ? 'wait' : strike(t, row[k]); });
      if (!r.done) return;
      T.forEach((t, k) => {
        const out = row[k], res = r.res[k], mine = (r.bonus || []).filter(x => x.who === k);
        if (out.gone) { out.note = 'Đã thua cuộc'; revive(t, r, k, true, out, TEAM_HEARTS); return; }
        const base = ['s', 't', 'f'].reduce((a, z) => a + (res[z] ? ROLES[z].dmg : 0), 0); t.right += res.s + res.t + res.f; t.base += base; out.crit = mine.some(x => x.k === 'crit');
        out.def = base ? (r.def || [])[k] || '' : ''; out.note = { dodge: 'Boss né đòn', shield: 'Khiên của boss đỡ một nửa' }[out.def] || '';
        out.dmg = Math.round(base * (isGood(pack, b.w[k]) ? 1 : OFF) * (out.crit ? 2 : 1) * (out.combo ? COMBO : 1) * (out.star ? STAR.deal : 1) * ({ dodge: 0, shield: .5 }[out.def] ?? 1));
        const gift = GIFT * mine.filter(x => x.k === 'treasure').length; if (gift) { out.dmg += gift; if (out.def === 'dodge') out.def = ''; out.note = 'Rương báu +' + gift; } t.dmg += out.dmg; t.foe.hurt(out.dmg);
        if (res.s && t.hearts < TEAM_HEARTS) t.hearts++;
        mine.forEach(x => { if (x.k === 'heal') t.hearts = Math.min(TEAM_HEARTS, t.hearts + 1); if (BLOCKS.includes(x.k)) t.block.push(x.k); });
        if (!res.t && (!r.late || t.last || out.safe)) out.counter = r.shield === 'fail' || t.block.length && !t.last ? strike(t, out) : 'pending';
        end(t, r, k, out, TEAM_HEARTS, i, !!res.t);
      });
    });
    const left = act.filter(i => !b.rec[i].done).length, pending = per.some(p => p && p.some(x => x.counter === 'pending')), full = PART * act.length || 1;
    const out = T.map(({ foe: f, ...t }) => ({ ...t, score: t.dmg - (vs ? t.healed : 0), rate: t.base / full, ...(vs ? { max: f.max, part: f.part, ...f.end(left, t.base / full, b.fin) } : {}) }));
    const base = { per, T: out, left, pending, max: 0, hp: 0, part: 0 }, fell = out.every(t => t.out), over = !left && !pending && act.length > 0;
    if (vs) {
      const best = out.filter(t => !t.out).reduce((a, t) => !a || t.score > a.score || t.score === a.score && t.hearts > a.hearts ? t : a, null);
      return { ...base, win: out.some(t => t.win), best: out.map((t, k) => k).filter(k => best && !out[k].out && out[k].score > 0 && out[k].score === best.score && out[k].hearts === best.hearts), fell, over: over || fell ? 'done' : null };
    }
    /* questions a team missed while it was out do not count against the others */
    const share = PART * (act.length * n - T.reduce((a, t) => a + t.missed, 0)), rate = share ? T.reduce((a, t) => a + t.base, 0) / share : 0, e = one.end(left, rate, b.fin);
    return { ...base, max: one.max, part: one.part, hp: e.hp, win: e.win && !fell, rate, fell, over: fell ? 'lose' : over ? e.win ? 'win' : 'lose' : null };
  }

  const derive = (pack, b) => b.mode === 'solo' ? solo(pack, b) : team(pack, b);

  /* What may still be drawn: solo 5 per fight, team 3 per team, one critical hit each. Bonuses for the next question are left out when there is none to come. */
  function bonusPool(b, who) {
    const grp = b.mode !== 'solo', all = b.rec.flatMap(r => r.bonus || []), mine = grp ? all.filter(x => x.who === who) : all, i = b.i || 0;
    if (mine.length >= (grp ? BONUS.team : BONUS.solo)) return [];
    const next = b.rec.find((r, j) => j > i && !r.skip), here = b.rec[i].bonus || [];
    return ['crit', 'heal', 'guard', 'stun', 'recharge', 'mirror', 'treasure', ...(next && !next.done ? LATER : [])].filter(k => k === 'crit' ? !mine.some(x => x.k === 'crit') : !LATER.includes(k) || !here.some(x => x.k === k && (!grp || k !== 'combo' || x.who === who)));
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
  const api = { ROLES, HEARTS, TEAM_HEARTS, PART, STAR, BONUS, isGood, derive, carried, bonusPool, specialsLeft, starAt, nextMove, defence, review };
  if (typeof module !== 'undefined') module.exports = api; root.RULES = api;
})(typeof window === 'undefined' ? globalThis : window);
