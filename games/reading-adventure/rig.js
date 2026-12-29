/* Bosses made of separate painted parts, jointed like a paper puppet, so jaws, legs, tails and eyelids move on their own.
   Places are in a 1024 x 1024 picture of the whole boss. A part is [name, x, y, size, pivot x, pivot y, the part it hangs on];
   the order is the drawing order, back to front. fit: [size, x, y] sets the whole puppet on the same ground line as a single picture.
   pose(c) turns the channels below into joint changes { r degrees, x, y, sx, sy, a }.
   A boss without an entry here, or with a part missing, keeps moving as one picture (anim.js). */
{
const { sin, cos, exp, PI, min, max, abs } = Math;
const bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)), ease = (t, a, b) => { const p = min(1, max(0, (t - a) / (b - a))); return p * p * (3 - 2 * p); };
const whip = (t, d, f) => t < 0 ? 0 : exp(-d * t) * cos(f * t);

const RIGS = {
  sau: {
    fit: [.93, -80, -27], stride: 7,
    parts: [
      ['body-front', 300, 640, 1.15, 500, 1010], ['body-middle', 560, 652, 1.12, 600, 1000], ['body-rear', 745, 668, 1.08, 790, 970, 'body-middle'], ['tail', 955, 752, 1.15, 985, 850, 'body-rear'],
      ['antenna-left', 94, 99, 1.05, 226, 258, 'head'], ['antenna-right', 302, 5, 1.1, 343, 218, 'head'], ['head', 84, 194, 1.36, 400, 720, 'body-front'], ['jaw', 118, 480, 1.36, 470, 560, 'head'],
      ['scarf', 205, 655, 1.2, 420, 700, 'body-front'], ['eyelids', 100, 326, 1.15, 290, 335, 'head']],
    pose: c => {
      /* an inchworm: a hump travels from the tail to the head */
      const hump = k => c.walk * max(0, sin(c.step - k * 1.15)), h0 = hump(2.2), h1 = hump(1.1), h2 = hump(0);
      return {
        'body-front': { y: -46 * h0, x: -26 * c.walk * sin(c.step - 2.6) - 40 * c.strike + 34 * c.wind, sy: 1 + .03 * c.breath - .09 * c.wind + .06 * h0, sx: 1 - .02 * c.breath + .05 * c.wind, r: 5 * c.wind - 6 * c.strike + 5 * c.shock },
        'body-middle': { y: -78 * h1 - 10 * c.breath - 34 * c.wind, r: 7 * (h1 - h2) + 3 * c.sway, sy: 1 + .1 * h1 + .025 * c.breath, x: 22 * c.strike - 16 * c.shock },
        'body-rear': { y: -34 * h2 + 26 * h1 + 5 * c.breath, r: -9 * h1 + 7 * h2 + 3 * c.sway2 + 10 * c.shock - 5 * c.wind },
        tail: { r: 16 * c.sway2 + 20 * c.walk * sin(c.step * 2) - 26 * c.wind + 34 * c.shock + 30 * c.fall },
        head: { r: 3.5 * c.sway + 4 * c.look + 13 * c.wind - 15 * c.strike + 17 * c.shock - 15 * c.fall, x: -14 * c.look + 40 * c.wind - 74 * c.strike + 30 * c.shock - 26 * c.fall, y: -9 * c.breath - 40 * c.wind + 46 * c.strike - 16 * c.shock + 205 * c.fall + 14 * h0 },
        jaw: { y: -92 * (1 - c.open), r: 5 * (1 - c.open) + 5 * c.shock },
        'antenna-left': { r: 9 * c.sway2 - 7 * c.look - 26 * c.wind + 34 * c.strike - 42 * c.shock - 58 * c.fall + 12 * c.walk * sin(c.step * 2) },
        'antenna-right': { r: 9 * c.sway3 - 9 * c.look - 30 * c.wind + 38 * c.strike - 50 * c.shock + 62 * c.fall + 12 * c.walk * sin(c.step * 2 - .8) },
        scarf: { r: 3 * c.sway2 + 8 * c.shock - 5 * c.strike, y: -5 * c.breath - 10 * c.wind + 40 * c.fall, sy: 1 + .05 * c.sway3 },
        eyelids: { a: c.blink > .05 ? 1 : 0, sy: max(.15, c.blink) }
      };
    }
  },
  kynhong: {
    fit: [1.02, 15, 38], stride: 9,
    parts: [
      ['rear-far', 590, 690, .85, 650, 755], ['front-far', 62, 690, 1, 179, 742], ['tail', 614, 290, 1.15, 690, 640, 'body'], ['tail-flame', 590, 98, 1.03, 808, 308, 'tail'], ['body', 190, 453, 1.28, 510, 840],
      ['rear-near', 655, 555, 1.3, 778, 664], ['front-near', 402, 676, 1.06, 570, 744], ['scarf', 150, 605, 1.15, 330, 650, 'body'],
      ['jaw', 75, 505, 1.26, 400, 600, 'head'], ['head', 40, 332, 1.28, 430, 620, 'body'], ['fire-crown', 92, 84, 1.14, 300, 405, 'head'], ['eyelids', 92, 384, 1.07, 255, 395, 'head']],
    pose: c => {
      /* legs swing in diagonal pairs; the foot lifts while it moves forward */
      const leg = (k, up = 0) => ({ r: 17 * c.walk * sin(c.step + k), y: -30 * c.walk * max(0, cos(c.step + k)) + up, sy: 1 - .06 * c.wind }), low = 70 * c.fall, f = c.flick, splay = (o, r, x) => ({ ...o, r: o.r + r * c.fall, x: x * c.fall, y: o.y + 24 * c.fall });
      const near = leg(0, -92 * c.wind + 14 * c.strike - 40 * c.shock), rn = leg(PI), ff = leg(PI, -30 * c.shock), rf = leg(0);
      near.r += 30 * c.wind - 16 * c.strike + 24 * c.shock; ff.r += 14 * c.shock;
      return {
        body: { y: -6 * c.breath - 9 * c.walk * abs(sin(c.step)) + 24 * c.wind - 14 * c.strike + low, r: 1.6 * c.walk * sin(c.step * 2) + 5 * c.wind - 6 * c.strike + 7 * c.shock, x: 26 * c.wind - 40 * c.strike + 14 * c.shock, sy: 1 + .025 * c.breath },
        head: { r: 3 * c.sway + 5 * c.look + 12 * c.wind - 13 * c.strike + 18 * c.shock - 9 * c.fall, x: -14 * c.look + 36 * c.wind - 66 * c.strike + 26 * c.shock, y: -7 * c.breath - 46 * c.wind + 36 * c.strike - 18 * c.shock + 150 * c.fall + 7 * c.walk * sin(c.step * 2) },
        jaw: { y: -84 * (1 - c.open), r: 4 * (1 - c.open) + 5 * c.shock },
        'fire-crown': { sy: 1 + .07 * f + .16 * c.wind + .1 * c.strike - .52 * c.fall, sx: 1 - .03 * f, r: 2.5 * c.flick2 + 8 * c.shock },
        tail: { r: 7 * c.sway2 + 6 * c.walk * sin(c.step) + 15 * c.wind - 24 * c.strike + 20 * c.shock + 40 * c.fall, sy: 1 + .02 * c.sway3 },
        'tail-flame': { sy: 1 + .08 * c.flick2, sx: 1 + .05 * f, r: 7 * c.sway3 + 4 * c.flick2 - 12 * c.strike },
        scarf: { r: 2.5 * c.sway2 + 7 * c.shock, y: 4 * c.sway3 + 20 * c.fall, sy: 1 + .04 * c.sway3 },
        'front-near': splay(near, 58, 10), 'front-far': splay(ff, 50, -20), 'rear-near': splay(rn, -46, 0), 'rear-far': splay(rf, -40, 10),
        eyelids: { a: c.blink > .05 ? 1 : 0, sy: max(.2, c.blink) }
      };
    }
  }
};

/* the slow round a boss walks while nothing happens: stand, walk one way, stand, turn, walk back. -1 to 1, and which way it faces */
const LAP = 17;
const roam = t => {
  const p = ((t % LAP) + LAP) % LAP, a = ease(p, 3.5, 7.5), b = ease(p, 11.5, 15.5), pace = max(bump(p, 3.3, 7.7), bump(p, 11.3, 15.7));
  return { at: 1 - 2 * a + 2 * b, walk: min(1, pace * 1.9), face: 1 - 2 * ease(p, 10.7, 11.2) + 2 * ease(p, 16.3, 16.8) };
};

/* channels: t seconds on the clock, act: what is being played and u: how long since it began */
const channels = (rig, t, act, u, seed, free) => {
  const s = t + seed * 40, c = { breath: sin(s * 2.4), sway: sin(s * 1.1), sway2: sin(s * 1.9 + 1), sway3: sin(s * 2.7 + 2), look: sin(s * .53) * sin(s * .31 + 1), flick: sin(s * 11) * .6 + sin(s * 17.3) * .4, flick2: sin(s * 9.1 + 1) * .6 + sin(s * 14.7) * .4, wind: 0, strike: 0, shock: 0, fall: 0 };
  const r = roam(s), chomp = (s % 6.1) / 1.1, blink = s % 3.7;
  c.at = r.at * free; c.face = 1 + (r.face - 1) * free; c.walk = r.walk * free; c.step = s * rig.stride;
  c.open = .5 + .16 * sin(s * 2.4 - .6); if (chomp < 1) c.open = chomp < .3 ? .5 + .5 * ease(chomp, 0, .3) : chomp < .45 ? 1 - ease(chomp, .36, .45) : chomp < .7 ? .75 * bump(chomp, .45, .72) : .5 * ease(chomp, .7, 1);
  c.blink = blink < .2 ? sin(PI * blink / .2) : 0;
  if (act === 'attack') { c.wind = ease(u, 0, .3) - ease(u, .34, .46); c.strike = ease(u, .36, .5) * (1 - ease(u, .72, 1.2)); if (u < 1.3) c.open = u < .5 ? max(c.open, ease(u, .02, .3)) : u < .8 ? .9 * (1 - ease(u, .5, .56)) : .5 * ease(u, .85, 1.3); c.blink = 0; }
  if (act === 'dodge') { c.wind = .9 * (ease(u, .1, .4) - ease(u, .8, 1.15)); c.look = 1; c.blink = 0; c.open = .35; }
  if (act === 'hit' || act === 'defeat') { const v = u - .48; c.shock = whip(v, act === 'hit' ? 3.4 : 2.2, 11); if (v > 0 && v < .9) { c.blink = v < .55 ? 1 : 1 - ease(v, .55, .7); c.open = max(c.open, 1 - ease(v, .5, .9)); } }
  if (act === 'defeat' || act === 'dead') { const v = act === 'dead' ? 9 : u - .78; c.fall = ease(v, .85, 1.25) + .07 * whip(v - 1.25, 6, 18) * (v > 1.25); const live = 1 - ease(v, .6, 1.2); for (const k of ['breath', 'sway', 'sway2', 'sway3', 'look']) c[k] *= live; if (v > .5) { c.blink = max(c.blink, ease(v, .5, .8)); c.open = max(.3, live); } }
  return c;
};

/* 2 x 3 matrices as [a, b, c, d, e, f] */
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const joint = (o, px, py) => { const r = (o.r || 0) * PI / 180, sx = o.sx === undefined ? 1 : o.sx, sy = o.sy === undefined ? 1 : o.sy, a = cos(r) * sx, b = sin(r) * sx, c = -sin(r) * sy, d = cos(r) * sy; return [a, b, c, d, px + (o.x || 0) - a * px - c * py, py + (o.y || 0) - b * px - d * py]; };

/* parts are shrunk once to the size they are shown at, which keeps the ink lines clean. k: canvas pixels per picture pixel */
const imgs = {}, cut = {}, idOf = (k, n) => `part/${k}-${n}`;
const part = (id, k) => {
  k = min(1, Math.ceil(k * 10) / 10); const im = imgs[id] || (imgs[id] = Object.assign(new Image(), { src: ART.url(id) })), key = id + k; if (cut[key] || !im.complete || !im.naturalWidth) return cut[key];
  const c = document.createElement('canvas'); c.width = max(1, Math.round(im.naturalWidth * k)); c.height = max(1, Math.round(im.naturalHeight * k)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); return cut[key] = Object.assign(c, { w0: im.naturalWidth, h0: im.naturalHeight });
};
const ready = {}, get = k => { const rig = RIGS[k]; if (!rig) return null; if (ready[k] === undefined) ready[k] = rig.parts.every(p => ART.has(p[7] || idOf(k, p[0]))) && (rig.more || []).every(ART.has); return ready[k] ? rig : null; };
/* a soft part (tail, cape) is drawn in slices from its joint outwards, each turned a little more than the one before.
   o.curl: degrees over the whole length; o.wave: [degrees, phase, waves along the length]; up: the free end is above the joint */
const SLICES = 14;
const soft = (g, m, pic, x, y, s, px, py, o) => {
  const W = pic.w0 * s, H = pic.h0 * s, up = py > y + H / 2, len = up ? py - y : y + H - py, step = len / SLICES, sign = up ? -1 : 1, back = H - len, [w, ph, n] = o.wave || [0, 0, 1], turn = q => (o.curl || 0) * q ** 1.3 + w * q * sin(ph - n * PI * 2 * q); let last = 0, at = m;
  for (let i = 0; i < SLICES; i++) {
    const q = (i + 1) / SLICES, r = turn(q) - last, y0 = py + sign * step * i; last = turn(q); at = mul(at, joint({ r }, px, y0));
    const lap = W / 2 * abs(sin(r * PI / 180)) + step * .25, a = i ? lap : back + 1, b = step + 1, top = up ? y0 - b : y0 - a, h = a + b, t = max(y, top), e = min(y + H, top + h); if (e <= t) continue;
    g.setTransform(...at); g.drawImage(pic, 0, (t - y) / H * pic.height, pic.width, (e - t) / H * pic.height, x, t, W, e - t);
  }
};
/* draws the puppet; base maps the 1024 picture onto the canvas. Returns false until every part has loaded. */
const draw = (g, k, R, base, c) => {
  const rig = RIGS[k], [fs, fx, fy] = rig.fit, dot = Math.hypot(base[2], base[3]) * fs * 1.3, art = p => p[7] || idOf(k, p[0]), pics = rig.parts.map(p => part(art(p), dot * p[3])), more = (rig.more || []).map(id => part(id, dot * rig.moreSize)); if (!pics.every(Boolean) || !more.every(Boolean)) return false;
  const pose = rig.pose(c), root = mul(base, [fs, 0, 0, fs, 512 - 512 * fs + fx, 993 - 993 * fs + fy]), by = {}; rig.parts.forEach(p => by[p[0]] = p); const done = {};
  const mat = n => done[n] || (done[n] = mul(by[n][6] ? mat(by[n][6]) : root, joint(pose[n] || {}, by[n][4], by[n][5])));
  g.imageSmoothingQuality = 'high';
  rig.parts.forEach(([n, x, y, s, px, py], i) => {
    const o = pose[n] || {}, pic = o.art ? part(o.art, dot * s) : pics[i]; if (o.a === 0) return; if (o.curl || o.wave) return soft(g, mat(n), pic, x, y, s, px, py, o);
    g.setTransform(...mat(n)); g.drawImage(pic, x, y, pic.w0 * s, pic.h0 * s);
  }); g.setTransform(1, 0, 0, 1, 0, 0); return true;
};
window.RIG = { get, draw, add: (k, rig) => { RIGS[k] = rig; }, tools: { bump, ease, whip }, channels, mul, parts: Object.fromEntries(Object.entries(RIGS).map(([k, r]) => [k, r.parts.map(p => p[0])])) };
}
