/* Bosses, weapons, heroes and ranks; hero picker. */
/* the four numbers every hero shares, as bars, and the animal's own passive. The numbers are in rules.js */
const pct = v => Math.round(v * 100) + '%';
const statsOf = t => [['Máu', 3 + t.hearts + ' tim', (3 + t.hearts) / 4], ['Tấn công', Math.round(R.PART * t.atk), t.atk / 1.2], ['Phản đòn', pct(t.counter), t.counter / .2], ['Chí mạng', pct(t.crit), t.crit / .15]];
const talent = (i, rk = 0, label = '') => { const t = R.trait(i, rk), top = statsOf(R.trait(i, 6)); return `<div class="talent"><h3>${A.speciesName[i]}<span class="rank">${W.ranks[Math.round(rk)][0]}</span>${label ? `<small>${label}</small>` : ''}</h3><ul>${statsOf(t).map(([n, v, w], j) => `<li><span>${n}</span><i style="--v:${w};--z:1"></i><em>${v}${top[j][1] === v ? '' : `<small>S ${top[j][1]}</small>`}</em></li>`).join('')}</ul><p><b>Nội tại, ${t.name}:</b> ${t.t}.</p></div>`; };
const animals = (on, act, c = 0, rk = 0, label) => `<div class="pick8">${A.SPECIES.map((_, i) => `<button class="${on === i ? 'on' : ''}" data-a="${act}:${i}" aria-label="${A.speciesName[i]}">${A.hero({ sp: i, c }, 62, 'C')}<span>${A.speciesName[i]}</span></button>`).join('')}</div>${talent(on, rk, label)}`;
const picker = (h, act, rk) => `${animals(h.sp, act + ':sp', h.c, rk)}<div class="pick6">${A.cloak.map((c, i) => `<button class="${h.c === i ? 'on' : ''}" data-a="${act}:c:${i}" style="--c:${c}" aria-label="Áo ${A.cloakName[i]}"><i></i>${A.cloakName[i]}</button>`).join('')}</div>`;

/* screens */
Object.assign(V, {
  codex(tab) {
    const all = [...W.bosses, ...W.lords], tabs = [['boss', 'Boss'], ['bonus', 'Bonus'], ['hero', 'Nhân vật và rank']], need = Object.values(ASSETS.list).filter(a => !a.optional), have = need.filter(a => A.ready(a.id)).length; let body;
    if (tab === 'boss') {
      const b = boss(look.boss), w = !isLord(b);
      body = `<div class="cgrid">${all.map(x => `<button class="card ${x.id === b.id ? 'on' : ''} ${W.lords.includes(x) ? 'big' : ''}" data-a="cx:boss:${x.id}">${A.thumb(x.id)}<b>${x.name}</b></button>`).join('')}</div>
      <div class="cshow"><div class="ped">${scene(b.id)}${A.boss(b.id, 268)}</div><div class="row moves">${[['idle', 'Đứng thở'], ['hit', 'Trúng đòn'], ['attack', 'Tấn công'], ['defeat', 'Gục ngã']].map(m => btn('move:' + m[0], m[1])).join('')}</div><div class="panel info"><h3>${b.name}</h3><p>${b.type}</p><p class="worth">Tối đa ${worth(b.id, 4)} XP ở mức Dễ, ${worth(b.id, 5)} mức Vừa, ${worth(b.id, 7)} mức Khó</p>${w ? `<div class="pred">${toolPic(b.id)}<p><b>${weaponVi(b.id)}</b></p></div>` : ''}</div></div>`;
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
  move(m) { const e = $('.ped .pup'); if (m === 'idle') return draw(); if (e.dataset.fell) { e.outerHTML = A.boss(look.boss, 268); ANIM.mount($('.ped')); } const n = $('.ped .pup'); ANIM.play(n, m); $('.ped').querySelectorAll('.vfx').forEach(x => x.remove()); n.insertAdjacentHTML('afterend', m === 'attack' ? A.vfx(A.blowOf(look.boss), 'atk front') : A.vfx(W.fx[boss(look.boss).w] || 'slash') + (m === 'defeat' ? A.vfx('curse', 'end') : '')); if (m === 'defeat') n.dataset.fell = 1; m === 'attack' ? sndBoss(look.boss) : sndStrike([boss(look.boss).w], { fall: m === 'defeat' }); },
  look(id, back) { ov = { t: 'look', id, back }; draw(); },
  hero(id, k, v) { const s = st(id); s.hero = { ...heroOf(s), [k]: +v }; save(); draw(); }
});
