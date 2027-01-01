/* Battle rules. Everything is derived from the per-question records, so undo, going back
   to an old question and correcting a mark always give the right totals.

   Boss HP is one equal part per question, so it lasts exactly as long as the questions do:
   - while a question is unanswered the boss keeps at least half of that question's part, whatever the bonuses did;
   - after the last question the boss falls if the class was right at least 80% of the time, or at least 70% and
     bonuses or the star brought its HP down to 20%. Below 70% it never falls.
   Weapons are chosen before the fight: b.w (one for the class, or one per team). */
(function (root) {
  const ROLES = { s: { name: 'Hỗ trợ', dmg: 10 }, t: { name: 'Đỡ đòn', dmg: 15 }, f: { name: 'Đấu sĩ', dmg: 20 } };
  const HEARTS = 5, TEAM_HEARTS = 3, PART = 45, OFF = .8, PASS = .8, FLOOR = .7, WEAK = .2, STAR = { deal: 2, take: 3 }, GUARD = { from: .1, to: .4 }, HEAL = .25, E = 1e-9;
  const COMBO = 1.5, GIFT = 20, BACK = 20;
  const POWER = 1.5, POWER_FOR = 2, ARMOR = 2, CHAIN_MAX = 3, SCRATCH = 2, TEAM_SCRATCH = 35;
  /* Every hero has the same four numbers (Tino, 2027-01-01), as [at rank C, at rank S]; the ranks between grow evenly. hearts are on top of the usual three,
     atk multiplies the damage of a right answer, counter and crit are chances. What sets the animals apart is one passive each, in the order of ART.SPECIES, and x belongs to it.
     A fight notes who plays which animal in b.sp and at what rank in b.rk ({ student id or team number: 0 to 6 }), and the dice of a question in r.luck ({ same key: [crit, dodge, counter or heal] }), so correcting a mark never rolls again. */
  const TOP = 6, pc = v => Math.round(v * 100) + '%', num = v => String(Math.round(v * 100) / 100).replace('.', ',');
  const BASE = { hearts: [0, 1], atk: [1, 1.2], counter: [.1, .2], crit: [.05, .15] };
  const TRAITS = [
    { k: 'claw', name: 'Móng vuốt', t: v => `Bị đánh trúng thì thêm ${pc(v.x)} cơ hội phản đòn`, x: [.3, .4] },
    { k: 'dodge', name: 'Né như gió', t: v => `Có ${pc(v.x)} né được đòn của boss`, x: [.2, .3] },
    { k: 'tough', name: 'Da dày', t: v => `${v.x} đòn đầu của boss chỉ mất nửa tim`, x: [2, 3], whole: 1 },
    { k: 'mend', name: 'Hồi phục', t: v => `Trả lời đúng thì có ${pc(v.x)} hồi 1 tim`, x: [.2, .3] },
    { k: 'wise', name: 'Mắt tinh', t: v => `Được tặng bonus thì chọn 1 trong ${v.x}`, x: [2, 3], whole: 1 },
    { k: 'rage', name: 'Càng đau càng hăng', t: v => `Đang mất tim thì sát thương x${num(v.x)}`, x: [1.2, 1.3] },
    { k: 'crit', name: 'Đòn hiểm', t: v => `Thêm ${pc(v.x)} cơ hội chí mạng`, x: [.12, .18] },
    { k: 'chain', name: 'Chuỗi thắng', t: v => `Mỗi câu đúng liên tiếp thêm ${pc(v.x)} sát thương, tối đa ${CHAIN_MAX} câu`, x: [.07, .1] }
  ];
  /* the numbers of one animal at one rank: the shared four, and its passive */
  const trait = (sp, rank = 0) => { const t = TRAITS[sp], g = Math.max(0, Math.min(1, rank / TOP)), at = ([c, s]) => Math.round((c + (s - c) * g) * 1000) / 1000, v = { k: t.k, name: t.name, hearts: Math.round(at(BASE.hearts)), atk: at(BASE.atk), counter: at(BASE.counter), crit: at(BASE.crit), x: t.whole ? Math.floor(at(t.x)) : at(t.x) }; v.t = t.t(v); return v; };
  const NONE = { k: '', hearts: 0, atk: 1, counter: 0, crit: 0, x: 0 }, traitOf = (b, k) => b.sp && TRAITS[b.sp[k]] ? trait(b.sp[k], (b.rk || {})[k]) : NONE;
  const lucky = (r, k, j, p) => !!(r.luck && r.luck[k]) && r.luck[k][j] < p;
  const more = (t, k) => t.k === k ? t.x : 0, dodges = (b, r, k) => lucky(r, k, 1, more(traitOf(b, k), 'dodge'));
  /* what a blow of the boss costs: the bear takes half of the first ones */
  const bite = (b, k, u, h, row) => { if ((u.soft || 0) >= more(traitOf(b, k), 'tough')) return Math.min(u.hearts, h); u.soft = (u.soft || 0) + 1; row.soft = true; return Math.min(u.hearts, h / 2); };
  /* Out of hearts means knocked out for the rest of that question. At the next one the hero gets up with one heart and a last chance:
     wrong again, or no answer, and it is out of the fight until the teacher revives it (r.revive: [{ k: team or student, h: hearts, after: pressed once this question was over, safe: pressed after time ran out, so that blow is past }]).
     u: { hearts, ko, last, out }. begin() is what happens when a question starts, end() when it is over; both note it in the row. */
  const revive = (u, r, k, after, row, max) => { if (u.out && (r.revive || []).some(x => (x.k || 0) === k && !!x.after === after)) { const x = r.revive.filter(x => (x.k || 0) === k && !!x.after === after).pop(); Object.assign(u, { out: false, ko: false, last: false, hearts: Math.min(max, x.h) }); row.revived = true; if (!after) row.safe = !!x.safe; } };
  const begin = (u, r, k, row, max) => { revive(u, r, k, false, row, max); if (u.out) row.gone = true; else if (u.ko) { Object.assign(u, { ko: false, last: true, hearts: 1 }); row.risen = true; } row.last = u.last; };
  const end = (u, r, k, row, max, i, ok) => { if (!row.gone && u.hearts <= 0 && u.armor > 0) { u.armor--; u.hearts = Math.min(ARMOR, max); u.last = false; row.armor = true; } else if (!row.gone && u.hearts <= 0) { u.hearts = 0; if (u.last) { u.out = true; u.outAt = i; u.last = false; row.out = true; } else { u.ko = true; row.ko = true; } } else if (u.last && ok) { u.last = false; row.held = true; } revive(u, r, k, true, row, max); };
  const isGood = (pack, w) => pack.good.includes(w);
  const activeIdx = b => b.rec.map((r, i) => i).filter(i => !b.rec[i].skip);

  /* bonuses that wait for the next question: x1.5 damage, a hint, extra time. "Next" is by number, leaving out skipped questions */
  const BLOCKS = ['guard', 'stun', 'mirror'], LATER = ['combo', 'hint', 'time'];
  const carried = (b, i = b.i, k) => { let j = i - 1; while (j >= 0 && b.rec[j].skip) j--; return j < 0 || !b.rec[j].done ? [] : (b.rec[j].bonus || []).filter(x => LATER.includes(x.k) && (k === undefined || x.who === k)); };

  /* the damage bonus works on the next two questions that count */
  const boosted = (b, i, k) => { let n = 0; for (let j = i - 1; j >= 0 && n < POWER_FOR; j--) { if (b.rec[j].skip) continue; n++; if (b.rec[j].done && (b.rec[j].bonus || []).some(x => x.k === 'power' && x.who === k)) return true; } return false; };
  /* how one hero's right answer is multiplied; row notes why, for the screen */
  function blow(b, r, i, k, u, mine, star, row) {
    const t = traitOf(b, k); row.crit = mine.some(x => x.k === 'crit') || lucky(r, k, 0, t.crit + more(t, 'crit')); row.combo = carried(b, i, k).some(x => x.k === 'combo'); row.power = boosted(b, i, k); row.rage = t.k === 'rage' && row.wounded; row.chain = t.k === 'chain' ? Math.min(CHAIN_MAX, u.streak) : 0;
    return row.times = (row.crit ? 2 : 1) * (row.combo ? COMBO : 1) * (row.power ? POWER : 1) * t.atk * (row.rage ? t.x : 1) * (1 + (row.chain ? t.x * row.chain : 0)) * (star ? STAR.deal : 1);
  }
  const mend = (b, r, k, u, row, max) => { const t = traitOf(b, k); if (t.k === 'mend' && u.hearts < max && !u.last && lucky(r, k, 2, t.x)) { u.hearts++; row.mend = true; } };
  const scratches = (b, r, k) => { const t = traitOf(b, k); return lucky(r, k, 2, t.counter + more(t, 'claw')); };

  /* The boss against a blow that is on its way: d is what its dice said (defence). A critical hit always lands, and a stunned boss does nothing, which uses the stun up. */
  const DEF = { dodge: 0, counter: .5, shield: .5 };
  const meets = (d, u, row) => { if (!d || row.crit) return ''; const j = u.block.indexOf('stun'); if (j >= 0 && d !== 'shield') { u.block.splice(j, 1); row.stunned = true; return ''; } return d; };
  const halves = n => n === .5 ? 'nửa' : String(n).replace('.', ',');
  /* a counter takes half a heart from a hero who was right (Tino, 2026-12-30). It never knocks out, and a dodge or a bonus in hand stops it. back: what a mirror returns */
  const riposte = (b, r, k, u, row) => { if (dodges(b, r, k)) row.slip = true; else if (u.block.length) { row.ward = u.block.shift(); if (row.ward === 'mirror') return BACK; } else if (u.hearts > .5) { u.hearts -= .5; row.rip = .5; } return 0; };
  /* a bonus given away from the hand reaches its new owner at the start of question x.at; what is used at once stays with its question */
  const KEEP = [...BLOCKS, 'armor'], put = (u, x) => { if (x.k === 'armor') u.armor++; if (BLOCKS.includes(x.k)) u.block.push(x.k); };
  const gifts = (b, i, of) => b.rec.forEach(r => (r.bonus || []).forEach(x => { if (x.at === i && KEEP.includes(x.k) && of(x.who)) put(of(x.who), x); }));

  /* one boss: HP goes down with damage, up with healing, never above full */
  const foe = (part, count) => {
    const max = part * count; let raw = max;
    return {
      max, part, hurt: d => { raw -= d; }, heal: k => { const h = Math.round(part * HEAL * k), was = raw; raw = Math.min(max, raw + h); return raw - was; },
      end(left, rate, fin) { const weak = raw <= max * WEAK + E, win = !left && count > 0 && (rate >= PASS - E || rate >= FLOOR - E && weak); let hp = Math.max(0, raw, left * part / 2); if (!left && !win) hp = Math.max(hp, max * WEAK + 1); return { raw: Math.min(max, Math.round(raw)), hp: fin && win ? 0 : Math.min(max, Math.round(hp)), win }; }
    };
  };

  /* Each student has hearts of their own: 3, or 5 in a fight of ten questions or more, and a talent. The boss strikes every student who was wrong.
     A bonus belongs to the student who earned it and works for that student alone; only more time and a recharge help everybody; a team's hint comes up after the answers are locked. Nothing shields a student on a last chance except the revival armour.
     A student who is out deals no damage until revived, and the class falls short by that much. */
  const soloHearts = b => b.rec.length < 10 ? 3 : HEARTS;
  function solo(pack, b) {
    const act = activeIdx(b), n = b.present.length, F = foe(n * 10, act.length), good = isGood(pack, b.w), st = {}, max = soloHearts(b);
    b.present.forEach(id => { const m = max + traitOf(b, id).hearts; st[id] = { dmg: 0, right: 0, total: 0, evid: 0, hearts: m, max: m, ko: false, last: false, out: false, outAt: -1, block: [], armor: 0, streak: 0 }; });
    let hits = 0, tries = 0; const per = [];
    b.rec.forEach((r, i) => {
      gifts(b, i, id => st[id]); if (r.skip) { per[i] = null; return; }
      const k = r.star ? STAR.take : 1, out = { star: !!r.star, late: '', counter: 'none', lost: 0, healed: 0, back: 0, dmg: 0, right: 0, count: 0, who: {} };
      b.present.forEach(id => { out.who[id] = { lost: 0, dmg: 0 }; if (r.done || r.late || i === b.i) begin(st[id], r, id, out.who[id], st[id].max); out.who[id].wounded = st[id].hearts < st[id].max; });
      /* one move of the boss against these students */
      const strike = ids => {
        const edge = ids.filter(id => st[id].last), rest = ids.filter(id => !st[id].last), hurt = (id, h, all) => { const u = st[id], l = all ? u.hearts : bite(b, id, u, h, out.who[id]); u.hearts -= l; out.who[id].lost += l; out.lost += l; if (scratches(b, r, id)) { const d = 10 * SCRATCH; out.who[id].claw = d; u.dmg += d; out.back += d; F.hurt(d); } };
        edge.forEach(id => hurt(id, st[id].max, 1));
        if (r.move === 'heal') { if (rest.length) out.healed = F.heal(k); return edge.length ? 'hurt' : 'healed'; }
        rest.forEach(id => {
          const u = st[id], w = out.who[id]; if (dodges(b, r, id)) { w.dodged = true; return; }
          if (u.block.length) { w.by = u.block.shift(); if (w.by === 'mirror') { w.back = BACK; u.dmg += BACK; out.back += BACK; F.hurt(BACK); } return; } hurt(id, k);
        });
        return out.lost ? 'hurt' : 'blocked';
      };
      const here = b.present.filter(id => !out.who[id].gone);
      /* out of time: everybody is struck once. A student on a last chance, or just revived, waits for the marking */
      if (r.late) { const l = here.filter(id => !st[id].last && !out.who[id].safe); if (l.length) out.late = strike(l); l.forEach(id => out.who[id].late = true); }
      if (!r.done) { per[i] = r.late || i === b.i ? out : null; return; }
      const bonus = r.bonus || []; out.count = here.length; tries += n;
      here.forEach(id => {
        const u = st[id], w = out.who[id], mine = bonus.filter(x => x.who === id); u.total++;
        if (!r.wrong.includes(id)) { const times = blow(b, r, i, id, u, mine, r.star, w); w.def = meets((r.def || {})[id], u, w); w.dmg = Math.round((good ? 10 : 10 * OFF) * times * (DEF[w.def] ?? 1)); out.right++; hits++; u.right++; u.streak++; mend(b, r, id, u, w, u.max); } else u.streak = 0;
        if ((r.evid || []).includes(id)) u.evid += 5;
        mine.forEach(x => { if (x.k === 'heal') u.hearts = Math.min(u.max, u.hearts + 1); if (x.at === undefined) put(u, x); if (x.k === 'treasure') w.dmg += GIFT; }); if (w.def === 'counter') w.dmg += riposte(b, r, id, u, w); u.dmg += w.dmg; out.dmg += w.dmg;
      });
      F.hurt(out.dmg);
      const miss = here.filter(id => r.wrong.includes(id) && !out.who[id].late);
      if (miss.length) { out.aim = miss; out.counter = r.shield === 'ok' ? 'shielded' : r.shield === 'fail' ? strike(miss) : 'pending'; }
      if (out.counter !== 'pending') b.present.forEach(id => end(st[id], r, id, out.who[id], st[id].max, i, !r.wrong.includes(id)));
      per[i] = out;
    });
    const left = act.filter(i => !b.rec[i].done).length, pending = per.some(p => p && p.counter === 'pending'), rate = tries ? hits / tries : 0, e = F.end(left, rate, b.fin), out = b.present.filter(id => st[id].out), dead = n > 0 && out.length === n, win = e.win && !dead;
    const totals = b.present.map(id => ({ id, ...st[id], score: st[id].dmg + st[id].evid })).sort((x, y) => y.score - x.score), best = totals.length ? totals[0].score : 0;
    return { max: F.max, part: F.part, hp: e.hp, maxHearts: max, dead, out, up: b.present.filter(id => !st[id].out && !st[id].ko), rate, per, st, totals, mvp: best ? totals.filter(t => t.score === best).map(t => t.id) : [], win, left, pending, over: dead ? 'lose' : left || pending || !act.length ? null : win ? 'win' : 'lose' };
  }

  /* 'team': all teams against one boss. 'versus': one boss per team; a team that beat its boss comes before one that did not, then damage, then hearts. */
  function team(pack, b) {
    const act = activeIdx(b), n = b.teams.length, vs = b.mode === 'versus', one = vs ? null : foe(PART * n, act.length);
    const T = b.teams.map((_, k) => ({ dmg: 0, base: 0, healed: 0, hearts: TEAM_HEARTS + traitOf(b, k).hearts, max: TEAM_HEARTS + traitOf(b, k).hearts, armor: 0, streak: 0, ko: false, last: false, out: false, outAt: -1, missed: 0, block: [], right: 0, foe: one || foe(PART, act.length) })), per = [];
    b.rec.forEach((r, i) => {
      gifts(b, i, k => T[k]); if (r.skip) { per[i] = null; return; }
      const row = per[i] = T.map((t, k) => ({ dmg: 0, note: '', star: !!(r.star || [])[k], counter: 'none', by: '', late: '', lost: 0, healed: 0, back: 0 }));
      if (r.done || r.late || i === b.i) T.forEach((t, k) => { begin(t, r, k, row[k], t.max); row[k].wounded = t.hearts < t.max; if (row[k].gone) t.missed++; });
      const strike = (t, out, k) => {
        const scratch = () => { if (!scratches(b, r, k)) return; const d = TEAM_SCRATCH; out.claw = d; out.back += d; t.dmg += d; t.foe.hurt(d); out.note += `, phản đòn ${d}`; };
        if (t.last) { out.lost = t.hearts; t.hearts = 0; out.note = 'Hết cơ hội cuối'; return 'hurt'; }
        if (r.move !== 'heal' && dodges(b, r, k)) { out.dodged = true; out.note = 'Né được đòn của boss'; return 'blocked'; }
        if (t.block.length) { out.by = t.block.shift(); out.note = 'Đã chặn đòn của boss'; if (out.by === 'mirror') { out.back = BACK; t.dmg += BACK; t.foe.hurt(BACK); out.note = `Gương trả lại ${BACK} sát thương`; } return 'blocked'; } const m = out.star ? STAR.take : 1;
        if (r.move === 'heal') { out.healed = t.foe.heal(m); t.healed += out.healed; out.note = `Boss hồi ${out.healed} máu`; return 'healed'; }
        out.lost = bite(b, k, t, m, out); t.hearts -= out.lost; out.note = `Mất ${halves(out.lost)} tim`; scratch(); return 'hurt';
      };
      T.forEach((t, k) => { if (r.late && !row[k].gone && !row[k].safe) row[k].late = t.last ? 'wait' : strike(t, row[k], k); });
      if (!r.done) return;
      T.forEach((t, k) => {
        const out = row[k], res = r.res[k], mine = (r.bonus || []).filter(x => x.who === k);
        if (out.gone) { out.note = 'Đã thua cuộc'; revive(t, r, k, true, out, t.max); return; }
        const base = ['s', 't', 'f'].reduce((a, z) => a + (res[z] ? ROLES[z].dmg : 0), 0); t.right += res.s + res.t + res.f; t.base += base; const times = blow(b, r, i, k, t, mine, out.star, out); if (!base) out.times = 0, out.crit = out.combo = out.power = out.rage = false, out.chain = 0; t.streak = res.t ? t.streak + 1 : 0;
        out.def = base ? meets((r.def || [])[k], t, out) : ''; out.note = out.stunned ? 'Boss choáng, không kịp đỡ' : { dodge: 'Boss né', counter: 'Boss phản đòn', shield: 'Khiên của boss đỡ một nửa' }[out.def] || '';
        out.dmg = Math.round(base * (isGood(pack, b.w[k]) ? 1 : OFF) * times * (DEF[out.def] ?? 1));
        const gift = GIFT * mine.filter(x => x.k === 'treasure').length; if (gift) { out.dmg += gift; if (out.def === 'dodge') out.def = ''; out.note = 'Rương báu +' + gift; } t.dmg += out.dmg; t.foe.hurt(out.dmg);
        if (res.t) mend(b, r, k, t, out, t.max);
        mine.forEach(x => { if (x.k === 'heal') t.hearts = Math.min(t.max, t.hearts + 1); if (x.at === undefined) put(t, x); });
        if (out.def === 'counter') { const d = riposte(b, r, k, t, out); if (d) { out.dmg += d; t.dmg += d; t.foe.hurt(d); } out.note += out.slip ? ', đội né được' : out.ward ? ', đã chặn được' : out.rip ? ', mất nửa tim' : ''; }
        if (!res.t && (!r.late || t.last || out.safe)) out.counter = r.shield === 'fail' || t.block.length && !t.last ? strike(t, out, k) : 'pending';
        end(t, r, k, out, t.max, i, !!res.t); if (out.armor) out.note = 'Giáp hồi sinh cứu cả đội!';
      });
    });
    const left = act.filter(i => !b.rec[i].done).length, pending = per.some(p => p && p.some(x => x.counter === 'pending')), full = PART * act.length || 1;
    const out = T.map(({ foe: f, max: most, ...t }) => ({ ...t, most, score: t.dmg - (vs ? t.healed : 0), rate: t.base / full, ...(vs ? { max: f.max, part: f.part, ...f.end(left, t.base / full, b.fin) } : {}) }));
    const base = { per, T: out, left, pending, max: 0, hp: 0, part: 0 }, fell = out.every(t => t.out), over = !left && !pending && act.length > 0;
    if (vs) {
      const best = out.filter(t => !t.out).reduce((a, t) => !a || (t.win - a.win || t.score - a.score || t.hearts - a.hearts) > 0 ? t : a, null);
      return { ...base, win: out.some(t => t.win), best: out.map((t, k) => k).filter(k => best && !out[k].out && out[k].score > 0 && out[k].win === best.win && out[k].score === best.score && out[k].hearts === best.hearts), fell, over: over || fell ? 'done' : null };
    }
    /* questions a team missed while it was out do not count against the others */
    const share = PART * (act.length * n - T.reduce((a, t) => a + t.missed, 0)), rate = share ? T.reduce((a, t) => a + t.base, 0) / share : 0, e = one.end(left, rate, b.fin);
    return { ...base, max: one.max, part: one.part, hp: e.hp, win: e.win && !fell, rate, fell, over: fell ? 'lose' : over ? e.win ? 'win' : 'lose' : null };
  }

  /* ---------- law 2: the rules of the ReadingAdventure upgrade, for every fight started since (b.law === 2). Older team fights go on under team() above ----------
     One answer per team and question. b.kind: guardian, boss, region, final. b.cfg: the numbers copied from the curriculum when the fight began.
     r.mode[k]: ans (answered), none (chose not to answer: counts as wrong), free (excused: does not count). r.help: teams that used a tool. r.revive: [{ k, h, after, task }].
     A team without hearts keeps reading and answering, and its answers count; it deals no damage and is not struck until the teacher brings it back.
     HP is only the picture of the fight. Winning follows the share of right answers and the bonuses that really struck (verdict in learn.js). */
  const LEARN = root.LEARN || (typeof require !== 'undefined' ? require('./learn.js') : null);
  const ATTACK = ['crit', 'power', 'combo', 'treasure', 'mirror'], STEP = 5;
  const dodgeOf = (cfg, hp, max) => { const cap = Math.min(25, cfg.cap ?? 25) / 100, low = Math.max(0, Math.min(cap, (cfg.dodge ?? 10) / 100)); return low + (cap - low) * (1 - Math.max(0, Math.min(1, max ? hp / max : 1))); };
  /* what the boss does against a right answer: dodges, or strikes back half as often as it dodges. After a dodge it cannot dodge the same team's next right blow */
  const defence2 = (rnd, cfg, hp, max, again) => { if (cfg.dodge === 0) return ''; const p = dodgeOf(cfg, hp, max); return rnd < p ? again ? '' : 'dodge' : rnd < p * 1.5 ? 'counter' : ''; };
  function match(pack, b) {
    const act = activeIdx(b), n = b.teams.length, vs = b.mode === 'versus', guard = b.kind === 'guardian', one = vs ? null : foe(PART * n, act.length), all = { c: 0, n: 0, used: new Set() };
    const T = b.teams.map((_, k) => ({ dmg: 0, hearts: TEAM_HEARTS + traitOf(b, k).hearts, max: TEAM_HEARTS + traitOf(b, k).hearts, armor: 0, streak: 0, block: [], c: 0, n: 0, help: 0, broke: 0, up: 0, used: new Set(), dodged: false, foe: one || foe(PART, act.length) })), per = [];
    const lift = (t, r, k, after, row) => (r.revive || []).filter(x => x.k === k && !!x.after === after).forEach(x => { t.hearts = Math.max(1, Math.min(t.max, x.h)); t.up++; row.revived = true; });
    b.rec.forEach((r, i) => {
      gifts(b, i, k => T[k]); if (r.skip) { per[i] = null; return; } if (!r.done && i !== b.i) { r.revive && T.forEach((t, k) => lift(t, r, k, false, {})); return; }
      const row = per[i] = T.map((t, k) => ({ dmg: 0, note: '', star: !guard && !!(r.star || [])[k], counter: 'none', by: '', late: '', lost: 0, healed: 0, back: 0 }));
      T.forEach((t, k) => { lift(t, r, k, false, row[k]); row[k].down = t.hearts <= 0; row[k].wounded = t.hearts < t.max; });
      if (!r.done) return;
      T.forEach((t, k) => {
        const out = row[k], how = (r.mode || [])[k] || 'ans', ok = how === 'ans' && !!r.res[k].t, mine = guard ? [] : (r.bonus || []).map((x, j) => ({ ...x, id: i + ':' + j })).filter(x => x.who === k), use = id => { t.used.add(id); all.used.add(id); out.boost = true; };
        if (how === 'free') { out.note = 'Được miễn câu này'; out.free = true; lift(t, r, k, true, out); return; }
        t.n++; all.n++; if (ok) { t.c++; all.c++; } if ((r.help || []).includes(k)) t.help++; out.ok = ok; out.none = how === 'none';
        if (ok && !out.down) {
          const times = blow(b, r, i, k, t, mine, out.star, out); t.streak++; out.def = guard ? '' : meets((r.def || [])[k], t, out); if (out.def === 'dodge' && t.dodged) out.def = ''; t.dodged = out.def === 'dodge';
          out.dmg = Math.round(PART * (isGood(pack, b.w[k]) ? 1 : OFF) * times * (DEF[out.def] ?? 1)); out.note = out.stunned ? 'Boss choáng, không kịp đỡ' : { dodge: 'Boss né', counter: 'Boss phản đòn' }[out.def] || '';
          if (out.dmg && !guard) { mine.filter(x => x.k === 'crit').slice(0, 1).forEach(x => use(x.id)); let j = i - 1, seen = 0; while (j >= 0 && seen < POWER_FOR) { if (!b.rec[j].skip) { seen++; if (b.rec[j].done) (b.rec[j].bonus || []).forEach((x, z) => { if (x.who === k && (x.k === 'power' || x.k === 'combo' && seen === 1)) use(j + ':' + z); }); } j--; } }
          if (!guard) mend(b, r, k, t, out, t.max);
        } else { if (!ok) t.streak = 0; out.times = 0; if (out.down) out.note = ok ? 'Đúng, nhưng đội đang chờ hồi sinh' : 'Đang chờ hồi sinh'; }
        const gold = mine.filter(x => x.k === 'treasure'); if (gold.length) { out.dmg += GIFT * gold.length; if (out.def === 'dodge') out.def = ''; gold.forEach(x => use(x.id)); out.note = 'Rương báu +' + GIFT * gold.length; }
        t.dmg += out.dmg; t.foe.hurt(out.dmg);
        mine.forEach(x => { if (x.k === 'heal') t.hearts = Math.min(t.max, t.hearts + 1); if (x.at === undefined) put(t, x); }); (r.shieldFor || []).filter(x => x === k).forEach(() => { t.block.push('guard'); t.broke++; });
        const mirrored = () => { const m = b.rec.flatMap((q, j) => (q.bonus || []).map((x, z) => ({ ...x, id: j + ':' + z }))).find(x => x.k === 'mirror' && x.who === k && !t.used.has(x.id)); if (m) use(m.id); };
        if (out.def === 'counter') { const d = riposte(b, r, k, t, out); if (d) { out.dmg += d; t.dmg += d; t.foe.hurt(d); mirrored(); } out.note += out.slip ? ', đội né được' : out.ward ? ', đã chặn được' : out.rip ? ', mất nửa tim' : ''; }
        if (!ok && !out.down) {
          if (r.shield !== 'fail' && !t.block.length) out.counter = 'pending';
          else if (dodges(b, r, k)) { out.counter = 'blocked'; out.dodged = true; out.note = 'Né được đòn của boss'; }
          else if (t.block.length) { out.counter = 'blocked'; out.by = t.block.shift(); out.note = 'Đã chặn đòn của boss'; if (out.by === 'mirror') { out.back = BACK; t.dmg += BACK; t.foe.hurt(BACK); mirrored(); out.note = `Gương trả lại ${BACK} sát thương`; } }
          else { out.counter = 'hurt'; out.lost = bite(b, k, t, out.star ? STAR.take : 1, out); t.hearts -= out.lost; out.note = `Mất ${halves(out.lost)} tim`; if (scratches(b, r, k)) { out.claw = TEAM_SCRATCH; out.back += TEAM_SCRATCH; t.dmg += TEAM_SCRATCH; t.foe.hurt(TEAM_SCRATCH); out.note += `, phản đòn ${TEAM_SCRATCH}`; } if (t.hearts <= 0 && t.armor > 0) { t.armor--; t.hearts = Math.min(ARMOR, t.max); out.armor = true; out.note = 'Giáp hồi sinh cứu cả đội!'; } }
        }
        lift(t, r, k, true, out); if (t.hearts <= 0 && !out.down) out.ko = true;
      });
    });
    const left = act.filter(i => !b.rec[i].done).length, pending = per.some(p => p && p.some(x => x.counter === 'pending')), judge = (c, m, used) => guard ? { over: m > 0, win: LEARN.gatePass(c, m), B: 0, bonus: false, need: 0 } : LEARN.verdict(c, m, used.size * STEP);
    /* one boss: what its HP is, and what that means before and after the last question */
    const picture = (f, v) => { const z = f.end(left, 0, false), hp = Math.max(0, z.raw), end = !left && v.over, win = end && (v.win || !!b.pass); return { max: f.max, part: f.part, hp: b.fin && win ? 0 : hp, win, waiting: hp === 0 && left > 0, sealed: hp === 0 && end && !win, need: v.need }; };
    const out = T.map(({ foe: f, max: most, used, ...t }) => { const v = judge(t.c, t.n, used); return { ...t, most, right: t.c * 3, score: t.dmg, rate: t.n ? t.c / t.n : 0, down: t.hearts <= 0, out: false, B: v.B, byBonus: v.bonus, ...(vs ? picture(f, v) : {}) }; });
    const done = !left && !pending && act.length > 0, base = { law: 2, per, T: out, left, pending, c: all.c, n: all.n, fell: false, dead: false, alldown: n > 0 && out.every(t => t.down), max: 0, hp: 0, part: 0 };
    if (vs) { const best = out.reduce((a, t) => !a || (t.win - a.win || t.score - a.score || t.hearts - a.hearts) > 0 ? t : a, null); return { ...base, win: out.some(t => t.win), rate: all.n ? all.c / all.n : 0, best: out.map((_, k) => k).filter(k => best && best.score > 0 && out[k].win === best.win && out[k].score === best.score && out[k].hearts === best.hearts), over: done ? all.n ? 'done' : 'none' : null }; }
    const v = judge(all.c, all.n, all.used), z = picture(one, v); return { ...base, ...z, rate: all.n ? all.c / all.n : 0, B: v.B, byBonus: v.bonus, over: done ? !all.n ? 'none' : z.win ? 'win' : 'lose' : null };
  }
  /* how many bonuses a team may still win on this question. At a guardian as well (Tino, 2026-12-30); there they strike and protect, but passing still takes 70% right answers */
  const spinsLeft = (b, k) => b.law !== 2 ? Infinity : ((b.cfg || {}).spins ?? 1) - (b.rec[b.i].bonus || []).filter(x => (x.from ?? x.who) === k).length;
  /* the wheel under law 2: only what can still be used. A wrong answer cannot turn into a critical hit; after the last question only what works at once is left */
  const pool2 = (b, k, full, ok) => { const i = b.i, next = b.rec.some((r, j) => j > i && !r.skip && !r.done), now = [...(ok ? ['crit'] : []), 'treasure', ...(full ? [] : ['heal']), ...(ok ? [] : ['guard'])]; return next ? [...new Set([...now, 'guard', 'stun', ...(b.kind === 'guardian' ? [] : ['recharge']) /* no tools there to fill up */, 'mirror', 'armor', 'power', 'combo', 'hint', 'time'])] : now; };
  /* the role spells of a fight, drawn once when it begins: at most two, not on questions in a row, and not on the same team while another is there.
     can(spell, question, team): whether that question offers what the spell needs and the team has somebody to take over */
  function planSpells(count, teams, names, max, rnd, can) {
    const out = [], free = Array.from({ length: count }, (_, i) => i).filter(i => i > 0), used = [];
    for (let z = 0; z < max && count > 2; z++) { const slots = free.filter(i => out.every(x => Math.abs(x.i - i) > 1)), ks = teams.filter(k => !used.includes(k)); if (!slots.length || !ks.length) break; const i = slots[Math.floor(rnd() * slots.length)], k = ks[Math.floor(rnd() * ks.length)], l = names.filter(s => out.every(x => x.s !== s) && can(s, i, k)); if (!l.length) break; out.push({ i, k, s: l[Math.floor(rnd() * l.length)] }); used.push(k); }
    return out.sort((a, b) => a.i - b.i);
  }
  const derive = (pack, b) => b.mode === 'solo' ? solo(pack, b) : b.law === 2 ? match(pack, b) : team(pack, b);

  /* What may be drawn. There is no limit to how many bonuses a fight or an owner may have; only what would be wasted is left out: a second one of the same kind on the same question where it does not add up,
     a heart for someone who has them all (full), and bonuses for the next question when there is none to come. */
  function bonusPool(b, who, full) {
    const grp = b.mode !== 'solo', i = b.i || 0, next = b.rec.find((r, j) => j > i && !r.skip), here = b.rec[i].bonus || [];
    return ['crit', ...(full ? [] : ['heal']), 'guard', 'stun', 'recharge', 'mirror', 'treasure', 'armor', ...(next && !next.done ? ['power', ...LATER] : [])].filter(k => !['crit', 'power', ...LATER].includes(k) || !here.some(x => x.k === k && (k === 'time' && !grp || x.who === who)));
  }
  /* What an owner could give away before a question: unused bonuses that work for one hero or team. A damage bonus only while both of its questions are still to come. */
  function hand(b, d, k) {
    const grp = b.mode !== 'solo', u = grp ? d.T[k] : d.st[k]; if (!u || u.out) return []; let j = b.i - 1; while (j >= 0 && b.rec[j].skip) j--; const last = j >= 0 && b.rec[j].done ? (b.rec[j].bonus || []).filter(x => x.who === k).map(x => x.k) : [];
    return [...new Set([...u.block, ...(u.armor ? ['armor'] : []), ...last.filter(x => x === 'combo' || x === 'power' || x === 'hint' && grp), ...(grp && b.law !== 2 && specialsLeft(b, k) > 0 && b.rec.some(r => (r.bonus || []).some(x => x.k === 'recharge' && x.who === k)) ? ['recharge'] : [])])];
  }
  /* the newest one of that kind changes hands */
  function give(b, k, from, to) {
    let best = null, when = -1; b.rec.forEach((r, j) => (r.bonus || []).forEach(x => { const t = x.at ?? j; if (x.k === k && x.who === from && t >= when) { best = x; when = t; } })); if (!best) return false;
    best.from = from; best.who = to; if (KEEP.includes(k)) best.at = b.i; return true;
  }
  /* Law 2: the class has one weapon, and uses it a few times in a fight (b.arms); every recharge bonus gives one more */
  const armsFor = n => Math.max(1, Math.min(3, Math.ceil(n / 4))), armsLeft = b => (b.kind === 'guardian' ? 0 : b.arms ?? armsFor(b.rec.length)) + b.rec.flatMap(r => r.bonus || []).filter(x => x.k === 'recharge').length - b.rec.filter(r => (r.power || []).length).length;
  /* The weapon's power: once per fight for the class, or for each team (k); every recharge bonus gives one more. r.power lists who used it on a question. */
  const specialsLeft = (b, k = 0) => 1 + b.rec.flatMap(r => r.bonus || []).filter(x => x.k === 'recharge' && (b.mode === 'solo' || x.who === k)).length - b.rec.flatMap(r => r.power || []).filter(x => x === k).length;
  /* Hope star: once per fight for the class, or once per team. Free to move until the question it is on is answered. */
  const starAt = (b, k) => b.rec.findIndex(r => b.mode === 'solo' ? r.star : (r.star || [])[k]);
  /* The boss answers with a strike or by healing; healing makes no sense while it is still at full HP. */
  const nextMove = (canHeal, rnd) => canHeal && rnd < .4 ? 'heal' : 'atk';

  /* The boss defends itself against every blow by itself, more often the less HP it has: from 10% at full HP to 40% near the end. Half of that it dodges (no damage), half it counters (half the damage, and half a heart back).
     Winning still follows the share of right answers, so luck never costs the class the fight. */
  const defends = (hp, max) => GUARD.from + (GUARD.to - GUARD.from) * (1 - Math.max(0, Math.min(1, max ? hp / max : 1)));
  const defence = (rnd, hp, max) => { const c = defends(hp, max); return rnd < c / 2 ? 'dodge' : rnd < c ? 'counter' : ''; };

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
  const api = { match, dodgeOf, defence2, spinsLeft, pool2, planSpells, ATTACK, TRAITS, trait, traitOf, hand, give, defends, boosted, ROLES, soloHearts, HEARTS, TEAM_HEARTS, PART, STAR, isGood, derive, carried, bonusPool, specialsLeft, armsFor, armsLeft, starAt, nextMove, defence, review };
  /* experience for a boss that fell: its worth times the share of right answers. A boss beaten before gives half, or the difference when the student does better by more than that */
  api.gain = (worth, rate, best = 0) => { const e = Math.round(worth * Math.max(0, Math.min(1, rate))); return best ? Math.max(Math.round(e / 2), e - best) : e; };
  /* how a team of n divides what it earned: equal shares, the first one, the captain, takes `cap` of them */
  api.shares = (n, cap) => Array.from({ length: n }, (_, i) => (i || n < 2 ? 1 : cap) / (n < 2 ? 1 : n - 1 + cap));
  if (typeof module !== 'undefined') module.exports = api; root.RULES = api;
})(typeof window === 'undefined' ? globalThis : window);
