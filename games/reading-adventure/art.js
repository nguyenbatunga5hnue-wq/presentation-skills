/* Picture helpers. Illustrations come only from files named in assets.js; a missing one shows a labelled placeholder.
   img/u-*.webp are interface textures (panels, bars, lock, hearts), not illustrations. */
{
const LIST = window.ASSETS.list, F = window.ART_FILES || {}, RANKS = ['C', 'C+', 'B', 'B+', 'A', 'A+', 'S'], RK = window.ASSETS.ranks;
const SPECIES = ['meo', 'tho', 'gau', 'huou', 'cu', 'cho', 'ech', 'chuot'], cloak = ['#a3202f', '#2f7f86', '#5b7a3a', '#7a4a9c', '#c77a2c', '#4a6aa8'];
const has = id => !!F[id], ready = id => has(id) && !F[id][3], url = id => has(id) ? `art/${F[id][0]}` : null;
const hold = (id, c = '', x = '') => { const a = LIST[id]; return `<span class="ph ${c}" style="--ar:${a.w}/${a.h};${x}" title="${a.title}: art/${id}"><var>Chờ tranh</var><b>${a.title}</b><small>${id}.webp</small><small>${a.w} × ${a.h}</small></span>`; };
const pic = (id, c = '', x = '') => has(id) ? `<img class="art ${c}" src="${url(id)}" alt="" draggable="false" style="${x}">` : hold(id, c, x);
const img = (n, c = '', x = '') => `<img class="${c}" src="img/${n}.webp" alt="" draggable="false" ${x}>`;
/* h: { sp: 0-7, c: 0-5 }; a rank without its own picture borrows the nearest lower one */
const heroId = (h, rank) => { for (let i = Math.max(0, RANKS.indexOf(rank)); i >= 0; i--) { const id = `hero/${SPECIES[h.sp]}-${RK[i]}`; if (has(id)) return id; } return `hero/${SPECIES[h.sp]}-${RK[Math.max(0, RANKS.indexOf(rank))]}`; };
/* one species is drawn to one scale: rank C fills most of the box, higher ranks stand taller and wings may reach outside it */
const scaleOf = (id, w) => { const c = F[id.replace(/-\w+$/, '-c')], f = F[id]; return f && c ? Math.min(w * .98 / c[2], w * 1.38 / f[2], w * (w < 80 ? 1.12 : 1.42) / f[1]) : 0; };
const fit = (id, w) => { const f = F[id], k = scaleOf(id, w); if (!k) return ''; return `width:${(f[1] * k).toFixed(1)}px;height:${(f[2] * k).toFixed(1)}px`; };
const hero = (h, w = 100, rank = 'C', cls = '') => { const id = heroId(h, rank); return `<span class="hero ${cls}" style="width:${w}px;height:${w * 1.25}px;--team:${cloak[h.c]}">${pic(id, '', fit(id, w))}</span>`; };
/* the same hero, able to move (anim.js) */
const liveHero = (h, w, rank = 'C', state = 'idle') => { const id = heroId(h, rank); return has(id) ? `<span class="hero moving" style="width:${w}px;height:${w * 1.25}px;--team:${cloak[h.c]}">${ANIM.html(id, w * 2, state, { k: scaleOf(id, w) })}</span>` : hero(h, w, rank); };
const scene = k => { const id = 'scene/' + k; return has(id) ? `<div class="scene" style="background-image:url(${url(id)})"></div>` : `<div class="scene none"><span>Chờ tranh nền: ${LIST[id].title}<small>${id}.webp, ${LIST[id].w} × ${LIST[id].h}</small></span></div>`; };
window.ART = {
  has, ready, url, pic, img, hero, liveHero, heroId, scene, RANKS, SPECIES, speciesName: ['Mèo', 'Thỏ', 'Gấu', 'Hươu', 'Cú', 'Chó', 'Ếch', 'Chuột'], cloakName: ['Đỏ', 'Xanh ngọc', 'Rêu', 'Tím', 'Cam', 'Lam'], cloak,
  boss: (id, h, state = 'idle', o) => ANIM.html(id, h, state, o), thumb: (id, c = '') => pic('boss/' + id, 'thumb ' + c), weapon: id => pic('weapon/' + id, 'wicon'),
  /* a long, low animal (the snake) is shown wider, so that it looks as big as the others */
  diver: id => { const f = F['predator/' + id], k = f ? Math.max(1, Math.sqrt(f[1] / f[2] / 1.3)) : 1; return pic('predator/' + id, 'dimg', k > 1.1 ? `width:${Math.round(k * 100)}%;max-width:none;margin-left:${Math.round((1 - k) * 50)}%` : ''); }, imp: (k, state = 'idle', h = 230) => ANIM.html('enemy/' + (k % 4 + 1), h, state, { cls: 'imp' }), chest: open => pic(open ? 'prop/chest-open' : 'prop/chest', 'chest'), tent: () => pic('prop/tent', 'tent'),
  /* a boss's or a guardian's own blow; without a sheet of its own, the general one */
  blowOf: id => (k => has('vfx/' + k) ? k : W.bossFx[id])('own-' + id.replace('/', '-')),
  vfx: (k, c = '') => has('vfx/' + k) ? `<i class="vfx ${c}" style="background-image:url(${url('vfx/' + k)})"></i>` : '',
  /* a hero's own attack: its picture when there is one, otherwise the nearest effect sheet; n: 0-7 */
  skill: (n, sheet, c = '') => has('skill/' + SPECIES[n]) ? `<i class="skill ${c}" style="background-image:url(${url('skill/' + SPECIES[n])})"></i>` : has('vfx/' + sheet) ? `<i class="vfx ${c}" style="background-image:url(${url('vfx/' + sheet)})"></i>` : '',
  /* n: true, false, or the part that is left */ heart: n => n > 0 && n < 1 ? `<span class="hfh">${img('u-heart0', 'heart')}${img('u-heart', 'heart')}</span>` : img(n ? 'u-heart' : 'u-heart0', 'heart'), lock: img('u-lock', 'lockic')
};
}
