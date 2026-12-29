/* Bosses, weapons, heroes and ranks; hero picker. */
/* what an animal is good at: hearts, dodge and critical hit as bars, and its own talent. The numbers are in rules.js */
const pct = v => Math.round(v * 100) + '%';
const talent = (i, rk = 0, label = '') => { const t = R.trait(i, rk), s = R.trait(i, 6), bar = (n, v, w, top, z) => `<li><span>${n}</span><i style="--v:${w};--z:${z}"></i><em>${v}${top === v ? '' : `<small>S ${top}</small>`}</em></li>`, h = n => n ? '+' + n : 'thường'; return `<div class="talent"><h3>${A.speciesName[i]}: ${t.name}<span class="rank">${W.ranks[Math.round(rk)][0]}</span>${label ? `<small>${label}</small>` : ''}</h3><p>${t.t}.</p><ul>${bar('Tim', h(t.hearts), (3 + t.hearts) / 5, h(s.hearts), (3 + s.hearts) / 5)}${bar('Né đòn', pct(t.dodge), t.dodge / .55, pct(s.dodge), s.dodge / .55)}${bar('Chí mạng', pct(t.crit), t.crit / .55, pct(s.crit), s.crit / .55)}</ul></div>`; };
const animals = (on, act, c = 0, rk = 0, label) => `<div class="pick8">${A.SPECIES.map((_, i) => `<button class="${on === i ? 'on' : ''}" data-a="${act}:${i}" aria-label="${A.speciesName[i]}">${A.hero({ sp: i, c }, 62, 'C')}<span>${A.speciesName[i]}</span></button>`).join('')}</div>${talent(on, rk, label)}`;
const picker = (h, act, rk) => `${animals(h.sp, act + ':sp', h.c, rk)}<div class="pick6">${A.cloak.map((c, i) => `<button class="${h.c === i ? 'on' : ''}" data-a="${act}:c:${i}" style="--c:${c}" aria-label="Áo ${A.cloakName[i]}"><i></i>${A.cloakName[i]}</button>`).join('')}</div>`;

/* screens */
Object.assign(V, {
  codex(tab) {
    const all = [...W.bosses, ...W.lords], tabs = [['boss', 'Boss'], ['weapon', 'Vũ khí'], ['bonus', 'Bonus'], ['hero', 'Nhân vật và rank']], need = Object.values(ASSETS.list).filter(a => !a.optional), have = need.filter(a => A.ready(a.id)).length; let body;
    if (tab === 'boss') {
      const b = boss(look.boss), w = W.weapons[b.w];
      body = `<div class="cgrid">${all.map(x => `<button class="card ${x.id === b.id ? 'on' : ''} ${W.lords.includes(x) ? 'big' : ''}" data-a="cx:boss:${x.id}">${A.thumb(x.id)}<b>${x.name}</b></button>`).join('')}</div>
      <div class="cshow"><div class="ped">${scene(b.id)}${A.boss(b.id, 268)}</div><div class="row moves">${[['idle', 'Đứng thở'], ['hit', 'Trúng đòn'], ['attack', 'Tấn công'], ['defeat', 'Gục ngã']].map(m => btn('move:' + m[0], m[1])).join('')}</div><div class="panel info"><h3>${b.name}</h3><p>${b.type}</p><p class="worth">Tối đa ${worth(b.id, 4)} XP ở mức Dễ, ${worth(b.id, 5)} mức Vừa, ${worth(b.id, 7)} mức Khó</p>${w ? `<div class="pred">${A.weapon(b.w)}<p>Sợ nhất <b>${w.name}</b><br>${w.skill}</p></div>` : ''}</div></div>`;
    } else if (tab === 'weapon') {
      const w = W.weapons[look.weapon];
      const row = f => Object.entries(W.weapons).filter(x => !!x[1].predator === f).map(([k, x]) => `<button class="card ${k === look.weapon ? 'on' : ''}" data-a="cx:weapon:${k}">${A.weapon(k)}<b>${x.name}</b></button>`).join('');
      body = `<div class="cgrid wg"><h3>7 vũ khí cơ bản, nhận ở sảnh</h3>${row(false)}<h3>10 vũ khí thiên địch, mở khoá trước mỗi boss</h3>${row(true)}</div><div class="cshow"><div class="wbig">${A.weapon(look.weapon)}</div><div class="panel info"><h3>${w.name}</h3><p>${w.skill}</p>${w.shield ? '<p>Đỡ đòn phản công của mọi boss.</p>' : `<div class="vs">${w.good.map(g => `<span>${A.thumb(g)}${boss(g).name}</span>`).join('')}</div>`}</div></div>`;
    } else if (tab === 'bonus') {
      body = `<div class="bgrid">${Object.entries(W.bonuses).map(([k, x]) => `<div class="card">${A.pic('bonus/' + k)}<b>${x.name}</b><p>${x.t}</p><small>${x.use}${x.all ? ', giúp cả lớp' : ''}</small></div>`).join('')}</div>`;
    } else {
      body = `<div class="ladder">${A.RANKS.map((k, i) => `<button class="step ${i === (look.rank || 0) ? 'on' : ''}" data-a="cx:rank:${i}"><div>${A.hero(look.hero, 116, k)}</div><span class="rank">${k}</span><p><b>${W.ranks[i][1]} XP</b><br>${W.outfits[i]}</p></button>`).join('')}</div><div class="panel looks">${picker(look.hero, 'cxh', look.rank || 0)}</div>`;
    }
    return `${A.scene('hall')}${bar('Bộ sưu tập', { on: 'codex' })}<div class="tabs">${tabs.map(t => btn('go:codex:' + t[0], t[1], t[0] === tab ? 'go' : '')).join('')}${have < need.length ? btn('go:assets', `Danh sách ảnh ${have}/${need.length}`, 'ghost') : ''}</div><div class="codex c-${tab}">${body}</div>`;
  }
});

/* pop-ups */
Object.assign(O, {
  look() { const s = st(ov.id); return `<h2>Nhân vật của ${esc(s.name)}</h2><div class="lookrow">${heroImg(s, 210)}<div>${picker(heroOf(s), 'hero:' + s.id, rankNo(s))}</div></div><div class="row">${btn(ov.back ? 'heroes' : 'close', 'Xong', 'go')}</div>`; }
});

/* teacher actions */
Object.assign(D, {
  cx(k, v) { look[k] = k === 'rank' ? +v : v; draw(); },
  cxh(k, v) { look.hero = { ...look.hero, [k]: +v }; draw(); },
  move(m) { const e = $('.ped .pup'); if (m === 'idle') return draw(); if (e.dataset.fell) { e.outerHTML = A.boss(look.boss, 268); ANIM.mount($('.ped')); } const n = $('.ped .pup'); ANIM.play(n, m); $('.ped').querySelectorAll('.vfx').forEach(x => x.remove()); n.insertAdjacentHTML('afterend', m === 'attack' ? A.vfx(W.bossFx[look.boss], 'atk') : A.vfx(W.fx[boss(look.boss).w] || 'slash') + (m === 'defeat' ? A.vfx('curse', 'end') : '')); if (m === 'defeat') n.dataset.fell = 1; m === 'attack' ? sndBoss(look.boss) : sndStrike([boss(look.boss).w], { fall: m === 'defeat' }); },
  look(id, back) { ov = { t: 'look', id, back }; draw(); },
  hero(id, k, v) { const s = st(id); s.hero = { ...heroOf(s), [k]: +v }; save(); draw(); }
});
