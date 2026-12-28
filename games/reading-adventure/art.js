/* Picture helpers. The pictures themselves are baked by art-src/ into img/. */
{
const img = (n, c = '', x = '') => `<img class="${c}" src="img/${n}.webp" alt="" draggable="false" ${x}>`;
const SPECIES = ['meo', 'tho', 'gau', 'huou', 'cu', 'cho', 'ech', 'chuot'], RANKS = ['C', 'C+', 'B', 'B+', 'A', 'A+', 'S'];
const layer = (n, cols, rows, c, r) => `<i style="background:url(img/hero-${n}.webp) ${cols > 1 ? c / (cols - 1) * 100 : 0}% ${rows > 1 ? r / (rows - 1) * 100 : 0}%/${cols * 100}% ${rows * 100}%"></i>`;
/* h: { sp: 0-7, c: 0-5 }, rank: letter */
const hero = (h, w = 100, rank = 'C', cls = '') => { const r = Math.max(0, RANKS.indexOf(rank)); return `<span class="hero ${cls}" style="width:${w}px;height:${w * 246 / 204}px">${layer('body', 7, 6, r, h.c)}${layer('head', 8, 1, h.sp, 0)}${layer('gear', 7, 1, r, 0)}</span>`; };
window.ART = {
  img, hero, RANKS, SPECIES, speciesName: ['Mèo', 'Thỏ', 'Gấu', 'Hươu', 'Cú', 'Chó', 'Ếch', 'Chuột'], cloakName: ['Đỏ', 'Xanh ngọc', 'Rêu', 'Tím', 'Cam', 'Lam'], cloak: ['#a3202f', '#2f7f86', '#5b7a3a', '#7a4a9c', '#c77a2c', '#4a6aa8'],
  boss: (id, h, state) => ANIM.html(id, h, state), thumb: (id, c = '') => img('b-' + id, 'thumb ' + c), weapon: id => img('w-' + id, 'wicon'), diver: id => img('d-' + id, 'dimg'),
  imp: k => img('u-imp' + k % 4, 'imp'), heart: on => img(on ? 'u-heart' : 'u-heart0', 'heart'), lock: img('u-lock', 'lockic'), chest: open => img('u-chest' + (open ? 1 : 0), 'chest'),
  scene: k => `<div class="scene" style="background-image:url(img/s-${k}.webp)"></div><div class="mist"></div>`
};
}
