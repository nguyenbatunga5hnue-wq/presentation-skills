/* Brings a painted boss to life. One with separate parts is posed joint by joint (rig.js); the others are a single picture.
   Nothing is drawn here except effects (sparks, dust, glow, shadow).
   A single picture is redrawn each frame in thin strips that are shifted and stretched, so the body breathes, bends,
   slithers or flaps; ACT adds whole-body moves. A matching pose picture (boss/sau-hit ...) is swapped in when it exists. */
{
const still = matchMedia('(prefers-reduced-motion:reduce)').matches, { sin, cos, exp, PI, min, max, abs } = Math;
const TOP = .35, SIDE = .25, FOOT = .97; // room around the picture, as a share of its size; where the feet are
/* Where a wave acts. h: height above the feet, 0-1. e: distance from the middle, 0-1. */
const AT = { top: (h, e) => h ** 1.5, low: h => (1 - h) ** 1.3, mid: h => h * (1 - h) * 4, edge: (h, e) => e ** 1.6, all: () => 1 };
/* breath [size, speed]; float: hovers; x: strips slide sideways, y: columns slide up and down, each [size, speed, waves along the body, where];
   tic: what it does by itself every few seconds; fx: small lights around it [colour, per second, up speed, kind] */
const LIFE = {
  sau: { breath: [.035, 2.6], y: [[.02, 3.4, 6, 'all']], x: [[.03, 1.7, 2, 'top']], tic: 'snap' },
  nhen: { breath: [.02, 3.4], y: [[.03, 7, 9, 'edge']], x: [[.012, 2.2, 1, 'top']], float: [.015, 2.2], tic: 'shiver', fx: ['#ff4a4a', 2, .1] },
  cu: { breath: [.03, 2], y: [[-.06, 2.6, 0, 'edge']], x: [[.022, 1.3, 1, 'top']], tic: 'flap' },
  qua: { breath: [.03, 2.4], x: [[.03, 1.8, 1.5, 'top']], y: [[.02, 4, 5, 'edge']], tic: 'hop' },
  coc: { breath: [.055, 2.2], x: [[.012, 1.2, 1, 'top']], tic: 'hop' },
  cao: { breath: [.028, 2.6], x: [[.035, 1.9, 1.5, 'top']], y: [[.018, 3.2, 3, 'edge']], tic: 'hop' },
  ran: { breath: [.02, 2.2], x: [[.032, 2.4, 6, 'top'], [.02, 2.4, 9, 'mid']], y: [[.012, 2.4, 6, 'edge']], tic: 'snap' },
  kynhong: { breath: [.035, 2.8], x: [[.024, 7.5, 9, 'top'], [.02, 1.7, 1, 'top']], y: [[.018, 2.6, 5, 'edge']], tic: 'snap', fx: ['#ff9b2e', 16, .55] },
  muc: { breath: [.03, 2], x: [[.032, 2.6, 8, 'low'], [.025, 1.3, 1, 'top']], y: [[.02, 2.2, 6, 'edge']], float: [.03, 1.5], tic: 'squirt', fx: ['#b48cff', 4, .25] },
  bachtuoc: { breath: [.035, 2], x: [[.03, 2.4, 9, 'low'], [.018, 1.4, 2, 'top']], y: [[.035, 2.4, 7, 'edge']], float: [.025, 1.5], tic: 'squirt', fx: ['#c79bff', 4, .25] },
  rung: { breath: [.014, 1.3], x: [[.022, 1.1, 2, 'top'], [.006, 3.1, 8, 'top']], tic: 'shiver', fx: ['#ff5a3c', 7, .3] },
  dao: { breath: [.03, 1.2], x: [[.03, 1, 5, 'all']], y: [[.022, .9, 4, 'all']], float: [.025, 1], tic: 'swell', fx: ['#c9c4f0', 7, .12, 'fog'] },
  hang: { breath: [.022, 1.2], x: [[.008, 1.2, 1, 'top']], tic: 'shiver', fx: ['#ff5a3c', 5, .3] },
  vuc: { breath: [.03, 1.7], x: [[.02, 2, 7, 'low']], y: [[.04, 2.1, 6, 'edge']], float: [.02, 1.3], tic: 'swell', fx: ['#d77bff', 7, .3] },
  final: { breath: [.022, 1.6], x: [[.03, 2.4, 7, 'low'], [.018, 5, 9, 'top']], y: [[.02, 2, 5, 'edge']], float: [.035, 1.3], tic: 'swell', fx: ['#c65cff', 14, .5] },
  'enemy/1': { breath: [.02, 3], y: [[-.13, 9, 0, 'edge']], float: [.06, 3.2], tic: 'hop' },
  'enemy/2': { breath: [.085, 3], x: [[.03, 3, 3, 'top']], tic: 'hop' },
  'enemy/3': { breath: [.03, 3.4], y: [[.045, 9, 9, 'edge']], float: [.02, 3], tic: 'shiver' },
  'enemy/4': { breath: [.05, 2.6], x: [[.04, 2.6, 1, 'top']], tic: 'hop' }
};
const key = id => id.includes('/') ? id : 'boss/' + id, has = id => window.ART.has(id);
const html = (id, h, state = 'idle', o = {}) => has(key(id))
  ? `<div class="pup live ${o.cls || ''}" data-id="${id}" data-state="${state}" ${o.rage ? 'data-rage="1"' : ''} style="width:${h}px;height:${h}px"><canvas class="body"></canvas><canvas class="sparks"></canvas></div>`
  : `<div class="pup ${o.cls || ''}" data-id="${id}" data-state="${state}" style="width:${h}px;height:${h}px"><div class="body">${ART.pic(key(id), 'pose')}</div></div>`;

/* pictures, shrunk once to the size they are shown at */
const imgs = {}, cut = {};
const load = id => imgs[id] || (imgs[id] = Object.assign(new Image(), { src: ART.url(id) }));
const sized = (id, R) => {
  const k = id + R, im = load(id); if (cut[k] || !im.complete || !im.naturalWidth) return cut[k];
  const c = document.createElement('canvas'); c.width = c.height = R; const g = c.getContext('2d'), s = R / max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
  g.imageSmoothingQuality = 'high'; g.drawImage(im, (R - w) / 2, R - h, w, h); return cut[k] = c;
};

/* Moves. t is seconds since the start; they return changes to the pose of the whole body:
   x, y, r (degrees), z (size), sx, sy (stretch from the feet), bend, buzz, white, dark, a (opacity), pic */
const bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)), ease = (t, a, b) => { const p = min(1, max(0, (t - a) / (b - a))); return p * p * (3 - 2 * p); };
const spring = (t, s, d = 5, f = 17) => t < 0 ? 0 : s * exp(-d * t) * cos(f * t);
const HIT = .48;
const ACT = {
  hit: { len: 1.75, f(t) {
    const u = t - HIT; if (u < 0) return { sy: 1 - .03 * ease(u, -.2, 0) }; if (u < .09) return { sx: 1.26, sy: .74, x: .03, white: .95, pic: 'hit' }; const v = u - .09;
    return { x: .09 * exp(-5 * v), r: spring(v, 9, 4.5, 13), bend: spring(v, .2, 3.6, 15), sx: 1 + spring(v, .16), sy: 1 - spring(v, .2), white: .7 * exp(-9 * v), buzz: .012 * exp(-4 * v), pic: v < .55 ? 'hit' : '' };
  } },
  attack: { len: 1.7, f(t) {
    const wind = ease(t, 0, .3) - ease(t, .36, .46), fly = ease(t, .36, .5), back = ease(t, .72, 1.15), v = t - .54;
    return { sx: 1 + .13 * wind + spring(v, .16, 4.5), sy: 1 - .2 * wind + .16 * bump(t, .36, .54) - spring(v, .18, 4.5), r: -7 * wind + 5 * fly * (1 - back), y: -.2 * bump(t, .36, .56) + .07 * fly * (1 - back), z: 1 + .38 * fly * (1 - back), bend: -.09 * wind + spring(v, .13, 4), buzz: .008 * wind, pic: t > .3 && t < 1 ? 'attack' : '' };
  } },
  /* gone before the blow lands, then back */
  dodge: { len: 1.35, f(t) { const u = ease(t, .26, .46) - ease(t, .82, 1.2), far = this.room < .1 ? .17 : .42; return { x: -far * u, y: -.13 * bump(t, .24, .62) - .06 * bump(t, .8, 1.15), r: -9 * u, sx: 1 - .1 * bump(t, .24, .5) + spring(t - 1.2, .06), sy: 1 - .1 * ease(t, 0, .22) * (1 - ease(t, .24, .3)) + .08 * bump(t, .26, .55) }; } },
  defeat: { len: 3, f(t) {
    if (t < HIT + .3) return ACT.hit.f(t); const v = t - HIT - .3, sway = ease(v, 0, .3) * (1 - ease(v, .95, 1.3)), fall = ease(v, .85, 1.3), pose = this.jointed || has(this.pose);
    return { buzz: .022 * sway, white: .55 * max(0, sin(v * 12)) * sway, sy: (1 + .1 * sway) * (1 - (pose ? .1 : .6) * fall) + spring(v - 1.3, .05, 5, 20), sx: (1 - .05 * sway) * (1 + .2 * fall), r: 5 * sin(v * 9) * sway, bend: .05 * sin(v * 6) * sway, dark: .72 * fall, a: 1 - .15 * fall, pic: v > .85 ? 'defeat' : 'hit' };
  } },
  dead: { len: 0, f() { return { ...ACT.defeat.f.call(this, 9) }; } },
  /* a small monster: struck, knocked up, gone in a puff */
  die: { len: 1.9, f(t) { if (t < HIT + .32) return ACT.hit.f(t); const v = t - HIT - .32, u = ease(v, .3, .75); return { y: -.3 * bump(v, 0, .6), r: 40 * ease(v, 0, .7), sx: 1 - .55 * u, sy: 1 - .55 * u, white: .6 * u, dark: .3 * ease(v, 0, .3), a: 1 - u }; } }
};
const TIC = {
  hop: p => ({ y: -.09 * bump(p, .25, .7), sy: 1 - .12 * bump(p, 0, .28) + .08 * bump(p, .28, .6) - .12 * bump(p, .66, 1), sx: 1 + .09 * bump(p, 0, .28) + .1 * bump(p, .66, 1) }),
  snap: p => ({ bend: -.05 * bump(p, 0, .4) + .1 * bump(p, .36, .8), sx: 1 + .07 * bump(p, .36, .7), sy: 1 + .06 * bump(p, 0, .4) - .06 * bump(p, .4, .8) }),
  shiver: p => ({ buzz: .01 * bump(p, 0, 1), sy: 1 + .035 * bump(p, 0, 1) }),
  flap: p => ({ y: -.1 * bump(p, .1, .9), wing: -.16 * sin(p * PI * 6) * bump(p, 0, 1) }),
  squirt: p => ({ y: -.1 * bump(p, .3, 1), sy: 1 - .13 * bump(p, 0, .35) + .13 * bump(p, .32, .75), sx: 1 + .1 * bump(p, 0, .35) - .08 * bump(p, .32, .75) }),
  swell: p => ({ z: 1 + .08 * bump(p, 0, 1), bend: .04 * sin(p * PI * 2) })
};

/* lights, sparks, dust: positions are shares of the picture size, from the feet up */
const puff = (m, n, f) => { for (let i = 0; i < n; i++) m.bits.push({ age: 0, ...f(i) }); }, rnd = (a, b) => a + Math.random() * (b - a);
const burst = (m, big) => {
  m.rings.push({ age: 0, y: .5, flat: 1, len: .4, c: '#fff1bd' });
  puff(m, big ? 40 : 24, () => { const a = rnd(0, 7), s = rnd(.7, big ? 2.6 : 1.9); return { x: .02, y: .5, vx: cos(a) * s, vy: sin(a) * s + .3, g: 2.2, len: rnd(.3, .75), r: rnd(.008, .018), c: Math.random() < .5 ? '#ffd34d' : '#ff6a3c', k: 'line' }; });
};
const dust = (m, s = 1) => { m.rings.push({ age: 0, y: .02, flat: .28, len: .55, c: '#f6ead3' }); puff(m, 18, i => ({ x: (i % 2 ? 1 : -1) * rnd(.1, .35), y: .02, vx: (i % 2 ? 1 : -1) * rnd(.3, 1.1) * s, vy: rnd(.05, .4), g: -.1, drag: 3, len: rnd(.5, 1.1), r: rnd(.05, .11), c: '#cdb7a8', k: 'fog' })); };
const souls = (m, c) => puff(m, 34, () => ({ x: rnd(-.38, .38), y: rnd(.05, .6), vx: rnd(-.1, .1), vy: rnd(.35, .9), g: -.2, len: rnd(.8, 1.7), r: rnd(.008, .02), c, k: 'dot' }));
const paintBits = (m, dt) => {
  const g = m.sp.getContext('2d'), W = m.sp.width, H = m.sp.height, R = m.R; if (!m.bits.length && !m.rings.length && m.clean) return; g.clearRect(0, 0, W, H); m.clean = !m.bits.length && !m.rings.length;
  const X = x => W / 2 + x * R, Y = y => H * .82 - y * R;
  m.rings = m.rings.filter(r => (r.age += dt) < r.len); m.rings.forEach(r => { const p = r.age / r.len, q = 1 - (1 - p) ** 3; g.globalAlpha = (1 - p) * .9; g.strokeStyle = r.c; g.lineWidth = R * .035 * (1 - p); g.beginPath(); g.ellipse(X(0), Y(r.y), R * (.12 + .55 * q), R * (.12 + .55 * q) * r.flat, 0, 0, 7); g.stroke(); });
  m.bits = m.bits.filter(b => (b.age += dt) < b.len);
  for (const b of m.bits) {
    b.vy -= (b.g || 0) * dt; if (b.drag) b.vx *= exp(-b.drag * dt); b.x += b.vx * dt; b.y += b.vy * dt; const p = b.age / b.len, x = X(b.x), y = Y(b.y), r = b.r * R;
    if (b.k === 'fog') { g.globalAlpha = .34 * sin(PI * min(1, p + .15)); const q = r * (1 + p), s = g.createRadialGradient(x, y, 0, x, y, q); s.addColorStop(0, b.c); s.addColorStop(1, 'transparent'); g.fillStyle = s; g.fillRect(x - q, y - q, q * 2, q * 2); continue; }
    g.globalAlpha = 1 - p; g.fillStyle = g.strokeStyle = b.c;
    if (b.k === 'line') { g.lineWidth = r; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - b.vx * R * .05, y + b.vy * R * .05); g.stroke(); }
    else { g.beginPath(); g.arc(x, y, r * (1 - p * .5), 0, 7); g.fill(); g.globalAlpha *= .3; g.beginPath(); g.arc(x, y, r * 2.4, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
};

/* one frame of the body */
const STEP = 2, mid = document.createElement('canvas');
const paint = (m, t, dt) => {
  const L = m.life, R = m.R, rig = window.RIG && RIG.get(m.id), act = m.act && ACT[m.act.k], doing = m.act && m.act.k, since = m.act ? t - m.act.t : 0; let a = {}, live = 1;
  if (act) { const u = t - m.act.t; m.pose = `${key(m.id)}-defeat`; m.jointed = !!rig; a = act.f.call(m, u); if (!act.len || m.act.k === 'defeat' && u > 1.7) live = 0; m.cues = m.cues.filter(([at, f]) => u < at || (f(), 0)); if (act.len && u > act.len && !['defeat', 'die'].includes(m.act.k)) { m.act = null; m.freed = t; } }
  else if (L.tic && !rig) { const every = 4.6 + (m.seed % 1) * 2, p = ((t + m.seed * 9) % every) / .95; if (p < 1) a = TIC[L.tic](p); }
  const src = rig || a.pic && has(`${key(m.id)}-${a.pic}`) && sized(`${key(m.id)}-${a.pic}`, R) || sized(key(m.id), R); if (!src) return false;
  const fast = m.rage ? 1.7 : 1, amp = (m.rage ? 1.25 : 1) * live, T = t * fast, W = m.cv.width, H = m.cv.height, x0 = R * SIDE, y0 = R * TOP, foot = y0 + R * FOOT, b = sin(T * L.breath[1]) * L.breath[0] * amp;
  const sx = (a.sx || 1) * (1 - b * .6), sy = (a.sy || 1) * (1 + b), g = m.cv.getContext('2d');
  if (rig) {
    /* the joints do the moving; of the whole-body moves only the leap, the turn and a little squash are kept */
    const free = still ? 0 : doing ? 1 - ease(since, 0, .25) : m.freed === undefined ? 1 : ease(t - m.freed, 0, .9), c = RIG.channels(rig, t * (m.rage ? 1.35 : 1), doing, since, m.seed, free), kx = 1 + ((a.sx || 1) - 1) * .4, ky = 1 + ((a.sy || 1) - 1) * .4, u = R / 1024;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const turn = abs(c.face) < .08 ? .08 : c.face;
    if (!RIG.draw(g, m.id, R, [u * kx * turn, 0, 0, u * ky, W / 2 - 512 * u * kx * turn + c.at * m.room * R, foot - FOOT * R * ky], c)) return false;
  } else {
  if (mid.width < W || mid.height < H) { mid.width = W; mid.height = H; } const q = mid.getContext('2d'); q.clearRect(0, 0, W, H);
  for (let x = 0; x < R; x += STEP) { const u = x / R, e = abs(u * 2 - 1); let d = (a.wing || 0) * AT.edge(0, e); for (const [s, w, k, at] of L.y || []) d += s * amp * sin(T * w + u * k) * AT[at](0, e); q.drawImage(src, x, 0, STEP, R, x0 + x, y0 + d * R, STEP, R); }
  g.clearRect(0, 0, W, H);
  for (let y = 0; y < H; y += STEP) {
    const h = (foot - y) / sy / R, ys = foot - h * R; if (ys < 0 || ys + STEP / sy > H) continue; const hh = min(1, max(0, h)); let d = (a.bend || 0) * hh ** 1.6;
    for (const [s, w, k, at] of L.x || []) d += s * amp * sin(T * w - h * k) * AT[at](hh, 0); g.drawImage(mid, 0, ys, W, STEP / sy, W / 2 - W / 2 * sx + d * R, y, W * sx, STEP);
  }
  }
  const tint = (c, k) => { if (k > .01) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = min(1, k); g.fillStyle = c; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } };
  tint('#fff4dc', a.white || 0); tint('#1a0b14', a.dark || 0); if (m.rage && live) tint('#ff1f2e', .13 + .13 * sin(t * 6));
  const f = L.float && live && !rig ? sin(T * L.float[1]) * L.float[0] - L.float[0] : 0, j = a.buzz || 0, y = (a.y || 0) + f, k = a.z || 1;
  m.cv.style.transform = `translate(${((a.x || 0) + rnd(-j, j)) * m.h}px,${(y + rnd(-j, j)) * m.h}px) rotate(${a.r || 0}deg) scale(${k})`; m.cv.style.opacity = a.a === undefined ? 1 : a.a;
  m.el.style.setProperty('--sh', max(.35, 1 + y * 2.2)); 
  if (L.fx && live && !still) { m.due += L.fx[1] * dt * (m.rage ? 1.8 : 1); while (m.due > 1) { m.due--; const fog = L.fx[3] === 'fog'; puff(m, 1, () => ({ x: rnd(-.45, .45), y: rnd(.02, fog ? .4 : .75), vx: rnd(-.08, .08), vy: L.fx[2] * rnd(.6, 1.3), len: rnd(.9, 1.9), r: fog ? rnd(.09, .17) : rnd(.005, .012), c: L.fx[0], k: L.fx[3] || 'dot' })); } }
  paintBits(m, dt); return true;
};

const live = new Set(); let clock = 0, last = 0, on = false;
const tick = now => {
  const dt = min(.05, (now - last) / 1000); last = now; const paused = document.querySelector('.paused'); if (!paused) clock += dt;
  for (const m of live) { if (!m.el.isConnected) { live.delete(m); continue; } if (!paused || !m.drawn) m.drawn = paint(m, clock, paused ? 0 : dt) || m.drawn; }
  if (live.size) requestAnimationFrame(tick); else on = false;
};
const jolt = (m, px) => { const a = m.el.closest('.arena,.ped,.hunt'); if (a && !still) a.animate([0, 1, -.8, .55, -.35, .15, 0].map((k, i) => ({ transform: `translate(${k * px}px,${(i % 2 ? .6 : -.4) * k * px}px)` })), { duration: 380 }); };
const start = (m, what) => {
  const c = (m.life.fx || ['#ffd98a'])[0]; m.act = { k: what, t: clock }; m.cues = [];
  if (still) { if (what === 'defeat' || what === 'dead') m.act.k = 'dead'; else m.act = null; return; }
  if (what === 'hit') m.cues = [[HIT, () => { burst(m, m.crit); jolt(m, m.crit ? 13 : 7); }]];
  if (what === 'attack') m.cues = [[.52, () => { dust(m, 1.3); jolt(m, 12); }]];
  if (what === 'dodge') m.cues = [[.26, () => dust(m, .9)], [1.15, () => dust(m, .6)]];
  if (what === 'defeat') m.cues = [[HIT, () => { burst(m, 1); jolt(m, 10); }], [1.15, () => burst(m)], [1.5, () => burst(m, 1)], [2.0, () => { dust(m, 1.5); souls(m, c); jolt(m, 14); }]];
  if (what === 'die') m.cues = [[HIT, () => { burst(m, 1); jolt(m, 7); }], [1.25, () => { burst(m); souls(m, '#ffd98a'); }]];
};
const mountOne = el => {
  if (el._m || !el.classList.contains('live')) return; const h = el.offsetWidth, scale = min(2, (el.getBoundingClientRect().width / h || 1) * (devicePixelRatio || 1)), R = min(640, max(80, Math.round(h * scale / 4) * 4)), [cv, sp] = el.children;
  cv.width = R * (1 + SIDE * 2); cv.height = R * (TOP + 1.05); cv.style.cssText = `width:${h * (1 + SIDE * 2)}px;height:${h * (TOP + 1.05)}px;left:${-h * SIDE}px;top:${-h * TOP}px;transform-origin:50% ${(TOP + FOOT) / (TOP + 1.05) * 100}%`;
  sp.width = R * 2.2; sp.height = R * 1.7; sp.style.cssText = `width:${h * 2.2}px;height:${h * 1.7}px;left:${-h * .6}px;top:${h * FOOT - h * 1.7 * .82}px`;
  const id = el.dataset.id, m = el._m = { el, id, cv, sp, h, R, life: LIFE[id] || { breath: [.03, 2.4], x: [[.02, 1.6, 1, 'top']], tic: 'hop' }, seed: [...id].reduce((s, c) => (s * 31 + c.charCodeAt()) % 997, 7) / 997, rage: !!el.dataset.rage, room: el.closest('.lane') ? .05 : .13, crit: !!el.closest('.arena') && !!el.closest('.arena').querySelector('.crit'), bits: [], rings: [], cues: [], due: 0 };
  ['hit', 'attack', 'defeat'].forEach(p => has(`${key(id)}-${p}`) && load(`${key(id)}-${p}`)); if (el.dataset.state !== 'idle') start(m, el.dataset.state);
  m.drawn = paint(m, clock, 0); if (still) { const again = n => { if (!m.drawn && n) setTimeout(() => { m.drawn = paint(m, 0, 0); again(n - 1); }, 120); }; again(80); return; } live.add(m); if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); }
};
const mount = root => root.querySelectorAll('.pup').forEach(mountOne);
const play = (el, what) => { mountOne(el); if (el._m) { start(el._m, what); if (still) paint(el._m, 0, 0); } };
window.ANIM = { html, mount, play, key };
}
