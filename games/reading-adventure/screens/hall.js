/* The hall: weapons (with the seven short lessons under them), practice, the book of monsters. Nothing done here opens an island. */
const AREAS = [['go:armory', 'Vũ khí', 'tool/tfng'], ['go:arena', 'Luyện tập', 'prop/tent'], ['go:wiki', 'Bách khoa quái', 'monster/m06']];
Object.assign(V, {
  hall: () => `${A.scene('hall')}${bar('Sảnh luyện tập', { on: 'hall' })}<div class="areas">${AREAS.map(([a, t, art]) => `<button class="door area" data-a="${a}">${A.pic(art, 'wicon')}<b>${t}</b></button>`).join('')}</div>${S.mixes.length ? `<div class="mixbar"><b>Mẫu đã lưu</b>${S.mixes.slice(-4).map(m => btn('mixgo:' + S.mixes.indexOf(m), esc(m.name))).join('')}</div>` : ''}<div class="foot">${btn('go:manage', 'Quản lý nội dung')}${btn('sandbox', 'Lớp chơi thử')}${S.told ? btn('go:story:open', 'Xem lại mở đầu') : ''}${finished() ? btn('go:story:end', 'Xem đoạn kết') : ''}</div>`,
  room() {
    const r = W.rooms.find(x => x.id === S.arg), n = room.n, k = r.teach.length, back = room.back ? `backto` : 'go:armory', label = room.back ? 'Quay lại' : 'Vũ khí', m = Object.keys(CURR.skills).find(x => SK(x).room === r.id);
    const body = n < k ? `<div class="teach"><div class="steps">${r.teach.map((t, i) => btn('rstep:' + i, t.h, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><h3>${r.teach[n].h}</h3><p>${r.teach[n].t}</p><div class="eg">${fmt(r.teach[n].eg)}</div></div></div>`
      : quiz(r.quiz[n - k], room, m ? monPic(m) : '');
    return `${A.scene('hall')}${bar(r.name, { back, label })}${body}<div class="foot">${btn('rstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${n === k + r.quiz.length - 1 ? btn(back, 'Xong', 'go') : btn('rstep:' + (n + 1), 'Tiếp', 'go')}</div>`;
  }
});
Object.assign(D, {
  room: id => enter('room', id), mixgo: i => { D.mixuse(i); go('arena'); },
  /* back to the lesson or the monster page the class came from */
  backto() { const b = room.back; b.includes('~') ? go('lesson', b) : boss(b) ? go('book', b) : go('mon', b); },
  rstep(n) { const r = W.rooms.find(x => x.id === S.arg); room = { n: Math.max(0, Math.min(r.teach.length + r.quiz.length - 1, +n)), back: room.back }; draw(); }
});
