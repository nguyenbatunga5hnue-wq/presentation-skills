/* Heroes' hall: the experience of every student, and the way up of one of them. The rules are in rules.js (gain) and content/world.js (xp, ranks). */
Object.assign(V, {
  heroes(id) {
    const s = id && st(id), room = A.scene(A.has('scene/heroes') ? 'heroes' : 'hall'); if (s) return room + oneHero(s);
    const by = look.by === 'list' ? 'list' : 'xp', l = [...S.cls.st]; if (by === 'xp') l.sort((a, b) => xpOf(b) - xpOf(a));
    return `${room}${bar('Sảnh anh hùng', { on: 'heroes' })}<div class="tabs">${btn('hby:xp', 'Theo kinh nghiệm', by === 'xp' ? 'go' : '')}${btn('hby:list', 'Theo danh sách', by === 'list' ? 'go' : '')}</div>
      <div class="roster heroes ${l.length > 25 ? 'packed' : ''}" style="--cols:5">${l.map(s => { const c = climb(s); return `<button data-a="go:heroes:${s.id}" data-h="${s.id}">${heroImg(s, l.length > 25 ? 54 : 62)}<b>${esc(s.name)}</b><span class="rank">${rankOf(c.x)}</span><div class="xp"><i style="width:${c.w}%"></i></div><small>${c.x}${c.nx ? '/' + c.nx[1] : ''} XP</small></button>`; }).join('')}</div>`;
  }
});
/* one hero: the seven ranks, what the next one brings, where experience came from and where more is to be had */
function oneHero(s) {
  const c = climb(s), k = rankNo(s), h = heroOf(s), i = S.cls.st.indexOf(s), N = S.cls.st.length, now = R.trait(h.sp, k), nxt = R.trait(h.sp, k + 1), to = statsOf(nxt), got = linesOf(s, 4);
  return `${bar(esc(s.name), { on: 'heroes', back: 'go:heroes', label: 'Cả lớp' })}<div class="ladder climb">${A.RANKS.map((r, j) => `<div class="step ${j === k ? 'on' : j > k ? 'far' : ''}">${A.hero(h, 104, r)}<span class="rank">${r}</span><small>${W.ranks[j][1]} XP</small></div>`).join('')}</div>
    <div class="panel bigxp"><b>${c.x} XP</b><div class="xp"><i style="width:${c.w}%"></i></div><span>${c.nx ? `Còn ${c.left} XP lên ${c.nx[0]}` : 'Rank cao nhất'}</span></div>
    <div class="hinfo"><div class="panel"><h3>Nội tại: ${R.TRAITS[h.sp].name}</h3><p>${now.t}.</p><p class="four">${statsOf(now).map(([n, v], j) => `<span>${n} <b>${v}</b>${to[j][1] === v ? '' : ` → ${to[j][1]}`}</span>`).join('')}</p>${c.nx && nxt.t !== now.t ? `<p class="soon"><small>Khi lên ${c.nx[0]}</small>${nxt.t}.</p>` : ''}</div>
      <div class="panel"><h3>Vừa nhận</h3>${got.map(f => `<p><small>${day(f.t)}</small>${esc(f.w)}<em class="xpt">${f.x > 0 ? '+' : ''}${f.x} XP</em></p>`).join('') || '<p>Chưa có XP nào.</p>'}</div>
      <div class="panel hb"><h3>Cách nhận thêm</h3>${[['Qua một ải', 'lesson'], ['Qua thủ vệ', 'guardian'], ['Hạ boss', 'boss'], ['Hạ Chúa vùng', 'region'], ['Hạ boss cuối', 'final']].map(([t, k]) => `<p>${t}<em class="xpt">+${CURR.config.xp[k]} XP</em></p>`).join('')}<p class="dim">Tính lần đầu, mỗi em có mặt đều nhận. Đội trưởng thêm 10%.</p></div></div>
    <div class="foot">${btn('go:heroes:' + S.cls.st[(i + N - 1) % N].id, 'Em trước')}${btn('go:student:' + s.id, 'Hồ sơ')}${btn('go:heroes:' + S.cls.st[(i + 1) % N].id, 'Em sau')}</div>`;
}
/* a rank reached since the board was last open: the hero changes clothes in front of the class, once for every rank (s.rs = the highest rank shown) */
let upT = [];
after.heroes = () => {
  upT.forEach(clearTimeout); upT = []; if (S.arg) return; const l = S.cls.st.filter(s => rankNo(s) > (s.rs || 0)).sort((a, b) => xpOf(b) - xpOf(a)); if (!l.length) return; const gap = Math.min(700, 5000 / l.length), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  l.forEach((s, i) => {
    const from = s.rs || 0, to = rankNo(s); s.rs = to; if (calm) return; const e = document.querySelector(`.heroes [data-h="${s.id}"]`); if (!e) return; const pic = e.querySelector('.hero'), r = e.querySelector('.rank'), now = pic.outerHTML, w = pic.offsetWidth || 62, old = A.RANKS[from], at = (t, f) => upT.push(setTimeout(() => e.isConnected && f(), 500 + i * gap + t));
    pic.outerHTML = A.hero(heroOf(s), w, old); r.textContent = old; e.classList.add('soonup');
    at(0, () => { e.classList.add('rankup'); if (!i) SFX.rankup(); }); at(650, () => { e.querySelector('.hero').outerHTML = now; r.textContent = A.RANKS[to]; e.classList.add('upnow'); e.insertAdjacentHTML('beforeend', `<span class="upfx">${A.vfx('heal', 'once')}</span><span class="upsay">Lên ${A.RANKS[to]}!</span>`); if (i < 6) SFX.ding(); }); at(2300, () => { e.classList.remove('rankup', 'upnow', 'soonup'); e.querySelectorAll('.upfx,.upsay').forEach(x => x.remove()); });
  }); save();
};
D.hby = k => { look.by = k; draw(); };
