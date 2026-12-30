/* The world map: monsters of every branch before anything is pressed, at the three difficulties; overlap, sizes, drag, zoom, keyboard, a monster's card, a branch left out, and the way back.
   Usage: node smoke-map.js [folder for pictures] [width]x[height] */
const assert = require('assert'), size = /^(\d+)x(\d+)$/.exec(process.argv[3] || '') || [0, 1280, 720];
require('./smoke-lib.js')('map ' + size[1] + 'x' + size[2], async ({ pg, ev, click, look }) => {
  await ev(() => sandbox(5)); await ev(() => { S.cls.st = S.cls.st.slice(0, 20); splitTeams(4, 'even'); });
  for (const lv of [4, 5, 7]) {
    await ev(lv => { if (S.level !== lv) D.diff(lv); cam = {}; D.go('map'); }, lv); await look('first-' + lv);
    /* the fog moved aside everywhere: there the names stand over the scenery, not over the monsters */
    await ev(() => { document.querySelectorAll('.stg').forEach(e => e.classList.add('held')); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { } }); });
    const r = await ev(() => { const want = ORDER.map(b => b.id).filter(id => inPlay(id) && isRoad(id)).flatMap(id => roadOf(id).map(x => id + '/' + x)), got = [...document.querySelectorAll('.rdot')].map(e => e.dataset.id), k = document.querySelector('#stage').getBoundingClientRect().width / 1280 * cam.z;
      /* the picture of every monster is there and is its own */
      const pics = [...document.querySelectorAll('.rdot')].filter(e => { const x = e.dataset.id.split('/')[1]; if (x === LEARN.G) return !e.querySelector('.mon,img,.ph,canvas'); return !e.innerHTML.includes(CURR.skillOf(x).toLowerCase()); }).map(e => e.dataset.id);
      /* nothing covers another button or its name, measured on the world itself */
      const box = e => { const b = e.getBoundingClientRect(); return [b.left / k, b.top / k, b.right / k, b.bottom / k]; }, all = [...document.querySelectorAll('.rdot')].map(e => ['r:' + e.dataset.id, box(e)]).concat([...document.querySelectorAll('.brl,.sign,.hallnode')].map(e => ['t:' + e.textContent, box(e)]), [...document.querySelectorAll('.node>.thumb')].map(e => ['b:' + e.parentElement.dataset.a, box(e)]));
      const hits = []; for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) { const [a, p] = all[i], [b, q] = all[j], w = Math.min(p[2], q[2]) - Math.max(p[0], q[0]), h = Math.min(p[3], q[3]) - Math.max(p[1], q[1]); if (w > 6 && h > 6) hits.push(`${a} x ${b} ${w | 0}x${h | 0}`); }
      const sb = document.querySelector('#stage').getBoundingClientRect(), id = mapNext(), seen = [...document.querySelectorAll('.rdot')].filter(e => e.dataset.id.startsWith(id + '/')).filter(e => { const b = e.getBoundingClientRect(); return b.left < sb.left || b.right > sb.right || b.top < sb.top || b.bottom > sb.bottom; }).map(e => e.dataset.id), one = document.querySelector('.rdot').getBoundingClientRect();
      return { want, got, pics, hits, seen, z: cam.z, mon: one.width / k, onScreen: one.width }; });
    assert.equal(r.got.slice().sort().join(' '), r.want.slice().sort().join(' '), 'every monster of every road, no more'); assert.deepEqual(r.pics, [], 'own picture'); assert.deepEqual(r.hits, [], 'no overlap'); assert.deepEqual(r.seen, [], 'the next road is all in view'); assert(r.onScreen >= 44, 'finger size ' + r.onScreen);
  }
  /* every road can be looked at whole, and its monsters are big enough to press */
  for (const id of ['nhen', 'coc', 'cao', 'qua', 'bachtuoc']) { await ev(id => { cam.b = cam.m = null; lookAt(id); paintCam(true); }, id); await look('road-' + id); const w = await ev(() => document.querySelector('.rdot').getBoundingClientRect().width); assert(w >= 44, id + ' ' + w); }
  /* a stage that is not open lies under fog with only its English name on top; pointing at it opens the fog, leaving closes it */
  { await ev(() => { cam = {}; D.go('map'); lookAt('kynhong'); S.open.kynhong = false; draw(); lookAt('kynhong'); paintCam(true); }); await pg.waitForTimeout(300); const fog = () => ev(() => [...document.querySelectorAll('.stg[data-s=kynhong] .fog img')].map(e => +getComputedStyle(e).opacity)), b = await ev(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return [r.left, r.top, r.width / 1280]; });
    await pg.mouse.move(b[0] + 5, b[1] + 5); await pg.waitForTimeout(700); assert.deepEqual(await fog(), [1, 1], 'fog'); assert.equal(await ev(() => document.querySelector('.stg[data-s=kynhong] .sign b').innerText), 'Matching Headings'); await look('fog'); await pg.mouse.move(b[0] + 640 * b[2], b[1] + 300 * b[2]); await pg.waitForTimeout(700); assert.deepEqual(await fog(), [0, 0], 'the pointer opens the fog'); await look('fog-open'); await pg.mouse.move(b[0] + 5, b[1] + 5); await pg.waitForTimeout(700); assert.deepEqual(await fog(), [1, 1], 'and it closes again'); await ev(() => { delete S.open.kynhong; draw(); });
    assert(await ev(() => { cam.z = ZMIN; paintCam(true); const k = document.querySelector('#stage').getBoundingClientRect().width / 1280; return [...document.querySelectorAll('.sign b')].every(e => e.getBoundingClientRect().height / k >= 20); }), 'every English name can be read on the whole map'); }
  /* looking earns nothing */
  await ev(() => D.mhome()); const before = await ev(() => JSON.stringify([S.ways, S.ledger, S.beaten])), id = await ev(() => mapNext()), x = await ev(id => roadOf(id)[1], id);
  await click(`todot:${id}:${x}`); await look('monster-card'); assert(await ev(x => document.querySelector('#mcard.on').innerText.includes(SK(x).vi), x)); assert.equal(await ev(() => JSON.stringify([S.ways, S.ledger, S.beaten])), before);
  /* into the road and back: the same place, the same nearness, the same monster */
  const at = await ev(() => JSON.stringify(cam)); await ev(id => D.go('route', id), id); assert.equal(await ev(() => S.view), 'route'); await ev(() => D.go('map')); assert.equal(await ev(() => JSON.stringify(cam)), at, 'back to the same place'); assert(await ev(() => document.querySelector('#mcard').classList.contains('on')));
  /* drag, wheel, keys, small map */
  await ev(() => D.mhome()); await pg.waitForTimeout(700); let p = await ev(() => ({ ...cam })); const s = await ev(() => { const b = document.querySelector('#stage').getBoundingClientRect(); return [b.left, b.top, b.width / 1280]; }), X = x => s[0] + x * s[2], Y = y => s[1] + y * s[2];
  await pg.mouse.move(X(700), Y(560)); await pg.mouse.down(); await pg.mouse.move(X(560), Y(560), { steps: 5 }); await pg.mouse.up(); let q = await ev(() => ({ ...cam })); assert(q.x > p.x + 60, 'drag'); assert.equal(q.m || q.b || null, null, 'a drag presses nothing');
  await pg.mouse.wheel(0, 500); await pg.waitForTimeout(100); assert(await ev(() => cam.z) < q.z, 'wheel'); p = await ev(() => ({ ...cam })); await pg.keyboard.press('ArrowRight'); assert(await ev(() => cam.x) > p.x, 'arrow key');
  await click('mhome'); await click('mzoom:-1'); await ev(() => { cam.z = ZMIN; paintCam(); }); await look('whole'); const m = await pg.$('.mmap'), mb = await m.boundingBox(); await pg.mouse.click(mb.x + mb.width * .9, mb.y + mb.height * .15); await click('mzoom:1'); await click('mzoom:1'); assert(await ev(() => cam.x) > 2400, 'small map ' + await ev(() => JSON.stringify(cam)) + JSON.stringify(mb));
  /* an older save: a result under a branch's name counts, one of a monster that left the road stays and shows nowhere */
  await ev(() => { D.diff(7); S.open.coc = true; const w = wayOf('coc'); w.br = 1; w.n = { 'YNNG-M03': { s: 'ok', at: 1 }, M12: { s: 'ok', at: 1 } }; LEARN.branch('coc', w); save(); cam = {}; D.go('map'); lookAt('coc'); paintCam(true); }); assert.deepEqual(await ev(() => [stateAt('coc', 'M03'), S.ways.coc.n.M12.s, !!document.querySelector('[data-id="coc/M12"]')]), ['ok', 'ok', false]); await look('two-branches');
  await ev(() => D.go('route', 'coc')); await look('road-screen'); await ev(() => { D.broff('coc', 'YNNG'); if (!(S.ways.coc.off || []).length) D.broff('coc', 'YNNG'); }); assert.deepEqual(await ev(() => S.ways.coc.off), ['YNNG']); await look('road-one-branch'); await ev(() => { cam.b = null; D.go('map'); lookAt('coc'); paintCam(true); }); assert(!await ev(() => document.querySelector('[data-id="coc/M18"]')));
  /* a boss card keeps the name of its weapon */
  await ev(() => D.node('coc')); await look('boss-card'); assert(await ev(() => document.querySelector('#mcard').innerText.includes(weaponVi('coc'))));
  /* one student's own map */
  await ev(() => { D.wide(); D.go('map', S.cls.st[0].id); }); await look('student');
}, { width: +size[1], height: +size[2] });
