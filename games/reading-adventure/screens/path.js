/* The road to a boss: tent, small monsters, chest. */
function quiz(q, o, art, dead) {
  const done = o.pick === q.a || dead;
  return `<div class="quiz"><div class="foe ${done ? 'dead' : ''}">${art}</div><div class="q">${q.src ? `<div class="eg">${esc(q.src)}</div>` : ''}<p>${esc(q.q)}</p><div class="opts">${q.o.map((x, i) => btn('ans:' + i, `${ALPHA[i]}. ${esc(x)}`, done && i === q.a ? 'ok' : (o.bad || []).includes(i) ? 'no' : '')).join('')}</div>${done ? `<p class="why">${esc(q.why)}</p>` : ''}</div></div>`;
}

/* screens */
Object.assign(V, {
  crusade(id) {
    const b = boss(id), p = packOf(id), r = run(id), kills = r.mon.filter(Boolean).length, w = W.weapons[p.predator];
    const d = [['tent', A.tent(), 'Lều học', p.tent.steps.length + ' bước làm bài', r.tent], ['foes', A.pic('enemy/2', 'imp'), 'Quái nhỏ', `Hạ ${kills}/4 con, được ${kills * 25} XP`, kills >= 3], ['chest', A.chest(r.chest), 'Rương', r.chest ? w.name : 'Thiên địch của boss', r.chest], ['prep', A.weapon('khien'), 'Chuẩn bị', 'Phát phiếu, chọn chế độ', false], ['fight', A.thumb(id), b.name, b.type, S.beaten[id]]];
    const live = d.findIndex(x => !x[4]);
    return `${scene(id)}${bar('Đường tới ' + b.name, { back: 'go:map', label: 'Về bản đồ' })}<div class="rooms" style="--n:5">${d.map((x, i) => `<button class="door ${x[4] ? 'done' : ''} ${i === live ? 'live' : ''}" data-a="door:${x[0]}">${x[1]}<b>${x[2]}</b><span>${x[3]}</span>${x[0] === 'prep' && kills < 3 ? A.lock : ''}</button>`).join('')}</div>`;
  },
  tent(id) {
    const p = packOf(id), n = room.n, s = p.tent.steps;
    return `${A.scene('hall')}${bar(boss(id).type, { back: 'go:crusade:' + id, label: 'Rời lều' })}<div class="teach"><div class="steps">${s.map((t, i) => btn('tstep:' + i, `${i + 1}. ${t.h}`, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><p>${s[n].t}</p><div class="eg">${fmt(p.tent.eg, n + 1)}</div><div class="eg">${fmt(p.tent.src, n + 1)}</div></div></div><div class="foot">${btn('tstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${btn(n === s.length - 1 ? 'tdone' : 'tstep:' + (n + 1), n === s.length - 1 ? 'Xong, ra gặp quái' : 'Bước tiếp', 'go')}</div>`;
  },
  foes(id) {
    const p = packOf(id), r = run(id), i = foe.n;
    return `${scene(id)}${bar('Quái nhỏ', { back: 'go:crusade:' + id, label: 'Rời phòng', extra: `<div class="dots">${p.monsters.map((m, k) => btn('foe:' + k, k + 1, (k === i ? 'on ' : '') + (r.mon[k] ? 'd' : ''))).join('')}</div>` })}${quiz(p.monsters[i], foe, A.imp(i, r.mon[i]), r.mon[i])}<div class="foot">${btn('foe:' + (i - 1), 'Con trước', '', i ? '' : 'disabled')}${i < p.monsters.length - 1 ? btn('foe:' + (i + 1), 'Con tiếp', 'go') : btn('door:chest', 'Tới rương', 'go')}</div>`;
  },
  chest(id) {
    const p = packOf(id), w = W.weapons[p.predator], r = run(id);
    return `${A.scene('hall')}<div class="loot">${r.chest ? `<h2>${w.name}</h2><div class="prize">${A.weapon(p.predator)}</div><p>${w.skill}</p><p>Có một chiêu đặc biệt, dùng một lần mỗi trận.</p>${btn('go:prep:' + id, 'Tới phòng chuẩn bị', 'go')}` : `<h2>${p.predatorHint}</h2><button class="ghost" data-a="openchest">${A.chest(false)}</button><p>Lớp đoán xong thì bấm vào rương.</p>`}</div>${bar('Rương vũ khí', { back: 'go:crusade:' + id, label: 'Rời phòng' })}`;
  }
});

/* teacher actions */
Object.assign(D, {
  tstep(n) { room = { n: Math.max(0, +n) }; draw(); },
  tdone() { run(S.arg).tent = true; enter('foes', S.arg); },
  foe(n) { foe = { n: +n }; draw(); },
  ans(i) { i = +i; let q, o; if (S.view === 'room') { const r = W.rooms.find(x => x.id === S.arg); q = r.quiz[room.n - r.teach.length]; o = room; } else { q = packOf(S.arg).monsters[foe.n]; o = foe; } if (o.pick === q.a) return; if (i === q.a) { o.pick = i; SFX.ding(); if (S.view === 'foes') { run(S.arg).mon[foe.n] = true; save(); } } else { o.bad = [...(o.bad || []), i]; SFX.no(); } draw(); },
  door(k) { const id = S.arg, r = run(id), kills = r.mon.filter(Boolean).length; if (k === 'fight') k = 'prep'; if (k === 'prep' && kills < 3 && !twice('prep' + id, 'Cửa boss mở khi hạ ít nhất 3 quái nhỏ.')) return; enter(k, id); },
  openchest() { const c = $('.chest'); if (c.classList.contains('open')) return; c.classList.add('open'); c.outerHTML = A.chest(true); $('.chest').classList.add('open'); SFX.chest(); const id = S.arg; setTimeout(() => { SFX.loot(); run(id).chest = true; S.weps[packOf(id).predator] = true; save(); if (S.view === 'chest') draw(); }, 750); }
});
