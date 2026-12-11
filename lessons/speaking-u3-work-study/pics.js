(function(){
const K={ink:'#16213A',skin:'#F3C6A0',blue:'#3E6FD8',sky:'#9CC3F5',orange:'#E9925A',green:'#4CAF7A',leaf:'#6BB36B',red:'#D9534F',
  yellow:'#F2B84B',purple:'#8E6CC8',pink:'#E8618C',gray:'#C9D1DC',dark:'#5A6478',brown:'#A0704A',white:'#FFFFFF',teal:'#2BA39A',paper:'#FFF8E6'};
const A=(cls,ox,oy,inner,d=0,dur)=>`<g class="${cls}" style="transform-origin:${ox}px ${oy}px;animation-delay:${d}s${dur?`;animation-duration:${dur}s`:''}">${inner}</g>`;
const ln=(x1,y1,x2,y2,c=K.ink,w=8)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const pl=(pts,c=K.ink,w=8,f='none')=>`<polyline points="${pts}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ci=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const el=(x,y,rx,ry,f,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${x2}/>`;
const re=(x,y,w,h,f,r=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const pa=(d,f,x2='')=>`<path d="${d}" fill="${f}" ${x2}/>`;
const st=(c=K.ink,w=4)=>`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const tx=(x,y,t,sz=20,f=K.ink,x2='')=>`<text x="${x}" y="${y}" font-size="${sz}" font-weight="800" text-anchor="middle" fill="${f}" font-family="Be Vietnam Pro, Arial, sans-serif" ${x2}>${t}</text>`;
const sh=(x,y=252,w=60)=>el(x,y,w,7,K.ink,'opacity=".08"');

/* ---- a simple person, feet at (x,y) ---- */
function person(x,y,o={}){const s=o.s||1,c=o.c||K.blue,sk=K.skin,lc=o.leg||K.ink,w=8*s;
  const hy=y-110*s,sy=y-86*s,hip=y-44*s;let legs;
  if(o.sit)legs=pl(`${x-4*s},${hip} ${x+28*s},${hip} ${x+28*s},${y}`,lc,w)+pl(`${x+6*s},${hip} ${x+34*s},${hip} ${x+34*s},${y}`,lc,w);
  else if(o.run)legs=A('a-swing',x,hip,ln(x,hip,x,y,lc,w),0,o.run)+A('a-swing',x,hip,ln(x,hip,x,y,lc,w),-o.run/2,o.run);
  else legs=ln(x-6*s,hip,x-10*s,y,lc,w)+ln(x+6*s,hip,x+10*s,y,lc,w);
  const E={down:[[-22,-50],[22,-50]],up:[[-28,-140],[28,-140]],out:[[-46,-88],[46,-88]],front:[[22,-64],[30,-66]],hold:[[16,-70],[30,-74]],wave:[[-22,-50],[34,-140]],hips:[[-26,-60],[26,-60]]}[o.arms||'down'];
  const arm=i=>{const sx=x+(i?13:-13)*s,e=E[i],L=ln(sx,sy,x+e[0]*s,y+e[1]*s,sk,w),an=o.anim&&o.anim[i];return an?A(an,sx,sy,L,i*.25):L};
  const m=o.face||'smile',ex=x-6*s,ex2=x+6*s,ey=hy-1*s;
  const eyes=m==='sleep'?ln(ex-3*s,ey,ex+3*s,ey,K.ink,2*s)+ln(ex2-3*s,ey,ex2+3*s,ey,K.ink,2*s):ci(ex,ey,2.4*s,K.ink)+ci(ex2,ey,2.4*s,K.ink);
  const mouth={smile:`<path d="M${x-6*s} ${hy+6*s} Q${x} ${hy+12*s} ${x+6*s} ${hy+6*s}" fill="none" ${st(K.ink,2.2*s)}/>`,
    sad:`<path d="M${x-6*s} ${hy+10*s} Q${x} ${hy+4*s} ${x+6*s} ${hy+10*s}" fill="none" ${st(K.ink,2.2*s)}/>`,
    wow:ci(x,hy+8*s,3.4*s,K.ink),sleep:ci(x,hy+8*s,2*s,K.ink),
    flat:ln(x-5*s,hy+8*s,x+5*s,hy+8*s,K.ink,2.2*s),grin:`<path d="M${x-7*s} ${hy+5*s} Q${x} ${hy+15*s} ${x+7*s} ${hy+5*s}Z" fill="${K.ink}"/>`,
    angry:ln(x-5*s,hy+9*s,x+5*s,hy+9*s,K.ink,2.2*s)+ln(ex-4*s,ey-6*s,ex+3*s,ey-3*s,K.ink,2*s)+ln(ex2+4*s,ey-6*s,ex2-3*s,ey-3*s,K.ink,2*s)}[m];
  const hair=`<path d="M${x-16*s} ${hy-2*s} A${16*s} ${16*s} 0 0 1 ${x+16*s} ${hy-2*s} Q${x} ${hy-8*s} ${x-16*s} ${hy-2*s}Z" fill="${o.hair||K.ink}"/>`;
  const cheeks=m==='angry'?ci(ex-3*s,hy+5*s,4*s,K.red,'opacity=".5"')+ci(ex2+3*s,hy+5*s,4*s,K.red,'opacity=".5"'):'';
  return legs+re(x-15*s,y-96*s,30*s,54*s,c,10*s)+arm(0)+arm(1)+ci(x,hy,16*s,o.skin||sk)+hair+eyes+mouth+cheeks;}

/* ---- props ---- */
const ball=(x,y,r=14)=>ci(x,y,r,K.white,st(K.ink,3))+pa(`M${x} ${y-r*.45}l${r*.42} ${r*.3}-${r*.16} ${r*.5}h-${r*.52}l-${r*.16}-${r*.5}z`,K.ink);
const book=(x,y,w=70,h=18,c=K.blue)=>re(x,y,w,h,c,3)+re(x+w-10,y+3,6,h-6,K.white,1);
const openBook=(x,y,w=130,c=K.blue)=>pa(`M${x-w/2} ${y-6}Q${x-w/4} ${y-20} ${x} ${y-6}V${y+40}Q${x-w/4} ${y+26} ${x-w/2} ${y+40}Z`,K.white,st(K.ink,3))+pa(`M${x+w/2} ${y-6}Q${x+w/4} ${y-20} ${x} ${y-6}V${y+40}Q${x+w/4} ${y+26} ${x+w/2} ${y+40}Z`,K.white,st(K.ink,3))+pa(`M${x-w/2-6} ${y+40}Q${x-w/4} ${y+30} ${x} ${y+46}Q${x+w/4} ${y+30} ${x+w/2+6} ${y+40}V${y+48}H${x-w/2-6}Z`,c);
const lines=(x,y,w,n,gap=10,c=K.gray)=>Array.from({length:n},(_,i)=>ln(x,y+i*gap,x+w*(i%3===2?.6:1),y+i*gap,c,4)).join('');
const note=(x,y,c=K.purple,s=1)=>el(x,y,9*s,7*s,c,`transform="rotate(-20 ${x} ${y})"`)+ln(x+8*s,y-2*s,x+8*s,y-34*s,c,3.5*s)+pa(`M${x+8*s} ${y-34*s}q${12*s} ${6*s} ${10*s} ${18*s}`,'none',st(c,3.5*s));
const heart=(x,y,s=1,c=K.pink)=>pa(`M${x} ${y+12*s}C${x-22*s} ${y-2*s} ${x-12*s} ${y-20*s} ${x} ${y-8*s}C${x+12*s} ${y-20*s} ${x+22*s} ${y-2*s} ${x} ${y+12*s}Z`,c);
const cloud=(x,y,s=1,c=K.white,x2='')=>`<g ${x2}>${ci(x-18*s,y,14*s,c)+ci(x,y-8*s,18*s,c)+ci(x+18*s,y,14*s,c)+re(x-30*s,y,60*s,14*s,c,7*s)}</g>`;
const star=(x,y,r=10,c=K.yellow)=>pa(`M${x} ${y-r}L${x+r*.3} ${y-r*.3}L${x+r} ${y}L${x+r*.3} ${y+r*.3}L${x} ${y+r}L${x-r*.3} ${y+r*.3}L${x-r} ${y}L${x-r*.3} ${y-r*.3}Z`,c);
const phone=(x,y,w=70,h=120,inner='')=>re(x,y,w,h,K.ink,12)+re(x+6,y+12,w-12,h-24,K.white,4)+inner;
const clock=(x,y,r=34,sp=4)=>ci(x,y,r,K.white,st(K.ink,5))+ln(x,y,x,y-r*.5,K.ink,5)+A('a-spin',x,y,ln(x,y,x+r*.7,y,K.red,4),0,sp)+ci(x,y,4,K.ink);
const wheel=(x,y,r=12)=>ci(x,y,r,K.ink)+ci(x,y,r*.4,K.gray);
const car=(x,y,c=K.red,s=1)=>pa(`M${x-50*s} ${y-14*s}V${y-30*s}Q${x-48*s} ${y-36*s} ${x-30*s} ${y-36*s}L${x-18*s} ${y-56*s}H${x+22*s}L${x+36*s} ${y-36*s}Q${x+50*s} ${y-34*s} ${x+52*s} ${y-26*s}V${y-14*s}Z`,c)+re(x-12*s,y-52*s,14*s,14*s,K.sky,2)+re(x+6*s,y-52*s,14*s,14*s,K.sky,2)+wheel(x-30*s,y-12*s,11*s)+wheel(x+32*s,y-12*s,11*s);
const bus=(x,y,c=K.yellow,w=170,faces=0)=>re(x-w/2,y-86,w,72,c,12)+Array.from({length:Math.floor((w-30)/34)},(_,i)=>re(x-w/2+12+i*34,y-76,26,26,K.sky,4)+(faces?A('a-bob',0,0,ci(x-w/2+25+i*34,y-58,8,K.skin)+ci(x-w/2+25+i*34,y-64,8,K.ink,'opacity=".9"'),i*.15,.8+(i%3)*.2):'')).join('')+re(x-w/2,y-36,w,6,K.ink,0,'opacity=".15"')+wheel(x-w/2+34,y-12,13)+wheel(x+w/2-34,y-12,13);
const bike=(x,y,c=K.teal)=>wheel(x-30,y-18,18)+ci(x-30,y-18,12,'#fff')+wheel(x+30,y-18,18)+ci(x+30,y-18,12,'#fff')+pl(`${x-30},${y-18} ${x-6},${y-46} ${x+20},${y-46} ${x+30},${y-18} ${x+2},${y-18} ${x-6},${y-46}`,c,5)+ln(x+20,y-46,x+16,y-58,K.ink,5);
const moto=(x,y,c=K.red)=>wheel(x-30,y-14,14)+wheel(x+30,y-14,14)+pa(`M${x-40} ${y-24}Q${x-20} ${y-50} ${x+10} ${y-40}L${x+34} ${y-30}L${x+30} ${y-20}H${x-30}Z`,c)+ln(x+22,y-36,x+30,y-60,K.ink,5);
const tree=(x,y,s=1)=>re(x-6*s,y-50*s,12*s,50*s,K.brown,3)+A('a-sway',x,y-40*s,ci(x,y-80*s,34*s,K.leaf)+ci(x-24*s,y-60*s,22*s,K.green)+ci(x+24*s,y-62*s,22*s,K.green));
const drop=(x,y,c=K.sky,s=1)=>pa(`M${x} ${y-10*s}Q${x+8*s} ${y} ${x} ${y+6*s}Q${x-8*s} ${y} ${x} ${y-10*s}Z`,c);
const svg=(inner,bg)=>`<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${bg?re(0,0,400,300,bg):''}${inner}</svg>`;
const floaty=(xs,y,mk,dur=2.4)=>xs.map((x,i)=>A('a-float',x,y,mk(x,y),i*dur/xs.length,dur)).join('');

/* ---------------- Unit 2 · leisure vocabulary (same drawing kit as Unit 1) ---------------- */
const glasses=(x,y,s=1)=>ci(x-7*s,y,6*s,'none',st(K.ink,2.2*s))+ci(x+7*s,y,6*s,'none',st(K.ink,2.2*s))+ln(x-1*s,y,x+1*s,y,K.ink,2*s);
const stack=(x,y,n=4)=>Array.from({length:n},(_,i)=>book(x-36+(i%2)*6,y-18*(i+1),76,16,[K.blue,K.red,K.green,K.purple,K.orange][i%5])).join('');
const sweat=(x,y,n=3)=>Array.from({length:n},(_,i)=>A('a-float',x+i*12,y,drop(x+i*12,y,K.sky,1.3),i*.5,1.6)).join('');
const battery=(x,y,w=150,h=80,c=K.green)=>re(x,y,w,h,K.white,12,st(K.ink,6))+re(x+w,y+h/2-14,12,28,K.ink,4)
  +A('a-fillup',x+8,y+h/2,re(x+8,y+8,w-16,h-16,c,6),0,2.6)+pa(`M${x+w/2+6} ${y+12}l-22 32h18l-8 26 26-36h-18z`,K.yellow,st(K.ink,2));
const steam=(x,y)=>[0,1,2].map(i=>A('a-float',x-30+i*30,y,cloud(x-30+i*30,y,.55,'#E6EBF2'),i*.7,2.1)).join('');
const sieve=(x,y)=>pa(`M${x-80} ${y}h160q0 70-80 70t-80-70z`,K.gray,st(K.ink,5))+Array.from({length:12},(_,i)=>ci(x-50+(i%6)*20,y+18+Math.floor(i/6)*20,4,K.ink)).join('')+ln(x+80,y,x+140,y-20,K.dark,10);
const sparkles=(pts,c=K.yellow)=>pts.map(([x,y],i)=>A('a-glow',x,y,star(x,y,12,c),i*.3,1.4)).join('');
const tv=(x,y,w=150,h=96,inner='')=>re(x,y,w,h,K.ink,10)+re(x+8,y+8,w-16,h-16,K.sky,4)+inner+ln(x+w/2,y+h,x+w/2,y+h+16,K.ink,8)+ln(x+w/2-30,y+h+18,x+w/2+30,y+h+18,K.ink,8);
const chair=(x,y,c=K.orange)=>re(x-48,y-60,96,24,c,10)+re(x-56,y-110,22,80,c,10)+re(x+34,y-110,22,80,c,10)+re(x-40,y-120,80,60,c,14,'opacity=".85"')+ln(x-40,y-36,x-40,y,K.brown,8)+ln(x+40,y-36,x+40,y,K.brown,8);
const cal=(x,y)=>re(x,y,130,110,K.white,10,st(K.ink,5))+re(x,y,130,28,K.red,10)+Array.from({length:12},(_,i)=>{const cx=x+20+(i%4)*30,cy=y+46+Math.floor(i/4)*24;return [2,5,7,10].includes(i)?tx(cx,cy+7,'!',20,K.red):ci(cx,cy,5,K.gray)}).join('');
const headph=(x,y,s=1)=>pa(`M${x-20*s} ${y}a${20*s} ${20*s} 0 0 1 ${40*s} 0`,'none',st(K.dark,5*s))+re(x-25*s,y-4*s,9*s,16*s,K.red,4*s)+re(x+16*s,y-4*s,9*s,16*s,K.red,4*s);
const gift=(x,y)=>re(x-50,y-80,100,80,K.red,6)+re(x-58,y-100,116,24,K.pink,6)+re(x-8,y-100,16,100,K.yellow)+pa(`M${x} ${y-100}q-34-34-40-6q10 10 40 6zM${x} ${y-100}q34-34 40-6q-10 10-40 6z`,K.yellow);
const easel=(x,y)=>ln(x-50,y,x-20,y-170,K.brown,7)+ln(x+50,y,x+20,y-170,K.brown,7)+re(x-60,y-160,120,96,K.white,4,st(K.ink,4))
  +A('a-draw',0,0,`<path d="M${x-44} ${y-90}q30-50 50-10t40-30" fill="none" stroke="${K.blue}" stroke-width="8" stroke-linecap="round" stroke-dasharray="260"/>`,0,2.6)+ci(x+30,y-136,10,K.yellow);
const waves=(x,y,w=300)=>`<path d="M${x-w/2} ${y}q25-16 50 0t50 0t50 0t50 0t50 0t50 0V${y+60}H${x-w/2}z" fill="${K.sky}"/>`;


/* ---------------- Unit 3 · work & study (same drawing kit as Units 1–2) ---------------- */
const bub=(x,y,w,h,t,c=K.white,fs=22,tc=K.ink,tail=1)=>re(x-w/2,y-h/2,w,h,c,14,st(K.ink,3))+pa(`M${x-12*tail} ${y+h/2-2}l${-10*tail} 18l${26*tail} -18z`,c,st(K.ink,3))+re(x-w/2+2,y+h/2-6,w-4,6,c)+tx(x,y+fs*.35,t,fs,tc);
const board=(x,y,w,h,inner='')=>re(x,y,w,h,K.green,8,st(K.brown,8))+inner;
const gear=(x,y,r,c=K.dark,d=0,dur=3)=>A('a-spin',x,y,Array.from({length:8},(_,i)=>re(x-r*.18,y-r-r*.22,r*.36,r*.5,c,3,`transform="rotate(${i*45} ${x} ${y})"`)).join('')+ci(x,y,r,c)+ci(x,y,r*.4,K.white),d,dur);
const laptop=(x,y,w=150,inner='')=>re(x-w/2,y-w*.62,w,w*.58,K.ink,8)+re(x-w/2+8,y-w*.62+8,w-16,w*.58-16,'#1E2A44',4)+inner+pa(`M${x-w/2-16} ${y}h${w+32}l-12 -10h${-w-8}z`,K.gray,st(K.ink,3));
const coin=(x,y,r=14)=>ci(x,y,r,K.yellow,st(K.ink,3))+tx(x,y+r*.4,'$',r*1.1,K.brown);
const coins=(x,y,n)=>Array.from({length:n},(_,i)=>el(x,y-i*9,22,8,K.yellow,st(K.ink,2.5))).join('');
const bag=(x,y,s=1,c=K.green)=>pa(`M${x-30*s} ${y}q-10 -50 18 -66h${24*s}q28 16 18 66z`,c,st(K.ink,3))+re(x-12*s,y-74*s,24*s,10*s,c,4,st(K.ink,3))+tx(x,y-22*s,'$',34*s,K.white);
const scales=(x,y,c=K.brown,left='',right='')=>ln(x,y,x,y-150,c,8)+ln(x-40,y,x+40,y,c,10)+A('a-light',x,y-150,ln(x-100,y-150,x+100,y-150,c,7)+ln(x-100,y-150,x-120,y-90,K.dark,2)+ln(x-100,y-150,x-80,y-90,K.dark,2)+ln(x+100,y-150,x+80,y-90,K.dark,2)+ln(x+100,y-150,x+120,y-90,K.dark,2)+pa(`M${x-130} ${y-90}h60q-30 26-60 0z`,K.yellow,st(K.ink,3))+pa(`M${x+70} ${y-90}h60q-30 26-60 0z`,K.yellow,st(K.ink,3))+left+right,0,4)+ci(x,y-150,8,c);
const tower=(x,y,w=110,h=200,c=K.blue)=>re(x-w/2,y-h,w,h,c,6)+Array.from({length:Math.floor(h/34)*3},(_,i)=>A('a-blink',0,0,re(x-w/2+12+(i%3)*(w-24)/3,y-h+14+Math.floor(i/3)*34,(w-24)/3-10,20,K.yellow),(i*.37)%1.3,1.4+(i%4)*.3)).join('')+re(x-14,y-34,28,34,K.ink,3);
const bulb=(x,y,s=1)=>A('a-glow',x,y,ci(x,y,30*s,K.yellow,'opacity=".35"'),0,1.2)+ci(x,y,20*s,K.yellow,st(K.ink,3))+re(x-9*s,y+18*s,18*s,14*s,K.gray,3,st(K.ink,2.5))+[0,1,2,3,4].map(i=>{const a=(-160+i*35)*Math.PI/180;return ln(x+Math.cos(a)*32*s,y+Math.sin(a)*32*s,x+Math.cos(a)*44*s,y+Math.sin(a)*44*s,K.yellow,4*s)}).join('');
const paper=(x,y,w=70,h=90,c=K.white)=>re(x,y,w,h,c,4,st(K.ink,3))+lines(x+10,y+16,w-20,Math.floor((h-24)/12),12);
const stairs=(x,y,n=4,c=K.sky)=>Array.from({length:n},(_,i)=>re(x+i*50,y-(i+1)*34,52,(i+1)*34,c,2,st(K.ink,2))).join('');
const flag=(x,y,c=K.red)=>ln(x,y,x,y-80,K.ink,5)+A('a-wave',x,y-80,pa(`M${x} ${y-80}h40l-10 14 10 14h-40z`,c),0,1);
const tie=(x,y,s=1)=>pa(`M${x-4*s} ${y}h${8*s}l${4*s} ${26*s}l${-8*s} ${8*s}l${-8*s} ${-8*s}z`,K.red);
const box=(x,y,w,h,t,c=K.brown)=>re(x,y,w,h,c,4,st(K.ink,3))+tx(x+w/2,y+h/2+8,t,22,K.white);
const tray=(x,y)=>el(x,y,34,6,K.gray,st(K.ink,3))+pa(`M${x-18} ${y-6}a18 18 0 0 1 36 0z`,K.gray,st(K.ink,3))+ci(x,y-26,4,K.ink);
const clockAt=(x,y,r,h,m)=>ci(x,y,r,K.white,st(K.ink,5))+[0,3,6,9].map(i=>ln(x+Math.sin(i*Math.PI/6)*r*.8,y-Math.cos(i*Math.PI/6)*r*.8,x+Math.sin(i*Math.PI/6)*r*.9,y-Math.cos(i*Math.PI/6)*r*.9,K.ink,3)).join('')+ln(x,y,x+Math.sin(h*Math.PI/6)*r*.5,y-Math.cos(h*Math.PI/6)*r*.5,K.ink,6)+A('a-spin',x,y,ln(x,y,x,y-r*.75,K.red,4),0,3)+ci(x,y,4,K.ink);
const steth=(x,y)=>pa(`M${x-30} ${y-60}q0 60 30 60q30 0 30-60`,'none',st(K.dark,6))+ln(x,y,x,y+30,K.dark,6)+ci(x,y+42,14,K.gray,st(K.ink,3));
const beat=(x,y,w=200,c=K.red)=>A('a-draw',0,0,`<path d="M${x} ${y}h${w*.3}l12-40l16 70l14-50l10 20h${w*.3}" fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="round" stroke-dasharray="320"/>`,0,2);
const code=(x,y)=>[0,1,2,3].map(i=>re(x+(i%2)*14,y+i*16,[60,40,70,30][i],7,[K.green,K.sky,K.yellow,K.pink][i],3)).join('')+A('a-blink',0,0,re(x+48,y+48,7,14,K.white),0,1);
const sign=(x,y,arms)=>ln(x,y,x,y-180,K.brown,10)+arms.map(([t,dx,yy,c],i)=>A('a-sway',x,yy,pa(dx>0?`M${x} ${yy-16}h110l16 16l-16 16h-110z`:`M${x} ${yy-16}h-110l-16 16l16 16h110z`,c,st(K.ink,3))+tx(x+dx*58,yy+7,t,18,K.white),i*.3,3)).join('');
const toolbox=(x,y,c=K.red)=>re(x-50,y-50,100,50,c,6,st(K.ink,3))+pa(`M${x-20} ${y-50}v-14h40v14`,'none',st(K.ink,5));
const wrench=(x,y,a=0)=>`<g transform="rotate(${a} ${x} ${y})">${re(x-5,y-36,10,56,K.dark,4)+ci(x,y-40,12,K.dark)+re(x-4,y-56,8,14,'#fff')}</g>`;
const runner=(x,c,face='grin')=>person(x,250,{c,run:.5,arms:'out',face});

const P={
/* majors (Exercise 1) */
'Law':scales(200,250,K.brown)+re(290,214,80,18,K.brown,6,`transform="rotate(-25 330 222)"`)+A('a-point',330,200,re(300,180,60,26,K.dark,6),0,.9),
'Linguistics':person(200,250,{c:K.purple,face:'grin',arms:'front'})+A('a-bob',100,80,bub(100,80,120,56,'Hello'),0,1.6)+A('a-bob',300,80,bub(300,80,140,56,'Xin chào',K.yellow,20,K.ink,-1),.5,1.6)+A('a-bob',200,40,bub(200,36,110,44,'Bonjour',K.sky,18),1,1.6),
'Art & Music':easel(130,250)+person(250,250,{c:K.pink,arms:'front',face:'grin',s:.9})+[0,1,2].map(i=>A('a-float',300+i*30,150,note(300+i*30,150,[K.purple,K.blue,K.green][i]),i*.6,2.4)).join(''),
'Education':board(40,50,210,130,lines(64,84,160,4,22,K.white))+A('a-point',300,250,person(300,250,{c:K.blue,arms:'wave',face:'smile'}),0,1.4)+[0,1].map(i=>ci(110+i*70,238,16,K.skin)+ci(110+i*70,230,16,K.ink,'opacity=".9"')).join(''),
'Finance':[0,1,2,3].map(i=>A('a-fillup',90+i*60,250,re(70+i*60,250-(60+i*40),40,60+i*40,[K.sky,K.blue,K.teal,K.green][i],4),i*.2,2.6)).join('')+A('a-rise',0,0,pl('70,200 140,170 200,150 270,100',K.red,6)+pa('M270 100l-18 0l12 14z',K.red),0,2.6)+coins(340,244,5),
'Engineering':gear(150,130,48,K.dark,0,4)+gear(232,184,32,K.orange,0,2.6)+person(330,250,{c:K.yellow,arms:'front',face:'smile',s:.85})+pa('M308 150a24 18 0 0 1 44 0z',K.yellow,st(K.ink,3)),
'Computer Science':laptop(170,240,200,code(100,110))+person(330,250,{c:K.teal,arms:'front',face:'smile',s:.85})+A('a-float',300,90,tx(300,90,'&lt;/&gt;',30,K.blue),0,2.4),
'Medicine':re(60,70,110,110,K.white,16,st(K.ink,4))+re(100,86,30,78,K.red,4)+re(76,110,78,30,K.red,4)+person(300,250,{c:K.white,arms:'down',face:'smile'})+steth(300,170)+beat(40,230,200),
/* topic vocabulary */
'labor market':board(110,40,180,120,'')+tx(200,80,'JOBS',28,K.yellow)+[0,1,2].map(i=>A('a-bob',150+i*50,130,re(130+i*50,112,40,30,K.white,4),i*.3,1.6)).join('')+[0,1,2,3].map(i=>person(70+i*85,250,{c:[K.red,K.blue,K.green,K.purple][i],s:.6,arms:i%2?'up':'down',face:'smile'})).join(''),
'assignment':[0,1,2].map(i=>paper(120+i*16,70+i*14,110,140)).join('')+A('a-swing',290,200,re(280,110,14,90,K.yellow,3,`transform="rotate(30 290 160)"`),0,.6)+tx(210,260,'DUE: MONDAY',20,K.red),
'distraction':person(140,250,{c:K.blue,arms:'front',face:'wow'})+openBook(150,170,90,K.green)+A('a-shake',300,150,phone(270,90,64,110,ci(302,140,14,K.red)+tx(302,147,'5',18,K.white)),0,.35)+A('a-pulse',300,80,tx(300,80,'!',36,K.red),0,.8),
'demand':re(150,40,100,70,K.yellow,10,st(K.ink,3))+tx(200,84,'IT',30,K.ink)+[0,1,2,3,4].map(i=>A('a-wave',60+i*70,150,person(60+i*70,250,{c:[K.red,K.blue,K.green,K.purple,K.orange][i],s:.62,arms:'up',face:'grin'}),i*.15,.9)).join(''),
'customer complaint':re(200,180,180,70,K.brown,6)+person(300,250,{c:K.teal,face:'wow',arms:'down',s:.9})+A('a-shake',110,180,person(110,250,{c:K.red,face:'angry',arms:'hips'}),0,.4)+bub(120,60,120,50,'!!!',K.white,30,K.red),
'passion':person(150,250,{c:K.red,arms:'front',face:'grin'})+re(160,150,110,26,K.brown,8)+A('a-strum',190,140,ln(170,160,230,140,K.ink,3),0,.45)+A('a-pulse',300,90,heart(300,90,2.4),0,.9),
'profession':[['Doctor',K.white],['Chef',K.white],['Pilot',K.blue]].map(([t,c],i)=>person(80+i*120,250,{c:[K.teal,K.orange,K.blue][i],s:.75,face:'smile'})+A('a-bob',80+i*120,70,re(40+i*120,46,80,32,c,8,st(K.ink,3))+tx(80+i*120,69,t,18),i*.3,1.6)).join(''),
'master':re(160,180,80,70,K.yellow,4,st(K.ink,3))+tx(200,230,'1',40,K.ink)+re(80,210,80,40,K.gray,4,st(K.ink,3))+re(240,220,80,30,K.gray,4,st(K.ink,3))+person(200,180,{c:K.purple,arms:'up',face:'grin',s:.8})+sparkles([[130,60],[270,60],[200,30]]),
'passionate':person(200,250,{c:K.orange,arms:'up',face:'grin'})+[0,1,2,3].map(i=>A('a-float',100+i*66,130,heart(100+i*66,130,1),i*.4,1.8)).join(''),
'bilingual':person(200,250,{c:K.green,face:'grin',arms:'front'})+A('a-bob',100,80,bub(100,80,120,56,'Hi!'),0,1.4)+A('a-bob',300,80,bub(300,80,130,56,'Chào!',K.yellow,22,K.ink,-1),.7,1.4),
'mother tongue':person(150,250,{c:K.pink,face:'smile',arms:'front'})+person(240,250,{c:K.sky,s:.6,face:'grin',arms:'up'})+A('a-bob',260,90,bub(260,90,120,52,'Mẹ ơi!',K.white,20),0,1.4)+A('a-pulse',150,90,heart(150,80,1.2),0,1),
'multilingual':person(200,250,{c:K.purple,face:'grin',arms:'up'})+[['Hi',70,70,K.white],['Hola',330,70,K.yellow],['Bonjour',80,170,K.sky],['Chào',320,170,K.pink]].map(([t,x,y,c],i)=>A('a-bob',x,y,bub(x,y,110,46,t,c,20,K.ink,x>200?-1:1),i*.3,1.6)).join(''),
'career choice':sign(200,250,[['DOCTOR',1,90,K.teal],['TEACHER',-1,130,K.orange],['ENGINEER',1,170,K.blue]])+person(320,250,{c:K.purple,s:.7,face:'wow',arms:'hips'})+tx(320,130,'?',40,K.purple),
'professional':person(200,250,{c:K.dark,arms:'down',face:'smile'})+tie(200,156)+A('a-thumb',260,150,re(240,130,30,30,K.skin,8)+re(250,110,10,24,K.skin,4),0,.6)+re(90,180,70,60,K.brown,4,st(K.ink,3))+A('a-pulse',330,80,ci(330,80,26,K.green)+pl('318,80 327,90 344,70',K.white,6),0,1.2),
'inspire':person(110,250,{c:K.blue,arms:'wave',face:'grin'})+person(270,250,{c:K.orange,face:'wow',arms:'down'})+bulb(270,80,1.1),
'operate':re(140,110,160,140,K.gray,10,st(K.ink,4))+gear(220,170,30,K.dark,0,2)+[0,1,2].map(i=>A('a-blink',0,0,ci(165+i*20,128,6,[K.red,K.yellow,K.green][i]),i*.3,1)).join('')+person(340,250,{c:K.teal,arms:'front',face:'smile',s:.85}),
'service':person(170,250,{c:K.white,arms:'hold',face:'smile'})+tie(170,156,.8)+A('a-bob',210,140,tray(210,140),0,1.4)+re(240,190,140,14,K.brown,4)+ln(310,204,310,250,K.brown,8)+person(350,250,{c:K.pink,sit:1,s:.7,face:'grin'}),
'enterprise':tower(150,250,120,220,K.blue)+tower(270,250,90,160,K.teal)+tx(150,22,'CO.',24,K.blue),
'salary':pa('M120 210h160v40H120z',K.skin,st(K.ink,3))+re(150,120,110,70,K.white,6,st(K.ink,3))+pa('M150 120l55 38l55-38',K.white,st(K.ink,3))+tx(205,180,'$$$',22,K.green)+[0,1,2].map(i=>A('a-float',100+i*90,80,coin(100+i*90,80),i*.5,2)).join(''),
'workload':[0,1,2,3,4,5,6].map(i=>A('a-sway',200,250,paper(150-(i%2)*6,40+i*22,100,22,i%2?K.white:K.paper),i*.05,2.8)).join('')+person(200,250,{c:K.red,arms:'up',face:'wow'})+sweat(240,140),
'prioritize':re(90,40,170,210,K.white,10,st(K.ink,4))+[0,1,2].map(i=>tx(115,90+i*60,String(i+1),30,i?K.dark:K.red)+re(140,70+i*60,100,20,i?K.gray:K.yellow,6)).join('')+A('a-pulse',190,80,re(132,62,116,36,'none',8,st(K.red,4)),0,1)+person(330,250,{c:K.blue,arms:'down',face:'smile',s:.85}),
/* collocations */
'a transferable skill set':toolbox(110,240)+toolbox(300,240,K.blue)+A('a-pass',200,120,wrench(200,150,30),0,2)+pa('M150 120q50-40 100 0','none',st(K.dark,4)+' stroke-dasharray="8 8"'),
'stay on track':pa('M0 250L170 90h60L400 250z',K.gray)+[0,1,2,3,4].map(i=>re(170-i*36,100+i*32,60+i*72,8,K.brown)).join('')+ln(170,90,0,250,K.dark,6)+ln(230,90,400,250,K.dark,6)+flag(200,90)+A('a-bob',200,200,person(200,250,{c:K.orange,run:.6,s:.7,face:'grin',arms:'out'}),0,.6),
'an intense competition':ln(360,250,360,100,K.ink,4)+[0,1].map(i=>re(352,100+i*16,16,16,i?K.white:K.ink)).join('')+runner(160,K.red,'angry')+runner(250,K.blue,'angry')+sweat(270,120,2),
'a job promotion':stairs(60,250,5,K.sky)+A('a-bob',0,0,person(230,116,{c:K.dark,s:.7,arms:'up',face:'grin'}),0,1.2)+A('a-pulse',330,40,pa('M330 20l20 26h-12v24h-16v-24h-12z',K.green),0,1),
'waste one’s time':person(130,250,{c:K.gray,sit:1,arms:'front',face:'flat'})+phone(140,120,40,66)+clockAt(300,110,60,3)+A('a-hourglass',300,220,pa('M280 190h40l-16 30 16 30h-40l16-30z',K.yellow,st(K.ink,4)),0,2),
'a heavy workload':A('a-shake',200,200,box(130,40,140,110,'WORK',K.brown)+person(200,250,{c:K.blue,arms:'up',face:'wow'}),0,.6)+sweat(240,150),
'a competitive salary':bag(130,250,.9,K.gray)+bag(280,250,1.4,K.green)+sparkles([[220,90],[350,80],[290,60]]),
'get along well':person(150,250,{c:K.blue,arms:'wave',face:'grin'})+person(250,250,{c:K.orange,arms:'up',face:'grin'})+[0,1].map(i=>A('a-float',180+i*40,90,heart(180+i*40,90,1),i*.7,2)).join(''),
'lend one a helping hand':re(220,180,180,70,K.brown,4)+person(290,180,{c:K.green,arms:'front',face:'smile'})+A('a-bob',0,0,person(170,250,{c:K.red,arms:'up',face:'wow'}),0,1.4)+heart(330,40,1),
'pursue one’s dream':A('a-glow',340,60,star(340,60,34),0,1.4)+runner(150,K.purple)+pa('M180 150q80-60 140-80','none',st(K.yellow,4)+' stroke-dasharray="10 10"'),
'a nine-to-five job':clockAt(110,110,60,9)+clockAt(290,110,60,5)+tx(110,200,'9:00',26,K.blue)+tx(290,200,'17:00',26,K.red)+re(140,220,120,30,K.brown,4)+laptop(200,222,80),
'achieve work-life balance':scales(200,250,K.dark,re(78,128,44,28,K.blue,4)+re(84,132,32,18,K.sky,2),heart(300,138,1.1))+tx(100,200,'WORK',22,K.blue)+tx(300,200,'LIFE',22,K.pink)+person(200,250,{c:K.green,s:.55,arms:'up',face:'grin'}),
};

/* EPACT motion graphics (viewBox 120×90) */
const mg=b=>`<svg viewBox="0 0 120 90" aria-hidden="true">${b}</svg>`;
window.MG={
 E:mg(re(10,24,30,40,K.white,6,st(K.ink,3))+re(45,24,30,40,K.white,6,st(K.ink,3))+re(80,24,30,40,K.white,6,st(K.ink,3))+A('a-scan',25,44,ci(25,40,13,'none',st(K.blue,5))+ln(34,49,44,59,K.blue,6),0,2.4)+tx(60,86,'e.g.',16,K.blue)),
 P:mg([0,1,2,3,4].map(i=>ci(16+i*22,74,9,[K.red,K.blue,K.green,K.purple,K.orange][i])+re(8+i*22,80,16,10,[K.red,K.blue,K.green,K.purple,K.orange][i],4)).join('')+A('a-pulse',60,30,star(60,30,22,K.yellow),0,1.2)+A('a-float',100,40,heart(100,40,.6),0,2)+A('a-float',20,40,heart(20,40,.6),1,2)),
 A:mg(A('a-pulse',40,45,re(32,20,16,50,K.green,4)+re(15,37,50,16,K.green,4),0,1.2)+A('a-fillup',95,80,re(80,30,30,50,K.teal,4),0,2.4)+pa('M95 6l14 16h-28z',K.teal)),
 C:mg(A('a-light',40,10,pa('M40 10l26 20v44H14V30z',K.orange,st(K.ink,3))+ci(40,28,5,K.white,st(K.ink,2))+tx(40,60,'$',22,K.white),0,2.4)+[0,1,2].map(i=>A('a-float',90,70,ci(90,70-i*0,9,K.yellow,st(K.ink,2.5)),i*.6,1.8)).join('')),
 T:mg(ci(60,45,34,K.white,st(K.ink,5))+ln(60,45,60,24,K.ink,5)+A('a-spin',60,45,ln(60,45,84,45,K.red,4),0,2)+ci(60,45,4,K.ink))};
window.fillMG=root=>(root||document).querySelectorAll('.mg[data-mg]:empty').forEach(s=>{s.innerHTML=window.MG[s.dataset.mg]||''});
window.PICS={};Object.keys(P).forEach(k=>window.PICS[k]=svg(P[k]));
})();
