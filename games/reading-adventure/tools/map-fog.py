"""World map plates from Tino's reference painting: small creatures painted out so the game can
place its own, plus a fogged night version for locked zones. Usage: map.py reference.png outdir"""
import sys, cv2, numpy as np
src, out = sys.argv[1:3]; im = cv2.imread(src); H, W = im.shape[:2]
# hole ellipse (x, y, rx, ry) around each small creature
HOLES = [(212,298,46,52),(300,317,48,36),(394,328,56,48),(506,330,56,50),(668,430,38,38),(742,460,38,38),(817,486,38,40),(895,490,38,42),
 (1040,481,48,46),(1110,508,46,38),(1183,490,32,40),(1283,710,46,48),(1383,710,52,52),(1511,695,80,68),(196,737,36,42)]
rng = np.random.default_rng(1); f = im.astype(np.float32)
brush = cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),sigmaX=11,sigmaY=2.4); brush /= brush.std()
soft = cv2.medianBlur(im, 9).astype(np.float32); yy, xx = np.mgrid[0:H,0:W].astype(np.float32)
for x,y,rx,ry in HOLES:
    # ground colour from the rim of the hole, leaving out ink lines and the glowing path
    P = []
    for t in np.linspace(0,2*np.pi,48,endpoint=False):
        px, py = int(x+np.cos(t)*rx*1.14), int(y+np.sin(t)*ry*1.14); c = soft[py,px]
        hall = y > 700 and x < 400
        if (120 < c.mean() < 200) if hall else (30 < c.mean() < 125 and c[2] < (110 if 1000 < x < 1200 else 165)): P.append((px,py,c))
    med = np.median([p[2] for p in P],0); P = [p for p in P if np.abs(p[2]-med).max() < 42]
    y0,y1,x0,x1 = y-ry-8,y+ry+8,x-rx-8,x+rx+8; X,Y = xx[y0:y1,x0:x1],yy[y0:y1,x0:x1]; num = np.zeros(X.shape+(3,),np.float32); den = np.zeros(X.shape,np.float32)
    for px,py,c in P: w = 1/((X-px)**2+(Y-py)**2+500); num += w[...,None]*c; den += w
    fill = num/den[...,None]; b = brush[y0:y1,x0:x1]; fill += (np.where(b>1.1,9,0)+np.where(b<-1.2,-11,0)+b*2)[...,None]
    m = np.zeros((H,W),np.uint8); cv2.ellipse(m,(x,y),(rx,ry),0,0,360,255,-1); a = (cv2.GaussianBlur(m,(0,0),2.2)[y0:y1,x0:x1]/255.)[...,None]
    f[y0:y1,x0:x1] = f[y0:y1,x0:x1]*(1-a)+fill*a
# relight the stretches of path that ran under a creature
glow = np.zeros((H,W),np.uint8); core = glow.copy()
for a,b in [((468,371),(500,370)),((520,369),(552,366)),((1080,548),(1158,535))]:
    a, b = np.array(a,float), np.array(b,float); n = max(1,int(np.hypot(*(b-a))//19))
    for i in range(n): p, q = a+(b-a)*(i+.2)/n, a+(b-a)*(i+.8)/n; [cv2.line(l,tuple(p.astype(int)),tuple(q.astype(int)),255,w,cv2.LINE_AA) for l,w in ((glow,10),(core,5))]
g1 = cv2.GaussianBlur(glow,(0,0),4)[...,None]/255.; c1 = core[...,None]/255.
f = f*(1-g1*.8)+np.array([50,140,240])*g1*.8; f = f*(1-c1)+np.array([190,235,255])*c1
im = np.clip(f,0,255).astype(np.uint8)
cv2.imwrite(out+'/map.webp', im, [cv2.IMWRITE_WEBP_QUALITY, 88])
# locked look: drained, dark plum
g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)/255
night = np.stack([g*92+22, g*70+12, g*84+18],-1)
ZONES = {'dao':[(560,360),(640,300),(700,215),(800,200),(900,240),(985,370),(965,470),(940,560),(925,650),(860,690),(830,830),(740,830),(610,850),(540,650),(530,560)],
 'hang':[(950,545),(960,430),(1070,330),(1100,250),(1190,270),(1280,390),(1345,450),(1320,560),(1240,640),(1130,640),(1090,700),(1020,790),(935,660)],
 'vuc':[(1050,650),(1130,590),(1300,560),(1330,470),(1440,410),(1560,440),(1640,540),(1672,620),(1672,800),(1590,930),(1180,941),(1060,900)],
 'final':[(1250,330),(1270,200),(1260,60),(1330,0),(1672,0),(1672,410),(1520,430),(1420,470),(1330,470),(1290,430)],
 'rung':[(15,290),(60,120),(250,50),(520,100),(640,260),(600,410),(560,480),(440,600),(330,540),(180,500),(40,390)]}
for k,p in ZONES.items():
    m = np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(p)],255); m = cv2.GaussianBlur(m,(0,0),16)
    x,y,w,h = cv2.boundingRect((m>4).astype(np.uint8)); a = (m*.9).astype(np.uint8)
    cv2.imwrite(f'{out}/fog-{k}.webp', np.dstack([night.astype(np.uint8),a])[y:y+h,x:x+w], [cv2.IMWRITE_WEBP_QUALITY, 80]); print(k,x,y,w,h)
