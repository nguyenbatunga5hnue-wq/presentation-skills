/* Characters made of painted parts with four heads: heroes, and bosses that stand upright (`pose` below) or move in their own way (`move` in content/puppets.js). rig.js draws them, anim.js moves the whole body.
   A hero is put together from the animal (part/<animal>-head..., tail) and the clothes of its rank (part/<rank>-torso, arms, legs...),
   so one set of clothes serves all animals. PLACES says where the parts sit in a 1024 x 1024 picture with the feet at y = 993:
   name: [picture, at x, at y, size, joint in the picture x, y (shares of its width and height), the part it hangs on].
   A character with a part missing keeps its single picture. */
{
const { sin, cos, exp, PI, min, max, abs } = Math, { bump, ease, whip } = RIG.tools, trip = (t, a, b, c, d) => ease(t, a, b) - ease(t, c, d);

/* what the body does at a moment: every value runs 0 to 1 unless it is a wave */
const channels = (rig, t, act, u, seed, free) => {
  const s = t + seed * 40, c = { t: s, breath: sin(s * 2.3), sway: sin(s * 1.1), sway2: sin(s * 1.9 + 1), look: sin(s * .53) * sin(s * .31 + 1), at: 0, face: 1, walk: 0, step: s * (rig.stride || 9), wind: 0, strike: 0, guard: 0, shock: 0, fall: 0, joy: 0, show: 0, fly: 0, head: 'calm' };
  const every = (rig.every || 6.5) + seed % 1 * 3, p = (s % every) / 1.6, blink = s % 3.9;
  if (rig.roams) { const b = RIG.roam(s); c.at = b.at * free; c.face = 1 + (b.face - 1) * free; c.walk = b.walk * free; }
  if (blink < .16) c.head = 'blink';
  c.show = p < 1 ? bump(p, 0, 1) * (act ? 0 : 1) * (1 - c.walk) : 0;
  if (act === 'cast') {
    c.walk = max(bump(u, .28, .92), .8 * bump(u, 1.2, 1.75)); c.step = u * 26; c.wind = trip(u, .02, .32, .8, .92); c.strike = trip(u, .82, .95, 1.15, 1.5); c.fly = bump(u, .3, 1); c.head = u > .3 && u < 1.25 ? 'shout' : 'calm';
  }
  if (act === 'attack') { c.wind = trip(u, 0, .28, .36, .47); c.strike = trip(u, .38, .5, .75, 1.2); c.head = u < 1.1 ? 'shout' : 'calm'; c.walk = c.show = 0; }
  /* a small monster: gathers itself, leaps, strikes at .54 and leaps back */
  if (act === 'pounce') { c.wind = trip(u, 0, .3, .34, .44); c.strike = trip(u, .42, .54, .8, 1.2); c.fly = max(bump(u, .34, .56), bump(u, .86, 1.28)); c.head = u < 1.15 ? 'shout' : 'calm'; c.show = 0; }
  if (act === 'arrive') { c.fly = 1 - ease(u, .3, .45); c.show = trip(u, .6, .95, 1.4, 1.85); c.walk = 0; c.head = u > .62 && u < 1.5 ? 'shout' : 'calm'; }
  if (act === 'dodge') { c.guard = trip(u, .05, .3, .95, 1.3); c.walk = bump(u, .2, .55) + bump(u, .8, 1.2); c.step = u * 24; }
  if (act === 'hit' || act === 'defeat' || act === 'die') { const v = u - .48; c.shock = whip(v, act === 'hit' ? 3 : 2, 11); if (v > 0 && (v < .85 || act !== 'hit')) c.head = 'hurt'; }
  if (act === 'hurt') { c.shock = whip(u, 2.6, 10); if (u < .8) c.head = 'hurt'; }
  if (act === 'defeat' || act === 'dead') { const v = act === 'dead' ? 9 : u - .78; c.fall = ease(v, .8, 1.25) + .06 * whip(v - 1.25, 6, 18) * (v > 1.25); if (v > .5) c.head = v > 1.2 ? 'blink' : 'hurt'; }
  if (act === 'ko') { c.shock = whip(u, 3, 9); c.fly = bump(u, 0, .62); c.head = u < .7 ? 'hurt' : 'blink'; c.lie = ease(u, .1, .62); }
  if (act === 'down' || act === 'out') { c.head = 'blink'; c.lie = 1; }
  if (act === 'rise') { c.lie = 1 - ease(u, .35, .8); c.fly = bump(u, .8, 1.3); c.joy = trip(u, .75, .95, 1.4, 1.8); c.head = u < .5 ? 'blink' : u < 1.5 ? 'shout' : 'calm'; }
  if (act === 'cheer') { c.joy = 1; c.beat = u; c.fly = abs(sin(u * PI)); c.head = sin(u * PI * 2) > -.4 ? 'shout' : 'blink'; }
  if (act === 'bound') { c.shock = .6 * sin(u * 26); c.fly = .5 + .5 * sin(u * 21); c.head = 'hurt'; }
  if (c.lie || c.fall) { c.breath *= .4; c.sway = c.sway2 = c.look = c.show = 0; }
  return c;
};

/* F: 1 faces right, -1 faces left. fwd(degrees) swings a hanging limb forward; positive lean tips the body forward */
const pose = rig => c => {
  const F = rig.F, fwd = d => -F * d, lean = d => F * d, lie = c.lie || 0, art = rig.heads[c.head], leg = k => ({ r: fwd(34 * c.walk * sin(c.step + k) + 26 * c.fly * (k ? 1 : -.6) + 6 * c.strike * (k ? -4 : 3) + 14 * c.shock * (k ? 1 : .4) + 24 * lie * (k ? 1 : .3) + 62 * c.fall), y: -34 * c.walk * max(0, cos(c.step + k)), sy: 1 - .1 * c.fly * c.walk });
  const low = 46 * c.wind + 60 * c.fall * (rig.sit || 1), bob = -14 * c.walk * abs(sin(c.step)), beat = c.joy ? 14 * sin((c.beat || 0) * PI * 4) : 0;
  const weapon = 14 + 5 * c.breath + 118 * c.show * (rig.showing || .5) - 26 * c.walk * sin(c.step) + 172 * c.wind + 46 * c.strike + 70 * c.shock + 196 * c.joy + beat + 60 * lie;
  const shield = 12 - 4 * c.breath + 26 * c.walk * sin(c.step) + 34 * c.wind + 62 * c.guard + 58 * c.shock + 116 * c.joy - beat + 80 * lie - 26 * c.strike;
  const drag = 24 * c.walk + 16 * c.strike + 14 * c.fly - 12 * c.wind + 26 * c.shock;
  return {
    torso: { y: low + bob - 4 * c.breath, x: F * (-14 * c.wind + 26 * c.strike - 16 * c.shock), r: lean(9 * c.walk - 12 * c.wind + 17 * c.strike - 14 * c.shock + 10 * c.fall + 2 * c.sway * (1 - c.walk)), sy: 1 + .02 * c.breath - .07 * c.wind + .04 * c.strike },
    head: { art, r: lean(4 * c.look + 2.5 * c.sway - 7 * c.wind + 5 * c.strike - 13 * c.shock + 24 * c.fall - 5 * c.joy - 6 * c.walk + 3 * c.walk * sin(c.step * 2)), y: -5 * c.breath + 10 * c.wind + 34 * c.fall, x: F * (8 * c.look + 10 * c.strike) },
    'arm-near': { r: fwd(weapon) }, 'arm-far': { r: fwd(shield) },
    /* the blade trails behind the arm when it is drawn back and snaps through at the blow */
    weapon: { r: fwd(-28 * c.wind + 34 * c.strike - 18 * c.shock - 100 * c.joy) }, shield: { r: fwd(-shield * .75), sx: 1 },
    'leg-near': leg(0), 'leg-far': leg(PI),
    cape: { curl: F * (6 + drag * 2.2), wave: [7 + 9 * c.walk, c.t * (2.4 + 5 * c.walk), .55], r: F * drag * .4 },
    tail: { curl: -F * (18 * c.sway2 + 24 * c.wind - 30 * c.shock + 20 * c.joy), wave: [13 + 9 * c.walk, c.t * (2.2 + 5 * c.walk), .7], r: -F * (6 * c.sway - 14 * c.strike - 64 * lie) },
    hat: { r: lean(-10 * c.shock), y: -20 * max(0, c.shock) }, ...(rig.extra ? rig.extra(c, F) : {})
  };
};

/* rest: turn of a part when nothing happens */
const add = (id, F, places, o) => {
  const parts = Object.entries(places).map(([n, [pic, ax, ay, s, px, py, on]]) => { const f = ART_FILES['part/' + pic]; return f && [n, ax - px * f[1] * s, ay - py * f[2] * s, s, ax, ay, on, 'part/' + pic]; });
  if (!parts.every(Boolean) || !Object.values(o.heads).every(h => ART_FILES[h])) return;
  const rig = { fit: [1, 0, 0], F, parts, channels, more: Object.values(o.heads), moreSize: places.head[3], ...o }; const move = o.move ? c => o.move(c, F, o.heads[c.head]) : pose(rig), rest = Object.entries(o.rest || {}); rig.pose = c => { const m = move(c); rest.forEach(([n, r]) => { if (r) m[n] = { ...m[n], r: ((m[n] || {}).r || 0) + r }; }); return m; }; RIG.add(id, rig);
};
window.PUPPET = { add, heads: k => Object.fromEntries(['calm', 'blink', 'shout', 'hurt'].map(h => [h, `part/${k}-head${h === 'calm' ? '' : '-' + h}`])) };
}
