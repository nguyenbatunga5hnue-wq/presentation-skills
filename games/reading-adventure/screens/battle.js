/* Boss battle. Each question goes
     boss  the arena, the boss in the middle; hope star
     ask   the reading comes up over the arena, large, with the question under it; answers are entered, a weapon's power can be used
     late  time is up and the teacher lets the boss strike; the reading goes away until it is called back
     mark  answer shown and lit in the text, wrong ones tapped, bonus for a good explanation
     hit   the reading is gone: damage and bonuses, then the boss strikes back by itself at whoever was wrong
   b.mode: solo, team (one boss for all teams), versus (one boss per team). */
/* lost: hearts that have just gone, shown breaking off */
const hearts = (n, m, lost = 0, at = 0) => `<span class="hearts" style="--i:${at}">${Array.from({ length: m }, (_, i) => i >= n && i < n + lost ? `<span class="brk">${A.heart(false)}${A.heart(true)}</span>` : A.heart(i < n)).join('')}</span>`;
const cur = () => { const b = S.battle, p = packOf(b.boss); return { b, p, q: p.questions[b.i], r: b.rec[b.i], d: R.derive(p, b), grp: b.mode !== 'solo', vs: b.mode === 'versus' }; };
/* the bar carries one mark per question */
const hpbar = (h, was, id, small) => { const now = h.hp / h.max || 0, from = was === undefined ? now : was / h.max; return `<div class="hp ${small ? 'sm' : ''}"><div class="tr"><u style="--a:${from};--b:${now}"></u><i style="--a:${from};--b:${now}"></i><s style="--part:${h.part / h.max * 100 || 100}%"></s></div>${small ? '' : A.thumb(id)}<b>${h.hp} / ${h.max}</b></div>`; };
const dots = (b, p) => `<div class="dots">${p.questions.map((q, i) => btn('jump:' + i, i + 1, `${i === b.i ? 'on ' : ''}${b.rec[i].skip ? 'sk ' : ''}${b.rec[i].done ? 'd' : ''}`)).join('')}</div>`;
const qname = q => /^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm';
const starOn = (b, k) => { const r = b.rec[b.i]; return !!(b.mode === 'solo' ? r.star : (r.star || [])[k]); }, starGone = (b, k) => { const i = R.starAt(b, k); return i >= 0 && i !== b.i && b.rec[i].done; };

/* one boss with everything that happens to it; f: what has just happened, see strike(), late(), counter(), final() */
function foeView(b, p, h, f, size, w) {
  const state = h.hp === 0 ? (f.hit ? 'defeat' : 'dead') : f.dodge ? 'dodge' : f.hit ? 'hit' : f.atk ? 'attack' : 'idle', pred = f.hit && w === p.predator && A.has('predator/' + w);
  return `<div class="arena" style="--size:${size}px"><div class="bossbox">${A.boss(b.boss, size, state, { rage: h.hp > 0 && h.hp <= h.max * .35 })}</div>
    ${pred ? `<div class="diver">${A.diver(w)}</div>` : f.hit || f.dodge ? `<div class="slash">${A.weapon(w)}</div>` : ''}${f.hit ? A.vfx(f.crit || f.star || f.final ? 'critical' : W.fx[w]) + (h.hp === 0 ? A.vfx('curse', 'end') : '') : f.atk && !f.hits ? A.vfx(W.bossFx[b.boss], 'atk') : f.shield && !f.by ? A.vfx('shield', 'now') : ''}${f.guarded ? A.vfx('shield', 'block') : ''}${f.dodge ? '<div class="dodged">Né đòn!</div>' : ''}${f.by ? `${A.vfx(f.by === 'stun' ? 'stun' : 'shield', (f.by === 'stun' ? 'head ' : '') + (f.hit || f.after ? 'later' : 'now'))}<div class="ward ${f.hit || f.after ? 'later' : ''}">${A.pic('bonus/' + f.by)}<b>${f.by === 'stun' ? 'Boss bị choáng' : 'Khiên chặn đòn'}</b></div>` : ''}
    ${f.hit ? `<div class="dmg ${f.crit || f.star ? 'crit' : ''}">${A.img('u-splat')}<span>${f.final ? '<small>Đòn kết liễu</small>' : f.guarded ? '<small>Khiên đỡ một nửa</small>' : f.crit ? '<small>Chí mạng</small>' : f.star ? '<small>Ngôi sao</small>' : ''}${f.dmg}</span></div>` : f.heal ? `<div class="heal"><span>+${f.heal}</span></div>` : ''}${f.atk && !f.shield && !f.hits ? '<div class="claws"></div>' : ''}</div>`;
}
/* the answer the teacher enters: one for the class, or one per team. Capitals, spaces and end punctuation do not count; q.also lists other accepted answers */
const plain = s => String(s || '').normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/[\s.,;:!?]+$/, '').replace(/\s+/g, ' ').trim(), isRight = (q, a) => !!plain(a) && [q.a, ...(q.also || [])].some(x => plain(x) === plain(a));
const answered = r => [].concat(r.ans).some(plain); let turn = 0;
const ansBox = (k, v, label) => `<input class="ansin" data-ans="${k}" value="${esc(v)}" placeholder="Nhập đáp án" aria-label="${label}" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false">`;
const usedHeads = (b, p) => b.rec.map((r, i) => r.done && i !== b.i ? p.questions[i].a : null);
const headList = (b, p, q, r, show) => Object.entries(p.headings).map(([k, t]) => {
  const by = [].concat(r.ans).map((a, i) => a === k ? i : -1).filter(i => i >= 0), who = b.mode === 'solo' ? '' : by.map(i => `<i class="flag t${i}" title="${b.teams[i].name}">${i + 1}</i>`).join('');
  return `<button class="o ${show && k === q.a ? 'ok' : show && by.length ? 'miss' : show || usedHeads(b, p).includes(k) ? 'no' : ''} ${!show && by.length && b.mode === 'solo' ? 'on' : ''}" data-a="head:${k}" ${show ? 'disabled' : ''}><b>${k}</b><span>${esc(t)}</span>${who}</button>`;
}).join('');
const teamAns = (b, p, r) => `<div class="answers">${b.teams.map((t, k) => `<div>${p.headings ? btn('turn:' + k, `<span class="flag t${k}">${k + 1}</span>${t.name}<b>${esc(r.ans[k]) || '…'}</b>`, k === turn ? 'on' : '') : `<label><span class="flag t${k}">${k + 1}</span>${t.name}${ansBox(k, r.ans[k], 'Đáp án của ' + t.name)}</label>`}${powBtn(b, p, r, k, true)}</div>`).join('')}</div>`;

function actions({ b, p, r, d, grp }) {
  if (b.phase === 'boss') return (grp ? '' : starBtn(b)) + btn('open', 'Mở câu hỏi', 'go');
  if (b.phase === 'ask') return btn('shut', 'Cất phiếu') + (grp ? '' : powBtn(b, p, r)) + (r.power.length ? btn('lens', lens ? 'Hiện cả bài' : 'Bật lại chiêu') : '') + (r.late ? '' : btn('late', 'Hết giờ, boss ra đòn', 'gold ifzero')) + btn('reveal', 'Mở đáp án', 'go');
  if (b.phase === 'late') return btn('open', 'Trở lại câu hỏi', 'go');
  if (b.phase === 'mark') return btn('back', 'Che đáp án') + (grp ? '' : btn('pickm:evid', 'Dẫn chứng đúng, +5 điểm', pick === 'evid' ? 'gold' : '')) + btn('pickm:bonus', 'Giải thích hay, tặng bonus', pick === 'bonus' ? 'gold' : '') + btn('strike', 'Tung đòn', 'go');
  const row = d.per[b.i], pend = row && (grp ? row.some(x => x.counter === 'pending') : row.counter === 'pending'), fix = btn('fix', 'Sửa kết quả');
  if (pend) return fix; /* the boss is about to strike back, see after.battle */
  const blow = !d.left && !d.pending && !b.fin && (b.mode === 'versus' ? d.T.some(t => t.win && t.hp > 0) : d.win && d.hp > 0);
  return fix + (blow ? btn('final', 'Đòn kết liễu', 'go') : d.dead && d.left ? btn('next', 'Làm nốt câu còn lại') + btn('finish', 'Xem kết quả', 'go') : d.left ? btn('next', 'Câu tiếp', 'go') : btn('finish', 'Xem kết quả', 'go'));
}
/* the power of the weapon, shown with what it does; k: the team */
const powBtn = (b, p, r, k = 0, short) => { const w = W.weapons[p.predator], n = R.specialsLeft(b, k); return btn('power:' + k, `${A.weapon(p.predator)}${short ? '' : `<span>Dùng ${w.name}<small>${w.power}</small></span>`}`, 'pow', `${n > 0 && !r.power.length ? '' : 'disabled'} title="${w.name}: ${w.power}" aria-label="${short ? b.teams[k].name + ' dùng ' : 'Dùng '}${w.name}: ${w.power}"`); };
let lens = true; /* the teacher can switch between what the power leaves and the whole text */
const starBtn = (b, k = 0, short) => { const on = starOn(b, k), gone = starGone(b, k); return btn('star:' + k, `${short ? 'Ngôi sao' : 'Ngôi sao hi vọng'}<small>${gone ? 'đã dùng' : on ? 'đang bật' : 'gây x2, nhận x3'}</small>`, 'star ' + (on ? 'on' : ''), gone ? 'disabled' : ''); };

/* bonuses given for this question, shown one after another once the blow has landed */
const boons = a => a && a.length ? `<div class="boons">${a.map((x, i) => `<div style="--i:${i}">${A.vfx({ crit: 'critical', guard: 'shield' }[x.k] || x.k, 'boon')}${A.pic('bonus/' + x.k)}<b>${W.bonuses[x.k].name}</b><small>${esc(x.name)}</small></div>`).join('')}</div>` : '';

/* one line under the boss saying what has just happened */
function news({ b, r, d, grp, vs }) {
  const x = d.per[b.i]; if (r.skip) return 'Câu này được bỏ qua.';
  if (b.phase === 'boss') return grp ? 'Đội nào tự tin thì bật ngôi sao trước khi mở câu hỏi.' : starOn(b) ? 'Ngôi sao đang bật: cả lớp gây sát thương x2, nhưng nếu sai thì chịu đòn x3.' : '';
  const def = !vs && grp && b.phase === 'hit' && x ? (x.find(y => y.def) || {}).def : '', guard = def === 'dodge' ? 'Boss né được đòn này! ' : def === 'shield' ? 'Boss tạo khiên, sát thương chỉ còn một nửa. ' : '';
  if (grp) return b.phase === 'late' ? 'Hết giờ, boss ra đòn.' : guard + (d.pending ? 'Đội trả lời sai sẽ bị phản đòn.' : !d.left && !vs && !b.fin ? d.win ? 'Boss đã kiệt sức!' : 'Boss vẫn đứng vững.' : '');
  const what = k => ({ hurt: `Boss tấn công, lớp mất ${x.lost} tim.`, healed: `Boss hồi ${x.healed} máu.`, blocked: 'Bonus đã chặn đòn của boss.', shielded: 'Khiên đã đỡ đòn.' }[k] || '');
  if (b.phase === 'late') return 'Hết giờ. ' + what(x.late); if (!x) return '';
  return `${x.right}/${b.present.length} em đúng, mỗi em gây ${x.hit}. ` + (x.counter === 'pending' ? 'Chưa tới nửa lớp đúng, boss phản đòn!' : what(x.counter)) + (d.dead ? ' Lớp đã hết tim.' : !d.left && !d.pending && !b.fin ? d.win ? ' Boss đã kiệt sức!' : ` Cả lớp đúng ${Math.floor(d.rate * 100)}%, chưa đủ để hạ boss.` : '');
}

/* the reading and its question. The text is set as large as fits, see after.battle */
const reading = (p, q, show) => p.passage[q.sec].map(t => { const k = show ? t.indexOf(q.hl) : -1; return `<p>${k < 0 ? esc(t) : `${esc(t.slice(0, k))}<mark class="on">${esc(q.hl)}</mark>${esc(t.slice(k + q.hl.length))}`}</p>`; }).join('');
/* only the words in p.focus stay */
const lensed = (p, q) => p.passage[q.sec].map(t => { let out = '', i = 0; while (i < t.length) { const k = p.focus[q.sec].map(x => [t.indexOf(x, i), x]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0])[0]; if (!k) break; out += `<span class="gone">${esc(t.slice(i, k[0]))}</span><mark class="key">${esc(k[1])}</mark>`; i = k[0] + k[1].length; } return `<p>${out}<span class="gone">${esc(t.slice(i))}</span></p>`; }).join('');
function sheet(c) {
  const { b, p, q, r, grp } = c, show = b.phase === 'mark', pow = !show && r.power.length > 0, f = fx || {}, miss = show && !grp && answered(r) && !isRight(q, r.ans);
  const gap = show ? `${miss ? `<s class="missed">${esc(r.ans)}</s> ` : ''}<span class="blank">${esc(q.a)}</span>` : grp ? '<span class="blank">&nbsp;</span>' : ansBox('', r.ans, 'Đáp án của lớp');
  const ask = (p.headings ? `<p class="ask1">Chọn heading cho đoạn ${q.sec}</p><div class="hs">${headList(b, p, q, r, show)}</div>` : `<p class="ask1">${esc(q.q).split('______').join(gap)}</p>`) + (grp && !show ? teamAns(b, p, r) : '');
  return `<div class="sheet ${show ? 'show' : ''} ${f.cast ? 'cast' : ''}">${f.cast ? `<div class="caster">${A.has('predator/' + p.predator) ? A.diver(p.predator) : A.weapon(p.predator)}</div>` : ''}<div class="paper"${A.has('scene/page') ? ` style="border-image:url(${A.url('scene/page')}) 72 fill/36px stretch"` : ''}><div class="shead"><h3>Đoạn ${q.sec}<small>${qname(q)}${p.headings ? '' : ', ' + p.limit}</small></h3>${pow ? `<span class="used">${A.weapon(p.predator)}${grp ? b.teams[r.power[0]].name + ' dùng chiêu' : W.weapons[p.predator].name}</span>` : ''}<span class="zoom">${btn('zoom:-3', 'A−')}${btn('zoom:3', 'A+')}</span>${show ? '' : '<button class="dial" data-a="pp" aria-label="Chạy hoặc tạm dừng giờ"><s></s><span class="clock"></span></button>'}</div><div class="psg">${pow && lens ? lensed(p, q) : reading(p, q, show)}</div><div class="qs">${ask}</div></div>${show ? c.grp ? teamRoll(c) : roll(c) : ''}</div>`;
}
/* whoever was wrong is struck back without a button, once the right ones have landed their blow. It waits while the teacher is explaining */
let struck = 0, counterT;
const strikeBack = () => { clearTimeout(counterT); if (S.view !== 'battle' || !S.battle || S.battle.phase !== 'hit' || !cur().d.pending) return; counterT = setTimeout(() => ov || frozen || document.hidden ? strikeBack() : S.view === 'battle' && D.counter(), Math.max(800, 2600 - (performance.now() - struck))); };
after.battle = () => { strikeBack(); const e = $('.sheet .paper'); if (!e) return; let k = 31; do e.style.setProperty('--fs', k + 'px'); while (e.scrollHeight > e.clientHeight + 1 && --k > 13); fsBase = k; zoomed(); const m = $('.psg mark.on'); if (m && zoom) m.scrollIntoView({ block: 'center' }); };
/* A+ makes the reading larger than fits; it then scrolls and the question stays in place. The size stays until the teacher changes it */
let zoom = 0, fsBase = 24;
const zoomed = () => { const e = $('.psg'); if (e) { e.style.setProperty('--ps', fsBase + zoom + 'px'); e.classList.toggle('long', !!zoom); } };
D.zoom = d => { zoom = clampZ(zoom + +d); zoomed(); };
const clampZ = z => Math.max(0, Math.min(z, 38 - fsBase));
const relics = (a, c = '') => a.map(k => `<i class="relic1 ${c}" title="${W.bonuses[k].name}">${A.pic('bonus/' + k)}</i>`).join('');
function teamRoll({ b, r, d }) {
  const bonus = pick === 'bonus';
  return `<div class="side"><h3>Đội nào đúng?</h3><p class="hintl">${bonus ? 'Bấm đội giải thích thuyết phục.' : answered(r) ? 'Đã chấm theo đáp án vừa nhập. Bấm vào đội để sửa.' : 'Bấm vào đội trả lời sai.'}</p><div class="roll troll ${bonus ? 'pick' : ''}">${b.teams.map((t, k) => { const x = d.T[k], ok = r.res[k].t; return btn(bonus ? 'who:' + k : 'role:' + k, `<span class="tn t${k}">${t.name}${plain(r.ans[k]) ? `<small>${esc(r.ans[k])}</small>` : ''}</span><em>${starOn(b, k) ? 'Sao ' : ''}${relics((r.bonus || []).filter(y => y.who === k).map(y => y.k))}${(d.per[b.i] || [])[k] && d.per[b.i][k].resting || x.rest ? 'nghỉ' : ok ? 'đúng' : 'sai'}</em>`, ok ? 'good' : 'bad'); }).join('')}</div></div>`;
}
function roll({ b, r }) {
  const cols = b.present.length > 20 ? 3 : 2, rows = Math.ceil(b.present.length / cols), rh = Math.min(44, Math.floor(400 / rows) - 5), note = pick === 'evid' ? 'Bấm tên em chỉ đúng câu dẫn chứng.' : pick === 'bonus' ? 'Bấm tên em giải thích thuyết phục.' : answered(r) && r.wrong.length === b.present.length ? 'Đáp án của lớp chưa đúng. Bấm tên em nào làm đúng.' : 'Bấm tên những em trả lời sai.';
  return `<div class="side"><h3>${b.present.length - r.wrong.length}/${b.present.length} em đúng ${relics((r.bonus || []).map(x => x.k))}</h3><p class="hintl">${note}</p><div class="roll ${pick ? 'pick' : ''}" style="--rh:${rh}px;--cols:${cols}">${b.present.map(id => { const s = st(id); return btn('who:' + id, `<span>${esc(s ? short(s.name) : '?')}</span><em>${(r.evid || []).includes(id) ? '+5' : ''}</em>`, r.wrong.includes(id) ? 'bad' : 'good'); }).join('')}</div></div>`;
}
/* team cards: star before the question, what happened afterwards */
const cards = ({ b, r, d, vs }, hitOf) => `<div class="teams" style="--n:${b.teams.length}">${b.teams.map((t, k) => {
  const x = d.T[k], row = (d.per[b.i] || [])[k] || {}, rest = b.phase === 'hit' ? row.resting : x.rest || row.resting;
  return `<div class="tc t${k} ${rest ? 'rest' : ''} ${starOn(b, k) ? 'starred' : ''} "><h3>${t.name}<em>${x.dmg}</em>${relics(x.block)}${hearts(x.hearts, R.TEAM_HEARTS, hitOf(k).lost, hitOf(k).i)}</h3>${rest && b.phase !== 'hit' ? '<span class="note">Nghỉ lượt này</span>' : b.phase === 'boss' ? starBtn(b, k, true)  : `<span class="note">${b.phase === 'hit' && row.dmg ? `<b>+${row.dmg} sát thương.</b> ` : ''}${row.counter === 'pending' ? 'Boss đang nhắm vào đội này!' : row.note || ''}</span>`}</div>`;
}).join('')}</div>`;

function fight() {
  const c = cur(), { b, p, d, grp, vs } = c, f = fx || {}, up = b.phase === 'ask' || b.phase === 'mark', fk = k => f.T ? f.T[k] || {} : f, n = vs ? b.teams.length : 1, tops = grp ? [] : d.totals.filter(t => t.score).slice(0, 3);
  const squad = (grp ? b.teams.map(t => [...t.ids.f, ...t.ids.t, ...t.ids.s][0]) : b.present.slice(0, 10)).map(st).filter(Boolean), half = Math.ceil(squad.length / 2), first = squad[0],
    hitOf = k => (vs ? fk(k).atk ? { lost: fk(k).lost, by: fk(k).by, i: 0 } : 0 : f.hits && f.hits[k]) || {},
    /* one hero on the field: its health, and the boss's attack flying into it. In solo the whole class is hit at once */
    fighter = (s, i, x, team, size) => { const h = team ? d.T[i].hearts : 0, hot = x.lost || x.by, aim = hot && (team || i === 2 || i === squad.length - 3 || squad.length < 6 && !i); return `<div class="fighter ${x.lost ? 'struck' : ''}" style="--i:${x.i || 0}">${team ? `<span class="hpm"><i style="--a:${(h + (x.lost || 0)) / R.TEAM_HEARTS};--b:${h / R.TEAM_HEARTS}"></i></span>` : ''}${heroImg(s, size)}${aim ? A.vfx(W.bossFx[b.boss], 'bolt') : ''}${x.lost && (team || s === first) ? `<b class="minus">−${x.lost}${A.heart(true)}</b>` : ''}${x.by && team ? `<span class="saved">${A.pic('bonus/' + x.by)}</span>` : ''}</div>`; },
    side = (a, k) => `<div class="squad ${k} ${f.hit || f.dodge ? 'charge' : ''}">${a.map(s => { const i = squad.indexOf(s); return fighter(s, i, grp ? hitOf(i) : f.atk && !f.shield ? { lost: f.lost, by: f.by } : {}, grp, grp ? 112 : 84); }).join('')}</div>`;
  const stage = vs ? `<div class="lanes" style="--n:${n}">${d.T.map((t, k) => `<div class="lane t${k} ${starOn(b, k) ? 'starred' : ''}">${hpbar(t, fk(k).was, b.boss, true)}${foeView(b, p, t, { ...fk(k), hits: fk(k).atk }, Math.min(290, 1180 / n - 24), b.w[k])}${up || !squad[k] ? '' : `<div class="squad l ${fk(k).hit || fk(k).dodge ? 'charge' : ''}">${fighter(squad[k], k, hitOf(k), true, 84)}</div>`}</div>`).join('')}</div>`
    : `${foeView(b, p, d, f, up ? 430 : grp ? 380 : 450, [].concat(b.w).find(w => w === p.predator) || [].concat(b.w)[0])}${side(squad.slice(0, half), 'l')}${side(squad.slice(half), 'r')}`;
  const msg = up ? '' : news(c), held = grp ? [] : [...d.block, ...Array(Math.max(0, R.specialsLeft(b) - 1)).fill('recharge')];
  return `${scene(b.boss)}<div class="duel ${b.mode} ${up ? 'up' : ''} ${f.open ? 'opening' : ''} ${!grp && starOn(b) ? 'starred' : ''} ${f.lost && !grp ? 'ouch' : ''}">${stage}
    <div class="bar"><h2>${boss(b.boss).name}</h2>${vs ? '<span class="gap"></span>' : hpbar(d, f.was, b.boss)}${grp ? '' : hearts(d.hearts, d.maxHearts, f.lost)}${dots(b, p)}</div>${held.length && !up ? `<div class="held"><small>Đang giữ</small>${relics(held)}</div>` : ''}${boons(f.boons)}
    ${tops.length && !up ? `<div class="tops"><b>Dẫn đầu</b>${tops.map(t => `<span>${esc(short((st(t.id) || { name: '?' }).name))}<em>${t.score}</em></span>`).join('')}</div>` : ''}
    ${up ? `<div class="veil">${A.has('scene/library') ? A.scene('library') : ''}</div>` + sheet(c) : ''}<div class="low">${msg ? `<p class="news">${msg}</p>` : ''}${grp && !up ? cards(c, hitOf) : ''}<div class="acts">${actions(c)}</div></div></div>`;
}

function result() {
  const { b, p, d, grp, vs } = cur(), win = d.over === 'win', rooms = R.review(p, b, W.rooms).map(id => W.rooms.find(r => r.id === id)), done = !!d.over;
  const champs = vs ? d.best.map(k => b.teams[k].name) : [], title = !done ? 'Dừng giữa trận' : vs ? champs.length === 1 ? champs[0] + ' thắng!' : champs.length ? 'Hoà nhau!' : 'Chưa đội nào ghi điểm' : win ? 'Hạ được boss!' : 'Boss vẫn đứng vững', good = win || vs && champs.length;
  const right = grp ? `<div class="lb tm">${b.teams.map((t, k) => ({ t, k, ...d.T[k] })).sort((x, y) => y.score - x.score || y.hearts - x.hearts).map((x, i) => `<div><span>${i + 1}</span><b class="${vs ? d.best.includes(x.k) ? 'm' : '' : i ? '' : 'm'}">${x.t.name}</b><span>${x.score} sát thương</span>${vs ? hearts(x.hearts, R.TEAM_HEARTS) : ''}<span>${x.right / 3}/${b.rec.filter(r => r.done).length} câu đúng</span></div>`).join('')}</div>`
    : `<div class="lb" style="grid-template-rows:repeat(${Math.ceil(d.totals.length / 2)},auto)">${d.totals.map((x, i) => { const s = st(x.id), ok = x.total && x.right >= Math.ceil(p.needRate * x.total - 1e-9); return `<div><span>${i + 1}</span><b class="${d.mvp.includes(x.id) ? 'm' : ''}">${esc(s ? s.name : '?')}</b><span>${x.score}</span><span class="pill ${ok ? '' : 're'}">${x.right}/${x.total} ${ok ? 'Đã nắm' : 'Cần ôn'}</span></div>`; }).join('')}</div>`;
  const names = d.mvp ? d.mvp.map(i => st(i) ? st(i).name : '?') : [], lead = vs && champs.length ? st(Object.values(b.teams[d.best[0]].ids).flat()[0]) : d.mvp && st(d.mvp[0]);
  return `${scene(b.boss)}<div class="result"><div class="l"><h1>${title}</h1>${good ? `<div class="podium">${lead ? heroImg(lead, 170) : guide(170)}</div>` : A.boss(b.boss, 220)}
    ${!grp && names.length ? `<p>MVP</p><p class="mvp">${esc(names.slice(0, 3).join(', '))}${names.length > 3 ? ` và ${names.length - 3} em` : ''}</p>` : ''}${vs && champs.length > 1 ? `<p class="mvp">${champs.join(', ')}</p>` : ''}${done && !win && rooms.length ? `<p>Nên ôn lại phòng <b>${rooms.map(r => r.name).join('</b> và <b>')}</b></p>` : ''}${grp ? '<p>Trận theo đội để luyện tập, không tính vào bản đồ riêng.</p>' : ''}
    <div class="row" style="justify-content:center">${b.saved ? '' : btn('commit', grp ? 'Ghi kết quả' : 'Ghi vào bản đồ từng em', 'go')}${b.saved ? btn('leave', 'Về bản đồ', 'go') : btn('resume', 'Quay lại trận')}${win ? '' : btn('leave:hall', 'Về sảnh ôn')}${btn('again', 'Đánh lại')}</div></div><div class="panel" style="display:grid">${right}</div></div>`;
}
/* ---------- overlays ---------- */
function layers(b, p, q) {
  const pair = a => a.map(x => `<div class="pair"><i>${esc(x[0])}</i><span>trong bài là</span><i>${esc(x[1])}</i></div>`).join(''), L = [];
  if (q.kind) L.push(['Loại từ cần điền', esc(q.kind)]);
  L.push(['Câu dẫn chứng', esc(q.ev)]); if (q.sum) L.push(['Ý chính của đoạn', esc(q.sum)]);
  L.push(['Paraphrase', pair(q.para)], ['Bẫy', q.traps.map(t => `<p><b>${esc(t[0])}</b>: ${esc(t[1])}</p>`).join('')], ['Đáp án', esc(p.headings ? `${q.a}. ${p.headings[q.a]}` : q.a)]);
  return L;
}
const mut = f => { hist.push(JSON.stringify(S.battle)); if (hist.length > 60) hist.shift(); frozen = false; f(S.battle, S.battle.rec[S.battle.i]); save(); draw(); };

/* screens */
Object.assign(V, { battle: () => fight(), result: () => result() });

/* pop-ups */
Object.assign(O, {
  explain() { const { b, p, q } = cur(), L = layers(b, p, q); return `<h2>${/^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm'}${q.L ? `, đoạn ${q.L}` : ''}</h2>${L.slice(0, ov.n).map((l, i) => `<div class="lay" style="${i < ov.n - 1 ? 'animation:none' : ''}"><b>${l[0]}</b><div>${l[1]}</div></div>`).join('')}<div class="row">${btn('close', 'Quay lại trận')}${ov.n < L.length ? btn('layer', 'Mở ' + L[ov.n][0].toLowerCase(), 'go') : ''}</div>`; },
  spin() { const x = W.bonuses[ov.show]; return `<h2>${esc(ov.name)} được bonus</h2><div class="reel ${ov.end ? 'end' : ''}"><div class="rpic">${ov.end ? A.vfx({ crit: 'critical', guard: 'shield' }[ov.show] || ov.show, 'loop') : ''}${A.pic('bonus/' + ov.show)}</div>${x.name}<small>${ov.end ? x.t : '&nbsp;'}</small></div><div class="row">${ov.end ? btn('close', 'Tiếp tục', 'go') : ''}</div>`; }
});

/* teacher actions */
/* fx for the boss: its strike or its healing, as the rules worked it out */
const bossTurn = (was, key) => {
  const { b, d, grp, vs } = cur(), x = d.per[b.i], one = (y, w) => y.healed ? { heal: y.healed, was: w } : { atk: 1, shield: y[key] === 'blocked', by: y.by, lost: y.lost };
  if (!grp) return one(x, was.hp); const on = x.filter(y => y.lost || y.healed || y[key] === 'blocked'); if (vs) return { lost: on.some(y => y.lost), T: x.map((y, k) => on.includes(y) ? one(y, was.T[k].hp) : {}) };
  const heal = on.reduce((a, y) => a + y.healed, 0); return heal ? { heal, was: was.hp } : { atk: 1, lost: on.some(y => y.lost), hits: x.map(y => on.includes(y) ? { lost: y.lost, by: y.by, i: on.indexOf(y) } : null) };
};
const bossMove = d => { const hurt = d.T && !d.max ? d.T.some(t => t.hp < t.max) : d.hp < d.max; return R.nextMove(hurt, Math.random()); };
const noise = (f, counter) => { const all = f.T || [f]; if (all.some(x => x.lost || x.atk && !x.shield)) { sndBoss(S.battle.boss, { counter, lost: f.lost && !f.hits }); if (f.hits) f.hits.filter(Boolean).slice(0, 5).forEach(x => cue(x.lost ? 'hurt' : 'shield', .85 + x.i * .4)); } if (all.some(x => x.shield)) cue('shield', IMPACT); if (all.some(x => x.heal)) SFX.heal(); };
Object.assign(D, {
  start(id) {
    const p = packOf(id), present = S.cls.st.map(s => s.id).filter(x => !prep.out.includes(x)), grp = prep.mode !== 'solo'; if (!present.length) return toast('Cần ít nhất một em có mặt.'); if (!hasWeapon(id)) return enter('unlock', id); const w = weaponOf(id);
    S.battle = { v: 3, boss: id, mode: prep.mode, present, teams: grp ? prep.teams : [], w: grp ? prep.teams.map(() => w) : w, i: 0, phase: 'boss', fin: false, saved: false, rec: p.questions.map(() => ({ done: false, skip: false, bonus: [], shield: null, move: 'atk', late: false, power: [], ...(grp ? { res: prep.teams.map(() => ({ s: 1, t: 1, f: 1 })), star: prep.teams.map(() => false), ans: prep.teams.map(() => ''), def: null } : { wrong: [], evid: [], star: false, ans: '' }) })) };
    hist = []; setT(60); SFX.intro(); fx = grp && prep.mode === 'versus' ? { T: prep.teams.map(() => ({ atk: 1 })) } : { atk: 1 }; go('battle');
  },
  star(k) { const { b } = cur(); if (starGone(b, k)) return toast('Ngôi sao đã dùng ở câu trước.'); const on = !starOn(b, k); mut((b, r) => { b.rec.forEach(x => { if (b.mode === 'solo') x.star = false; else x.star[k] = false; }); if (b.mode === 'solo') r.star = on; else r.star[k] = on; }); if (on) SFX.star(); },
  open() { if (cur().r.skip) return toast('Câu này đang được bỏ qua.'); fx = { open: 1 }; turn = 0; mut(b => b.phase = 'ask'); SFX.open(); },
  /* answers as the teacher enters them; typing never redraws the screen */
  typed(k, v) { const { r, grp } = cur(); if (grp) r.ans[+k] = v; else r.ans = v; save(); },
  turn(k) { turn = +k; draw(); },
  head(k) { const { b, grp } = cur(); if (b.phase !== 'ask') return; mut((b, r) => { if (!grp) r.ans = r.ans === k ? '' : k; else { r.ans[turn] = r.ans[turn] === k ? '' : k; if (r.ans[turn]) turn = Math.max(0, [...r.ans.keys()].map(i => (turn + i) % r.ans.length).find(i => !r.ans[i]) ?? turn); } }); },
  shut: () => mut(b => b.phase = 'boss'),
  /* only shown at 0:00, and only the teacher sets it off */
  late() { const { d } = cur(), move = bossMove(d); hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.late = true; r.move = move; b.phase = 'late'; fx = bossTurn(d, 'late'); noise(fx); save(); draw(); },
  /* entered answers are marked at once and the teacher can still change any mark; with nothing entered everyone starts as right.
     Once some teams have an answer, a team without one counts as wrong. */
  reveal() {
    const { q, grp } = cur(); T.run = false;
    mut((b, r) => { b.phase = 'mark'; const now = JSON.stringify(r.ans), any = answered(r); if (now === r.checked || !any && !r.checked) return; r.checked = now;
      if (grp) r.res = r.ans.map(a => { const v = !any || isRight(q, a) ? 1 : 0; return { s: v, t: v, f: v }; }); else r.wrong = !any || isRight(q, r.ans) ? [] : [...b.present]; }); SFX.lock();
  },
  back: () => { pick = null; mut(b => b.phase = 'ask'); },
  /* a team answers as one: the three shares of a round (rules.js) are right or wrong together */
  role: k => mut((b, r) => { const v = r.res[k].t ? 0 : 1; r.res[k] = { s: v, t: v, f: v }; }),
  who(id) {
    const { b, grp } = cur(); if (b.phase !== 'mark') return;
    if (pick === 'bonus') return D.spin(grp ? +id : id); if (grp) return;
    if (pick === 'evid') { pick = null; SFX.ding(); return mut((b, r) => r.evid = r.evid.includes(id) ? r.evid.filter(x => x !== id) : [...r.evid, id]); }
    SFX.tap(); mut((b, r) => r.wrong = r.wrong.includes(id) ? r.wrong.filter(x => x !== id) : [...r.wrong, id]);
  },
  strike() {
    const { p, d: was, grp, vs } = cur(); pick = null; struck = performance.now(); hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.done = true; b.phase = 'hit'; frozen = false;
    /* the boss may dodge or raise a shield: one chance per blow, so once for a shared boss and once per team when each has its own. A corrected mark keeps it. */
    if (grp && !r.def) { const one = R.defence(Math.random()); r.def = b.teams.map(() => vs ? R.defence(Math.random()) : one); }
    const d = R.derive(p, b), x = d.per[b.i];
    const f = (y, w) => y.def === 'dodge' ? { dodge: 1 } : y.dmg ? { hit: 1, guarded: y.def === 'shield', dmg: y.dmg, crit: y.crit, star: y.star, was: w } : {}, dmg = grp ? x.reduce((a, y) => a + y.dmg, 0) : x.dmg;
    fx = vs ? { T: x.map((y, k) => f(y, was.T[k].hp)) } : grp ? f({ dmg, def: (x.find(y => y.def) || {}).def, crit: x.some(y => y.crit), star: x.some(y => y.star && y.dmg) }, was.hp) : f(x, was.hp); if (dmg) sndStrike([].concat(b.w).filter((w, k) => !grp || x[k].dmg), { crit: grp ? x.some(y => y.dmg && (y.crit || y.star)) : x.crit || x.star, fall: d.hp === 0 && !vs }); else cue('dodge', IMPACT);
    if (dmg && grp && x.some(y => y.def === 'dodge')) cue('dodge', IMPACT); if (grp && x.some(y => y.def === 'shield')) cue('shield', IMPACT);
    const names = k => grp ? b.teams[k].name : short((st(k) || { name: '' }).name); fx.boons = (r.bonus || []).map(y => ({ k: y.k, name: names(y.who) }));
    /* a bonus held back from now or earlier may stop the counterattack at once */
    if (vs) x.forEach((y, k) => { if (y.counter === 'blocked') Object.assign(fx.T[k], { by: y.by, after: 1 }); }); else { const y = grp ? x.find(y => y.counter === 'blocked') : x.counter === 'blocked' && x; if (y) Object.assign(fx, { by: y.by, after: 1 }); }
    if ([fx, ...(fx.T || [])].some(y => y.by)) cue('shield', 1.6); save(); draw();
  },
  /* runs by itself after the blow; not a step of its own for undo, which goes back to the marking */
  counter() { const { d } = cur(); if (!d.pending) return; const b = S.battle, r = b.rec[b.i]; r.shield = 'fail'; r.move = 'atk'; frozen = false; fx = bossTurn(d, 'counter'); noise(fx, true); save(); draw(); },
  final() { const { b, d, vs } = cur(); hist.push(JSON.stringify(S.battle)); S.battle.fin = true; fx = vs ? { T: d.T.map(t => t.win && t.hp > 0 ? { hit: 1, final: 1, dmg: t.hp, was: t.hp } : {}) } : { hit: 1, final: 1, dmg: d.hp, was: d.hp }; sndStrike([].concat(b.w).filter((w, k) => !vs || d.T[k].win), { crit: true, fall: true }); save(); draw(); },
  fix: () => { pick = null; mut((b, r) => { r.done = false; r.shield = null; b.fin = false; b.phase = 'mark'; }); },
  jump(i) { i = +i; if (i < 0 || i >= S.battle.rec.length) return; SFX.turn(); pick = null; if (!S.battle.rec[i].done) setT(60); mut(b => { b.i = i; b.phase = b.rec[i].done ? 'hit' : 'boss'; }); },
  next() { const b = S.battle, n = b.rec.length; for (let k = 1; k <= n; k++) { const i = (b.i + k) % n; if (!b.rec[i].done && !b.rec[i].skip) return D.jump(i); } SFX.tap(); go('result'); },
  skip: () => { pick = null; mut((b, r) => { r.skip = !r.skip; b.fin = false; if (r.skip) { r.done = false; r.late = false; r.shield = null; if (b.mode === 'solo') r.star = false; else r.star = r.star.map(() => false); } b.phase = 'boss'; }); toast(S.battle.rec[S.battle.i].skip ? 'Câu này không tính. Máu boss đã giảm theo.' : 'Câu này được tính lại.'); },
  undo() { if (!hist.length) return; S.battle = JSON.parse(hist.pop()); pick = null; ov = null; save(); draw(); },
  explain() { T.run = false; ov = { t: 'explain', n: 0 }; draw(); },
  layer() { ov.n++; SFX.tap(); draw(); },
  power(k) {
    const { b, p, r } = cur(); if (b.phase !== 'ask' || r.power.length || R.specialsLeft(b, +k) < 1) return; lens = true; fx = { cast: 1 };
    sndStrike([p.predator]); cue('loot', .7); mut((b, r) => r.power.push(+k));
  },
  lens() { lens = !lens; draw(); },
  pickm(k) { pick = pick === k ? null : k; if (pick === 'bonus' && S.battle.mode === 'solo' && !R.bonusPool(S.battle).length) { pick = null; toast('Trận này đã dùng đủ 3 bonus.'); } draw(); },
  spin(who) {
    const { b } = cur(), pool = R.bonusPool(b, who); if (!pool.length) return toast('Đội này đã dùng đủ 2 bonus.');
    pick = null; const k = pool[Math.random() * pool.length | 0]; ov = { t: 'spin', show: pool[0], name: b.mode !== 'solo' ? b.teams[who].name : st(who).name }; let n = 0; hist.push(JSON.stringify(b)); b.rec[b.i].bonus.push({ k, who }); save(); draw();
    spinT = setInterval(() => { if (!ov || ov.t !== 'spin') return clearInterval(spinT); n++; if (n > 15) { clearInterval(spinT); ov.show = k; ov.end = true; cue({ crit: 'crit', heal: 'heal', guard: 'shield', stun: 'curse' }[k] || 'loot'); } else { ov.show = Object.keys(W.bonuses)[n % 5]; SFX.spin(); } draw(); }, 90);
  },
  finish() { const { d } = cur(); d.over === 'lose' ? SFX.lose() : SFX.win(); go('result'); },
  resume: () => go('battle'),
  rest() { T.run = false; save(); go('title'); toast('Đã lưu. Buổi sau bấm “Đánh tiếp trận đang dở”.'); },
  commit() {
    const { b, p, d } = cur(); if (b.saved) return; b.saved = true; if (d.over === 'win') S.beaten[b.boss] = true;
    if (b.mode === 'solo') d.totals.forEach(x => { const s = st(x.id); if (!s) return; const old = s.rec[b.boss], ok = x.total > 0 && x.right >= Math.ceil(p.needRate * x.total - 1e-9); if (x.total && !(old && old.ok && !ok)) s.rec[b.boss] = { right: x.right, total: x.total, ok }; s.dmg += x.score; if (d.mvp.includes(x.id)) s.mvp++; });
    save(); SFX.ding(); draw(); toast(b.mode === 'solo' ? 'Đã ghi vào bản đồ của từng em.' : 'Đã ghi kết quả của lớp.');
  },
  leave(to) { if (!S.battle.saved && !twice('leave', 'Kết quả chưa được ghi.')) return; arm(S.battle.boss, false); run(S.battle.boss).quest = null; S.battle = null; hist = []; enter(to || 'map'); },
  again() { if (!S.battle.saved && !twice('again', 'Kết quả chưa được ghi.')) return; const id = S.battle.boss; S.battle = null; enter('prep', id); }
});
