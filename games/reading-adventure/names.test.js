/* The page's scripts share one scope: the same top-level name in two files stops the second file from loading at all. Also: teacher actions, screens and pop-ups named in buttons exist. */
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm');
const files = fs.readFileSync('index.html', 'utf8').match(/<script src="[^"]+"/g).map(x => x.slice(13, -1)), text = f => fs.readFileSync(f, 'utf8');
test('no name is declared twice', () => { const own = files.filter(f => !/^content\/(packs|voices)\.js$/.test(f) || fs.existsSync(f)); own.forEach(f => assert.ok(fs.existsSync(f), f)); new vm.Script(own.map(text).join('\n;')); });
test('every button leads somewhere', () => {
  const src = files.filter(f => /^(core|start|screens)/.test(f)).map(text).join('\n'), acts = new Set([...src.matchAll(/^\s*(?:async )?([a-z]\w*)(?:\([^)]*\) \{|: )/gmi)].map(m => m[1])), inline = new Set([...src.matchAll(/(?:[{,]\s*|D\.)(?:async )?([a-z]\w*)(?:\([^()]*\)\s*\{|\s*[:=]\s*(?:async\s*)?(?:\(|\w+ =>))/gi)].map(m => m[1])), by2 = new Set([...src.matchAll(/by2\('(\w+)'/g)].map(m => m[1]));
  const used = new Set([...src.matchAll(/btn\([`'](\w+)/g), ...src.matchAll(/data-a="(\w+)/g)].map(m => m[1])), lost = [...used].filter(k => !acts.has(k) && !inline.has(k) && !by2.has(k)); assert.deepEqual(lost, []);
});
