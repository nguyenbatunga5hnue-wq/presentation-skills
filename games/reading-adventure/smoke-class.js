/* Class screens in a real browser: old saves, several classes, attendance, teams in every mode, past fights, moving and deleting. All names are invented.
   Usage: node smoke-class.js [folder for pictures]. Same private files as smoke.js. */
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } }), bad = []; pg.on('pageerror', e => bad.push(e.message));
  const url = 'file://' + require('path').join(__dirname, 'index.html'); pg.setDefaultTimeout(4000); await pg.goto(url);
  const out = process.argv[2], shot = async n => { if (out) { await pg.waitForTimeout(800); await pg.screenshot({ path: `${out}/${n}.png` }); } const o = await pg.evaluate(() => (document.querySelectorAll('.sheet').forEach(e => e.getAnimations().forEach(a => a.finish())), [...document.querySelectorAll('#view button,#ov button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) || b.scrollWidth > b.clientWidth + 2; }).map(b => b.dataset.a))); if (o.length) bad.push(n + ' overflow ' + o); };
  const click = a => pg.click(`[data-a="${a}"]`), ev = (f, x) => pg.evaluate(f, x);
  // old save migration
  await ev(() => { const o = fresh(); ['id', 'order', 'shelf', 'log', 'away', 'squads'].forEach(k => delete o[k]); o.cls.st.forEach(s => delete s.hero); o.beaten = { sau: true }; o.view = 'roster'; localStorage.setItem(KEY, JSON.stringify(o)); }); await pg.reload(); assert(await ev(() => S.beaten.sau && S.order.length === 1 && S.cls.st[3].hero.sp === 3));
  await shot('r-list'); await click('classes'); await shot('r-classes'); await click('newclass');
  const N = ['Nguyễn Hoàng Bảo Anh', 'Trần Thị Phương Thảo', 'Lê Minh', 'Phạm Quỳnh Như', 'Đỗ Gia Huy', 'Vũ Khánh Linh', 'Hoàng Nam', 'Bùi Tuấn Kiệt', 'Ngô Hải Yến', 'Đặng Trúc Quỳnh', 'Lý Gia Bảo', 'Mai Thanh Tâm', 'Hồ Anh Thư', 'Dương Nhật Minh', 'Tạ Bích Ngọc', 'Phan Đức Trí', 'Cao Thu Trang', 'Trịnh Quốc Khánh', 'Lương Mỹ Duyên', 'Đinh Tiến Đạt', 'Chu Hà My', 'Võ Thành Long', 'Kiều Lan Chi', 'Thái Sơn', 'La Hoài Thương'];
  await pg.fill('#cname', 'Lớp 7+ tối thứ Ba'); await pg.evaluate(t => { const d = new DataTransfer(); d.setData('text', t); document.querySelector('[data-nm="0"]').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, N.map((n, i) => `${i + 1}\t${n}\t2010`).join('\n')); await shot('r-new'); await click('savecls');
  assert.deepEqual(await ev(() => [S.cls.name, S.cls.st.length, S.cls.st[0].name, S.beaten.sau]), ['Lớp 7+ tối thứ Ba', 25, 'Nguyễn Hoàng Bảo Anh', undefined]); await shot('r-list25');
  const ids = await ev(() => S.cls.st.map(s => s.id)); assert(!await ev(() => /Điểm danh/.test(document.body.innerText)), 'no roll call');
  await click('go:roster:teams'); await shot('r-teams5'); let t = await ev(() => S.squads.teams.map(t => t.ids.length)); assert.equal(t.length, 5); assert.equal(t.reduce((a, b) => a + b), 25);
  await ev(() => S.cls.st.forEach((s, i) => s.lv = i % 3 + 1)); await click('split:same'); assert.equal(await ev(() => S.squads.teams[0].ids.every(x => strength(st(x)) > .6)), true); await click('split:even'); console.log('even', await ev(() => fightTeams().map(t => (Object.values(t.ids).flat().reduce((a, x) => a + strength(st(x)), 0) / Object.values(t.ids).flat().length).toFixed(2))));
  const a = await ev(() => S.squads.teams[0].ids[2]), b = await ev(() => S.squads.teams[2].ids[1]); await click('swap:' + a); await shot('r-sel'); await click('swap:' + b); assert(await ev(([a, b]) => S.squads.teams[2].ids.includes(a) && S.squads.teams[0].ids.includes(b), [a, b]));
  await click('swap:' + a); await click('tname:1'); assert(await ev(a => S.squads.teams[1].ids.includes(a), a)); await click('swap:' + a); await click('cap'); assert(await ev(a => S.squads.teams[1].ids[0] === a, a));
  await click('tname:0'); await pg.fill('#tn', 'Hổ <b>'); await click('savetn'); assert.equal(await ev(() => S.squads.teams[0].name), 'Hổ b'); await click('tname:0'); await pg.fill('#tn', 'Đại Bàng Đen'); await shot('r-tn'); await click('savetn'); assert.equal(await ev(() => S.squads.teams[0].name), 'Đại Bàng Đen');
  // parts in a team: one by one, all at once, kept after a new split
  await click('swap:' + a); await click('part:tank'); assert.equal(await ev(a => st(a).part, a), 'tank'); await click('shareparts'); await shot('r-parts'); assert(await ev(() => squads().every(t => (l => new Set(l).size === Math.min(4, l.length))(t.ids.slice(1).map(x => st(x).part))))); await click('split:mix'); assert.equal(await ev(a => st(a).part, a), 'tank');
  for (const n of [1, 2]) await click('tnum:-1'); await shot('r-teams3'); await click('tnum:-1'); await shot('r-teams2'); for (const n of [1, 2, 3]) await click('tnum:1'); await pg.reload(); assert.equal(await ev(() => S.squads.teams.length), 5); await shot('r-reload');
  /* two fights of the practice class, counted and in the diary */
  const N0 = await ev(() => S.log.length); for (const m of ['team', 'versus']) {
    await ev(m => { S.sand = true; S.open.sau = true; wayOf('sau').weapon = 'temp'; D.go('prep', 'sau'); D.mode(m); }, m); await shot('p-' + m); await ev(() => D.start('sau')); assert.equal(await ev(() => S.battle.present.length), 25); const x = await ev(() => S.battle.teams.flatMap(t => Object.values(t.ids).flat())); assert.equal(new Set(x).size, 25);
    await ev(() => { const T = S.battle.teams.length; S.battle.rec.forEach((r, i) => { r.done = true; r.def = Array(T).fill(''); r.shield = 'fail'; r.res = Array.from({ length: T }, (_, k) => { r.set[k] = true; const v = (i + k) % 6 ? 1 : 0; return { s: v, t: v, f: v }; }); }); S.battle.fin = true; S.battle.phase = 'hit'; D.go('result'); });
    const paid = await ev(() => { const was = S.cls.st.map(s => xpOf(s)); D.commit(); D.commit(); return S.cls.st.map((s, i) => xpOf(s) - was[i]); }); assert(paid.every(x => m === 'team' ? x >= 100 && x <= 110 : x >= 0), m + JSON.stringify(paid)); await shot('b-res-' + m); await ev(() => D.leave());
  } assert.equal(await ev(() => S.log.length), N0 + 2); await ev(() => { S.sand = false; });
  for (const id of [undefined, ids[24]]) { await ev(id => D.go('heroes', id), id); await shot('r-heroes' + (id ? '1' : '')); } await click('go:heroes'); await click('hby:list'); assert.equal(await ev(() => document.querySelectorAll('.heroes button').length), 25);
  /* a student with a rank from before experience existed keeps it */
  assert.deepEqual(await ev(() => [0, 2, 5, 8, 11, 14, 15].map(n => rankNo({ rec: Object.fromEntries(ORDER.slice(0, n).map(b => [b.id, { right: 7, total: 10, ok: true }])) }))), [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(await ev(() => S.log.length), 2); await ev(() => D.go('roster', 'log')); await shot('r-log'); await ev(id => D.go('student', id), ids[24]); await shot('r-student'); console.log(await ev(id => [teamWins(id), st(id).dmg, st(id).mvp], ids[24]));
  // rename keeps progress, move to another class, back
  await click('pupil:' + ids[24]); await pg.fill('#pname', 'La Hoài An'); await click('level:3'); await shot('r-pupil'); await click('savepupil'); assert(await ev(id => st(id).name === 'La Hoài An' && xpOf(st(id)) > 0, ids[24]));
  await click('pupil:' + ids[24]); await click('moveto:c1'); await click('moveto:c1'); assert.deepEqual(await ev(() => [S.cls.st.length, S.shelf.c1.cls.st.length]), [24, 21]);
  await click('classes'); await click('class:c1'); assert(await ev(id => S.beaten.sau && xpOf(st(id)) > 0 && S.log.length === 0 && S.cls.st.length === 21, ids[24])); await ev(() => D.go('title')); await shot('r-title');
  // reset touches only this class; list edit warns; delete class
  await ev(() => D.go('roster')); await click('edit'); await shot('r-names');
  const box = (i, v) => pg.fill(`[data-nm="${i}"]`, v), paste = (i, t) => ev(([i, t]) => { const d = new DataTransfer(); d.setData('text', t); document.querySelector(`[data-nm="${i}"]`).dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, [i, t]), names = () => ev(() => S.cls.st.map(s => s.name));
  // a name changed in its box keeps the progress; an empty box removes, and asks first when there is progress to lose
  const old = await names(), last = old.length - 1; assert.equal(old[last], 'La Hoài An'); await box(last, 'La Hoài Ân'); await box(0, 'Bảo Anh <b>'); await box(last + 1, 'Em Thêm'); await click('savelist'); assert(await ev(id => st(id).name === 'La Hoài Ân' && xpOf(st(id)) > 0, ids[24])); assert.equal((await names()).length, 22); assert.equal((await names())[0], 'Bảo Anh <b>');
  // the same list pasted in another order moves nobody's progress, and a new name does not inherit any
  await click('edit'); await paste(0, ['La Hoài Ân', 'An', 'Bảo'].map((n, i) => `${i + 1}. ${n}`).join('\n')); await shot('r-pasted'); await click('savelist'); assert.deepEqual(await names(), ['La Hoài Ân', 'An', 'Bảo']); assert(await ev(id => S.cls.st[0].id === id, ids[24]));
  await click('edit'); await paste(0, 'Chi\nDũng'); await click('savelist'); assert.equal((await names()).length, 3); await pg.waitForTimeout(700); await click('savelist'); assert.deepEqual(await names(), ['Chi', 'Dũng']); assert(await ev(() => S.cls.st.every(s => !xpOf(s))));
  // the same window opens from the opening screen, the hall and the preparation of an individual fight
  for (const v of ['title', 'hall']) { await ev(v => D.go(v), v); await click('edit'); await shot('r-names-' + v); await click('savelist'); assert.equal(await ev(() => S.view), v); }
  await click('go:roster').catch(() => ev(() => D.go('roster'))); await click('edit'); await box(1, ''); await click('savelist'); assert.equal(await ev(() => S.cls.st.length), 1); await ev(() => D.go('roster'));
  await click('edit'); await click('reset'); await click('reset'); assert.equal(await ev(() => Object.values(S.shelf)[0].log.length), 2); assert.equal(await ev(() => !!S.beaten.sau), false);
  await ev(() => D.go('roster')); await click('edit'); await click('dropclass'); await click('dropclass'); assert.deepEqual(await ev(() => [S.order.length, S.cls.st.length, Object.keys(S.shelf).length]), [1, 24, 0]);
  await ev(() => D.pupil()); await pg.fill('#pname', 'Em Mới'); await click('savepupil'); assert(await ev(() => squads().flatMap(t => t.ids).length === 25));
  // the animal of a team is chosen by name, stays for the fight, and an owl picks one of two bonuses
  await ev(() => { S.battle = null; S.sand = true; S.open.sau = true; wayOf('sau').weapon = 'temp'; D.go('prep', 'sau'); D.mode('team'); D.tname(0); }); await click('tsp:4'); await click('savetn'); assert.equal(await ev(() => new Set(teamSps()).size), await ev(() => squads().length));
  await ev(() => { D.start('sau'); D.open(); D.reveal(); D.spin(0); }); assert.equal(await ev(() => S.battle.sp[0]), 4); await pg.waitForSelector('.two button', { timeout: 5000 }); await shot('b-owl');
  await ev(() => D.take(ov.two[1])); assert(await ev(() => S.battle.rec[0].bonus.length === 1 && S.battle.rec[0].bonus[0].k === ov.show)); await click('close');
  await br.close(); console.log(bad.length ? bad.join('\n') : 'ok'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.message.slice(0, 900)); process.exit(1); });
