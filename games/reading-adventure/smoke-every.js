/* Every road, guardian and boss at one difficulty (4, 5 or 7) opens, plays its first question and shows its texts. Usage: node smoke-every.js [folder|-] <4|5|7> */
const lib = require('./smoke-lib'), assert = require('assert'), LV = +process.argv[3] || 5;
lib('every ' + LV, async ({ ev, look, rush, pg, bad }) => {
  await ev(lv => sandbox(lv), LV); const ids = await ev(() => ORDER.filter(b => inPlay(b.id)).map(b => b.id)); console.log(ids.length, 'bosses');
  for (const id of ids) {
    await ev(id => { S.open[id] = true; go('route', id); }, id); await look(`e${LV}-${id}-route`); const road = await ev(id => roadOf(id), id);
    for (const x of road) { const r = await ev(([id, x]) => { D.rpick(id, x); if (x === G) return null; const c = contentOf(formOf(id, x)); if (!c) return 'no lesson ' + x; if (bodyFaults(formOf(id, x), c.body).length) return x + ' ' + bodyFaults(formOf(id, x), c.body)[0]; nodeOf(id, x).s = 'ok'; D.lesson(id, x, 'again'); const out = []; for (const [i] of qsOf(c.body)) for (const lock of [false, true]) { const { r } = runOf(); r.s = 'ask'; r.i = i; r.pick = 0; r.lock = lock; r.ok = false; draw(); const e = document.querySelector('.hq'); if (e.scrollHeight > e.clientHeight + 4) out.push(`${x} question ${i}${lock ? ' answered' : ''} scrolls ${e.scrollHeight - e.clientHeight}`); if (document.querySelector('.hq mark.on') && !lock) out.push(x + ' shows its key'); } delete nodeOf(id, x).run; go('route', id); return out.join() || null; }, [id, x]); if (r) { console.log('   ', id, r); if (/key/.test(r)) bad.push(r); } }
    if (road.length) { const g = await ev(id => { const c = contentOf(gateKey(id)); if (!c) return 'no guardian'; S.ways[id] = { n: Object.fromEntries(CURR.nodesOf(id).map(x => [x, { s: 'ok' }])) }; D.gate(id); return S.view; }, id); assert.equal(g, 'battle', id + ' ' + g); await one(id, 'gate'); await ev(id => { S.battle = null; S.ways[id].gate = { s: 'ok', tries: 1, used: [] }; }, id); }
    await ev(id => { prep = null; go('prep', id); }, id); if (id === ids[0]) await look(`e${LV}-prep`); await ev(id => { prep.mode = 'team'; D.start(id); }, id); assert.equal(await ev(() => S.view), 'battle', id); await one(id, 'boss'); await ev(() => { S.battle = null; });
  }
  async function one(id, k) {
    const n = await ev(() => S.battle.rec.length), all = k === 'boss' ? [0, n - 1] : [0];
    for (const i of all) { await ev(i => { S.battle.i = i; S.battle.phase = 'boss'; D.open(); }, i); await look(`e${LV}-${id}-${k}${i}`); const s = await ev(() => { const { q, p } = cur(), t = document.querySelector('#view').innerText; return { why: !!q.why && t.includes(q.why), hl: !!document.querySelector('.psg mark.on') }; }); if (s.why || s.hl) bad.push(`${id} ${k} shows its key`); await ev(() => { D.lkall(); D.lock(); D.reveal(); D.allok(); }); await look(`e${LV}-${id}-${k}${i}-m`); await ev(() => D.strike()); await rush(); }
  }
});
