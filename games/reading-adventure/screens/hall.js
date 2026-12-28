/* Training hall and its rooms. */

/* screens */
Object.assign(V, {
  hall: () => `${A.scene('hall')}<div class="top"><h2>Sảnh luyện tập</h2>${btn('go:map', 'Về bản đồ')}</div><div class="rooms" style="--n:7">${W.rooms.map(r => `<button class="door ${S.weps[r.w] ? 'done' : ''}" data-a="room:${r.id}">${A.weapon(r.w)}<b>${r.name}</b><span>${S.weps[r.w] ? 'Đã có ' : 'Nhận '}${W.weapons[r.w].name}</span></button>`).join('')}${W.lockedRooms.map(n => `<button class="door shut" data-a="later">${A.lock}<b>${n}</b><span>Chưa có trong bản chơi thử</span></button>`).join('')}</div><div class="foot">${btn('allweps', 'Mở hết vũ khí bằng tay')}</div>`,
  room() {
    const r = W.rooms.find(x => x.id === S.arg), n = room.n, k = r.teach.length;
    if (n >= k + r.quiz.length) return `${A.scene('hall')}<div class="loot"><h2>${W.weapons[r.w].name}</h2><div class="prize">${A.weapon(r.w)}</div><p>${W.weapons[r.w].skill}</p><div class="row">${btn('go:hall', 'Về sảnh', 'go')}</div></div>`;
    const body = n < k ? `<div class="teach"><div class="steps">${r.teach.map((t, i) => btn('rstep:' + i, t.h, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><h3>${r.teach[n].h}</h3><p>${r.teach[n].t}</p><div class="eg">${fmt(r.teach[n].eg)}</div></div></div>`
      : quiz(r.quiz[n - k], room, A.weapon(r.w));
    return `${A.scene('hall')}<div class="top"><h2>${r.name}</h2>${btn('go:hall', 'Về sảnh')}</div>${body}<div class="foot">${btn('rstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${btn('rstep:' + (n + 1), n === k + r.quiz.length - 1 ? 'Nhận vũ khí' : 'Tiếp', 'go')}</div>`;
  }
});

/* teacher actions */
Object.assign(D, {
  room: id => enter('room', id),
  allweps() { W.rooms.forEach(r => S.weps[r.w] = true); save(); SFX.loot(); draw(); },
  rstep(n) { const r = W.rooms.find(x => x.id === S.arg); room = { n: Math.max(0, +n) }; if (room.n >= r.teach.length + r.quiz.length) { S.weps[r.w] = true; save(); SFX.loot(); } draw(); }
});
