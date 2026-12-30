/* The opening, the endings, the page that closes a fight, and entering several classes, with a stand-in for the account's storage. All names are invented.
   Usage: node smoke-story.js [folder for pictures]. Same private files as smoke.js. */
const { chromium } = require('playwright'), assert = require('assert');
(async () => {
  const br = await chromium.launch(), cx = await br.newContext({ viewport: { width: 1280, height: 720 } }), bad = [], out = process.argv[2], store = {};
  const url = 'file://' + require('path').join(__dirname, 'index.html');
  /* one document takes 256 KB, as in the account */
  await cx.exposeFunction('dbSet', (p, v) => { if (Buffer.byteLength(JSON.stringify(v)) > 262144) throw new Error('too large'); store[p] = v; }); await cx.exposeFunction('dbGet', p => store[p] || null); await cx.exposeFunction('dbDel', p => { delete store[p]; }); await cx.exposeFunction('dbAll', () => Object.values(store));
  await cx.addInitScript(() => { const snap = x => ({ exists: !!x, data: () => x, metadata: { fromCache: false } }); window.claude = { use: async n => n !== 'db' ? null : { doc: p => ({ get: async () => snap(await dbGet(p)), set: v => dbSet(p, v), delete: () => dbDel(p) }), collection: () => ({ get: async () => ({ docs: (await dbAll()).map(snap), metadata: {} }) }) } }; });
  let pg; const start = async () => { pg = await cx.newPage(); pg.on('pageerror', e => bad.push(e.message)); pg.setDefaultTimeout(5000); await pg.goto(url); await pg.waitForFunction(() => db); };
  const ev = (f, x) => pg.evaluate(f, x), click = a => pg.click(`[data-a="${a}"]`), saved = () => ev(() => push()).then(() => pg.waitForFunction(() => !writing && !dirty));
  const shot = async (n, ms = 2600) => {
    if (out) { await pg.waitForTimeout(ms); await pg.screenshot({ path: `${out}/${n}.png` }); }
    const o = await ev(() => (document.querySelectorAll('.parade>div').forEach(e => e.getAnimations().forEach(x => x.finish())), [...document.querySelectorAll('#view button:not(.stop),#ov button,.recap .panel,.gold3 .panel,.parade')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.left < -1 || r.top < -1 || r.right > 1281 || r.bottom > 721) || b.matches('button') && b.scrollWidth > b.clientWidth + 2 || b.matches('.parade') && b.scrollHeight > b.clientHeight + 2; }).map(b => b.dataset.a || b.className))); if (o.length) bad.push(n + ' overflow ' + o);
  };
  const paste = t => ev(t => { const d = new DataTransfer(); d.setData('text', t); document.querySelector('[data-nm="0"]').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, t), list = (h, n) => Array.from({ length: n }, (_, i) => `${h} Văn ${String.fromCharCode(65 + i % 26)}${i > 25 ? 'b' : 'a'}`).join('\n');
  await start(); pg.setDefaultTimeout(6000);
  // three classes, one after another, from the opening screen; the invented class makes room
  await shot('title-1', 600); await click('newclass'); await pg.fill('#cname', 'Lớp 5A'); await paste(list('Trần', 30)); await shot('new', 300); await click('savecls:more'); assert.equal(await ev(() => ov.add && S.cls.name), 'Lớp 5A');
  await pg.fill('#cname', 'Lớp 6B'); await paste(list('Lê', 22)); await click('savecls'); assert.deepEqual(await ev(() => [S.view, S.cls.name, S.order.length]), ['title', 'Lớp 6B', 2]);
  // a third list pasted over the open class: the game asks, and neither class loses anybody
  await ev(() => D.edit()); await paste(list('Phạm', 25)); await click('savelist'); await shot('which', 300); await pg.fill('#cname', 'Lớp 7C <b>'); await click('asnew');
  assert.deepEqual(await ev(() => S.order.map(id => [classAt(id).cls.name, classAt(id).cls.st.length])), [['Lớp 5A', 30], ['Lớp 6B', 22], ['Lớp 7C <b>', 25]]); await shot('title-3', 600);
  await click('pickclass:' + await ev(() => S.order[0])); assert.equal(await ev(() => S.cls.name), 'Lớp 5A');
  // or the list really replaces the class
  await ev(() => D.edit()); await paste(list('Vũ', 28)); await click('savelist'); await click('aslist'); assert.deepEqual(await ev(() => [S.cls.st.length, S.cls.st[0].name, S.order.length]), [28, 'Vũ Văn Aa', 3]);
  // the opening, once for each class, by the teacher's press only
  await click('begin'); assert.equal(await ev(() => S.view), 'story'); await pg.waitForTimeout(300); assert.equal(await ev(() => leaf), 0); for (let i = 1; i < 5; i++) { await shot('open-' + i); await click('leaf:1'); } await shot('open-5', 3200); await click('leafend'); assert.equal(await ev(() => S.view), 'level'); await click('go:title'); await click('begin'); assert.equal(await ev(() => S.view), 'level');
  await ev(() => D.go('title')); await click('pickclass:' + await ev(() => S.order[1])); await click('begin'); assert.equal(await ev(() => S.view), 'story'); await click('leafend'); await ev(() => { openClass(S.order[0]); });
  // four full classes with forty fights each are kept in the account and come back on another computer
  await ev(() => { S.level = 5; const fill = c => { ORDER.forEach(b => c.cls.st.forEach((s, i) => { s.rec[b.id] = { right: 8, total: 10, ok: (i + b.x) % 3 > 0 }; s.best = { ...s.best, [b.id]: 100 }; s.xp = 300 + i * 40; s.dmg = 900 - i; })); c.log = Array.from({ length: 40 }, () => ({ t: Date.now(), boss: 'sau', mode: 'solo', win: true, xp: Object.fromEntries(c.cls.st.map(s => [s.id, 100])), rows: c.cls.st.map(s => [s.id, 8, 10, 120]), mvp: [c.cls.st[0].id] })); }; addClass('Lớp 8D', Array.from({ length: 30 }, (_, i) => 'Đỗ Hoàng Minh ' + i)); S.order.forEach(id => fill(classAt(id))); save(); });
  await saved(); assert.equal(await ev(() => unsaved), false); assert(await ev(() => JSON.stringify(S).length) > 262144); assert.equal(Object.keys(store).filter(k => /^saves2\/c-/.test(k)).length, 3); const was = await ev(() => S.order.map(id => JSON.stringify(classAt(id).cls)));
  await pg.close(); await cx.clearCookies(); await (async () => { const p = await cx.newPage(); await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.close(); })(); await start(); assert.deepEqual(await ev(() => S.order.map(id => JSON.stringify(classAt(id).cls))), was);
  // a class that cannot be read is never saved over
  const id = Object.keys(store).find(k => /^saves2\/c-/.test(k)), keep = store[id]; delete store[id]; const p2 = await cx.newPage(); await p2.goto(url); await p2.evaluate(() => localStorage.clear()); await p2.reload(); await p2.waitForTimeout(500); assert.equal(await p2.evaluate(() => db), null); await p2.close(); store[id] = keep;
  // deleting a class takes its document away; a save from before, with the classes inside, still opens
  await ev(() => { openClass(S.order[1]); D.go('roster'); }); const gone = await ev(() => S.id); await saved(); await ev(() => { openClass(S.order[0]); save(); }); await saved(); assert(store['saves2/c-' + gone]); await ev(id => { openClass(id); D.go('roster'); D.classes(); }, gone); await click('dropask:' + gone); await click('dropclass:' + gone); await saved(); await pg.waitForTimeout(100); assert(!store['saves2/c-' + gone]);
  const all = await ev(() => { const o = JSON.parse(JSON.stringify(S)); return { json: JSON.stringify(o), ts: Date.now() + 1e6 }; }); for (const k in store) delete store[k]; store['saves2/main'] = all; await pg.close(); await start(); assert.equal(await ev(() => Object.keys(S.shelf).length), 2);
  // a fight, its result, the closing page, and the ending after the last boss of the difficulty
  const win = async (boss, mode = 'team', right = 1) => { await ev(([id, mode, right]) => { S.trip = null; S.open[id] = true; wayOf(id).weapon = wayOf(id).weapon || 'temp'; D.go('prep', id); D.mode(mode); D.start(id); const T = S.battle.teams.length; S.battle.plan = []; S.battle.rec.forEach((r, i) => { r.done = true; r.step = 'lock'; r.def = Array(T).fill(''); r.shield = 'fail'; r.res = Array.from({ length: T }, (_, k) => { const v = right && (i + k) % 6 ? 1 : 0; r.set[k] = true; return { s: v, t: v, f: v }; }); }); S.battle.fin = true; S.battle.phase = 'hit'; D.go('result'); }, [boss, mode, right]);  await click('commit'); };
  for (const lv of [4, 5, 7]) {
    await ev(lv => { S.level = lv; S.beaten = {}; S.ended = {}; const l = ORDER.filter(b => inPlay(b.id)); l.slice(0, -1).forEach(b => S.beaten[b.id] = true); }, lv); const last = await ev(() => kindsIn().pop().id);
    await win(last); await shot('result-' + lv, 600); await click('go:recap'); assert.equal(await ev(() => document.querySelectorAll('div.flip').length), 0); await shot('recap-' + lv, 400); await click('flip:0'); await click('flip:all'); await shot('recap-open-' + lv, 500);
    await click('leave'); assert.deepEqual(await ev(() => [S.view, S.arg]), ['story', 'end']); for (let i = 1; i < 4; i++) { await shot(`end-${lv}-${i}`, 3000); await click('leaf:1'); } await shot(`end-${lv}-4`, 1200); await click(lv === 7 ? 'leafend' : 'upward'); assert.deepEqual(await ev(() => [S.view, S.level]), ['map', { 4: 5, 5: 7, 7: 7 }[lv]]);
  }
  await click('go:story:end'); await click('leafend'); await win('sau'); await click('leave'); assert.equal(await ev(() => S.view), 'map'); /* the ending comes once by itself */
  for (const b of await ev(() => ORDER.map(b => b.id))) { await win(b); await click('go:recap'); await click('flip:all'); await shot('recap-' + b, 300); await ev(() => { S.beaten = {}; }); await click('leave'); }
  // a run made from one reading ends with its own summary, once
  await ev(() => { const r = newRead({ trip: true, level: 5, title: 'Salt roads of the desert', stages: ['sau', 'coc'], secs: stockOf('sau').passage }); ['sau', 'coc'].forEach(id => { const s = rawOf(id); r.packs[id] = s.raw; r.secs = { ...r.secs, ...s.secs }; }); saveRead(r); S.trips[r.id] = { beaten: { sau: true, coc: true }, open: {}, run: {}, arms: {}, marks: { sau: Object.fromEntries(S.cls.st.map((s, i) => [s.id, [i % 5, 5]])) } }; D.go('trip', r.id); }); await shot('trip', 500);
  assert.equal(await ev(() => endOf()[0]), 'tripend'); assert.equal(await ev(() => endOf()), null); await ev(() => D.go('tripend', S.trip)); await shot('tripend', 1500);
  await br.close(); console.log(bad.length ? [...new Set(bad)].join('\n') : 'ok'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.stack.slice(0, 1200)); process.exit(1); });
