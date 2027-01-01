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
   tic: what it does by itself every few seconds */
const LIFE = {
  sau: { breath: [.035, 2.6], y: [[.02, 3.4, 6, 'all']], x: [[.03, 1.7, 2, 'top']], tic: 'snap' },
  nhen: { breath: [.02, 3.4], y: [[.03, 7, 9, 'edge']], x: [[.012, 2.2, 1, 'top']], float: [.015, 2.2], tic: 'shiver' },
  cu: { breath: [.03, 2], y: [[-.06, 2.6, 0, 'edge']], x: [[.022, 1.3, 1, 'top']], tic: 'flap' },
  qua: { breath: [.03, 2.4], x: [[.03, 1.8, 1.5, 'top']], y: [[.02, 4, 5, 'edge']], tic: 'hop' },
  coc: { breath: [.03, 3], x: [[.02, 1.8, 1, 'top']], tic: 'hop' },
  cao: { breath: [.028, 2.6], x: [[.035, 1.9, 1.5, 'top']], y: [[.018, 3.2, 3, 'edge']], tic: 'hop' },
  ran: { breath: [.02, 2.2], x: [[.032, 2.4, 6, 'top'], [.02, 2.4, 9, 'mid']], y: [[.012, 2.4, 6, 'edge']], tic: 'snap' },
  kynhong: { breath: [.035, 2.8], x: [[.024, 7.5, 9, 'top'], [.02, 1.7, 1, 'top']], y: [[.018, 2.6, 5, 'edge']], tic: 'snap' },
  muc: { breath: [.03, 2], x: [[.032, 2.6, 8, 'low'], [.025, 1.3, 1, 'top']], y: [[.02, 2.2, 6, 'edge']], float: [.03, 1.5], tic: 'squirt' },
  bachtuoc: { breath: [.035, 2], x: [[.03, 2.4, 9, 'low'], [.018, 1.4, 2, 'top']], y: [[.035, 2.4, 7, 'edge']], float: [.025, 1.5], tic: 'squirt' },
  rung: { breath: [.014, 1.3], x: [[.022, 1.1, 2, 'top'], [.006, 3.1, 8, 'top']], tic: 'shiver' },
  dao: { breath: [.03, 1.2], x: [[.03, 1, 5, 'all']], y: [[.022, .9, 4, 'all']], float: [.025, 1], tic: 'swell' },
  hang: { breath: [.022, 1.2], x: [[.008, 1.2, 1, 'top']], tic: 'shiver' },
  vuc: { breath: [.03, 1.7], x: [[.02, 2, 7, 'low']], y: [[.04, 2.1, 6, 'edge']], float: [.02, 1.3], tic: 'swell' },
  final: { breath: [.022, 1.6], x: [[.03, 2.4, 7, 'low'], [.018, 5, 9, 'top']], y: [[.02, 2, 5, 'edge']], float: [.035, 1.3], tic: 'swell' },
  /* the small monsters of the road: each moves the way its animal does; often: seconds between two moves of its own */
  'monster/m01': { breath: [.045, 3], x: [[.03, 2.2, 1.5, 'top']], tic: 'snap', often: 2.4 }, 'monster/m02': { breath: [.04, 2.8], x: [[.035, 2.2, 1.5, 'top']], y: [[.02, 3, 3, 'edge']], tic: 'hop', often: 2.6 },
  'monster/m03': { breath: [.02, 2.4], x: [[.05, 3, 7, 'mid']], y: [[.012, 3, 6, 'edge']], tic: 'snap', often: 2.4 }, 'monster/m04': { breath: [.03, 3], y: [[-.07, 5, 0, 'edge']], float: [.06, 2.6], tic: 'flap', often: 2.6 },
  'monster/m05': { breath: [.05, 2.8], x: [[.035, 3.4, 3, 'top']], tic: 'shout', often: 2.2 }, 'monster/m06': { breath: [.045, 2.2], y: [[-.03, 2.6, 0, 'edge']], x: [[.02, 1.6, 1, 'top']], tic: 'flap', often: 3 },
  'monster/m07': { breath: [.03, 1.4], x: [[.025, 1.2, 1, 'top']], tic: 'nod', often: 3.2 }, 'monster/m08': { breath: [.045, 2.2], x: [[.03, 1.9, 1.5, 'top']], tic: 'snap', often: 2.2 },
  'monster/m09': { breath: [.02, 3], y: [[.03, 9, 9, 'edge']], x: [[.04, 2, 2, 'top']], float: [.05, 2.4], tic: 'shiver', often: 2.2 }, 'monster/m10': { breath: [.045, 3.2], y: [[.035, 6, 5, 'edge']], tic: 'prowl', often: 2 },
  'monster/m11': { breath: [.055, 2.2], x: [[.012, 1.2, 1, 'top']], tic: 'hop', often: 2.6 }, 'monster/m12': { breath: [.045, 2.8], x: [[.025, 2.2, 1, 'top']], tic: 'twitch', often: 2.4 },
  'monster/m13': { breath: [.04, 2.2], x: [[.035, 2.8, 8, 'low'], [.02, 1.6, 2, 'top']], y: [[.04, 2.6, 6, 'edge']], float: [.05, 1.8], tic: 'squirt', often: 2.8 }, 'monster/m14': { breath: [.02, 3], y: [[-.12, 7, 0, 'edge']], float: [.09, 2.4], tic: 'hop', often: 3 },
  'monster/m15': { breath: [.05, 1.6], x: [[.03, 1.8, 4, 'low']], y: [[.025, 2, 4, 'edge']], float: [.05, 1.5], tic: 'swell', often: 3 }, 'monster/m16': { breath: [.03, 4], x: [[.045, 3.4, 2, 'top']], y: [[.02, 9, 8, 'edge']], tic: 'twitch', often: 2 },
  'monster/m17': { breath: [.06, 2.6], y: [[.02, 8, 9, 'edge']], tic: 'puffs', often: 2.6 }, 'monster/m18': { breath: [.04, 3], y: [[-.035, 3.4, 0, 'edge']], x: [[.03, 2, 1, 'top']], tic: 'flap', often: 2.4 },
  'monster/m19': { breath: [.02, 4], y: [[-.06, 16, 0, 'edge']], float: [.08, 3], tic: 'prowl', often: 2.2 }, 'monster/m20': { breath: [.04, 2.6], x: [[.05, 2.4, 2, 'top']], y: [[.02, 5, 6, 'edge']], tic: 'snap', often: 2.2 },
  'monster/m21': { breath: [.045, 4], x: [[.025, 3, 2, 'top']], y: [[.02, 3.4, 4, 'edge']], tic: 'hops', often: 2 }, 'monster/m22': { breath: [.075, 2.4], tic: 'puffs', often: 2.2 },
  'monster/m23': { breath: [.035, 1.6], x: [[.04, 1.5, 2, 'top']], tic: 'swell', often: 3.4 }, 'monster/m24': { breath: [.03, 3.6], x: [[.03, 2.6, 1, 'top']], tic: 'hops', often: 1.6 },
  'guard/rung': { breath: [.03, 1.5], x: [[.02, 1.3, 2, 'top']], tic: 'stomp', often: 3 }, 'guard/dao': { breath: [.03, 1.7], x: [[.025, 1.5, 2, 'top']], y: [[.015, 2.4, 5, 'edge']], tic: 'stomp', often: 3 },
  'guard/hang': { breath: [.04, 1.4], x: [[.015, 1.2, 1, 'top']], tic: 'stomp', often: 2.8 }, 'guard/vuc': { breath: [.03, 1.8], x: [[.03, 2, 6, 'low'], [.02, 1.4, 1, 'top']], tic: 'swell', often: 3 },
  'enemy/1': { breath: [.02, 3], y: [[-.13, 9, 0, 'edge']], float: [.06, 3.2], tic: 'hop' },
  'enemy/2': { breath: [.085, 3], x: [[.03, 3, 3, 'top']], tic: 'hop' },
  'enemy/3': { breath: [.03, 3.4], y: [[.045, 9, 9, 'edge']], float: [.02, 3], tic: 'shiver' },
  'enemy/4': { breath: [.05, 2.6], x: [[.04, 2.6, 1, 'top']], tic: 'hop' }
};
/* heroes: each animal stands in its own way */
const HERO = {
  meo: { breath: [.022, 2.2], x: [[.02, 1.5, 1.5, 'top']], tic: 'prowl' }, tho: { breath: [.035, 3.6], x: [[.012, 2.4, 1, 'top']], tic: 'hops' },
  gau: { breath: [.045, 1.5], x: [[.014, .9, 1, 'top']], tic: 'stomp' }, huou: { breath: [.022, 2], x: [[.022, 1.2, 1, 'top']], tic: 'nod' },
  cu: { breath: [.03, 2.2], y: [[-.03, 2.2, 0, 'edge']], float: [.018, 2.2], tic: 'flap' }, cho: { breath: [.04, 4.2], x: [[.02, 4.2, 1, 'low']], tic: 'prowl' },
  ech: { breath: [.06, 2.6], tic: 'puffs' }, chuot: { breath: [.03, 5.5], x: [[.012, 6, 2, 'top']], tic: 'twitch' }
};
const heroOf = id => (/^hero\/([a-z]+)-/.exec(id) || [])[1], lifeOf = id => LIFE[id] || HERO[heroOf(id)] || { breath: [.03, 2.4], x: [[.02, 1.6, 1, 'top']], tic: 'hop' };
const key = id => id.includes('/') ? id : 'boss/' + id, has = id => window.ART.has(id);
const html = (id, h, state = 'idle', o = {}) => has(key(id))
  ? `<div class="pup live ${o.cls || ''}" data-id="${id}" data-state="${state}" ${o.rage ? 'data-rage="1"' : ''} ${o.k ? `data-k="${o.k}"` : ''} style="width:${h}px;height:${h}px"><canvas class="body"></canvas><canvas class="sparks"></canvas></div>`
  : `<div class="pup ${o.cls || ''}" data-id="${id}" data-state="${state}" style="width:${h}px;height:${h}px"><div class="body">${ART.pic(key(id), 'pose')}</div></div>`;

/* pictures, shrunk once to the size they are shown at */
const imgs = {}, cut = {};
const load = id => imgs[id] || (imgs[id] = Object.assign(new Image(), { src: ART.url(id) }));
/* px: canvas pixels per picture pixel, for pictures that keep a common scale; without it the picture fills the square */
const sized = (id, R, px) => {
  const k = id + R + (px || ''), im = load(id); if (cut[k] || !im.complete || !im.naturalWidth) return cut[k];
  const c = document.createElement('canvas'); c.width = c.height = R; const g = c.getContext('2d'), s = px || R / max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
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
    const q = -(this.dir || -1); return { x: .09 * q * exp(-5 * v), r: q * spring(v, 9, 4.5, 13), bend: q * spring(v, .2, 3.6, 15), sx: 1 + spring(v, .16), sy: 1 - spring(v, .2), white: .7 * exp(-9 * v), buzz: .012 * exp(-4 * v), pic: v < .55 ? 'hit' : '' };
  } },
  /* dir: the side the target stands on (-1 left, 1 right): it leans away first, then into the blow */
  attack: { len: 1.7, f(t) { const dir = this.dir || -1;
    const wind = ease(t, 0, .3) - ease(t, .36, .46), fly = ease(t, .36, .5), back = ease(t, .72, 1.15), v = t - .54;
    return { sx: 1 + .13 * wind + spring(v, .16, 4.5), sy: 1 - .2 * wind + .16 * bump(t, .36, .54) - spring(v, .18, 4.5), x: dir * (-.04 * wind + .16 * fly * (1 - back)), r: dir * (-7 * wind + 6 * fly * (1 - back)), y: -.2 * bump(t, .36, .56) + .07 * fly * (1 - back), z: 1 + (/^guard/.test(this.id) ? .16 : .38) * fly * (1 - back), bend: dir * (-.09 * wind + spring(v, .13, 4)), buzz: .008 * wind, pic: t > .3 && t < 1 ? 'attack' : '' };
  } },
  /* a small monster leaps at the hero (this.to: where, in squares of its own canvas), strikes and leaps back */
  pounce: { len: 1.6, f(t) { const D = this.to || { x: -.8, y: 0 }, u = ease(t, .34, .54) - ease(t, .86, 1.25), w = ease(t, 0, .3) * (1 - ease(t, .34, .42)), v = t - .54; return { x: D.x * u + .05 * w, y: D.y * u - .3 * bump(t, .34, .56) - .16 * bump(t, .86, 1.28), r: 7 * w - 8 * bump(t, .36, .86), sx: 1 + .16 * w + spring(v, .18) + spring(t - 1.27, .1), sy: 1 - .24 * w - spring(v, .2) - spring(t - 1.27, .12) }; } },
  /* gone before the blow lands, then back */
  dodge: { len: 1.35, f(t) { const u = ease(t, .26, .46) - ease(t, .82, 1.2), far = (this.room < .1 ? .17 : .42) * (this.dir || -1); return { x: -far * u, y: -.13 * bump(t, .24, .62) - .06 * bump(t, .8, 1.15), r: -9 * (this.dir || -1) * u, sx: 1 - .1 * bump(t, .24, .5) + spring(t - 1.2, .06), sy: 1 - .1 * ease(t, 0, .22) * (1 - ease(t, .24, .3)) + .08 * bump(t, .26, .55) }; } },
  defeat: { len: 3, f(t) {
    if (t < HIT + .3) return ACT.hit.f(t); const v = t - HIT - .3, sway = ease(v, 0, .3) * (1 - ease(v, .95, 1.3)), fall = ease(v, .85, 1.3), pose = this.jointed || has(this.pose);
    return { buzz: .022 * sway, white: .55 * max(0, sin(v * 12)) * sway, sy: (1 + .1 * sway) * (1 - (pose ? .1 : .6) * fall) + spring(v - 1.3, .05, 5, 20), sx: (1 - .05 * sway) * (1 + .2 * fall), r: 5 * sin(v * 9) * sway, bend: .05 * sin(v * 6) * sway, dark: .72 * fall, a: 1 - .15 * fall, pic: v > .85 ? 'defeat' : 'hit' };
  } },
  dead: { len: 0, f() { return { ...ACT.defeat.f.call(this, 9) }; } },
  /* its entrance: a dark shape drops into the light, lands and shows itself */
  arrive: { len: 1.9, f(t) { const v = t - .42; return { y: -1.15 * (1 - min(1, t / .42) ** 2), dark: 1 - ease(t, .48, .66), white: .5 * bump(t, .5, .75), sx: 1 + spring(v, .2), sy: 1 - spring(v, .24) + .08 * bump(t, 0, .42), z: 1 + .07 * bump(t, .7, 1.7), buzz: .006 * bump(t, .75, 1.5) }; } },
  /* a small monster: struck, knocked up, gone in a puff */
  die: { len: 1.9, f(t) { if (t < HIT + .32) return ACT.hit.f(t); const v = t - HIT - .32, u = ease(v, .3, .75); return { y: -.3 * bump(v, 0, .6), r: -40 * (this.dir || -1) * ease(v, 0, .7), sx: 1 - .55 * u, sy: 1 - .55 * u, white: .6 * u, dark: .3 * ease(v, 0, .3), a: 1 - u }; } }
};
/* Heroes. x and y are shares of the canvas square; D is the way to the target. Every cast lands at CAST seconds. */
const CAST = .95, trip = (t, a, b, c, d) => ease(t, a, b) - ease(t, c, d), spin = (deg, c = .26) => { const q = deg * PI / 180; return { r: deg, x: -c * sin(q), y: -c + c * cos(q) }; };
const MOVE = {
  meo(t, D) { const gone = bump(t, .44, .74), u = trip(t, .42, .6, 1.25, 1.65), claw = bump(t, .78, 1.12); return { x: D.x * 1.06 * u, y: D.y * u - .16 * bump(t, .74, 1.1) - .1 * bump(t, 1.25, 1.65), a: 1 - .95 * gone, sy: 1 - .24 * bump(t, .05, .48) + .1 * claw, sx: 1 + .14 * bump(t, .05, .48) + .22 * bump(t, .4, .52), r: -10 * bump(t, .1, .46) + 34 * claw * (t < .95 ? -1 : 1) }; },
  tho(t, D) { const u = trip(t, .32, .92, 1.15, 1.7), down = ease(t, .7, .93) * (1 - ease(t, 1.1, 1.2)); return { x: D.x * u, y: D.y * u - .95 * bump(t, .32, .98) - .35 * bump(t, 1.1, 1.7), sy: 1 - .34 * bump(t, .05, .36) + .22 * bump(t, .34, .7) - .3 * bump(t, .92, 1.12), sx: 1 + .22 * bump(t, .05, .36) + .22 * bump(t, .92, 1.12), r: 12 * bump(t, .35, .7) - 14 * down }; },
  gau(t, D) { const u = trip(t, .55, .93, 1.25, 1.85), v = t - CAST; return { x: D.x * .86 * u, y: D.y * u - .38 * bump(t, .55, .95), z: 1 + .22 * trip(t, .1, .6, 1.1, 1.6), sy: 1 + .16 * trip(t, .05, .5, .82, .95) - (v > 0 ? .34 * exp(-6 * v) : 0), sx: 1 - .06 * trip(t, .05, .5, .82, .95) + (v > 0 ? .3 * exp(-6 * v) : 0), r: -16 * trip(t, .1, .5, .8, .95) + 10 * trip(t, .85, .95, 1.2, 1.5), buzz: v > 0 && v < .25 ? .012 : .004 * bump(t, .2, .6) }; },
  huou(t, D) { const u = trip(t, .6, .94, 1.15, 1.7), paw = t < .58 ? sin(t * 26) * .022 : 0; return { x: D.x * 1.02 * u - .07 * bump(t, .3, .64) + paw, y: D.y * u - .05 * abs(sin(t * 18)) * bump(t, .6, .95), r: 20 * trip(t, .1, .4, 1, 1.25) - 16 * bump(t, .96, 1.3), sx: 1 + .18 * bump(t, .62, .96), sy: 1 - .08 * bump(t, .62, .96) }; },
  cu(t, D) { const up = trip(t, .08, .5, 1.25, 1.75), beat = sin(t * 24) * bump(t, .05, 1.7), push = bump(t, .6, .95); return { x: D.x * .28 * up - .06 * bump(t, .5, .72) + .1 * push, y: D.y * .5 * up - .62 * up, sx: 1 + .12 * beat + .2 * push, sy: 1 - .07 * beat, wing: -.1 * beat, r: -14 * bump(t, .45, .72) + 18 * push }; },
  cho(t, D) { const u = trip(t, .38, .9, 1.2, 1.7), w = t > .36 && t < 1.12 ? spin(360 * 3 * ease(t, .36, 1.12)) : { r: 0, x: 0, y: 0 }; return { x: D.x * u + w.x, y: D.y * u - .22 * bump(t, .38, .92) + w.y - .12 * bump(t, 1.2, 1.7), r: w.r - 12 * bump(t, .05, .36), sy: 1 - .16 * bump(t, .05, .36), sx: 1 + .08 * bump(t, .05, .36) }; },
  ech(t, D) { const u = trip(t, .06, .5, 1.25, 1.75), puffed = trip(t, .42, .68, .7, .8), blow = bump(t, .7, 1.05); return { x: D.x * .36 * u - .05 * puffed + .07 * blow, y: D.y * .3 * u - .24 * abs(sin(PI * 2 * min(1, max(0, (t - .06) / .44)))) - .3 * bump(t, 1.25, 1.75), sx: 1 + .34 * puffed - .08 * blow, sy: 1 + .1 * puffed - .16 * blow, r: -10 * puffed + 16 * blow }; },
  chuot(t, D) { const p = min(1, max(0, (t - .28) / .67)), seg = p * 4, zig = t < 1.02 ? (abs((seg % 2) - 1) - .5) * bump(p, -.05, 1.05) : 0, b = 1 - ease(t, 1.2, 1.6); return { x: D.x * 1.02 * p * b, y: D.y * p * b + .5 * zig * (seg > 0 ? 1 : 0), r: 14 * bump(t, .28, 1), sx: 1 + .26 * bump(t, .28, 1) - .1 * bump(t, .02, .28), sy: 1 - .14 * bump(t, .28, 1), buzz: .006 * bump(t, 0, .28) }; }
};
/* when the drawn poses change over: from gathering strength to the strike, and back to standing */
const SWAP = { meo: [.6, 1.3], tho: [.36, 1.12], gau: [.84, 1.4], huou: [.6, 1.2], cu: [.62, 1.3], cho: [.38, 1.2], ech: [.7, 1.25], chuot: [.28, 1.15] };
/* a drawn pose already crouches, stretches and leans, so the picture itself is bent less */
const calm = (a, k, turn = k) => { ['sx', 'sy', 'z'].forEach(q => { if (a[q]) a[q] = 1 + (a[q] - 1) * k; }); a.r = (a.r || 0) * turn; return a; };
Object.assign(ACT, {
  cast: { len: 1.9, f(t) { const a = (MOVE[heroOf(this.id)] || MOVE.meo)(t, this.to || { x: 1.2, y: -.15 }); const k = heroOf(this.id), [go, end] = SWAP[k] || SWAP.meo; if (!this.jointed && has(`${key(this.id)}-attack`)) calm(a, .45, k === 'cho' ? 1 : .4); a.pic = t < .06 ? '' : t < go ? 'wind' : t < end ? 'attack' : ''; a.white = .25 * bump(t, .3, .7); return a; } },
  hurt: { len: 1.1, f(t) { return { x: -.12 * bump(t, 0, .9), r: spring(t, -16, 4, 11), sx: 1 + spring(t, .16), sy: 1 - spring(t, .2), white: .9 * exp(-10 * t), buzz: .012 * exp(-5 * t), pic: t < .7 ? 'hit' : '' }; } },
  /* thrown up, falls on its back and stays down */
  /* held by the tentacles: struggling, with the hurt pose */
  bound: { len: .74, f(t) { return { x: .035 * sin(t * 34), r: 7 * sin(t * 17), sx: 1 - .05 * bump(t, 0, .7), sy: 1 + .05 * bump(t, 0, .7), buzz: .008, pic: 'hit' }; } },
  ko: { len: 1.7, f(t) { const lie = !this.jointed && has(`${key(this.id)}-ko`), u = ease(t, .1, .62), v = t - .62; return { x: lie ? 0 : .2 * u, y: -.4 * bump(t, 0, .62) - (v > 0 ? .07 * bump(v, 0, .28) : 0) - (lie ? 0 : (this.jointed ? .2 : .09) * u), r: lie ? -20 * bump(t, 0, .62) : -88 * u, white: .9 * exp(-9 * t), dark: (lie ? .1 : .34) * ease(t, .7, 1.3), sy: 1 - .07 * bump(v, 0, .2), pic: t < .55 ? 'hit' : 'ko' }; } },
  down: { len: 0, f() { return ACT.ko.f.call(this, 9); } },
  out: { len: 0, f() { return { ...ACT.ko.f.call(this, 9), dark: .5, a: .9 }; } },
  rise: { len: 1.9, f(t) { const k = ACT.ko.f.call(this, 9), u = 1 - ease(t, .35, .8); return { x: k.x * u, y: k.y * u - .34 * bump(t, .8, 1.3) - .06 * bump(t, 1.35, 1.6), r: k.r * u, dark: k.dark * u, white: .75 * bump(t, .15, 1), sy: 1 + .1 * bump(t, .8, 1.1) - .14 * bump(t, 1.26, 1.45), pic: t < .5 ? 'ko' : t > .8 && t < 1.3 ? 'win' : '' }; } },
  cheer: { len: 2, f(t) { return { y: -.26 * abs(sin(t * PI)), sy: 1 + .06 * sin(t * PI * 2), r: 5 * sin(t * PI * 2), pic: 'win' }; } }
});
const TIC = {
  prowl: p => ({ sy: 1 - .09 * bump(p, 0, .5), sx: 1 + .05 * bump(p, 0, .5), x: .03 * sin(p * PI * 2) }), hops: p => ({ y: -.09 * abs(sin(p * PI * 2)), sy: 1 + .05 * sin(p * PI * 4) }),
  stomp: p => ({ r: 4 * sin(p * PI * 4) * bump(p, 0, 1), y: -.015 * abs(sin(p * PI * 4)) }), shout: p => ({ buzz: .009 * bump(p, .3, 1), sx: 1 - .08 * bump(p, 0, .3) + .1 * bump(p, .3, 1), sy: 1 + .05 * bump(p, 0, .3), r: -6 * bump(p, .3, 1) }), nod: p => ({ r: 9 * bump(p, .1, .5) + 6 * bump(p, .55, .9) }),
  puffs: p => ({ sx: 1 + .16 * bump(p, 0, .7), sy: 1 + .07 * bump(p, 0, .7), y: -.06 * bump(p, .7, 1) }), twitch: p => ({ buzz: .007 * bump(p, 0, 1), x: .05 * sin(p * PI * 4) * bump(p, 0, 1) }),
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
  const g = m.sp.getContext('2d'), W = m.sp.width, H = m.sp.height, R = m.R; const none = !m.bits.length && !m.rings.length; if (none && m.clean) return; m.sp.style.display = none ? 'none' : ''; g.clearRect(0, 0, W, H); m.clean = !m.bits.length && !m.rings.length;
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
/* moves that are aimed: a character that stands with its face to one side turns to the target for as long as they last */
const AIMS = { attack: 1, pounce: 1, hit: 1, dodge: 1, defeat: 1, die: 1 };
const STEP = 2, mid = document.createElement('canvas');
const paint = (m, t, dt) => {
  const L = m.life, R = m.R, rig = window.RIG && RIG.get(m.id), act = m.act && ACT[m.act.k], doing = m.act && m.act.k, since = m.act ? t - m.act.t : 0; let a = {}, live = 1;
  if (act) { const u = t - m.act.t; m.pose = `${key(m.id)}-defeat`; m.jointed = !!rig; a = act.f.call(m, u); if (!act.len || m.act.k === 'defeat' && u > 1.7 || m.act.k === 'ko' && u > .6) live = 0; if (m.act.k === 'cheer' && u > act.len) m.act.t = t; m.cues = m.cues.filter(([at, f]) => u < at || (f(), 0)); if (act.len && u > act.len && !['defeat', 'die', 'ko'].includes(m.act.k)) { m.act = null; m.freed = t; } }
  else if (L.tic && !rig) { const every = L.often ? L.often + m.seed : 4.6 + (m.seed % 1) * 2, p = ((t + m.seed * 9) % every) / .95; if (p < 1) a = TIC[L.tic](p); }
  const src = rig || a.pic && has(`${key(m.id)}-${a.pic}`) && sized(`${key(m.id)}-${a.pic}`, R, m.px) || sized(key(m.id), R, m.px); if (!src) return false;
  const fast = m.rage ? 1.7 : 1, amp = (m.rage ? 1.25 : 1) * live, T = t * fast, W = m.cv.width, H = m.cv.height, x0 = R * SIDE, y0 = R * TOP, foot = y0 + R * FOOT, b = sin(T * L.breath[1]) * L.breath[0] * amp;
  const sx = (a.sx || 1) * (1 - b * .6), sy = (a.sy || 1) * (1 + b), g = m.cv.getContext('2d');
  if (rig) {
    /* the joints do the moving; of the whole-body moves only the leap, the turn and a little squash are kept */
    const free = still ? 0 : doing ? 1 - ease(since, 0, .25) : m.freed === undefined ? 1 : ease(t - m.freed, 0, .9), c = speakUp(m, rig.channels(rig, t * (m.rage ? 1.35 : 1), doing, since, m.seed, free), doing, since), kx = 1 + ((a.sx || 1) - 1) * .4, ky = 1 + ((a.sy || 1) - 1) * .4, u = rig.size ? m.px ? m.px * rig.size : R * .8 / 1004 : R / 1024;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const want = m.act && AIMS[doing] && (m.dir || rig.F) !== rig.F ? -1 : 1; m.look = m.look === undefined || !dt ? want : m.look + max(-10 * dt, min(10 * dt, want - m.look)); const face = c.face * m.look, turn = (face < 0 ? -1 : 1) * max(.62, abs(face)); /* never edge-on: a turning body gets narrower, not flat like a card */
    if (!RIG.draw(g, m.id, R, [u * kx * turn, 0, 0, u * ky, W / 2 - 512 * u * kx * turn + c.at * m.room * R, foot - FOOT * 1024 * u * ky], c)) return false;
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
  paintBits(m, dt); return true;
};

/* A whole class on a slow computer: what is hidden behind the reading sheet or the take-down is not painted, heroes that only stand in a crowd are painted in turns,
   and the slower the screen runs, the more turns there are (`share`). Whoever acts, and the boss, is painted in every frame unless it runs very slowly. */
/* a boss that says a line moves its mouth, head and arm with the words (mouthOf in screens/speak.js); a fresh blow shows on its face first */
const speakUp = (m, c, doing, since) => { const v = window.mouthOf ? mouthOf(m.id) : -1; if (v < 0 || doing === 'hit' && since < .7 || doing === 'defeat' || doing === 'dodge') return c; c.head = v > .3 ? 'shout' : 'calm'; c.walk *= .2; if (doing !== 'attack') { c.strike += .3 * v; c.show = max(c.show, .45 * v); } return c; };
const live = new Set(), CROWD = 9; let clock = 0, last = 0, on = false, frame0 = 0, share = 2, lag = 17, calmFor = 0;
const pace = ms => { lag += (min(ms, 200) - lag) * .08; calmFor = lag < 18.5 ? calmFor + 1 : 0; const was = share; if (lag > 27 && share < 6) { share++; lag = 22; } else if (calmFor > 240 && share > 2) { share--; calmFor = 0; } if (was !== share) document.documentElement.classList.toggle('slow', share > 3); };
const tick = now => {
  const ms = now - last, dt = min(.05, ms / 1000); last = now; frame0++; if (ms < 1000) pace(ms); const paused = document.querySelector('.paused'), top = document.querySelector('.take') || document.querySelector('.duel.up'), inside = top && top.matches('.take'), many = live.size > CROWD; if (!paused) clock += dt; let i = 0;
  for (const m of live) {
    if (!m.el.isConnected) { live.delete(m); continue; } i++; m.owed = (m.owed || 0) + (paused ? 0 : dt); if (m.drawn) {
      if (paused || top && top.contains(m.el) !== inside) continue;
      if (many && m.h < 260) { const n = !m.act ? share : share > 2 ? 2 : 1; if ((frame0 + i) % n) continue; } }
    m.drawn = paint(m, clock, m.owed) || m.drawn; m.owed = 0;
  }
  if (live.size) requestAnimationFrame(tick); else on = false;
};
const jolt = (m, px) => { const a = m.el.closest('.arena,.ped,.hunter,.arrive'); if (a && !still) a.animate([0, 1, -.8, .55, -.35, .15, 0].map((k, i) => ({ transform: `translate(${k * px}px,${(i % 2 ? .6 : -.4) * k * px}px)` })), { duration: 380 }); };
const start = (m, what) => {
  m.act = { k: what, t: clock }; m.cues = [];
  if (still) { m.act = { defeat: 'dead', dead: 'dead', ko: 'down', down: 'down', out: 'out' }[what] ? { k: { defeat: 'dead', ko: 'down' }[what] || what, t: clock } : null; return; }
  if (what === 'hit') m.cues = [[HIT, () => { if (m.crit) burst(m, 1); jolt(m, m.crit ? 13 : 7); }]];
  if (what === 'attack') m.cues = [[.52, () => { dust(m, 1.3); jolt(m, 12); }]];
  if (what === 'pounce') m.cues = [[.54, () => jolt(m, 9)], [1.25, () => dust(m, .5)]];
  if (what === 'dodge') m.cues = [[.26, () => dust(m, .9)], [1.15, () => dust(m, .6)]];
  if (what === 'defeat') m.cues = [[HIT, () => { burst(m, 1); jolt(m, 10); }], [2.0, () => { dust(m, 1.5); jolt(m, 14); }]];
  if (what === 'ko') m.cues = [[.62, () => dust(m, .7)]];
  if (what === 'rise') m.cues = [[.1, () => souls(m, '#b8ff8f')], [1.3, () => dust(m, .5)]];
  if (what === 'die') m.cues = [[HIT, () => { burst(m, 1); jolt(m, 7); }]];
  if (what === 'arrive') m.cues = [[.42, () => { dust(m, 1.3); jolt(m, 12); }]];
};
const mountOne = el => {
  if (el._m || !el.classList.contains('live')) return; const h = el.offsetWidth, scale = min(2, (share > 3 && h < 260 ? .7 : 1) * (el.getBoundingClientRect().width / h || 1) * (devicePixelRatio || 1)), R = min(640, max(80, Math.round(h * scale / 4) * 4)), [cv, sp] = el.children;
  cv.width = R * (1 + SIDE * 2); cv.height = R * (TOP + 1.05); cv.style.cssText = `width:${h * (1 + SIDE * 2)}px;height:${h * (TOP + 1.05)}px;left:${-h * SIDE}px;top:${-h * TOP}px;transform-origin:50% ${(TOP + FOOT) / (TOP + 1.05) * 100}%`;
  sp.width = R * 2.2; sp.height = R * 1.7; sp.style.cssText = `width:${h * 2.2}px;height:${h * 1.7}px;left:${-h * .6}px;top:${h * FOOT - h * 1.7 * .82}px;display:none`;
  const id = el.dataset.id, m = el._m = { el, id, cv, sp, h, R, life: lifeOf(id), px: +el.dataset.k * R / h || 0, seed: [...(id + (el.dataset.k ? [...document.querySelectorAll('.pup')].indexOf(el) : ''))].reduce((s, c) => (s * 31 + c.charCodeAt()) % 997, 7) / 997, dir: heroOf(id) ? 1 : -1, rage: !!el.dataset.rage, room: el.closest('.lane') ? .05 : .13, crit: !!el.closest('.arena') && !!el.closest('.arena').querySelector('.crit'), bits: [], rings: [], cues: [], due: 0 };
  (heroOf(id) ? ['wind', 'attack', 'hit', 'ko', 'win'] : ['hit', 'attack', 'defeat']).forEach(p => has(`${key(id)}-${p}`) && load(`${key(id)}-${p}`)); if (el.dataset.state !== 'idle') start(m, el.dataset.state);
  m.drawn = paint(m, clock, 0); if (still) { const again = n => { if (!m.drawn && n) setTimeout(() => { m.drawn = paint(m, 0, 0); again(n - 1); }, 120); }; again(80); return; } live.add(m); if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); }
};
const mount = root => root.querySelectorAll('.pup').forEach(mountOne);
/* to: where a hero's attack goes, in squares of its own canvas; to.dir: which side the other one stands on, -1 left, 1 right */
const aim = (el, dir) => { mountOne(el); if (el._m) el._m.dir = dir; };
const play = (el, what, to) => { mountOne(el); if (el._m) { el._m.to = to; if (to && to.dir) el._m.dir = to.dir; start(el._m, what); if (still) paint(el._m, 0, 0); } };
/* one still frame of a move, for checking poses (tools and tests) */
const frame = (m, act, t, to) => { m.to = to; m.dir = to && to.dir || m.dir; m.act = act === 'idle' ? null : { k: act, t: 100 }; m.cues = []; m.freed = undefined; return paint(m, act === 'idle' ? t : 100 + t, 0); };
window.ANIM = { CAST, html, mount, play, aim, key, frame };
}
