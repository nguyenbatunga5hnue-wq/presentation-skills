/* Boss battle: weapons are chosen first (arm), then each question goes
     boss  the arena, the boss in the middle; hope star, special move
     ask   the question sheet comes up over the arena
     late  time is up and the teacher lets the boss strike; the sheet goes away until it is called back
     mark  answer shown, wrong ones tapped, bonus for a good explanation
     hit   the sheet is gone: damage, then the boss's answer, always on a button
   b.mode: solo, team (one boss for all teams), versus (one boss per team). */
const hearts = (n, m) => `<span class="hearts">${Array.from({ length: m }, (_, i) => A.heart(i < n)).join('')}</span>`;
const cur = () => { const b = S.battle, p = packOf(b.boss); return { b, p, q: p.questions[b.i], r: b.rec[b.i], d: R.derive(p, b), grp: b.mode !== 'solo', vs: b.mode === 'versus' }; };
const armory = p => [...W.rooms.map(r => r.w), p.predator].filter(w => !W.weapons[w].shield);
/* the bar carries one mark per question */
const hpbar = (h, was, id, small) => { const now = h.hp / h.max || 0, from = was === undefined ? now : was / h.max; return `<div class="hp ${small ? 'sm' : ''}"><div class="tr"><u style="--a:${from};--b:${now}"></u><i style="--a:${from};--b:${now}"></i><s style="--part:${h.part / h.max * 100 || 100}%"></s></div>${small ? '' : A.thumb(id)}<b>${h.hp} / ${h.max}</b></div>`; };
const dots = (b, p) => `<div class="dots">${p.questions.map((q, i) => btn('jump:' + i, i + 1, `${i === b.i ? 'on ' : ''}${b.rec[i].skip ? 'sk ' : ''}${b.rec[i].done ? 'd' : ''}`)).join('')}</div>`;
const qname = q => /^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm';
const starOn = (b, k) => { const r = b.rec[b.i]; return !!(b.mode === 'solo' ? r.star : (r.star || [])[k]); }, starGone = (b, k) => { const i = R.starAt(b, k); return i >= 0 && i !== b.i && b.rec[i].done; };

/* one boss with everything that happens to it; f: what has just happened, see strike(), late(), counter(), final() */
function foeView(b, p, h, f, size, w) {
  const state = h.hp === 0 ? (f.hit ? 'defeat' : 'dead') : f.hit ? 'hit' : f.atk ? 'attack' : 'idle', pred = f.hit && w === p.predator && A.has('predator/' + w);
  return `<div class="arena" style="--size:${size}px"><div class="bossbox">${A.boss(b.boss, size, state, { rage: h.hp > 0 && h.hp <= h.max * .35 })}</div>
    ${pred ? `<div class="diver">${A.diver(w)}</div>` : f.hit ? `<div class="slash">${A.weapon(w)}</div>` : ''}${f.hit ? A.vfx(f.crit || f.star || f.final ? 'critical' : W.fx[w]) + (h.hp === 0 ? A.vfx('curse', 'end') : '') : f.atk ? A.vfx(W.bossFx[b.boss], 'atk') : f.shield ? A.vfx('shield', 'now') : ''}
    ${f.hit ? `<div class="dmg ${f.crit || f.star ? 'crit' : ''}">${A.img('u-splat')}<span>${f.final ? '<small>Đòn kết liễu</small>' : f.crit ? '<small>Chí mạng</small>' : f.star ? '<small>Ngôi sao</small>' : ''}${f.dmg}</span></div>` : f.heal ? `<div class="heal"><span>+${f.heal}</span></div>` : ''}${f.atk && !f.shield ? '<div class="claws"></div>' : ''}</div>`;
}
const usedHeads = (b, p) => b.rec.map((r, i) => r.done && i !== b.i ? p.questions[i].a : null);
const headList = (b, p, q, show) => Object.entries(p.headings).map(([k, t]) => `<div class="o ${show && k === q.a ? 'ok' : show || usedHeads(b, p).includes(k) ? 'no' : ''}"><b>${k}</b><span>${esc(t)}</span></div>`).join('');
const given = r => (r.bonus || []).length ? ' Bonus: ' + r.bonus.map(x => W.bonuses[x.k].name).join(', ') + '.' : '';

function actions({ b, p, r, d, grp }) {
  if (b.phase === 'boss') return (R.specialsLeft(b) > 0 && [].concat(b.w).includes(p.predator) ? btn('special', 'Chiêu đặc biệt') : '') + (grp ? '' : starBtn(b)) + btn('open', 'Mở câu hỏi', 'go');
  if (b.phase === 'ask') return btn('shut', 'Cất phiếu') + (r.late ? '' : btn('late', 'Hết giờ, boss ra đòn', 'gold ifzero')) + btn('reveal', 'Mở đáp án', 'go');
  if (b.phase === 'late') return btn('open', 'Trở lại câu hỏi', 'go');
  if (b.phase === 'mark') return btn('back', 'Che đáp án') + (grp ? '' : btn('pickm:evid', 'Dẫn chứng đúng, +5 điểm', pick === 'evid' ? 'gold' : '')) + btn('pickm:bonus', 'Giải thích hay, tặng bonus', pick === 'bonus' ? 'gold' : '') + btn('strike', 'Tung đòn', 'go');
  const row = d.per[b.i], pend = row && (grp ? row.some(x => x.counter === 'pending') : row.counter === 'pending'), fix = btn('fix', 'Sửa kết quả');
  if (pend) return fix + (grp ? '' : btn('shield:ok', 'Đọc đúng câu dẫn chứng, khiên đỡ', 'gold')) + btn('counter', 'Boss phản đòn', 'go');
  const blow = !d.left && !d.pending && !b.fin && (b.mode === 'versus' ? d.T.some(t => t.win && t.hp > 0) : d.win && d.hp > 0);
  return fix + (blow ? btn('final', 'Đòn kết liễu', 'go') : d.dead && d.left ? btn('next', 'Làm nốt câu còn lại') + btn('finish', 'Xem kết quả', 'go') : d.left ? btn('next', 'Câu tiếp', 'go') : btn('finish', 'Xem kết quả', 'go'));
}
const starBtn = (b, k = 0, short) => { const on = starOn(b, k), gone = starGone(b, k); return btn('star:' + k, `${short ? 'Ngôi sao' : 'Ngôi sao hi vọng'}<small>${gone ? 'đã dùng' : on ? 'đang bật' : 'gây x2, nhận x3'}</small>`, 'star ' + (on ? 'on' : ''), gone ? 'disabled' : ''); };

/* one line under the boss saying what has just happened */
function news({ b, r, d, grp, vs }) {
  const x = d.per[b.i]; if (r.skip) return 'Câu này được bỏ qua.';
  if (b.phase === 'boss') return grp ? 'Đội nào tự tin thì bật ngôi sao trước khi mở câu hỏi.' : starOn(b) ? 'Ngôi sao đang bật: cả lớp gây sát thương x2, nhưng nếu sai thì chịu đòn x3.' : '';
  if (grp) return b.phase === 'late' ? 'Hết giờ, boss ra đòn.' : d.pending ? 'Đội nào sai câu Đỡ đòn sẽ bị phản đòn.' : !d.left && !vs && !b.fin ? d.win ? 'Boss đã kiệt sức!' : 'Boss vẫn đứng vững.' : '';
  const what = k => ({ hurt: `Boss tấn công, lớp mất ${x.lost} tim.`, healed: `Boss hồi ${x.healed} máu.`, blocked: 'Bonus đã chặn đòn của boss.', shielded: 'Khiên đã đỡ đòn.' }[k] || '');
  if (b.phase === 'late') return 'Hết giờ. ' + what(x.late); if (!x) return '';
  return `${x.right}/${b.present.length} em đúng, mỗi em gây ${x.hit}. ` + (x.counter === 'pending' ? 'Chưa tới nửa lớp đúng, boss chuẩn bị phản đòn!' : what(x.counter)) + (d.dead ? ' Lớp đã hết tim.' : !d.left && !d.pending && !b.fin ? d.win ? ' Boss đã kiệt sức!' : ` Cả lớp đúng ${Math.floor(d.rate * 100)}%, chưa đủ để hạ boss.` : '');
}

/* the question sheet */
function sheet(c) {
  const { b, p, q, r, d, grp } = c, show = b.phase === 'mark', head = `<div class="shead"><h3>${qname(q)}${q.L ? `, đoạn ${q.L}` : ''}<small>${p.headings && !grp ? 'Chọn heading cho đoạn ' + q.L : grp ? 'Mỗi vai trả lời một câu' : p.limit}</small></h3>${show ? '' : '<button class="dial" data-a="pp" aria-label="Chạy hoặc tạm dừng giờ"><s></s><span class="clock"></span></button>'}</div>`;
  if (grp) {
    const ro = p.roles[b.i], opts = x => x.o.map((t, i) => `<div class="o ${show ? (i === x.a ? 'ok' : 'no') : ''}"><b>${ALPHA[i]}</b><span>${esc(t)}</span></div>`).join('');
    return `<div class="sheet grp ${show ? 'show' : ''}">${head}<div class="ro"><div><h3>Hỗ trợ<small>Đoạn ${q.L} nói về gì?</small></h3>${opts(ro.s)}</div><div class="t"><h3>Đỡ đòn<small>Heading của đoạn ${q.L}?</small></h3>${headList(b, p, q, show)}</div><div><h3>Đấu sĩ<small>Heading nào che trọn đoạn?</small></h3>${opts(ro.f)}</div></div></div>`;
  }
  const body = p.headings ? `<div class="hs">${headList(b, p, q, show)}</div>` : `<div class="big">${esc(q.q).replace('______', `<span class="blank">${show ? esc(q.a) : '&nbsp;'}</span>`)}</div>`;
  return `<div class="sheet ${show ? 'show' : ''}"><div class="paper">${head}${body}</div>${show ? roll(c) : ''}</div>`;
}
function roll({ b, r }) {
  const cols = b.present.length > 20 ? 3 : 2, rows = Math.ceil(b.present.length / cols), rh = Math.min(44, Math.floor(368 / rows) - 5), note = pick === 'evid' ? 'Bấm tên em chỉ đúng câu dẫn chứng.' : pick === 'bonus' ? 'Bấm tên em giải thích thuyết phục.' : 'Bấm tên những em trả lời sai.' + given(r);
  return `<div class="side"><h3>${b.present.length - r.wrong.length}/${b.present.length} em đúng</h3><p class="hintl">${note}</p><div class="roll ${pick ? 'pick' : ''}" style="--rh:${rh}px;--cols:${cols}">${b.present.map(id => { const s = st(id); return btn('who:' + id, `<span>${esc(s ? short(s.name) : '?')}</span><em>${(r.evid || []).includes(id) ? '+5' : ''}</em>`, r.wrong.includes(id) ? 'bad' : 'good'); }).join('')}</div></div>`;
}
/* team cards: star before the question, roles while marking, what happened afterwards */
const cards = ({ b, r, d, vs }) => `<div class="teams" style="--n:${b.teams.length}">${b.teams.map((t, k) => {
  const x = d.T[k], row = (d.per[b.i] || [])[k] || {}, res = r.res[k], rest = b.phase === 'hit' ? row.resting : x.rest || row.resting, mine = (r.bonus || []).filter(y => y.who === k).map(y => W.bonuses[y.k].name).join(', ');
  return `<div class="tc t${k} ${rest ? 'rest' : ''} ${starOn(b, k) ? 'starred' : ''} ${pick === 'bonus' ? 'choose' : ''}" ${pick === 'bonus' ? `data-a="who:${k}"` : ''}><h3>${t.name}<em>${x.dmg}</em>${hearts(x.hearts, R.TEAM_HEARTS)}</h3>${rest && b.phase !== 'hit' ? '<span class="note">Nghỉ lượt này</span>' : b.phase === 'boss' ? starBtn(b, k, true) : b.phase === 'mark' ? `<div class="rr">${['s', 't', 'f'].map(z => btn(`role:${k}:${z}`, `${R.ROLES[z].name}<br>${res[z] ? 'đúng' : 'sai'}`, res[z] ? 'y' : 'n')).join('')}</div>${mine ? `<span class="note"><b>${mine}</b></span>` : ''}` : `<span class="note">${b.phase === 'hit' && row.dmg ? `<b>+${row.dmg} sát thương.</b> ` : ''}${row.counter === 'pending' ? 'Sắp bị phản đòn' : row.note || ''}</span>`}</div>`;
}).join('')}</div>`;

function fight() {
  const c = cur(), { b, p, d, grp, vs } = c, f = fx || {}, up = b.phase === 'ask' || b.phase === 'mark', fk = k => f.T ? f.T[k] || {} : f, n = vs ? b.teams.length : 1, tops = grp ? [] : d.totals.filter(t => t.score).slice(0, 3);
  const squad = (grp ? b.teams.map(t => [...t.ids.f, ...t.ids.t, ...t.ids.s][0]) : b.present.slice(0, 10)).map(st).filter(Boolean), half = Math.ceil(squad.length / 2), side = (a, k) => `<div class="squad ${k} ${f.hit || f.T && f.T.some(x => x.hit) ? 'charge' : ''}">${a.map(s => heroImg(s, 84)).join('')}</div>`;
  const stage = vs ? `<div class="lanes" style="--n:${n}">${d.T.map((t, k) => `<div class="lane t${k} ${starOn(b, k) ? 'starred' : ''}">${hpbar(t, fk(k).was, b.boss, true)}${foeView(b, p, t, fk(k), Math.min(290, 1180 / n - 24), b.w[k])}</div>`).join('')}</div>`
    : `${foeView(b, p, d, f, up ? 430 : grp ? 380 : 450, [].concat(b.w).find(w => w === p.predator) || [].concat(b.w)[0])}${side(squad.slice(0, half), 'l')}${side(squad.slice(half), 'r')}`;
  const msg = up ? grp && b.phase === 'mark' ? pick === 'bonus' ? 'Bấm vào đội giải thích thuyết phục.' : 'Bấm vào vai trả lời sai.' : '' : news(c);
  return `${scene(b.boss)}<div class="duel ${b.mode} ${up ? 'up' : ''} ${f.open ? 'opening' : ''} ${!grp && starOn(b) ? 'starred' : ''} ${f.lost ? 'ouch' : ''}">${stage}
    <div class="bar"><h2>${boss(b.boss).name}</h2>${vs ? '<span class="gap"></span>' : hpbar(d, f.was, b.boss)}${grp ? '' : hearts(d.hearts, d.maxHearts)}${dots(b, p)}</div>
    ${tops.length && !up ? `<div class="tops"><b>Dẫn đầu</b>${tops.map(t => `<span>${esc(short((st(t.id) || { name: '?' }).name))}<em>${t.score}</em></span>`).join('')}</div>` : ''}
    ${up ? '<div class="veil"></div>' + sheet(c) : ''}<div class="low">${msg ? `<p class="news">${msg}</p>` : ''}${grp && b.phase !== 'ask' ? cards(c) : ''}<div class="acts">${actions(c)}</div></div></div>`;
}

/* weapons, chosen before the fight */
function arm(id) {
  const p = packOf(id), grp = prep.mode !== 'solo', k = prep.at || 0, mine = grp ? prep.w[k] : prep.w[0], ready = grp ? prep.teams.every((t, i) => prep.w[i]) : prep.w[0];
  return `${scene(id)}${bar('Chọn vũ khí', { back: 'backprep:' + id, label: 'Chuẩn bị' })}<div class="armup"><div class="armfoe">${A.boss(id, 330)}<div class="panel"><h3>${boss(id).name}</h3><p>${boss(id).type}</p><p class="q">${grp ? 'Mỗi đội chọn một vũ khí dùng cho cả trận.' : 'Lớp chọn một vũ khí dùng cho cả trận.'} Kỹ năng nào hợp với dạng bài này?</p>${grp ? `<div class="armt" style="--n:${prep.teams.length}">${prep.teams.map((t, i) => btn('armteam:' + i, `${t.name}${prep.w[i] ? A.weapon(prep.w[i]) : '<span>?</span>'}`, i === k ? 'on' : '')).join('')}</div>` : ''}</div></div>
    <div class="rack">${armory(p).map(w => btn('take:' + w, `${A.weapon(w)}<b>${W.weapons[w].name}</b><small>${W.weapons[w].skill}</small>${S.weps[w] ? '' : A.lock}`, `${mine === w ? 'on' : ''} ${S.weps[w] ? '' : 'shut'}`)).join('')}</div></div><div class="foot">${btn('start:' + id, 'Vào trận', 'go', ready ? '' : 'disabled')}</div>`;
}

function result() {
  const { b, p, d, grp, vs } = cur(), win = d.over === 'win', rooms = R.review(p, b, W.rooms).map(id => W.rooms.find(r => r.id === id)), done = !!d.over;
  const champs = vs ? d.best.map(k => b.teams[k].name) : [], title = !done ? 'Dừng giữa trận' : vs ? champs.length === 1 ? champs[0] + ' thắng!' : champs.length ? 'Hoà nhau!' : 'Chưa đội nào ghi điểm' : win ? 'Hạ được boss!' : 'Boss vẫn đứng vững', good = win || vs && champs.length;
  const right = grp ? `<div class="lb tm">${b.teams.map((t, k) => ({ t, k, ...d.T[k] })).sort((x, y) => y.score - x.score || y.hearts - x.hearts).map((x, i) => `<div><span>${i + 1}</span><b class="${vs ? d.best.includes(x.k) ? 'm' : '' : i ? '' : 'm'}">${x.t.name}</b><span>${x.score} sát thương</span>${vs ? hearts(x.hearts, R.TEAM_HEARTS) : ''}<span>${x.right}/${3 * b.rec.filter(r => r.done).length} câu đúng</span></div>`).join('')}</div>`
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
  if (b.mode !== 'solo') { const r = p.roles[b.i]; L.push(['Câu của Hỗ trợ', `${ALPHA[r.s.a]}. ${esc(r.s.why)}`], ['Câu của Đấu sĩ', `${ALPHA[r.f.a]}. ${esc(r.f.why)}`]); }
  return L;
}
const mut = f => { hist.push(JSON.stringify(S.battle)); if (hist.length > 60) hist.shift(); frozen = false; f(S.battle, S.battle.rec[S.battle.i]); save(); draw(); };

/* screens */
Object.assign(V, { arm, battle: () => fight(), result: () => result() });

/* pop-ups */
Object.assign(O, {
  explain() { const { b, p, q } = cur(), L = layers(b, p, q); return `<h2>${/^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm'}${q.L ? `, đoạn ${q.L}` : ''}</h2>${L.slice(0, ov.n).map((l, i) => `<div class="lay" style="${i < ov.n - 1 ? 'animation:none' : ''}"><b>${l[0]}</b><div>${l[1]}</div></div>`).join('')}<div class="row">${btn('close', 'Quay lại trận')}${ov.n < L.length ? btn('layer', 'Mở ' + L[ov.n][0].toLowerCase(), 'go') : ''}</div>`; },
  special() { const { p } = cur(); return `<h2>${W.weapons[p.predator].name}</h2>${p.special.map((t, i) => `<div class="lay"><b>Bước ${i + 1}</b><div>${esc(t)}</div></div>`).join('')}<div class="row">${btn('close', 'Quay lại trận', 'go')}</div>`; },
  spin() { const x = W.bonuses[ov.show]; return `<h2>${esc(ov.name)} được bonus</h2><div class="reel">${x.name}${ov.end ? `<small>${x.t}</small>` : ''}</div><div class="row">${ov.end ? btn('close', 'Tiếp tục', 'go') : ''}</div>`; }
});

/* teacher actions */
/* fx for the boss: its strike or its healing, as the rules worked it out */
const bossTurn = (was, key) => {
  const { b, d, grp, vs } = cur(), x = d.per[b.i], one = (y, w) => y.healed ? { heal: y.healed, was: w } : { atk: 1, shield: y[key] === 'blocked', lost: y.lost };
  if (!grp) return one(x, was.hp); const on = x.filter(y => y.lost || y.healed || y[key] === 'blocked'); if (vs) return { lost: on.some(y => y.lost), T: x.map((y, k) => on.includes(y) ? one(y, was.T[k].hp) : {}) };
  const heal = on.reduce((a, y) => a + y.healed, 0); return heal ? { heal, was: was.hp } : { atk: 1, lost: on.some(y => y.lost) };
};
const bossMove = d => { const hurt = d.T && !d.max ? d.T.some(t => t.hp < t.max) : d.hp < d.max; return R.nextMove(hurt, Math.random()); };
const noise = (f, counter) => { const all = f.T || [f]; if (all.some(x => x.lost || x.atk && !x.shield)) sndBoss(S.battle.boss, { counter, lost: f.lost || all.some(x => x.lost) }); if (all.some(x => x.shield)) cue('shield', IMPACT); if (all.some(x => x.heal)) SFX.heal(); };
Object.assign(D, {
  arm(id) { const n = S.cls.st.length - prep.out.length; if (!n) return toast('Cần ít nhất một em có mặt.'); prep.w = prep.mode === 'solo' ? [prep.w && prep.w[0]] : prep.teams.map((t, i) => prep.w && prep.w[i]); prep.at = 0; go('arm', id); },
  backprep: id => go('prep', id),
  armteam(k) { prep.at = +k; draw(); },
  take(w) {
    if (!S.weps[w] && !twice('w' + w, 'Vũ khí này chưa học hoặc chưa nhận.')) return; S.weps[w] = true; prep.w[prep.at] = w; SFX.lock(); save(); if (!R.isGood(packOf(S.arg), w)) toast('Boss kháng vũ khí này, sát thương giảm 20%.');
    if (prep.mode !== 'solo') { const n = prep.teams.findIndex((t, i) => !prep.w[i]); if (n >= 0) prep.at = n; } draw();
  },
  start(id) {
    const p = packOf(id), present = S.cls.st.map(s => s.id).filter(x => !prep.out.includes(x)), grp = prep.mode !== 'solo'; if (!prep.w || prep.w.some(w => !w) || !present.length) return;
    S.battle = { v: 2, boss: id, mode: prep.mode, present, teams: grp ? prep.teams : [], w: grp ? prep.w : prep.w[0], i: 0, phase: 'boss', special: 0, fin: false, saved: false, rec: p.questions.map(() => ({ done: false, skip: false, bonus: [], shield: null, move: 'atk', late: false, ...(grp ? { res: prep.teams.map(() => ({ s: 1, t: 1, f: 1 })), star: prep.teams.map(() => false) } : { wrong: [], evid: [], star: false }) })) };
    hist = []; setT(60); SFX.intro(); fx = grp && prep.mode === 'versus' ? { T: prep.teams.map(() => ({ atk: 1 })) } : { atk: 1 }; go('battle');
  },
  star(k) { const { b } = cur(); if (starGone(b, k)) return toast('Ngôi sao đã dùng ở câu trước.'); const on = !starOn(b, k); mut((b, r) => { b.rec.forEach(x => { if (b.mode === 'solo') x.star = false; else x.star[k] = false; }); if (b.mode === 'solo') r.star = on; else r.star[k] = on; }); if (on) SFX.star(); },
  open() { if (cur().r.skip) return toast('Câu này đang được bỏ qua.'); fx = { open: 1 }; mut(b => b.phase = 'ask'); SFX.open(); },
  shut: () => mut(b => b.phase = 'boss'),
  /* only shown at 0:00, and only the teacher sets it off */
  late() { const { d } = cur(), move = bossMove(d); hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.late = true; r.move = move; b.phase = 'late'; fx = bossTurn(d, 'late'); noise(fx); save(); draw(); },
  reveal() { T.run = false; mut(b => b.phase = 'mark'); SFX.lock(); },
  back: () => { pick = null; mut(b => b.phase = 'ask'); },
  role: (k, z) => mut((b, r) => r.res[k][z] = r.res[k][z] ? 0 : 1),
  who(id) {
    const { b, grp } = cur(); if (b.phase !== 'mark') return;
    if (pick === 'bonus') return D.spin(grp ? +id : id); if (grp) return;
    if (pick === 'evid') { pick = null; SFX.ding(); return mut((b, r) => r.evid = r.evid.includes(id) ? r.evid.filter(x => x !== id) : [...r.evid, id]); }
    SFX.tap(); mut((b, r) => r.wrong = r.wrong.includes(id) ? r.wrong.filter(x => x !== id) : [...r.wrong, id]);
  },
  strike() {
    const { p, d: was, grp, vs } = cur(); pick = null; hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.done = true; b.phase = 'hit'; frozen = false; const d = R.derive(p, b), x = d.per[b.i];
    const f = (y, w) => y.dmg ? { hit: 1, dmg: y.dmg, crit: y.crit, star: y.star, was: w } : {}, dmg = grp ? x.reduce((a, y) => a + y.dmg, 0) : x.dmg;
    fx = vs ? { T: x.map((y, k) => f(y, was.T[k].hp)) } : grp ? f({ dmg, crit: x.some(y => y.crit), star: x.some(y => y.star && y.dmg) }, was.hp) : f(x, was.hp); if (dmg) sndStrike([].concat(b.w).filter((w, k) => !grp || x[k].dmg), { crit: grp ? x.some(y => y.dmg && (y.crit || y.star)) : x.crit || x.star, fall: d.hp === 0 && !vs }); else cue('dodge', IMPACT); save(); draw();
  },
  shield(x) { cue('shield', IMPACT); fx = { shield: 1 }; mut((b, r) => r.shield = x); },
  counter() { const { d } = cur(), move = bossMove(d); hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.shield = 'fail'; r.move = move; frozen = false; fx = bossTurn(d, 'counter'); noise(fx, true); save(); draw(); },
  final() { const { b, d, vs } = cur(); hist.push(JSON.stringify(S.battle)); S.battle.fin = true; fx = vs ? { T: d.T.map(t => t.win && t.hp > 0 ? { hit: 1, final: 1, dmg: t.hp, was: t.hp } : {}) } : { hit: 1, final: 1, dmg: d.hp, was: d.hp }; sndStrike([].concat(b.w).filter((w, k) => !vs || d.T[k].win), { crit: true, fall: true }); save(); draw(); },
  fix: () => { pick = null; mut((b, r) => { r.done = false; r.shield = null; b.fin = false; b.phase = 'mark'; }); },
  jump(i) { i = +i; if (i < 0 || i >= S.battle.rec.length) return; SFX.turn(); pick = null; if (!S.battle.rec[i].done) setT(60); mut(b => { b.i = i; b.phase = b.rec[i].done ? 'hit' : 'boss'; }); },
  next() { const b = S.battle, n = b.rec.length; for (let k = 1; k <= n; k++) { const i = (b.i + k) % n; if (!b.rec[i].done && !b.rec[i].skip) return D.jump(i); } SFX.tap(); go('result'); },
  skip: () => { pick = null; mut((b, r) => { r.skip = !r.skip; b.fin = false; if (r.skip) { r.done = false; r.late = false; r.shield = null; if (b.mode === 'solo') r.star = false; else r.star = r.star.map(() => false); } b.phase = 'boss'; }); toast(S.battle.rec[S.battle.i].skip ? 'Câu này không tính. Máu boss đã giảm theo.' : 'Câu này được tính lại.'); },
  undo() { if (!hist.length) return; S.battle = JSON.parse(hist.pop()); pick = null; ov = null; save(); draw(); },
  explain() { T.run = false; ov = { t: 'explain', n: 0 }; draw(); },
  layer() { ov.n++; SFX.tap(); draw(); },
  special() { hist.push(JSON.stringify(S.battle)); S.battle.special++; ov = { t: 'special' }; save(); SFX.loot(); draw(); },
  pickm(k) { pick = pick === k ? null : k; if (pick === 'bonus' && S.battle.mode === 'solo' && !R.bonusPool(S.battle).length) { pick = null; toast('Trận này đã dùng đủ 3 bonus.'); } draw(); },
  spin(who) {
    const { b } = cur(), pool = R.bonusPool(b, who); if (!pool.length) return toast('Đội này đã dùng đủ 2 bonus.');
    pick = null; const k = pool[Math.random() * pool.length | 0]; ov = { t: 'spin', show: pool[0], name: b.mode !== 'solo' ? b.teams[who].name : st(who).name }; let n = 0; hist.push(JSON.stringify(b)); b.rec[b.i].bonus.push({ k, who }); save(); draw();
    spinT = setInterval(() => { if (!ov || ov.t !== 'spin') return clearInterval(spinT); n++; if (n > 15) { clearInterval(spinT); ov.show = k; ov.end = true; SFX.loot(); } else { ov.show = Object.keys(W.bonuses)[n % 5]; SFX.spin(); } draw(); }, 90);
  },
  finish() { const { d } = cur(); d.over === 'lose' ? SFX.lose() : SFX.win(); go('result'); },
  resume: () => go('battle'),
  rest() { T.run = false; save(); go('title'); toast('Đã lưu. Buổi sau bấm “Đánh tiếp trận đang dở”.'); },
  commit() {
    const { b, p, d } = cur(); if (b.saved) return; b.saved = true; if (d.over === 'win') S.beaten[b.boss] = true;
    if (b.mode === 'solo') d.totals.forEach(x => { const s = st(x.id); if (!s) return; const old = s.rec[b.boss], ok = x.total > 0 && x.right >= Math.ceil(p.needRate * x.total - 1e-9); if (x.total && !(old && old.ok && !ok)) s.rec[b.boss] = { right: x.right, total: x.total, ok }; s.dmg += x.score; if (d.mvp.includes(x.id)) s.mvp++; });
    save(); SFX.ding(); draw(); toast(b.mode === 'solo' ? 'Đã ghi vào bản đồ của từng em.' : 'Đã ghi kết quả của lớp.');
  },
  leave(to) { if (!S.battle.saved && !twice('leave', 'Kết quả chưa được ghi.')) return; S.battle = null; hist = []; enter(to || 'map'); },
  again() { if (!S.battle.saved && !twice('again', 'Kết quả chưa được ghi.')) return; const id = S.battle.boss; S.battle = null; enter('prep', id); }
});
