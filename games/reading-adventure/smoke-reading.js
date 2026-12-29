/* The teacher's own readings, played through in a real browser with a stand-in for Claude and for the account's storage.
   Usage: node smoke-reading.js [folder for pictures]. Needs the private files, like smoke.js. */
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), assert = require('assert/strict'), out = process.argv[2];
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1280, height: 720 } }), bad = []; pg.on('pageerror', e => bad.push(e.message));
  await pg.addInitScript(() => {
    const store = window.__store = JSON.parse(sessionStorage.getItem('db') || '{}'), keep = () => sessionStorage.setItem('db', JSON.stringify(store)), snap = (id, x) => ({ id, exists: !!x, metadata: {}, data: () => x });
    const db = { doc: p => ({ get: async () => snap(p.split('/')[1], store[p]), set: async x => { store[p] = JSON.parse(JSON.stringify(x)); keep(); } }), collection: () => ({ get: async () => ({ metadata: {}, docs: Object.entries(store).map(([k, x]) => snap(k.split('/')[1], x)) }) }) };
    window.__asked = []; window.__mode = 'ok';
    const sample = async () => ({}); sample.json = async (prompt, o) => {
      window.__asked.push(prompt); if (__mode === 'error') throw { code: 'rate_limited' }; if (__mode === 'hang') return new Promise((_, no) => o.signal.addEventListener('abort', () => no({ code: 'cancelled' })));
      if (o.onText) o.onText({ text: '{"hl":1,"hl":2', delta: '' }); await new Promise(r => setTimeout(r, 30));
      if (prompt.includes('"quests":[8 items]')) { if (__mode === 'half') throw { code: 'upstream_error' }; return { quests: Array.from({ length: 8 }, (_, i) => ({ src: `Wasp ${i} hunts.`, q: `Side <img src=x onerror=window.__x=1> ${i}`, o: ['yes', 'no'], a: i % 2, why: 'vì vậy' })) }; }
      const g = SAMPLES.coc.groups[0]; return { groups: [{ t: 'tfng', questions: [...g.questions.map(q => ({ ...q, sec: q.sec })), { q: 'Bad <b>one</b>', a: 'MAYBE', sec: 'A', hl: 'not in the text at all here' }] }] };
    };
    window.claude = { use: async n => n === 'db' ? db : n === 'sample' ? sample : null };
  });
  const web = require('http').createServer((q, r) => fs.readFile(path.join(__dirname, decodeURIComponent(q.url.split('?')[0])), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' }[path.extname(q.url)] || 'application/octet-stream' }); r.end(b); })).listen(0, '127.0.0.1'); await new Promise(r => web.on('listening', r));
  const url = `http://127.0.0.1:${web.address().port}/index.html`; await pg.goto(url); await pg.waitForTimeout(300);
  const ev = (f, a) => pg.evaluate(f, a), click = a => pg.click(`[data-a="${a}"]`), shot = async n => { if (out) { await pg.waitForTimeout(650); await pg.screenshot({ path: path.join(out, n + '.png') }); } const o = await ev(() => [...document.querySelectorAll('.foot button,.top button,.readin .row button')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.right > 1281 || r.bottom > 721 || r.left < 0); }).length); assert.equal(o, 0, n + ': outside the screen'); };
  const field = (f, v) => pg.fill(`[data-rf="${f}"]`, v);
  await ev(() => D.go('map')); await click('diff:7'); await click('go:reads'); await shot('reads-0'); assert.equal(await ev(() => document.querySelectorAll('.urow').length), 15);
  await click('other:coc'); await shot('other'); await click('lvread:coc'); assert(await ev(() => document.querySelector('[data-a=ai]').disabled));
  await field('text', await ev(() => 'Sleeping <i>rough</i>\n\n' + Object.entries(SAMPLES.coc.secs).map(([k, p]) => k + '  ' + p[0]).join('\n\n'))); assert.equal(await ev(() => document.querySelector('#rtitle').value), 'Sleeping <i>rough</i>'); assert.equal(await ev(() => Object.keys(READS[S.arg].secs).join('')), 'ABC');
  assert.equal(await ev(() => document.querySelectorAll('.picks button').length), 0); await click('rlevel:7'); await shot('read-1'); await click('ai'); await pg.waitForFunction(() => desk.job && !desk.job.on); await shot('read-2');
  const rid = await ev(() => S.arg); assert.equal(await ev(r => sound(READS[r].packs.coc, READS[r].secs), rid), 5); assert.equal(await ev(r => READS[r].packs.coc.quests.length, rid), 8); assert(await ev(() => __asked[0].includes('band 6.5') && __asked[0].includes('[B] Ducks')));
  await click(`check:${rid}~coc`); await shot('check-1'); assert.equal(await ev(() => document.querySelectorAll('.dot.hard').length), 1);
  // correct the bad question: evidence, paragraph and answer
  await click('sel:g=0&i=5'); await shot('check-2'); await field('q', 'Ducks rest in a line.'); await field('hl', 'ducks use a similar trick when they rest in a line'); await click('skey:B'); await click('akey:TRUE'); assert.equal(await ev(() => document.querySelectorAll('.dot.hard').length), 0); assert.equal(await ev(() => document.querySelector('#tally b').textContent), '6'); await shot('check-3');
  await click('sel:quest=0'); await field('why', 'giải thích mới'); await click('qkey:1'); await shot('check-4'); await click('addq:0'); assert.equal(await ev(() => document.querySelectorAll('.dot.hard').length), 1); await click('delq');
  /* a reading entered for one level is played there without another press */ assert.equal(await ev(() => packOf('coc').questions.length), 6); assert.equal(await ev(() => stockOf('coc').questions.length), 5); await pg.waitForTimeout(900);
  // the reading outlives the browser: only the account has it now; the class still plays it
  await pg.waitForTimeout(900); if (process.env.DBG) console.log(await ev(() => [Object.keys(__store), Object.keys(sessionStorage), !!db, S.ts, origin])); await ev(() => localStorage.clear()); await pg.reload(); await pg.waitForTimeout(500); if (process.env.DBG) console.log(await ev(() => [Object.keys(__store), S.use, Object.keys(READS), !!db, S.ts, S.view, JSON.stringify(READS).slice(0,300)])); assert.equal(await ev(() => packOf('coc').own), rid); assert.equal(await ev(() => packOf('coc').questions[5].q), 'Ducks rest in a line.');
  // the fight keeps its questions when the reading is changed or deleted in the meantime
  await ev(() => D.go('unlock', 'coc')); await ev(() => { D.skipintro(); D.quest(); }); assert(await ev(() => document.querySelector('.quiz .q p').textContent.includes('onerror') || packOf('coc').quests.length === 8)); await shot('hunt'); assert.equal(await ev(() => window.__x), undefined);
  await ev(() => { arm('coc', true); D.go('prep', 'coc'); }); await shot('prep'); await ev(() => { D.mode('solo'); D.start('coc'); D.open(); }); await shot('fight'); await ev(() => D.go('read', S.use.coc)); await click('delread'); await click('delread'); assert.equal(await ev(() => packOf('coc').own), undefined); await ev(() => D.resume()); assert.equal(await ev(() => cur().p.questions.length), 6); await ev(() => { S.battle = null; D.go('reads'); });
  await pg.waitForTimeout(900); await pg.reload(); await pg.waitForTimeout(400); assert.equal(await ev(() => own().length), 0);
  // looking at a built-in reading leaves nothing behind; the first change makes it the teacher's own and the class plays it
  await ev(() => D.go('reads')); await click('seeuse:nhen'); await shot('sample'); await click('go:reads'); assert.equal(await ev(() => own().length), 0);
  await click('seeuse:nhen'); await click('sel:g=0&board=1'); await shot('board'); await field('btitle', 'New title'); assert.equal(await ev(() => own().length), 1); assert.equal(await ev(() => packOf('nhen').groups[0].board.title), 'New title'); await click('sel:g=0&i=1'); await click('delq'); assert.deepEqual(await ev(() => packOf('nhen').groups[0].board.rows.map(r => (r.match(/\{\d\}/) || [''])[0])), ['{0}', '', '{1}', '{2}', '{3}']);
  for (const id of await ev(() => ORDER.map(b => b.id).filter(x => x !== 'nhen'))) { await ev(() => D.go('reads')); await ev(id => D.seeuse(id), id); assert.equal(await ev(() => document.querySelectorAll('.dot.hard,.dot.soft').length), 0, id); if (['kynhong', 'bachtuoc', 'final'].includes(id)) await shot('check-' + id); }
  // when Claude cannot be reached
  await ev(() => { __mode = 'error'; D.go('read', own()[0].id); }); await ev(() => { desk.manual = true; desk.picks = ['sau', 'qua']; draw(); }); await click('ai'); await pg.waitForFunction(() => !desk.job.on); await shot('error'); assert.equal(await ev(() => document.querySelectorAll('.jrow .bad').length), 2); assert.equal(await ev(() => __asked.length), 1);
  await ev(() => { __mode = 'hang'; draw(); }); await click('ai'); await pg.waitForTimeout(100); await click('aistop'); await pg.waitForFunction(() => !desk.job.on); assert.equal(await ev(() => __asked.length), 2);
  // asking elsewhere and pasting the answer
  await ev(() => { desk.manual = true; desk.picks = ['coc']; draw(); }); await click('elsewhere'); await shot('elsewhere'); await pg.fill('#askin', 'Sure!\n```json\n' + JSON.stringify({ groups: [{ t: 'tfng', questions: [{ q: 'x', a: 'True', sec: 'A', hl: 'Chocolate begins with a fruit' }] }] }) + '\n```'); await click('pasteask'); assert.equal(await ev(() => S.view), 'check'); assert.equal(await ev(() => sound(at2(S.arg).raw, at2(S.arg).r.secs)), 1); assert(await ev(() => document.querySelector('.foot .go').disabled));
  await br.close(); console.log(bad.length ? [...new Set(bad)].join('\n') : 'ok'); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e.message.slice(0, 900)); process.exit(1); });
