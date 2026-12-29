/* The bank of lessons: every monster at every difficulty, every guardian, all of them drafts, every quotation really in its text. Mirrors verify.py of the spec, plus what it cannot see. */
const test = require('node:test'), assert = require('node:assert'), CURR = require('./content/curriculum.js'), RD = require('./readings.js'), G = globalThis; G.window = G;
for (const f of ['lessons-4', 'lessons-5', 'lessons-7', 'gates']) require('./content/' + f + '.js');
const D = G.DRAFTS || G.LESSONS || {}, keys = Object.keys(CURR.skills), LV = [4, 5, 7];
