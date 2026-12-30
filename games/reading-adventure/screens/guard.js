/* Fights under the rules of the upgrade (b.law === 2, see match in rules.js): the guardian of a road and the bosses, always teams.
   Loaded after battle.js: what differs is here, everything else is the older battle screen.
   New in S.battle: id, kind, key (the guardian's test), cfg (numbers copied at the start), who: { team: { cap, duty: { student: [parts] } } }, items: { team: [tools left] }, plan: [{ i, k, s }] role spells.
   New in a question: lk { team: answer is final }, mode { team: ans|none|free }, set { team: marked by the teacher }, help [teams], hints [{ k, item, open }], shieldFor [teams] */
const law2 = () => !!S.battle && S.battle.law === 2, CFG = CURR.config, TUNE = { secs: CFG.clock.totalSeconds, cap: CFG.combat.dodgeCapPercent, spells: 0 /* the role spells are off unless the teacher turns them on (Tino, 2026-12-30: fewer words) */ };
const tune = () => ({ ...TUNE, ...(S.tune || {}) });
/* ---------- duties: a team of three or four joins some of them; the captain is always the first of the team ---------- */
const DUTY = { 1: [['cap', 'tank', 'fight', 'sup', 'mage']], 2: [['cap', 'tank', 'fight'], ['sup', 'mage']], 3: [['cap', 'tank'], ['sup', 'mage'], ['fight']], 4: [['cap', 'tank'], ['sup'], ['fight'], ['mage']], 5: [['cap'], ['sup'], ['tank'], ['fight'], ['mage']] };
function dutiesFor(ids) {
  const n = ids.length, sets = n > 5 ? [...DUTY[5], ['scout'], ...Array.from({ length: n - 6 }, () => ['sup'])] : DUTY[n] || [], free = sets.slice(1).map(x => [...x]), out = { [ids[0]]: [...(sets[0] || ['cap'])] }, rest = ids.slice(1);
  /* first those whose own part is still free, then the others in order */
  rest.forEach(id => { const p = (st(id) || {}).part, i = free.findIndex(x => x.includes(p)); if (p && i >= 0) out[id] = free.splice(i, 1)[0]; }); rest.forEach(id => { if (!out[id]) out[id] = free.shift() || ['sup']; }); return out;
}
/* who holds a duty for this question, a role spell included. The team's captain never changes through a spell */
function dutyNow(b, k, i = b.i) { const d = SAVE.copy((b.who[k] || {}).duty || {}), z = (b.plan || []).find(x => x.i === i && x.k === k), swap = z && SPELL.spells[z.s].swap; if (swap) Object.keys(d).forEach(id => { d[id] = d[id].map(p => swap[p] || p); }); if (swap && !swap.sup && swap.fight === 'sup') { const f = Object.keys(b.who[k].duty).find(id => b.who[k].duty[id].includes('fight')), s = Object.keys(b.who[k].duty).find(id => b.who[k].duty[id].includes('sup')); if (f && s && f !== s) { d[s] = [...b.who[k].duty[s], 'fight']; d[f] = b.who[k].duty[f].filter(p => p !== 'fight'); } } return d; }
const holderOf = (b, k, part, i) => { const d = i === null ? b.who[k].duty : dutyNow(b, k, i), id = Object.keys(d).find(x => d[x].includes(part)); return id && st(id) ? st(id) : null; };
const partWords = l => l.map(p => SPELL.roles[p][0]).join(', '), spellNow = b => (b.plan || []).find(x => x.i === b.i);
const canSpell = p => (s, i) => { const need = SPELL.spells[s].need, q = p.questions[i]; return !need || need === 'trap' && q.traps.length > 0 || need === 'options' && !!KD(p, q).own && q.traps.length > 0 || need === 'wrongwhy' && !!q.wrongwhy; };
/* ---------- the tools: a hint, never the answer. '' means this question has none ---------- */
function hintOf(b, p, q, item) {
  const one = [].concat(q.hl)[0], secs = secsOf(p, q), sec = secs.find(k => p.passage[k].some(t => t.includes(one))) || secs[0], pair = (q.para || []).find(x => ![q.a, ...(q.also || [])].some(a => plain(x[1]).includes(plain(a)) && KD(p, q).gap));
  if (item === 'torch') return secs.length > 1 ? `Đọc kỹ ${secName(sec).toLowerCase()}.` : (t => { const l = RD.sentences(t), i = l.findIndex(s => s.includes(one)); return l.length > 2 && i >= 0 ? `Tìm ở ${i < l.length / 2 ? 'nửa đầu' : 'nửa sau'} của đoạn.` : ''; })(p.passage[sec].join(' '));
  if (item === 'lens') { const l = RD.sentences(p.passage[sec].join(' ')), i = l.findIndex(s => s.includes(one)); return i < 0 || l.length < 4 ? '' : `Chỉ cần đọc từ “${esc(l[Math.max(0, i - 1)].split(' ').slice(0, 5).join(' '))}…”, khoảng ${Math.min(3, l.length)} câu.`; }
  if (item === 'compass') return pair ? `Tìm chỗ nói về “${esc(pair[0])}”.` : ''; return pair ? `“${esc(pair[0])}” trong bài được nói khác đi: “${esc(pair[1])}”.` : '';
}
/* ---------- starting ---------- */
const kindName = { guardian: 'Thủ vệ', boss: 'Boss', region: 'Chúa vùng', final: 'Boss cuối' };
function begin2({ id, kind, mode, pack, key }) {
  if (S.scope === 'self') pack = RD.selfFind(pack);
  const teams = teamsNow(), n = teams.length; if (n < 1 || !teams.some(t => t.all.length)) return toast('Cần ít nhất một em có mặt.'); if (n < 2 && mode === 'versus') return toast('Thi đua cần ít nhất hai đội có người.');
  const ses = session(), p = pack, w = weaponOf(id), t = tune(), cfg = { cap: Math.min(25, t.cap), dodge: Math.min(t.cap, CFG.combat.suggestedDodgePercent[kind]), spins: CFG.combat.maxBonusPerTeamPerQuestion, secs: t.secs, think: CFG.clock.thinkWithinTotalSeconds, xp: CFG.xp[kind], ver: CFG.version };
  const items = Object.fromEntries(teams.map((t, k) => [k, kind === 'guardian' ? [] : [...((prep && prep.items || {})[t.k] || ['lens', 'compass'])]]));
  opened = {}; S.pack = { ...p, quests: [], tent: null };
  S.battle = { v: 3, law: 2, id: newId('f'), sess: ses.id, boss: id, kind, key, trip: kind === 'guardian' ? null : S.trip || null, lv: S.level, mode, present: teams.flatMap(t => t.all), teams: teams.map(t => ({ name: t.name, ids: { f: t.all.slice(0, 1), t: t.all.slice(1), s: [] } })), who: Object.fromEntries(teams.map((t, k) => [k, { cap: t.all[0], duty: dutiesFor(t.all) }])),
    sp: Object.fromEntries(teams.map((t, k) => [k, t.sp])), rk: Object.fromEntries(teams.map((t, k) => [k, teamRank(t.all)])), w: teams.map(() => w), cfg, items, i: 0, phase: 'boss', fin: false, saved: false,
    plan: kind === 'guardian' ? [] : R.planSpells(p.questions.length, teams.map((_, k) => k).filter(k => teams[k].all.length > 2), Object.keys(SPELL.spells), t.spells, Math.random, canSpell(p)),
    rec: p.questions.map(() => ({ done: false, skip: false, bonus: [], shield: null, move: 'atk', late: false, power: [], res: teams.map(() => ({ s: 0, t: 0, f: 0 })), star: teams.map(() => false), ans: teams.map(() => ''), def: null, lk: {}, mode: {}, set: {}, help: [], hints: [] })) };
  hist = []; setT(cfg.secs); SFX.intro(); go('battle');
}
D.start = id => { if (!hasWeapon(id)) return enter('route', id); const p = packOf(id); if (prep.mode === 'solo' || !prep.mode) prep.mode = 'team'; S.trip || (S.last = null); begin2({ id, kind: id === 'final' ? 'final' : isLord(boss(id)) ? 'region' : 'boss', mode: prep.mode, pack: p }); };
const gatePack = key => { const c = contentOf(key), k = key + '#' + c.rev; return built[k] || (built[k] = { ...RD.build(c.body, c.body.secs, { title: c.body.title }), predator: weaponOf(key.split('~')[1]), good: [weaponOf(key.split('~')[1])] }); };
/* the guardian: teams as they stand, no weapon needed */
D.gate = (id, key) => { key = key && key.includes('@') ? key : gateKey(id); if (!contentOf(key)) return toast('Mức này chưa có đề thủ vệ.'); if (!mayPlay(key)) return toast('Đề thủ vệ còn là bản nháp.'); if (!key || stateAt(id, G) === 'shut' && !S.sand) return toast(missing(id, G)); pickN[id] = G; prep = null; begin2({ id, kind: 'guardian', mode: 'team', pack: gatePack(key), key }); };

/* ---------- on screen ---------- */
const guardFoe = b => b.kind === 'guardian' && A.has('guard/' + boss(b.boss).zone) ? 'guard/' + boss(b.boss).zone : null, foeName = b => b.kind === 'guardian' ? 'Thủ vệ ' + zoneName(boss(b.boss).zone) : boss(b.boss).name;
const howOf = (r, k) => r.mode[k] || 'ans', teamIn = (r, k) => howOf(r, k) !== 'ans' || (S.show === 'two' ? plain(r.ans[k]) !== '' || !!r.lk[k] && TV : !!r.lk[k]), missingT = (b, r) => b.teams.map((_, k) => k).filter(k => !teamIn(r, k));
/* one press per team says its answer is final; the answer itself stays on the team's paper */
const lockRow = ({ b, r }) => `<div class="answers lk5" style="--n:${b.teams.length}">${b.teams.map((t, k) => { const m = howOf(r, k), on = teamIn(r, k); return `<div class="${on ? 'on' : ''}">${btn('lk:' + k, `<span class="flag t${k}">${k + 1}</span><span class="an">${esc(t.name)}</span><b>${m === 'none' ? 'Không trả lời' : m === 'free' ? 'Miễn' : on ? 'Đã chốt' : ''}</b>`, on ? 'on' : '', `aria-pressed="${on}"`)}<span class="mn">${btn('more:' + k, '⋯', '', `aria-label="Thêm cho ${esc(t.name)}"`)}</span></div>`; }).join('')}</div>`;
/* the teacher's own window: the answers are typed here and never reach the TV before they are opened */
const entry2 = c => { const { b, p, q, r } = c, K = KD(p, q), ks = Object.keys(RD.options(p, q)), used = usedHeads(b, p), say = k => ({ TRUE: 'T', FALSE: 'F', YES: 'Y', NO: 'N', 'NOT GIVEN': 'NG' }[k] || k);
  return `<div class="side tonly"><h3>Đáp án các đội</h3><div class="qgrid">${b.teams.map((t, k) => { const m = howOf(r, k); return `<div class="${teamIn(r, k) ? 'inn' : ''}"><b><span class="flag t${k}">${k + 1}</span>${esc(t.name)}<span class="mn">${btn(`md:${k}:none`, 'Bỏ', m === 'none' ? 'on' : '')}${btn(`md:${k}:free`, 'Miễn', m === 'free' ? 'on' : '')}${b.items[k].length ? btn('tools:' + k, `Đồ ${b.items[k].length}`) : ''}</span></b>${m !== 'ans' ? '' : K.gap ? ansBox(k, r.ans[k], 'Đáp án của ' + t.name) : `<div class="qk" style="--n:${Math.min(8, ks.length)}">${ks.map(x => btn(`put:${k}:${x}`, say(x), holds(r.ans[k], x) ? 'on' : '')).join('')}</div>${used.includes(r.ans[k]) ? '<small class="warn">Heading này đã dùng ở câu trước.</small>' : ''}`}</div>`; }).join('')}</div><p class="keyn"><small>Chỉ cửa sổ này thấy</small>Đáp án: <b>${esc(K.gap ? [q.a, ...(q.also || [])].join(' / ') : q.a)}</b></p></div>`; };
/* after the answer is open: every team is marked, whoever explained well is rewarded */
const marks2 = c => { const { b, r } = c, asked = k => r.call && st(r.call[k]); return `<div class="side mk2"><h3>${b.teams.every((_, k) => r.set[k]) ? 'Mời giải thích' : 'Đội nào đúng?'}</h3>${S.show === 'two' ? '' : `<div class="row">${btn('allok', 'Tất cả đúng')}</div>`}<div class="mrows">${b.teams.map((t, k) => { const m = howOf(r, k), won = (r.bonus || []).filter(y => (y.from ?? y.who) === k), s = asked(k); return `<div class="${r.set[k] ? r.res[k].t ? 'good' : 'bad' : ''}"><p><span class="flag t${k}">${k + 1}</span><b>${esc(t.name)}</b>${plain(r.ans[k]) ? `<small>${esc(r.ans[k])}</small>` : ''}${relics(won.map(y => y.k))}</p><p class="mb">${m === 'free' ? '<em>Miễn câu này</em>' : m === 'none' ? '<em>Không trả lời</em>' : btn(`mk:${k}:1`, 'Đúng', r.set[k] && r.res[k].t ? 'on ok' : '', `aria-pressed="${!!(r.set[k] && r.res[k].t)}"`) + btn(`mk:${k}:0`, 'Sai', r.set[k] && !r.res[k].t ? 'on no' : '', `aria-pressed="${!!(r.set[k] && !r.res[k].t)}"`)}</p><p class="mb">${s ? btn('recall:' + k, 'Mời ' + esc(brief(s.name)), 'mini', 'title="Đổi người"') : ''}${b.kind !== 'guardian' && R.spinsLeft(b, k) > 0 ? btn('praise2:' + k, 'Quay bonus', 'gold mini', 'title="Đội giải thích hay"') : ''}${s ? btn('xp1:' + s.id, '+XP', 'mini') : ''}${wallOf(b, k) ? r.shieldFor && r.shieldFor.includes(k) ? '<em>Có khiên</em>' : btn('wall:' + k, 'Gọi đúng bẫy', 'mini') : ''}</p></div>`; }).join('')}</div></div>`; };
const wallOf = (b, k) => { const z = spellNow(b); return z && z.k === k && z.s === 'wall'; };
/* the spell of the boss, said before the question with the names of those who take over */
function spellCard({ b, p }) {
  const z = spellNow(b), out = []; if (z) { const X = SPELL.spells[z.s], d = b.who[z.k].duty, now = dutyNow(b, z.k), moved = Object.keys(now).filter(id => st(id) && now[id].join() !== (d[id] || []).join()), least = X.least && nameOne(b, z.k); out.push(`<div class="spell"><b>${b.teams[z.k].name}: ${X.name}</b><p>${X.t}</p>${moved.length ? `<p class="mv">${moved.map(id => `<span>${esc(brief(st(id).name))}: ${partWords(now[id])}</span>`).join('')}</p>` : ''}${least && st(least) ? `<p class="mv"><span>${esc(brief(st(least).name))} bảo vệ kết quả</span></p>` : ''}<small>${X.alt} Hết câu tự trở lại như cũ.</small><p class="row">${btn('spellnew', 'Đổi chiêu', 'mini')}${btn('spelloff', 'Huỷ chiêu', 'mini')}</p></div>`); }
  return out.join('');
}
function acts2(c, f) {
  const { b, p, r, d, q } = c; if (f.seq) return btn('rush', 'Lướt nhanh');
  if (b.phase === 'boss') return (inHands().length ? btn('give', 'Tặng bonus', 'gold') : '') + btn('praise', 'Thưởng cá nhân', 'gold') + (d.T.some(t => t.down) ? btn('revive', 'Hồi sinh', 'gold') : '') + btn('open', 'Mở câu hỏi', 'go');
  if (b.phase === 'ask') { const l = missingT(b, r); return btn('shut', 'Cất phiếu') + (r.step === 'lock' ? btn('fixans', 'Cho sửa lại') + btn('reveal', 'Mở đáp án', 'go') : (S.show === 'two' ? '' : btn('lkall', 'Tất cả đã chốt')) + btn('lock', l.length ? `Còn ${l.length} đội` : 'Khoá, mời giải thích', 'go')); }
  if (b.phase === 'mark') return btn('back', 'Che đáp án') + btn('praise', 'Thưởng cá nhân', 'gold') + btn('strike', b.kind === 'guardian' ? 'Tính câu này' : 'Tung đòn', 'go');
  const pend = d.pending, fix = btn('fix', 'Sửa kết quả'); if (pend) return fix; const blow = !d.left && !b.fin && (b.mode === 'versus' ? d.T.some(t => t.win && t.hp > 0) : d.win && d.hp > 0);
  return fix + btn('praise', 'Thưởng cá nhân', 'gold') + (d.left ? btn('next', 'Tiếp tục trận', 'go') : blow ? btn('final', b.kind === 'guardian' ? 'Thủ vệ nhường đường' : 'Đòn kết thúc', 'go') : (!d.win && b.kind !== 'guardian' && d.n ? btn('passby', 'Cho qua') : '') + btn('finish', 'Xem kết quả', 'go'));
}
function news2({ b, r, d, vs }) {
  if (showing || fx && fx.seq) return ''; if (r.skip) return 'Câu này được bỏ qua, không tính cho đội nào.'; if (b.phase === 'boss') return d.waiting ? 'Boss đang chờ đòn kết thúc. Làm nốt các câu còn lại.' : d.alldown ? 'Mọi đội đang chờ hồi sinh. Bài làm vẫn được tính.' : '';
  if (b.phase !== 'hit' || d.pending) return ''; if (d.left) return d.waiting ? 'Boss chờ đòn kết thúc!' : ''; if (vs || b.fin) return '';
  return d.win ? b.pass ? 'Thầy cô cho qua.' : d.byBonus ? `Đúng ${d.c}/${d.n}, phá được nhờ ${d.B} điểm bonus chiến đấu!` : `Đúng ${d.c}/${d.n}. Tung đòn kết thúc!` : d.sealed ? `Cần phá phong ấn: thiếu ${d.need} lượt đúng.` : b.kind === 'guardian' ? `Đúng ${d.c}/${d.n}, chưa tới ${CFG.learning.guardianPercent}%.` : `Đúng ${d.c}/${d.n}, còn thiếu ${d.need} lượt đúng.`;
}
const hintLine = ({ b, r }) => (r.hints || []).filter(h => h.open).map(h => `<p class="tip"><b>${SPELL.items[h.item].name}, ${b.teams[h.k].name}:</b> ${h.t}</p>`).join('');

/* ---------- actions that differ ---------- */
const old2 = Object.fromEntries(['open', 'lock', 'talk', 'fixans', 'reveal', 'strike', 'revive', 'revived', 'head', 'spin', 'commit', 'late', 'leave', 'again', 'jump', 'back', 'fix'].map(k => [k, D[k]])), by2 = (k, f) => { D[k] = (...a) => law2() ? f(...a) : old2[k] && old2[k](...a); };
by2('open', () => { if (cur().r.skip) return toast('Câu này đang được bỏ qua.'); const { b, r } = cur(); fx = { open: 1 }; turn = 0; const new1 = !r.step; mut((b, r) => { b.phase = 'ask'; r.step = r.step || 'talk'; }); SFX.open(); if (new1) { setT((b.cfg.secs || 60) + 30 * R.carried(b).filter(x => x.k === 'time').length); D.pp(); } });
by2('lock', () => { const { b, r } = cur(), l = missingT(b, r); if (l.length) return toast(`Chưa có bài của ${l.map(k => b.teams[k].name).join(', ')}.`); T.run = false; mut((b, r) => { r.step = 'lock'; named(b, r); const z = spellNow(b); if (z && SPELL.spells[z.s].least) r.call[z.k] = nameOne(b, z.k); }); SFX.lock(); });
by2('fixans', () => mut((_, r) => r.step = 'talk'));
by2('back', () => { pick = null; mut((b, r) => { b.phase = 'ask'; r.step = 'lock'; }); });
by2('late', () => { });
by2('reveal', () => {
  const { b, r, q, p } = cur(), l = missingT(b, r); if (l.length) return toast(`Chưa có bài của ${l.map(k => b.teams[k].name).join(', ')}.`); T.run = false;
  mut((b, r) => { b.phase = 'mark'; r.step = 'lock'; named(b, r); if (r.seen) return; r.seen = true; b.teams.forEach((_, k) => { const m = howOf(r, k), v = m === 'ans' && S.show === 'two' && RD.grade(p, q, r.ans[k]).ok ? 1 : 0; if (m !== 'ans' || S.show === 'two') { r.set[k] = true; r.res[k] = { s: v, t: v, f: v }; } }); }); SFX.lock();
});
by2('strike', () => { const { b, r } = cur(), l = b.teams.map((_, k) => k).filter(k => !r.set[k] && howOf(r, k) === 'ans'); if (l.length) return toast(`Chấm đúng hoặc sai cho ${l.map(k => b.teams[k].name).join(', ')} trước.`); if (!r.def) { const was = cur().d; mutQuiet((b, r) => r.def = b.teams.map((_, k) => R.defence2(Math.random(), b.kind === 'guardian' ? { dodge: 0 } : b.cfg, b.mode === 'versus' ? was.T[k].hp : was.hp, b.mode === 'versus' ? was.T[k].max : was.max, was.T[k].dodged))); } old2.strike(); });
const mutQuiet = f => f(S.battle, S.battle.rec[S.battle.i]);
by2('jump', i => { old2.jump(i); if (law2() && !S.battle.rec[S.battle.i].done && !S.battle.rec[S.battle.i].step) setT(S.battle.cfg.secs || 60); });
by2('spin', who => { const { b } = cur(); if (R.spinsLeft(b, +who) < 1) return toast('Mỗi đội quay một lần trong một câu.'); old2.spin(+who); });
by2('revive', k => { const { d } = cur(), l = d.T.map((t, i) => i).filter(i => d.T[i].down); if (!l.length) return; ov = { t: 'rise', k: k !== undefined && k !== '' ? +k : l[0], task: 'find' }; draw(); });
by2('commit', () => {
  const { b, p, d } = cur(); if (b.saved) return; if (!d.over || d.over === 'none') return toast('Chưa có câu nào được tính.'); b.saved = true; const teams = b.teams.map((t, k) => ({ all: Object.values(t.ids).flat(), k })), guard = b.kind === 'guardian', win = b.mode === 'versus' ? d.win : d.over === 'win', real = win && !b.pass, now = Date.now(); let paid = [];
  /* only a first, marked answer without a tool says something about a skill */
  p.questions.forEach((q, i) => { const r = b.rec[i]; if (q.skill && r.done && !r.skip && !(guard && gateWas(b))) S.seenSk = [...S.seenSk, ...b.teams.map((_, k) => ({ sk: q.skill, ok: !!r.res[k].t, t: now, from: guard ? 'g' : 'b' })).filter((_, k) => howOf(r, k) !== 'free')].slice(-800); });
  const node = guard ? G : 'boss', key = b.trip ? { id: 'trip', x: b.trip + '|' + b.boss } : { id: b.boss, x: node };
  const ups = rankUps(() => { if (real) paid = pay(b.kind, key.id, key.x, teams.filter(t => (b.mode !== 'versus' || d.T[t.k].win) && d.T[t.k].n > 0), b.cfg.xp, foeName(b)); });
  b.paid = paid.map(e => e.id); b.xp = Object.fromEntries(b.present.map(id => [id, [paid.reduce((a, e) => a + LEARN.gainOf(e, id), 0), 0]]).filter(x => x[1][0]));
  if (guard) { const w = wayOf(b.boss), g = w.gate = { tries: 0, used: [], ...w.gate }, was = hasWeapon(b.boss); g.again = g.used.includes(b.key); g.tries++; g.used = [...new Set([...g.used, b.key])]; g.last = [d.c, d.n]; g.at = now; if (!['ok', 'legacy'].includes(g.s)) g.s = win ? 'ok' : 'fail'; g.pay = [...(g.pay || []), ...b.paid]; b.awake = !was && LEARN.weapon(b.boss, w) === 'real'; S.probed = { ...S.probed, [b.key.replace(/^gate2@/, '')]: (S.probed[b.key.replace(/^gate2@/, '')] || 0) + 1 }; }
  else if (win) lane().beaten[b.boss] = true;
  if (S.sess) S.sess.got = [...S.sess.got, [b.boss, guard ? G : b.boss, win ? 'ok' : 'review']];
  S.log.unshift({ t: now, boss: b.boss, mode: b.mode, kind: b.kind, win, pass: !!b.pass, c: d.c, n: d.n, B: d.B, xp: Object.fromEntries(Object.entries(b.xp).map(([id, x]) => [id, x[0]])), ...(b.trip ? { trip: p.paper } : {}), teams: b.teams.map((t, k) => ({ name: t.name, ids: Object.values(t.ids).flat(), cap: b.who[k].cap, score: d.T[k].score, c: d.T[k].c, n: d.T[k].n, help: d.T[k].help, broke: d.T[k].broke, up: d.T[k].up })), best: b.mode === 'versus' ? d.best : win ? b.teams.map((_, k) => k) : [] }); S.log.length = Math.min(S.log.length, 60);
  save(); SFX.ding(); draw(); toast(`Đã ghi kết quả của lớp.${paid.length ? '' : real ? ' Chặng này đã nhận thưởng lần đầu rồi.' : ''}${ups.length ? ` ${ups.length} em lên rank.` : ''}`);
});
const gateWas = b => (((S.ways[b.boss] || {}).gate || {}).used || []).includes(b.key);
by2('leave', to => { const b = S.battle; if (!b.saved && !sure('leave', 'Kết quả chưa được ghi, trận này sẽ mất.')) return; const end = !to && b.kind !== 'guardian' && endOf(); S.battle = null; S.pack = null; hist = []; if (b.kind === 'guardian') { pickN[b.boss] = undefined; return b.awake ? awaken(b.boss) : go('route', b.boss); } end ? go(...end) : to || !S.trip ? enter(to || 'map') : go('trip', S.trip); });
by2('again', () => { const b = S.battle; if (!b.saved && !sure('again', 'Kết quả chưa được ghi, trận này sẽ mất.')) return; S.battle = null; S.pack = null; b.kind === 'guardian' ? go('route', b.boss) : enter('prep', b.boss); });
Object.assign(D, {
  lk(k) { const { b, r } = cur(); if (r.step === 'lock') return; const on = !teamIn(r, k); mut((_, r) => { r.mode = { ...r.mode, [k]: 'ans' }; r.lk = { ...r.lk, [k]: on }; }); if (on) SFX.lock(); },
  lkall: () => mut((b, r) => b.teams.forEach((_, k) => { if (howOf(r, k) === 'ans') r.lk[k] = true; })),
  md: (k, m) => mut((_, r) => { r.mode = { ...r.mode, [k]: r.mode[k] === m ? 'ans' : m }; if (r.mode[k] !== 'ans') { r.res[k] = { s: 0, t: 0, f: 0 }; r.set[k] = true; } else delete r.set[k]; }),
  mk: (k, v) => mut((_, r) => { v = +v; r.res[k] = { s: v, t: v, f: v }; r.set[k] = true; }),
  allok: () => mut((b, r) => b.teams.forEach((_, k) => { if (howOf(r, k) === 'ans') { r.res[k] = { s: 1, t: 1, f: 1 }; r.set[k] = true; } })),
  praise2: k => D.spin(+k), wall: k => { mut((_, r) => r.shieldFor = [...(r.shieldFor || []), +k]); SFX.shield(); },
  more(k) { ov = { t: 'more', k: +k }; draw(); }, mored(m) { const k = ov.k; ov = null; D.md(k, m); },
  spellnew() { const { b, p } = cur(), z = spellNow(b), l = Object.keys(SPELL.spells).filter(s => canSpell(p)(s, b.i) && !b.plan.some(x => x !== z && x.s === s)), n = l[(l.indexOf(z.s) + 1) % l.length]; mut(b => b.plan = b.plan.map(x => x.i === b.i ? { ...x, s: n } : x)); },
  spelloff: () => mut(b => b.plan = b.plan.filter(x => x.i !== b.i)),
  tools(k) { const { b } = cur(), z = spellNow(b); if (z && z.k === +k && SPELL.spells[z.s].noitem) return toast('Màn đêm: câu này đội tạm không dùng đồ.'); ov = { t: 'tools', k: +k }; draw(); },
  /* in a joint fight a hint on the screen helps everybody and is noted for everybody; in a contest it stays with the team only if the teacher has a window of their own */
  tool(item, open) { const { b, p, q } = cur(), k = ov.k, t = hintOf(b, p, q, item); if (!t) return; const all = open === '1'; ov = all ? null : { ...ov, said: t, item }; mut((b, r) => { b.items[k] = b.items[k].filter((x, i) => i !== b.items[k].indexOf(item)); r.hints = [...(r.hints || []), { k, item, t, open: all }]; r.help = [...new Set([...(r.help || []), ...(all ? b.teams.map((_, i) => i) : [k])])]; }); SFX.loot(); },
  taskpick(t) { const e = $('#taskown'); ov.own = e ? e.value : ''; ov.task = t; draw(); },
  rise(h) { const { d } = cur(), k = ov.k, e = $('#taskown'), own = e ? e.value.trim() : ''; if (!d.T[k].down) { ov = null; return draw(); } const task = own || SPELL.tasks[ov.task]; ov = null; fx = { rise: [k] }; mut((_, r) => r.revive = [...(r.revive || []), { k, h: +h, after: r.done, task }]); SFX.heal(); cue('unlock', .8); },
  passby() { if (!sure('passby', 'Cho lớp qua dù chưa đủ lượt đúng? Kết quả vẫn ghi đúng như thật, không phát XP hạ boss.')) return; mut(b => b.pass = true); },
  resplit() { if (S.battle && !sure('resplit', 'Bỏ trận dở này và đánh lại với đội mới?')) return; const id = S.battle.boss, g = S.battle.kind === 'guardian'; S.battle = null; S.pack = null; g ? go('route', id) : enter('prep', id); }
});
/* a hand-made reward: one press is one intention with an id of its own, so a repeated click or a reload never pays twice */
Object.assign(D, {
  praise() { ov = { t: 'praise' }; draw(); }, xp1(id) { ov = { t: 'praise', id, eid: newId('h') }; draw(); }, praiseto(id) { ov = { t: 'praise', id, eid: newId('h') }; draw(); },
  xpgive(x) { const { id, eid } = ov, e = $('#xpwhy'), n = $('#xpn'), v = x === 'n' ? Math.round(+n.value) : +x; if (!(v > 0 && v <= 100)) return toast('Nhập từ 1 đến 100 XP.'); let done; const ups = rankUps(() => done = LEARN.award(S.ledger, { id: eid, t: Date.now(), k: 'hand', ids: [id], x: v, why: e ? e.value.trim().slice(0, 80) : '' })); if (!done) return; ov = { t: 'praise', last: eid }; SFX.ding(); save(); draw(); toast(`${st(id).name} +${v} XP.${ups.length ? ' Lên rank ' + rankOf(xpOf(st(id))) + '!' : ''}`); },
  xpundo(id) { if (LEARN.undo(S.ledger, id, Date.now())) { save(); draw(); toast('Đã hoàn tác, chỉ em này đổi điểm.'); } }
});
Object.assign(O, {
more() { const { b, r } = cur(), k = ov.k, m = howOf(r, k); return `<h2>${esc(b.teams[k].name)}</h2><div class="row">${btn('mored:none', 'Không trả lời', m === 'none' ? 'on' : '')}${btn('mored:free', 'Miễn câu này', m === 'free' ? 'on' : '')}${b.items[k].length ? btn('tools:' + k, `Dùng đồ (${b.items[k].length})`, 'gold') : ''}</div><div class="row">${btn('close', 'Đóng')}</div>`; },
  tools() { const { b, p, q } = cur(), k = ov.k, vs = b.mode === 'versus', two = S.show === 'two'; if (ov.said) return `<h2>${SPELL.items[ov.item].name}</h2><p class="big2">${ov.said}</p><p>Nói nhỏ cho ${esc(b.teams[k].name)}. Màn TV không hiện.</p><div class="row">${btn('close', 'Xong', 'go')}</div>`;
    return `<h2>${esc(b.teams[k].name)} dùng đồ</h2>${vs && !two ? '<p class="warn">Chỉ có một màn hình, nên gợi ý sẽ thành trợ giúp chung cho mọi đội.</p>' : !vs ? '<p>Gợi ý hiện lên màn hình, ghi là có trợ giúp cho mọi đội.</p>' : ''}<div class="whos gifts">${[...new Set(b.items[k])].map(x => { const t = hintOf(b, p, q, x); return btn(`tool:${x}:${vs && two ? 0 : 1}`, `<b>${SPELL.items[x].name}</b><small>${t ? SPELL.items[x].t : 'Câu này chưa có gợi ý đã duyệt'}</small>`, '', t ? '' : 'disabled'); }).join('')}</div><div class="row">${btn('close', 'Để sau')}</div>`; },
  rise() { const { b, d } = cur(), k = ov.k, m = d.T[k].most; return `<h2>Hồi sinh ${esc(b.teams[k].name)}</h2><p>Chọn nhiệm vụ. Đội làm xong thì thầy cô bấm số tim.</p><div class="tasks">${Object.entries(SPELL.tasks).map(([x, t]) => btn('taskpick:' + x, t, ov.task === x ? 'on' : '', `aria-pressed="${ov.task === x}"`)).join('')}<input id="taskown" value="${esc(ov.own || '')}" placeholder="Hoặc nhập nhiệm vụ khác" aria-label="Nhiệm vụ khác" maxlength="120"></div><div class="row">${btn('close', 'Để sau')}${[...new Set([1, Math.ceil(m / 2), m])].map(h => btn('rise:' + h, `<span class="hearts">${A.heart(true).repeat(h)}</span><small>${h} tim</small>`, 'hpick')).join('')}</div>`; },
  praise() {
    const gone = LEARN.undone(S.ledger), l = S.ledger.filter(e => e.k === 'hand' && !gone.has(e.id)).slice(-4).reverse(), s = ov.id && st(ov.id), few = [...S.cls.st].sort((a, b) => S.ledger.filter(e => e.k === 'hand' && e.ids.includes(a.id)).length - S.ledger.filter(e => e.k === 'hand' && e.ids.includes(b.id)).length);
    if (s) return `<h2>Thưởng ${esc(s.name)}</h2><input id="xpwhy" placeholder="Lý do, không bắt buộc" aria-label="Lý do" maxlength="80"><div class="row">${CFG.xp.manualAwards.map(x => btn('xpgive:' + x, `+${x} XP`, 'go')).join('')}<input id="xpn" type="number" min="1" max="100" value="20" aria-label="Mức khác">${btn('xpgive:n', 'Cộng mức này')}</div><div class="row">${btn('praise', 'Chọn em khác')}${btn('close', 'Đóng')}</div>`;
    return `<h2>Thưởng riêng một em</h2><div class="whos">${few.map(x => btn('praiseto:' + x.id, `${heroImg(x, 60)}<span>${esc(brief(x.name))}</span>`)).join('')}</div>${l.length ? `<div class="lastx">${l.map(e => `<p>${esc((st(e.ids[0]) || { name: '?' }).name)} +${e.x} XP${e.why ? `, ${esc(e.why)}` : ''} ${btn('xpundo:' + e.id, 'Hoàn tác', 'mini')}</p>`).join('')}</div>` : ''}<div class="row">${btn('close', 'Đóng', 'go')}</div>`;
  }
});
/* ---------- the result: what was read, apart from the numbers of the game ---------- */
function result2() {
  const { b, p, d, vs } = cur(), guard = b.kind === 'guardian', done = !!d.over && d.over !== 'none', win = d.win && done, champs = vs ? d.best : [], tied = champs.length > 1;
  const title = d.over === 'none' ? 'Chưa có câu nào được tính' : !done ? 'Dừng giữa trận' : guard ? win ? 'Qua thủ vệ!' : 'Chưa qua thủ vệ' : vs ? win ? tied ? 'Đồng hạng nhất!' : `${b.teams[champs[0]].name} thắng!` : 'Chưa đội nào hạ được boss' : win ? b.pass ? 'Thầy cô cho qua' : 'Hạ được boss!' : 'Boss vẫn đứng vững';
  const rate = t => t.n ? t.c / t.n : 0, order = b.teams.map((t, k) => ({ t, k, ...d.T[k] })).sort((x, y) => (vs ? y.win - x.win : 0) || (vs ? 0 : rate(y) - rate(x)) || (vs ? y.score - x.score || y.hearts - x.hearts : 0)), same = (x, y) => x && y && (vs ? x.win === y.win && x.score === y.score && x.hearts === y.hearts : rate(x) === rate(y)); let place = 0;
  const say = d.n ? `Cả lớp đúng <b>${Math.round(d.c / d.n * 100)}%</b>, ${d.c}/${d.n} lượt${d.byBonus && !vs ? `, thắng nhờ thêm ${d.B} điểm bonus chiến đấu` : ''}.` : '';
  const xp = b.saved && Object.keys(b.xp || {}).length ? `<p>Mỗi em +${b.cfg.xp} XP</p>` : '';
  return `${scene(b.boss)}<div class="result"><div class="l"><h1>${title}</h1>${win ? `<div class="podium">${A.liveHero(capHero(b, vs ? champs[0] : 0), 170, rankOf(xpOf(captain(b.teams[vs ? champs[0] : 0]) || S.cls.st[0])), 'cheer')}</div>` : guard ? `<div class="mbig">${guardLive(b.boss, 260)}</div>` : A.boss(b.boss, 220)}
    <p>${say}</p>${done && !win && d.need && !vs ? `<p>Còn thiếu ${d.need} lượt đúng.</p>` : ''}${xp}
    <div class="row" style="justify-content:center">${b.saved ? btn('go:recap', 'Chốt bài', 'go') + btn('leave', b.awake ? 'Mở vũ khí' : guard ? 'Về đường đi' : home().label, b.awake ? 'go' : '') : `${done ? btn('commit', 'Ghi kết quả', 'go') : ''}${btn('resume', 'Quay lại trận')}`}${btn('again', guard ? 'Ôn rồi thử lại' : 'Đánh lại')}</div></div>
    <div class="panel r2"><table class="tb"><tr><th></th><th>Đội</th><th>Câu đúng</th><th>Sát thương</th><th>Tim</th></tr>${order.map((x, i) => { if (!same(order[i - 1], x)) place = i + 1; return `<tr class="${champs.includes(x.k) || !vs && win ? 'm' : ''}"><td>${place}</td><td><span class="flag t${x.k}">${x.k + 1}</span> <b>${esc(x.t.name)}</b>${vs && x.win ? ' <small>hạ boss</small>' : ''}</td><td>${x.c}/${x.n}</td><td>${x.score}</td><td>${hearts(x.hearts, x.most)}</td></tr>`; }).join('')}</table>
    ${weakBox(b.boss)}</div></div>`;
}
