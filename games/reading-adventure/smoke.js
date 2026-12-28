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
    const answer = right => page.evaluate(right => { const id = S.arg, z = questOf(id); z.list.forEach((q, i) => { const a = packOf(id).quests[q].a; D.side(i < right ? a : a ? 0 : 1); D.nextside(); }); return hasWeapon(id); }, right);
    await act('go:prep:' + b); await see('unlock-' + b); if (await page.evaluate(() => S.view) !== 'unlock') bad.push(b + ': the fight opens without the weapon');
    await see('tent-' + b, 'go:tent:' + b); await see('side-' + b, 'go:unlock:' + b, 'quest'); await see('side2-' + b, 'side:0'); await act('unside');
    const first = await page.evaluate(id => questOf(id).list.join(), b); if (await answer(2)) bad.push(b + ': two right should not unlock'); await see('failed-' + b); await act('quest:again');
    if (await page.evaluate(id => questOf(id).list.join(), b) === first) bad.push(b + ': the retry brought the same questions'); if (!await answer(3)) bad.push(b + ': three right should unlock'); await see('gift-' + b);
    for (const m of await Promise.resolve(['solo', 'team', 'versus'])) {
      const n = `${b}-${m}-`; if (part && part !== b + '-' + m) continue; await see(n + '0prep', 'go:prep:' + b, 'mode:' + m);
      await see(n + '2start', 'start:' + b); await see(n + '3star', 'star:0'); await see(n + '4ask', 'open'); await see(n + '4zoom', 'zoom:3', 'zoom:3'); if (!await page.evaluate(() => { const q = $('.qs').getBoundingClientRect(), p = $('.sheet .paper').getBoundingClientRect(); return q.bottom <= p.bottom + 1; })) bad.push(n + ': the question leaves the sheet when the reading is enlarged'); await act('zoom:-6');
      await page.evaluate(() => { Math.random = () => .9; T.left = 0; paintT(); }); await see(n + '5zero'); await see(n + '6late', 'late'); await see(n + '7mark', 'open', 'reveal');
      const wrong = k => page.evaluate(k => { const { b } = cur(); if (b.mode === 'solo') b.present.slice(0, k).forEach(D.who); else b.teams.forEach((_, i) => i * 6 < k && D.role(i)); }, k);
      await see(n + '8hit', 'strike'); await see(n + '9next', 'next', 'open', 'reveal'); await wrong(15); await see(n + 'a-wrong'); await page.evaluate(() => ['heal', 'guard'].forEach(k => S.battle.rec[S.battle.i].bonus.push({ k, who: S.battle.mode === 'solo' ? S.battle.present[0] : 3 }))); await act('pickm:bonus'); await act('pickm:bonus'); await see(n + 'b-pending', 'strike');
      await page.evaluate(() => { Math.random = () => .1; }); await see(n + 'c-heal', 'counter'); await see(n + 'd-explain', 'explain'); await act('close');
      await act('next'); await act('skip'); await act('skip');
      for (let i = 0; i < 3; i++) { await act('open'); await act('reveal'); if (m === 'solo' && i < 2) await wrong(7); await act('strike'); if (i < 2) await act('next'); }
      const end = await page.evaluate(() => { const { d, b } = cur(); return { left: d.left, over: d.over, final: !!document.querySelector('[data-a=final]') }; }); if (end.left || !end.over || !end.final) bad.push(n + 'end: ' + JSON.stringify(end));
      await see(n + 'e-weak'); await see(n + 'f-final', 'final'); await see(n + 'g-result', 'finish'); await page.evaluate(() => { S.battle.saved = true; }); await act('leave');
    }
  }
  await br.close(); if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); } console.log('all screens ok');
})();
