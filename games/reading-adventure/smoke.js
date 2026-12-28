/* Plays through every screen in a real browser and fails on any page error.
   Usage: node smoke.js [folder for pictures, or -] [part]. Parts can run side by side: screens, and sau or kynhong with -solo, -team or -versus; without one, everything runs. Needs content/packs.js, art/map/painting.webp and img/fog-*.webp from the project files. */
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2] === '-' ? '' : process.argv[2], part = process.argv[3];
(async () => {
  const br = await chromium.launch(), page = await br.newPage({ viewport: { width: 1280, height: 720 } }), bad = [];
  page.on('pageerror', e => bad.push(e.message)); page.on('requestfailed', r => /^file/.test(r.url()) && bad.push('missing ' + r.url()));
  await page.goto('file://' + path.join(__dirname, 'index.html'), { waitUntil: 'load' });
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  const act = a => page.evaluate(a => { const [k, ...x] = a.split(':'); D[k](...x); }, a);
  const see = async (name, ...acts) => {
    for (const a of acts) await act(a); await page.waitForTimeout(out ? 1000 : 60);
    const over = await page.evaluate(() => (document.querySelectorAll('.sheet').forEach(e => e.getAnimations().forEach(a => a.finish())), [...document.querySelectorAll('#view button:not(.node):not(.zone):not(.aslist button), #ctl button, #ov button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721); }).map(b => b.dataset.a)));
    if (over.length) bad.push(`${name}: outside the screen: ${over}`); if (out) await page.screenshot({ path: path.join(out, name + '.png') });
  };
  if (!part || part === 'screens') {
  await see('title', 'go:title'); await see('pictures', 'go:assets:weapon'); await see('map', 'go:map'); const s = await page.evaluate(() => S.cls.st[0].id);
  await see('zone', 'zone:rung'); await see('card', 'node:sau'); await see('locked', 'node:coc'); await see('student', 'go:map:' + s); await see('look', 'look:' + s); await see('hall', 'close', 'go:hall');
  for (const r of await page.evaluate(() => W.rooms.map(r => [r.id, r.teach.length, r.quiz.length]))) { await see('room', 'room:' + r[0], 'rstep:0'); await see('quiz', 'rstep:' + r[1]); await see('gift', 'rstep:' + (r[1] + r[2])); }
  for (const t of ['boss', 'weapon', 'hero']) await see('codex-' + t, 'go:codex:' + t);
  await see('roster', 'go:roster'); await see('table', 'table'); await see('edit', 'edit'); await act('close');
  }
  /* every boss with a reading, in every mode it offers: a full fight with right, wrong, late, starred and skipped questions */
  for (const b of await page.evaluate(() => W.bosses.filter(b => b.pack).map(b => b.id))) {
    if (part && part !== 'screens' && !part.startsWith(b)) continue;
    /* the weapon: no way in without it, a failed try brings other questions, three right unlock it */
    const answer = right => page.evaluate(right => { const id = S.arg, z = questOf(id), a = packOf(id).quests[z.foes[z.n].q].a; D.side(right ? a : a ? 0 : 1); }, right), left = () => page.evaluate(id => (questOf(id) || { foes: [] }).foes.filter(x => !x.down).length, b);
    if (await page.evaluate(b => { const p = packOf(b); return p.questions.some(q => !p.passage[q.sec].some(t => t.includes(q.hl))) || Object.keys(p.passage).some(k => !p.focus[k].length || p.focus[k].some(x => !p.passage[k].some(t => t.includes(x)))); }, b)) bad.push(b + ': words to light up are not in the passage');
    /* a save from before (weapon already in the collection) must not open the way */
    await page.evaluate(b => { S.weps[weaponOf(b)] = true; }, b); await act('start:' + b).catch(() => { }); await act('go:prep:' + b); await see('unlock-' + b); if (await page.evaluate(() => S.view) !== 'unlock') bad.push(b + ': the fight opens without the weapon');
    await page.waitForTimeout(out ? 1000 : 0); await see('intro-boss-' + b); if (out) { await page.waitForTimeout(2800); await see('intro-hunter-' + b); await page.waitForTimeout(6500); await see('intro-end-' + b); } await see('intro-skip-' + b, 'replay', 'skipintro');
    await see('tent-' + b, 'go:tent:' + b); await see('side-' + b, 'go:unlock:' + b, 'quest'); await answer(false); await page.waitForTimeout(out ? 600 : 0); await see('bite-' + b); await act('nextside'); if (await left() !== 4) bad.push(b + ': a wrong answer should leave the monster standing');
    for (let i = 4; i; i--) { await answer(true); if (i === 4 && out) await page.waitForTimeout(550); if (i === 4) { await page.screenshot({ path: out ? path.join(out, 'kill-' + b + '.png') : '/dev/null', type: 'png' }).catch(() => { }); await see('slain-' + b); await act('unside'); await answer(true); } if (await page.evaluate(b => hasWeapon(b), b)) bad.push(b + ': unlocked too early'); await act('nextside'); }
    if (!await page.evaluate(b => hasWeapon(b), b)) bad.push(b + ': four monsters down should unlock'); await see('awake1-' + b); await page.waitForTimeout(out ? 300 : 0); await see('awake2-' + b); if (out) await page.waitForTimeout(2500); await see('awake3-' + b);
    for (const m of await Promise.resolve(['solo', 'team', 'versus'])) {
      const n = `${b}-${m}-`; if (part && part !== b + '-' + m) continue; await page.evaluate(b => arm(b, true), b); await see(n + '0prep', 'go:prep:' + b, 'mode:' + m);
      await see(n + '2start', 'start:' + b); await see(n + '3star', 'star:0'); await see(n + '4ask', 'open');
      /* the weapon's power: once, then only a recharge bonus gives it back */
      const canUse = () => page.evaluate(() => R.specialsLeft(cur().b, cur().grp ? 1 : 0)); await act('power:' + (m === 'solo' ? 0 : 1)); if (out) { await page.waitForTimeout(300); await page.screenshot({ path: path.join(out, n + '4cast.png') }); } await see(n + '4power'); if (await canUse() !== 0) bad.push(n + ': the power can be used twice'); await act('lens'); await act('lens');
      /* answers entered by the teacher: a right one written loosely, a wrong one, and for teams one left empty */
      const enter = list => page.evaluate(list => { const { p, q, b } = cur(); list.forEach((ok, i) => { if (ok === null) return; const v = p.headings ? ok ? q.a : Object.keys(p.headings).find(k => k !== q.a) : ok ? ` ${q.a.toUpperCase()}. ` : 'wrongword'; if (p.headings) { if (b.mode !== 'solo') D.turn(i); D.head(v); } else { const e = document.querySelectorAll('.ansin')[i]; e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } }); }, list);
      const marks = () => page.evaluate(() => { const { b, r } = cur(); return b.mode === 'solo' ? r.wrong.length : r.res.map(x => x.t).join(''); }), want = async (w, t) => { const g = await marks(); if (g !== w) bad.push(`${n}: ${t}: ${g}`); };
      await enter(m === 'solo' ? [false] : [true, false, true, null]); await see(n + '4typed'); await see(n + '4checked', 'reveal'); await want(m === 'solo' ? 20 : '1010', 'entered answers are marked wrongly'); await act('back');
      await page.evaluate(() => { const { r, b } = cur(); r.ans = b.mode === 'solo' ? '' : b.teams.map(() => ''); draw(); }); await enter(m === 'solo' ? [true] : [true, true, true, true]); await act('reveal'); await want(m === 'solo' ? 0 : '1111', 'right answers are marked wrongly'); await act('back'); await see(n + '4zoom', 'zoom:3', 'zoom:3'); if (!await page.evaluate(() => { const q = $('.qs').getBoundingClientRect(), p = $('.sheet .paper').getBoundingClientRect(); return q.bottom <= p.bottom + 1; })) bad.push(n + ': the question leaves the sheet when the reading is enlarged'); await act('zoom:-6');
      await page.evaluate(() => { Math.random = () => .9; T.left = 0; paintT(); }); await see(n + '5zero'); await see(n + '6late', 'late'); await see(n + '7mark', 'open', 'reveal');
      const wrong = k => page.evaluate(k => { const { b } = cur(); if (b.mode === 'solo') b.present.slice(0, k).forEach(D.who); else b.teams.forEach((_, i) => i * 6 < k && D.role(i)); }, k);
      await see(n + '8hit', 'strike'); if (m !== 'solo') for (const [k, v] of [['dodge', .1], ['shield', .2]]) { await act('undo'); await page.evaluate(v => { S.battle.rec[S.battle.i].def = null; Math.random = () => v; }, v); await see(n + '8' + k, 'strike'); if (await page.evaluate(() => cur().d.per[S.battle.i][0].def) !== k) bad.push(n + ': no ' + k); } await see(n + '9next', 'next', 'open', 'reveal'); await wrong(15); await see(n + 'a-wrong'); await page.evaluate(() => ['heal', 'guard'].forEach(k => S.battle.rec[S.battle.i].bonus.push({ k, who: S.battle.mode === 'solo' ? S.battle.present[0] : 3 }))); await act('pickm:bonus'); await act('pickm:bonus'); await see(n + 'b-pending', 'strike');
      await page.evaluate(() => { Math.random = () => .1; }); if (!out) await page.waitForTimeout(3000); else await page.waitForFunction(() => !cur().d.pending, null, { timeout: 4000 }).catch(() => { }); if (await page.evaluate(() => cur().d.pending)) bad.push(n + ': the boss does not strike back by itself'); await page.waitForTimeout(out ? 0 : 0); await see(n + 'c-counter'); if (out) { await page.waitForTimeout(500); await page.screenshot({ path: path.join(out, n + 'c-counter2.png') }); } await see(n + 'd-explain', 'explain'); await act('close');
      await act('next'); await act('skip'); await act('skip');
      for (let i = 0; i < 3; i++) { await act('open'); await act('reveal'); if (m === 'solo' && i < 2) await wrong(7); await act('strike'); if (i < 2) await act('next'); }
      const end = await page.evaluate(() => { const { d, b } = cur(); return { left: d.left, over: d.over, final: !!document.querySelector('[data-a=final]') }; }); if (end.left || !end.over || !end.final) bad.push(n + 'end: ' + JSON.stringify(end));
      await see(n + 'e-weak'); await see(n + 'f-final', 'final'); await see(n + 'g-result', 'finish'); await page.evaluate(() => { S.battle.saved = true; }); await act('leave'); if (await page.evaluate(b => hasWeapon(b), b)) bad.push(n + ': the weapon should be put away after the fight');
    }
  }
  await br.close(); if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); } console.log('all screens ok');
})();
