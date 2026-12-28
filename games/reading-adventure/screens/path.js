/* Before a boss: a few side questions unlock the weapon that suits it. Four at a time, three right to pass;
   a failed try starts over with other questions. The lesson (tent) can be opened from here at any point.
   Every fight asks again: the weapon is put away when the class leaves the fight.
   S.run[id] = { tries, quest: { list: question numbers, n: where the class is, ans: what it chose } } */
const NEED = 3, ASK = 4;
function quiz(q, o, art, dead) {
  const done = o.pick === q.a || dead;
  return `<div class="quiz"><div class="foe ${done ? 'dead' : ''}">${art}</div><div class="q">${q.src ? `<div class="eg">${esc(q.src)}</div>` : ''}<p>${esc(q.q)}</p><div class="opts">${q.o.map((x, i) => btn('ans:' + i, `${ALPHA[i]}. ${esc(x)}`, done && i === q.a ? 'ok' : (o.bad || []).includes(i) ? 'no' : '')).join('')}</div>${done ? `<p class="why">${esc(q.why)}</p>` : ''}</div></div>`;
}
const newQuest = id => {
  const u = run(id), all = packOf(id).quests.map((q, i) => i), sets = Math.max(1, Math.floor(all.length / ASK)), k = (u.tries = (u.tries ?? -1) + 1) % sets, list = all.slice(k * ASK, k * ASK + ASK);
  for (let i = list.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[list[i], list[j]] = [list[j], list[i]]; }
  return u.quest = { list, n: 0, ans: [] };
};
const questOf = id => run(id).quest, rightIn = (id, z) => z.ans.filter((a, i) => a === packOf(id).quests[z.list[i]].a).length;

/* screens */
Object.assign(V, {
  unlock(id) {
    const b = boss(id), p = packOf(id), w = W.weapons[p.predator], z = questOf(id), top = (extra = '') => bar('Mở khoá vũ khí', { back: 'go:map', label: 'Về bản đồ', extra }), learn = btn('go:tent:' + id, 'Xem lại cách làm');
    const locked = `<div class="relic"><div class="lockw">${A.weapon(p.predator)}${A.lock}</div>`, over = z && z.n >= z.list.length;
    if (hasWeapon(id)) return `${scene(id)}<div class="loot got"><h2>${w.name}</h2><div class="prize">${A.weapon(p.predator)}</div><p>${w.skill}</p><div class="row">${btn('quest:again', 'Làm lại câu hỏi phụ')}${btn('go:prep:' + id, 'Trang bị, đi gặp boss', 'go')}</div></div>${top()}`;
    if (!z) return `${scene(id)}${top()}<div class="quiz">${locked}</div><div class="q"><p class="hintq">${p.predatorHint}</p><p>${b.name} sợ <b>${w.name}</b>. Trả lời đúng ${NEED} trong ${ASK} câu hỏi phụ để mở khoá vũ khí này, rồi mới vào đánh boss.</p></div></div><div class="foot">${learn}${btn('byhand', 'Mở bằng tay')}${btn('quest', 'Bắt đầu', 'go')}</div>`;
    const got = rightIn(id, z), pips = `<div class="pips">${z.list.map((q, i) => `<i class="${i < z.ans.length ? z.ans[i] === p.quests[q].a ? 'y' : 'n' : i === z.n ? 'on' : ''}"></i>`).join('')}</div>`;
    if (over) return `${scene(id)}${top()}<div class="quiz">${locked}${pips}</div><div class="q"><p class="hintq">Đúng ${got}/${z.list.length} câu</p><p>Cần đúng ${NEED} câu để mở khoá ${w.name}. Lớp ôn lại cách làm rồi thử bộ câu hỏi khác.</p></div></div><div class="foot">${learn}${btn('byhand', 'Mở bằng tay')}${btn('quest:again', 'Làm lại', 'go')}</div>`;
    const q = p.quests[z.list[z.n]], a = z.ans[z.n], done = a !== undefined;
    return `${scene(id)}${top()}<div class="quiz">${locked}${pips}<p>Câu ${z.n + 1} trong ${z.list.length}</p></div><div class="q"><div class="eg">${esc(q.src)}</div><p>${esc(q.q)}</p><div class="opts">${q.o.map((x, i) => btn('side:' + i, `${ALPHA[i]}. ${esc(x)}`, done ? i === q.a ? 'ok' : i === a ? 'no' : '' : '', done ? 'disabled' : '')).join('')}</div>${done ? `<p class="why">${esc(q.why)}</p>` : ''}</div></div><div class="foot">${done ? btn('unside', 'Bấm nhầm, chọn lại') : learn}${btn('nextside', z.n === z.list.length - 1 ? 'Xem kết quả' : 'Câu tiếp', 'go', done ? '' : 'disabled')}</div>`;
  },
  tent(id) {
    const p = packOf(id), n = room.n, s = p.tent.steps;
    return `${A.scene('hall')}${bar(boss(id).type, { back: 'go:unlock:' + id, label: 'Về câu hỏi' })}<div class="teach"><div class="steps">${s.map((t, i) => btn('tstep:' + i, `${i + 1}. ${t.h}`, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><p>${s[n].t}</p><div class="eg">${fmt(p.tent.eg, n + 1)}</div><div class="eg">${fmt(p.tent.src, n + 1)}</div></div></div><div class="foot">${btn('tstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${n === s.length - 1 ? btn('go:unlock:' + id, 'Vào câu hỏi phụ', 'go') : btn('tstep:' + (n + 1), 'Bước tiếp', 'go')}</div>`;
  }
});

/* teacher actions */
Object.assign(D, {
  tstep(n) { room = { n: Math.max(0, +n) }; draw(); },
  /* a question in a training room of the hall */
  ans(i) { i = +i; const r = W.rooms.find(x => x.id === S.arg), q = r.quiz[room.n - r.teach.length], o = room; if (o.pick === q.a) return; if (i === q.a) { o.pick = i; SFX.ding(); } else { o.bad = [...(o.bad || []), i]; SFX.no(); } draw(); },
  quest(again) { const id = S.arg; if (again) arm(id, false); newQuest(id); save(); draw(); },
  side(i) { const id = S.arg, z = questOf(id), q = packOf(id).quests[z.list[z.n]]; if (z.ans[z.n] !== undefined) return; z.ans[z.n] = +i; +i === q.a ? SFX.ding() : SFX.no(); save(); draw(); },
  unside() { const z = questOf(S.arg); z.ans.length = z.n; save(); draw(); },
  nextside() {
    const id = S.arg, z = questOf(id); if (z.ans[z.n] === undefined) return; z.n++;
    if (z.n >= z.list.length) { if (rightIn(id, z) >= NEED) { arm(id, true); SFX.chest(); SFX.loot(); } else SFX.no(); }
    save(); draw();
  },
  byhand() { if (!twice('hand' + S.arg, 'Vũ khí này mở khi lớp làm đủ câu hỏi phụ.')) return; arm(S.arg, true); save(); SFX.chest(); draw(); }
});
