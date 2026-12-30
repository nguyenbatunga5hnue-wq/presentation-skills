"""The pieces of the world map, cut from the paintings that are already in art/ (no new drawing): for every stage its floating island and a stepping stone for its monsters,
two banks of cloud from the opening painting, and the two halves of the fog that lies over a stage which is not open.
  python3 tools/mapart.py          writes art/map/{isle,stone}-<boss>.webp, cloud-a|b, fog-l|r|f; then run tools/art.py
Needs Pillow and numpy."""
import os, random
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
art = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'art')
scene = lambda n: Image.open(f'{art}/scene/{n}.webp').convert('RGB')
smooth = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
def save(im, name): im.save(f'{art}/map/{name}.webp', quality=86, method=6); print(name, im.size, os.path.getsize(f'{art}/map/{name}.webp') // 1024, 'KB')

def bank(box, rim, thr):
    """a cloud bank: solid from its bright upper rim down, soft at the sides and below; `rim` is a line a little above it, everything over that line is not cloud"""
    im = scene('title').crop(box); a = np.asarray(im).astype(float); lum = a @ [.35, .4, .25]; h, w = lum.shape
    k = 4; m = Image.new('L', (w * k, h * k)); ImageDraw.Draw(m).polygon([(0, h * k)] + [((x - box[0]) * k, (y - box[1]) * k) for x, y in rim] + [(w * k, h * k)], fill=255); m = np.asarray(m.resize((w, h), Image.LANCZOS)).astype(float) / 255
    on = smooth(np.asarray(Image.fromarray(lum.astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))).astype(float), thr, thr + 9) * m
    al = np.maximum.accumulate(on, 0); y, x = np.mgrid[0:h, 0:w]; al *= smooth(x, 0, w * .14) * smooth(w - x, 0, w * .14) * smooth(h - y, 0, h * .3)
    out = im.convert('RGBA'); out.putalpha(Image.fromarray((al * 255).astype('uint8'))); return out
A = bank((820, 800, 1450, 941), [(820, 910), (870, 890), (950, 886), (1010, 862), (1075, 864), (1100, 878), (1112, 850), (1180, 826), (1245, 840), (1262, 868), (1300, 842), (1390, 806), (1450, 770)], 44)
B = bank((0, 690, 600, 941), [(0, 690), (60, 704), (84, 756), (120, 768), (200, 752), (290, 782), (316, 836), (400, 856), (480, 890), (520, 906), (600, 926)], 44)

def puffs(seed, w, h, box, r):
    """an uneven cloudy outline"""
    rnd = random.Random(seed); m = Image.new('L', (w, h)); d = ImageDraw.Draw(m); x0, y0, x1, y1 = box; d.ellipse(box, fill=255); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    for i in range(34):
        t = i / 34 * 2 * np.pi + rnd.random() * .15; q = r * (.55 + rnd.random() * .7); x, y = cx + (x1 - x0) / 2 * .93 * np.cos(t), cy + (y1 - y0) / 2 * .93 * np.sin(t); d.ellipse((x - q, y - q * .8, x + q, y + q * .8), fill=255)
    return m.filter(ImageFilter.GaussianBlur(13))

def tint(im, rgb, k): return Image.blend(im, Image.merge('RGB', [im.convert('L').point(lambda v, c=c: int(min(255, v * c / 128))) for c in rgb]), k)
# zone, mirrored, a tint and how strong: every stage has its zone's floating island, told apart by its colours
STAGE = {'sau': ('rung', 0, None, 0), 'nhen': ('rung', 1, (165, 140, 90), .42), 'cu': ('rung', 0, (95, 125, 175), .45), 'qua': ('rung', 1, (185, 115, 100), .42), 'coc': ('dao', 0, None, 0), 'cao': ('dao', 1, (175, 130, 110), .42), 'ran': ('hang', 0, None, 0), 'kynhong': ('hang', 1, (195, 100, 75), .45), 'muc': ('vuc', 0, None, 0), 'bachtuoc': ('vuc', 1, (150, 100, 185), .5)}
# stepping stones for the monsters: a piece of the ground and cliff of the same island. The line goes over the ground; the cliff keeps its own lower edge
STONE = {'rung': [(698, 955), (735, 900), (830, 874), (940, 868), (1030, 882), (1056, 912), (1050, 1104), (698, 1104)],
         'dao': [(690, 830), (640, 742), (700, 728), (770, 730), (860, 726), (960, 728), (1040, 716), (1092, 728), (1092, 760), (1206, 760), (1206, 986), (700, 986)],
         'hang': [(716, 826), (742, 800), (800, 780), (900, 774), (990, 782), (1048, 812), (1040, 850), (1000, 1004), (716, 1004)],
         'vuc': [(190, 790), (225, 742), (320, 708), (395, 716), (445, 765), (480, 790), (560, 768), (654, 812), (654, 910), (590, 945), (575, 1068), (190, 1068)]}
for bid, (z, flip, rgb, k) in STAGE.items():
    src = Image.open(f'{art}/map/island-{z}.webp').convert('RGBA')
    def dress(im, w, name):
        al = im.getchannel('A'); c = im.convert('RGB'); c = tint(c, rgb, k) if rgb else c; c.putalpha(al); c = c.transpose(Image.FLIP_LEFT_RIGHT) if flip else c; c = c.crop(c.getbbox()) if name[:5] == 'stone' else c; save(c.resize((w, round(c.height * w / c.width)), Image.LANCZOS), name)
    dress(src, 1000, 'isle-' + bid)
    m = Image.new('L', src.size); d = ImageDraw.Draw(m); d.polygon(STONE[z], fill=255); m = m.filter(ImageFilter.GaussianBlur(1.2)); im = src.copy(); top = [p for p in STONE[z] if p[1] < src.height - 60 and p[0] < 1200]
    ink = Image.new('L', src.size); ImageDraw.Draw(ink).line(top, fill=255, width=13, joint='curve'); ink = ink.filter(ImageFilter.GaussianBlur(1.2)); a0 = np.asarray(src.getchannel('A')).astype(float) / 255
    im.paste((20, 12, 18, 255), (0, 0), ink); al = np.minimum(np.maximum(np.asarray(m), np.asarray(ink)).astype(float), 255) * a0; im.putalpha(Image.fromarray(al.astype('uint8'))); dress(im, 340, 'stone-' + bid)
save(A, 'cloud-a'); save(B, 'cloud-b')
# fog: the same clouds, paler, heaped up until nothing behind them shows
for side in 'lr':
    f = Image.new('RGBA', (820, 700), (66, 54, 74, 255)); rnd = random.Random(side); rows = 13
    for i in range(rows):
        for x in range(-260 + (i % 2) * 150, 820, 330):
            c = [A, B][rnd.random() > .5]; w = rnd.randint(470, 620); c = c.resize((w, round(c.height * w / c.width * 1.2)), Image.LANCZOS); c = c.transpose(Image.FLIP_LEFT_RIGHT) if rnd.random() > .5 else c
            g = Image.merge('RGB', [c.convert('L').point(lambda v, p=p, i=i: int(min(255, 22 + i * 3 + v * p))) for p in (1.2, 1.0, 1.3)]).convert('RGBA'); g.putalpha(c.getchannel('A')); q = Image.new('RGBA', f.size); q.paste(g, (x + rnd.randint(-50, 50), -60 + i * 50)); f.alpha_composite(q)
    f.putalpha(puffs(7 if side == 'l' else 8, 820, 700, (96, 100, 724, 600), 78)); save(f, 'fog-' + side)
    if side == 'l':   # the lower half once more, to lie in front of the island
        f = f.resize((900, 600), Image.LANCZOS); y = np.mgrid[0:600, 0:900][0]; f.putalpha(Image.fromarray((np.asarray(f.getchannel('A')).astype(float) * smooth(y, 276, 372)).astype('uint8'))); save(f, 'fog-f')
