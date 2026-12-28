/* Drawing kit for the baked sprites. Runs in a browser page (see bake.js).
   Every shape gets an uneven ink line, a hatched shadow side, a rim light and paper grain. */
const INK = '#160b14', BONE = '#ecdcc0', CREAM = '#f3dcb2', BLOOD = '#b3202f', DARKRED = '#5f1220', GOLD = '#e8b04a', NIGHT = '#2a1a2b';
let uid = 0;
const DEFS = `<defs>
<filter id="vol" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
 <feOffset in="SourceAlpha" dx="-15" dy="-20" result="a"/><feGaussianBlur in="a" stdDeviation="5" result="a1"/><feComposite in="SourceAlpha" in2="a1" operator="out" result="sh"/>
 <feOffset in="SourceAlpha" dx="8" dy="10" result="b"/><feGaussianBlur in="b" stdDeviation="2.4" result="b1"/><feComposite in="SourceAlpha" in2="b1" operator="out" result="li"/>
 <feFlood flood-color="#12061a" flood-opacity=".62"/><feComposite in2="sh" operator="in" result="S"/><feFlood flood-color="#ffe6c0" flood-opacity=".36"/><feComposite in2="li" operator="in" result="L"/>
 <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="S"/><feMergeNode in="L"/></feMerge></filter>
<filter id="volS" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
 <feOffset in="SourceAlpha" dx="-5" dy="-7" result="a"/><feGaussianBlur in="a" stdDeviation="2" result="a1"/><feComposite in="SourceAlpha" in2="a1" operator="out" result="sh"/>
 <feOffset in="SourceAlpha" dx="3" dy="4" result="b"/><feGaussianBlur in="b" stdDeviation="1" result="b1"/><feComposite in="SourceAlpha" in2="b1" operator="out" result="li"/>
 <feFlood flood-color="#12061a" flood-opacity=".62"/><feComposite in2="sh" operator="in" result="S"/><feFlood flood-color="#ffe6c0" flood-opacity=".36"/><feComposite in2="li" operator="in" result="L"/>
 <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="S"/><feMergeNode in="L"/></feMerge></filter>
<filter id="ink" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="4" seed="9" result="m"/><feColorMatrix in="m" values="0 0 0 0 .06  0 0 0 0 .02  0 0 0 0 .08  1.1 0 0 0 -.5" result="m1"/><feComposite in="m1" in2="d" operator="in" result="m2"/>
 <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="2" result="g"/><feColorMatrix in="g" values="0 0 0 0 .08  0 0 0 0 .03  0 0 0 0 .08  0 1 0 0 -.5" result="g1"/><feComposite in="g1" in2="d" operator="in" result="g2"/>
 <feMerge><feMergeNode in="d"/><feMergeNode in="m2"/><feMergeNode in="g2"/></feMerge></filter>
<filter id="inkL" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
 <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
 <feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="4" seed="9" result="m"/><feColorMatrix in="m" values="0 0 0 0 .06  0 0 0 0 .02  0 0 0 0 .08  .55 0 0 0 -.25" result="m1"/><feComposite in="m1" in2="d" operator="in" result="m2"/>
 <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="2" result="g"/><feColorMatrix in="g" values="0 0 0 0 .08  0 0 0 0 .03  0 0 0 0 .08  0 1 0 0 -.5" result="g1"/><feComposite in="g1" in2="d" operator="in" result="g2"/>
 <feMerge><feMergeNode in="d"/><feMergeNode in="m2"/><feMergeNode in="g2"/></feMerge></filter>
<filter id="rim" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="4" result="w"/><feDisplacementMap in="SourceAlpha" in2="w" scale="9" xChannelSelector="R" yChannelSelector="G"/><feMorphology operator="dilate" radius="5"/><feGaussianBlur stdDeviation="1"/><feComponentTransfer result="o"><feFuncA type="linear" slope="3" intercept="-.8"/></feComponentTransfer><feFlood flood-color="${CREAM}"/><feComposite in2="o" operator="in"/></filter>
<filter id="glow" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="9"/></filter><filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter>
<pattern id="ht" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 2H9" stroke="${INK}" stroke-width="2.6"/></pattern></defs>`;
/* a solid, shaded, inked shape */
function sh(d, c, o = {}) {
  const id = 'm' + (uid++), k = o.k || 22, w = o.w ?? 7;
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="2400" height="2000"><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${-k} ${-k * 1.2})"/></mask><path d="${d}" fill="${c}" ${o.flat ? '' : `filter="url(#vol${k <= 12 ? 'S' : ''})"`}/>${o.in || ''}${o.flat || o.nohatch ? '' : `<path d="${d}" fill="url(#ht)" mask="url(#${id})" opacity=".55"/>`}<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="${w * .7}" transform="translate(2 3)" stroke-linejoin="round"/>`;
}
const ell = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${rx * 2} 0a${rx} ${ry} 0 1 0 ${-rx * 2} 0z`;
const ln = (d, w = 5, c = INK, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const fl = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const mir = s => `<g transform="translate(600 0) scale(-1 1)">${s}</g>`;
const at = (x, y, s, r, b) => `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${s})">${b}</g>`;
const glow = (x, y, r, c, o = .8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}" filter="url(#glow)"/>`;
/* sample a path, then build a tapered limb around it */
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
function pts(d, n = 40) { probe.setAttribute('d', d); const L = probe.getTotalLength(); return Array.from({ length: n + 1 }, (_, i) => { const t = L * i / n, p = probe.getPointAtLength(t), q = probe.getPointAtLength(Math.min(L, t + 1)), r = probe.getPointAtLength(Math.max(0, t - 1)), a = Math.atan2(q.y - r.y, q.x - r.x); return { x: p.x, y: p.y, nx: -Math.sin(a), ny: Math.cos(a), t: i / n }; }); }
const wid = (w0, w1, t, e) => w1 + (w0 - w1) * Math.pow(1 - t, e || .8);
function limb(d, w0, w1, c, o = {}) {
  const P = pts(d, 60), A = P.map(p => { const w = wid(w0, w1, p.t, o.e) / 2; return [p.x + p.nx * w, p.y + p.ny * w]; }), B = P.map(p => { const w = wid(w0, w1, p.t, o.e) / 2; return [p.x - p.nx * w, p.y - p.ny * w]; }).reverse();
  const f = a => a.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L'), out = 'M' + f(A) + 'L' + f(B) + 'z'; let extra = '';
  if (o.rings) for (let i = 3; i < 58; i += o.rings) { const p = P[i], w = wid(w0, w1, p.t, o.e) / 2, b = w * .35; extra += ln(`M${p.x + p.nx * w} ${p.y + p.ny * w}q${-p.ny * b - p.nx * w} ${p.nx * b - p.ny * w} ${-2 * p.nx * w} ${-2 * p.ny * w}`, 4, INK, 'opacity=".6"'); }
  if (o.dots) for (let i = 6; i < 58; i += 5) { const p = P[i], w = wid(w0, w1, p.t, o.e) / 2, s = o.side || 1; if (w > 5) extra += `<circle cx="${p.x + s * p.nx * w * .5}" cy="${p.y + s * p.ny * w * .5}" r="${w * .3}" fill="${o.dots}" stroke="${INK}" stroke-width="2.5"/>`; }
  if (o.belly) { const M = P.map(p => { const w = wid(w0, w1, p.t, o.e) / 2; return [p.x + p.nx * w * .15, p.y + p.ny * w * .15]; }).reverse(); extra = fl('M' + f(A) + 'L' + f(M) + 'z', o.belly) + extra; }
  return sh(out, c, { in: extra, k: Math.max(6, w0 * .28), w: o.w || 6 });
}
const eyeG = (x, y, r, c = '#ff3b45', o = {}) => `${glow(x, y, r * 1.5, c, .7)}<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * (o.ry || 1)}" fill="${INK}"/><ellipse cx="${x}" cy="${y}" rx="${r * .78}" ry="${r * .78 * (o.ry || 1)}" fill="${c}"/><ellipse cx="${x - r * .1}" cy="${y - r * .12}" rx="${r * .5}" ry="${r * .5 * (o.ry || 1)}" fill="#fff" opacity=".28"/>${o.slit ? `<ellipse cx="${x}" cy="${y}" rx="${r * .16}" ry="${r * .66 * (o.ry || 1)}" fill="${INK}"/>` : o.dot ? `<circle cx="${x}" cy="${y}" r="${r * (o.dot === true ? .36 : o.dot)}" fill="${INK}"/>` : ''}<circle cx="${x - r * .32}" cy="${y - r * .36}" r="${r * .16}" fill="#fff"/>`;
const fangs = (x1, x2, y, n, h, c = BONE, arc = 0) => { let d = '', s = (x2 - x1) / n; for (let i = 0; i < n; i++) { const a = t => y + arc * Math.sin(Math.PI * t), t0 = i / n, t1 = (i + 1) / n, big = i === 0 || i === n - 1 ? 1.35 : 1; d += `M${x1 + s * i} ${a(t0)}L${x1 + s * (i + .5)} ${a((t0 + t1) / 2) + h * big}L${x1 + s * (i + 1)} ${a(t1)}z`; } return `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`; };
const crown = (x, y, s = 1, r = 0) => at(x, y, s, r, sh('M-52 24L-62 -30L-32 -8L-22 -44L0 -14L22 -44L32 -8L62 -30L52 24Q0 38 -52 24z', GOLD, { k: 10, w: 6 }) + `<circle cx="0" cy="8" r="8" fill="${BLOOD}" stroke="${INK}" stroke-width="4"/>` + ln('M-44 14Q0 26 44 14', 3));
/* ragged cloak hem between two points */
const rag = (x1, x2, y, n, h) => { let d = '', s = (x2 - x1) / n; for (let i = 0; i < n; i++) d += `L${x1 + s * (i + .5)} ${y + (i % 2 ? h : h * .45)}L${x1 + s * (i + 1)} ${y - (i % 3) * 5}`; return d; };
const flame = (x, y, s, r = 0) => at(x, y, s, r, glow(0, -40, 34, '#ff5a1f', .55) + sh('M0 0C-34 -8 -38 -46 -14 -72C-12 -56 -4 -52 0 -58C2 -78 -4 -96 8 -116C16 -88 44 -66 36 -30C32 -8 18 2 0 0z', '#e2461f', { nohatch: 1, w: 5 }) + fl('M2 -8C-14 -12 -16 -34 -2 -52C2 -40 10 -44 12 -56C22 -40 22 -12 2 -8z', '#ffc04d'));
const feather = (x, y, s, r, c) => at(x, y, s, r, sh('M0 0C-24 -30 -20 -90 4 -124C28 -90 24 -30 0 0z', c, { k: 10, w: 5 }) + ln('M0 0L4 -104', 3));
const jewel = (x, y, r, c = '#ff3b45') => glow(x, y, r * 1.6, c, .6) + sh(`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r * 1.25}L${x - r} ${y}z`, c, { nohatch: 1, w: 4 }) + fl(`M${x} ${y - r * .7}L${x - r * .6} ${y}L${x} ${y}z`, '#fff', 'opacity=".4"');
