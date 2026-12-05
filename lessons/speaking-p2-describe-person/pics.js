/* Motion-graphic scenes for "Speaking Part 2 · Describe a person": window.PICS[key] → animated SVG (viewBox 400×300, ground y = 250).
   Animation classes .a-* live in extra.css (transform-origin is set per group in user units by A()). */
(function(){
const K={ink:'#16213A',skin:'#F3C6A0',blue:'#3E6FD8',sky:'#9CC3F5',orange:'#E9925A',green:'#4CAF7A',leaf:'#6BB36B',red:'#D9534F',
  yellow:'#F2B84B',purple:'#8E6CC8',pink:'#E8618C',gray:'#C9D1DC',dark:'#5A6478',brown:'#A0704A',white:'#FFFFFF',teal:'#2BA39A',paper:'#FFF8E6',
  grey:'#E4E7EC',night:'#22305A',gold:'#E8B630',bread:'#D9A15B'};
const A=(cls,ox,oy,inner,d=0,dur)=>`<g class="${cls}" style="transform-origin:${ox}px ${oy}px;animation-delay:${d}s${dur?`;animation-duration:${dur}s`:''}">${inner}</g>`;
const ln=(x1,y1,x2,y2,c=K.ink,w=8)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const pl=(pts,c=K.ink,w=8,f='none')=>`<polyline points="${pts}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ci=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const el=(x,y,rx,ry,f,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${x2}/>`;
const re=(x,y,w,h,f,r=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const pa=(d,f,x2='')=>`<path d="${d}" fill="${f}" ${x2}/>`;
const st=(c=K.ink,w=4)=>`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const tx=(x,y,t,sz=20,f=K.ink,x2='')=>`<text x="${x}" y="${y}" font-size="${sz}" font-weight="800" text-anchor="middle" fill="${f}" font-family="Be Vietnam Pro, Arial, sans-serif" ${x2}>${t}</text>`;
const sh=(x,y=252,w=50)=>el(x,y,w,7,K.ink,'opacity=".08"');
const ground=(c=K.gray)=>ln(20,250,380,250,c,4);
const bg=(c=K.sky)=>ci(200,150,128,c,'opacity=".22"');
const draw=(d,c=K.green,w=7,dl=0)=>`<path class="a-draw" d="${d}" fill="none" ${st(c,w)} stroke-dasharray="260" style="animation-delay:${dl}s"/>`;

/* ---- a person, feet at (x,y) ----
   o: s scale · c shirt · hair colour · style short|long|bun|pony|bald · face smile|grin|sad|wow|flat|calm · arms down|up|out|front|hold|wave|hips|chest
      anim [left,right] arm animation class · sit · walk (leg swing) · glasses · apron · num (shirt number) · coat (white coat) · old (stick) · bag */
function person(x,y,o={}){const s=o.s||1,c=o.c||K.blue,sk=K.skin,lc=o.leg||K.ink,w=8*s;
  const hy=y-110*s,sy=y-86*s,hip=y-44*s;let legs;
  if(o.sit)legs=pl(`${x-4*s},${hip} ${x+28*s},${hip} ${x+28*s},${y}`,lc,w)+pl(`${x+6*s},${hip} ${x+34*s},${hip} ${x+34*s},${y}`,lc,w);
  else if(o.walk)legs=A('a-swing',x,hip,ln(x,hip,x,y,lc,w),0,o.walk)+A('a-swing',x,hip,ln(x,hip,x,y,lc,w),-o.walk/2,o.walk);
  else legs=ln(x-6*s,hip,x-10*s,y,lc,w)+ln(x+6*s,hip,x+10*s,y,lc,w);
  const E={down:[[-22,-50],[22,-50]],up:[[-28,-140],[28,-140]],out:[[-46,-88],[46,-88]],front:[[22,-64],[30,-66]],hold:[[16,-70],[30,-74]],
    wave:[[-22,-50],[34,-140]],hips:[[-26,-60],[26,-60]],chest:[[8,-76],[-6,-74]],point:[[-22,-50],[50,-100]],siu:[[-40,-58],[40,-58]]}[o.arms||'down'];
  const arm=i=>{const sx=x+(i?13:-13)*s,e=E[i],ex1=x+e[0]*s,ey1=y+e[1]*s;let L=ln(sx,sy,ex1,ey1,sk,w);
    if(o.tat&&i===1)L+=`<line x1="${sx}" y1="${sy}" x2="${sx+(ex1-sx)*.85}" y2="${sy+(ey1-sy)*.85}" stroke="#4A5670" stroke-width="${w*.7}" stroke-dasharray="${3*s} ${2*s}" stroke-linecap="round"/>`;
    if(o.mic&&i===1)L+=re(ex1-3*s,ey1-14*s,6*s,14*s,K.dark,2*s)+ci(ex1,ey1-16*s,5*s,K.ink);
    const an=o.anim&&o.anim[i];return an?A(an,sx,sy,L,i*.25,o.adur):L};
  const m=o.face||'smile',ex=x-6*s,ex2=x+6*s,ey=hy-1*s;
  const eyes=(m==='calm'||m==='grin')?`<path d="M${ex-3*s} ${ey+1*s}q${3*s} -${4*s} ${6*s} 0M${ex2-3*s} ${ey+1*s}q${3*s} -${4*s} ${6*s} 0" fill="none" ${st(K.ink,2*s)}/>`:ci(ex,ey,2.4*s,K.ink)+ci(ex2,ey,2.4*s,K.ink);
  const mouth={smile:`<path d="M${x-6*s} ${hy+6*s} Q${x} ${hy+12*s} ${x+6*s} ${hy+6*s}" fill="none" ${st(K.ink,2.2*s)}/>`,
    calm:`<path d="M${x-5*s} ${hy+7*s} Q${x} ${hy+10*s} ${x+5*s} ${hy+7*s}" fill="none" ${st(K.ink,2.2*s)}/>`,
    sad:`<path d="M${x-6*s} ${hy+10*s} Q${x} ${hy+4*s} ${x+6*s} ${hy+10*s}" fill="none" ${st(K.ink,2.2*s)}/>`,
    wow:ci(x,hy+8*s,3.4*s,K.ink),flat:ln(x-5*s,hy+8*s,x+5*s,hy+8*s,K.ink,2.2*s),
    grin:`<path d="M${x-7*s} ${hy+5*s} Q${x} ${hy+15*s} ${x+7*s} ${hy+5*s}Z" fill="${K.ink}"/>`}[m];
  const hc=o.hair||K.ink,sty=o.style||'short';
  let hair=`<path d="M${x-16*s} ${hy-2*s} A${16*s} ${16*s} 0 0 1 ${x+16*s} ${hy-2*s} Q${x} ${hy-8*s} ${x-16*s} ${hy-2*s}Z" fill="${hc}"/>`,back='';
  if(sty==='long')back=re(x-18*s,hy-8*s,36*s,40*s,hc,12*s);
  if(sty==='bun')hair+=ci(x,hy-19*s,8*s,hc);
  if(sty==='pony')back=el(x+18*s,hy+4*s,6*s,14*s,hc);
  if(sty==='bald')hair=`<path d="M${x-16*s} ${hy-2*s} Q${x-15*s} ${hy-10*s} ${x-10*s} ${hy-12*s}M${x+16*s} ${hy-2*s} Q${x+15*s} ${hy-10*s} ${x+10*s} ${hy-12*s}" fill="none" ${st(hc,4*s)}/>`;
  const gl=o.glasses?`<g fill="none" ${st(K.ink,1.6*s)}><circle cx="${ex}" cy="${ey}" r="${4.6*s}"/><circle cx="${ex2}" cy="${ey}" r="${4.6*s}"/><path d="M${ex+4.6*s} ${ey}h${2.8*s}"/></g>`:'';
  const body=o.coat?re(x-16*s,y-97*s,32*s,58*s,K.white,10*s,st(K.ink,2*s))+ln(x,y-97*s,x,y-42*s,K.gray,2*s)
    :re(x-15*s,y-96*s,30*s,54*s,c,10*s);
  const apron=o.apron?re(x-11*s,y-80*s,22*s,40*s,K.white,5*s,'opacity=".95"')+ln(x-11*s,y-74*s,x+11*s,y-74*s,K.pink,2*s):'';
  const num=o.num?tx(x,y-58*s,o.num,18*s,K.white):'';
  const steth=o.steth?`<path d="M${x-8*s} ${y-96*s} q-2 ${22*s} ${8*s} ${26*s} q${10*s} -${4*s} ${8*s} -${26*s}" fill="none" ${st(K.ink,2.4*s)}/>`+ci(x,y-68*s,3.5*s,K.dark):'';
  const stick=o.old?ln(x+30*s,y-56*s,x+34*s,y,K.brown,5*s):'';
  const tank=o.tank?re(x-7*s,y-95*s,14*s,46*s,K.white,3*s)+ln(x-15*s,y-50*s,x+15*s,y-50*s,'#2E4E8F',3*s):'';
  const ear=o.ear?ci(x-15*s,hy+5*s,2*s,K.gold)+ci(x+15*s,hy+5*s,2*s,K.gold):'';
  if(o.fringe)hair+=`<path d="M${x-17*s} ${hy+6*s}L${x-17*s} ${hy-6*s}Q${x} ${hy-20*s} ${x+17*s} ${hy-6*s}L${x+17*s} ${hy+6*s}L${x+13*s} ${hy-3*s}L${x+8*s} ${hy-6*s}L${x+3*s} ${hy-4*s}L${x-2*s} ${hy-7*s}L${x-7*s} ${hy-4*s}L${x-12*s} ${hy-6*s}L${x-14*s} ${hy-2*s}Z" fill="${hc}"/>`;
  const bag=o.bag?re(x-24*s,y-90*s,14*s,30*s,o.bag,4*s):'';
  return back+legs+bag+body+tank+apron+num+steth+arm(0)+arm(1)+stick+ci(x,hy,16*s,sk)+hair+ear+eyes+gl+mouth;}

/* ---- props ---- */
const ball=(x,y,r=14)=>ci(x,y,r,K.white,st(K.ink,3))+pa(`M${x} ${y-r*.45}l${r*.42} ${r*.3}-${r*.16} ${r*.5}h-${r*.52}l-${r*.16}-${r*.5}z`,K.ink);
const book=(x,y,w=70,h=16,c=K.blue)=>re(x,y,w,h,c,3)+re(x+w-10,y+3,6,h-6,K.white,1);
const heart=(x,y,s=1,c=K.pink)=>pa(`M${x} ${y+12*s}C${x-22*s} ${y-2*s} ${x-12*s} ${y-20*s} ${x} ${y-8*s}C${x+12*s} ${y-20*s} ${x+22*s} ${y-2*s} ${x} ${y+12*s}Z`,c);
const star=(x,y,r=10,c=K.yellow)=>pa(`M${x} ${y-r}L${x+r*.3} ${y-r*.3}L${x+r} ${y}L${x+r*.3} ${y+r*.3}L${x} ${y+r}L${x-r*.3} ${y+r*.3}L${x-r} ${y}L${x-r*.3} ${y-r*.3}Z`,c);
const cloud=(x,y,s=1,c=K.white,x2='')=>`<g ${x2}>${ci(x-18*s,y,14*s,c)+ci(x,y-8*s,18*s,c)+ci(x+18*s,y,14*s,c)+re(x-30*s,y,60*s,14*s,c,7*s)}</g>`;
const phone=(x,y,w=70,h=120,inner='')=>re(x,y,w,h,K.ink,12)+re(x+6,y+12,w-12,h-24,K.white,4)+inner;
const clockAt=(x,y,r,hh,mm,c=K.white)=>ci(x,y,r,c,st(K.ink,4))+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>ln(x,y-r+5,x,y-r+(i%3?8:11),K.ink,2).replace('/>',` transform="rotate(${i*30} ${x} ${y})"/>`)).join('')+
  ln(x,y,x,y-r*.5,K.ink,5).replace('/>',` transform="rotate(${hh*30+mm/2} ${x} ${y})"/>`)+ln(x,y,x,y-r*.75,K.ink,3.5).replace('/>',` transform="rotate(${mm*6} ${x} ${y})"/>`)+
  A('a-spin',x,y,ln(x,y,x,y-r*.8,K.red,2),0,6)+ci(x,y,3.5,K.ink);
const house=(x,y,w=90,h=70,c=K.orange,roof=K.red)=>re(x-w/2,y-h,w,h,c,4)+pa(`M${x-w/2-10} ${y-h+2}L${x} ${y-h-40}L${x+w/2+10} ${y-h+2}Z`,roof)+re(x-12,y-34,24,34,K.brown,3)+re(x+w/2-30,y-h+14,20,18,K.sky,3);
const shop=(x,y,label='BAKERY',w=150,h=130)=>re(x-w/2,y-h,w,h,K.paper,6,st(K.ink,3))+
  [0,1,2,3,4].map(i=>re(x-w/2-6+i*(w+12)/5,y-h-6,(w+12)/5,24,i%2?K.white:K.pink,0)).join('')+pa(`M${x-w/2-6} ${y-h+18}`+[0,1,2,3,4].map(i=>`q${(w+12)/10} 14 ${(w+12)/5} 0`).join(''),K.pink)+
  re(x-w/2+12,y-h+38,w-24,22,K.ink,4)+tx(x,y-h+55,label,15,K.yellow)+re(x-w/2+12,y-58,64,46,K.sky,4)+re(x+w/2-50,y-70,38,70,K.brown,4);
const loaf=(x,y,s=1)=>el(x,y,18*s,10*s,K.bread)+`<path d="M${x-8*s} ${y-6*s}l4 ${8*s}M${x} ${y-8*s}l4 ${8*s}M${x+8*s} ${y-6*s}l4 ${8*s}" ${st('#B07A3A',2.4*s)}/>`;
const steam=(x,y,n=3)=>Array.from({length:n},(_,i)=>A('a-float',x+i*12-12,y,`<path d="M${x+i*12-12} ${y}q-6 -10 0 -20q6 -10 0 -20" fill="none" ${st(K.gray,4)}/>`,i*.7,2.4)).join('');
const bubble=(x,y,w,h,c=K.white,tail='l')=>re(x,y,w,h,c,14,st(K.ink,3))+pa(tail==='l'?`M${x+18} ${y+h-2}l-6 16l20-14Z`:`M${x+w-18} ${y+h-2}l6 16l-20-14Z`,c,st(K.ink,3));
const linesIn=(x,y,w,n,gap=12,c=K.gray)=>Array.from({length:n},(_,i)=>ln(x,y+i*gap,x+w*(i===n-1?.6:1),y+i*gap,c,5)).join('');
const coin=(x,y,r=10)=>ci(x,y,r,K.gold,st('#B8860B',2))+tx(x,y+5,'$',r*1.3,'#8A6508');
const trophy=(x,y,s=1)=>pa(`M${x-18*s} ${y-60*s}h${36*s}v${12*s}q0 ${22*s} -${18*s} ${26*s}q-${18*s} -${4*s} -${18*s} -${26*s}z`,K.gold)+re(x-4*s,y-22*s,8*s,12*s,K.gold)+re(x-14*s,y-10*s,28*s,10*s,K.brown,2)+
  `<path d="M${x-18*s} ${y-54*s}h-${8*s}q0 ${14*s} ${10*s} ${16*s}M${x+18*s} ${y-54*s}h${8*s}q0 ${14*s} -${10*s} ${16*s}" fill="none" ${st(K.gold,3*s)}/>`;
const plane=(x,y)=>pa(`M${x-30} ${y}h48q14 0 14 6t-14 6h-48z`,K.white,st(K.ink,2.5))+pa(`M${x-4} ${y+2}l-16 -22h10l22 22z`,K.blue)+pa(`M${x-28} ${y+2}l-8 -12h7l10 12z`,K.blue);
const leaf=(x,y,r=0,c=K.leaf)=>pa(`M${x} ${y}q14 -18 28 0q-14 18 -28 0z`,c,`transform="rotate(${r} ${x} ${y})"`);
const veg=(x,y,s=1)=>ci(x,y,14*s,K.green)+ci(x-9*s,y+3*s,10*s,K.leaf)+ci(x+9*s,y+3*s,10*s,K.leaf);
const tree=(x,y,s=1,fruit)=>re(x-6*s,y-50*s,12*s,50*s,K.brown,3)+A('a-sway',x,y-40*s,ci(x,y-80*s,34*s,K.leaf)+ci(x-24*s,y-60*s,22*s,K.green)+ci(x+24*s,y-62*s,22*s,K.green)+
  (fruit?ci(x-12*s,y-84*s,5*s,K.orange)+ci(x+14*s,y-70*s,5*s,K.orange)+ci(x-20*s,y-58*s,5*s,K.orange):''),0,4);
const sun=(x,y,r=22)=>A('a-spin',x,y,Array.from({length:8},(_,i)=>ln(x,y-r-6,x,y-r-14,K.yellow,4).replace('/>',` transform="rotate(${i*45} ${x} ${y})"/>`)).join(''),0,14)+ci(x,y,r,K.yellow);
const moon=(x,y)=>pa(`M${x} ${y-18}a18 18 0 1 0 14 30a14 14 0 1 1 -14 -30z`,'#FFE8A3');
const table=(x,y,w=110)=>re(x-w/2,y-60,w,8,K.brown,3)+ln(x-w/2+10,y-52,x-w/2+10,y,K.brown,6)+ln(x+w/2-10,y-52,x+w/2-10,y,K.brown,6);
const scooter=(x,y)=>ci(x-26,y-12,11,K.ink)+ci(x+26,y-12,11,K.ink)+pa(`M${x-36} ${y-20}h44l10 -30h8l-4 30h12v6h-70z`,K.red)+re(x-40,y-50,28,24,K.yellow,3)+person(x-4,y-14,{s:.45,c:K.blue,sit:true,arms:'front'});
const camera=(x,y,s=1)=>re(x-26*s,y-16*s,52*s,34*s,K.ink,6*s)+re(x-12*s,y-22*s,18*s,8*s,K.ink,2*s)+ci(x,y+1*s,11*s,K.dark)+ci(x,y+1*s,6*s,K.sky)+A('a-blink',x+18*s,y-10*s,star(x+18*s,y-10*s,6*s,K.yellow),0,1.6);
const tick=(x,y,s=1,c=K.green,dl=0)=>draw(`M${x} ${y}l${7*s} ${7*s}l${14*s} -${15*s}`,c,4*s,dl);
const cross=(x,y,r=14)=>`<path d="M${x-r} ${y-r}L${x+r} ${y+r}M${x+r} ${y-r}L${x-r} ${y+r}" ${st(K.red,6)}/>`;
const balance=(x,y,lt,rt,cl=K.orange,cr=K.blue)=>re(x-5,y-140,10,140,K.dark,3)+re(x-34,y-6,68,8,K.dark,3)+pa(`M${x-12} ${y-140}l12-16l12 16z`,K.dark)+
  A('a-tilt',x,y-140,ln(x-80,y-140,x+80,y-140,K.dark,6)+ln(x-80,y-140,x-80,y-112,K.dark,2)+ln(x+80,y-140,x+80,y-112,K.dark,2)+
   re(x-122,y-112,84,28,cl,8)+tx(x-80,y-92,lt,13,K.white)+re(x+38,y-112,84,28,cr,8)+tx(x+80,y-92,rt,13,K.white),0,4);
const thought=(x,y,rx,ry,tx2,ty2)=>el(x,y,rx,ry,K.white,st(K.gray,3))+ci((x+tx2)/2+6,(y+ry+ty2)/2,7,K.white,st(K.gray,3))+ci(tx2,ty2,4,K.white,st(K.gray,3));
const JK={c:'#5B87CF',leg:'#3E6FB8',tank:1,tat:1,ear:1,fringe:1};
const photo=(x,y,w,h,id,r=14)=>`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><image href="jungkook.jpg" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin slice" clip-path="url(#${id})"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="none" stroke="${K.white}" stroke-width="6"/>`;
const jk=(x,y,o={})=>person(x,y,Object.assign({},JK,o));
const note=(x,y,c=K.purple,sc=1)=>el(x,y,7*sc,5.5*sc,c,`transform="rotate(-20 ${x} ${y})"`)+ln(x+6*sc,y-2*sc,x+6*sc,y-26*sc,c,3*sc)+`<path d="M${x+6*sc} ${y-26*sc}q${10*sc} ${5*sc} ${8*sc} ${14*sc}" fill="none" ${st(c,3*sc)}/>`;
const stick2=(x,y,c)=>ln(x,y,x,y-30,K.dark,4)+ci(x,y-36,9,c);
const tv=(x,y,w=130,h=90)=>re(x-w/2,y-h,w,h,K.ink,8)+re(x-w/2+8,y-h+8,w-16,h-16,K.sky,4)+ln(x-20,y,x-30,y+14,K.ink,4)+ln(x+20,y,x+30,y+14,K.ink,4);

const P={
/* ================= portraits ================= */
p_mum:bg(K.orange)+ground()+shop(270,250)+loaf(250,228,.8)+loaf(278,224,.8)+steam(264,200)+sh(120)+
  person(120,250,{c:K.orange,style:'bun',apron:true,arms:'wave',anim:[null,'a-wave']}),
p_linh:bg(K.purple)+ground()+sh(200)+person(200,250,{c:K.purple,style:'long',hair:'#3A2A20',arms:'front',face:'grin'})+camera(232,180,.9)+
  A('a-float',110,170,heart(110,170,.9),0,3)+A('a-float',300,150,star(300,150,12),1,3)+A('a-float',90,120,star(90,120,9,K.sky),2,3),
p_gp:bg(K.green)+ground()+sun(330,62)+house(110,250,96,74,K.paper,K.red)+tree(330,250,.8,1)+sh(205,252,70)+
  person(180,250,{c:K.green,style:'bun',hair:'#D7DCE3',face:'calm',s:.95})+person(232,250,{c:K.brown,style:'bald',hair:'#D7DCE3',glasses:1,old:1,arms:'wave',anim:[null,'a-wave']}),
p_jk:`<clipPath id="jkc"><ellipse cx="200" cy="150" rx="170" ry="150"/></clipPath><image href="jungkook.jpg" x="30" y="0" width="340" height="300" preserveAspectRatio="xMidYMin slice" clip-path="url(#jkc)"/>`+
  A('a-float',40,200,note(40,200,K.purple,1.4),0,2.6)+A('a-float',360,190,note(360,190,K.pink,1.2),1,2.6)+A('a-float',370,90,note(370,90,K.blue,1),1.8,2.6),

/* ================= Group 1 · Mum ================= */
mum1:ground()+house(70,250,80,60,K.paper,K.red)+tx(70,276,'home kitchen',15,K.dark)+
  A('a-pulse',160,200,pa('M140 192h30v-10l18 18l-18 18v-10h-30z',K.yellow),0,1.6)+tx(160,240,'15 years',15,K.dark)+
  shop(300,250,'BAKERY',140,120)+steam(286,210)+sh(220,252,30)+person(222,250,{c:K.orange,style:'bun',apron:true,arms:'front',s:.85})+loaf(250,182,.7),
mum2:re(10,10,380,240,K.night,18)+moon(70,60)+A('a-blink',140,40,star(140,40,5,'#FFE8A3'),0,2)+A('a-blink',330,50,star(330,50,6,'#FFE8A3'),.8,2)+
  clockAt(320,110,38,4,0)+tx(320,175,'4 a.m.',20,'#FFE8A3')+table(160,250,140)+
  A('a-bob',160,186,el(160,184,30,12,K.paper),0,.8)+person(160,250,{c:K.orange,style:'bun',apron:true,arms:'front',anim:['a-bob','a-bob'],adur:.8,face:'flat'})+
  re(250,214,54,30,K.brown,6)+A('a-shake',277,214,coin(268,212,8)+coin(286,214,8),0,.5),
mum3:ground()+phone(24,90,64,110,re(42,124,28,22,K.red,6)+pa('M52 129l10 6l-10 6z',K.white))+book(30,212,60,16,K.blue)+book(34,196,52,16,K.green)+
  A('a-pulse',125,160,pa('M105 152h30v-10l18 18l-18 18v-10h-30z',K.yellow),0,1.6)+
  A('a-grow',210,250,shop(210,250,'SHOP 1',90,90),0,4)+A('a-grow',320,250,shop(320,250,'SHOP 2',90,90),1,4)+
  [0,1,2,3,4].map(i=>A('a-rise',190+i*30,40,ci(190+i*30,40,9,K.skin)+re(181+i*30,50,18,16,K.blue,6),i*.3,3)).join('')+tx(258,96,'15 staff',16,K.dark),
mum4:ground()+shop(90,250,'BAKERY',120,110)+re(52,170,76,26,K.red,6)+tx(90,189,'CLOSED',14,K.white)+
  phone(170,60,70,120)+A('a-rise',196,100,re(180,80,40,14,K.blue,7),0,3)+A('a-rise',210,110,re(190,100,40,14,K.green,7),.6,3)+A('a-rise',196,140,re(180,120,40,14,K.blue,7),1.2,3)+
  A('a-commute',150,250,scooter(150,250),0,4)+house(345,250,60,50,K.paper,K.red)+
  re(260,60,110,70,K.white,8,st(K.gray,2))+draw('M270 116l20-24l20 10l20-26l30-6',K.green,5),
mum5:ground()+re(30,40,130,170,K.white,10,st(K.ink,3))+re(30,40,130,26,K.orange,10)+tx(95,60,'TO-DO',15,K.white)+
  [0,1,2,3].map(i=>re(46,82+i*30,18,18,K.white,3,st(K.ink,2))+ln(74,91+i*30,140,91+i*30,K.gray,5)+tick(46,88+i*30,1,K.green,i*.5)).join('')+
  sh(230)+person(230,250,{c:K.orange,style:'bun',apron:true,arms:'front'})+loaf(268,182,.7)+
  person(330,250,{c:K.teal,style:'bald',hair:'#D7DCE3',old:1,face:'grin',s:.9,arms:'front'})+A('a-float',300,140,heart(300,140,.9),0,2.6),
mum6:ground()+table(90,250,120)+book(40,180,56,12,K.blue)+book(44,168,48,12,K.green)+
  person(108,250,{c:K.blue,sit:true,arms:'front',anim:[null,'a-strum'],s:.9})+
  thought(80,56,50,34,100,118)+A('a-pulse',80,56,heart(80,56,1),0,1.2)+
  balance(272,250,'TALENT','HARD WORK',K.gray,K.orange),

/* ================= Group 2 · Linh ================= */
linh1:ground()+house(60,250,70,56,K.paper,K.red)+house(150,250,70,56,K.sky,K.blue)+
  re(290,140,90,110,K.yellow,4)+pa('M282 142l53-36l53 36z',K.red)+re(322,196,26,54,K.brown,3)+ln(335,106,335,70,K.ink,3)+A('a-sway',335,72,pa('M335 70h26l-6 8l6 8h-26z',K.red),0,1.4)+
  A('a-commute',110,250,person(100,250,{c:K.purple,style:'long',s:.62,walk:.8,bag:K.pink})+person(132,250,{c:K.blue,s:.62,walk:.8,bag:K.orange}),0,5)+tx(335,280,'school',15,K.dark),
linh2:ground()+re(230,90,120,100,K.white,4,st(K.ink,3))+ln(262,190,250,250,K.brown,5)+ln(318,190,330,250,K.brown,5)+
  draw('M250 160q20-50 40-10t40-30',K.purple,5)+draw('M255 130q10-16 22-4',K.orange,4,.6)+
  sh(160)+person(170,250,{c:K.purple,style:'long',hair:'#3A2A20',s:.7,arms:'point',anim:[null,'a-strum']})+
  A('a-glow',70,170,ci(70,170,34,K.yellow,'opacity=".35"'),0,1.6)+trophy(70,210,1)+tx(70,226,'age 8',15,K.dark),
linh3:ground()+camera(80,110,1.3)+A('a-flip',200,110,re(176,80,48,60,K.pink,6)+heart(200,108,.8,K.white),0,3)+
  A('a-spin',320,110,[0,1,2,3,4,5,6,7].map(i=>ci(320+28*Math.cos(i*Math.PI/4),110+28*Math.sin(i*Math.PI/4),8,[K.yellow,K.teal,K.pink,K.purple][i%4])).join(''),0,6)+
  re(150,170,100,62,K.ink,8)+A('a-pulse',200,201,pa('M190 188l24 13l-24 13z',K.white),0,1.2)+
  tx(80,170,'film camera',15,K.dark)+tx(320,170,'bracelets',15,K.dark)+tx(200,160,'cards',15,K.dark),
linh4:ground()+tv(110,180,150,100)+ci(85,120,12,K.skin)+ci(135,120,12,K.skin)+A('a-type',70,160,re(52,150,116,10,K.white,4),0,3)+
  bubble(40,20,90,36)+tx(85,44,'Hello!',15)+bubble(150,10,110,36,K.white,'r')+tx(205,34,'Annyeong!',15)+
  re(250,130,120,80,K.paper,4,st(K.ink,2.5))+pa('M244 132l66-36l66 36z',K.paper,st(K.ink,2.5))+[0,1,2,3].map(i=>re(262+i*28,142,10,60,K.gray,2)).join('')+
  A('a-bob',310,230,book(280,222,64,14,K.red),0,2)+tx(310,276,'museum',15,K.dark)+person(205,250,{c:K.purple,style:'long',hair:'#3A2A20',s:.6}),
linh5:ground()+re(250,90,120,160,K.white,6,st(K.ink,3))+A('a-pulse',310,130,re(302,108,16,44,K.red,3)+re(288,122,44,16,K.red,3),0,1.2)+
  re(268,190,30,60,K.sky,3)+re(322,190,30,30,K.sky,3)+
  sh(140)+person(140,250,{coat:1,steth:1,style:'long',hair:'#3A2A20',arms:'front'})+person(196,250,{c:K.yellow,s:.6,face:'grin'})+
  draw('M20 70h40l10-24l14 46l12-30l8 8h40',K.red,4),
linh6:ground()+phone(220,30,150,210,ln(276,42,276,228,K.gray,2)+ln(314,42,314,228,K.gray,2)+ln(226,104,364,104,K.gray,2)+ln(226,166,364,166,K.gray,2)+
   sun(276,104,14)+tree(314,226,.55))+A('a-pulse',276,104,re(256,84,40,40,'none',4,st(K.yellow,3)),0,1.2)+
  sh(80)+person(80,250,{c:K.blue,arms:'front'})+person(150,250,{c:K.purple,style:'long',hair:'#3A2A20',arms:'point',anim:[null,'a-point']}),
linh7:ground()+re(20,40,70,40,K.red,6)+tx(55,68,'VN',18,K.yellow)+re(310,40,74,40,K.blue,6)+tx(347,68,'AUS',18,K.white)+
  `<path d="M70 90Q200 0 330 90" fill="none" ${st(K.gray,3)} stroke-dasharray="8 8"/>`+A('a-fly',0,0,plane(0,0),0,4)+
  clockAt(70,150,30,9,0)+clockAt(330,150,30,1,0)+
  phone(160,110,80,130,re(172,130,48,14,K.blue,7)+re(172,152,48,14,K.blue,7)+re(186,176,40,14,K.gray,7))+
  [0,1,2].map(i=>A('a-blink',190+i*12,212,ci(190+i*12,212,4,K.dark),i*.25,1.2)).join('')+tx(200,272,'no reply…',15,K.dark),
linh8:ground()+sh(140)+person(140,250,{c:K.blue,arms:'chest',face:'calm'})+A('a-pulse',134,170,heart(134,170,.7),0,1)+
  thought(280,80,80,48,190,150)+camera(250,86,.8)+A('a-glow',312,80,ci(312,80,16,K.yellow,'opacity=".5"'),0,1.4)+
  ci(312,80,10,K.yellow)+re(307,90,10,8,K.gray,2)+A('a-blink',330,160,star(330,160,12),0,1.6),

/* ================= Group 3 · Grandparents ================= */
gp1:ground()+[0,1,2,3].map(i=>`<path d="M${200+i*40} 250l20-30m-10 30l20-30" ${st(K.leaf,3)}/>`).join('')+house(90,250,90,64,K.paper,K.red)+
  ln(20,262,380,262,K.dark,6)+A('a-drive',200,250,`<g transform="translate(0 4)">${pa('M150 250v-16q2-6 20-6l12-16h40l14 16q14 2 16 10v12z',K.blue)+ci(170,252,9,K.ink)+ci(232,252,9,K.ink)}</g>`,0,5)+
  re(260,40,120,40,K.white,8,st(K.ink,2))+tx(320,68,'2 hours',18)+
  person(170,250,{c:K.green,style:'bun',hair:'#D7DCE3',s:.7,arms:'wave',anim:[null,'a-wave']})+person(206,250,{c:K.brown,style:'bald',hair:'#D7DCE3',s:.7,glasses:1}),
gp2:ground(K.brown)+tree(330,250,.9,1)+[0,1,2,3].map(i=>A('a-grow',150+i*40,240,veg(150+i*40,240,.9),i*.4,4)).join('')+
  person(80,250,{c:K.green,style:'bun',hair:'#D7DCE3',arms:'front',face:'grin'})+
  A('a-pour2',112,178,re(100,170,36,26,K.teal,5)+ln(136,176,156,166,K.teal,5),0,2)+
  [0,1,2].map(i=>A('a-rain',160+i*8,170,ci(160+i*8,172,3,K.sky),i*.3,1)).join(''),
gp3:ground()+re(30,170,70,80,K.brown,8)+tx(65,215,'compost',13,K.white)+[0,1].map(i=>A('a-rain2',55+i*20,120,leaf(48+i*20,120,30,K.leaf),i*.6,2)).join('')+
  re(140,180,56,70,K.blue,8)+cloud(168,60,1,K.gray)+[0,1,2].map(i=>A('a-rain',156+i*12,80,ln(156+i*12,82,156+i*12,92,K.sky,3),i*.25,1.2)).join('')+
  re(230,196,36,54,K.sky,8,'opacity=".8"')+re(234,186,28,12,K.dark,3)+
  A('a-spin',330,150,[0,120,240].map(a=>`<path d="M330 120a30 30 0 0 1 26 15" fill="none" ${st(K.green,7)} transform="rotate(${a} 330 150)"/>`+pa('M354 130l8 10l-12 2z',K.green,`transform="rotate(${a} 330 150)"`)).join(''),0,6)+
  A('a-grow',330,250,ln(330,250,330,216,K.green,4)+leaf(330,224,-40)+leaf(330,226,-140),0,4),
gp4:ground()+A('a-sunrise',60,120,sun(60,110,22),0,5)+clockAt(150,80,30,5,0)+tx(150,130,'5 a.m.',15,K.dark)+
  sh(240)+person(240,250,{c:K.brown,style:'bald',hair:'#D7DCE3',glasses:1,arms:'out',anim:['a-sway','a-sway'],adur:3,face:'calm'})+
  re(320,214,40,32,K.white,6,st(K.ink,3))+pa('M360 222q14 0 10 12t-12 6',`none`,st(K.ink,3))+re(324,218,32,8,K.green,3)+steam(340,206,2),
gp5:ground()+re(20,90,130,90,K.ink,8)+re(28,98,114,74,K.sky,4)+person(85,170,{c:K.white,s:.42,arms:'up',anim:['a-sway','a-sway']})+re(8,180,154,10,K.dark,4)+
  sh(240,252,80)+person(220,250,{c:K.blue,arms:'up',anim:['a-sway','a-sway'],adur:2})+person(290,250,{c:K.brown,style:'bald',hair:'#D7DCE3',glasses:1,arms:'up',anim:['a-sway','a-sway'],adur:2,face:'grin'})+
  A('a-pulse',350,80,pa('M340 92l14-28l14 28',`none`,st(K.green,6))+ln(354,66,354,104,K.green,6),0,1.4),
gp6:ground()+sun(330,60,20)+sh(150,252,90)+person(110,250,{c:K.green,style:'bun',hair:'#D7DCE3',face:'grin'})+person(170,250,{c:K.brown,style:'bald',hair:'#D7DCE3',glasses:1,face:'grin',old:1})+
  person(290,250,{c:K.yellow,style:'long',face:'grin',arms:'wave',anim:[null,'a-wave']})+
  A('a-float',150,110,tx(150,110,'ha ha',18,K.orange),0,2.4)+A('a-float',240,120,tx(240,120,'ha!',18,K.pink),1.2,2.4),
gp7:ground(K.leaf)+A('a-breathe',160,170,ci(160,170,70,K.sky,'opacity=".25"'),0,4)+person(150,250,{c:K.blue,sit:true,face:'calm',arms:'down'})+re(118,206,90,8,K.brown,3)+
  [0,1,2].map(i=>A('a-rain2',60+i*50,30,leaf(60+i*90,30,i*40,[K.leaf,K.yellow,K.orange][i]),i*1.2,4)).join('')+
  coin(300,110,18)+cross(300,110,22)+A('a-pulse',320,190,heart(320,190,1.6),0,1.2),

/* ================= Group 4 · Jungkook ================= */
jk1:A('a-sway',115,20,`<g transform="rotate(-3 115 140)">${re(14,14,202,262,K.white,16,'filter="drop-shadow(0 4px 6px rgba(0,0,0,.15))"')+photo(24,24,182,242,'jkp1',10)}</g>`,0,6)+re(92,8,46,16,K.yellow,3,'opacity=".8"')+
  [['born 1997',K.orange],['Busan, South Korea',K.green],['BTS · main vocalist',K.blue],['the youngest member',K.purple]].map((t,i)=>A('a-rise',310,60+i*56,re(232,40+i*56,160,38,t[1],19)+tx(312,65+i*56,t[0],14,K.white),i*.5,6)).join(''),
jk2:ground()+house(70,250,76,56,K.paper,K.red)+tx(70,284,'Busan',15,K.dark)+re(296,170,90,30,K.blue,4)+tx(341,191,'SEOUL',15,K.white)+ln(341,200,341,250,K.dark,5)+
  A('a-commute',140,250,jk(140,250,{s:.62,walk:.7,face:'flat',tat:0,ear:0,bag:K.orange}),0,5)+re(150,40,120,44,K.white,10,st(K.ink,2))+tx(210,70,'age 13',20),
jk3:ground()+[60,100,140,180].map((h,i)=>A('a-grow',40+i*42,250,re(24+i*42,250-h,32,h,i===3?K.yellow:K.sky,5),i*.3,4)).join('')+tx(166,52,'#1',26,K.orange)+
  A('a-spin',300,110,ci(300,110,46,K.ink)+ci(300,110,30,'none',st(K.dark,2))+ci(300,110,12,K.pink)+ci(300,110,3,K.white),0,4)+
  ball(300,212,20)+tx(300,250,'World Cup 2022',14,K.dark),
jk4:ground()+re(210,60,170,190,'#E8F0FB',6,st(K.gray,3))+jk(250,250,{s:.8,arms:'out',anim:['a-sway','a-sway'],adur:1,tat:1})+jk(335,250,{s:.8,arms:'out',anim:['a-sway','a-sway'],adur:1,face:'calm','c':'#7FA3DD'})+
  A('a-bob',80,90,ln(30,90,130,90,K.dark,6)+re(16,72,16,36,K.ink,4)+re(128,72,16,36,K.ink,4),0,1.2)+
  A('a-shake',80,200,pa('M60 180q0-26 24-26q26 0 26 30v20q0 14-14 14h-22q-14 0-14-14z',K.red)+el(58,192,9,13,'#B83A35')+re(62,210,40,12,K.white,3,st(K.gray,2))+pa('M70 168q12-8 26 0',`none`,st('#F2A09C',3)),0,.5)+tx(80,252,'boxing',14,K.dark),
jk5:ground()+re(16,24,128,196,K.ink,10)+photo(22,30,116,150,'jkp5',6)+tx(80,204,'Calvin Klein',13,K.white)+ln(80,220,80,250,K.dark,6)+re(150,40,60,24,K.red,8)+tx(180,57,'LIVE',14,K.white)+[0,1,2].map(i=>A('a-float',170+i*14,90,heart(170+i*14,90,.5,K.pink),i*.8,2.4)).join('')+
  [0,1,2,3].map(i=>A('a-sway',180+i*55,200,stick2(180+i*55,200,[K.purple,K.yellow,K.pink,K.purple][i]),i*.3,1.4)+ci(180+i*55,214,14,K.ink)+re(166+i*55,226,28,24,K.dark,8)).join('')+
  tx(275,80,'ARMY',30,K.purple),
jk6:ground()+re(240,100,130,150,K.white,6,st(K.ink,3))+A('a-pulse',305,150,heart(305,150,1.4,K.red),0,1.2)+re(290,200,30,50,K.sky,3)+
  re(110,180,70,70,K.yellow,8,st(K.ink,3))+ln(130,186,160,186,K.ink,4)+[0,1].map(i=>A('a-drop',145,120,coin(145,130,10),i*1,2)).join('')+
  jk(60,250,{arms:'front',s:.9})+person(205,250,{c:K.teal,s:.6,face:'grin'}),
jk7:ground()+table(80,250,120)+book(36,180,52,12,K.blue)+person(98,250,{c:K.blue,sit:true,arms:'front',anim:[null,'a-strum'],s:.9})+
  balance(272,250,'TALENT','PRACTICE',K.gray,K.blue),

/* ================= framework (Part 2 structure) ================= */
f1:sh(130)+person(130,250,{c:K.blue,arms:'wave',anim:[null,'a-wave']})+bubble(190,60,180,90)+A('a-type',210,95,re(210,88,140,12,K.gray,6),0,3)+A('a-type',210,115,re(210,110,100,12,K.gray,6),.5,3),
f2:house(110,250,110,80,K.paper,K.red)+clockAt(290,150,52,3,0),
f3:re(40,150,320,8,K.gray,4)+[0,1,2].map(i=>A('a-blink',90+i*110,154,ci(90+i*110,154,20,[K.orange,K.blue,K.green][i]),i*.5,1.5)).join('')+
  tx(90,210,'past',18,K.dark)+tx(200,210,'turning point',18,K.dark)+tx(310,210,'now',18,K.dark),
f4:sh(200)+person(200,250,{c:K.purple,style:'long',arms:'hips',face:'grin'})+A('a-float',110,150,star(110,150,16),0,2.6)+A('a-float',290,140,heart(290,140,1.2),1,2.6)+A('a-float',300,70,star(300,70,12,K.sky),1.8,2.6),
f5:sh(160)+person(160,250,{c:K.blue,arms:'chest',face:'calm'})+A('a-pulse',154,170,heart(154,170,.8),0,1)+A('a-glow',290,100,ci(290,100,40,K.yellow,'opacity=".4"'),0,1.4)+ci(290,100,24,K.yellow)+re(280,124,20,16,K.gray,3)
};
const svg=b=>`<svg viewBox="0 0 400 300" aria-hidden="true">${b}</svg>`;
window.PICS={};Object.keys(P).forEach(k=>window.PICS[k]=svg(P[k]));
})();
