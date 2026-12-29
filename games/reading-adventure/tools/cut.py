"""Cuts a sheet of separate pieces (transparent background) into single pictures.
  python3 tools/cut.py SHEET OUT ROWS name name ...     names row by row, left to right; "-" skips a piece
ROWS: pieces per row, such as 4,4 . Pieces are found by their outline, not by a grid; crumbs join the nearest piece.
All pieces of a sheet keep one scale: the largest side becomes 512. With --same (heads), all get one canvas size, lined up by their outline."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage as N
same = '--same' in sys.argv; src, out, rows, *names = [a for a in sys.argv[1:] if a != '--same']; rows = [int(x) for x in rows.split(',')]
im = np.array(Image.open(src).convert('RGBA')); a = im[..., 3]
if a.min() > 0: sys.exit('the background is not transparent')
lab, n = N.label(a > 100, np.ones((3, 3))); area = N.sum(a > 100, lab, range(1, n + 1)); big = [i for i in np.argsort(-area)[:sum(rows)]]
if len(big) < sum(rows) or area[big[-1]] < .004 * a.size: print('warning: pieces may touch, found', n, 'largest', sorted(map(int, area))[-sum(rows) - 2:])
cm = N.center_of_mass(a > 100, lab, [i + 1 for i in big]); order = sorted(range(len(big)), key=lambda j: cm[j][0]); got = []; k = 0
for r in rows: got += sorted(order[k:k + r], key=lambda j: cm[j][1]); k += r
own = np.zeros(lab.shape, np.int32)
for q, j in enumerate(got): own[lab == big[j] + 1] = q + 1
ix = N.distance_transform_edt(own == 0, return_distances=False, return_indices=True); near = own[ix[0], ix[1]]; pics = []
for q in range(len(got)):
    o = im.copy(); o[(near != q + 1) | (a < 12)] = 0; p = Image.fromarray(o); pics.append(p.crop(p.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()))
if same:
    print('head sizes', [p.size for p in pics]); w, h = pics[0].size
    pics = [p.resize((w, h), Image.LANCZOS) if abs(p.width / w - 1) < .06 and abs(p.height / h - 1) < .06 else p for p in pics]; W = max(p.width for p in pics); H = max(p.height for p in pics)
    fit = []
    for p in pics: c = Image.new('RGBA', (W, H)); c.alpha_composite(p, ((W - p.width) // 2, H - p.height)); fit.append(c)
    pics = fit
z = min(1, 512 / max(max(p.size) for p in pics)); os.makedirs(out, exist_ok=True)
for p, name in zip(pics, names):
    if name != '-': p.convert('RGBa').resize((round(p.width * z), round(p.height * z)), Image.LANCZOS).convert('RGBA').save(os.path.join(out, name + '.png')); print(name, round(p.width * z), round(p.height * z))
