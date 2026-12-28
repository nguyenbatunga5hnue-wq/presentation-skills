/* Cut-out puppets: every boss is built from atlas parts and moved with the Web Animations API.
   A frame is [x, y, rotation, scaleX, scaleY] in the 720 x 576 canvas of the boss. */
{
const E = 'ease-in-out', css = f => ({ transform: `translate(${f[0]}px,${f[1]}px) rotate(${f[2] || 0}deg) scale(${f[3] ?? 1},${f[4] ?? f[3] ?? 1})` });
const O = [0, 0, 0], both = (a, l) => [[a + 'L', l], [a + 'R', l.map(f => [-f[0], f[1], -(f[2] || 0), f[3], f[4]])]];
/* idle: [part, seconds, middle frame, optional second frame] */
const IDLE = {
  sau: [['head', 2.4, [6, -8, 3]], ['jaw', 1.2, [0, 0, 0, 1.08, .86]], ['tail', 2, [0, 0, 9]], ['bits', 2.8, [6, -16, 8]], ['body', 2.4, [0, 0, 1.5]]],
  nhen: [['body', 2.2, [0, 9, 0, 1.03, .97]], ['head', 2.2, [0, 12, 0]], ['jaw', .8, [0, 4, 0, .86, 1]], ['armL', 2.2, [0, 4, 3]], ['armR', 2.2, [0, 4, -3]], ['web', 4, [0, 3, 1]]],
  cu: [['head', 3.4, [0, -4, -9], [0, -4, 9]], ['armL', 2.6, [0, 0, 5]], ['armR', 2.6, [0, 0, -5]], ['map', 2.6, [0, 4, 2]], ['body', 2.6, [0, 0, 0, 1.02, .985]]],
  qua: [['head', 1.8, [-6, 5, -6]], ['jaw', 1.8, [-6, 8, 7]], ['beak', 1.8, [-6, 5, -6]], ['armL', 1.3, [0, 0, 9]], ['armR', 1.3, [0, 0, -9]]],
  coc: [['body', 1.7, [0, 0, 0, 1.05, .96]], ['head', 1.7, [0, -7, 0]], ['jaw', 1.7, [0, 6, 0]], ['tongue', 1.1, [0, 8, 4], [0, 4, -4]]],
  cao: [['head', 2.6, [3, -4, 4]], ['tail', 1.9, [0, 0, 8]], ['armR', 2.2, [0, -8, -7]], ['tags', 1.6, [0, 0, 9], [0, 0, -7]]],
  ran: [['head', 2, [14, -6, 5], [-10, -2, -4]], ['jaw', 2, [14, -2, 5], [-10, 4, -4]], ['body', 2, [3, 0, 1]], ['tail', .5, [0, -5, 8]]],
  kynhong: [['crest', .5, [0, 0, 0, 1.02, 1.1]], ['head', 2.1, [0, -6, 0]], ['jaw', 2.1, [0, 5, 0]], ['tail', 1.8, [0, 0, 8]], ['body', 2.1, [0, 0, 0, 1.02, .98]], ['flame', 1, O]],
  muc: [['head', 2.2, [0, -14, 0, .97, 1.04]], ['armL', 1.9, [0, 0, 9]], ['armR', 1.9, [0, 0, -9]], ['body', 1.5, [0, 0, 0, 1, 1.08]], ['tags', 1.9, [0, -7, 0]]],
  bachtuoc: [['head', 2.3, [0, -9, 0, 1.03, .98]], ['jaw', 1.4, [0, -5, 0, .96, 1.12]], ['armL', 2, [0, 0, 7]], ['armR', 2, [0, 0, -7]], ['masks', 2.8, [0, -14, 5]]],
  rung: [['head', 3, [0, -6, 2]], ['antlers', 3, [0, -7, 2]], ['crown', 3, [0, -9, 2]], ['armL', 2.4, [0, 0, 7]], ['armR', 2.4, [0, 0, -7]]],
  dao: [['head', 2, [0, -8, 0]], ['crown', 2, [0, -12, 2]], ['jaw', 2, [0, 7, 0]], ['body', 2, [0, 0, 0, 1.03, .97]], ['gem', 2, [0, 3, 0]]],
  hang: [['tail', 2.4, [0, 0, 5], [0, 0, -5]], ['head', 2.8, [0, -6, -3]], ['crown', 2.8, [0, -8, -3]]],
  vuc: [['spikes', 3, [0, 0, 5], [0, 0, -5]], ['head', 2.4, [0, -10, 0]], ['armL', 2.1, [0, 0, 8]], ['armR', 2.1, [0, 0, -8]]],
  final: [['halo', 24, [0, 0, 180], [0, 0, 360]], ['head', 3.2, [0, -5, 2]], ['crown', 3.2, [0, -8, 2]], ['armL', 2.6, [0, -6, 2]], ['armR', 2.6, [0, -6, -2]], ['scrolls', 2.2, [0, -12, 0]]]
};
/* attack: whole-body frames, then part frames; every list is spread over 950 ms */
const lunge = [O, [0, -30, 0, .94, 1.08], [0, -44, 0, .92, 1.1], [0, 46, 0, 1.24, 1.18], [0, 20, 0, 1.08, 1.02], O];
const ATTACK = {
  sau: [lunge, [['jaw', [O, [0, 0, 0, .7], [0, 0, 0, .7], [0, 14, 0, 1.5], [0, 8, 0, 1.2], O]], ['bits', [O, [60, -60, 90], [120, -80, 200], [0, 40, 320], O, O]]]],
  nhen: [[O, [0, -90, 0, .96, 1.05], [0, -130, 0], [0, 50, 0, 1.25, 1.1], [0, 10, 0], O], [...both('arm', [O, [0, -10, 20], [0, -20, 34], [0, 20, -12], O, O]), ['jaw', [O, O, [0, 0, 0, 1.4, 1], [0, 26, 0, .7, 1.4], O, O]]]],
  cu: [[O, [0, -60, 0], [0, -110, 0, .95, 1.05], [0, 40, 0, 1.25], [0, 0, 0, 1.05], O], [...both('arm', [O, [0, -10, 46], [0, -20, 70], [0, 10, 10], O, O]), ['head', [O, [0, 0, -14], [0, 0, 14], [0, 10, 0, 1.12], O, O]]]],
  qua: [[O, [50, -40, 8], [70, -60, 14], [-90, 40, -18, 1.2], [-30, 10, -6], O], [...both('arm', [O, [0, -10, 50], [0, -10, 70], [0, 0, -10], O, O]), ['jaw', [O, [0, 0, 0], [0, 8, 18], [0, 0, -4], O, O]]]],
  coc: [[O, [0, 26, 0, 1.12, .84], [0, 30, 0, 1.16, .8], [0, -70, 0, 1.1, 1.2], [0, 10, 0, 1.08, .94], O], [['tongue', [O, [0, 0, 0, .5], [0, 0, 0, .4], [0, 60, 0, 2, 2.3], [0, 20, 0, 1.2], O]], ['jaw', [O, O, O, [0, 34, 0], [0, 10, 0], O]]]],
  cao: [[O, [50, 0, 4], [70, 0, 6, .96], [-80, 20, -8, 1.18], [-20, 0, 0], O], [['armR', [O, [0, -20, -24], [0, -30, -40], [-60, 20, 40, 1.4], [0, 0, 10], O]], ['tail', [O, [0, 0, 18], [0, 0, 26], [0, 0, -18], O, O]], ['tags', [O, [0, 0, 60], [0, 0, 120], [-60, 60, 220], [0, 0, 340], [0, 0, 360]]]]],
  ran: [[O, [40, 0, 4], [56, 0, 6], [-50, 20, -4, 1.12], O, O], [['head', [O, [60, -30, 16], [80, -34, 20], [-130, 70, -18, 1.4], [-30, 10, 0], O]], ['jaw', [O, [60, -10, 20], [80, -6, 28], [-130, 90, 0, 1.4], [-30, 10, 0], O]], ['tail', [O, [0, -20, 40], [0, -30, 80], [0, 0, 0], O, O]]]],
  kynhong: [lunge, [['crest', [O, [0, 0, 0, 1.1, 1.3], [0, 0, 0, 1.2, 1.6], [0, 0, 0, 1.4, 1.9], [0, 0, 0, 1.1, 1.3], O]], ['jaw', [O, O, [0, 6, 0], [0, 40, 0, 1.05, 1.2], [0, 20, 0], O]], ['tail', [O, [0, 0, 20], [0, 0, 30], [0, 0, -24], O, O]]]],
  muc: [[O, [0, 40, 0, 1.14, .8], [0, 50, 0, 1.2, .74], [0, -60, 0, .92, 1.24], [0, 0, 0, 1.05], O], [...both('arm', [O, [0, 0, -24], [0, 0, -34], [0, 0, 44, 1.2], [0, 0, 10], O]), ['tags', [O, [0, 0, 0, .8], [0, 0, 0, .7], [0, 0, 0, 1.5], [0, 0, 0, 1.1], O]]]],
  bachtuoc: [lunge, [...both('arm', [O, [0, -10, 30], [0, -20, 46], [0, 20, -26, 1.2], O, O]), ['masks', [O, [0, -20, 60], [0, -40, 160], [0, 30, 300, 1.3], [0, 0, 360], [0, 0, 360]]]]],
  rung: [lunge, [...both('arm', [O, [0, -20, 40], [0, -30, 62], [0, 20, -14, 1.2], O, O]), ['antlers', [O, [0, 0, 0, .95], [0, 0, 0, .95], [0, 20, 0, 1.25], O, O]]]],
  dao: [[O, [0, 30, 0, 1.12, .82], [0, 30, 0, 1.14, .8], [0, -80, 0, 1.12, 1.22], [0, 14, 0, 1.12, .9], O], [['jaw', [O, O, [0, 8, 0], [0, 46, 0, 1.05, 1.15], [0, 10, 0], O]], ['crown', [O, O, [0, 8, 0], [0, -70, 20], [0, -6, 0], O]]]],
  hang: [lunge, [['tail', [O, [0, 0, 0, .8], [0, 0, 0, .7], [0, 0, 20, 1.3], [0, 0, 0, 1.1], O]], ...both('arm', [O, [0, -40, 30], [0, -60, 50], [30, 20, -30, 1.3], O, O])]],
  vuc: [[O, [0, -20, 0, .94], [0, -26, 0, .9], [0, 20, 0, 1.24], [0, 0, 0, 1.05], O], [['head', [O, [0, 0, 0, .8], [0, 0, 0, .75], [0, 0, 0, 1.5], [0, 0, 0, 1.1], O]], ['spikes', [O, [0, 0, 40, .8], [0, 0, 80, .75], [0, 0, 140, 1.4], [0, 0, 180], [0, 0, 180]]], ...both('arm', [O, [0, 0, 26], [0, 0, 40], [0, 0, -30, 1.2], O, O])]],
  final: [[O, [0, -30, 0], [0, -44, 0, 1.04], [0, 24, 0, 1.18], [0, 0, 0, 1.04], O], [['halo', [O, [0, 0, 30, 1.1], [0, 0, 60, 1.2], [0, 0, 160, 1.6], [0, 0, 180, 1.1], [0, 0, 180]]], ...both('arm', [O, [0, -40, 10], [0, -70, 16], [0, 60, -14, 1.1], O, O]), ['scrolls', [O, [0, -30, 0], [0, -60, 0, 1.1], [0, 60, 0, 1.5], O, O]]]]
};
/* defeat: where each boss's parts end up. Parts not named sink with the body. */
const DEFEAT = {
  sau: { all: [0, 130, 0, 1.25, .5], head: [-60, 60, -50], bits: [-60, -160, 220] }, nhen: { all: [0, 60, 180, .9], armL: [30, 30, -60, .7], armR: [-30, 30, 60, .7], web: [0, 0, 0, .2] },
  cu: { all: [0, 120, -14, 1.05, .7], map: [-90, -60, 200], head: [40, 40, 40] }, qua: { all: [60, 130, 70, .9], armL: [-60, 0, -80], armR: [60, 0, 80] },
  coc: { all: [0, 120, 0, 1.4, .36], tongue: [0, 90, 0, 1, 1.4] }, cao: { all: [0, 90, 10, 1, .7], armR: [120, 90, 120], tags: [-90, 80, -200], head: [-20, 60, -30] },
  ran: { all: [0, 80, 0, 1.2, .6], tail: [160, 40, 300], head: [-60, 170, -30] }, kynhong: { all: [0, 120, 0, 1.1, .55], crest: [0, 40, 0, .5, .05] },
  muc: { all: [0, 120, 0, 1.3, .5], tags: [0, 60, 0, 1.4], armL: [-20, 30, -30], armR: [20, 30, 30] }, bachtuoc: { all: [0, 120, 0, 1.25, .5], masks: [0, 120, 160], armL: [-30, 20, -30], armR: [30, 20, 30] },
  rung: { all: [0, 120, 0, .9, .6], antlers: [-90, 150, -60], crown: [120, 330, 200], armL: [-50, 40, -60], armR: [50, 40, 60] }, dao: { all: [0, 120, 0, 1.3, .45], crown: [150, 230, 170] },
  hang: { all: [0, 120, 0, .9, .6], tail: [0, 60, 0, .2], head: [0, 90, 25], crown: [-140, 330, -160] }, vuc: { all: [0, 100, 0, .8], spikes: [0, 0, 220, .1], head: [0, 40, 0, .4], armL: [-60, 60, -50], armR: [60, 60, 50] },
  final: { all: [0, 120, 0, .9, .6], halo: [0, 0, 300, .05], crown: [130, 330, 220], armL: [-70, 40, -50], armR: [70, 40, 50], scrolls: [0, -120, 0, .6] }
};
const html = (id, h, state = 'idle') => {
  const P = SPRITES[id], k = h / 576, div = (p, t) => { const r = p[t]; return `<i data-p="${p.n}" style="left:${r[4]}px;top:${r[5]}px;width:${r[2]}px;height:${r[3]}px;background:url(img/boss-${id}.webp) -${r[0]}px -${r[1]}px;transform-origin:${p.o[0] - r[4]}px ${p.o[1] - r[5]}px"></i>`; };
  return `<div class="pup" data-id="${id}" data-state="${state}" style="width:${720 * k}px;height:${h}px"><div class="pz" style="transform:scale(${k})"><div class="pa">${P.map(p => div(p, 'r')).join('')}${P.map(p => div(p, 'a')).join('')}</div></div></div>`;
};
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const parts = (el, n) => el.querySelectorAll(`[data-p="${n}"]`);
function idle(el) { if (still) return; (IDLE[el.dataset.id] || []).forEach(([n, s, a, b]) => parts(el, n).forEach(x => x.animate([css(O), css(a), ...(b ? [css([...O]), css(b)] : []), ...(n === 'halo' ? [] : [css(O)])].filter((f, i) => !(n === 'halo' && i === 2)), { duration: s * 1000 * (b && n !== 'halo' ? 1.6 : 1), iterations: Infinity, easing: n === 'halo' ? 'linear' : E }))); }
function play(el, what) {
  const id = el.dataset.id, pa = el.querySelector('.pa'), dur = still ? 1 : undefined;
  if (what === 'hit') {
    const s = id.length % 2 ? 1 : -1;
    pa.animate([O, [34 * s, -8, 7 * s, 1.1, .88], [-18 * s, 4, -5 * s, .95, 1.05], [10 * s, 0, 2 * s], O].map(css), { duration: dur || 560, easing: 'ease-out' });
    pa.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(3.2) saturate(.2)' }, { filter: 'brightness(1.4) sepia(.6)' }, { filter: 'brightness(1)' }], { duration: dur || 420 });
    parts(el, 'head').forEach(x => x.animate([O, [14 * s, -14, 16 * s], [-8 * s, 4, -9 * s], O].map(css), { duration: dur || 620, composite: 'add' }));
  } else if (what === 'attack') {
    const [w, l] = ATTACK[id], t = { duration: dur || 950, easing: 'ease-in-out' };
    pa.animate(w.map(css), t); l.forEach(([n, f]) => parts(el, n).forEach(x => x.animate(f.map(css), t)));
  } else if (what === 'defeat' || what === 'dead') {
    el.getAnimations({ subtree: true }).forEach(a => a.cancel()); const D = DEFEAT[id], t = { duration: what === 'dead' || still ? 1 : 1500, fill: 'forwards', easing: 'cubic-bezier(.5,0,.8,.6)' };
    pa.animate([css(O), { ...css([0, -30, -5, 1.06]), offset: .18 }, { ...css([0, -20, 5, 1.04]), offset: .3 }, css(D.all.map((v, i) => i === 1 ? v * .3 : v))], t); pa.animate([{ filter: 'none', opacity: 1 }, { filter: 'brightness(2)', opacity: 1, offset: .22 }, { filter: 'grayscale(.8) brightness(.72)', opacity: .95 }], t);
    for (const n in D) if (n !== 'all') parts(el, n).forEach(x => x.animate([css(O), { ...css(O), offset: .28 }, css(D[n])], t));
    if (what === 'defeat' && !still) ash(el);
  }
}
/* glowing ash and torn letters rising from a beaten boss */
function ash(el) { for (let i = 0; i < 34; i++) { const s = document.createElement('b'), letter = i % 3 === 0; s.className = letter ? 'ash l' : 'ash'; if (letter) s.textContent = 'IELTSREADING'[i % 12]; s.style.left = 20 + Math.random() * 60 + '%'; s.style.top = 30 + Math.random() * 55 + '%'; el.append(s); s.animate([{ transform: 'none', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(${(Math.random() - .5) * 260}px,${-140 - Math.random() * 220}px) rotate(${Math.random() * 400 - 200}deg)`, opacity: 0 }], { duration: 1400 + Math.random() * 1200, delay: 500 + Math.random() * 700, fill: 'both', easing: 'ease-out' }).onfinish = () => s.remove(); } }
function mount(root) { root.querySelectorAll('.pup').forEach(el => { if (el.dataset.on) return; el.dataset.on = 1; const s = el.dataset.state; if (s === 'dead') return play(el, 'dead'); idle(el); if (s === 'hit' || s === 'defeat') setTimeout(() => el.isConnected && play(el, s), 480); else if (s === 'attack') play(el, s); }); }
const freeze = (root, on) => root.getAnimations({ subtree: true }).forEach(a => { if (on && a.playState === 'running') { a.pause(); a._f = 1; } else if (!on && a._f) { a._f = 0; a.play(); } });
window.ANIM = { html, mount, play, freeze };
}
