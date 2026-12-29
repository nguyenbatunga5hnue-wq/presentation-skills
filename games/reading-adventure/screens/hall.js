/* The hall: five areas, and the seven training rooms of the first one (Học viện). Nothing done here opens an island. */
const AREAS = [['academy', 'go:academy', 'Học viện', 'Bảy phòng nền tảng', 'prop/tent'], ['arena', 'go:arena', 'Đấu trường', 'Chọn quái, số câu, độ khó', 'predator/vuot'], ['armory', 'go:armory', 'Thư viện vũ khí', 'Sổ chiến lược đã thu thập', 'prop/chest-open'], ['revenge', 'revenge', 'Phục thù', 'Luyện lại bẫy hay sai', 'enemy/3'], ['wiki', 'go:wiki', 'Bách khoa', '24 quái và cách khắc chế', 'monster/m06']];
Object.assign(V, {
  hall: () => `${A.scene('hall')}${bar('Sảnh luyện tập', { on: 'hall' })}<div class="areas">${AREAS.map(([k, a, t, s, art]) => `<button class="door area" data-a="${a}">${A.has(art) ? A.pic(art, 'wicon') : A.weapon('kinh')}<b>${t}</b><span>${s}</span></button>`).join('')}</div>${S.mixes.length ? `<div class="mixbar"><b>Mẫu đã lưu</b>${S.mixes.slice(-4).map(m => btn('mixgo:' + S.mixes.indexOf(m), esc(m.name))).join('')}</div>` : ''}<div class="foot">${btn('go:manage', 'Quản lý nội dung')}${btn('sandbox', 'Lớp chơi thử')}${btn('go:codex:boss', 'Bộ sưu tập')}${btn('edit', NAMES)}</div>`,
  academy: () => `${A.scene('hall')}${bar('Học viện', { back: 'go:hall', label: 'Về sảnh' })}<div class="rooms" style="--n:7">${W.rooms.map(r => `<button class="door ${S.weps[r.w] ? 'done' : ''}" data-a="room:${r.id}">${A.weapon(r.w)}<b>${r.name}</b><span>${S.weps[r.w] ? 'Đã có ' : 'Nhận '}${W.weapons[r.w].name}</span></button>`).join('')}</div><div class="foot">${btn('allweps', 'Mở hết vũ khí')}</div>`,
  room() {
    const r = W.rooms.find(x => x.id === S.arg), n = room.n, k = r.teach.length, back = room.back ? `backto` : 'go:academy', label = room.back ? 'Về bài đang học' : 'Về học viện';
    if (n >= k + r.quiz.length) return `${A.scene('hall')}<div class="loot"><h2>${W.weapons[r.w].name}</h2><div class="prize">${A.weapon(r.w)}</div><p>${W.weapons[r.w].skill}</p><div class="row">${btn(back, label, 'go')}</div></div>`;
    const body = n < k ? `<div class="teach"><div class="steps">${r.teach.map((t, i) => btn('rstep:' + i, t.h, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><h3>${r.teach[n].h}</h3><p>${r.teach[n].t}</p><div class="eg">${fmt(r.teach[n].eg)}</div></div></div>`
      : quiz(r.quiz[n - k], room, A.weapon(r.w));
    return `${A.scene('hall')}${bar(r.name, { back, label })}${body}<div class="foot">${btn('rstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${btn('rstep:' + (n + 1), n === k + r.quiz.length - 1 ? 'Nhận vũ khí' : 'Tiếp', 'go')}</div>`;
  }
});
Object.assign(D, {
  room: id => enter('room', id), mixgo: i => { D.mixuse(i); go('arena'); },
  /* back to the lesson or the monster page the class came from */
  backto() { const b = room.back; b.includes('~') ? go('lesson', b) : go('mon', b); },
  allweps() { W.rooms.forEach(r => S.weps[r.w] = true); save(); SFX.loot(); draw(); },
  rstep(n) { const r = W.rooms.find(x => x.id === S.arg), back = room.back; room = { n: Math.max(0, +n), back }; if (room.n >= r.teach.length + r.quiz.length) { S.weps[r.w] = true; save(); SFX.loot(); } draw(); }
});
