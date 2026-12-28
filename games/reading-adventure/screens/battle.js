/* Boss battle (solo and team), marking, bonuses, result. */
const hearts = (n, m) => `<span class="hearts">${Array.from({ length: m }, (_, i) => A.heart(i < n)).join('')}</span>`;
const cur = () => { const b = S.battle, p = packOf(b.boss); return { b, p, q: p.questions[b.i], r: b.rec[b.i], d: R.derive(p, b) }; };
const armory = p => [...W.rooms.map(r => r.w), p.predator].filter(w => !W.weapons[w].shield);
const hpbar = (d, b) => { const now = d.hp / d.max || 0, was = fx && fx.was !== undefined ? fx.was / d.max : now; return `<div class="hp"><div class="tr"><u style="--a:${was};--b:${now}"></u><i style="--a:${was};--b:${now}"></i></div>${A.thumb(b.boss)}<b>${d.hp} / ${d.max}</b></div>`; };
const dots = (b, p) => `<div class="dots">${p.questions.map((q, i) => btn('jump:' + i, i + 1, `${i === b.i ? 'on ' : ''}${b.rec[i].skip ? 'sk ' : ''}${b.rec[i].done ? 'd' : ''}`)).join('')}</div>`;
function arena(b, p, d, good, h = 330) {
  const f = fx || {}, pred = f.hit && [].concat(f.w).includes(p.predator) && A.has('predator/' + p.predator), state = d.hp === 0 ? (f.hit ? 'defeat' : 'dead') : f.hit ? 'hit' : f.atk ? 'attack' : 'idle', team = b.mode === 'team';
  return `<div class="arena ${f.hit ? 'struck' : ''} ${h < 200 ? 'low' : ''}">${team ? '' : `<div class="dial"><s></s><span class="clock"></span></div>`}<div class="bossbox ${good && d.hp ? 'reveal' : ''}">${A.boss(b.boss, h, state, { rage: d.hp > 0 && d.hp <= d.max * .35 })}</div>${team ? '' : `<div class="squad ${f.hit ? 'charge' : ''}">${b.present.slice(0, 5).map(i => st(i) ? heroImg(st(i), 58) : '').join('')}</div>`}${pred ? `<div class="diver">${A.diver(p.predator)}</div>` : f.hit ? `<div class="slash">${A.weapon([].concat(f.w).find(w => w === p.predator) || [].concat(f.w).find(Boolean))}</div>` : ''}${f.hit ? A.vfx(f.crit ? 'critical' : W.fx[pred ? p.predator : [].concat(f.w).find(w => w === p.predator) || [].concat(f.w).find(Boolean)]) + (d.hp === 0 ? A.vfx('curse', 'end') : '') : f.atk && d.hp ? A.vfx(W.bossFx[b.boss], 'atk') : f.shield ? A.vfx('shield', 'now') : ''}${f.hit ? `<div class="dmg ${f.crit ? 'crit' : ''}">${A.img('u-splat')}<span>${f.crit ? '<small>Chí mạng</small>' : ''}${f.dmg}</span></div>` : ''}${f.atk && d.hp ? '<div class="claws"></div>' : ''}</div>`;
}
const wepBtn = (w, on, act) => btn(act, `${A.weapon(w)}<span>${W.weapons[w].name}</span>${S.weps[w] ? '' : A.lock}`, `wp ${on ? 'on' : ''} ${S.weps[w] ? '' : 'shut'}`);
const usedHeads = (b, p) => b.rec.map((r, i) => r.done && i !== b.i ? p.questions[i].a : null);
const headList = (b, p, q, show) => Object.entries(p.headings).map(([k, t]) => `<div class="${b.mode === 'team' ? 'o' : ''} ${show && k === q.a ? 'ok' : show || usedHeads(b, p).includes(k) ? 'no' : ''}"><b>${k}</b><span>${esc(t)}</span></div>`).join('');
function actions(b, p, r, d) {
  const last = d.over || !b.rec.some((x, i) => !x.done && !x.skip && i !== b.i);
  const special = [].concat(r.w).includes(p.predator) && R.specialsLeft(b) > 0 && b.phase === 'ask' ? btn('special', 'Chiêu đặc biệt', 'gold') : '';
  if (b.phase === 'ask') return special + btn('reveal', 'Mở đáp án', 'go');
  if (b.phase === 'mark') return btn('back', 'Che đáp án') + btn('strike', 'Tung đòn', 'go');
  const pend = b.mode === 'solo' && d.per[b.i] && d.per[b.i].counter === 'pending';
  if (pend) return btn('shield:ok', 'Chỉ đúng câu dẫn chứng, khiên đỡ', 'gold') + btn('shield:fail', 'Chưa đúng, mất 1 tim', 'go');
  const more = d.over === 'win' && b.rec.some(x => !x.done && !x.skip);
  return btn('fix', 'Sửa kết quả') + (b.mode === 'solo' ? btn('pickm:evid', 'Điểm dẫn chứng +5', pick === 'evid' ? 'gold' : '') : '') + btn('pickm:bonus', 'Bonus giải thích', pick === 'bonus' ? 'gold' : '') + (more ? btn('next', 'Làm nốt câu còn lại') : '') + (last ? btn('finish', 'Xem kết quả', 'go') : btn('next', 'Câu tiếp', 'go'));
}
function soloFight() {
  const { b, p, q, r, d } = cur(), show = b.phase !== 'ask', good = r.w && R.isGood(p, r.w), per = d.per[b.i];
  const text = p.headings ? `<div class="no">Câu ${q.no}. Chọn heading cho đoạn ${q.L}</div><div class="hs">${headList(b, p, q, show)}</div>` : `<div class="no">${/^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm'}, ${p.limit}</div><div class="big">${esc(q.q).replace('______', `<span class="blank">${show ? esc(q.a) : '&nbsp;'}</span>`)}</div>`;
  const note = b.phase === 'ask' ? 'Lớp thống nhất vũ khí, rồi cùng giơ đáp án.' : b.phase === 'mark' ? 'Bấm tên những em trả lời sai.' : pick === 'evid' ? 'Bấm tên em chỉ đúng câu dẫn chứng.' : pick === 'bonus' ? 'Bấm tên em giải thích thuyết phục.' : per && per.counter === 'pending' ? 'Dưới nửa lớp đúng: boss phản công! Tìm câu dẫn chứng trên phiếu.' : per ? `${per.right}/${b.present.length} em đúng, mỗi em gây ${per.hit}.${{ blocked: ' Bonus đã chặn đòn phản công.', shielded: ' Khiên đã đỡ đòn.', hurt: ' Lớp mất 1 tim.' }[per.counter] || ''}` : '';
  const rows = Math.ceil(b.present.length / 2), rh = Math.min(42, Math.floor(470 / rows) - 5);
  return `${scene(b.boss)}<div class="fight"><div class="main"><div class="bar"><h2>${boss(b.boss).name}</h2>${hpbar(d, b)}${hearts(d.hearts, d.maxHearts)}${dots(b, p)}</div>${arena(b, p, d, good && b.phase !== 'hit' || good && fx, p.headings ? 186 : 268)}
    <div class="ask">${text}</div><div class="weps">${armory(p).map(w => wepBtn(w, r.w === w, 'wep:' + w)).join('')}</div><div class="acts">${actions(b, p, r, d)}</div></div>
    <div class="side"><h3>${esc(S.cls.name)}</h3><p class="hintl">${note}</p><div class="roll ${pick ? 'pick' : ''}" style="--rh:${rh}px">${b.present.map(id => { const x = d.st[id], bad = show && r.wrong.includes(id), s = st(id); return btn('who:' + id, `<span>${esc(s ? short(s.name) : '?')}</span><em>${x.dmg + x.evid || ''}</em>`, show ? (bad ? 'bad' : 'good' + (fx && fx.hit ? ' fly' : '')) : ''); }).join('')}</div></div></div>`;
}
function teamFight() {
  const { b, p, q, r, d } = cur(), show = b.phase !== 'ask', ro = p.roles[b.i];
  const opts = x => x.o.map((t, i) => `<div class="o ${show ? (i === x.a ? 'ok' : 'no') : ''}"><b>${ALPHA[i]}</b><span>${esc(t)}</span></div>`).join('');
  return `${scene(b.boss)}<div class="tfight"><div class="bar"><h2>${boss(b.boss).name}</h2>${hpbar(d, b)}${dots(b, p)}</div>
    <div class="tmid">${arena(b, p, d, r.w.some(w => w && R.isGood(p, w)) && (b.phase !== 'hit' || fx), 214)}<div class="teams" style="--n:${b.teams.length}">${b.teams.map((t, k) => {
    const x = d.T[k], row = (d.per[b.i] || [])[k] || {}, res = r.res[k];
    return `<div class="tc t${k} ${row.resting ? 'rest' : ''} ${fx && fx.hit && row.dmg ? 'gain' : ''}" ${pick === 'bonus' ? `data-a="who:${k}" style="outline:3px dashed var(--gold);cursor:pointer"` : ''}><h3>${t.name}<em>${x.dmg}</em>${hearts(x.hearts, 3)}</h3><div class="mw">${armory(p).map(w => btn(`twep:${k}:${w}`, A.weapon(w), `${r.w[k] === w ? 'on' : ''} ${S.weps[w] ? '' : 'shut'}`, `title="${W.weapons[w].name}" aria-label="${W.weapons[w].name}"`)).join('')}</div><span class="wn">${r.w[k] ? W.weapons[r.w[k]].name : 'Chọn vũ khí'}</span>
      ${show ? `<div class="rr">${['s', 't', 'f'].map(z => btn(`role:${k}:${z}`, `${R.ROLES[z].name}<br>${res[z] ? 'đúng' : 'sai'}`, res[z] ? 'y' : 'n', b.phase === 'hit' ? 'disabled' : '')).join('')}</div>` : ''}<span class="note">${row.resting ? 'Nghỉ lượt này' : row.note || ''}${b.phase === 'hit' && row.dmg ? ` <b>+${row.dmg}</b>` : ''}</span></div>`;
  }).join('')}</div></div>
    <div class="ro"><div><h3>Hỗ trợ<small>Đoạn ${q.L} nói về gì?</small></h3>${opts(ro.s)}</div><div class="t"><h3>Đỡ đòn<small>Câu ${q.no}, chọn heading cho đoạn ${q.L}</small></h3>${headList(b, p, q, show)}</div><div><h3>Đấu sĩ<small>Heading nào che trọn đoạn ${q.L}?</small></h3>${opts(ro.f)}</div></div>
    <div class="acts">${b.phase === 'mark' ? '<p style="align-self:center">Bấm vào vai trả lời sai.</p>' : pick === 'bonus' ? '<p style="align-self:center">Bấm vào đội giải thích thuyết phục.</p>' : ''}${actions(b, p, r, d)}</div></div>`;
}
function result() {
  const { b, p, d } = cur(), win = d.over === 'win', rooms = R.review(p, b, W.rooms).map(id => W.rooms.find(r => r.id === id)), team = b.mode === 'team';
  const top = team ? Math.max(...d.T.map(t => t.dmg)) : 0;
  const right = team ? `<div class="lb tm">${b.teams.map((t, k) => ({ t, ...d.T[k] })).sort((x, y) => y.dmg - x.dmg).map((x, i) => `<div><span>${i + 1}</span><b class="${x.dmg === top ? 'm' : ''}">${x.t.name}</b><span>${x.dmg} sát thương</span><span>${x.right} câu đúng</span></div>`).join('')}</div>`
    : `<div class="lb" style="grid-template-rows:repeat(${Math.ceil(d.totals.length / 2)},auto)">${d.totals.map((x, i) => { const s = st(x.id), ok = x.total && x.right >= Math.ceil(p.needRate * x.total - 1e-9); return `<div><span>${i + 1}</span><b class="${d.mvp.includes(x.id) ? 'm' : ''}">${esc(s ? s.name : '?')}</b><span>${x.score}</span><span class="pill ${ok ? '' : 're'}">${x.right}/${x.total} ${ok ? 'Đã nắm' : 'Cần ôn'}</span></div>`; }).join('')}</div>`;
  const names = d.mvp ? d.mvp.map(i => st(i) ? st(i).name : '?') : [];
  return `${scene(b.boss)}<div class="result"><div class="l"><h1>${win ? 'Hạ được boss!' : d.over ? 'Boss vẫn đứng vững' : 'Dừng giữa trận'}</h1>${win ? (!team && d.mvp.length && st(d.mvp[0]) ? `<div class="podium">${heroImg(st(d.mvp[0]), 170)}</div>` : `<div class="podium">${guide(170)}</div>`) : A.boss(b.boss, 220)}
    ${!team && names.length ? `<p>MVP</p><p class="mvp">${esc(names.slice(0, 3).join(', '))}${names.length > 3 ? ` và ${names.length - 3} em` : ''}</p>` : ''}${!win && rooms.length ? `<p>Nên ôn lại phòng <b>${rooms.map(r => r.name).join('</b> và <b>')}</b></p>` : ''}${team ? '<p>Trận đồng đội để luyện tập, không tính vào bản đồ riêng.</p>' : ''}
    <div class="row" style="justify-content:center">${b.saved ? '' : btn('commit', team ? 'Ghi kết quả' : 'Ghi vào bản đồ từng em', 'go')}${b.saved ? btn('leave', 'Về bản đồ', 'go') : btn('resume', 'Quay lại trận')}${win ? '' : btn('leave:hall', 'Về sảnh ôn')}${btn('again', 'Đánh lại')}</div></div><div class="panel" style="display:grid">${right}</div></div>`;
}
/* ---------- overlays ---------- */
function layers(b, p, q) {
  const pair = a => a.map(x => `<div class="pair"><i>${esc(x[0])}</i><span>trong bài là</span><i>${esc(x[1])}</i></div>`).join(''), L = [];
  if (q.kind) L.push(['Loại từ cần điền', esc(q.kind)]);
  L.push(['Câu dẫn chứng', esc(q.ev)]); if (q.sum) L.push(['Ý chính của đoạn', esc(q.sum)]);
  L.push(['Paraphrase', pair(q.para)], ['Bẫy', q.traps.map(t => `<p><b>${esc(t[0])}</b>: ${esc(t[1])}</p>`).join('')], ['Đáp án', esc(p.headings ? `${q.a}. ${p.headings[q.a]}` : q.a)]);
  if (b.mode === 'team') { const r = p.roles[b.i]; L.push(['Câu của Hỗ trợ', `${ALPHA[r.s.a]}. ${esc(r.s.why)}`], ['Câu của Đấu sĩ', `${ALPHA[r.f.a]}. ${esc(r.f.why)}`]); }
  return L;
}
const mut = f => { hist.push(JSON.stringify(S.battle)); if (hist.length > 60) hist.shift(); frozen = false; f(S.battle, S.battle.rec[S.battle.i]); save(); draw(); };

/* screens */
Object.assign(V, {
  battle: () => S.battle.mode === 'team' ? teamFight() : soloFight(),
  result: () => result()
});

/* pop-ups */
Object.assign(O, {
  explain() { const { b, p, q } = cur(), L = layers(b, p, q); return `<h2>${/^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm'}${q.L ? `, đoạn ${q.L}` : ''}</h2>${L.slice(0, ov.n).map((l, i) => `<div class="lay" style="${i < ov.n - 1 ? 'animation:none' : ''}"><b>${l[0]}</b><div>${l[1]}</div></div>`).join('')}<div class="row">${btn('close', 'Quay lại trận')}${ov.n < L.length ? btn('layer', 'Mở ' + L[ov.n][0].toLowerCase(), 'go') : ''}</div>`; },
  special() { const { p } = cur(); return `<h2>${W.weapons[p.predator].name}</h2>${p.special.map((t, i) => `<div class="lay"><b>Bước ${i + 1}</b><div>${esc(t)}</div></div>`).join('')}<div class="row">${btn('close', 'Vào đánh', 'go')}</div>`; },
  spin() { const x = W.bonuses[ov.show]; return `<h2>${esc(ov.name)} được bonus</h2><div class="reel">${x.name}${ov.end ? `<small>${x.t}</small>` : ''}</div><div class="row">${ov.end ? btn('close', 'Tiếp tục', 'go') : ''}</div>`; }
});

/* teacher actions */
Object.assign(D, {
  start(id) {
    const p = packOf(id), present = S.cls.st.map(s => s.id).filter(x => !prep.out.includes(x)); if (!present.length) return toast('Cần ít nhất một em có mặt.');
    S.weps[p.predator] = true; run(id).chest = true; const team = prep.mode === 'team';
    S.battle = { boss: id, mode: prep.mode, present, teams: team ? prep.teams : [], i: 0, phase: 'ask', special: 0, saved: false, rec: p.questions.map(() => team ? { w: prep.teams.map(() => null), res: prep.teams.map(() => ({ s: 1, t: 1, f: 1 })), done: false, skip: false, bonus: [] } : { w: null, wrong: [], done: false, skip: false, evid: [], bonus: [], shield: null }) };
    hist = []; setT(60); SFX.roar(); fx = { atk: 1 }; go('battle');
  },
  wep(w) { if (!S.weps[w] && !twice('w' + w, 'Vũ khí này chưa học ở sảnh.')) return; S.weps[w] = true; mut((b, r) => r.w = w); const { p } = cur(); if (!R.isGood(p, w)) toast('Boss kháng vũ khí này, sát thương giảm một nửa.'); },
  twep(k, w) { if (!S.weps[w] && !twice('w' + w, 'Vũ khí này chưa học ở sảnh.')) return; S.weps[w] = true; mut((b, r) => r.w[k] = w); },
  reveal() { const { b, r, d } = cur(); if (r.skip) return toast('Câu này đang được bỏ qua.'); const miss = b.mode === 'team' ? r.w.some((w, k) => !w && !(d.per[b.i][k] || {}).resting) : !r.w; if (miss) return toast(b.mode === 'team' ? 'Mỗi đội chọn một vũ khí trước.' : 'Lớp chọn vũ khí trước.'); T.run = false; mut(b => b.phase = 'mark'); SFX.ding(); },
  back: () => mut(b => b.phase = 'ask'),
  role: (k, z) => mut((b, r) => r.res[k][z] = r.res[k][z] ? 0 : 1),
  who(id) {
    const { b, r } = cur();
    if (pick === 'bonus') return D.spin(b.mode === 'team' ? +id : id); if (b.mode === 'team') return;
    if (pick === 'evid') { pick = null; SFX.ding(); return mut((b, r) => r.evid = r.evid.includes(id) ? r.evid.filter(x => x !== id) : [...r.evid, id]); }
    if (b.phase !== 'mark') return toast(b.phase === 'ask' ? 'Mở đáp án rồi mới chấm.' : 'Bấm “Sửa kết quả” để chấm lại.');
    SFX.tap(); mut((b, r) => r.wrong = r.wrong.includes(id) ? r.wrong.filter(x => x !== id) : [...r.wrong, id]);
  },
  strike() {
    const { p, d: d0 } = cur(); hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.done = true; b.phase = 'hit'; frozen = false; const d = R.derive(p, b), per = d.per[b.i];
    const dmg = b.mode === 'team' ? per.reduce((a, x) => a + x.dmg, 0) : per.dmg; fx = dmg ? { hit: 1, was: d0.hp, dmg, w: r.w, crit: per.crit } : { atk: 1 }; dmg ? SFX.hit() : SFX.roar(); if (d.hp === 0) SFX.win();
    save(); draw(); if (per.counter === 'pending') { setT(20); setTimeout(() => { if (S.view === 'battle' && S.battle === b && b.phase === 'hit' && !ov && r.shield === null) { fx = { atk: 1 }; SFX.roar(); draw(); } }, 1900); }
  },
  shield(x) { x === 'ok' ? SFX.ding() : SFX.no(); if (x === 'ok') fx = { shield: 1 }; mut((b, r) => r.shield = x); },
  fix: () => { pick = null; mut((b, r) => { r.done = false; r.shield = null; b.phase = 'mark'; }); },
  jump(i) { i = +i; if (i < 0 || i >= S.battle.rec.length) return; pick = null; const b = S.battle; if (!b.rec[i].done) { const prev = b.rec.slice(0, i).reverse().find(r => r.done); if (prev) { if (b.mode === 'team') b.rec[i].w = b.rec[i].w.map((w, k) => w || prev.w[k]); else b.rec[i].w = b.rec[i].w || prev.w; } setT(60); } mut(b => { b.i = i; b.phase = b.rec[i].done ? 'hit' : 'ask'; }); },
  next() { const b = S.battle, n = b.rec.length; for (let k = 1; k <= n; k++) { const i = (b.i + k) % n; if (!b.rec[i].done && !b.rec[i].skip) return D.jump(i); } go('result'); },
  skip: () => { pick = null; mut((b, r) => { r.skip = !r.skip; if (r.skip) { r.done = false; b.phase = 'ask'; } }); toast(S.battle.rec[S.battle.i].skip ? 'Câu này không tính. Máu boss đã giảm theo.' : 'Câu này được tính lại.'); },
  undo() { if (!hist.length) return; S.battle = JSON.parse(hist.pop()); pick = null; ov = null; save(); draw(); },
  explain() { T.run = false; ov = { t: 'explain', n: 0 }; draw(); },
  layer() { ov.n++; SFX.tap(); draw(); },
  special() { hist.push(JSON.stringify(S.battle)); S.battle.special++; ov = { t: 'special' }; save(); SFX.loot(); draw(); },
  pickm(k) { pick = pick === k ? null : k; if (pick === 'bonus' && S.battle.mode === 'solo' && !R.bonusPool(S.battle).length) { pick = null; toast('Trận này đã dùng đủ 3 bonus.'); } draw(); },
  spin(who) {
    const { b } = cur(), pool = R.bonusPool(b, who); if (!pool.length) return toast('Đội này đã dùng đủ 2 bonus.');
    pick = null; const k = pool[Math.random() * pool.length | 0]; ov = { t: 'spin', show: pool[0], name: b.mode === 'team' ? b.teams[who].name : st(who).name }; let n = 0; hist.push(JSON.stringify(b)); b.rec[b.i].bonus.push({ k, who }); save(); draw();
    spinT = setInterval(() => { if (!ov || ov.t !== 'spin') return clearInterval(spinT); n++; if (n > 15) { clearInterval(spinT); ov.show = k; ov.end = true; SFX.loot(); } else { ov.show = Object.keys(W.bonuses)[n % 5]; SFX.spin(); } draw(); }, 90);
  },
  finish() { const { d } = cur(); d.over === 'win' ? 0 : SFX.lose(); go('result'); },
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
