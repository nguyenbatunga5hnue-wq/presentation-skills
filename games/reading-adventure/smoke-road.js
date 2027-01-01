/* One whole road, Matching Headings at Vừa, in the practice class: two small monsters, the guardian, the weapon, the boss, with the numbers of the pilot (data/pilot.json of the spec).
   No AI, no reading chosen beforehand. Usage: node smoke-road.js [folder for pictures] */
const { chromium } = require('playwright'), assert = require('assert'), beat = require('./smoke-beat.js');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } }), bad = process.bad = [], out = process.argv[2]; pg.on('pageerror', e => bad.push(e.message + (e.stack || '').split('\n').slice(1, 3).join(' '))); pg.on('request', r => /anthropic|claude\.ai/.test(r.url()) && bad.push('called ' + r.url()));
  const ev = (f, x) => pg.evaluate(f, x), click = a => pg.click(`[data-a="${a}"]`, { timeout: 5000 });
  const shot = async n => { await ev(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { } })); const o = await ev(() => { const s = document.querySelector('#stage').getBoundingClientRect(); return [...document.querySelectorAll('#view button,#ov button,#ctl button')].filter(b => { if (b.closest('.scroll,.rgrid,.wgrid,.npan,.lbody,.mrows,.panel,.aren') || b.matches('.world button')) return false; const r = b.getBoundingClientRect(); return r.width && (r.left < s.left - 1 || r.top < s.top - 1 || r.right > s.right + 1 || r.bottom > s.bottom + 1); }).map(b => b.dataset.a); }); if (o.length) bad.push(n + ' overflow ' + o); if (out) { await pg.waitForTimeout(700); await pg.screenshot({ path: `${out}/${n}.png` }); } };
  await pg.goto('file://' + require('path').join(__dirname, 'index.html')); await shot('0-title');
  const real = await ev(() => JSON.stringify([S.cls, S.ledger, S.ways, S.beaten])), rid = await ev(() => S.id);
  await ev(() => sandbox(5)); await ev(() => { if (S.level !== 5) D.diff(5); S.cls.st = S.cls.st.slice(0, 25); splitTeams(5, 'even'); }); assert.equal(await ev(() => S.cls.st.length), 25); await ev(() => { S.open.kynhong = true; D.go('map'); }); await shot('1-map');
  await ev(() => enter('route', 'kynhong')); await shot('2-route'); const road = await ev(() => roadOf('kynhong')); assert.equal(road.length, 3);
  const teams = await ev(() => teamsNow().map(t => t.all)); assert(teams.every(t => t.length === 5));
  const last = await ev(() => S.view); let first = true;
  for (const sk of road.slice(0, 2)) {
    if (first) { await click('rpick:kynhong:' + sk); await click(`lesson:kynhong:${sk}`); await shot('3-meet'); await click('lstart'); await shot('3-monster'); assert(await ev(() => document.querySelector('[data-a=llock]').disabled), 'nothing chosen, nothing to lock');
      assert(!await ev(() => /Gặp quái|Tự thử|Phân tích|Phản công|Điểm danh/.test(document.querySelector('#view').innerText)), 'no steps on screen'); assert(await ev(() => document.querySelector('.prey .pup').classList.contains('live')), 'the monster moves'); }
    assert.equal(await ev(() => runOf().sk), sk); const answer = async good => { const x = await ev(good => { const { q } = runOf(); return q.gap ? good ? q.a[0] : 'zzz' : good ? q.k : (q.k + 1) % q.o.length; }, good); typeof x === 'number' ? await click('lpick:' + x) : await pg.fill('[data-les]', x); await click('llock'); };
    if (first) { /* a wrong answer: the monster strikes back, another question comes; a press by mistake can be taken back */
      const q0 = await ev(() => runOf().r.i); await answer(false); assert.deepEqual(await ev(() => [runOf().r.ok, S.seenSk.length]), [false, 1]); await pg.waitForTimeout(700); await shot('4-bite'); await click('lagain'); assert.deepEqual(await ev(() => [runOf().r.lock, S.seenSk.length]), [false, 0]); await answer(false); await pg.reload(); assert.deepEqual(await ev(() => [S.view, runOf().r.lock, runOf().r.ok]), ['lesson', true, false], 'a reload comes back to the same fight'); await click('lnew'); assert.notEqual(await ev(() => runOf().r.i), q0); }
    if (!first) await click('lstart'); for (let i = 0; i < 2; i++) { await answer(true); await click('lnew'); } await answer(true); if (first) { await pg.waitForTimeout(700); await shot('5-kill'); await pg.waitForTimeout(2300); await shot('6-dead'); assert(await ev(() => !!document.querySelector('.slain'))); }
    if (sk === road[1]) await click('ldone'); else await click('ldone:next'); assert.equal(await ev(sk => S.ways.kynhong.n[sk].s, sk), 'ok'); first = false;
  }
  await shot('9-route-done'); assert.deepEqual(await ev(t => t.map(id => xpOf(st(id)) - (st(id).xp0 || 0)), [teams[0][0], teams[0][1]]), [22, 20]);
  /* a second time gives nothing */
  await ev(sk => { D.lesson('kynhong', sk, 'again'); }, road[0]); await ev(beat); await ev(() => D.ldone()); assert.equal(await ev(id => xpOf(st(id)) - (st(id).xp0 || 0), teams[0][1]), 20);
  await click('rpick:kynhong:' + road[2]); await shot('10-gate'); await click('gate:kynhong');
  const play = async (right, name, bonus) => {
    const n = await ev(() => S.battle.rec.length), T = 5; let left = right; await shot(name + '-intro'); await click('bgo');
    for (let i = 0; i < n; i++) {
      await click('open'); if (!i) await shot(name + '-ask'); await click('lkall'); await click('lock'); if (!i) await shot(name + '-lock'); assert(!await ev(() => document.querySelector('.keyn')), 'no key with one screen'); await click('reveal');
      const ok = i === n - 1 ? left : Math.min(T, left - Math.max(0, (n - 1 - i) * 0)); const now = Math.min(T, left); left -= now; for (let k = 0; k < T; k++) await click(`mk:${k}:${k < now ? 1 : 0}`); if (!i) await shot(name + '-mark'); await click('strike'); await ev(() => D.rush && showing && D.rush()); await pg.waitForTimeout(150); await ev(() => showing && D.rush()); if (!i) await shot(name + '-hit');
      if (i < n - 1) await click('next');
    }
    const d = await ev(() => { const { d } = cur(); return { c: d.c, n: d.n, B: d.B, win: d.win }; }); await shot(name + '-over'); return d;
  };
  const finish = async () => { for (let i = 0; i < 60 && !await ev(() => { const b = document.querySelector('[data-a=finish]'); if (b) { b.click(); return true; } const f = document.querySelector('[data-a=final]'); if (f) f.click(); else if (showing) D.rush(); return false; }); i++) await pg.waitForTimeout(100); };
  const g = await play(11, '11-guard'); assert.deepEqual([g.c, g.n, g.win], [11, 15, true]); await finish(); await ev(() => S.view === 'cheer' && D.go('result')); await shot('12-guard-result'); await click('commit'); await click('leave'); assert.equal(await ev(() => S.view), 'unlock'); await shot('13-awake'); await click('face:kynhong');
  assert.equal(await ev(() => S.view), 'prep'); await shot('14-prep'); await click('tune'); await shot('14-tune'); await click('close');
  /* the pilot boss: five questions by hand */
  await ev(() => { window.PILOT = { ...packOf('kynhong') }; PILOT.questions = PILOT.questions.slice(0, 5); prep.mode = 'team'; begin2({ id: 'kynhong', kind: 'boss', mode: 'team', pack: PILOT }); S.pack = { ...PILOT, quests: [], tent: null }; S.battle.plan = [{ i: 1, k: 0, s: 'seal' }]; });
  const b = await play(20, '15-boss'); assert.deepEqual([b.c, b.n, b.win], [20, 25, true]); await finish(); if (await ev(() => S.view === 'cheer')) { await shot('16-cheer'); await click('go:result'); } await shot('17-result'); await click('commit');
  assert.deepEqual(await ev(t => t.map(id => xpOf(st(id)) - (st(id).xp0 || 0)), [teams[0][0], teams[0][1]]), [165, 150], '150 each, 165 for the captain'); assert(await ev(() => S.beaten.kynhong));
  await ev(() => document.querySelector('[data-a="leave"]') ? D.leave() : 0); await shot('18-recap'); console.log('view', await ev(() => S.view));
  assert.equal(await ev(id => { const c = classAt(id); return JSON.stringify([c.cls, c.ledger, c.ways, c.beaten]); }, rid), real, 'the real class did not change');
  await ev(() => { go('map'); }); await shot('19-map');
  console.log(bad.length ? bad : 'ok'); await br.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(String(e.message || e).slice(0, 900), e.stack.split('\n').filter(l => /smoke/.test(l))); console.error(process.bad); process.exit(1); });
