/* Bosses made of separate painted parts, jointed like a paper puppet, so jaws, legs, tails and eyelids move on their own.
   Places are in a 1024 x 1024 picture of the whole boss. A part is [name, x, y, size, pivot x, pivot y, the part it hangs on];
   the order is the drawing order, back to front. fit: [size, x, y] sets the whole puppet on the same ground line as a single picture.
   pose(c) turns the channels below into joint changes { r degrees, x, y, sx, sy, a }.
   The rigs are added by puppet.js. A character without one, or with a part missing, keeps moving as one picture (anim.js). */
{
const { sin, cos, exp, PI, min, max, abs } = Math;
const bump = (t, a, b) => t <= a || t >= b ? 0 : sin(PI * (t - a) / (b - a)), ease = (t, a, b) => { const p = min(1, max(0, (t - a) / (b - a))); return p * p * (3 - 2 * p); };
const whip = (t, d, f) => t < 0 ? 0 : exp(-d * t) * cos(f * t);

const RIGS = {};

/* the slow round a boss walks while nothing happens: stand, walk one way, stand, turn, walk back. -1 to 1, and which way it faces */
const LAP = 17;
const roam = t => {
  const p = ((t % LAP) + LAP) % LAP, a = ease(p, 3.5, 7.5), b = ease(p, 11.5, 15.5), pace = max(bump(p, 3.3, 7.7), bump(p, 11.3, 15.7));
  return { at: 1 - 2 * a + 2 * b, walk: min(1, pace * 1.9), face: 1 - 2 * ease(p, 10.7, 11.2) + 2 * ease(p, 16.3, 16.8) };
};

/* 2 x 3 matrices as [a, b, c, d, e, f] */
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const joint = (o, px, py) => { const r = (o.r || 0) * PI / 180, sx = o.sx === undefined ? 1 : o.sx, sy = o.sy === undefined ? 1 : o.sy, a = cos(r) * sx, b = sin(r) * sx, c = -sin(r) * sy, d = cos(r) * sy; return [a, b, c, d, px + (o.x || 0) - a * px - c * py, py + (o.y || 0) - b * px - d * py]; };

/* all parts of a character come from one sheet (tools/art.py). They are shrunk once to the size they are shown at, which keeps the ink lines clean. k: canvas pixels per picture pixel */
const imgs = {}, cut = {}, idOf = (k, n) => `part/${k}-${n}`;
const part = (id, k) => {
  k = min(1, Math.ceil(k * 10) / 10); const [, w, h, , x = 0, y = 0] = ART_FILES[id], url = ART.url(id), im = imgs[url] || (imgs[url] = Object.assign(new Image(), { src: url })), key = id + k; if (cut[key] || !im.complete || !im.naturalWidth) return cut[key];
  const c = document.createElement('canvas'); c.width = max(1, Math.round(w * k)); c.height = max(1, Math.round(h * k)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, x, y, w, h, 0, 0, c.width, c.height); return cut[key] = Object.assign(c, { w0: w, h0: h });
};
const ready = {}, get = k => { const rig = RIGS[k]; if (!rig) return null; if (ready[k] === undefined) ready[k] = rig.parts.every(p => ART.has(p[7] || idOf(k, p[0]))) && (rig.more || []).every(ART.has); return ready[k] ? rig : null; };
/* a soft part (tail, cape) is drawn in slices from its joint outwards, each turned a little more than the one before.
   o.curl: degrees over the whole length; o.wave: [degrees, phase, waves along the length]; up: the free end is above the joint.
   With o.end, the parts that hang on it follow its free end (the head on a snake's neck); without a picture only that end is worked out. */
const SLICES = 14;
const soft = (g, m, pic, x, y, s, px, py, o) => {
  const W = pic.w0 * s, H = pic.h0 * s, up = py > y + H / 2, len = up ? py - y : y + H - py, step = len / SLICES, sign = up ? -1 : 1, back = H - len, [w, ph, n] = o.wave || [0, 0, 1], turn = q => (o.curl || 0) * q ** 1.3 + w * q * sin(ph - n * PI * 2 * q); let last = 0, at = m;
  for (let i = 0; i < SLICES; i++) {
    const q = (i + 1) / SLICES, r = turn(q) - last, y0 = py + sign * step * i; last = turn(q); at = mul(at, joint({ r }, px, y0)); if (!g) continue;
    const lap = W / 2 * abs(sin(r * PI / 180)) + step * .25, a = i ? lap : back + 1, b = step + 1, top = up ? y0 - b : y0 - a, h = a + b, t = max(y, top), e = min(y + H, top + h); if (e <= t) continue;
    g.setTransform(...at); g.drawImage(pic, 0, (t - y) / H * pic.height, pic.width, (e - t) / H * pic.height, x, t, W, e - t);
  }
  return at;
};
/* draws the puppet; base maps the 1024 picture onto the canvas. Returns false until every part has loaded. */
const draw = (g, k, R, base, c) => {
  const rig = RIGS[k], [fs, fx, fy] = rig.fit, dot = Math.hypot(base[2], base[3]) * fs * 1.3, art = p => p[7] || idOf(k, p[0]), pics = rig.parts.map(p => part(art(p), dot * p[3])), more = (rig.more || []).map(id => part(id, dot * rig.moreSize)); if (!pics.every(Boolean) || !more.every(Boolean)) return false;
  const pose = rig.pose(c), root = mul(base, [fs, 0, 0, fs, 512 - 512 * fs + fx, 993 - 993 * fs + fy]), by = {}; rig.parts.forEach(p => by[p[0]] = p); const done = {};
  const mat = n => done[n] || (done[n] = mul(by[n][6] ? hold(by[n][6]) : root, joint(pose[n] || {}, by[n][4], by[n][5]))), hold = n => { const o = pose[n] || {}, [, x, y, s, px, py] = by[n]; return o.end ? soft(null, mat(n), pics[rig.parts.indexOf(by[n])], x, y, s, px, py, o) : mat(n); };
  g.imageSmoothingQuality = 'high';
  rig.parts.forEach(([n, x, y, s, px, py], i) => {
    const o = pose[n] || {}, pic = o.art ? part(o.art, dot * s) : pics[i]; if (o.a === 0) return; if (o.curl || o.wave) return soft(g, mat(n), pic, x, y, s, px, py, o);
    g.setTransform(...mat(n)); g.drawImage(pic, x, y, pic.w0 * s, pic.h0 * s);
  }); g.setTransform(1, 0, 0, 1, 0, 0); return true;
};
window.RIG = { get, draw, roam, add: (k, rig) => { RIGS[k] = rig; }, tools: { bump, ease, whip }, mul };
}
