"""The pieces of the world map, cut from the paintings that are already in art/ (no new drawing): for every stage the far half and the ground of its arena with a cloudy edge,
two banks of cloud from the opening painting, and the two halves of the fog that lies over a stage which is not open.
  python3 tools/mapart.py          writes art/map/{back,floor}-<boss>.webp, cloud-a|b, fog-l|r; then run tools/art.py
Needs Pillow and numpy."""
import os, random
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
art = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'art')
W, H, HOR = 1200, 780, 330   # one stage; HOR: where the ground begins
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
# zone painting, where its ground begins, then per stage: mirrored, a tint and how strong
ZONE = {'rung': ('forest', .625), 'dao': ('swamp', .655), 'hang': ('cave', .62), 'vuc': ('abyss', .625)}
STAGE = {'sau': ('rung', 0, None, 0), 'nhen': ('rung', 1, (120, 150, 90), .3), 'cu': ('rung', 0, (100, 130, 170), .38), 'qua': ('rung', 1, (170, 130, 110), .34), 'coc': ('dao', 0, None, 0), 'cao': ('dao', 1, (165, 135, 125), .4), 'ran': ('hang', 0, None, 0), 'kynhong': ('hang', 1, (190, 90, 80), .5), 'muc': ('vuc', 0, None, 0), 'bachtuoc': ('vuc', 1, (140, 110, 180), .42)}
for n, (bid, (z, flip, rgb, k)) in enumerate(STAGE.items()):
    name, hor = ZONE[z]; im = scene(name)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if rgb: im = tint(im, rgb, k)
    im = ImageEnhance.Contrast(im).enhance(1.05); s = 1300 / im.width; top = round(im.height * hor); mask = puffs(n, W, H, (104, 40, W - 104, H - 96), 74)
    far = im.crop((0, 0, im.width, top + 26)).resize((1300, round((top + 26) * s)), Image.LANCZOS); lay = Image.new('RGBA', (W, H)); lay.paste(far, (-50, HOR - round(top * s)))
    y = np.mgrid[0:H, 0:W][0]; m = np.asarray(mask).astype(float) * (1 - smooth(y, HOR + 4, HOR + 24)); lay.putalpha(Image.fromarray(np.minimum(m, np.asarray(lay.getchannel('A'))).astype('uint8'))); save(lay.crop((0, 0, W, HOR + 40)), 'back-' + bid)
    low = im.crop((0, top, im.width, im.height)).resize((1300, 372), Image.LANCZOS); lay = Image.new('RGBA', (W, H)); lay.paste(low, (-50, HOR)); m = np.asarray(mask).astype(float) * smooth(y, HOR - 2, HOR + 10); lay.putalpha(Image.fromarray(np.minimum(m, np.asarray(lay.getchannel('A'))).astype('uint8')))
    # the ground lies on clouds
    a, b = (A, B) if n % 2 else (A.transpose(Image.FLIP_LEFT_RIGHT), B.transpose(Image.FLIP_LEFT_RIGHT)); put = lambda c, x, y, w: lay.alpha_composite(c.resize((w, round(c.height * w / c.width)), Image.LANCZOS), (x, y))
    put(b, 40, 780 - round(b.height * 1.05) - 8, 630); put(a, 500, 780 - round(a.height * 1.05) - 8, 660); save(lay.crop((0, HOR - 10, W, H)), 'floor-' + bid)
save(A, 'cloud-a'); save(B, 'cloud-b')
# fog: the same clouds, paler, heaped up until nothing behind them shows
for side in 'lr':
    f = Image.new('RGBA', (820, 700), (66, 54, 74, 255)); rnd = random.Random(side); rows = 13
    for i in range(rows):
        for x in range(-260 + (i % 2) * 150, 820, 330):
            c = [A, B][rnd.random() > .5]; w = rnd.randint(470, 620); c = c.resize((w, round(c.height * w / c.width * 1.2)), Image.LANCZOS); c = c.transpose(Image.FLIP_LEFT_RIGHT) if rnd.random() > .5 else c
            g = Image.merge('RGB', [c.convert('L').point(lambda v, p=p, i=i: int(min(255, 22 + i * 3 + v * p))) for p in (1.2, 1.0, 1.3)]).convert('RGBA'); g.putalpha(c.getchannel('A')); q = Image.new('RGBA', f.size); q.paste(g, (x + rnd.randint(-50, 50), -60 + i * 50)); f.alpha_composite(q)
    f.putalpha(puffs(7 if side == 'l' else 8, 820, 700, (96, 100, 724, 600), 78)); save(f, 'fog-' + side)
