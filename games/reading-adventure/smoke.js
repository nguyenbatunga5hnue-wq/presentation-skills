/* Plays through every screen in a real browser and fails on any page error.
   Usage: node smoke.js [folder for pictures]. Needs content/packs.js, art/map/painting.webp and img/fog-*.webp from the project files. */
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2];
(async () => {
  const br = await chromium.launch(), page = await br.newPage({ viewport: { width: 1280, height: 720 } }), bad = [];
  page.on('pageerror', e => bad.push(e.message)); page.on('requestfailed', r => /^file/.test(r.url()) && bad.push('missing ' + r.url()));
  await page.goto('file://' + path.join(__dirname, 'index.html'), { waitUntil: 'load' });
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  const act = a => page.evaluate(a => { const [k, ...x] = a.split(':'); D[k](...x); }, a);
  const see = async (name, ...acts) => {
    for (const a of acts) await act(a); await page.waitForTimeout(out ? 1100 : 60);
    const over = await page.evaluate(() => [...document.querySelectorAll('#view button:not(.node):not(.zone):not(.aslist button), #ctl button, #ov button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721); }).map(b => b.dataset.a));
    if (over.length) bad.push(`${name}: outside the screen: ${over}`); if (out) await page.screenshot({ path: path.join(out, name + '.png') });
  };
  await see('title', 'go:title'); await see('pictures', 'go:assets:weapon'); await see('map', 'go:map'); const s = await page.evaluate(() => S.cls.st[0].id);
  await see('zone', 'zone:rung'); await see('card', 'node:sau'); await see('locked', 'node:coc'); await see('student', 'go:map:' + s); await see('look', 'look:' + s); await see('hall', 'close', 'go:hall');
  for (const r of await page.evaluate(() => W.rooms.map(r => [r.id, r.teach.length, r.quiz.length]))) { await see('room', 'room:' + r[0], 'rstep:0'); await see('quiz', 'rstep:' + r[1]); await see('gift', 'rstep:' + (r[1] + r[2])); }
  for (const t of ['boss', 'weapon', 'hero']) await see('codex-' + t, 'go:codex:' + t);
  await see('roster', 'go:roster'); await see('table', 'table'); await see('edit', 'edit'); await act('close');
  for (const b of await page.evaluate(() => W.bosses.filter(b => b.pack).map(b => b.id))) {
    await see('road-' + b, 'go:crusade:' + b); await see('tent-' + b, 'door:tent'); await see('foes-' + b, 'tdone'); await page.evaluate(b => { run(b).mon = [1, 1, 1, 1]; run(b).chest = true; }, b);
    await see('chest-' + b, 'go:chest:' + b); await see('prep-' + b, 'go:prep:' + b); await see('fight-' + b, 'start:' + b);
    await page.evaluate(() => { const b = S.battle, w = cur().p.predator; b.mode === 'team' ? b.teams.forEach((_, k) => D.twep(k, w)) : D.wep(w); });
    await see('mark-' + b, 'reveal'); await see('hit-' + b, 'strike'); await see('explain-' + b, 'explain'); await act('close'); await see('result-' + b, 'finish');
    await page.evaluate(() => { S.battle.saved = true; }); await act('leave');
  }
  await br.close(); if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); } console.log('all screens ok');
})();
