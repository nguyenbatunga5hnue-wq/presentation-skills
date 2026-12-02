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

const P={
'bookworm':stack(150,250,5)+A('a-worm',180,120,ci(150,150,0,'none')+[0,1,2,3].map(i=>ci(196+i*20,150-i*4,15,i?K.green:K.leaf)).join('')+ci(270,118,22,K.green)+glasses(270,114,1.3)+ln(262,130,278,130,K.ink,3),0,1.6)+sparkles([[320,70]]),
'page-turner':openBook(200,170,190,K.red)+A('a-flip',200,170,pa('M200 164q40-14 85 0v46q-45-14-85 0z',K.white,st(K.ink,3))+lines(214,180,58,3,8),0,1.1)+person(330,250,{c:K.purple,face:'wow',s:.8})+sparkles([[110,90],[290,90]]),
'me-time':chair(170,250)+person(160,250,{sit:1,c:K.blue,face:'sleep',arms:'front'})+headph(160,138)+A('a-float',240,120,note(250,120,K.purple),0,2.4)+A('a-float',290,110,heart(290,110,.9),.8,2.4)+re(250,200,70,40,K.white,8,st(K.ink,4))+tx(285,228,'ME',22,K.pink),
'knack':person(200,250,{c:K.green,arms:'up',face:'grin'})+[0,1,2].map(i=>A('a-bob',150+i*50,60,ball(150+i*50,60+((i%2)*16),15),i*.3,.9)).join('')+sparkles([[90,120],[310,120]]),
'boon':person(120,250,{c:K.orange,arms:'up',face:'grin',s:.9})+gift(280,250)+sparkles([[230,110],[330,110],[280,80]])+A('a-pulse',280,150,tx(280,70,'+',40,K.green),0,1.2),
'avid':person(150,250,{c:K.red,arms:'hold',face:'wow'})+openBook(205,165,90,K.blue)+[0,1,2].map(i=>A('a-float',270+i*30,140,heart(270+i*30,140,.8),i*.6,2)).join(''),
'nerve-racking':A('a-shake',170,180,person(170,250,{c:K.purple,face:'wow',arms:'hips'}),0,.3)+sweat(196,120)+re(250,120,100,130,K.white,6,st(K.ink,4))+tx(300,160,'EXAM',22,K.red)+lines(268,186,64,4,12),
'time-consuming':clock(130,140,60,1)+person(290,250,{c:K.teal,face:'flat',arms:'down'})+A('a-hourglass',210,230,pa('M190 200h40l-16 30 16 30h-40l16-30z',K.yellow,st(K.ink,4)),0,2),
'appealing':re(140,170,120,70,K.pink,14)+re(150,140,100,40,K.white,12)+ci(200,128,12,K.red)+sparkles([[120,110],[280,110],[200,80]])+A('a-point',330,180,person(330,250,{c:K.blue,face:'grin',arms:'front',s:.85}),0,1.4),
'captivating':tv(60,70,170,110,A('a-glow',145,125,star(145,125,26,K.yellow),0,1.6))+person(320,250,{c:K.orange,face:'wow',arms:'down'})+ln(300,130,240,125,K.yellow,3)+ln(300,145,240,150,K.yellow,3),
'recreational':person(130,250,{c:K.red,run:.7,arms:'out',face:'grin'})+person(290,250,{c:K.blue,run:.7,arms:'up',face:'smile'})+A('a-pass',210,120,ball(210,120,18),0,1.8)+tree(370,250,.6),
'intrigue':A('a-pulse',200,110,tx(200,140,'?',120,K.purple),0,1.4)+person(110,250,{c:K.teal,face:'wow',arms:'front'})+A('a-scan',300,190,ci(300,190,30,'none',st(K.ink,7))+ln(321,211,350,240,K.ink,10),0,2.4),
'nourish':re(160,200,80,50,K.brown,6)+A('a-grow',200,200,ln(200,200,200,120,K.green,8)+el(178,140,22,12,K.leaf)+el(222,124,22,12,K.leaf),0,3)+A('a-pour2',300,90,re(270,80,70,40,K.teal,8)+ln(270,90,240,70,K.teal,8),0,2)+[0,1,2].map(i=>A('a-float',236-i*10,110,drop(236-i*10,110,K.sky),i*.4,1.5)).join(''),
'immerse':waves(200,170,360)+person(200,215,{c:K.purple,face:'sleep',arms:'hold',s:.9})+waves(200,190,360)+openBook(230,108,80,K.red)+A('a-bob',90,150,ci(90,150,8,K.white,'opacity=".7"'),0,1.6),
'recharge':battery(110,110)+person(330,250,{c:K.green,arms:'up',face:'grin',s:.85}),
'have a knack for':easel(150,250)+person(290,250,{c:K.blue,arms:'front',face:'grin'})+sparkles([[80,70],[240,60]]),
'a boon to':person(130,250,{c:K.purple,face:'grin',arms:'front'})+phone(200,90,90,150,lines(214,120,60,5,14,K.blue))+A('a-pulse',330,100,ci(330,100,26,K.green)+pl('318,100 327,110 344,90',K.white,6),0,1.2),
'an avid reader':stack(110,250,6)+person(260,250,{c:K.red,arms:'hold',face:'grin'})+openBook(300,165,80,K.green)+A('a-float',340,90,heart(340,90,.9),0,2),
'a nerve-racking semester':cal(40,100)+A('a-shake',300,180,person(300,250,{c:K.orange,face:'wow',arms:'hips'}),0,.3)+sweat(326,120),
'recreational activity':person(110,250,{c:K.teal,run:.8,arms:'out',face:'grin',s:.9})+bike(250,250,K.red)+person(250,214,{c:K.orange,sit:1,arms:'front',face:'smile',s:.75})+cloud(320,70,.8),
'immerse oneself in':person(200,250,{c:K.purple,face:'sleep',arms:'down'})+headph(200,138,1.1)+[0,1,2,3].map(i=>A('a-float',110+i*60,170,note(110+i*60,170,[K.purple,K.pink,K.blue,K.green][i]),i*.5,2.4)).join(''),
'recharge one’s battery':battery(60,100,130,72)+chair(300,250,K.teal)+person(290,250,{sit:1,c:K.yellow,face:'sleep',arms:'front'}),
'a big fan of':person(200,250,{c:K.red,arms:'up',face:'grin'})+A('a-wave',120,120,re(90,70,70,46,K.yellow,6)+tx(125,102,'GO!',18,K.red),0,.8)+[0,1].map(i=>A('a-float',270+i*40,140,heart(270+i*40,140,1),i*.7,2)).join(''),
'blow off some steam':person(200,250,{c:K.blue,face:'angry',arms:'hips'})+steam(200,90)+tx(320,200,'!!',32,K.red),
'a memory like a sieve':sieve(170,150)+[0,1,2].map(i=>A('a-float',140+i*30,230,tx(140+i*30,230,['A','B','C'][i],22,K.blue),i*.6,2)).join('')+person(330,250,{c:K.teal,face:'flat',arms:'hips',s:.85})+tx(330,110,'?',40,K.purple),
};
window.PICS={};Object.keys(P).forEach(k=>window.PICS[k]=svg(P[k]));
})();
