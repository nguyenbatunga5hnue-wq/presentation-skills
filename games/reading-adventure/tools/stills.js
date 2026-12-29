/* Draws the single picture of every jointed hero (art/hero/<animal>-<rank>.webp) from its own parts, for lists, cards and as a stand-in while the parts load.
   node tools/stills.js FOLDER     writes PNG files there; bring them in with tools/art.py FOLDER */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), out = process.argv[2];
(async () => {
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }), p = await br.newPage(); await p.goto('file://' + path.join(__dirname, '..', 'index.html'));
  const all = await p.evaluate(async () => {
    const ids = ART.SPECIES.flatMap(k => ['c', 'c1', 'b', 'b1', 'a', 'a1', 's'].map(r => `hero/${k}-${r}`)).filter(id => RIG.get(id)), cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), res = [], M = 200; cv.width = 1424; cv.height = 1224;
    for (const id of ids) {
      const rig = RIG.get(id), c = { ...rig.channels(rig, .3, null, 0, 0, 0), breath: 0, sway: 0, sway2: 0, look: 0, show: 0, t: .3 }, box = () => { const d = g.getImageData(0, 0, cv.width, cv.height).data; let a = 1e4, b = 0, e = 1e4, f = 0; for (let y = 0; y < cv.height; y++) for (let x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); f = Math.max(f, y); } return [a, e, b - a + 1, f - e + 1]; };
      const show = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); return RIG.draw(g, id, 1024, [1, 0, 0, 1, M, M], c); };
      for (let i = 0; i < 200 && !show(); i++) await new Promise(r => setTimeout(r, 30));
      const [x, y, w, h] = box(), s = rig.size, o = document.createElement('canvas'); o.width = Math.round(w * s); o.height = Math.round(h * s); const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cv, x, y, w, h, 0, 0, o.width, o.height); res.push([id, o.toDataURL('image/png')]);
    } return res;
  });
  fs.mkdirSync(out, { recursive: true }); for (const [id, d] of all) fs.writeFileSync(path.join(out, id.replace('/', '-') + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(all.length, 'pictures'); await br.close();
})();
