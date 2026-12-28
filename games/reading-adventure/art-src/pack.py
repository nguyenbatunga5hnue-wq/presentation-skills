"""Crops the rendered parts, packs one atlas per boss and writes sprites.js"""
import sys, json, glob, os
from PIL import Image
tmp, root = sys.argv[1:3]; out = root+'/img'; meta = json.load(open(tmp+'/meta.json')); S = {}
def save(im, name, q=86): im.save(f'{out}/{name}.webp', quality=q, method=6)
for k, parts in meta.items():
    items = []
    for i,(n,px,py) in enumerate(parts):
        for t in 'ar':
            im = Image.open(f'{tmp}/boss-{k}-{i}-{t}.png'); bb = im.getbbox(); items.append((i,t,im.crop(bb),bb))
    x=y=row=0; W=1200; pos=[]
    for it in items:
        w,h = it[2].size
        if x+w>W: x=0; y+=row+4; row=0
        pos.append((x,y)); x+=w+4; row=max(row,h)
    A = Image.new('RGBA',(W,y+row)); P=[{'n':n,'o':[round((px+100)*.9),round((py+60)*.9)]} for n,px,py in parts]
    for (i,t,im,bb),q in zip(items,pos): A.paste(im,q); P[i][t]=[q[0],q[1],im.width,im.height,bb[0],bb[1]]
    save(A,'boss-'+k); S[k]=P; save(Image.open(f'{tmp}/b-{k}.png'),'b-'+k)
for f in glob.glob(tmp+'/[wdu]-*.png'): save(Image.open(f), os.path.basename(f)[:-4])
for f in glob.glob(tmp+'/s-*.png'): save(Image.open(f).convert('RGB'), os.path.basename(f)[:-4], 80)
for n,c,r in (('body',7,6),('head',8,1),('gear',7,1)):
    A = Image.new('RGBA',(204*c,246*r))
    for i in range(c):
        for j in range(r): A.paste(Image.open(f'{tmp}/h-{n}-{j}-{i}.png'),(204*i,246*j))
    save(A,'hero-'+n)
open(root+'/sprites.js','w').write('/* written by art-src/pack.py: atlas rectangles [sx, sy, w, h, x, y] and joints on a 720 x 576 canvas */\nwindow.SPRITES = '+json.dumps(S,separators=(',',':'))+';\n')
print('files',len(os.listdir(out)),'KB',sum(os.path.getsize(out+'/'+f) for f in os.listdir(out))//1024)
