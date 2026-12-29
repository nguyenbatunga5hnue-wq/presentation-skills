/* Where the parts of each two-legged character sit; see puppet.js for the columns. Drawing order is the order of the lines, back to front. */
{
/* clothes of a rank: they fit every animal, so only head and tail change */
const KNIGHT = k => ({
  tail: [k + '-tail', 455, 872, .95, .6, .95], cape: ['a-cape', 560, 520, 1.12, .5, .07, 'torso'],
  'leg-far': ['a-leg-far', 668, 800, .68, .42, .14], 'arm-far': ['a-arm-far', 706, 548, .86, .48, .24, 'torso'], 'leg-near': ['a-leg-near', 505, 800, .68, .42, .14],
  torso: ['a-torso', 596, 762, .96, .5, .75], shield: ['a-shield', 706, 730, .88, .5, .45, 'arm-far'],
  head: [k + '-head', 600, 505, 1.16, .55, .97, 'torso'], hat: ['a-crown', 604, 196, .98, .5, .95, 'head'],
  weapon: ['a-sword', 452, 738, .92, .5, .86, 'arm-near'], 'arm-near': ['a-arm-near', 462, 548, .9, .55, .24, 'torso']
});
PUPPET.add('hero/meo-a', 1, KNIGHT('meo'), { heads: PUPPET.heads('meo'), fit: [1, -72, 0], tall: 1004, stride: 10, rest: { weapon: 122, tail: -48, 'arm-near': 16, 'arm-far': -22, shield: 0, cape: 16 }, showing: .36 });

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
}
