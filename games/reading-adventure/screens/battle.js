/* Boss battle. Each question goes
     boss  the arena, the boss in the middle; hope star
     ask   the reading comes up over the arena, large, with the question under it; answers are entered, a weapon's power can be used
           teams go through r.step: alone (everybody by themselves, nothing can be entered), talk (the team agrees, answers are entered),
           lock (answers stand; only now one student of each team is named to explain, r.call)
     late  time is up and the teacher lets the boss strike; the reading goes away until it is called back
     mark  answer shown and lit in the text, wrong ones tapped, bonus for a good explanation
     hit   the reading is gone: damage and bonuses, then the boss strikes back by itself at whoever was wrong
   b.mode: solo, team (one boss for all teams), versus (one boss per team). */
const halfs = n => (n >= 1 || !n ? n | 0 : '') + (n % 1 ? '½' : ''); /* 1.5 as 1½ */
/* lost: hearts that have just gone, shown breaking off */
const hearts = (n, m, lost = 0, at = 0) => `<span class="hearts" style="--i:${at}">${Array.from({ length: m }, (_, i) => { const now = Math.max(0, Math.min(1, n - i)), had = Math.max(0, Math.min(1, n + lost - i)); return had > now ? `<span class="brk">${A.heart(now)}${A.heart(had)}</span>` : A.heart(now); }).join('')}</span>`;
const cur = () => { const b = S.battle, p = S.pack || stockOf(b.boss, b.lv || 0) /* fights from before the readings differed by difficulty have no lv */; return { b, p, q: p.questions[b.i], r: b.rec[b.i], d: R.derive(p, b), grp: b.mode !== 'solo', vs: b.mode === 'versus' }; };
/* the bar carries one mark per question */
const hpbar = (h, was, id, small) => { const now = h.hp / h.max || 0, from = was === undefined ? now : was / h.max; return `<div class="hp ${small ? 'sm' : ''}"><div class="tr"><u style="--a:${from};--b:${now}"></u><i style="--a:${from};--b:${now}"></i><s style="--part:${h.part / h.max * 100 || 100}%"></s></div>${small ? '' : S.battle.kind === 'guardian' ? guardPic(id, 'thumb') : A.thumb(id)}<b>${h.hp} / ${h.max}</b></div>`; };
const dots = (b, p) => `<div class="dots">${p.questions.map((q, i) => btn('jump:' + i, i + 1, `${i === b.i ? 'on ' : ''}${b.rec[i].skip ? 'sk ' : ''}${b.rec[i].done ? 'd' : ''}`)).join('')}</div>`;
const qname = q => /^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm';
const starOn = (b, k) => { const r = b.rec[b.i]; return !!(b.mode === 'solo' ? r.star : (r.star || [])[k]); }, starGone = (b, k) => { const i = R.starAt(b, k); return i >= 0 && i !== b.i && b.rec[i].done; };

/* one boss with what happens to it; f: the final blow, its own strike or its healing. Blows of the heroes are added by the show below */
function foeView(b, p, h, f, size, w) {
  const state = h.hp === 0 ? (f.hit ? 'defeat' : 'dead') : f.hit ? 'hit' : f.atk ? 'attack' : 'idle', struck = play && (play.hits || []).some(Boolean); /* with heroes to strike, the blow flies to them instead (.bolt) */
  return `<div class="arena" style="--size:${size}px"><div class="bossbox">${A.boss(guardFoe(b) || b.boss, size, state, { rage: h.hp > 0 && h.hp <= h.max * .35 })}</div>
    ${f.hit ? `<div class="slash">${toolPic(b.boss)}</div>` : ''}${f.hit ? A.vfx('critical') + (h.hp === 0 ? A.vfx('curse', 'end') : '') : f.atk && !struck ? A.vfx(A.blowOf(guardFoe(b) || b.boss), 'atk') : ''}${f.back ? dmgTag({ dmg: f.back }, 'Phản đòn') : ''}
    ${f.hit ? dmgTag({ dmg: f.dmg, crit: 1 }, 'Đòn kết liễu') : f.heal ? `<div class="heal"><span>+${f.heal}</span></div>` : ''}${f.atk && !f.shield && !struck ? '<div class="claws"></div>' : ''}</div>`;
}
const dmgTag = (y, note) => `<div class="dmg ${y.crit || y.star ? 'crit' : ''}">${A.img('u-splat')}<span>${note ? `<small>${note}</small>` : ''}${y.dmg}</span></div>`;

/* ---------- the show: right answers strike one after another, each hero with its own move, then the boss strikes back one by one ----------
   `play` is what the screen just drawn has to act out. Anything that redraws the screen ends it at once with the final picture, so nothing depends on it. */
/* a plain blow starts TURN after the one before it; a special one (a bonus, a buff, a critical hit, a dodge, a counterattack) has the arena to itself for BIG seconds, close up */
const TURN = .8, GAP = .9, BIG = 2.2, quick = () => !!S.quick; /* S.quick: quick teaching, the same show with less waiting */
let play = null, showing = false, showT = [];
const at = (s, fn) => showT.push(setTimeout(() => S.view === 'battle' && fn(), s * 1000)), stopShow = () => { showT.forEach(clearTimeout); showT = []; showing = false; };
const pupOf = i => $(`.fighter[data-f="${i}"] .pup`), foeEl = k => $(S.battle.mode === 'versus' ? `.lane[data-l="${k}"] .arena` : '.duel>.cam>.arena');
/* The close-up: the arena and the painting behind it are enlarged around one figure, the painting less, so that it seems further away. No figure: back to the whole arena */
function closeUp(el, z = 1.55, mid = .62) {
  const c = $('.duel>.cam'), g = $('.ground'); if (!c) return; if (!el || quick() || matchMedia('(prefers-reduced-motion: reduce)').matches) { c.style.transform = ''; if (g) g.style.transform = ''; return; }
  let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let e = el; e && e !== c; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
  const w = c.offsetWidth, h = c.offsetHeight, to = z => `translate(${Math.max(w - w * z, Math.min(0, w / 2 - x * z))}px,${Math.max(h - h * z, Math.min(0, h * mid - y * z))}px) scale(${z})`; c.style.transform = to(z); if (g) g.style.transform = to(1 + (z - 1) * .55);
}
const nearHero = k => { const q = pupOf(k); closeUp(q && q.closest('.fighter')); }, nearFoe = k => { const f = foeEl(k); closeUp(f && f.querySelector('.bossbox'), 1.35, .66); };
/* the way from a hero to the boss, in squares of the hero's canvas; heroes on the right are mirrored */
function wayTo(pup, foe) { const a = pup.getBoundingClientRect(), b = foe.querySelector('.bossbox .pup').getBoundingClientRect(), right = !!pup.closest('.squad.r'), x = right ? b.right - b.width * .22 : b.left + b.width * .22; return { x: Math.abs(x - a.left - a.width / 2) / a.width, y: (b.bottom - b.height * .06 - a.bottom) / a.height }; }
/* which side of the boss a hero stands on: -1 left, 1 right */
const mid4 = e => { const a = e.getBoundingClientRect(); return [a.left + a.width / 2, a.top + a.height * .55, a.width / e.offsetWidth || 1]; };
const sideOf = (pup, foe) => pup && foe && mid4(pup)[0] > mid4(foe.querySelector('.bossbox .pup'))[0] ? 1 : -1;
/* the side most of these heroes stand on */
const most = l => l.reduce((n, k) => n + sideOf(pupOf(k), foeEl(k)), 0) > 0 ? 1 : -1;
/* the boss's blow starts at the boss and points at the hero it is meant for */
function aimBolt(k) {
  const q = pupOf(k), foe = foeEl(k), f = q && q.closest('.fighter'); if (!f || !foe) return; const [x, y, z] = mid4(q), [bx, by] = mid4(foe.querySelector('.bossbox .pup')), dx = (bx - x) / z, dy = (by - y) / z, turn = Math.max(-32, Math.min(32, Math.atan2(-dy, Math.abs(dx)) * 180 / Math.PI));
  for (const [n, v] of [['dx', dx + 'px'], ['dy', dy + 'px'], ['flip', dx > 0 ? -1 : 1], ['turn', turn + 'deg']]) f.style.setProperty('--' + n, v);
}
const setHp = (el, from, to, max) => { if (!el) return; el.querySelectorAll('.tr i,.tr u').forEach(e => { e.style.setProperty('--a', from / max); e.style.setProperty('--b', to / max); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; e.style.animationDelay = e.tagName === 'I' ? '0s' : '.5s'; }); const t = el.querySelector('b:last-child'); if (t) t.textContent = `${to} / ${max}`; };
/* one hero's attack reaching the boss: it lands half a second after it is put on the page */
const blowHtml = (y, sp, right, dist, small) => { const k = W.skills[sp]; return `<div class="blow ${right ? 'fromr' : ''} ${small ? 'small' : ''}" style="--fx:${dist}px;--glow:${k.glow}">${A.skill(sp, k.fx, 'sk ' + (k.fly ? 'fly' : ''))}${small ? '' : `${y.def !== 'dodge' && big(y) ? A.vfx('critical', 'extra') : ''}${y.def === 'shield' ? A.vfx('shield', 'block') : ''}${told(y) || !y.dmg ? '' : dmgTag({ dmg: y.dmg, crit: big(y) }, why(y)[0] || '')}`}</div>`; };
function cast(i, k, y, { small, last, fall, mute } = {}) {
  const pup = pupOf(i), foe = foeEl(k); if (!pup || !foe) return; const f = pup.closest('.fighter'), sp = +f.dataset.sp, right = !!pup.closest('.squad.r'), to = wayTo(pup, foe), way = Math.abs(to.x) * pup.offsetWidth;
  f.classList.add('acting'); ANIM.play(pup, 'cast', to); at(1.9, () => f.classList.remove('acting'));
  at(ANIM.CAST - IMPACT, () => {
    foe.insertAdjacentHTML('beforeend', blowHtml(y, sp, right, (right ? 1 : -1) * way * .8, small)); const el = foe.lastElementChild; at(1.85, () => el.remove());
    const boss = foe.querySelector('.bossbox .pup'); if (!small || last) { if (boss._m) boss._m.crit = big(y); ANIM.play(boss, y.def === 'dodge' ? 'dodge' : fall ? 'defeat' : 'hit', { dir: right ? 1 : -1 }); }
    if (!mute) cue(W.skills[sp].fx, IMPACT); if (!small) { if (y.def === 'dodge' || big(y)) cue(y.def === 'dodge' ? 'dodge' : 'crit', IMPACT); if (y.def === 'shield') cue('shield', IMPACT); if (fall) { cue('fall', FALL); downLine() || voice(foeId(), 'cry', 1.2, .72); } }
  });
}
/* why a blow is stronger than usual, the main reason first */
const why = y => [y.crit && 'Chí mạng', y.star && 'Ngôi sao', y.power && 'Tăng sát thương', y.rage && 'Càng đau càng hăng', y.combo && 'Liên hoàn', y.chain && 'Chuỗi thắng'].filter(Boolean), big = y => !!(y.crit || y.star || y.times >= 2), times = n => 'x' + String(Math.round(n * 10) / 10).replace('.', ',');
/* a team's blow that gets a highlight needs no number over the boss as well */
const told = y => S.battle.mode !== 'solo' && !!(y.def || y.times >= 1.4);
/* the highlight: who did it and what, across the arena. kind sets the colour; art: a picture beside it */
function flare(kind, who, what, extra = '', art = '') {
  const d = $('.duel'); if (!d) return; document.querySelectorAll('.flare,.call').forEach(x => x.remove()); d.insertAdjacentHTML('beforeend', `<div class="flare f-${kind}">${art}<div><b>${who}</b><h2>${what}</h2></div>${extra ? `<em>${extra}</em>` : ''}</div>`);
  if (kind === 'crit') { d.classList.remove('quake'); void d.offsetWidth; d.classList.add('quake'); } const e = $('.flare'); at(1.7, () => e.remove());
}
const fewNames = ids => { const a = ids.map(id => esc(brief((st(id) || { name: '?' }).name))); return a.length > 4 ? `${a.slice(0, 3).join(', ')} và ${a.length - 3} em` : a.join(', '); };
const perk = (i, t, cls = '') => { const q = pupOf(i), f = q && q.closest('.fighter'); if (!f) return; f.classList.add('shine'); f.insertAdjacentHTML('beforeend', `<b class="perk ${cls}">${t}</b>`); const e = f.lastElementChild; at(2.4, () => { e.remove(); f.classList.remove('shine'); }); };
/* a team was right, but the boss strikes back in the same moment */
function riposteShow(k, name, y) { flare('counter', name, 'Boss phản đòn!', y.rip ? `−½${A.heart(true)}` : y.slip ? 'Né được' : y.ward ? 'Chặn được' : '', y.ward ? A.pic('bonus/' + y.ward) : ''); foeBlow(); const q = pupOf(k), f = foeEl(k); if (q) ANIM.play(q, y.rip ? 'hurt' : 'dodge'); if (f) ANIM.play(f.querySelector('.bossbox .pup'), 'attack', { dir: sideOf(q, f) }); }
function runShow(p) {
  const { b, d } = cur();
  if (p.seq) {
    /* a bonus is shown with the blow of the team that has it; one whose team does not strike comes first */
    const gifts = k => [...document.querySelectorAll(`.fighter[data-f="${k}"] .fboon`)], loose = p.seq[0].movers ? p.boons : p.boons - p.seq.reduce((a, x) => a + gifts(x.k).length, 0), special = x => !x.movers && !!(x.y.def || x.y.times >= 1.4 || gifts(x.k).length), many = p.seq.filter(special).length > 2, slot = x => (many ? BIG - .4 : BIG) + (x.y.def === 'counter' ? .5 : 0);
    const says = linesIn(p.seq, b, d); showing = true; let t = loose ? quick() ? .6 : 1.1 : .15, stop = 0;
    p.seq.forEach(x => {
      const n = x.movers ? x.movers.length : 1, step = Math.min(.24, 2.2 / n), late = (n - 1) * step, big1 = special(x), land = t + late + ANIM.CAST;
      if (!x.movers) gifts(x.k).forEach((e, j) => e.style.setProperty('--bd', t + j * .3 + 's')); if (big1) { at(t, () => nearHero(x.k)); at(land - .15, () => nearFoe(x.k)); if (x.y.def === 'counter') at(land + .45, () => nearHero(x.k)); at(t + slot(x) - .3, () => closeUp()); }
      at(t, () => {
        document.querySelectorAll('.lane').forEach(e => e.classList.toggle('dim', big1 && +e.dataset.l !== x.k));
        if (x.movers) { x.movers.forEach((i, j) => at(j * step, () => cast(i, 0, j === n - 1 ? x.y : {}, { small: j < n - 1, mute: n > 10 && j % 3 > 0 && j < n - 1, last: j === 0, fall: x.fall && j === n - 1 }))); }
        else { cast(x.k, x.k, x.y, { fall: x.fall }); }
      });
      /* what it says while it strikes back starts early enough to end with the blow; which blows it speaks at: linesIn */
      const sayBack = s => x === says.blow && at(Math.max(0, s + IMPACT - strikeAt(foeId())), () => speak(foeId(), 'blow')); if (!x.movers) sayBack(land + (quick() ? .1 : .4)); if (x === says.hurt) at(land + .05, () => speak(foeId(), 'hurt'));
      at(land, () => { setHp($(b.mode === 'versus' ? `.lane[data-l="${x.k}"] .hp` : '.duel>.bar .hp'), x.from, x.to, x.max); const c = $(`.tc[data-t="${x.k}"]`); if (c && !x.movers) { c.classList.remove('soon'); const e = c.querySelector('h3 em'); e.textContent = e.dataset.n; } });
      /* the special blows are called out as they land */
      if (x.movers) {
        const lift = x.movers.map(i => ({ i, id: b.present[i], y: d.per[b.i].who[b.present[i]] })).filter(z => z.y.times > 1 && (!x.y.star || z.y.times > 2)), crits = lift.filter(z => z.y.crit), rest = lift.filter(z => !z.y.crit);
        lift.forEach(z => at(land - .5, () => perk(z.i, times(z.y.times), z.y.crit ? 'c' : '')));
        if (crits.length) at(land + .1, () => { flare('crit', fewNames(crits.map(z => z.id)), 'Chí mạng!', times(2)); cue('crit'); }); else if (rest.length) at(land + .1, () => flare('power', fewNames(rest.map(z => z.id)), why(rest[0].y).filter(w => w !== 'Ngôi sao')[0] + '!', times(Math.max(...rest.map(z => z.y.times)))));
        if (lift.length) t += quick() ? 0 : .7;
        /* whose blow the boss avoided, and whom it struck back */
        const met = k => x.movers.filter(i => d.per[b.i].who[b.present[i]].def === k), dg = met('dodge'), ct = met('counter'), w = i => d.per[b.i].who[b.present[i]], pause = quick() ? .7 : 1.5, from = land + .2 + (lift.length ? pause : 0);
        dg.forEach(i => at(from, () => perk(i, 'Boss né', 'n'))); ct.forEach(i => at(from + (dg.length ? pause : 0), () => { perk(i, w(i).slip ? 'Né!' : w(i).ward ? 'Chặn!' : w(i).rip ? '−½ tim' : 'Trụ vững', 'n'); const q = pupOf(i); if (q) ANIM.play(q, w(i).rip ? 'hurt' : 'dodge'); }));
        if (dg.length) { at(from, () => { flare('dodge', fewNames(dg.map(i => b.present[i])), 'Boss né đòn!'); ANIM.play(foeEl(0).querySelector('.bossbox .pup'), 'dodge', { dir: most(dg) }); cue('dodge'); }); t += pause; }
        if (ct.length) { sayBack(from + (dg.length ? pause : 0)); at(from + (dg.length ? pause : 0), () => { flare('counter', fewNames(ct.map(i => b.present[i])), 'Boss phản đòn!'); ANIM.play(foeEl(0).querySelector('.bossbox .pup'), 'attack', { dir: most(ct) }); foeBlow(); }); t += pause; }
      } else {
        const y = x.y, name = b.teams[x.k].name;
        at(land, () => y.def === 'dodge' ? flare('dodge', name, 'Boss né đòn!') : y.def === 'shield' ? flare('shield', name, 'Khiên boss đỡ một nửa', '+' + y.dmg) : y.def === 'counter' ? at(quick() ? .1 : .4, () => riposteShow(x.k, name, y)) : y.times >= 1.4 && (flare(big(y) ? 'crit' : 'power', name, why(y).slice(0, 2).join(', ') + '!', `${times(y.times)}<small>+${y.dmg}</small>`), perk(x.k, times(y.times), big(y) ? 'c' : '')));
      }
      t += late + (quick() ? .5 : big1 ? slot(x) : TURN); stop = Math.max(stop, land + (x.y.def === 'counter' ? 1.3 : .8));
    });
    return at(Math.max(t + .1, stop), endShow);
  }
  if (p.final) document.querySelectorAll('.fighter').forEach((e, i) => { const q = e.querySelector('.pup'), k = +e.dataset.f; if (q && !['out', 'down'].includes(q.dataset.state) && (b.mode !== 'versus' || p.final.includes(k))) at(i * .05, () => ANIM.play(q, 'cast', wayTo(q, foeEl(k)))); });
  const fell = [], dodged = [], saved = []; let last = 0; const struck = (p.hits || []).map((x, k) => x ? k : -1).filter(k => k >= 0); struck.forEach(aimBolt);
  struck.filter((k, j) => p.all ? !j : S.battle.mode === 'versus' || !j).forEach(k => { const f = foeEl(k); if (f) ANIM.aim(f.querySelector('.bossbox .pup'), p.all ? most(struck) : sideOf(pupOf(k), f)); });
  (p.hits || []).forEach((x, k) => {
    if (!x) return; const s = x.i * (quick() ? .5 : GAP), spot = !p.all && (x.dodged || x.armor || x.claw || x.by); if (spot) { at(s + .3, () => nearHero(k)); at(s + GAP * 2.2 - .2, () => closeUp()); } last = Math.max(last, s); if (x.fall) fell.push(p.all ? { s: st(b.present[k]), h: heroIn(b, b.present[k], st(b.present[k])), out: x.fall === 'out', name: brief(st(b.present[k]).name) } : { s: captain(b.teams[k]) || S.cls.st[0], h: capHero(b, k), out: x.fall === 'out', name: b.teams[k].name, cls: 'flag t' + k }); const boss = foeEl(k) && foeEl(k).querySelector('.bossbox .pup'); if (x.dodged) dodged.push(k); if (x.armor) saved.push(k);
    if (x.dodged) at(s + .55, () => { const q = pupOf(k); if (q) ANIM.play(q, 'dodge'); perk(k, 'Né!', 'n'); cue('dodge', .2); if (!p.all) flare('hdodge', b.teams[k].name, 'Né được đòn của boss!'); });
    if (x.claw) at(s + 1, () => { perk(k, `Phản đòn ${x.claw}`, 'c'); if (!p.all) flare('power', b.teams[k].name, 'Phản đòn!', '+' + x.claw); });
    if (x.soft) at(s + .9, () => perk(k, 'Da dày!', 'n'));
    if (x.armor) at(s + 1.2, () => { const q = pupOf(k); if (q) ANIM.play(q, 'rise'); SFX.heal(); if (!p.all) flare('armor', b.teams[k].name, 'Giáp hồi sinh!', '', A.pic('bonus/armor')); });
    if (boss && !p.all) at(s + .33, () => ANIM.play(boss, 'attack', { dir: sideOf(pupOf(k), foeEl(k)) }));
    if (x.lost) at(s + .85, () => { const q = pupOf(k); if (!q) return; ANIM.play(q, x.fall ? 'ko' : 'hurt'); if (x.fall) { q.closest('.fighter').insertAdjacentHTML('beforeend', `<b class="koed">${x.fall === 'out' ? 'Thua cuộc!' : 'Hạ gục!'}</b>`); cue('earth'); } });
  });
  if (p.all && saved.length) at(last + 1.3, () => flare('armor', fewNames(saved.map(k => b.present[k])), 'Giáp hồi sinh!', '', A.pic('bonus/armor'))); else if (p.all && dodged.length) at(last + .9, () => flare('hdodge', fewNames(dodged.map(k => b.present[k])), 'Né được đòn của boss!'));
  if (fell.length && !quick()) at(last + (p.all && saved.length ? 3.2 : 2.1), () => takedown(fell));
}
/* the blows are over: a counterattack that a bonus had already stopped is shown now, the others follow from strikeBack */
function endShow() { stopShow(); struck = performance.now() - 1700; const { b, d, grp } = cur(), x = d.per[b.i]; if (b.phase === 'hit' && !d.pending && (grp ? x.some(y => y.counter === 'blocked') : x.counter === 'blocked')) { fx = bossTurn(d, 'counter'); noise(fx, true); } draw(); }

/* the answer the teacher enters: one for the class, or one per team. Capitals, spaces and end punctuation do not count; q.also lists other accepted answers */
const plain = s => String(s || '').normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/[\s.,;:!?]+$/, '').replace(/\s+/g, ' ').trim(), isRight = (q, a) => !!plain(a) && [q.a, ...(q.also || [])].some(x => plain(x) === plain(a));
const answered = r => [].concat(r.ans).some(plain); let turn = 0;
const ansBox = (k, v, label, hint = 'Nhập đáp án') => `<input class="ansin" data-ans="${k}" value="${esc(v)}" placeholder="${esc(hint)}" aria-label="${label}" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false">`;
/* the kind of a question decides how it is asked, answered and what the weapon's power does (KINDS in readings.js) */
const kindOf = (p, q) => RD.kindOf(p, q), KD = (p, q) => RD.KINDS[kindOf(p, q)], holds = (a, k) => String(a || '').split(',').includes(k), rightKeys = q => String(q.a).split(',');
const secsOf = RD.scope, paras = (p, q) => secsOf(p, q).flatMap(k => p.passage[k]), secName = k => /^\d/.test(k) ? `Bài ${k[0]}, đoạn ${k.slice(1)}` : 'Đoạn ' + k;
/* headings and sentence endings are used once each */
const usedHeads = (b, p) => { const now = p.questions[b.i]; return KD(p, now).once ? b.rec.map((r, i) => r.done && i !== b.i && p.questions[i].g === now.g ? p.questions[i].a : null) : []; };
const powered = (b, r) => b.phase === 'ask' && r.power.length > 0 && lens;
const optList = (b, p, q, r, show) => Object.entries(RD.options(p, q)).map(([k, t]) => {
  const pw = powered(b, r) ? KD(p, q).power : '', cut = new Set([...(!show && hinted(b) ? cutOut(b, p, q) : []), ...(pw === 'cut' ? q.cut && q.cut.length ? q.cut : cutOut(b, p, q) : [])]), on = rightKeys(q).includes(k); if (pw === 'each' && q.each && q.each[k]) t = q.each[k];
  const by = b.law === 2 && !show ? [] : [].concat(r.ans).map((a, i) => holds(a, k) ? i : -1).filter(i => i >= 0), who = b.mode === 'solo' ? '' : by.map(i => `<i class="flag t${i}" title="${b.teams[i].name}">${i + 1}</i>`).join('');
  return `<button class="o ${show && on ? 'ok' : show && by.length ? 'miss' : show || usedHeads(b, p).includes(k) || cut.has(k) ? 'no' : ''} ${!on && usedHeads(b, p).includes(k) ? 'used' : ''} ${!show && by.length && b.mode === 'solo' ? 'on' : ''}" data-a="head:${k}" ${show ? 'disabled' : ''}>${t === k ? '' : `<b>${k}</b>`}<span>${esc(t)}</span>${who}</button>`;
}).join('');
/* the student of a team who explains: whoever was named least often in this fight, by chance among equals */
const nameOne = (b, k, not) => { const ids = Object.values(b.teams[k].ids).flat().filter(st), n = id => b.rec.filter((r, i) => i !== b.i && (r.call || [])[k] === id).length, pool = ids.filter(id => id !== not), low = Math.min(...pool.map(n)), l = pool.filter(id => n(id) === low); return l[Math.random() * l.length | 0] || ids[0] || null; };
const named = (b, r) => { r.call = r.call || b.teams.map((_, k) => cur().d.T[k].out ? null : nameOne(b, k)); }, stepOf = r => r.step || 'talk';
const caller = (r, k) => { const s = r.call && st(r.call[k]); return s ? esc(brief(s.name)) : ''; };
const lockAns = (b, r, d) => `<div class="answers locked">${b.teams.map((t, k) => d.T[k].out ? `<div class="lost"><b>${t.name} đã thua</b></div>` : btn('recall:' + k, `<span class="flag t${k}">${k + 1}</span><b>${b.law === 2 ? { none: 'Không trả lời', free: 'Miễn' }[r.mode[k]] || 'Đã chốt' : esc(r.ans[k]) || '…'}</b><em>${caller(r, k)}</em>`, '', `title="Đổi người giải thích" aria-label="${t.name}: ${caller(r, k)} giải thích, bấm để đổi người"`)).join('')}</div>`;
/* quick teaching: every team's answer on one panel, one press each */
const quickAns = ({ b, p, q, r, d }) => { const K = KD(p, q), ks = Object.keys(RD.options(p, q)), used = usedHeads(b, p), say = k => ({ TRUE: 'T', FALSE: 'F', YES: 'Y', NO: 'N', 'NOT GIVEN': 'NG' }[k] || k);
  return `<div class="side"><h3>Đáp án các đội</h3><div class="qgrid">${b.teams.map((t, k) => d.T[k].out ? `<div class="out"><b><span class="flag t${k}">${k + 1}</span>${t.name} đã thua</b>${btn('revive:' + k, 'Hồi sinh', 'gold')}</div>` : `<div><b><span class="flag t${k}">${k + 1}</span>${t.name}${powBtn(b, p, r, k, true)}</b>${K.gap ? ansBox(k, r.ans[k], 'Đáp án của ' + t.name) : `<div class="qk">${ks.map(x => btn(`put:${k}:${x}`, say(x), holds(r.ans[k], x) ? 'on' : '', used.includes(x) ? 'disabled' : '')).join('')}</div>`}</div>`).join('')}</div></div>`; };
const teamAns = (b, p, r, d) => `<div class="answers">${b.teams.map((t, k) => d.T[k].out ? `<div class="lost"><b>${t.name} đã thua</b>${btn('revive:' + k, 'Hồi sinh', 'gold')}</div>` : `<div>${!KD(p, p.questions[b.i]).gap ? btn('turn:' + k, `<span class="flag t${k}">${k + 1}</span>${t.name}<b>${esc(r.ans[k]) || '…'}</b>`, k === turn ? 'on' : '') : `<label><span class="flag t${k}">${k + 1}</span>${b.teams.length > 3 ? '' : `<span class="an">${t.name}</span>`}${ansBox(k, r.ans[k], 'Đáp án của ' + t.name, b.teams.length > 3 ? t.name : undefined)}</label>`}${powBtn(b, p, r, k, true)}</div>`).join('')}</div>`;

function actions(c, f) {
  const { b, p, r, d, grp } = c; if (b.law === 2) return acts2(c, f);
  if (f.seq) return btn('rush', 'Lướt nhanh');
  if (b.phase === 'boss') return (grp ? '' : starBtn(b) + (d.out.length ? btn('revive', `Hồi sinh<small>${d.out.length} em thua cuộc</small>`, 'gold star') : '')) + (inHands().length ? btn('give', 'Tặng bonus', 'gold') : '') + btn('open', 'Mở câu hỏi', 'go');
  if (b.phase === 'ask' && grp && stepOf(r) === 'alone') return btn('shut', 'Cất phiếu') + btn('talk', 'Hội ý', 'go');
  if (b.phase === 'ask' && grp && stepOf(r) === 'lock') return btn('fixans', 'Sửa đáp án') + btn('reveal', 'Mở đáp án', 'go');
  if (b.phase === 'ask') return btn('shut', 'Cất phiếu') + (grp ? '' : powBtn(b, p, r)) + (r.power.length ? btn('lens', lens ? 'Hiện cả bài' : 'Bật lại chiêu') : '') + (r.late ? '' : btn('late', 'Hết giờ, boss ra đòn', 'gold ifzero')) + (grp && !quick() ? btn('lock', 'Chốt đáp án', 'go') : btn('reveal', grp ? 'Chốt, mở đáp án' : 'Mở đáp án', 'go'));
  if (b.phase === 'late') return btn('open', 'Trở lại câu hỏi', 'go');
  if (b.phase === 'mark') return btn('back', 'Che đáp án') + (grp ? '' : btn('pickm:evid', 'Dẫn chứng đúng, +5 điểm', pick === 'evid' ? 'gold' : '')) + btn('pickm:bonus', 'Giải thích hay, tặng bonus', pick === 'bonus' ? 'gold' : '') + btn('strike', 'Tung đòn', 'go');
  const row = d.per[b.i], pend = row && (grp ? row.some(x => x.counter === 'pending') : row.counter === 'pending'), fix = btn('fix', 'Sửa kết quả');
  if (pend) return fix; /* the boss is about to strike back, see after.battle */
  const blow = !d.left && !d.pending && !b.fin && (b.mode === 'versus' ? d.T.some(t => t.win && t.hp > 0) : d.win && d.hp > 0);
  return fix + (!grp && d.out.length ? btn('revive', `Hồi sinh<small>${d.out.length} em thua cuộc</small>`, 'gold star') : '') + (blow ? btn('final', 'Đòn kết liễu', 'go') : d.dead || d.fell ? (d.left ? btn('next', 'Làm nốt câu còn lại') : '') + btn('finish', 'Xem kết quả', 'go') : d.left ? btn('next', 'Tiếp tục trận', 'go') : btn('finish', 'Xem kết quả', 'go'));
}
/* the power of the weapon, shown with what it does; k: the team */
const powBtn = (b, p, r, k = 0, short) => { const w = { name: W.weapons[p.predator].name, power: W.weapons[boss(KD(p, p.questions[b.i]).boss).w].power }, n = R.specialsLeft(b, k); return btn('power:' + k, `${A.weapon(p.predator)}${short ? '' : `<span>Dùng ${w.name}<small>${w.power}</small></span>`}`, 'pow', `${n > 0 && !r.power.length ? '' : 'disabled'} title="${w.name}: ${w.power}" aria-label="${short ? b.teams[k].name + ' dùng ' : 'Dùng '}${w.name}: ${w.power}"`); };
let lens = true; /* the teacher can switch between what the power leaves and the whole text */
const starBtn = (b, k = 0, short) => { const on = starOn(b, k), gone = starGone(b, k); return btn('star:' + k, `${short ? 'Ngôi sao' : 'Ngôi sao hi vọng'}${gone ? '<small>đã dùng</small>' : ''}`, 'star ' + (on ? 'on' : ''), gone ? 'disabled' : ''); };

const BSOUND = { crit: 'crit', heal: 'heal', guard: 'shield', mirror: 'shield', stun: 'curse', combo: 'fire', power: 'fire', armor: 'heal', treasure: 'chest' };
/* the effect sheet that goes with a bonus */
const BFX = { crit: 'critical', guard: 'shield', mirror: 'shield', combo: 'critical', power: 'critical', armor: 'heal', treasure: 'recharge', hint: 'recharge', time: 'recharge' }, bfx = k => BFX[k] || k;
/* Mắt thần: the first letter of the word to fill in, or half of the wrong options crossed out. The same ones every time the screen is drawn */
/* The hint belongs to its owner: in a team fight it comes up only when every answer is locked, and only that team may change its own */
const eyes = b => [...new Set(R.carried(b).filter(x => x.k === 'hint').map(x => x.who))], hinted = b => eyes(b).length > 0 && (b.mode === 'solo' || b.rec[b.i].step === 'lock' && eyes(b).some(k => (b.rec[b.i].mode || {})[k] === undefined || b.rec[b.i].mode[k] === 'ans'));
const cutOut = (b, p, q) => { const wrong = Object.keys(RD.options(p, q)).filter(k => !rightKeys(q).includes(k) && !usedHeads(b, p).includes(k)); return new Set(wrong.map((k, i) => [(i * 7 + b.i * 3) % 11, k]).sort((x, y) => x[0] - y[0]).slice(0, Math.ceil(wrong.length / 2)).map(x => x[1])); };
/* a few words under the boss, only for what the picture does not show by itself */
function news(c) {
  const { b, r, d, grp, vs } = c; if (b.law === 2) return news2(c);
  const x = d.per[b.i], all = 'Tất cả các đội đã thua cuộc.', tired = !d.left && !vs && !b.fin && !d.pending ? d.win ? 'Boss đã kiệt sức!' : 'Boss vẫn đứng vững.' : '';
  if (showing || fx && fx.seq) return ''; if (r.skip) return 'Câu này được bỏ qua.'; if (b.phase === 'late' && grp) return 'Hết giờ!';
  if (grp) return d.fell ? all : b.phase === 'hit' ? tired : '';
  const who = f => Object.entries(x && x.who || {}).filter(([, y]) => f(y)).map(([id]) => brief((st(id) || { name: '?' }).name)), say = (l, t) => l.length ? `${l.length > 4 ? l.length + ' em' : l.map(esc).join(', ')} ${t}` : '';
  if (d.dead) return 'Cả lớp đã thua cuộc.'; if (b.phase === 'boss') return say(who(y => y.last), 'chỉ còn cơ hội cuối!');
  if (b.phase === 'late') return 'Hết giờ!' + (x.healed ? ` Boss hồi ${x.healed} máu.` : ''); if (!x) return '';
  if (x.counter === 'pending') return `Boss nhắm vào ${say(x.aim.map(id => brief((st(id) || { name: '?' }).name)), 'trả lời sai')}!`;
  return tired || [say(who(y => y.out), 'thua cuộc!'), say(who(y => y.ko), 'bị hạ gục!'), say(who(y => y.armor), 'được giáp hồi sinh cứu!'), say(who(y => y.held), 'đã trụ lại!'), b.phase === 'hit' ? say(who(y => y.dodged), 'né được đòn!') : '', x.healed ? `Boss hồi ${x.healed} máu.` : ''].filter(Boolean).join(' ');
}

/* the reading and its question. The text is set as large as fits, see after.battle */
const lit = (t, pieces, cls) => { let out = '', i = 0; RD.spans(t, pieces).forEach(([a, z]) => { out += esc(t.slice(i, a)) + `<mark class="${cls}">${esc(t.slice(a, z))}</mark>`; i = z; }); return out + esc(t.slice(i)); };
const labelled = (p, q, f) => { const ks = secsOf(p, q); return ks.map(k => p.passage[k].map((t, i) => `<p>${ks.length > 1 && !i ? `<b class="sl">${k.replace(/^\d/, '')}</b>` : ''}${f(t, k)}</p>`).join('')).join(''); };
/* the sentence that holds the evidence, with its neighbours in a longer paragraph */
const region = (p, q, more) => { const l = paras(p, q); return [].concat(q.hl).map(h => RD.around(l, h, more ?? (l.some(t => t.includes(h) && RD.sentences(t).length > 4) ? 1 : 0))).filter(Boolean); };
/* what the power leaves or lights in the text, by kind of question */
function reading(p, q, show, pow) {
  const how = pow && KD(p, q).power; if (how === 'lens') return lensed(p, q);
  const pieces = show ? [].concat(q.hl) : how === 'zone' ? region(p, q) : how === 'spots' || how === 'want' ? q.spots && q.spots.length ? q.spots : secsOf(p, q).flatMap(k => p.focus[k] || []) : [];
  return labelled(p, q, t => lit(t, pieces, show ? q.a === 'NOT GIVEN' ? 'on ctx' : 'on' : how === 'zone' ? 'spot' : 'key'));
}
/* only the words in p.focus stay */
const lensed = (p, q) => labelled(p, q, (t, sec) => { let out = '', i = 0; while (i < t.length) { const k = p.focus[sec].map(x => [t.indexOf(x, i), x]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0])[0]; if (!k) break; out += `<span class="gone">${esc(t.slice(i, k[0]))}</span><mark class="key">${esc(k[1])}</mark>`; i = k[0] + k[1].length; } return `${out}<span class="gone">${esc(t.slice(i))}</span>`; });
/* notes, a table, a flow-chart or the parts of a diagram, with every gap in its place */
function boardView(b, p, q, gap) {
  const d = p.groups[q.g].board, cell = s => esc(s).replace(/\{(\d+)\}([.,;:]?)/g, (_, i, end) => +i === b.i ? `<span class="keep"><span class="now">${gap}</span>${end}</span>` : (b.rec[i] && b.rec[i].done ? `<b class="fill">${esc(p.questions[i].a)}</b>` : `<span class="gapno">${+i + 1}</span>`) + end);
  const row = r => Array.isArray(r) ? `<tr>${r.map((c, i) => `<td>${cell(c)}</td>`).join('')}</tr>` : `<li>${cell(r)}</li>`;
  return `<div class="board b-${d.kind}">${d.title ? `<b class="bt">${esc(d.title)}</b>` : ''}${Array.isArray(d.rows[0]) ? `<table>${d.head.length ? `<tr>${d.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>` : ''}${d.rows.map(row).join('')}</table>` : `<ul>${d.rows.map(row).join('')}</ul>`}</div>`;
}
/* a diagram with a picture: numbers and lines are laid over it from each question's `pin` [number x, y, part x, y] in picture pixels.
   The question then stands under the reading as one line; words already found are written on the picture */
const picOf = (p, q) => { const g = q.t && p.groups[q.g], id = g && g.board && g.board.pic; return id && q.pin && A.has(id) ? id : ''; };
function diagram(b, p, q, id, show) {
  const { w, h } = ASSETS.list[id], pins = p.questions.map((x, i) => ({ x, i })).filter(o => o.x.g === q.g && o.x.pin), now = i => i === b.i ? 'now' : '';
  return `<div class="dia" style="aspect-ratio:${w}/${h};background-image:url(${A.url(id)})"><svg viewBox="0 0 ${w} ${h}">${pins.map(({ x: { pin: [a, y, c, d] }, i }) => `<g class="${now(i)}"><path d="M${a} ${y}L${c} ${d}"/><circle cx="${c}" cy="${d}" r="11"/></g>`).join('')}</svg>${pins.map(({ x, i }) => { const word = (i === b.i ? show : b.rec[i] && b.rec[i].done) ? x.a : '', [a, y] = x.pin; return `<span class="pin ${now(i)} ${word ? 'done' : ''}" style="left:${a / w * 100}%;top:${y / h * 100}%">${i + 1}${word ? `<b>${esc(word)}</b>` : ''}</span>`; }).join('')}</div>`;
}
/* where the proof stands, for a question asked over the whole reading */
const proofSec = (p, q) => { const h = [].concat(q.hl)[0]; return h && secsOf(p, q).find(k => p.passage[k].some(t => t.includes(h))); };
/* the proof of a NOT GIVEN: what the passage says and what it leaves out */
const lackOf = q => q.a === 'NOT GIVEN' && (q.known || q.lack) ? `<p class="ngx">${q.known ? `<span><b>Bài đã cho biết</b> ${esc(q.known)}</span>` : ''}${q.lack ? `<span><b>Còn thiếu</b> ${esc(q.lack)}</span>` : ''}</p>` : '';
function sheet(c) {
  const { b, p, q, r, grp } = c, show = b.phase === 'mark', pow = !show && r.power.length > 0, K = KD(p, q), kind = kindOf(p, q), act = pow && lens, f = fx || {}, art = picOf(p, q), law = b.law === 2, fast = grp && !show && (law ? S.show === 'two' && !TV && r.step !== 'lock' : quick() && stepOf(r) === 'talk'), miss = show && !grp && answered(r) && !isRight(q, r.ans);
  const gap = show ? `${miss ? `<s class="missed">${esc(r.ans)}</s> ` : ''}<span class="blank">${esc(q.a)}</span>` : grp ? '<span class="blank">&nbsp;</span>' : ansBox('', r.ans, 'Đáp án của lớp');
  const ask = (kind === 'headings' ? `<p class="ask1">Chọn heading cho ${secName(secsOf(p, q)[0]).replace(/^./, c => c.toLowerCase())}</p><div class="hs">${optList(b, p, q, r, show)}</div>` : !K.gap ? `<p class="ask1">${esc(q.q)}${kind === 'endings' ? ' …' : ''}</p>${act && K.power === 'pair' ? `<p class="vsline"><small>Trong bài</small>${region(p, q, 0).map(esc).join(' … ')}</p>` : ''}<div class="hs k-${kind} ${p.groups[q.g].info ? 'info' : ''}">${optList(b, p, q, r, show)}</div>` : q.t && p.groups[q.g].board && !art ? boardView(b, p, q, gap) : `<p class="ask1">${art ? `<span class="pin now">${b.i + 1}</span>` : ''}${q.q.includes('______') ? esc(q.q).split('______').join(gap) : `${esc(q.q)} ${gap}`}</p>`) + (!grp || show || fast ? '' : law ? r.step === 'lock' ? lockAns(b, r, c.d) : lockRow(c) : stepOf(r) === 'alone' ? '' : stepOf(r) === 'lock' ? lockAns(b, r, c.d) : teamAns(b, p, r, c.d));
  const want = act && K.power === 'want' && q.want ? `<p class="tip">Cần tìm: <b>${esc(q.want)}</b></p>` : '', tip = want + (!show && hinted(b) ? `<p class="tip">${A.pic('bonus/hint')}${grp ? `<b>${eyes(b).map(k => esc(b.teams[k].name)).join(', ')}</b> được đổi đáp án${K.gap ? ': ' : ''}` : ''}${K.gap ? `${grp ? 'bắt' : 'Bắt'} đầu bằng <b>${esc(q.a[0])}</b>, dài ${q.a.length} ký tự` : ''}</p>` : '');
  return `<div class="sheet ${show || fast ? 'show' : ''} ${f.cast ? 'cast' : ''}">${f.cast ? `<div class="caster">${toolPic(K.boss)}</div>` : ''}<div class="paper ${art ? 'withpic' : ''}"${A.has('scene/page') ? ` style="border-image:url(${A.url('scene/page')}) 72 fill/36px stretch"` : ''}><div class="shead"><h3>${q.all ? show && q.a !== 'NOT GIVEN' && !p.groups?.[q.g]?.info && proofSec(p, q) ? `Dẫn chứng ở ${secName(proofSec(p, q)).replace(/^./, c => c.toLowerCase())}` : 'Cả bài' : secsOf(p, q).map((k, i) => i ? k.replace(/^\d/, '') : secName(k)).join(', ')}<small>${qname(q)}${q.limit || kind === 'sentence' ? ', ' + (q.limit || p.limit) : ''}</small></h3>${pow ? `<span class="used">${toolPic(K.boss)}${weaponVi(K.boss)}</span>` : ''}<span class="zoom">${btn('zoom:-3', 'A−')}${btn('zoom:3', 'A+')}</span>${show ? '' : '<button class="dial" data-a="pp" aria-label="Chạy hoặc tạm dừng giờ"><s></s><span class="clock"></span></button>'}</div><div class="psg">${reading(p, q, show, act)}</div>${art ? diagram(b, p, q, art, show) : ''}<div class="qs">${ask}${tip}${show ? lackOf(q) : ''}</div></div>${show ? law ? marks2(c) : c.grp ? teamRoll(c) : roll(c) : fast ? law ? entry2(c) : quickAns(c) : ''}</div>`;
}
/* whoever was wrong is struck back without a button, once the right ones have landed their blow. It waits while the teacher is explaining */
let struck = 0, counterT;
const strikeBack = () => { clearTimeout(counterT); if (TV || S.view !== 'battle' || !S.battle || S.battle.phase !== 'hit' || !cur().d.pending) return; counterT = setTimeout(() => ov || frozen || showing || talking || document.hidden ? strikeBack() : S.view === 'battle' && D.counter(), quick() ? 400 : Math.max(400, 2000 - (performance.now() - struck))); };
/* a team's label never leaves the screen, however long the name and the talent are */
const keepIn = () => document.querySelectorAll('.duel.team .field .nm').forEach(e => { e.style.marginLeft = ''; const s = $('#stage').getBoundingClientRect(), k = s.width / 1280, r = e.getBoundingClientRect(), over = r.right - s.right + 8 * k, under = s.left + 8 * k - r.left; if (over > 0) e.style.marginLeft = -over / k + 'px'; else if (under > 0) e.style.marginLeft = under / k + 'px'; });
after.battle = () => { stopShow(); keepIn(); if (play) { const p = play; play = null; runShow(p); } strikeBack(); const e = $('.sheet .paper'); if (!e) return; let k = 31; const fit = () => { k = 31; do e.style.setProperty('--fs', k + 'px'); while (e.scrollHeight > e.clientHeight + 1 && --k > 13); }; fit(); if (k < 24) { e.classList.add('dense'); fit(); } /* the text never goes below LEAST: a longer reading scrolls, and with the answer open it scrolls to the evidence */
  tight = k < LEAST; const t = $('.psg'); if (tight) { t.classList.add('long'); for (k = LEAST; e.style.setProperty('--fs', k + 'px'), k > 20 && (t.clientHeight < 190 || e.scrollHeight > e.clientHeight + 1); k--); } fsBase = k; zoomed(); t.onscroll = more; more(); const m = $('.psg mark.on'); if (m && (zoom || tight)) { const q = t.getBoundingClientRect(), z = m.getBoundingClientRect(); t.scrollTop += (z.top + z.height / 2 - q.top - q.height / 2) * t.offsetHeight / q.height; } /* scrollIntoView would move the whole stage as well */ };
/* A+ makes the reading larger than fits; it then scrolls and the question stays in place. The size stays until the teacher changes it */
const LEAST = 22; let zoom = 0, fsBase = 24, tight = false;
/* the last line fades while there is more to scroll to */
const more = () => { const e = $('.psg'); if (e) e.classList.toggle('more', e.classList.contains('long') && e.scrollTop + e.clientHeight < e.scrollHeight - 4); };
const zoomed = () => { const e = $('.psg'); if (e) { e.style.setProperty('--ps', fsBase + zoom + 'px'); e.classList.toggle('long', !!zoom || tight); more(); } };
D.zoom = d => { zoom = clampZ(zoom + +d); zoomed(); };
const clampZ = z => Math.max(0, Math.min(z, 38 - fsBase));
/* who could be given a bonus, and what could be given: [owner, kind] */
const takers = who => { const { b, d, grp } = cur(); return (grp ? b.teams.map((_, k) => k) : b.present).filter(k => k !== who && !(grp ? d.T[k] : d.st[k]).out); };
const inHands = () => { const { b, d, grp } = cur(); return b.rec[b.i].done ? [] : (grp ? b.teams.map((_, k) => k) : b.present).filter(k => takers(k).length).flatMap(k => R.hand(b, d, k).map(x => [k, x])); };
const relics = (a, c = '') => [...new Set(a)].map(k => A.has('bonus/' + k) ? `<i class="relic1 ${c}" title="${W.bonuses[k].name}">${A.pic('bonus/' + k)}${a.filter(x => x === k).length > 1 ? `<u>${a.filter(x => x === k).length}</u>` : ''}</i>` : `<b class="rname">${W.bonuses[k].name}</b>` /* a placeholder says nothing at this size */).join('');
function teamRoll({ b, r, d }) {
  const bonus = pick === 'bonus';
  return `<div class="side"><h3>${bonus ? 'Đội nào giải thích hay?' : 'Đội nào đúng?'}</h3><div class="roll troll ${bonus ? 'pick' : ''}">${b.teams.map((t, k) => { const x = d.T[k], ok = r.res[k].t, gone = (d.per[b.i] || [])[k] && d.per[b.i][k].gone; return btn(bonus ? 'who:' + k : 'role:' + k, `<span class="tn t${k}">${t.name}${plain(r.ans[k]) ? `<small>${esc(r.ans[k])}</small>` : ''}${caller(r, k) ? `<small class="who">Mời ${caller(r, k)}</small>` : ''}</span><em>${starOn(b, k) ? 'Sao ' : ''}${relics((r.bonus || []).filter(y => y.who === k).map(y => y.k))}${gone ? 'đã thua' : ok ? 'đúng' : 'sai'}</em>`, gone ? 'gone' : ok ? 'good' : 'bad', gone ? 'disabled' : ''); }).join('')}</div></div>`;
}
function roll({ b, r, d }) {
  const gone = id => ((d.per[b.i] || { who: {} }).who[id] || {}).gone, on = b.present.filter(id => !gone(id));
  const cols = b.present.length > 20 ? 3 : 2, rows = Math.ceil(b.present.length / cols), rh = Math.min(44, Math.floor(500 / rows) - 5), note = pick === 'evid' ? 'Ai chỉ đúng dẫn chứng?' : pick === 'bonus' ? 'Ai giải thích hay?' : answered(r) && on.every(id => r.wrong.includes(id)) ? 'Ai trả lời đúng?' : 'Ai trả lời sai?';
  return `<div class="side"><h3>${on.filter(id => !r.wrong.includes(id)).length}/${on.length} em đúng</h3><p class="hintl">${note}</p><div class="roll ${pick ? 'pick' : ''}" style="--rh:${rh}px;--cols:${cols}">${b.present.map(id => { const s = st(id); return btn('who:' + id, `<span>${esc(s ? brief(s.name) : '?')}</span><em>${relics((r.bonus || []).filter(x => x.who === id).map(x => x.k))}${gone(id) ? 'thua' : (r.evid || []).includes(id) ? '+5' : ''}</em>`, gone(id) ? 'gone' : r.wrong.includes(id) ? 'bad' : 'good', gone(id) ? 'disabled' : ''); }).join('')}</div></div>`;
}
/* team cards: star before the question, what happened afterwards, and the way back for a team that is out */
const cards = ({ b, r, d, vs }, hitOf, f) => `<div class="teams" style="--n:${b.teams.length}">${b.teams.map((t, k) => {
  const x = d.T[k], row = (d.per[b.i] || [])[k] || {}, soon = f.seq && f.seq.some(y => y.k === k), hit = b.phase === 'hit';
  const note = b.law === 2 ? `<span class="note ${x.down ? 'bad' : ''}">${hit && row.dmg ? `<b>+${row.dmg}</b> ` : ''}${row.revived ? 'Đã hồi sinh!' : hit ? row.note || '' : x.down ? 'Chờ hồi sinh' : ''}</span>${b.phase === 'late' || f.seq ? '' : x.down ? btn('revive:' + k, 'Hồi sinh', 'gold rev') : b.phase === 'boss' && b.kind === 'boss' ? starBtn(b, k, true) : ''}`
    : x.out ? `<span class="note bad">${row.out ? 'Sai lần nữa, thua cuộc!' : 'Đã thua cuộc'}</span>${b.phase === 'late' || f.seq ? '' : btn('revive:' + k, 'Hồi sinh', 'gold rev')}`
    : b.phase === 'boss' ? (x.last ? '<span class="note bad">Cơ hội cuối: sai là thua cuộc</span>' : '') + starBtn(b, k, true)
    : `<span class="note ${x.ko || row.late === 'wait' ? 'bad' : ''}">${hit && row.dmg ? `<b>+${row.dmg}</b> ` : ''}${row.revived ? 'Đã hồi sinh!' : hit && x.ko ? 'Hạ gục! Câu sau còn 1 tim' : hit && row.held ? 'Đã trụ lại!' : row.late === 'wait' && !hit ? 'Cơ hội cuối, chờ chấm đáp án' : row.note || ''}</span>`;
  const own = holding({ b, d, grp: true }, k), row2 = new Set(own).size > 1 || own.some(y => !A.has('bonus/' + y)); /* more than one needs a line of its own */
  return `<div class="tc t${k} ${x.out || x.down ? 'rest' : ''} ${x.last && !hit ? 'edge' : ''} ${soon ? 'soon' : ''} ${starOn(b, k) ? 'starred' : ''}" data-t="${k}"><h3><span class="an ${b.teams.length > 3 && t.name.length > 7 ? 'long' : ''}">${t.name}</span><em data-n="${x.dmg}">${soon ? x.dmg - row.dmg : x.dmg}</em>${row2 ? '' : relics(own)}${hearts(x.hearts, x.most, hitOf(k).lost, hitOf(k).i)}</h3>${row2 ? `<div class="rn">${relics(own)}</div>` : ''}${note}</div>`;
}).join('')}</div>`;

/* whose hero fights for a team */
const captain = t => st(Object.values(t.ids).flat()[0]);
/* the animal chosen before the fight stays for the whole fight */
const heroIn = (b, k, s) => ({ ...heroOf(s), ...(b.sp && b.sp[k] !== undefined ? { sp: b.sp[k] } : {}) }), capHero = (b, k) => heroIn(b, k, captain(b.teams[k]) || S.cls.st[0]);
/* Where everybody stands: on the ground of the painting, in rows from back to front, the front ones larger. The scene is moved up a little (css) so that its ground begins at 375.
   n heroes on one side: [heroes in a full row, size and feet of each row]. Feet and x are in the 1280 x 662 field, x from the outer edge */
const FIELD = { solo: [[2, 2, [[128, 600]]], [5, 3, [[100, 492], [116, 624]]], [8, 4, [[84, 474], [98, 628]]], [12, 4, [[68, 410], [78, 518], [88, 632]]], [15, 5, [[62, 410], [69, 518], [76, 628]]], [99, 7, [[52, 410], [58, 518], [64, 628]]]],
  team: [[1, 1, [[156, 592]]], [2, 1, [[122, 478], [144, 598]]], [9, 2, [[116, 478], [134, 598]]]] };
function spots(n, kind) {
  const [, cols, rows] = FIELD[kind].find(x => n <= x[0]), full = Math.max(cols, Math.ceil(n / rows.length)), w = (kind === 'team' ? 400 : 418) / full, out = []; let left = n;
  for (let i = rows.length - 1; i >= 0 && left; i--) { const m = i ? Math.min(left, Math.ceil(left / (i + 1))) : left, [size, feet] = rows[i], pad = (full - m) * w / 2 + (kind === 'team' && n === 2 ? i ? -80 : 80 : i % 2 ? 4 : 20); left -= m; out.unshift(...Array.from({ length: m }, (_, j) => ({ x: Math.round(pad + w * (j + .5)), feet, size, w: Math.round(w) }))); }
  return out;
}
/* lift: pixels higher, above the ring of rank S */
const pips = (h, max, lost = 0, lift = 0) => `<span class="hpm" style="--n:${max}${lift ? `;transform:translateY(-${lift}px)` : ''}"><i style="--a:${Math.min(1, (h + lost) / max)};--b:${h / max}"></i></span>`;
/* the bonuses a team or student still has in hand, shown next to that hero only */
function holding({ b, d, grp }, k) {
  const u = grp ? d.T[k] : d.st[k]; if (u.out) return []; const left = b.law === 2 ? 0 : R.specialsLeft(b, grp ? k : 0) - 1, own = b.rec.flatMap(r => r.bonus || []).filter(x => x.k === 'recharge' && (!grp || x.who === k)).slice(0, Math.max(0, left));
  return [...u.block, ...Array(u.armor).fill('armor'), ...own.filter(x => x.who === k).map(x => x.k), ...(b.phase === 'boss' ? [...R.carried(b, b.i, k).map(x => x.k), ...(R.boosted(b, b.i, k) ? ['power'] : [])] : [])];
}
function fight() {
  const c = cur(), { b, p, r, d, grp, vs } = c, f = fx || {}, up = b.phase === 'ask' || b.phase === 'mark', fk = k => f.T ? f.T[k] || {} : vs ? {} : f, n = vs ? b.teams.length : 1, tops = grp || f.seq ? [] : d.totals.filter(t => t.score).slice(0, 3);
  play = f.seq || f.hits || f.final ? { seq: f.seq, hits: f.hits, all: !grp, boons: (f.boons || []).length, final: f.final && (vs ? d.T.map((t, k) => t.win ? k : -1) : [0]) } : null;
  const squad = grp ? b.teams.map(t => captain(t) || S.cls.st[0]) : b.present.map(st).filter(Boolean), half = Math.ceil(squad.length / 2), row = d.per[b.i],
    hitOf = k => f.hits && f.hits[k] || {}, rise = f.rise || [], aimed = !grp && row && row.counter === 'pending' ? row.aim : [], bolts = (f.hits || []).filter(Boolean).length,
    /* one hero on the field: its health, and the boss's attack flying into it */
    fighter = (s, i, size, at = '') => {
      const u = grp ? d.T[i] : d.st[s.id], x = hitOf(i), h = u.hearts, max = grp ? u.most : u.max, hero = heroIn(b, grp ? i : s.id, s), own = vs ? [] : holding(c, grp ? i : s.id), won = (f.boons || []).map((y, j) => ({ ...y, j })).filter(y => y.i === i), low = u.ko || u.down || b.phase !== 'boss' && !h, up = rise.includes(i);
      return `<div class="fighter ${x.lost ? 'struck' : ''} ${u.last ? 'edge' : ''} ${aimed.includes(s.id) ? 'aimed' : ''}" data-f="${i}" data-sp="${hero.sp}" style="--i:${x.i || 0};${at}">${u.out || grp ? '' : pips(h, max, x.lost)}${A.liveHero(hero, size, rankOf(xpOf(s)), x.fall ? 'idle' : up ? 'rise' : u.out ? 'out' : low ? 'down' : 'idle')}${up ? A.vfx('heal', 'up') : ''}${up && (grp || rise.length < 4) ? `<b class="koed good">${u.last ? 'Đứng dậy!' : 'Hồi sinh!'}</b>` : ''}${(x.lost || x.by || x.dodged) && (bolts < 9 || i % 3 === 0) ? A.vfx(A.blowOf(guardFoe(b) || b.boss), 'bolt') : ''}${x.lost ? `<b class="minus">−${halfs(x.lost)}${A.heart(true)}</b>` : ''}${x.by || x.armor ? `<span class="saved ${x.armor ? 'armor' : ''}">${A.pic('bonus/' + (x.armor ? 'armor' : x.by))}</span>` : ''}${own.length ? `<span class="own">${relics(own)}</span>` : ''}${won.map(y => `<span class="fboon" style="--i:${y.j}">${A.vfx(bfx(y.k), 'boon')}${A.pic('bonus/' + y.k)}<b>${W.bonuses[y.k].name}</b></span>`).join('')}${grp ? `<b class="nm t${i}">${b.teams[i].name}<small>${esc((b.sp && !vs ? brief : short)(s.name))}</small></b>` : `<b class="nm ${brief(s.name).length > 7 ? 'lng' : ''}">${esc(brief(s.name))}</b>`}</div>`; },
    side = (a, k) => { const P = spots(a.length, grp ? 'team' : 'solo'); return `<div class="squad field ${k} ${grp ? '' : 'crowd'}">${a.map((s, j) => fighter(s, squad.indexOf(s), P[j].size, `--x:${P[j].x - P[j].size / 2}px;--y:${662 - P[j].feet}px;--w:${P[j].w}px`)).join('')}</div>`; }, first = f.seq && f.seq[0];
  const stage = vs ? `<div class="lanes" style="--n:${n}">${d.T.map((t, k) => { const y = f.seq && f.seq.find(z => z.k === k), h = y ? { ...t, hp: y.from } : t; return `<div class="lane t${k} ${starOn(b, k) ? 'starred' : ''}" data-l="${k}">${hpbar(h, fk(k).was, b.boss, true)}${foeView(b, p, h, fk(k), Math.min(280, 1180 / n - 10), b.w[k])}${up ? '' : `<div class="squad l">${fighter(squad[k], k, 100)}</div>`}</div>`; }).join('')}</div>`
    : `${foeView(b, p, first ? { ...d, hp: first.from } : d, f, up ? 430 : grp ? 370 : squad.length > 16 ? 400 : 440, [].concat(b.w).find(w => w === p.predator) || [].concat(b.w)[0])}${side(squad.slice(0, half), 'l')}${side(squad.slice(half), 'r')}`;
  const msg = up ? '' : news(c);
  return `<div class="ground g-${W.zones.find(z => z.id === boss(b.boss).zone).scene}">${scene(b.boss)}</div><div class="duel ${b.mode} ${up ? 'up' : ''} ${f.open ? 'opening' : ''} ${!grp && starOn(b) ? 'starred' : ''} ${f.lost && !grp ? 'ouch' : ''}" style="--gap:${quick() ? .5 : GAP}s"><div class="cam">${stage}</div>
    <div class="bar ${b.rec.length > 9 ? 'many' : ''}"><h2>${foeName(b)}</h2>${vs ? `<span class="gap">${msg ? `<p class="news">${msg}</p>` : ''}</span>` : hpbar(first ? { ...d, hp: first.from } : d, f.was, b.boss)}${grp ? '' : `<span class="alive" title="Số em còn đứng vững">${A.heart(true)}<b>${d.up.length}</b>/${b.present.length} em</span>`}${dots(b, p)}</div>
    ${tops.length && !up && !msg ? `<div class="tops"><b>Dẫn đầu</b>${tops.map(t => `<span>${esc(short((st(t.id) || { name: '?' }).name))}<em>${t.score}</em></span>`).join('')}</div>` : ''}${grp && !up ? cards(c, hitOf, f) : ''}${msg && !vs ? `<p class="news top">${msg}</p>` : ''}
    ${!up && b.law === 2 && b.phase === 'boss' ? spellCard(c) : ''}${up ? `<div class="veil">${A.has('scene/library') ? A.scene('library') : ''}</div>` + sheet(c) : ''}<div class="low"><div class="acts">${actions(c, f)}</div></div></div>`;
}
/* The take-down: whoever has no hearts left is wrapped by the boss's tentacles and dragged under. Laid over the arena, ends by itself or with a click.
   list: [{ s: student, out: out of the fight, name, cls }] */
const TAKE = 5.2;
function takedown(list) {
  if (!list.length || !A.has('prop/tentacle-front')) return; const show = list.slice(0, 6), n = show.length, size = [600, 480, 420, 320, 300, 290][n - 1], out = list.every(x => x.out), some = list.some(x => x.out), k = size / 800, e = document.createElement('div');
  const tag = x => `<b class="${x.cls || ''}">${esc(x.name)}</b>`, words = a => a.length > 12 ? `<b>${a.length} em</b>` : a.map(tag).join('');
  e.className = 'take'; e.dataset.a = 'untake'; e.innerHTML = `${A.scene('takedown')}<div class="grabs n${n}">${show.map((x, i) => `<div class="grab" style="--s:${size}px;--i:${i}">${A.pic('prop/tentacle-back', 'tb')}<div class="prey">${A.liveHero(x.h, 390 * k, rankOf(xpOf(x.s)), 'idle')}</div>${A.pic('prop/tentacle-front', 'tf')}</div>`).join('')}</div>
    <div class="tw"><h1>${out ? 'Thua cuộc!' : 'Hạ gục!'}</h1><p>${words(some && !out ? list.filter(x => !x.out) : list)}</p><small>${out ? 'Chờ thầy cô hồi sinh' : (law2() ? 'Chờ thầy cô giao nhiệm vụ hồi sinh' : 'Câu sau còn một cơ hội cuối')}</small>${some && !out ? `<p class="lose"><span>Thua cuộc:</span>${words(list.filter(x => x.out))}</p>` : ''}</div>`;
  const old = $('.take'); if (old) old.remove(); $('#view').append(e); ANIM.mount(e); cue('curse'); cue('earth', .9);
  const pups = [...e.querySelectorAll('.pup')]; [.75, 1.5, 2.25, 3].forEach(t => at(t, () => pups.forEach(q => q.isConnected && ANIM.play(q, 'bound')))); at(1.1, () => cue('hurt')); at(2, () => cue('fall', 1.6)); at(TAKE, D.untake);
}
D.untake = () => { const e = $('.take'); if (e) e.remove(); };

/* after a fight between or with teams, the team with the most damage is celebrated first. In versus the teams that beat their boss come first, then damage, then the hearts left, as in the result */
/* together: every team with the most right answers. Damage never decides who learned best */
const topTeams = ({ b, d, vs }) => { if (vs && d.best.length) return d.best; if (b.law === 2 && !vs) { const rate = t => t.n ? t.c / t.n : 0, top = Math.max(...d.T.map(rate)); return top > 0 ? d.T.map((_, k) => k).filter(k => rate(d.T[k]) === top) : []; } const top = Math.max(...d.T.map(t => t.score)); return top > 0 ? d.T.map((_, k) => k).filter(k => d.T[k].score === top) : []; };
const ending = () => { const c = cur(); return c.grp && c.d.over && (c.b.law !== 2 || c.d.win && c.b.kind !== 'guardian') && topTeams(c).length ? 'cheer' : 'result'; };
function cheer() {
  const c = cur(), { b, d } = c, coop = b.law === 2 && b.mode === 'team', ks = topTeams(c), n = ks.length, most = d.T.every(t => t.score <= d.T[ks[0]].score), body = (s, w, h = heroOf(s)) => A.liveHero(h, w, rankOf(xpOf(s)), 'cheer');
  const team = k => {
    const t = b.teams[k], [cap, ...mates] = Object.values(t.ids).flat().map(st).filter(Boolean), half = Math.ceil(mates.length / 2), w = mates.length > 8 ? 66 : 84;
    const words = `<h1>${t.name}</h1><p class="cdmg">${coop ? `<b data-to="${d.T[k].c}">${d.T[k].c}</b>/${d.T[k].n} câu đúng` : `<b data-to="${d.T[k].score}">${d.T[k].score}</b> sát thương`}</p>`, tag = s => `<b>${esc(short(s.name))}</b>${partTag(s)}`;
    if (n > 1) return `<div class="champ">${words}${cap ? body(cap, [0, 0, 180, 150, 120, 104][n], capHero(b, k)) : ''}<div class="mates">${cap ? `<div class="lead">${tag(cap)}<small>Đội trưởng</small></div>` : ''}${mates.map(s => `<div>${tag(s)}</div>`).join('')}</div></div>`;
    const side = a => `<div class="flank">${a.map(s => `<div>${body(s, w)}${tag(s)}</div>`).join('')}</div>`;
    return `<div class="champ one">${words}${side(mates.slice(0, half))}${cap ? `<div class="chero">${body(cap, 210, capHero(b, k))}<div>${tag(cap)}<small>Đội trưởng</small></div></div>` : ''}${side(mates.slice(half))}</div>`;
  };
  return `${A.has('scene/victory') ? A.scene('victory') : scene(b.boss)}<div class="cheer" style="--n:${n}"><p class="chead">${coop ? `Cả lớp đúng ${Math.round(d.c / d.n * 100)}%, ${d.c}/${d.n} lượt<small>${n === b.teams.length ? 'Mọi đội đúng như nhau' : n > 1 ? `${n} đội đúng nhiều nhất` : 'Đội đúng nhiều nhất'}</small>` : n > 1 ? most ? `${n} đội cùng gây nhiều sát thương nhất` : `${n} đội cùng thắng` : most ? 'Đội gây nhiều sát thương nhất' : 'Đội thắng trận'}</p><div class="champs">${ks.map(team).join('')}</div><div class="foot">${b.saved ? '' : btn('resume', 'Quay lại trận')}${btn('rest', 'Thoát về sảnh')}${btn('go:result', 'Xem bảng kết quả', 'go')}</div></div>`;
}
/* the damage counts up once, unless the computer asks for less motion */
after.cheer = () => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; document.querySelectorAll('.cdmg b').forEach(e => { const to = +e.dataset.to, t0 = performance.now(); const f = t => { if (!e.isConnected) return; const p = Math.max(0, Math.min(1, (t - t0 - 400) / 1300)); e.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }); };

/* Experience, only for a boss that fell. Alone, each student by their own right answers. A team earns the boss's experience once, by the team's right answers, and divides it: equal shares, the captain W.xp.captain of one (R.shares).
   In a contest it goes to the teams that beat their boss, and to the winner. A stage of one or two questions is worth less. */
function gains() {
  const { b, d, p } = cur(), n = b.rec.filter(r => r.done && !r.skip).length; if (!n) return {}; const w = worth(b.boss, (b.trip && READS[b.trip] || S).level) * Math.min(1, n / 3), out = {}, add = (id, rate, part = 1) => { const s = st(id), g = s ? R.gain(w * part, rate, bestOf(s)[b.boss]) : 0; if (g) out[id] = [g, Math.round(w * part * rate)]; };
  if (b.mode === 'solo') { if (d.over === 'win') d.totals.forEach(x => x.total && add(x.id, x.right / x.total)); }
  else b.teams.forEach((t, k) => { if (b.mode === 'team' ? d.over === 'win' : d.over && (d.T[k].win && !d.T[k].out || d.best.includes(k))) { const ids = Object.values(t.ids).flat().filter(st), part = R.shares(ids.length, W.xp.captain); ids.forEach((id, i) => add(id, d.T[k].right / 3 / n, part[i])); } });
  return out;
}
const teamXp = (g, [cap, ...ids]) => { const l = ids.filter(id => g[id]).map(id => g[id][0]).sort((a, b) => a - b), top = l[l.length - 1]; return l.length || g[cap] ? `<em class="xpt">${[l.length ? `+${l[0] === top ? top : l[0] + ' đến ' + top}&nbsp;XP&nbsp;mỗi&nbsp;em` : '', g[cap] ? `đội&nbsp;trưởng&nbsp;+${g[cap][0]}${l.length ? '' : ' XP'}` : ''].filter(Boolean).join(', ')}</em>` : ''; };
const xpTag = (b, g, id) => { const x = (b.xp || g)[id]; return x ? `<em class="xpt">+${x[0]} XP</em>` : ''; };

function result() {
  if (law2()) return result2();
  const { b, p, d, grp, vs } = cur(), win = d.over === 'win', rooms = R.review(p, b, W.rooms).map(id => W.rooms.find(r => r.id === id)), done = !!d.over, g = b.xp || gains();
  const champs = vs ? d.best.map(k => b.teams[k].name) : [], title = d.fell && vs ? 'Tất cả các đội đã gục' : !done ? 'Dừng giữa trận' : vs ? champs.length === 1 ? champs[0] + ' thắng!' : champs.length ? 'Hoà nhau!' : 'Chưa đội nào ghi điểm' : win ? 'Hạ được boss!' : 'Boss vẫn đứng vững', good = win || vs && champs.length;
  const right = grp ? `<div class="lb tm">${b.teams.map((t, k) => ({ t, k, ...d.T[k] })).sort((x, y) => (vs ? x.out - y.out || y.win - x.win : 0) || y.score - x.score || y.hearts - x.hearts).map((x, i) => `<div><span>${i + 1}</span><b class="${vs ? d.best.includes(x.k) ? 'm' : '' : i ? '' : 'm'}">${x.t.name}${x.out ? ' <small>thua cuộc</small>' : vs && x.win ? ' <small class="won">hạ boss</small>' : ''}${teamXp(g, Object.values(x.t.ids).flat().filter(st))}</b><span>${x.score} sát thương</span>${vs ? hearts(x.hearts, x.most) : ''}<span>${x.right / 3}/${b.rec.filter(r => r.done).length} câu đúng</span></div>`).join('')}</div>`
    : `<div class="lb" style="grid-template-rows:repeat(${Math.ceil(d.totals.length / 2)},auto)">${d.totals.map((x, i) => { const s = st(x.id), ok = x.total && x.right >= Math.ceil(p.needRate * x.total - 1e-9); return `<div><span>${i + 1}</span><b class="${d.mvp.includes(x.id) ? 'm' : ''}">${esc(s ? s.name : '?')}${xpTag(b, g, x.id)}</b><span>${x.score}</span><span class="pill ${ok ? '' : 're'}">${x.right}/${x.total} ${ok ? 'Đã nắm' : 'Cần ôn'}</span></div>`; }).join('')}</div>`;
  const names = d.mvp ? d.mvp.map(i => st(i) ? st(i).name : '?') : [], lead = vs && champs.length ? st(Object.values(b.teams[d.best[0]].ids).flat()[0]) : d.mvp && st(d.mvp[0]);
  return `${scene(b.boss)}<div class="result"><div class="l"><h1>${title}</h1>${good ? `<div class="podium">${lead ? A.liveHero(vs ? capHero(b, d.best[0]) : heroIn(b, lead.id, lead), 170, rankOf(xpOf(lead)), 'cheer') : A.liveHero({ sp: 0, c: 0 }, 170, 'C', 'cheer')}</div>` : A.boss(b.boss, 220)}
    ${!grp && names.length ? `<p>MVP</p><p class="mvp">${esc(names.slice(0, 3).join(', '))}${names.length > 3 ? ` và ${names.length - 3} em` : ''}</p>` : ''}${vs && champs.length > 1 ? `<p class="mvp">${champs.join(', ')}</p>` : ''}${done && !win && rooms.length ? `<p>Nên ôn lại phòng <b>${rooms.map(r => r.name).join('</b> và <b>')}</b></p>` : ''}
    <div class="row" style="justify-content:center">${b.saved ? '' : btn('commit', grp ? 'Ghi kết quả' : 'Ghi vào bản đồ từng em', 'go')}${b.saved ? btn('go:recap', 'Chốt bài', 'go') + btn('leave', home().label) : btn('resume', 'Quay lại trận')}${win ? '' : btn('leave:hall', 'Về sảnh ôn')}${btn('again', 'Đánh lại')}${btn('rest', 'Thoát về sảnh')}</div></div><div class="panel" style="display:grid">${right}</div></div>`;
}
/* ---------- overlays ---------- */
/* no sentence proves a NOT GIVEN; the one shown is only the nearest */
const evName = q => q.a === 'NOT GIVEN' ? 'Bối cảnh' : 'Câu dẫn chứng';
function layers(b, p, q) {
  const pair = a => a.map(x => `<div class="pair"><i>${esc(x[0])}</i><span>trong bài là</span><i>${esc(x[1])}</i></div>`).join(''), L = [];
  if (q.kind) L.push(['Loại từ cần điền', esc(q.kind)]); if (q.want) L.push(['Cần tìm', esc(q.want)]);
  /* before the answer is open nothing here may tell where the proof is, or that there is none */
  if (!['mark', 'hit'].includes(b.phase) && !b.rec[b.i].done) return L;
  const ng = q.a === 'NOT GIVEN'; if (ng && q.known) L.push(['Bài đã cho biết', esc(q.known)]); if (ng && q.lack) L.push(['Còn thiếu', esc(q.lack)]);
  if (q.ev) L.push([evName(q), esc(q.ev)]); const z = RD.trick(q, SPELL.tricks); if (z) L.push(['Thử thách', z.text]); if (q.why) L.push(['So từng ý', esc(q.why)]); if (q.sum) L.push(['Ý chính của đoạn', esc(q.sum)]);
  const o = RD.options(p, q); if (q.para.length) L.push(['Paraphrase', pair(q.para)]); if (q.traps.length) L.push(['Bẫy', q.traps.map(t => `<p><b>${esc(t[0])}</b>: ${esc(t[1])}</p>`).join('')]); L.push(['Đáp án', KD(p, q).gap ? esc(q.a) : rightKeys(q).map(k => `<p>${esc(o[k] === k ? k : `${k}. ${o[k]}`)}</p>`).join('')]);
  return L;
}
/* a question that is left before the boss could strike back has been struck */
const settled = (b, i = b.i) => b.rec.forEach((r, j) => { if (r.done && j !== i && r.shield === null) r.shield = 'fail'; });
const mut = f => { hist.push(JSON.stringify(S.battle)); if (hist.length > 60) hist.shift(); frozen = false; f(S.battle, S.battle.rec[S.battle.i]); save(); draw(); };

/* screens */
Object.assign(V, { battle: () => fight(), cheer: () => cheer(), result: () => result() });

/* pop-ups */
Object.assign(O, {
  explain() { const { b, p, q } = cur(), L = layers(b, p, q); return `<h2>${/^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm'}${q.all ? ', cả bài' : q.sec ? ', ' + secsOf(p, q).map((k, i) => i ? k : secName(k).replace('Đ', 'đ')).join(', ') : ''}</h2>${L.slice(0, ov.n).map((l, i) => `<div class="lay" style="${i < ov.n - 1 ? 'animation:none' : ''}"><b>${l[0]}</b><div>${l[1]}</div></div>`).join('')}<div class="row">${btn('close', 'Quay lại trận')}${ov.n < L.length ? btn('layer', 'Mở ' + L[ov.n][0].toLowerCase(), 'go') : ''}</div>`; },
  revive() {
    const { b, d, grp } = cur(), m = grp ? d.T[ov.k].most : ov.k && ov.k !== 'all' ? d.st[ov.k].max : d.maxHearts, n = [1, Math.ceil(m / 2), m];
    if (ov.k === null) return `<h2>Hồi sinh em nào?</h2><div class="whos">${d.out.map(id => btn('revive:' + id, `${heroImg(st(id), 70)}<span>${esc(short(st(id).name))}</span>`)).join('')}</div><div class="row">${btn('close', 'Để sau')}${d.out.length > 1 ? btn('revive:all', 'Cả nhóm', 'go') : ''}</div>`;
    const who = grp ? b.teams[ov.k].name : ov.k === 'all' ? d.out.length + ' em' : esc(st(ov.k).name);
    return `<h2>Hồi sinh ${who}</h2><div class="row">${btn('close', 'Để sau')}${n.map((h, i) => btn('revived:' + h, `<span class="hearts">${A.heart(true).repeat(h)}</span><small>${h} tim</small>`, 'hpick ' + (i === 1 ? 'go' : ''))).join('')}</div>`;
  },
  spin() { const x = W.bonuses[ov.show]; if (ov.end && ov.two) return `<h2>${esc(ov.name)} có mắt tinh, chọn 1 trong ${ov.two.length}</h2><div class="two n${ov.two.length}">${ov.two.map(k => btn('take:' + k, `${A.pic('bonus/' + k)}<b>${W.bonuses[k].name}</b><small>${W.bonuses[k].t}</small>`)).join('')}</div>`; return `<h2>${esc(ov.name)} được bonus</h2><div class="reel ${ov.end ? 'end' : ''}"><div class="rpic">${ov.end ? A.vfx(bfx(ov.show), 'loop') : ''}${A.pic('bonus/' + ov.show)}</div>${x.name}<small>${ov.end ? x.t : '&nbsp;'}</small></div><div class="row">${ov.end ? (takers(ov.who).length ? btn('giftnew', cur().grp ? 'Tặng đội khác' : 'Tặng bạn khác', 'gold') : '') + btn('close', 'Giữ lại', 'go') : ''}</div>`; },
  /* giving a bonus away: which one, then to whom */
  gift() {
    const { b, d, grp } = cur(), nm = k => grp ? b.teams[k].name : esc(short((st(k) || { name: '?' }).name)), face = (k, w) => { const s = grp ? captain(b.teams[k]) || S.cls.st[0] : st(k); return A.hero(heroIn(b, k, s), w, rankOf(xpOf(s))); };
    if (ov.k === undefined) return `<h2>Tặng bonus nào?</h2><div class="whos gifts">${inHands().map(([w, k]) => btn(`giftpick:${w}:${k}`, `${A.pic('bonus/' + k)}<b>${W.bonuses[k].name}</b><small>của ${nm(w)}</small>`)).join('')}</div><div class="row">${btn('close', 'Để sau')}</div>`;
    return `<h2>Tặng ${W.bonuses[ov.k].name} cho ai?</h2><div class="whos gifts">${takers(ov.who).map(k => btn('giftto:' + k, `${face(k, 84)}<b>${nm(k)}</b>`)).join('')}</div><div class="row">${btn('close', 'Giữ lại')}</div>`;
  }
});

/* teacher actions */
/* fx for the boss: its strike or its healing, as the rules worked it out. fall: what is written over a hero that goes down */
const bossTurn = (was, key) => {
  const { b, d, grp, vs } = cur(), x = d.per[b.i], luck = y => ({ dodged: y.dodged, by: y.by, armor: y.armor, claw: y.claw, soft: y.soft }), fall = (y, u) => !y.lost || u.hearts ? '' : y.out ? 'out' : 'ko';
  /* solo: one after another in a quick wave, all within three seconds */
  if (!grp) { const met = y => !!y.late === (key === 'late') && !!(y.lost || y.dodged || y.by), hit = b.present.filter(id => met(x.who[id])), step = Math.min(.45, 3 / hit.length) / GAP, moved = x.healed || x.back; return { ...(x.healed ? { heal: x.healed } : { atk: 1, shield: !x.lost, back: x.back }), ...(moved ? { was: was.hp } : {}), lost: x.lost, hits: b.present.map(id => met(x.who[id]) ? { ...luck(x.who[id]), lost: x.who[id].lost, i: hit.indexOf(id) * step, fall: fall(x.who[id], d.st[id]) } : null) }; }
  const on = x.filter(y => y.lost || y.healed || y[key] === 'blocked'), slot = y => y.dodged || y.armor || y.claw || y.by ? 2.2 : 1, hits = x.map((y, k) => on.includes(y) && !y.healed ? { ...luck(y), lost: y.lost, i: on.slice(0, on.indexOf(y)).reduce((a, z) => a + slot(z), 0), fall: fall(y, d.T[k]) } : null), heal = on.reduce((a, y) => a + y.healed, 0), back = on.reduce((a, y) => a + y.back, 0);
  return { hits, ...(!heal && !back ? {} : vs ? { T: x.map((y, k) => y.healed || y.back ? { heal: y.healed, back: y.back, was: was.T[k].hp } : {}) } : { heal, back, was: was.hp }) };
};
const bossMove = d => { const hurt = d.T && !d.max ? d.T.some(t => t.hp < t.max) : d.hp < d.max; return R.nextMove(hurt, Math.random()); };
const foeId = () => guardFoe(S.battle) || S.battle.boss, foeBlow = () => talking ? cue('counter', IMPACT) : voice(foeId(), 'blow', IMPACT) || cue('counter');
const noise = (f, counter) => { const h = (f.hits || []).filter(Boolean), team = S.battle.mode !== 'solo'; if (f.atk && !f.shield) sndBoss(foeId(), { counter, lost: f.lost }); if (f.shield) cue('shield', IMPACT); if (!team && h.length) h.slice(0, 4).forEach(x => cue('hurt', .9 + x.i * GAP)); if (team) h.forEach(x => { if (x.i < 5) { !(talking && !x.i) && voice(foeId(), 'blow', .85 + x.i * GAP) || cue(counter && !x.i ? 'counter' : 'roar', .85 + x.i * GAP); cue(x.lost ? 'hurt' : 'shield', .92 + x.i * GAP); } }); if (f.heal || (f.T || []).some(x => x.heal)) SFX.heal(); };
/* the dice of a question: one throw for a critical hit, one for a dodge, one for the animal's own talent */
const dice = b => Object.fromEntries((b.mode === 'solo' ? b.present : b.teams.map((_, k) => k)).map(k => [k, [0, 0, 0].map(() => Math.round(Math.random() * 999) / 1000)]));
Object.assign(D, {
  star(k) { const { b } = cur(); if (starGone(b, k)) return toast('Ngôi sao đã dùng ở câu trước.'); const on = !starOn(b, k); mut((b, r) => { b.rec.forEach(x => { if (b.mode === 'solo') x.star = false; else x.star[k] = false; }); if (b.mode === 'solo') r.star = on; else r.star[k] = on; }); if (on) SFX.star(); },
  open() { if (cur().r.skip) return toast('Câu này đang được bỏ qua.'); fx = { open: 1 }; turn = Math.max(0, cur().grp ? cur().d.T.findIndex(t => !t.out) : 0); const g = cur().grp; mut((b, r) => { b.phase = 'ask'; if (g) r.step = r.late ? 'talk' : r.step || 'alone'; }); SFX.open(); },
  /* a team question: alone, then talk, then the answers are locked and the names come up. The clock starts on the talk only if the class was playing with it */
  talk() { const b = S.battle, was = !T.off && T.left < T.full; mut((_, r) => r.step = 'talk'); if (T.off) return; setT(30 + 30 * R.carried(b).filter(x => x.k === 'time').length); if (was) D.pp(); },
  lock() { T.run = false; mut((b, r) => { r.step = 'lock'; named(b, r); }); SFX.lock(); },
  fixans: () => mut((_, r) => r.step = 'talk'),
  recall(k) { mut((b, r) => r.call[+k] = nameOne(b, +k, r.call[+k])); },
  put(k, x) { turn = +k; D.head(x); },
  quick() { S.quick = !S.quick; save(); draw(); },
  /* answers as the teacher enters them; typing never redraws the screen */
  typed(k, v) { const { r, grp } = cur(); if (grp) r.ans[+k] = v; else r.ans = v; save(); },
  turn(k) { turn = +k; draw(); },
  head(k) { const { b, r, grp } = cur(); if (b.phase !== 'ask' || grp && stepOf(r) !== 'talk') return; const { d } = cur(); if (grp ? d.T[turn].out : 0) return; const { q } = cur(), n = rightKeys(q).length, put = a => { if (n < 2) return a === k ? '' : k; const l = String(a || '').split(',').filter(Boolean); return (l.includes(k) ? l.filter(x => x !== k) : [...l.slice(l.length >= n ? 1 : 0), k]).sort().join(','); }; mut((b, r) => { if (!grp) r.ans = put(r.ans); else { r.ans[turn] = put(r.ans[turn]); if (r.ans[turn].split(',').length >= n && r.ans[turn]) turn = Math.max(0, [...r.ans.keys()].map(i => (turn + i) % r.ans.length).find(i => !r.ans[i] && !d.T[i].out) ?? turn); } }); },
  shut: () => mut(b => b.phase = 'boss'),
  /* only shown at 0:00, and only the teacher sets it off */
  late() { const { d } = cur(), move = bossMove(d); hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.late = true; r.move = move; r.luck = r.luck || dice(b); b.phase = 'late'; fx = bossTurn(d, 'late'); noise(fx); save(); draw(); },
  /* entered answers are marked at once and the teacher can still change any mark; with nothing entered everyone starts as right.
     Once some teams have an answer, a team without one counts as wrong. */
  reveal() {
    const { q, grp, d } = cur(), away = k => d.T[k].out; T.run = false;
    mut((b, r) => { b.phase = 'mark'; if (grp) named(b, r); const now = JSON.stringify(r.ans), any = answered(r); if (now === r.checked || !any && !r.checked) return; r.checked = now;
      if (grp) r.res = r.ans.map((a, k) => { const v = !any || away(k) || isRight(q, a) ? 1 : 0; return { s: v, t: v, f: v }; }); else r.wrong = !any || isRight(q, r.ans) ? [] : [...b.present]; }); SFX.lock();
  },
  back: () => { pick = null; mut((b, r) => { b.phase = 'ask'; if (r.step) r.step = 'talk'; }); },
  /* a team answers as one: the three shares of a round (rules.js) are right or wrong together */
  role: k => mut((b, r) => { const v = r.res[k].t ? 0 : 1; r.res[k] = { s: v, t: v, f: v }; }),
  who(id) {
    const { b, grp } = cur(); if (b.phase !== 'mark') return;
    if (pick === 'bonus') return grp && cur().d.T[+id].out ? toast('Đội này đã thua cuộc.') : D.spin(grp ? +id : id); if (grp) return; if ((cur().d.per[b.i].who[id] || {}).gone) return;
    if (pick === 'evid') { pick = null; SFX.ding(); return mut((b, r) => r.evid = r.evid.includes(id) ? r.evid.filter(x => x !== id) : [...r.evid, id]); }
    SFX.tap(); mut((b, r) => r.wrong = r.wrong.includes(id) ? r.wrong.filter(x => x !== id) : [...r.wrong, id]);
  },
  strike() {
    const { p, d: was, grp, vs } = cur(); pick = null; struck = performance.now(); hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.done = true; r.luck = r.luck || dice(b); b.phase = 'hit'; frozen = false;
    /* the boss may dodge or strike back: one chance per hero, because each strikes on its own. A corrected mark keeps it. */
    if (!r.def) r.def = grp ? b.teams.map((_, k) => R.defence(Math.random(), vs ? was.T[k].hp : was.hp, vs ? was.T[k].max : was.max)) : Object.fromEntries(b.present.map(id => [id, R.defence(Math.random(), was.hp, was.max)]));
    const d = R.derive(p, b), x = d.per[b.i], seq = []; let hp = was.hp;
    if (grp) x.forEach((y, k) => { if (!y.dmg && y.def !== 'dodge') return; const from = vs ? was.T[k].hp : hp, to = vs ? d.T[k].hp : hp = Math.max(d.hp, hp - y.dmg); seq.push({ k, y: { ...y }, from, to, max: vs ? d.T[k].max : d.max }); });
    else { const movers = b.present.map((id, i) => r.wrong.includes(id) || x.who[id].gone ? -1 : i).filter(i => i >= 0); const gift = (r.bonus || []).filter(y => y.k === 'treasure').map(y => b.present.indexOf(y.who)); if (movers.length || x.dmg) seq.push({ k: 0, movers: movers.length ? movers : gift, y: { dmg: x.dmg, star: x.star, ...(x.dmg ? {} : { def: 'dodge' }) }, from: was.hp, to: d.hp, max: d.max }); }
    if (seq.length && !vs) seq[seq.length - 1].to = d.hp; seq.forEach(z => { z.fall = z.to === 0 && z.from > 0; });
    const boon = (r.bonus || []).map(y => ({ k: y.k, i: grp ? y.who : b.present.indexOf(y.who) }));
    if (!seq.length) { if (boon.length) { fx = { boons: boon }; save(); return draw(); } save(); return endShow(); }
    fx = { seq, boons: boon }; save(); draw();
  },
  rush: () => endShow(),
  /* a team, or the class, that is out comes back when it has paid with whatever the class trades in; the teacher decides with how many hearts */
  revive(k) { const { d, grp } = cur(); ov = { t: 'revive', k: grp ? +k : k || (d.out.length === 1 ? d.out[0] : null) }; draw(); },
  revived(h) {
    const { d, b, r, grp } = cur(), ks = grp ? [ov.k] : ov.k === 'all' ? d.out : [ov.k], of = k => grp ? d.T[k] : d.st[k]; ov = null; if (!ks.every(k => of(k) && of(k).out)) return draw(); if (ks.some(k => b.i < of(k).outAt)) { draw(); return toast('Hãy về câu đang chơi rồi bấm Hồi sinh.'); }
    fx = { rise: grp ? ks : ks.map(k => b.present.indexOf(k)) }; mut((b, r) => { r.revive = [...(r.revive || []), ...ks.map(k => ({ k, h: +h, after: r.done, safe: r.late && !r.done }))]; }); SFX.heal(); cue('unlock', .8);
  },
  /* runs by itself after the blow; not a step of its own for undo, which goes back to the marking */
  counter() { if (!cur().d.pending || winding || windup(() => D.counter2(), () => S.battle && cur().d.pending)) return; D.counter2(); },
  counter2() { const { d } = cur(); if (!d.pending) return; const b = S.battle, r = b.rec[b.i]; r.shield = 'fail'; r.move = 'atk'; frozen = false; fx = bossTurn(d, 'counter'); noise(fx, true); save(); draw(); },
  final() { const { b, d, vs } = cur(); hist.push(JSON.stringify(S.battle)); S.battle.fin = true; fx = vs ? { final: 1, T: d.T.map(t => t.win && t.hp > 0 ? { hit: 1, final: 1, dmg: t.hp, was: t.hp } : {}) } : { hit: 1, final: 1, dmg: d.hp, was: d.hp }; sndStrike([].concat(b.w).filter((w, k) => !vs || d.T[k].win), { crit: true, fall: true }); downLine(); save(); draw(); },
  fix: () => { pick = null; mut((b, r) => { r.done = false; r.shield = null; b.fin = false; b.phase = 'mark'; }); },
  jump(i) { i = +i; if (i < 0 || i >= S.battle.rec.length) return; SFX.turn(); pick = null; settled(S.battle, i); if (!S.battle.rec[i].done) setT(60 + 30 * R.carried(S.battle, i).filter(x => x.k === 'time').length); mut(b => { b.i = i; b.phase = b.rec[i].done ? 'hit' : 'boss'; if (b.rec[i].done || b.rec[i].skip) return; const x = R.derive(cur().p, b).per[i], rise = (b.mode === 'solo' ? b.present.map(id => x && x.who[id] || {}) : x || []).map((y, k) => y.risen ? k : -1).filter(k => k >= 0); if (rise.length) { fx = { rise }; SFX.heal(); } }); },
  next() { const b = S.battle, n = b.rec.length; for (let k = 1; k <= n; k++) { const i = (b.i + k) % n; if (!b.rec[i].done && !b.rec[i].skip) return D.jump(i); } SFX.tap(); go(ending()); },
  skip: () => { pick = null; mut((b, r) => { r.skip = !r.skip; b.fin = false; if (r.skip) { r.done = false; r.late = false; r.shield = null; if (b.mode === 'solo') r.star = false; else r.star = r.star.map(() => false); } b.phase = 'boss'; }); toast(S.battle.rec[S.battle.i].skip ? 'Câu này không tính. Máu boss đã giảm theo.' : 'Câu này được tính lại.'); },
  undo() { if (!hist.length) return; S.battle = JSON.parse(hist.pop()); pick = null; ov = null; save(); draw(); },
  explain() { T.run = false; ov = { t: 'explain', n: 0 }; draw(); },
  layer() { ov.n++; SFX.tap(); draw(); },
  power(k) {
    const { b, p, r } = cur(); if (b.phase !== 'ask' || r.power.length || R.specialsLeft(b, +k) < 1) return; lens = true; fx = { cast: 1 };
    sndStrike([p.predator]); cue('loot', .7); mut((b, r) => r.power.push(+k));
  },
  lens() { lens = !lens; draw(); },
  pickm(k) { pick = pick === k ? null : k; draw(); },
  /* an owl may choose between two; the first one counts until the other is taken */
  spin(who) {
    const { b, d } = cur(), grp = b.mode !== 'solo', u = grp ? d.T[who] : d.st[who], full = u.hearts >= (grp ? u.most : u.max), pool = b.law === 2 ? R.pool2(b, who, full, !!b.rec[b.i].res[who].t) : R.bonusPool(b, who, full);
    const draw1 = l => l[Math.random() * l.length | 0], all = Object.keys(W.bonuses);
    pick = null; const k = draw1(pool), tr = R.traitOf(b, who), two = tr.k === 'wise' ? [k] : null; while (two && two.length < tr.x) two.push(draw1(pool.filter(x => !two.includes(x)))); ov = { t: 'spin', show: pool[0], name: grp ? b.teams[who].name : st(who).name, two, who }; let n = 0; hist.push(JSON.stringify(b)); b.rec[b.i].bonus.push({ k, who }); save(); draw();
    spinT = setInterval(() => { if (!ov || ov.t !== 'spin') return clearInterval(spinT); n++; if (n > (quick() ? 5 : 15)) { clearInterval(spinT); ov.show = k; ov.end = true; cue(two ? 'loot' : BSOUND[k] || 'loot'); } else { ov.show = all[n * 5 % all.length]; if (n === 1) SFX.spin(); } draw(); }, 90);
  },
  give() { ov = { t: 'gift' }; draw(); },
  giftnew() { ov = { t: 'gift', who: ov.who, k: ov.show, fresh: true }; draw(); },
  giftpick(w, k) { ov = { t: 'gift', who: S.battle.mode === 'solo' ? w : +w, k }; draw(); },
  giftto(to) {
    const { who, k, fresh } = ov, grp = S.battle.mode !== 'solo', t = grp ? +to : to; ov = null;
    /* one just won changes hands on its own question; undo takes both back at once */
    if (fresh) { const l = S.battle.rec[S.battle.i].bonus; Object.assign(l[l.length - 1], { who: t, from: who }); save(); draw(); } else mut(b => R.give(b, k, who, t));
    cue(BSOUND[k] || 'loot'); toast(`${grp ? S.battle.teams[t].name : short(st(t).name)} nhận ${W.bonuses[k].name}.`);
  },
  take(k) { const l = S.battle.rec[S.battle.i].bonus; if (!ov || !ov.two || !ov.two.includes(k)) return; l[l.length - 1].k = k; ov.two = null; ov.show = k; cue(BSOUND[k] || 'loot'); save(); draw(); },
  finish() { const to = ending(); to === 'result' && cur().d.over === 'lose' ? SFX.lose() : SFX.win(); go(to); },
  resume: () => go('battle'),
  /* out of the fight to the hall at any moment; the fight is kept and goes on from "Tiếp tục" on the map or the first screen */
  rest() { T.run = false; save(); go('hall'); toast(S.battle && !S.battle.saved ? 'Đã lưu trận. Muốn đánh tiếp thì mở Bản đồ, bấm Tiếp tục.' : 'Đã lưu.'); },
  commit() {
    const { b, p, d } = cur(); if (b.saved) return; const g = b.xp = gains(), ups = []; b.saved = true;
    S.cls.st.forEach(s => { const x = xpOf(s), best = bestOf(s), k = rankNo(s); s.xp = x; s.best = best; if (!g[s.id]) return; s.xp += g[s.id][0]; best[b.boss] = Math.max(best[b.boss] || 0, g[s.id][1]); if (rankNo(s) > k) ups.push(s.id); }); const l = lane(); if (d.over === 'win' || b.trip && b.mode === 'versus' && d.over && d.best.length) l.beaten[b.boss] = true;
    /* a run of its own keeps its marks and opens no level; what a student masters alone there counts for the rank, from three questions on */
    if (b.trip && b.mode === 'solo') l.marks = { ...l.marks, [b.boss]: Object.fromEntries(d.totals.map(x => [x.id, [x.right, x.total]])) };
    if (b.mode === 'solo') d.totals.forEach(x => { const s = st(x.id); if (!s) return; const old = s.rec[b.boss], ok = x.total > 0 && x.right >= Math.ceil(p.needRate * x.total - 1e-9); if (x.total && !(b.trip && x.total < 3) && !(old && old.ok && !ok)) s.rec[b.boss] = { right: x.right, total: x.total, ok }; s.dmg += x.score; if (d.mvp.includes(x.id)) s.mvp++; });
    logFight(b, d, p, Object.fromEntries(Object.entries(g).map(([id, x]) => [id, x[0]]))); save(); SFX.ding(); draw(); toast(b.mode === 'solo' ? 'Đã ghi vào bản đồ của từng em.' : 'Đã ghi kết quả của lớp.'); if (ups.length) toast(`Lên rank: ${ups.slice(0, 6).map(id => `${short(st(id).name)} ${rankOf(xpOf(st(id)))}`).join(', ')}${ups.length > 6 ? ` và ${ups.length - 6} em` : ''}.`);
  },
  leave(to) { if (!S.battle.saved && !sure('leave', 'Kết quả chưa được ghi, trận này sẽ mất.')) return; S.battle = null; hist = []; enter(to || 'map'); },
  again() { if (!S.battle.saved && !sure('again', 'Kết quả chưa được ghi, trận này sẽ mất.')) return; const id = S.battle.boss; S.battle = null; enter('prep', id); }
});
