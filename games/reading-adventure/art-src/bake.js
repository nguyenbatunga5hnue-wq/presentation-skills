/* node art-src/bake.js : renders every sprite to img/*.webp and writes sprites.js (needs playwright and ImageMagick-free Pillow) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.join(__dirname, '..'), tmp = '/tmp/bake'; fs.mkdirSync(tmp, { recursive: true });
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => { throw e; });
  const jobs = [];
  await p.setContent('<body style="margin:0;background:transparent"></body>');
  for (const f of ['lib', 'bosses', 'items', 'scenes']) await p.addScriptTag({ path: path.join(__dirname, f + '.js') });
  const shot = async (name, expr, vb, w, h, filt = 'ink') => { await p.evaluate(([e, vb, w, h, filt]) => { const s = eval(e); document.body.innerHTML = `<svg style="display:block" width="${w}" height="${h}" viewBox="${vb}">${DEFS}${[].concat(filt).map(f => `<g filter="url(#${f})">${s}</g>`).join('')}</svg>`; }, [expr, vb, w, h, filt]); await p.screenshot({ path: `${tmp}/${name}.png`, omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } }); };
  const meta = await p.evaluate(() => Object.fromEntries(Object.entries(BOSS).map(([k, P]) => [k, P.map(x => [x[0], x[1], x[2]])])));
  const only = process.argv[2], want = k => !only || k.startsWith(only);
  for (const k in meta) if (want('boss')) { for (let i = 0; i < meta[k].length; i++) { await shot(`boss-${k}-${i}-a`, `BOSS['${k}'][${i}][3]`, '-100 -60 800 640', 720, 576); await shot(`boss-${k}-${i}-r`, `BOSS['${k}'][${i}][3]`, '-100 -60 800 640', 720, 576, 'rim'); } await shot('b-' + k, `BOSS['${k}'].map(x=>x[3]).join('')`, '-100 -60 800 640', 400, 320, ['rim', 'ink']); }
  for (const k of await p.evaluate(() => Object.keys(WEAPON))) if (want('w')) await shot('w-' + k, `WEAPON['${k}']`, '-14 -14 248 248', 200, 200, ['rim', 'ink']);
  for (const k of await p.evaluate(() => Object.keys(DIVER))) if (want('d')) await shot('d-' + k, `DIVER['${k}']`, '-14 -14 448 368', 448, 368, ['rim', 'ink']);
  if (want('h')) { for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) await shot(`h-body-${c}-${r}`, `heroBody(${r},${c})`, '-20 -60 340 410', 204, 246); const n = await p.evaluate(() => Object.keys(HEAD)); for (let i = 0; i < n.length; i++) await shot(`h-head-0-${i}`, `HEAD['${n[i]}']`, '-20 -60 340 410', 204, 246); for (let r = 0; r < 7; r++) await shot(`h-gear-0-${r}`, `GEAR[${r}]`, '-20 -60 340 410', 204, 246); }
  for (const k of await p.evaluate(() => Object.keys(SCENE))) if (want('s')) await shot('s-' + k, `SCENE['${k}']()`, '0 0 1600 900', 1600, 900, 'inkL');
  for (const [k, w, h] of await p.evaluate(() => Object.entries(UI).map(([k, u]) => [k, u[0], u[1]]))) if (want('u')) await shot('u-' + k, `UI['${k}'][2]()`, `0 0 ${w} ${h}`, w, h, 'inkL');
  fs.writeFileSync(tmp + '/meta.json', JSON.stringify(meta)); await b.close();
  execFileSync('python3', [path.join(__dirname, 'pack.py'), tmp, root], { stdio: 'inherit' });
})().catch(e => { console.error(e); process.exit(1); });
