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
const hero = (h, w = 100, rank = 'C', cls = '') => `<span class="hero ${cls}" style="width:${w}px;height:${w * 1.25}px;--team:${cloak[h.c]}">${pic(heroId(h, rank))}</span>`;
const scene = k => { const id = 'scene/' + k; return has(id) ? `<div class="scene" style="background-image:url(${url(id)})"></div>` : `<div class="scene none"><span>Chờ tranh nền: ${LIST[id].title}<small>${id}.webp, ${LIST[id].w} × ${LIST[id].h}</small></span></div>`; };
window.ART = {
  has, ready, url, pic, img, hero, heroId, scene, RANKS, SPECIES, speciesName: ['Mèo', 'Thỏ', 'Gấu', 'Hươu', 'Cú', 'Chó', 'Ếch', 'Chuột'], cloakName: ['Đỏ', 'Xanh ngọc', 'Rêu', 'Tím', 'Cam', 'Lam'], cloak,
  boss: (id, h, state = 'idle', o) => ANIM.html(id, h, state, o), thumb: (id, c = '') => pic('boss/' + id, 'thumb ' + c), weapon: id => pic('weapon/' + id, 'wicon'),
  diver: id => pic('predator/' + id, 'dimg'), imp: (k, state = 'idle', h = 230) => ANIM.html('enemy/' + (k % 4 + 1), h, state, { cls: 'imp' }), chest: open => pic(open ? 'prop/chest-open' : 'prop/chest', 'chest'), tent: () => pic('prop/tent', 'tent'),
  vfx: (k, c = '') => has('vfx/' + k) ? `<i class="vfx ${c}" style="background-image:url(${url('vfx/' + k)})"></i>` : '',
  heart: on => img(on ? 'u-heart' : 'u-heart0', 'heart'), lock: img('u-lock', 'lockic')
};
}
