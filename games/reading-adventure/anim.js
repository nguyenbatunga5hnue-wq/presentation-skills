/* Boss motion for single-picture bosses: idle, hit, attack, defeat move the whole picture, and swap to the
   matching pose picture (boss/sau-hit ...) when that file exists. */
{
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const POSE = { hit: 'hit', attack: 'attack', defeat: 'defeat', dead: 'defeat' };
const html = (id, h, state) => `<div class="pup" data-id="${id}" data-state="${state}" style="width:${h}px;height:${h}px"><div class="body">${ART.pic('boss/' + id, 'pose idle')}${['hit', 'attack', 'defeat'].filter(p => ART.has(`boss/${id}-${p}`)).map(p => ART.pic(`boss/${id}-${p}`, 'pose ' + p)).join('')}</div></div>`;
const T = (x, y, r = 0, sx = 1, sy = 1) => `translate(${x}%,${y}%) rotate(${r}deg) scale(${sx},${sy})`, O = T(0, 0);
const M = {
  hit: [[{ transform: O, filter: 'brightness(1)' }, { transform: T(6, -2, 6, 1.1, .88), filter: 'brightness(2.6) saturate(.3)' }, { transform: T(-4, 1, -4, .95, 1.05), filter: 'brightness(1.3)' }, { transform: O, filter: 'brightness(1)' }], { duration: 560, delay: 480, easing: 'ease-out' }],
  attack: [[{ transform: O }, { transform: T(0, -5, -6, .94, 1.08), offset: .35 }, { transform: T(-7, 8, 5, 1.2, 1.14), offset: .55 }, { transform: O }], { duration: 950, easing: 'ease-in-out' }],
  defeat: [[{ transform: O, filter: 'brightness(1)', opacity: 1 }, { transform: T(0, -5, -5, 1.05, 1.05), filter: 'brightness(2.2)', opacity: 1, offset: .25 }, { transform: T(4, 18, 14, 1, .8), filter: 'grayscale(1) brightness(.45)', opacity: .7 }], { duration: 1500, delay: 480, easing: 'ease-in', fill: 'forwards' }]
};
const play = (el, what) => {
  const b = el.querySelector('.body'), dead = what === 'dead', [f, t] = M[dead ? 'defeat' : what]; const p = POSE[what];
  b.getAnimations().forEach(a => a.cancel()); b.style.animation = 'none'; if (el.querySelector('.pose.' + p)) el.dataset.pose = p;
  const a = b.animate(f, still || dead ? { ...t, duration: 1, delay: 0 } : t);
  if (p !== 'defeat') a.onfinish = () => { delete el.dataset.pose; b.style.animation = ''; };
}
const mount = root => { root.querySelectorAll('.pup').forEach(el => { if (el.dataset.on) return; el.dataset.on = 1; if (el.dataset.state !== 'idle') play(el, el.dataset.state); }); }
const freeze = (root, on) => root.getAnimations({ subtree: true }).forEach(a => { if (on && a.playState === 'running') { a.pause(); a._f = 1; } else if (!on && a._f) { a.play(); a._f = 0; } });
window.ANIM = { html, mount, play, freeze };
}
