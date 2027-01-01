/* Where the parts of each two-legged character sit; see puppet.js for the columns. Drawing order is the order of the lines, back to front. */
{
const { sin, cos, abs, max, min, PI } = Math;
/* Heroes. A hero is an animal (four heads and a tail) in the clothes of a rank; all share one skeleton: neck at (600, 505), shoulders at y 560, hips at y 745.
   ANIMAL: [size of the head, joint in its picture x, y, forehead x, y (where hats sit), width of the forehead against the cat's, tail: [size, x, y, turn]] */
const ANIMAL = {
  meo: [1.16, .55, .97, .56, .37, 1, [.95, 455, 872, -48]], tho: [1.02, .45, .97, .54, .52, .74, [.6, 440, 850, -62]], gau: [1.12, .52, .96, .55, .31, 1.06, [.5, 440, 845, -62]], huou: [1.14, .42, .97, .545, .46, .68, [.62, 445, 850, -52]],
  cuh: [1.1, .52, .96, .54, .29, 1.05, [.66, 445, 845, -112]], ech: [1.2, .5, .96, .57, .24, .72], chuot: [1.16, .52, .96, .6, .4, .66, [.95, 450, 862, -58]], cho: [1.04, .48, .95, .57, .335, .9, [.74, 450, 858, -46]]
};
/* how a weapon is held. arm and tilt: degrees at rest, added when it is drawn back, added at the blow; the arm counts forward from hanging down, the weapon clockwise from upright */
const grip = (arm, tilt, off) => (c, F) => {
  const swing = 14 * c.walk * sin(c.step), lie = c.lie || 0, a = arm[0] + 4 * c.breath + 16 * c.show + arm[1] * c.wind + arm[2] * c.strike - swing + 26 * c.shock + (56 + 9 * sin((c.beat || 0) * PI * 4)) * c.joy - 30 * lie, t = tilt[0] + 3 * c.sway + tilt[1] * c.wind + tilt[2] * c.strike + 24 * c.shock + 10 * c.walk - 14 * c.joy - (tilt[0] + 4) * lie;
  return { 'arm-near': { r: -F * a }, weapon: { r: F * (t + a) }, ...(off ? off(c, F) : {}) };
};
/* RANK: size: picture pixels of the still per unit of the skeleton, so higher ranks stand taller; hat: [picture, size, joint x, y, moved x, y, turn] */
const RANK = {
  c: { size: .338, torso: ['c-torso', 590, 772, .88, .52, .7], cape: ['c-cape', 540, 505, .86, .5, .06], arm: [.7, .5, .1], leg: [.72, .42, .1], weapon: ['c-book', .78, .5, .7], move: grip([64, 66, 16], [10, -26, 44]) },
  c1: { size: .36, torso: ['c1-torso', 594, 772, .93, .5, .7], cape: ['c1-cape', 560, 515, .95, .5, .06], arm: [.7, .47, .12], leg: [.71, .42, .12], hat: ['c1-band', 1.3, .665, .29, 0, 0, 0], weapon: ['c1-sword', .98, .5, .81], move: grip([62, 80, -10], [26, -60, 74]) },
  b: { size: .385, torso: ['b-torso', 592, 772, 1.14, .5, .7], cape: ['b-cape', 560, 515, 1.16, .5, .06], arm: [.92, .5, .1], leg: [.845, .42, .1], hat: ['b-hat', 1.62, .52, .74, -10, 6, 0], weapon: ['b-bow', 1.26, .7, .5], back: ['b-quiver', 440, 640, .98, .5, .5, -24], move: grip([66, 26, 22], [4, -4, -2], (c, F) => ({ 'arm-far': { r: -F * (8 - 4 * c.breath + 13 * c.walk * sin(c.step) + 84 * c.wind + 20 * c.strike + 40 * c.shock + 120 * c.joy) } })) },
  b1: { size: .41, torso: ['b1-torso', 594, 772, 1.04, .5, .7], cape: ['b1-cape', 555, 512, 1.12, .52, .07], arm: [.84, .47, .1], leg: [.85, .42, .1], hat: ['b1-helm', 1.26, .5, .86, 0, 0, 0], weapon: ['b1-staff', 1.5, .47, .62], move: grip([74, 50, 0], [5, -20, 30]) },
  a: { size: .435, knight: true },
  s: { size: .48, angel: true, hat: ['s-crown', 1.4, .52, .72, 0, 0, 0] },
  a1: { size: .455, torso: ['a1-torso', 592, 772, 1.1, .52, .7], cape: ['a1-cape', 555, 512, 1.16, .5, .06], arm: [.84, .47, .1], leg: [.855, .42, .1], hat: ['a1-crown', 1.36, .52, .82, 0, 0, 0], weapon: ['a1-staff', 1.42, .52, .62], float: ['a1-book', 230, 560, .72, .5, .6], move: grip([72, 54, 0], [5, -20, 32], c => ({ float: { x: 10 * sin(c.t * 1.1) + 60 * c.wind + 150 * (c.lie || 0), y: 16 * sin(c.t * 1.8) - 60 * c.wind, r: -6 + 5 * c.sway2 + 10 * c.wind + 30 * c.shock } })) }
};
const KNIGHT = { cape: ['a-cape', 560, 520, 1.12, .5, .07, 'torso'],
  'leg-far': ['a-leg-far', 668, 800, .68, .42, .14], 'arm-far': ['a-arm-far', 706, 548, .86, .48, .24, 'torso'], 'leg-near': ['a-leg-near', 505, 800, .68, .42, .14], torso: ['a-torso', 596, 762, .96, .5, .75], shield: ['a-shield', 706, 730, .88, .5, .45, 'arm-far'], head: 0, hat: 0,
  weapon: ['a-sword', 452, 738, .92, .5, .86, 'arm-near'], 'arm-near': ['a-arm-near', 462, 548, .9, .55, .24, 'torso'] };
/* rank S: wings and a ring behind the head; the sceptre in the near hand, swung over the head, the open book on the far one. shoulder: the cape's edge once more, over the end of the near arm */
const ANGEL = {
  'wing-far': ['s-wing-far', 690, 590, 1.12, .09, .4, 'torso'], 'wing-near': ['s-wing-near', 505, 590, 1.12, .91, .4, 'torso'],
  'leg-far': ['s-leg-far', 655, 745, .93, .42, .1], 'leg-near': ['s-leg-near', 500, 745, .93, .42, .1], 'arm-far': ['s-arm-far', 706, 560, .84, .47, .1, 'torso'], torso: ['s-torso', 594, 772, 1.04, .5, .7], ring: 0, head: 0, hat: 0,
  book: ['s-book', 706, 790, .8, .5, .8, 'arm-far'], weapon: ['s-staff', 462, 790, 1.12, .5, .6, 'arm-near'], 'arm-near': ['s-arm-near', 462, 566, .84, .53, .1, 'torso'], shoulder: ['s-shoulder', 594, 772, 1.04, .5, .7, 'torso'] };
const angel = (c, F) => {
  const swing = 14 * c.walk * sin(c.step), lie = c.lie || 0, joy = c.joy * (56 + 9 * sin((c.beat || 0) * PI * 4)), a = -20 - 4 * c.breath - 30 * c.show - 105 * c.wind - 258 * c.strike + swing - 40 * c.shock - 2.1 * joy + 12 * lie, t = -8 + 3 * c.sway - 30 * c.wind + 78 * c.strike - 20 * c.shock - 6 * c.joy + 4 * lie, b = 62 + 5 * c.breath - swing + 30 * c.wind - 44 * c.strike + 30 * c.shock + .5 * joy - 40 * lie;
  const flap = 5 * sin(c.t * 1.7) + 13 * c.fly * sin(c.t * 17) + 26 * c.wind - 20 * c.strike + 14 * c.shock + 20 * c.joy - 14 * lie;
  return { 'arm-near': { r: -F * a }, weapon: { r: F * (a + t) }, 'arm-far': { r: -F * b }, book: { r: F * (b + 6 * c.sway2 - 8 + 20 * c.shock) }, 'wing-near': { r: F * flap }, 'wing-far': { r: -F * flap }, ring: { y: -6 * sin(c.t * 1.8) - 26 * max(0, c.shock), r: -F * 12 * c.shock } };
};
/* hats that need their own place on an animal: [size, moved x, y, turn, behind the head] on top of the usual. The frog's eyes stand on top of its head, in front of its hats */
const FITTING = { ech: { c1: [1.3, 0, 16, 0, true], b: [1.3, -10, 22, 0, true], b1: [1.35, 0, 40, 0, true] }, tho: { b1: [1.1, 4, 6, 0] }, chuot: { b1: [1.05, 0, 0, 0] } };
for (const [k, [hs, hx, hy, fx, fy, wide, tail]] of Object.entries(ANIMAL)) for (const [r, R] of Object.entries(RANK)) {
  const id = `hero/${k === 'cuh' ? 'cu' : k}-${r}`, h = ART_FILES[`part/${k}-head`]; if (!h) continue;
  const at = (a, s, i) => { const f = ART_FILES['part/' + a], q = i || [.5, .5]; return f ? [f[1] * s * q[0], f[2] * s * q[1]] : [0, 0]; }, brow = [600 + (fx - hx) * h[1] * hs, 505 + (fy - hy) * h[2] * hs], fix = (FITTING[k] || {})[r] || [1, 0, 0, 0], spec = R.knight ? ['a-crown', .98, .5, .95, 0, 0, 0] : R.hat;
  const head = [k + '-head', 600, 505, hs, hx, hy, 'torso'], hat = spec && [spec[0], brow[0] + spec[4] * wide + fix[1], brow[1] + spec[5] * wide + fix[2], spec[1] * wide * fix[0], spec[2], spec[3], 'head'], T = tail && { tail: [k + '-tail', tail[1], tail[2], tail[0], .5, .95] }; let P;
  if (R.knight) P = { ...T, ...KNIGHT, head, hat };
  else if (R.angel) { const f = at('s-crown', hat[3]), ring = ['s-ring', hat[1], hat[2] + f[1] * .1, 1.4 * Math.sqrt(wide), hat[4], .98, 'head']; P = { 'wing-far': 0, 'wing-near': 0, ...T, ...ANGEL, ring, head, hat }; }
  else {
    const [as, ax, ay] = R.arm, [ls, lx, ly] = R.leg, low = at(r + '-arm-far', as, [0, .88 - ay])[1], hand = [722, 560 + low], w = R.weapon, B = R.back, L = R.float;
    /* the arm with the weapon is the one in front of the hero (its far arm); the caps of the arms hide behind the clothes */
    P = { ...(L ? { float: L } : {}), ...T, ...(B ? { back: [B[0], B[1], B[2], B[3], B[4], B[5], 'torso'] } : {}), cape: [...R.cape, 'torso'], 'leg-far': [r + '-leg-far', 655, 745, ls, lx, ly], 'leg-near': [r + '-leg-near', 480, 745, ls, lx, ly], 'arm-far': [r + '-arm-near', 462, 560, as, 1 - ax, ay, 'torso'],
      weapon: [w[0], ...hand, w[1], w[2], w[3], 'arm-near'], 'arm-near': [r + '-arm-far', 722, 560, as, ax, ay, 'torso'], torso: [...R.torso], ...(hat && fix[4] ? { hat, head } : hat ? { head, hat } : { head }) };
  }
  PUPPET.add(id, 1, P, { heads: PUPPET.heads(k), fit: [1, -72, 0], size: R.size, stride: 10, rest: R.knight ? { weapon: 122, tail: tail && tail[3], 'arm-near': 16, 'arm-far': -22, shield: 0, cape: 16, hat: fix[3] } : { tail: tail && tail[3], cape: 14, hat: fix[3], back: R.back ? R.back[6] : 0 }, showing: .36, ...(R.move ? { extra: R.move } : R.angel ? { extra: angel } : {}) });
}

/* Cáo Đổi Tên hides behind its mask: when it has nothing to do, when it dodges, and it peers over the mask before a blow */
PUPPET.add('cao', -1, {
  tail: ['cao-tail', 610, 856, 1.12, .4, .96], cape: ['cao-cape', 463, 560, .84, .5, .07, 'torso'],
  'leg-far': ['cao-leg-far', 566, 842, .5, .62, .14], 'leg-near': ['cao-leg-near', 384, 842, .5, .62, .14],
  'arm-far': ['cao-arm-far', 566, 640, .68, .45, .12, 'torso'], weapon: ['cao-mask', 345, 855, 1.02, .5, .8, 'arm-near'], 'arm-near': ['cao-arm-near', 352, 640, .68, .55, .12, 'torso'],
  torso: ['cao-torso', 463, 878, .93, .5, .83], claw: ['cao-arm-far', 566, 640, .74, .45, .12, 'torso'], head: ['cao-head', 463, 568, 1.14, .4, .97, 'torso'], cover: ['cao-mask', 345, 855, 1.02, .5, .8, 'arm-near']
}, {
  heads: PUPPET.heads('cao'), fit: [.93, 20, 0], stride: 8, roams: true, rest: { tail: 14 },
  extra(c, F) {
    const hide = Math.max(c.show, c.guard) * (1 - c.fall), arm = 66 + 6 * c.breath + 12 * c.sway + 40 * hide + 30 * c.wind - 40 * c.strike + 46 * c.shock - 58 * c.fall, tilt = 8 * c.sway2 + 44 * hide - 34 * c.wind - 50 * c.strike - 50 * c.shock - 70 * c.fall;
    const claw = -40 - 6 * c.breath + 22 * c.walk * Math.sin(c.step) - 72 * c.wind + 138 * c.strike - 56 * c.shock - 20 * c.fall, near = { r: -F * arm, x: 104 * hide }, far = { r: -F * claw }, slash = c.wind + c.strike > .08;
    return { 'arm-near': near, weapon: { r: F * arm - F * tilt, a: hide > .3 ? 0 : 1 }, cover: { r: F * arm - F * tilt, a: hide > .3 ? 1 : 0 }, 'arm-far': { ...far, a: slash ? 0 : 1 }, claw: { ...far, a: slash ? 1 : 0, x: 76 * F * c.strike } };
  }
});

/* Sâu: an inchworm; a hump travels from the tail to the head, the paws step under it, and it rears up before it bites */
PUPPET.add('sau', -1, {
  p3: ['sau-leg-far', 872, 872, .85, .6, .1], p2: ['sau-leg-near', 655, 872, .85, .6, .1], p1: ['sau-leg-near', 440, 872, .85, .6, .1], p0: ['sau-leg-far', 262, 872, .85, .6, .1],
  rear: ['sau-rear', 868, 912, 1, .45, .94], middle: ['sau-middle', 652, 918, 1.1, .5, .94], book: ['sau-book', 680, 690, .98, .5, .62, 'middle'], front: ['sau-front', 380, 900, 1.12, .53, .93],
  'ant-near': ['sau-ant-near', 262, 262, .74, .72, .9, 'head'], 'ant-far': ['sau-ant-far', 372, 252, .74, .2, .9, 'head'], scarf: ['sau-scarf', 338, 672, 1.04, .37, .3, 'front'], head: ['sau-head', 395, 640, 1, .67, .85, 'front']
}, {
  heads: PUPPET.heads('sau'), fit: [.97, 6, -8], stride: 7, roams: true,
  move(c, F, art) {
    const hump = k => c.walk * max(0, sin(c.step - k * 1.1)), h3 = hump(0), h2 = hump(1), h1 = hump(2), paw = k => ({ r: 22 * c.walk * sin(c.step - k), y: -26 * c.walk * max(0, cos(c.step - k)) + 26 * c.fall, a: 1 }), up = c.wind + .5 * c.show + .6 * c.guard, low = 34 * c.fall;
    return {
      p0: { ...paw(2.2), y: paw(2.2).y - 120 * up + 40 * c.strike, r: paw(2.2).r + 34 * up - 20 * c.strike + 30 * c.shock }, p1: { ...paw(1.6), y: paw(1.6).y - 50 * up }, p2: paw(.8), p3: paw(0),
      rear: { y: -34 * h3 + low + 4 * c.breath, r: 7 * h3 - 5 * h2 + 2 * c.sway2 + 8 * c.shock, sy: 1 + .02 * c.breath - .16 * c.fall },
      middle: { y: -62 * h2 - 6 * c.breath - 26 * up + low, r: 5 * (h2 - h1) + 1.5 * c.sway + 5 * up, sy: 1 + .03 * c.breath + .07 * h2 - .16 * c.fall, x: -20 * c.strike + 14 * c.shock },
      book: { y: -16 * abs(sin(c.step)) * c.walk - 30 * max(0, c.shock), r: 4 * c.sway2 + 10 * c.shock + 8 * c.strike },
      front: { y: -34 * h1 - 112 * up + 12 * c.strike + low, x: 34 * up - 54 * c.strike + 26 * c.shock, r: 13 * up - 8 * c.strike + 9 * c.shock, sy: 1 + .03 * c.breath + .12 * up - .14 * c.fall },
      head: { art, r: 3 * c.sway + 4 * c.look + 7 * up - 15 * c.strike + 15 * c.shock - 13 * c.fall + 3 * sin(c.step) * c.walk, y: -8 * c.breath + 34 * c.strike + 96 * c.fall - 6 * abs(sin(c.step)) * c.walk, x: -10 * c.look - 44 * c.strike + 14 * c.shock - 20 * c.fall },
      'ant-near': { r: 9 * c.sway2 - 24 * up + 30 * c.strike - 40 * c.shock - 70 * c.fall + 12 * c.walk * sin(c.step * 2) }, 'ant-far': { r: 9 * c.sway - 20 * up + 34 * c.strike - 46 * c.shock + 80 * c.fall + 12 * c.walk * sin(c.step * 2 - .8) },
      scarf: { r: 3 * c.sway2 - 5 * c.strike + 8 * c.shock, y: -4 * c.breath }
    };
  }
});

/* Nhện: eight legs in two alternating groups of four; it lifts its front legs and drops on its prey */
PUPPET.add('nhen', -1, {
  body: ['nhen-body', 640, 520, 1.06, .29, .95],
  l0: ['nhen-leg-1', 345, 600, 1.39, 0.72, 0.1],
  l1: ['nhen-leg-2', 385, 610, 1.02, 0.79, 0.1],
  l2: ['nhen-leg-1', 425, 620, 1.23, 0.72, 0.1],
  l3: ['nhen-leg-2', 455, 625, 0.77, 0.79, 0.1],
  l4: ['nhen-leg-4', 492, 625, 0.80, 0.18, 0.1],
  l5: ['nhen-leg-3', 530, 620, 1.05, 0.2, 0.1],
  l6: ['nhen-leg-4', 570, 610, 0.98, 0.18, 0.1],
  l7: ['nhen-leg-3', 610, 600, 1.26, 0.2, 0.1],
  middle: ['nhen-middle', 474, 600, .98, .5, .5], head: ['nhen-head', 470, 490, 1.01, .74, .72]
}, {
  heads: PUPPET.heads('nhen'), fit: [1, -4, 6], stride: 10, roams: true, rest: { l0: 20, l1: 8, l2: 1, l3: -18, l4: 17, l5: 4, l6: -6, l7: -15 },
  move(c, F, art) {
    const up = c.wind + .45 * c.show + .7 * c.guard, dip = 60 * c.wind - 30 * c.strike + 205 * c.fall + 7 * c.breath + 9 * c.walk * sin(c.step * 2), out = { };
    for (let i = 0; i < 8; i++) {
      const k = i % 2 ? PI : 0, side = i < 4 ? 1 : -1, front = i < 2 ? 1 : i === 2 ? .35 : 0;
      out['l' + i] = { y: dip * .8 - 24 * c.walk * max(0, cos(c.step + k)), x: -20 * c.strike + 10 * c.shock, r: 11 * c.walk * sin(c.step + k) + side * (c.wind * 10 + 56 * c.fall) + front * (72 * up - 22 * c.strike) + 9 * c.shock * (i % 2 ? 1 : -1) + 2.5 * sin(c.t * 5 + i * 1.7) * (i % 3 ? .4 : 1), sy: 1 - .1 * c.wind * (1 - front) - .2 * c.fall };
    }
    return { ...out,
      body: { y: dip - 26 * up, r: 2.5 * c.sway + 7 * up - 12 * c.strike + 9 * c.shock + 7 * c.fall, sx: 1 + .02 * c.breath, sy: 1 + .03 * c.breath - .05 * c.fall }, middle: { y: dip, x: -20 * c.strike + 10 * c.shock },
      head: { art, y: dip - 4 * c.breath + 30 * c.strike + 40 * c.fall, x: -12 * c.look + 24 * c.wind - 70 * c.strike + 28 * c.shock, r: 3 * c.sway2 + 5 * c.look + 9 * up - 12 * c.strike + 14 * c.shock - 9 * c.fall } };
  }
});

const hen = (c, F) => ({ y: 40 * c.wind + 60 * c.fall - 10 * c.walk * abs(sin(c.step)) - 4 * c.breath, x: F * (-10 * c.wind + 12 * c.strike - 12 * c.shock), r: F * (-10 * c.wind + 9 * c.strike - 11 * c.shock + 5 * c.fall + 2 * c.sway + 3 * c.walk * sin(c.step)), sy: 1 + .025 * c.breath - .07 * c.wind });
/* birds: the wings hang from the shoulders and bend; both beat when it leaps, dodges or strikes */
const wings = (c, F, a, b) => {
  const beat = (c.wind + c.guard) * 14 * sin(c.t * 26), lift = 74 * c.wind + 62 * c.guard + 40 * c.show - 30 * c.strike + 40 * c.shock - 34 * c.fall + 16 * c.walk * abs(sin(c.step)) + beat, bend = 10 * c.wind - 34 * c.strike + 26 * c.shock + 8 * c.sway2;
  return { 'arm-near': { r: -F * (a + 5 * c.breath + lift), curl: F * bend, wave: [5, c.t * 2.2, .5] }, 'arm-far': { r: F * (b + 5 * c.breath + lift), curl: -F * bend, wave: [5, c.t * 2.2 + 1, .5] } };
};
const peck = (c, F, art, k) => ({ art, r: F * (4 * c.look + 2.5 * c.sway - 14 * c.wind + 20 * c.strike * k - 14 * c.shock + 24 * c.fall + 4 * c.walk * sin(c.step * 2)), y: -5 * c.breath - 16 * c.wind + 40 * c.strike * k + 40 * c.fall, x: F * (8 * c.look - 20 * c.wind + 60 * c.strike * k + 10 * c.walk * sin(c.step * 2)) });
PUPPET.add('cu', -1, {
  tail: ['cu-tail', 600, 830, .75, .5, .06], 'leg-far': ['cu-leg-far', 610, 818, .66, .65, .12], 'leg-near': ['cu-leg-near', 385, 818, .66, .65, .12],
  'arm-far': ['cu-wing-far', 628, 625, .92, .5, .07, 'torso'], 'arm-near': ['cu-wing-near', 338, 625, .86, .52, .07, 'torso'],
  torso: ['cu-torso', 482, 872, .98, .5, .83], head: ['cu-head', 495, 545, 1.12, .49, .86, 'torso'], hat: ['cu-crown', 640, 165, .84, .5, .75, 'head'], weapon: ['cu-map', 338, 850, .8, .5, .25, 'arm-near']
}, { heads: PUPPET.heads('cu'), fit: [.97, 0, -10], stride: 9, roams: true, rest: { tail: -45 },
  extra(c, F) {
    const w = wings(c, F, 62, 66), read = 40 * c.show, near = { ...w['arm-near'], r: w['arm-near'].r - F * (read * .4 + 34 * c.fall + 14 * c.strike) };
    return { ...w, torso: hen(c, F), 'arm-near': { ...near, curl: 0, wave: null }, weapon: { r: -near.r + 4 * c.sway2 + 14 * c.shock - 12 * c.strike + 30 * c.fall }, head: peck(c, F, this.heads[c.head], .6), hat: { r: 3 * c.sway + 12 * c.shock - 10 * c.fall, y: -18 * max(0, c.shock) } };
  } });
PUPPET.add('qua', -1, {
  tail: ['qua-tail', 545, 815, .82, .5, .06], 'leg-far': ['qua-leg-far', 566, 806, .8, .73, .1], 'leg-near': ['qua-leg-near', 392, 806, .8, .73, .1], torso: ['qua-torso', 455, 806, .98, .5, .82],
  'arm-far': ['qua-wing-far', 600, 600, .95, .42, .07, 'torso'], 'arm-near': ['qua-wing-near', 318, 600, .95, .5, .07, 'torso'], scarf: ['qua-scarf', 470, 545, 1.2, .29, .32, 'torso'], head: ['qua-head', 500, 510, 1.18, .57, .86, 'torso']
}, { heads: PUPPET.heads('qua'), fit: [.97, 0, -10], stride: 10, roams: true, rest: { tail: -48 },
  extra(c, F) { return { ...wings(c, F, 44, 46), torso: hen(c, F), head: peck(c, F, this.heads[c.head], 1.25), scarf: { r: 3 * c.sway2 + 7 * c.shock + 5 * c.walk * sin(c.step * 2), sy: 1 + .05 * c.sway } }; } });

/* two arms that lift to both sides. near, far: degrees away from hanging down when nothing happens */
const arms = (F, near, far) => ({ 'arm-near': { r: -F * near }, 'arm-far': { r: F * far } });

/* Mập mờ cũ: dribbles, its ball and its star burning; winds the ball up over its head and slams it at the heroes. Parts and places from the teacher's own set */
PUPPET.add('coc', -1, {
  pack: ['mapmo-pack', 681, 646, 1.15, .5, .5, 'torso', -3], shoel: ['mapmo-shoel', 361, 830, .89, .55, .1], shoer: ['mapmo-shoer', 676, 830, .89, .45, .1], armr: ['mapmo-armr', 625, 621, 1.01, .1, .2, 'torso'],
  shorts: ['mapmo-shorts', 519, 779, 1.17, .5, .5], torso: ['mapmo-torso', 517, 774, .98, .5, .97, 'shorts'], flame: ['mapmo-flame', 172, 826, 1.29, 1.23, .68], ball: ['mapmo-ball', 172, 826, .79, .5, .5], arml: ['mapmo-arml', 409, 621, 1.25, .89, .24, 'torso', 9],
  head: ['mapmo-head', 516, 690, 1.8, .5, .92, 'torso'], star: ['mapmo-star', 530, 92, 1.1, .4, .55], b1: ['mapmo-bit', 395, 130, 1, .5, .5], b2: ['mapmo-bit', 672, 150, .8, .5, .5]
}, { heads: PUPPET.heads('mapmo'), fit: [1, 18, 0], stride: 8, roams: true, every: 5.5, rest: { arml: 9, pack: -3 },
  move(c, F, art) {
    const go = c.strike, calm = (1 - c.wind) * (1 - go) * (1 - c.fall) * (1 - min(1, abs(c.shock))), d = abs(sin(c.t * 3.1)), down = (1 - d) * calm, trick = c.show, foot = k => ({ r: 16 * c.walk * sin(c.step + k) + 20 * c.fly * (k ? -1 : 1) + 30 * c.fall * (k ? -1 : 1), y: -30 * c.walk * max(0, cos(c.step + k)) - 20 * c.fly, x: (k ? 40 : -40) * c.fall });
    const bob = 7 * down - 12 * c.walk * abs(sin(c.step)), up = c.wind;
    const ball = { y: 72 * down - 150 * trick - 330 * up - 60 * go + 70 * c.fall - 50 * max(0, c.shock), x: 60 * up - 470 * go - 30 * c.walk - 60 * c.fall - 70 * c.shock };
    return { shoel: foot(0), shoer: foot(PI), shorts: { y: bob + 22 * up + 74 * c.fall, x: 22 * up - 30 * go + 16 * c.shock, r: 2 * c.sway + 5 * up - 7 * go + 8 * c.shock, sy: 1 - .05 * up - .12 * c.fall },
      torso: { r: 2 * c.sway2 + 5 * up - 8 * go + 6 * c.shock, sy: 1 + .02 * c.breath }, head: { art, r: 3 * c.sway + 4 * c.look + 7 * up - 6 * go + 13 * c.shock - 9 * c.fall - 6 * trick, x: -8 * c.look - 20 * go, y: -4 * c.breath + 8 * up + 46 * c.fall },
      arml: { r: -9 * down + 62 * up + 34 * go + 40 * c.shock - 26 * c.fall + 18 * trick }, armr: { r: 4 * c.sway2 - 46 * up + 26 * go - 40 * c.shock + 20 * c.fall - 30 * trick }, pack: { r: 3 * c.sway + 6 * down - 8 * up + 12 * go + 14 * c.shock + 16 * c.fall, y: 5 * d * calm },
      ball: { ...ball, r: -50 * c.t * (1 - c.fall) - 500 * go - 360 * trick, sx: 1 + .1 * down ** 6 + .55 * go, sy: 1 - .13 * down ** 6 + .55 * go },
flame: { ...ball, a: c.fall > .4 ? 0 : 1, r: 5 * sin(c.t * 7) + 30 * go, sx: 1 + .06 * sin(c.t * 13) + .7 * go, sy: 1 + .1 * sin(c.t * 9) + .5 * go },
      star: { r: 7 * c.sway2 + 360 * trick * trick - 20 * go + 24 * c.shock + 40 * c.fall, x: 10 * c.sway, y: 10 * sin(c.t * 2.1) - 26 * up + 90 * c.fall, sx: 1 + .12 * up + .2 * go, sy: 1 + .12 * up + .2 * go }, b1: { y: 9 * sin(c.t * 1.7) + 60 * c.fall, r: 8 * c.sway }, b2: { y: 9 * sin(c.t * 2.3 + 1) + 60 * c.fall, r: -8 * c.sway2 } };
  } });

/* Cóc, a small monster since the swap: hops, puffs its throat, and shoots its tongue */
PUPPET.add('monster/m11', -1, {
  cape: ['coc-cape', 480, 490, 1.2, .5, .05, 'torso'], 'leg-far': ['coc-leg-far', 640, 845, .8, .7, .16], 'leg-near': ['coc-leg-near', 335, 845, .8, .7, .16],
  'arm-far': ['coc-arm-far', 668, 610, .8, .45, .13, 'torso'], 'arm-near': ['coc-arm-near', 278, 610, .8, .57, .13, 'torso'],
  torso: ['coc-torso', 470, 860, 1.08, .5, .87], head: ['coc-head', 485, 535, 1.2, .5, .88, 'torso'], hat: ['coc-crown', 540, 200, .95, .5, .92, 'head'], tongue: ['coc-tongue', 484, 432, 1.1, .92, .5, 'head']
}, { heads: PUPPET.heads('coc'), fit: [.97, 6, -10], stride: 7, every: 3.2,
  extra(c, F) {
    const hop = c.walk * max(0, sin(c.step)), sink = c.walk * max(0, -sin(c.step)), puff = max(0, sin(c.t * 1.7)) ** 3, leg = k => ({ y: -70 * hop, r: 26 * hop * k + 12 * c.shock * k + 40 * c.fall * k, sy: 1 + .12 * hop - .12 * sink - .3 * c.wind - .2 * c.fall });
    return { ...arms(F, 58 + 6 * c.breath + 34 * hop + 44 * c.show + 66 * c.wind - 36 * c.strike + 50 * c.shock - 44 * c.fall, 58 + 6 * c.breath + 34 * hop - 30 * c.show + 50 * c.wind - 60 * c.strike + 50 * c.shock - 40 * c.fall),
      torso: { y: -92 * hop + 20 * sink + 56 * c.wind + 78 * c.fall - 3 * c.breath, x: F * (-10 * c.wind + 14 * c.strike - 14 * c.shock), r: F * (6 * hop - 8 * c.wind + 9 * c.strike - 9 * c.shock + 4 * c.fall + 1.5 * c.sway), sx: 1 + .03 * c.breath + .05 * sink + .06 * c.wind + .06 * c.fall, sy: 1 - .02 * c.breath - .06 * sink - .1 * c.wind - .1 * c.fall },
      head: { art: this.heads[c.head], r: F * (3 * c.look + 2 * c.sway - 9 * c.wind + 5 * c.strike - 12 * c.shock + 10 * c.fall), y: -4 * c.breath + 14 * c.wind + 34 * c.fall + 12 * sink, x: F * (8 * c.look + 12 * c.strike), sx: 1 + .035 * puff, sy: 1 + .02 * puff - .05 * sink - .06 * c.fall },
      hat: { r: 3 * c.sway + 14 * c.shock - 9 * c.fall, y: -22 * max(0, c.shock) - 14 * sink }, tongue: { a: c.strike > .06 ? 1 : 0, sx: .1 + 1.15 * c.strike, sy: .7 + .3 * c.strike, r: -14 }, 'leg-near': leg(1), 'leg-far': leg(-1),
      cape: { sx: 1.22, sy: 1 - .2 * c.fall, curl: F * (4 + 18 * hop), wave: [5 + 6 * c.walk, c.t * 2.4, .5] } };
  } });

/* Kỳ Nhông: four legs in diagonal pairs, a tail like a torch, and flames that never stand still */
PUPPET.add('kynhong', -1, {
  flame: ['kynhong-flame', 856, 372, 1.15, .45, .93, 'tail'], tail: ['kynhong-tail', 846, 740, 1.1, .36, .92, 'body'], l3: ['kynhong-leg-4', 655, 770, .74, .62, .14], l1: ['kynhong-leg-2', 225, 775, .85, .65, .14],
  body: ['kynhong-body', 560, 760, 1.5, .5, .55], l2: ['kynhong-leg-3', 795, 765, .88, .62, .14], l0: ['kynhong-leg-1', 480, 775, .87, .65, .14],
  scarf: ['kynhong-scarf', 372, 700, 1.62, .4, .36, 'body'], head: ['kynhong-head', 345, 715, 1.1, .55, .92, 'body'], crown: ['kynhong-crown', 318, 324, 1.3, .47, .76, 'head']
}, { heads: PUPPET.heads('kynhong'), fit: [.95, -14, 2], stride: 9, roams: true,
  move(c, F, art) {
    const f = .6 * sin(c.t * 11) + .4 * sin(c.t * 17.3), f2 = .6 * sin(c.t * 9.1 + 1) + .4 * sin(c.t * 14.7), up = c.wind + .7 * c.guard + .35 * c.show;
    const leg = (k, splay, lift) => ({ r: 24 * c.walk * sin(c.step + k) + 62 * splay * c.fall + 34 * lift - 12 * c.strike * (lift > 0) + 9 * c.shock, y: -34 * c.walk * max(0, cos(c.step + k)) - 96 * lift + 74 * c.fall, sy: 1 - .06 * c.wind });
    return { l0: leg(0, 1, up), l1: leg(PI, 1, .6 * up), l2: leg(PI, -1, 0), l3: leg(0, -1, 0),
      body: { y: -5 * c.breath - 9 * c.walk * abs(sin(c.step)) - 14 * up + 12 * c.strike + 82 * c.fall, x: 22 * c.wind - 34 * c.strike + 14 * c.shock, r: 1.6 * c.walk * sin(c.step * 2) + 9 * up - 7 * c.strike + 7 * c.shock, sy: 1 + .025 * c.breath },
      head: { art, r: 3 * c.sway + 5 * c.look + 9 * c.wind - 12 * c.strike + 15 * c.shock - 9 * c.fall, x: -14 * c.look + 30 * c.wind - 56 * c.strike + 20 * c.shock, y: -7 * c.breath - 34 * c.wind + 34 * c.strike - 10 * c.shock + 100 * c.fall + 7 * c.walk * sin(c.step * 2) },
      crown: { sy: 1 + .07 * f + .22 * c.wind + .12 * c.strike - .5 * c.fall, sx: 1 - .03 * f, r: 2 * f2 + 5 * c.shock }, flame: { sy: 1 + .09 * f2 + .25 * c.wind - .55 * c.fall, sx: 1 + .05 * f - .3 * c.fall, r: 7 * c.sway2 + 4 * f2 - 14 * c.strike },
      tail: { r: 7 * c.sway2 + 7 * c.walk * sin(c.step) + 7 * c.wind - 26 * c.strike + 20 * c.shock + 16 * c.fall }, scarf: { r: 3 * c.sway2 + 7 * c.shock, y: 4 * c.sway + 20 * c.fall, sy: 1 + .04 * c.sway } };
  } });

/* Rắn: the neck bends along its whole length and the head stays level at its end; the cut-off tail tip has a life of its own */
PUPPET.add('ran', -1, {
  coil: ['ran-coil', 400, 978, 1.3, .5, .95], tip: ['ran-tip', 770, 975, 1, .1, .85], neck: ['ran-neck', 290, 880, 1.16, .5, .95],
  head: ['ran-head', 300, 385, 1.08, .73, .66, 'neck'], hat: ['ran-crown', 170, 141, 1.1, .5, .82, 'head'], tongue: ['ran-tongue', 60, 390, .62, .95, .45, 'head']
}, { heads: PUPPET.heads('ran'), fit: [.93, 30, -8], stride: 6, roams: true,
  move(c, F, art) {
    const lick = c.t % 2.6, out = c.head === 'hurt' || c.fall ? 0 : max(c.strike, lick < .9 ? sin(lick / .9 * PI) : 0), slide = c.walk * sin(c.step), up = c.wind + .5 * c.show + .6 * c.guard, live = 1 - c.fall;
    const curl = -34 - 6 * c.sway + 26 * up - 34 * c.strike + 34 * c.shock - 70 * c.fall + 10 * slide, w = 52 + 5 * c.breath + 22 * up - 34 * c.strike + 70 * c.fall, ph = 2.7 + .22 * c.sway2 * live + .5 * slide, r = 17 + 3 * c.sway + 9 * up - 12 * c.strike + 14 * c.shock + 40 * c.fall, end = curl + w * sin(ph - PI);
    return { coil: { sx: 1 + .015 * c.breath + .05 * slide, sy: 1 + .03 * c.breath - .05 * c.wind - .05 * slide }, tip: { r: 9 * c.sway2 + 22 * c.walk * sin(c.step * 2) + 26 * max(0, c.shock) - 14 * max(0, sin(c.t * 3.1)) ** 6 * live, y: -34 * max(0, sin(c.t * 3.1)) ** 6 * live - 60 * max(0, c.shock) },
      neck: { r, x: 16 * slide, curl, wave: [w, ph, .5], end: true, sy: 1 + .04 * up + .14 * c.strike - .1 * c.fall },
      head: { art, r: -r - end + 4 * c.look + 3 * c.sway + 10 * c.wind - 12 * c.strike + 14 * c.shock - 12 * c.fall, x: -8 * c.look },
      hat: { r: 3 * c.sway - 14 * c.shock + 8 * c.fall, y: -18 * max(0, c.shock) }, tongue: { a: out > .04 ? 1 : 0, sx: out, r: -48 + 9 * sin(c.t * 21) * out + 26 * c.strike, x: 60 * c.strike, y: 30 * c.strike } };
  } });

/* Giám Khảo: floats, its robe trails; exam scrolls circle it, and it unrolls a paper to read */
PUPPET.add('final', -1, {
  flame: ['final-flame', 480, 500, 1.2, .5, .9], s1: ['final-scroll', 850, 430, .66, .5, .4], 'arm-near': ['final-arm-near', 352, 560, .85, .6, .06], 'arm-far': ['final-arm-far', 580, 560, .85, .36, .06],
  torso: ['final-torso', 465, 470, 1.08, .5, .05], head: ['final-head', 470, 500, .9, .45, .92], s0: ['final-scroll', 125, 330, .66, .5, .4], s2: ['final-scroll', 820, 190, .66, .5, .4],
  f0: ['final-spark', 338, 965, .7, .5, .9, 'arm-near'], f1: ['final-spark', 586, 965, .7, .5, .9, 'arm-far'], sheet: ['final-sheet', 455, 700, .95, .5, .5]
}, { heads: PUPPET.heads('final'), fit: [1, 20, -22], roams: true,
  move(c, F, art) {
    const y = 14 * sin(c.t * 1.6) - 26 * c.wind + 10 * c.strike + 296 * c.fall, x = 22 * c.wind - 30 * c.strike + 18 * c.shock, f = .6 * sin(c.t * 9) + .4 * sin(c.t * 14.7), near = 66 + 7 * c.sway + 4 * c.breath - 44 * c.show + 62 * c.wind + 6 * c.strike + 40 * c.shock + 12 * c.fall, far = 66 - 7 * c.sway2 + 4 * c.breath - 44 * c.show + 62 * c.wind - 30 * c.strike + 40 * c.shock + 12 * c.fall;
    const spell = max(c.wind, c.strike), spark = r => ({ a: spell > .05 ? 1 : 0, sx: spell * (1.1 + .08 * f), sy: spell * (1.2 + .16 * f), r: r + 8 * f }), scroll = (i, y0) => { const p = c.t * .9 + i * 2.1, out = c.strike * (i ? 0 : 1); return { x: 26 * cos(p) - 60 * out + 40 * c.shock * (i ? 1 : -1), y: 26 * sin(p) - 40 * c.wind + 120 * out + (940 - y0) * c.fall, r: [24, -18, 26][i] + 9 * sin(p * 1.3) + 40 * c.wind * (i ? 1 : -1) + 34 * c.shock }; };
    return { flame: { x: .5 * x, y, sx: 1.2 - .05 * f, sy: (1 + .06 * f + .18 * c.wind) * (1 - .92 * c.fall), r: 2 * c.sway, a: c.fall > .9 ? 0 : 1 }, torso: { x, y, r: 2 * c.sway + 4 * c.shock, curl: 5 * c.sway2 + 16 * c.walk + 10 * c.strike, wave: [6 + 5 * c.walk, c.t * 2.1, .6], sx: 1 + .015 * c.breath + .16 * c.fall, sy: 1 + .02 * c.breath - .52 * c.fall },
      head: { art, x: x - 8 * c.look - 14 * c.strike, y: y - 4 * c.breath + 22 * c.fall, r: 4 * c.look + 2 * c.sway + 8 * c.wind - 12 * c.strike + 14 * c.shock - 10 * c.fall }, 'arm-near': { x, y, r: near }, 'arm-far': { x, y, r: -far }, f0: spark(-near), f1: spark(far),
      s0: scroll(0, 330), s1: scroll(1, 430), s2: scroll(2, 190), sheet: { a: c.show > .12 ? 1 : 0, sx: c.show, sy: .9 + .1 * c.show, r: 2 * c.sway2, x, y } };
  } });

/* Mực: hangs in the air and swims with its four arms; it throws the orb it keeps for the blow */
PUPPET.add('muc', -1, {
  a0: ['muc-arm-1', 405, 610, .9, .66, .09], a3: ['muc-arm-2', 590, 610, .9, .41, .09], a1: ['muc-arm-3', 455, 625, 1.02, .6, .12], a2: ['muc-arm-4', 545, 625, 1.02, .35, .12],
  head: ['muc-head', 505, 600, 1.33, .36, .84], orb: ['muc-orb', 300, 700, 1.1, .5, .5]
}, { heads: PUPPET.heads('muc'), fit: [1, -20, 0], stride: 5, roams: true,
  move(c, F, art) {
    const pulse = .5 + .5 * sin(c.t * 2 + c.step * c.walk * .3), y = -16 * pulse - 30 * c.wind + 20 * c.strike + 225 * c.fall, x = 26 * c.wind - 40 * c.strike + 16 * c.shock, open = 12 * pulse + 26 * c.show + 40 * c.wind - 30 * c.strike + 30 * c.shock + 34 * c.fall;
    const arm = (side, base, k, w) => ({ x, y, r: side * (base + open * k + (k < 1 ? 44 : 16) * c.fall), curl: side * (base * .55 + 16 * pulse + 30 * c.wind - 70 * c.strike * (side > 0) - 20 * c.fall), wave: [12 + 7 * c.walk, c.t * 2.3 + w, .7], sy: 1 + .1 * c.strike - .12 * c.fall });
    return { a0: arm(1, 40, 1, 0), a3: arm(-1, 40, 1, 1.4), a1: arm(1, 10, .6, 2.6), a2: arm(-1, 10, .6, 3.9),
      head: { art, x: x - 6 * c.look, y: y - 6 * pulse, r: 3 * c.sway + 4 * c.look + 9 * c.wind - 13 * c.strike + 13 * c.shock - 14 * c.fall - 5 * c.walk, sx: 1 + .03 * pulse - .02 * c.wind, sy: 1 - .03 * pulse + .05 * c.wind - .06 * c.fall }, orb: { a: c.strike > .05 ? 1 : 0, x: -300 * c.strike, y: 130 * c.strike, r: 200 * c.strike, sx: 1 + .5 * c.strike, sy: 1 + .5 * c.strike } };
  } });

/* Chúa Rừng: heavy steps; it lifts both branches over its head and brings them down */
PUPPET.add('rung', -1, {
  'leg-far': ['rung-leg-far', 632, 836, .8, .46, .1], 'leg-near': ['rung-leg-near', 368, 836, .8, .52, .1], 'arm-far': ['rung-arm-far', 716, 560, .98, .62, .08, 'torso'], 'arm-near': ['rung-arm-near', 284, 560, .98, .42, .08, 'torso'],
  torso: ['rung-torso', 500, 880, 1.24, .5, .87], cape: ['rung-cape', 500, 470, 1.28, .5, .05, 'torso'], head: ['rung-head', 462, 470, 1.22, .42, .9, 'torso']
}, { heads: PUPPET.heads('rung'), fit: [.98, 4, -4], stride: 5.5, roams: true,
  extra(c, F) {
    const high = 118 * c.wind + 60 * c.guard + 22 * c.show - 12 * c.strike + 34 * c.shock - 14 * c.fall, creak = 5 * sin(c.t * 1.4), stomp = c.walk * abs(sin(c.step));
    return { ...arms(F, 24 + creak + high + 62 * c.strike + 12 * c.walk * sin(c.step), 24 - creak + high - 12 * c.walk * sin(c.step)), torso: { y: 26 * c.wind + 92 * c.fall - 12 * stomp - 3 * c.breath, x: F * (-10 * c.wind + 12 * c.strike - 10 * c.shock), r: F * (2 * c.sway - 6 * c.wind + 7 * c.strike - 7 * c.shock + 5 * c.fall) + 3 * c.walk * sin(c.step), sy: 1 + .015 * c.breath - .05 * c.wind - .06 * c.fall },
      head: { art: this.heads[c.head], r: F * (4 * c.look + 2 * c.sway - 7 * c.wind + 9 * c.strike - 11 * c.shock + 14 * c.fall) - 3 * c.walk * sin(c.step), y: -4 * c.breath + 12 * c.wind + 34 * c.fall, x: F * (6 * c.look + 14 * c.strike) }, cape: { curl: F * (4 * c.sway2 + 8 * c.strike), wave: [3 + 3 * c.walk, c.t * 2, .6], sx: 1 + .02 * c.breath + .05 * c.wind } };
  } });

/* a fan of eight tentacles, t0 to t3 on the left from top to bottom, t4 to t7 on the right from bottom to top. at: degrees away from hanging down; o: x and y of the body */
const fan = (c, o, at, curl) => Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map(i => {
  const side = i < 4 ? 1 : -1, j = i < 4 ? i : 7 - i, top = 1 - j / 3, slow = 1 - .7 * c.fall;
  return ['t' + i, { x: o.x, y: o.y, r: side * (at[j] + 5 * sin(c.t * 1.7 + j * 1.3) * slow + 9 * c.walk * sin(c.step + j * 1.6 + (side < 0 ? PI : 0)) + 26 * c.wind + 14 * c.show * top - (side > 0 ? 34 * top : 10) * c.strike + 18 * c.shock - (at[j] - 88 + 7 * j) * c.fall),
    curl: side * (curl[j] + 12 * sin(c.t * 1.3 + i) * slow - 34 * c.wind + (side > 0 ? 22 : 8) * c.strike - 20 * c.shock), wave: [10 + 4 * c.walk, c.t * 2 + i * 1.7, .7], sy: 1 + .14 * c.strike * (side > 0) - .05 * c.wind }];
}));

/* Bạch Tuộc: holds one of its masks up to its face when it has nothing to do or dodges */
PUPPET.add('bachtuoc', -1, {
  t0: ['bachtuoc-arm-2', 345, 500, 0.86, 0.3, 0.1], t7: ['bachtuoc-arm-1', 640, 500, 0.86, 0.66, 0.1],
  t1: ['bachtuoc-arm-2', 360, 560, 0.88, 0.3, 0.1], t6: ['bachtuoc-arm-1', 625, 560, 0.88, 0.66, 0.1],
  t2: ['bachtuoc-arm-3', 400, 590, 1.0, 0.6, 0.14], t5: ['bachtuoc-arm-4', 585, 590, 1.0, 0.32, 0.14],
  t3: ['bachtuoc-arm-3', 450, 600, 1.14, 0.6, 0.14], t4: ['bachtuoc-arm-4', 535, 600, 1.14, 0.32, 0.14],
  m0: ['bachtuoc-happy', 385, 540, .66, .5, .06], m2: ['bachtuoc-sad', 602, 540, .66, .5, .06], m1: ['bachtuoc-angry', 494, 560, .68, .5, .06],
  head: ['bachtuoc-head', 492, 560, .98, .5, .94], hat: ['bachtuoc-crown', 552, 158, .84, .47, .8, 'head'], cover: ['bachtuoc-angry', 474, 270, 1.05, .5, .06, 'head']
}, { heads: PUPPET.heads('bachtuoc'), fit: [.97, 14, 28], stride: 6, roams: true,
  move(c, F, art) {
    const o = { x: 18 * c.wind - 34 * c.strike + 16 * c.shock, y: 5 * c.breath + 34 * c.wind + 8 * c.strike - 10 * c.walk * abs(sin(c.step)) + 178 * c.fall }, hide = max(c.show, c.guard) * (1 - c.fall), up = hide > .35, swing = k => ({ ...o, r: 6 * sin(c.t * 2.2 + k) + 10 * c.walk * sin(c.step + k) + 22 * c.shock - 12 * c.strike + (k - 1) * -16 });
    return { ...fan(c, o, [96, 70, 46, 12], [30, 26, 16, 6]), m0: swing(0), m1: { ...swing(1), a: up ? 0 : 1 }, m2: swing(2),
      head: { art, ...o, r: 4 * c.look + 3 * c.sway + 8 * c.wind - 10 * c.strike + 14 * c.shock - 8 * c.fall, sx: 1 + .02 * c.breath + .04 * c.wind + .05 * c.fall, sy: 1 - .02 * c.breath - .06 * c.wind - .08 * c.fall },
      hat: { r: 3 * c.sway + 14 * c.shock + 8 * c.fall, y: -24 * max(0, c.shock) }, cover: { a: up ? 1 : 0, y: 230 * (1 - hide), r: 4 * c.sway2, sx: .7 + .3 * hide, sy: .7 + .3 * hide } };
  } });

/* Chúa Đảo: a shadow that rises out of the mist and sinks back into it */
PUPPET.add('dao', -1, {
  back: ['dao-mist-2', 590, 985, 1.5, .5, .95], torso: ['dao-torso', 500, 580, 1.22, .5, .08], 'arm-far': ['dao-arm-far', 660, 645, 1.02, .45, .08], 'arm-near': ['dao-arm-near', 345, 645, 1.02, .55, .08],
  head: ['dao-head', 520, 625, 1.3, .45, .92], hat: ['dao-crown', 515, 222, 1.12, .5, .88, 'head'], p0: ['dao-puff', 210, 900, .9, .5, .5], p1: ['dao-puff', 800, 880, .7, .5, .5], front: ['dao-mist-1', 505, 995, 1.75, .5, .95]
}, { heads: PUPPET.heads('dao'), fit: [.97, 6, -8], roams: true,
  move(c, F, art) {
    const x = 20 * c.wind - 38 * c.strike + 16 * c.shock, y = 8 * sin(c.t * 1.5) - 18 * c.wind + 16 * c.strike + 250 * c.fall, near = 84 + 9 * c.sway + 5 * c.breath + 62 * c.wind - 2 * c.strike + 34 * c.shock + 20 * c.show + 12 * c.fall, far = 52 - 9 * c.sway2 + 5 * c.breath + 90 * c.wind - 40 * c.strike + 40 * c.shock + 34 * c.show + 34 * c.fall;
    const puff = k => { const p = (c.t * .22 + k) % 1; return { y: -190 * p, x: 50 * sin(p * 5 + k * 9), a: c.fall > .5 ? 0 : 1, sx: 1.2 * sin(p * PI), sy: 1.2 * sin(p * PI) }; };
    return { torso: { x, y, curl: 5 * c.sway2 + 10 * c.walk, wave: [9, c.t * 2, .6], sx: 1 + .02 * c.breath, sy: 1 - .5 * c.fall }, 'arm-near': { x, y, r: near, curl: 12 * c.wind - 16 * c.strike, wave: [4, c.t * 2, .5] }, 'arm-far': { x, y, r: -far, curl: -12 * c.wind + 10 * c.strike, wave: [4, c.t * 2 + 2, .5] },
      head: { art, x: x - 8 * c.look, y: y - 5 * c.breath + 60 * c.fall, r: 4 * c.look + 2 * c.sway + 7 * c.wind - 12 * c.strike + 13 * c.shock - 6 * c.fall, sx: 1 + .02 * sin(c.t * 3), sy: 1 + .025 * sin(c.t * 2.6 + 1) }, hat: { r: 3 * c.sway + 12 * c.shock - 10 * c.fall, y: -22 * max(0, c.shock) },
      back: { x: 34 * sin(c.t * .7), sy: 1 + .08 * sin(c.t * 1.3) }, front: { x: 26 * sin(c.t * .9 + 2), sy: 1 + .07 * sin(c.t * 1.6) + .12 * c.wind }, p0: puff(.1), p1: puff(.6) };
  } });

/* Chúa Hang: slow and heavy; it pounds the ground with both fists and stones jump up */
PUPPET.add('hang', -1, {
  r1: ['hang-rock', 860, 985, .42, .5, .95], 'leg-far': ['hang-leg-far', 600, 790, .63, .42, .15], 'leg-near': ['hang-leg-near', 385, 790, .63, .6, .15], torso: ['hang-torso', 495, 800, 1.05, .5, .92],
  'arm-far': ['hang-arm-far', 748, 480, .96, .36, .12, 'torso'], 'arm-near': ['hang-arm-near', 238, 500, .92, .62, .12, 'torso'], head: ['hang-head', 410, 520, 1.06, .44, .92, 'torso'], r0: ['hang-rock', 130, 990, .5, .5, .95]
}, { heads: PUPPET.heads('hang'), fit: [.97, 10, -8], stride: 5, roams: true,
  extra(c, F) {
    const high = 128 * c.wind + 40 * c.guard + 16 * c.show + 26 * c.shock, tremble = c.fall ? 0 : 1.2 * sin(c.t * 30) * c.wind, leap = k => { const p = c.strike; return { a: p > .04 ? 1 : 0, y: -(k ? 130 : 200) * sin(min(1, p) * PI * .55), r: (k ? 60 : -80) * p, x: (k ? 60 : -50) * p }; };
    return { ...arms(F, 9 + 3 * c.breath + high - 20 * c.strike + 14 * c.walk * sin(c.step), 9 + 3 * c.breath + high - 10 * c.strike - 14 * c.walk * sin(c.step)), torso: { y: 30 * c.wind + 12 * c.strike + 104 * c.fall - 14 * c.walk * abs(sin(c.step)) - 3 * c.breath, x: tremble + F * (-10 * c.wind + 16 * c.strike - 10 * c.shock), r: F * (1.5 * c.sway - 7 * c.wind + 9 * c.strike - 7 * c.shock + 4 * c.fall) + 3.5 * c.walk * sin(c.step), sy: 1 + .015 * c.breath - .04 * c.fall },
      head: { art: this.heads[c.head], r: F * (4 * c.look + 1.5 * c.sway - 6 * c.wind + 8 * c.strike - 11 * c.shock + 9 * c.fall) - 3 * c.walk * sin(c.step), y: -4 * c.breath + 26 * c.strike + 40 * c.fall, x: F * (8 * c.look + 14 * c.strike) }, r0: leap(0), r1: leap(1) };
  } });

/* Chúa Vực: one eye in a ring of tentacles, floating */
PUPPET.add('vuc', -1, {
  t0: ['vuc-arm-2', 335, 400, 0.72, 0.42, 0.07], t7: ['vuc-arm-1', 640, 400, 0.72, 0.6, 0.07],
  t1: ['vuc-arm-2', 340, 500, 0.72, 0.42, 0.07], t6: ['vuc-arm-1', 630, 500, 0.72, 0.6, 0.07],
  t2: ['vuc-arm-2', 370, 610, 0.74, 0.42, 0.07], t5: ['vuc-arm-1', 590, 610, 0.74, 0.6, 0.07],
  t3: ['vuc-arm-4', 375, 730, 0.86, 0.34, 0.1], t4: ['vuc-arm-3', 585, 730, 0.86, 0.66, 0.1],
  cloth: ['vuc-cloth', 475, 640, 1.02, .5, .08], torso: ['vuc-torso', 475, 575, 1.08, .5, .06], hat: ['vuc-crown', 494, 286, .82, .5, .9, 'head'], head: ['vuc-head', 480, 605, .87, .5, .95]
}, { heads: PUPPET.heads('vuc'), fit: [.97, 14, -20], stride: 5, roams: true,
  move(c, F, art) {
    const o = { x: 20 * c.wind - 40 * c.strike + 16 * c.shock, y: 12 * sin(c.t * 1.6) - 16 * c.wind + 10 * c.strike + 160 * c.fall }, f = { curl: 5 * c.sway2 + 14 * c.walk + 8 * c.strike, wave: [7 + 5 * c.walk, c.t * 2.2, .6] };
    return { ...fan(c, o, [146, 108, 84, 66], [10, 10, 12, 16]), cloth: { ...o, ...f, wave: [9, c.t * 2.2 + 1, .6], sy: 1 - .5 * c.fall }, torso: { ...o, ...f, sy: 1 - .48 * c.fall, sx: 1 + .015 * c.breath + .1 * c.fall },
      head: { art, x: o.x - 12 * c.look, y: o.y + 24 * c.fall, r: 5 * c.look + 3 * c.sway + 9 * c.wind - 12 * c.strike + 15 * c.shock - 10 * c.fall, sx: 1 + .015 * c.breath, sy: 1 - .015 * c.breath }, hat: { r: 2 * c.sway + 9 * c.shock - 6 * c.fall, y: -16 * max(0, c.shock) } };
  } });
}
