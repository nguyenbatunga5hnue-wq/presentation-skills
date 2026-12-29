"""Checks the illustrations and tells the game which ones exist.
  python3 tools/art.py              check art/ and rewrite art/files.js
  python3 tools/art.py FOLDER       first bring in PNG/WebP files from FOLDER (same names as in assets.js), fitted to size
File names in FOLDER: boss/sau.png or boss-sau.png both work. Needs Pillow and node."""
import json, os, subprocess, sys
from PIL import Image
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); art = os.path.join(root, 'art')
A = json.loads(subprocess.check_output(['node', '-e', "global.window={};console.log(JSON.stringify(require(process.argv[1]).list))", os.path.join(root, 'assets.js')]))
flat = {k.replace('/', '-'): k for k in A}; bad = []

def bring(folder):
    for d, _, fs in os.walk(folder):
        for f in sorted(fs):
            stem, ext = os.path.splitext(f)
            if ext.lower() not in ('.png', '.webp'): continue
            rel = os.path.relpath(os.path.join(d, stem), folder).replace(os.sep, '/'); k = rel if rel in A else flat.get(rel.replace('/', '-')) or flat.get(stem)
            if not k: bad.append(f'{rel}{ext}: no such name in assets.js'); continue
            a = A[k]; im = Image.open(os.path.join(d, f)).convert('RGBA' if a['alpha'] else 'RGB')
            if a['alpha'] and im.getextrema()[3][0] > 0: bad.append(f'{k}: the background is not transparent'); continue
            # the empty margin round a predator goes, so that every animal is shown as large as its body
            if a['group'] == 'predator': im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())
            s = min(1, a['w'] / im.width if im.width / im.height >= a['w'] / a['h'] else a['h'] / im.height)
            if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
            out = os.path.join(art, k + '.webp'); os.makedirs(os.path.dirname(out), exist_ok=True); im.save(out, quality=90, method=6)
            if os.path.exists(out[:-5] + '.png'): os.remove(out[:-5] + '.png')

if len(sys.argv) > 1: bring(sys.argv[1])
# art/draft/ holds stand-ins cut from concept sheets: shown until the finished file is in art/, never counted as done
files = {}
for k, a in A.items():
    for sub, ext in (('', '.webp'), ('', '.png'), ('draft/', '.webp'), ('draft/', '.png')):
        p = os.path.join(art, sub + k + ext)
        if not os.path.exists(p): continue
        im = Image.open(p)
        if a['alpha'] and (im.mode not in ('RGBA', 'LA', 'P') or im.convert('RGBA').getextrema()[3][0] > 0): bad.append(f'{k}: the background is not transparent')
        if not sub and a['group'] != 'part' and im.width < a['w'] / 2 and im.height < a['h'] / 2: bad.append(f'{k}: {im.width} x {im.height} is small, wanted {a["w"]} x {a["h"]}')
        if os.path.getsize(p) > 3e6: bad.append(f'{k}: over 3 MB, run it through this tool')
        files[k] = [sub + k + ext, im.width, im.height] + ([1] if sub else []); break
os.makedirs(art, exist_ok=True)
open(os.path.join(art, 'files.js'), 'w').write('/* written by tools/art.py: file, width, height, 1 = draft */\nwindow.ART_FILES = ' + json.dumps(files, indent=0) + ';\n')
need = [k for k in A if not A[k]['optional']]; done = [k for k in files if len(files[k]) < 4]; print(f'{sum(k in done for k in need)} of {len(need)} needed pictures finished, {sum(k in files and k not in done for k in need)} more as drafts'); print('\n'.join(bad))
