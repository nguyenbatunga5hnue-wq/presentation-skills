/* Opens the screens that are not a lesson or a fight (map, hall, collection, class list) and fails on any page error or a button outside the screen. Every road is in smoke-every.js, fights in smoke-fight.js.
   Usage: node smoke.js [folder for pictures, or -] */
const { chromium } = require('playwright'), path = require('path'), out = process.argv[2] === '-' ? '' : process.argv[2];
(async () => {
  const br = await chromium.launch(), page = await br.newPage({ viewport: { width: 1280, height: 720 } }), bad = [];
  page.on('pageerror', e => bad.push(e.message)); page.on('requestfailed', r => /^file/.test(r.url()) && bad.push('missing ' + r.url()));
  await page.goto('file://' + path.join(__dirname, 'index.html'), { waitUntil: 'load' }); await page.evaluate(l => { S.level = l; }, 7);
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  const act = a => page.evaluate(a => { const [k, ...x] = a.split(':'); D[k](...x); }, a);
  const see = async (name, ...acts) => {
    for (const a of acts) await act(a); await page.waitForTimeout(out ? 1000 : 60);
    const over = await page.evaluate(() => (document.querySelectorAll('.sheet').forEach(e => e.getAnimations().forEach(a => a.finish())), [...document.querySelectorAll('#view button:not(.node):not(.zone):not(.aslist button), #ctl button, #ov button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721); }).map(b => b.dataset.a)));
    if (over.length) bad.push(`${name}: outside the screen: ${over}`); if (out) await page.screenshot({ path: path.join(out, name + '.png') });
  };
  {
  await see('title', 'go:title'); await see('level', 'go:level'); await page.evaluate(() => { S.level = null; S.battle = { saved: false }; D.go('map'); }); if (await page.evaluate(() => S.view) !== 'level') bad.push('the difficulty should be asked before the map'); await see('easy', 'diff:4'); await page.evaluate(() => { S.battle = null; }); if (await page.evaluate(() => ORDER.filter(b => inPlay(b.id)).length) !== 7) bad.push('easy: wrong bosses'); await page.evaluate(() => { S.beaten.sau = true; }); await see('hard', 'go:level', 'diff:7'); if (await page.evaluate(() => S.beaten.sau)) bad.push('each difficulty keeps its own progress'); await act('diff:4'); if (!await page.evaluate(() => S.beaten.sau)) bad.push('the progress of a difficulty is lost'); await act('diff:7'); await see('pictures', 'go:assets:weapon'); await see('map', 'go:map'); const s = await page.evaluate(() => S.cls.st[0].id);
  await see('zone', 'zone:rung'); await see('card', 'node:sau'); await see('locked', 'node:coc'); await see('student', 'go:map:' + s); await see('look', 'look:' + s); await see('hall', 'close', 'go:hall');
  for (const r of await page.evaluate(() => W.rooms.map(r => [r.id, r.teach.length, r.quiz.length]))) { await see('room', 'room:' + r[0], 'rstep:0'); await see('quiz', 'rstep:' + r[1]); await see('gift', 'rstep:' + (r[1] + r[2])); }
  for (const t of ['boss', 'weapon', 'bonus', 'hero']) await see('codex-' + t, 'go:codex:' + t);
  await see('roster', 'go:roster'); await see('table', 'table'); await see('edit', 'edit'); await act('close');
  }
  await br.close(); if (bad.length) { console.error([...new Set(bad)].join('\n')); process.exit(1); } console.log('all screens ok');
})();
