/* Heroes' hall: the experience of every student, and the way up of one of them. The rules are in rules.js (gain) and content/world.js (xp, ranks). */
Object.assign(V, {
  heroes(id) {
    const s = id && st(id), room = A.scene(A.has('scene/heroes') ? 'heroes' : 'hall'); if (s) return room + oneHero(s);
    const by = look.by === 'list' ? 'list' : 'xp', l = [...S.cls.st]; if (by === 'xp') l.sort((a, b) => xpOf(b) - xpOf(a));
    return `${room}${bar('Sảnh anh hùng', { on: 'heroes' })}<div class="tabs">${btn('hby:xp', 'Theo kinh nghiệm', by === 'xp' ? 'go' : '')}${btn('hby:list', 'Theo danh sách', by === 'list' ? 'go' : '')}</div>
      <div class="roster heroes ${l.length > 25 ? 'packed' : ''}" style="--cols:5">${l.map(s => { const c = climb(s); return `<button data-a="go:heroes:${s.id}">${heroImg(s, l.length > 25 ? 54 : 62)}<b>${esc(s.name)}</b><span class="rank">${rankOf(c.x)}</span><div class="xp"><i style="width:${c.w}%"></i></div><small>${c.x}${c.nx ? '/' + c.nx[1] : ''} XP</small></button>`; }).join('')}</div>`;
  }
});
/* one hero: the seven ranks, what the next one brings, where experience came from and where more is to be had */
function oneHero(s) {
  const c = climb(s), k = rankNo(s), h = heroOf(s), i = S.cls.st.indexOf(s), N = S.cls.st.length, t = r => { const x = R.trait(h.sp, r); return `${x.t}.<br>${3 + x.hearts} tim, né ${pct(x.dodge)}, chí mạng ${pct(x.crit)}`; }, got = linesOf(s, 4);
  return `${bar(esc(s.name), { on: 'heroes', back: 'go:heroes', label: 'Cả lớp' })}<div class="ladder climb">${A.RANKS.map((r, j) => `<div class="step ${j === k ? 'on' : j > k ? 'far' : ''}">${A.hero(h, 104, r)}<span class="rank">${r}</span><small>${W.ranks[j][1]} XP</small></div>`).join('')}</div>
    <div class="panel bigxp"><b>${c.x} XP</b><div class="xp"><i style="width:${c.w}%"></i></div><span>${c.nx ? `Còn ${c.left} XP lên ${c.nx[0]}` : 'Rank cao nhất'}</span></div>
    <div class="hinfo"><div class="panel"><h3>${R.TRAITS[h.sp].name}</h3><p><small>Bây giờ</small>${t(k)}</p>${c.nx ? `<p class="soon"><small>Khi lên ${c.nx[0]}</small>${R.trait(h.sp, k + 1).t === R.trait(h.sp, k).t ? t(k + 1).split('<br>')[1] : t(k + 1)}</p>` : ''}</div>
      <div class="panel"><h3>Vừa nhận</h3>${got.map(f => `<p><small>${day(f.t)}</small>${esc(f.w)}<em class="xpt">${f.x > 0 ? '+' : ''}${f.x} XP</em></p>`).join('') || '<p>Chưa có XP nào.</p>'}</div>
      <div class="panel hb"><h3>Cách nhận thêm</h3>${[['Qua một ải', 'lesson'], ['Qua thủ vệ', 'guardian'], ['Hạ boss', 'boss'], ['Hạ Chúa vùng', 'region'], ['Hạ boss cuối', 'final']].map(([t, k]) => `<p>${t}<em class="xpt">+${CURR.config.xp[k]} XP</em></p>`).join('')}<p class="dim">Tính lần đầu, mỗi em có mặt đều nhận. Đội trưởng thêm 10%.</p></div></div>
    <div class="foot">${btn('go:heroes:' + S.cls.st[(i + N - 1) % N].id, 'Em trước')}${btn('go:student:' + s.id, 'Hồ sơ')}${btn('go:heroes:' + S.cls.st[(i + 1) % N].id, 'Em sau')}</div>`;
}
D.hby = k => { look.by = k; draw(); };
