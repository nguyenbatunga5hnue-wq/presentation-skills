/* A team question step by step (alone, talk, lock), quick teaching, "Tự làm" after a fight, and the printed passage. All names are invented.
   Usage: node smoke-class-round.js [folder for pictures, or -] [part]. The parts can run side by side: steps, quick, probe4, probe5, probe7, print; without one, everything runs. Same private files as smoke.js. */
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 }, acceptDownloads: true }), bad = [], out = process.argv[2] === '-' ? '' : process.argv[2], part = process.argv[3], on = k => !part || part === k; pg.on('pageerror', e => bad.push(e.message)); pg.setDefaultTimeout(8000);
  await pg.goto('file://' + require('path').join(__dirname, 'index.html')); const ev = (f, x) => pg.evaluate(f, x), click = a => pg.click(`[data-a="${a}"]`);
  const shot = async (n, ms = 700) => {
    if (out) { await pg.waitForTimeout(ms); await pg.screenshot({ path: `${out}/${n}.png` }); }
    const o = await ev(() => (document.querySelectorAll('.sheet').forEach(e => e.getAnimations().forEach(a => a.finish())), [...document.querySelectorAll('#view button:not(.node):not(.zone),.side,.probe .panel,.pgrid,.qgrid,.probe .psg,.pqs,.answers em')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) || b.matches('.pgrid,.qgrid,.side,.psg,.pqs') && b.scrollHeight > b.clientHeight + 2 || b.matches('.answers button') && b.scrollWidth > b.clientWidth + 3; }).map(b => b.dataset.a || b.className))); if (o.length) bad.push(n + ' overflow ' + o);
  };
  await ev(() => { S.level = 7; S.cls.name = 'Lớp thử'; S.cls.st = Array.from({ length: 30 }, (_, i) => ({ ...newStudent(['Nguyễn Minh Khuê', 'Trần Bảo Châu', 'Lê Hoàng Phương', 'Phạm Gia Nghĩa', 'Vũ Thị Thương'][i % 5] + ' ' + 'ABCDEFGHIJ'[i % 10], i), id: 't' + i })); });
  // the steps of a team question
  const fight = async (id, mode) => { await ev(([id, mode]) => { arm(id, true); D.go('prep', id); D.mode(mode); }, [id, mode]); if (id === 'coc') await shot('prep-' + mode); await ev(id => D.start(id), id); await click('open'); };
  if (on('steps')) {
  for (const id of ['coc', 'kynhong', 'sau']) for (const mode of ['team', 'versus']) {
    await fight(id, mode); const n = `${id}-${mode}`; assert.deepEqual(await ev(() => [cur().r.step, !!cur().r.call, document.querySelectorAll('.answers').length]), ['alone', false, 0]); await shot(n + '-1alone');
    if (mode === 'team') { await ev(() => D.pp()); await pg.waitForTimeout(300); } await click('talk'); assert.deepEqual(await ev(() => [cur().r.step, T.full, T.run, !!cur().r.call]), ['talk', 30, mode === 'team', false]); await shot(n + '-2talk');
    if (id === 'sau') await pg.locator('.ansin').first().fill('iron'); else await ev(() => D.head(cur().q.a)); await click('lock'); const c = await ev(() => cur().r.call); assert.equal(c.length, await ev(() => S.battle.teams.length)); assert(await ev(() => cur().r.call.every((id, k) => Object.values(S.battle.teams[k].ids).flat().includes(id)))); await shot(n + '-3lock');
    await click('recall:0'); assert.notEqual(await ev(() => cur().r.call[0]), c[0]); await click('fixans'); assert.equal(await ev(() => cur().r.step), 'talk'); await click('lock'); await click('reveal'); await shot(n + '-4mark'); assert.equal(await ev(() => document.querySelectorAll('.troll .who').length), c.length);
    await click('strike'); await ev(() => showing && D.rush());
  }
  // the one who explains changes from question to question until everybody has spoken
  await fight('coc', 'team'); const seen = new Set(), size = await ev(() => Object.values(S.battle.teams[0].ids).flat().length), qn = await ev(() => S.battle.rec.length);
  for (let i = 0; i < Math.min(size, qn); i++) { await ev(() => { D.lock(); D.reveal(); S.battle.rec[S.battle.i].done = true; }); seen.add(await ev(() => cur().r.call[0])); if (i < qn - 1) await ev(i => { D.jump(i); D.open(); }, i + 1); } assert.equal(seen.size, Math.min(size, qn));
  }
  // quick teaching: one panel for the answers, a short show, and no monsters before a boss that has fallen
  if (on('quick')) {
  await ev(() => { D.go('map'); }); await shot('map'); await click('quick'); assert.equal(await ev(() => S.quick), true); await shot('map-quick');
  for (const id of ['coc', 'kynhong', 'sau', 'bachtuoc']) {
    await fight(id, 'team'); await click('talk'); await shot('quick-' + id); if (id === 'sau') await pg.locator('.qgrid .ansin').nth(1).fill('x'); else { const a = await ev(() => cur().q.a.split(',')); for (const k of a) { await click(`put:2:${k}`); await click(`put:0:${k}`); } assert.deepEqual(await ev(() => [cur().r.ans[0], cur().r.ans[1], cur().r.ans[2]]), [a.join(','), '', a.join(',')]); }
    await click('reveal'); assert(await ev(() => cur().r.call.length)); await ev(() => { Math.random = () => .5; }); const t0 = Date.now(); await click('strike'); await pg.waitForFunction(() => !showing && !cur().d.pending, null, { timeout: 15000 }); const ms = Date.now() - t0; console.log(id, 'show', ms, 'ms'); assert(ms < 7000);
  }
  await ev(() => { D.go('map'); S.beaten = { sau: true }; S.arms = {}; S.run = {}; D.go('unlock', 'sau'); }); assert.equal(await ev(() => S.view), 'prep'); await ev(() => { S.arms = {}; D.go('unlock', 'coc'); }); assert.equal(await ev(() => S.view), 'unlock'); await ev(() => { D.go('map'); D.quick(); S.arms = {}; D.go('unlock', 'sau'); }); assert.equal(await ev(() => S.view), 'unlock');
  }
  // "Tự làm" for every kind at every difficulty
  for (const lv of [4, 5, 7].filter(l => on('probe' + l))) for (const id of Object.keys(await ev(lv => window.CHECKS[lv], lv))) {
    await ev(([lv, id]) => { S.level = lv; S.probed = {}; arm(id, true); D.go('prep', id); D.mode(lv === 5 ? 'team' : 'solo'); D.start(id); S.battle.rec.forEach(r => { r.done = true; r.shield = 'fail'; }); S.battle.fin = true; S.battle.phase = 'hit'; D.go('result'); D.commit(); D.go('recap'); }, [lv, id]); if (id === 'sau') await shot('recap');
    await click('probe'); const n = `probe-${lv}-${id}`; assert.equal(await ev(() => S.battle.probe.k), `${lv}~${id}`); assert.equal(await ev(() => document.querySelectorAll('.probe mark.on,.probe .ok,.pgrid').length), 0); await shot(n); await click('pshow:1'); assert(await ev(() => document.querySelectorAll('.probe mark.on').length > 0)); await shot(n + '-open'); assert(await ev(() => parseInt($('.probe .paper').style.getPropertyValue('--fs')) >= 20));
    await click('pshow:2'); await click('pmark:t0:1'); await click('poff:t2'); await shot(n + '-marks'); const was = await ev(() => [S.cls.st[0], S.cls.st[1], S.cls.st[2]].map(s => JSON.stringify([s.alone, s.rec, xpOf(s)]))), q = await ev(() => probePack(S.battle.probe.k).questions.length); await click('psave');
    const now = await ev(id => S.cls.st.slice(0, 3).map(s => (s.alone || {})[id]), id), before = was.map(x => (JSON.parse(x)[0] || {})[id] || [0, 0]); assert.deepEqual(now[0], [before[0][0] + q - 1, before[0][1] + q]); assert.deepEqual(now[1], [before[1][0] + q, before[1][1] + q]); assert.equal(now[2], undefined); assert.deepEqual(await ev(() => S.cls.st.slice(0, 3).map(s => JSON.stringify([s.rec, xpOf(s)]))), was.map(x => JSON.stringify(JSON.parse(x).slice(1)))); await ev(() => D.psave()); assert.deepEqual(await ev(id => S.cls.st[0].alone[id], id), now[0]);
  }
  if (on('probe7')) {
  await ev(() => D.go('student', 't0')); await shot('student'); await ev(() => { D.go('roster'); D.table(); }); await shot('table');
  // a lord takes the kind that went worst; every text can be reached; the next fight starts with another text
  await ev(() => { S.level = 7; S.beaten = {}; arm('dao', true); D.go('prep', 'dao'); D.mode('solo'); D.start('dao'); const { p } = cur(); S.battle.rec.forEach((r, i) => { r.done = true; r.shield = 'fail'; if (p.questions[i].t === 'features') r.wrong = [...S.battle.present]; }); S.battle.fin = true; D.go('result'); D.commit(); D.go('recap'); D.probe(); }); assert.match(await ev(() => S.battle.probe.k), /~cao$/); await click('pother'); assert.match(await ev(() => S.battle.probe.k), /~cao$/); await pg.reload(); assert.equal(await ev(() => S.view), 'probe');
  }
  // the printed passage
  if (on('print')) {
  await ev(() => { S.level = 7; D.go('map'); D.node('sau'); }); await shot('card', 900);
  for (const id of ['sau', 'kynhong', 'final']) { const [d] = await Promise.all([pg.waitForEvent('download'), ev(id => D.sheets(id), id)]); const f = `${out || require('os').tmpdir()}/sheet-${id}.pdf`; await d.saveAs(f); assert.match(d.suggestedFilename(), /^phieu-[a-z0-9-]+\.pdf$/); assert.equal(fs.readFileSync(f).subarray(0, 5).toString(), '%PDF-'); await pg.waitForFunction(() => !printing); }
  }
  await br.close(); console.log(bad.length ? [...new Set(bad)].join('\n') : 'ok'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.stack.slice(0, 1500)); process.exit(1); });
