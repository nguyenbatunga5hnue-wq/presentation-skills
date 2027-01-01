/* Sounds. name: [file in sound/, volume 0 to 1, seconds from its start to its loudest point].
   The loudest point lets a blow be heard at the moment it is seen. A name that is missing here, or whose file does not load, plays a synthesised stand-in. */
window.SOUNDS = {
  /* a small monster: it appears, the fight starts, blows on both sides, one heart left, who falls; experience and ranks (Codex, 2027-01-01) */
  meet: ['monster-intro', .8, 0], mhit: ['monster-hit', .8, .01], hhit: ['hero-hit', .8, .01], slay: ['monster-down', .8, .67], down: ['hero-down', .8, 0], low: ['low-hp', .7, 0],
  xp: ['xp-gain', .7, 0], xpall: ['xp-class', .8, 0], rankup: ['rank-up', .8, 0],
  /* wrong answer, hope star, question sheet, bonus wheel, the class is beaten, the opening screen */
  no: ['wrong', .6, 0], star: ['hope-star', .7, 0], open: ['sheet-open', .6, 0], spin: ['bonus-spin', .7, 0], lose: ['class-lose', .8, 0], theme: ['title-theme', .22, 0],
  /* buttons and progress */
  tap: ['ui-click', .35, 0], ding: ['answer-correct', .7, 0], lock: ['lock-answer', .7, 0], turn: ['turn-change', .7, 0], bell: ['time-up', .9, 0],
  loot: ['reward', .7, 0], chest: ['chest-open', .8, 0], unlock: ['region-unlock', .8, 0], step: ['step', .5, 0], fog: ['fog-open', .45, 0] /* the fog of an island opens under the pointer */, win: ['victory', .9, 0],
  /* the fight */
  intro: ['boss-intro', .9, 0], hit: ['boss-hit', .7, .13], crit: ['critical', .9, .07], dodge: ['dodge', .8, .13], fall: ['boss-defeat', .9, .07],
  roar: ['boss-attack', .8, .05], counter: ['counter', .8, .14], hurt: ['hit', .6, .11], shield: ['shield', .9, .21], heal: ['heal', .8, 0],
  /* the weapon that strikes, the element the boss uses */
  slash: ['slash', .7, .14], metal: ['metal', .7, .17], fire: ['fire', .7, .28], water: ['water', .7, .25], earth: ['earth', .8, .13], wood: ['wood', .8, .37], curse: ['curse', .8, .49],
  'feral-claw': ['feral-claw', .7, .51], 'mongoose-claw': ['mongoose-claw', .7, .23], 'snake-fang': ['snake-fang', .7, .09], 'hound-scent': ['hound-scent', .7, .1], 'dolphin-sonic': ['dolphin-sonic', .45, .78]
};
/* weapons with a sound of their own; the others use the name of their effect sheet (fx in world.js) */
window.WEAPON_SOUND = { nanhran: 'snake-fang', muicho: 'hound-scent', caheo: 'dolphin-sonic' };
