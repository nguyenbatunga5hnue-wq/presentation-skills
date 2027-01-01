/* The six changes of 2026-12-31 in a real browser: every monster in the form of its island, a difficulty started again and taken back, the way back, the teacher opening the stages, Mắt thần for its owner, a new rank shown once.
   Usage: node smoke-six.js. Same private files as smoke.js. */
const { chromium } = require('playwright'), assert = require('assert'), beat = require('./smoke-beat.js');
/* runs in the page: every question of every road, answered right and wrong */
function everyQuestion() {
  const out = []; let n = 0;
  for (const lv of [4, 5, 7]) {
    if (S.level !== lv) setLevel(lv);
    for (const [r, x] of Object.entries(CURR.routes)) {
      if (!RD.inLevel(x.boss, lv)) continue; S.open[x.boss] = true;
      for (const sk of x.nodes) {
        wayOf(x.boss).hand = { [sk]: true }; const key = formOf(x.boss, sk); if (!key.endsWith('~' + r)) out.push('key ' + key);
        for (const [i] of qsOf(contentOf(key).body)) {
          n++; nodeOf(x.boss, sk).run = { mode: 'play', key, s: 'ask', i, asked: [i], hits: 0, hp: 3, who: 0 }; go('lesson', x.boss + '~' + sk);
          const { q } = foeNow(), h = document.querySelector('.hq'), at = key + ' ' + i, run = () => S.ways[x.boss].n[sk].run; if (!h) { out.push('none ' + at); continue; }
          if (h.scrollHeight > h.clientHeight + 3) out.push(`tall ${at} ${h.scrollHeight - h.clientHeight}`); if (h.scrollWidth > h.clientWidth + 3) out.push('wide ' + at);
          if (!q.gap !== !document.querySelector('.hq .ansin')) out.push('input ' + at); if (!document.querySelector('[data-a=llock]').disabled) out.push('lock ' + at);
          if (q.gap) run().pick = q.a[0]; else [].concat(q.k).forEach(k => D.lpick(k)); D.llock(); if (!foeNow().r.ok) out.push('right ' + at);
          D.lagain(); if (q.gap) run().pick = 'zzz'; else { const w = q.o.map((_, k) => k).filter(k => ![].concat(q.k).includes(k)); [].concat(q.k).forEach((_, j) => D.lpick(w[j])); } D.llock(); if (foeNow().r.ok || !foeNow().r.lock) out.push('wrong ' + at);
        }
      }
    }
  }
  return [n, out];
}
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } }), bad = []; pg.on('pageerror', e => bad.push(e.message)); pg.setDefaultTimeout(4000);
  const ev = (f, x) => pg.evaluate(f, x), click = a => pg.click(`[data-a="${a}"]`); await pg.goto('file://' + require('path').join(__dirname, 'index.html')); await ev(() => { sandbox(5); S.mute = true; });
  const r = await ev(everyQuestion); assert.deepEqual(r[1], []); assert.equal(r[0], 587);
  // after a win the class may ask for the monster's other tricks: each time a new question, and the win stays
  assert.deepEqual(await ev(() => { setLevel(5); S.open.coc = true; wayOf('coc').hand = { M05: true }; S.met = {}; delete nodeOf('coc', 'M05').run; D.lesson('coc', 'M05'); const seen = []; for (let i = 0; i < 9; i++) { if (runOf().r.s === 'meet') D.lstart(); const { q, r } = runOf(); seen.push(q.ask); r.pick = q.k; D.llock(); beaten(runOf().r) ? D.ldone('more') : D.lnew(); } return [new Set(seen).size, S.view, S.ways.coc.n.M05.s]; }), [9, 'lesson', 'ok']);
  // the page before the fight: every trap of this monster on this island, one at a time; then the fight: three hearts, lost, other questions; XP for some and for all, taken back with the answer
  await ev(() => { S.met = {}; S.ledger = []; wayOf('coc').hand = { M09: true }; delete nodeOf('coc', 'M09').run; D.lesson('coc', 'M09'); }); const traps = await ev(() => trapsOf('M09', 'TFNG', 5).length); assert.equal(traps, 4); assert(await pg.$('.arrive .foe .pup')); await ev(() => draw()); assert(!await pg.$('.arrive.run'), 'the entrance plays once'); for (let i = 0; i < traps; i++) await click('ltip:' + i); assert.equal(await pg.$('[data-a^="ltip:4"]'), null); assert(!await pg.$('[data-a=llock]')); await click('lstart');
  const say = good => ev(good => { const { q, r } = runOf(); r.pick = good ? q.k : (q.k + 1) % 3; D.llock(); return [runOf().r.hits, runOf().r.hp, r.i]; }, good), xp = () => ev(() => [0, 1, 2].map(i => LEARN.total(S.ledger, S.cls.st[i].id)));
  const a1 = await say(true); assert.deepEqual(a1.slice(0, 2), [1, 3]); await click('hxp'); assert(await ev(() => document.querySelector('[data-a="hxpgive:5"]').disabled)); const ids = await ev(() => S.cls.st.slice(0, 2).map(s => s.id)); for (const i of ids) await click('hxpwho:' + i); await click('hxpgive:5'); assert.deepEqual(await xp(), [5, 5, 0]); await click('hxp'); await click('hxpwho:all'); await click('hxpgive:10'); assert.deepEqual(await xp(), [15, 15, 10]);
  await click('lagain'); assert.deepEqual(await xp(), [0, 0, 0]); assert.deepEqual(await ev(() => [runOf().r.hits, runOf().r.hp]), [0, 3]); await say(true); const first = [a1[2]];
  for (const hp of [2, 1, 0]) { await click('lnew'); const x = await say(false); assert.equal(x[1], hp); assert(!first.includes(x[2])); first.push(x[2]); } assert(!await pg.$('[data-a=lnew]') && !await pg.$('[data-a="ldone:next"]')); await pg.reload(); await ev(() => { S.mute = true; }); await click('lretry'); assert.deepEqual(await ev(() => [runOf().r.s, runOf().r.hits, runOf().r.hp]), ['meet', 0, 3]); await click('lstart'); assert(!first.includes(await ev(() => runOf().r.i)), 'a question not asked yet comes first'); assert.equal(await ev(beat), 3);
  // a run from an older save, on a question that is no longer asked
  assert.equal(await ev(() => { setLevel(5); S.open.coc = true; const w = wayOf('coc'); w.hand = { M05: true }; w.n.M05 = { s: 'on', run: { mode: 'play', key: 'M05@5~TFNG', i: '2', who: 0 } }; D.lesson('coc', 'M05'); return [S.view, nodeOf('coc', 'M05').run.key, runOf().r.hp].join(); }), 'lesson,M05@5~TFNG,3');
  // start again and take back, with a fight still open
  await ev(() => { window.MEET = 1; wayOf('coc').weapon = 'temp'; D.go('prep', 'coc'); D.mode('team'); D.start('coc'); }); assert(await pg.$('.arrive.big [data-a=bgo]')); assert(await ev(() => document.querySelector('#ctl').hidden)); await click('unmeet'); assert.deepEqual(await ev(() => [S.view, S.battle]), ['prep', null]); await ev(() => D.start('coc')); await click('bgo'); assert(await pg.$('.duel .bossbox')); await ev(() => { window.MEET = 0; S.battle = null; });
  await ev(() => { S.beaten = { sau: true }; wayOf('sau').n = { M22: { s: 'ok' } }; S.cls.st[0].xp0 = 500; wayOf('coc').weapon = 'temp'; D.go('prep', 'coc'); D.mode('team'); D.start('coc'); D.go('title'); });
  await click('go:level'); await click('diff:4'); await click('diff:4:1'); assert.deepEqual(await ev(() => [S.level, S.battle, S.view]), [4, null, 'map']);
  await click('go:level'); await click('restart:5'); await click('restartok'); assert.deepEqual(await ev(() => [S.level, !!S.beaten.sau, Object.keys(S.ways.sau?.n || {}).length, S.cls.st[0].xp0, S.view]), [5, false, 0, 500, 'map']);
  const paid = await ev(() => { const g = () => pay('lesson', 'sau', 'M22', teamsNow(), 10, 'x').length; return [g(), g()]; }); assert(paid[0] > 0 && paid[1] === 0);
  await pg.reload(); assert.equal(await ev(() => !!S.back[5]), true); await ev(() => D.go('level')); await click('lvback:5'); await click('lvback:5'); assert.deepEqual(await ev(() => [S.beaten.sau, S.ways.sau.n.M22.s, !!S.back[5]]), [true, 'ok', false]);
  // a way back everywhere
  for (const v of ['map', 'hall', 'heroes', 'reads', 'codex', 'roster', 'level']) assert(await ev(v => { D.go(v); return !!document.querySelector('.top .bk'); }, v), v);
  await ev(() => D.go('map')); await click('go:title'); assert.equal(await ev(() => S.view), 'title');
  // the teacher opens the stages
  await ev(() => { S.open = {}; S.beaten = {}; S.ways = {}; D.go('map'); }); const open = () => ev(() => ORDER.filter(b => isOpen(b.id)).map(b => b.id).join());
  assert.equal(await open(), 'sau'); await click('stages'); await click('gv:1'); assert.equal(await open(), 'sau'); await ev(() => { S.beaten.sau = true; draw(); }); assert.equal(await open(), 'sau');
  await click('unlock:kynhong'); assert.equal(await open(), 'sau,kynhong'); await click('relock:kynhong'); assert.equal(await open(), 'sau'); await click('stall:0'); await click('gv:0'); assert.equal(await open(), 'sau,nhen');
  await click('gv:1'); await click('stall:1'); assert.equal(await ev(() => ORDER.filter(b => inPlay(b.id)).every(b => isOpen(b.id))), true); await click('close');
  // the hint comes up when all answers are locked and names its owner
  await ev(() => { wayOf('sau').weapon = 'temp'; D.go('prep', 'sau'); D.mode('team'); D.start('sau'); S.battle.rec[0].done = true; S.battle.rec[0].bonus = [{ k: 'hint', who: 1 }]; D.jump(1); });
  assert(await ev(() => { const { b, d } = cur(); return R.hand(b, d, 1).includes('hint'); })); await ev(() => D.open());
  const tip = () => ev(() => [...document.querySelectorAll('.tip')].map(e => e.innerText).join()); assert.equal(await tip(), ''); await ev(() => { D.lkall(); D.lock(); }); assert.match(await tip(), /Đội 2\s+được đổi đáp án/); await ev(() => D.reveal()); assert.equal(await tip(), '');
  // a new rank is shown once
  const rising = () => ev(() => document.querySelectorAll('.soonup').length); await ev(() => { S.battle = null; S.cls.st.forEach((s, i) => { s.xp0 = i < 3 ? 500 : 0; s.rs = 0; }); S.ledger = []; xpSig = ''; D.go('heroes'); }); assert.equal(await rising(), 3);
  await pg.waitForSelector('.upsay'); await pg.waitForFunction(() => !document.querySelector('.soonup'), null, { timeout: 9000 }); assert.equal(await ev(() => document.querySelector('.heroes .rank').textContent), 'B');
  await ev(() => { D.go('map'); D.go('heroes'); }); assert.equal(await rising(), 0); await pg.reload(); await ev(() => D.go('heroes')); assert.equal(await rising(), 0);
  await br.close(); console.log(bad.length ? bad.join('\n') : 'ok'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.message.slice(0, 1500)); process.exit(1); });
