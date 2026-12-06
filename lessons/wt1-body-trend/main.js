(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const slides=$$('.slide');let cur=0;
const NS='http://www.w3.org/2000/svg';
function E(tag,at,par){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e}
function T(par,x,y,txt,at){const t=E('text',Object.assign({x,y},at||{}),par);t.textContent=txt;return t}

/* ================= data (values read off the two task charts; estimates are rounded to the gridlines) ================= */
const EMP={years:[1990,1995,2000,2005,2010,2015,2020,2025],min:15,max:55,step:5,unit:'Employment rate (%)',series:[
  {k:'a',name:'Industry A',c:'#E2622D',v:[50,48,45,47,43,40,42,38]},
  {k:'b',name:'Industry B',c:'#3B3FB0',v:[30,32,35,33,37,39,36,38]},
  {k:'c',name:'Industry C',c:'#3E9B4F',v:[20,22,25,28,30,32,34,33]},
  {k:'d',name:'Industry D',c:'#D49A1E',v:[40,38,37,35,33,31,30,29]}]};
const MUS={years:[2011,2012,2013,2014,2015,2016,2017,2018],min:0,max:60,step:10,unit:'Percentage of sales (%)',series:[
  {k:'st',name:'Streams',c:'#1F5FD6',v:[5,7,10,15,20,28,35,42]},
  {k:'dl',name:'Downloads',c:'#D92D20',v:[35,38,41,43,40,37,33,30]},
  {k:'cd',name:'CDs purchased',c:'#3E9B4F',v:[55,47,41,36,32,29,26,25]}]};
/* crossing points, interpolated between the two years either side */
const X_CD=[2013.75,31.5], X_DLCD=[2013,41], X_STCD=[2016.1,28.7], X_STDL=[2016.8,34.3], X_AB=[2025,38];

/* ================= svg zoom (animated viewBox) ================= */
function fitBox(b,F){let [x,y,w,h]=b;const ar=F[2]/F[3];if(w/h>ar){const nh=w/ar;y-=(nh-h)/2;h=nh}else{const nw=h*ar;x-=(nw-w)/2;w=nw}return [x,y,w,h]}
function svgZoom(svg,box,dur){const F=svg._full,to=box?fitBox(box,F):F;cancelAnimationFrame(svg._raf);
  const vb=svg.viewBox.baseVal,from=[vb.x,vb.y,vb.width,vb.height];svg._z=!!box;
  const cb=svg.closest('.cbox');if(cb)cb.classList.toggle('zin',!!box);
  if(dur===0){svg.setAttribute('viewBox',to.join(' '));return}
  const t0=performance.now(),D=dur||850;
  const f=t=>{const k=Math.min(1,(t-t0)/D),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;svg.setAttribute('viewBox',from.map((v,i)=>v+(to[i]-v)*e).join(' '));if(k<1)svg._raf=requestAnimationFrame(f)};
  svg._raf=requestAnimationFrame(f)}
function setFull(svg,W,H){svg._full=[0,0,W,H];svg.setAttribute('viewBox',`0 0 ${W} ${H}`)}

/* ================= overlay helpers ================= */
function tagAt(ov,x,y,txt,fill,anim){const w=txt.length*8+20;const g=E('g',{class:'tg2'+(anim?' anim':'')},ov);
  E('rect',{x:x-w/2,y:y-14,width:w,height:28,rx:8,fill},g);T(g,x,y+5,txt,{'text-anchor':'middle'});return g}
function ringAt(ov,x,y,col,anim,r){E('circle',{cx:x,cy:y,r:r||13,stroke:col,class:'ring'+(anim?' anim':'')},ov);if(anim)E('circle',{cx:x,cy:y,r:r||13,stroke:col,class:'pulse'},ov)}

/* ================= line chart (y axis may start above 0) ================= */
function LineChart(svg,cfg){
  const W=680,H=398,L=58,R=622,TP=16,B=318,mn=cfg.min||0;setFull(svg,W,H);svg.innerHTML='';
  const y0=cfg.years[0],y1=cfg.years[cfg.years.length-1];
  const X=yr=>L+26+(yr-y0)/(y1-y0)*(R-L-52),Y=v=>B-(v-mn)/(cfg.max-mn)*(B-TP);
  const ax=E('g',{},svg);
  for(let v=mn;v<=cfg.max;v+=cfg.step){E('line',{x1:L,x2:R,y1:Y(v),y2:Y(v),class:'grid'},ax);T(ax,L-10,Y(v)+5,v,{'text-anchor':'end',class:'tk'})}
  cfg.years.forEach(yr=>T(ax,X(yr),B+24,yr,{'text-anchor':'middle',class:'tk'}));
  T(ax,16,(TP+B)/2,cfg.unit,{transform:`rotate(-90 16 ${(TP+B)/2})`,'text-anchor':'middle',class:'ax'});
  const under=E('g',{},svg);const S={};
  cfg.series.forEach(s=>{const g=E('g',{class:'ser'},svg);const pts=s.v.map((v,i)=>[X(cfg.years[i]),Y(v)]);
    const p=E('path',{d:pts.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1]).join(''),stroke:s.c,class:'lnp'},g);
    let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    const dots=pts.map(q=>E('circle',{cx:q[0],cy:q[1],r:6,fill:s.c,class:'dot'},g));S[s.k]={g,p,dots,pts,len,s}});
  const lw=cfg.series.reduce((a,s)=>a+34+s.name.length*8.8+24,0)-24;
  let lx=(L+R)/2-lw/2;cfg.series.forEach(s=>{E('line',{x1:lx,x2:lx+26,y1:H-14,y2:H-14,stroke:s.c,'stroke-width':5,'stroke-linecap':'round'},svg);E('circle',{cx:lx+13,cy:H-14,r:5,fill:s.c},svg);
    T(svg,lx+34,H-9,s.name,{class:'lg'});S[s.k].lx=lx;lx+=34+s.name.length*8.8+24});
  const ov=E('g',{},svg);
  const api={svg,S,X,Y,ov,drawn:false,
    reset(){Object.values(S).forEach(q=>{q.p.style.transition='none';q.p.style.strokeDasharray=q.len;q.p.style.strokeDashoffset=q.len;q.dots.forEach(d=>d.classList.remove('in'))});api.drawn=false;api.clear();api.focus(null);svgZoom(svg,null,0)},
    draw(){api.reset();svg.getBoundingClientRect();
      Object.values(S).forEach((q,i)=>{q.p.style.transition=`stroke-dashoffset 1.3s ease-in-out ${i*.2}s`;q.p.style.strokeDashoffset=0;
        q.dots.forEach((d,j)=>setTimeout(()=>d.classList.add('in'),(i*.2+j/(q.dots.length-1)*1.3)*1000))});api.drawn=true;SFX.whoosh()},
    clear(){ov.innerHTML='';under.innerHTML=''},
    focus(keys){Object.entries(S).forEach(([k,q])=>q.g.classList.toggle('dim',!!keys&&!keys.includes(k)))},
    mark(k,i,label,dy,dx){const [x,y]=S[k].pts[i];ringAt(ov,x,y,S[k].s.c,true);if(label)tagAt(ov,x+(dx||0),y+(dy==null?-30:dy),label,S[k].s.c,true)},
    seg(k,i0,i1){if(i0==null){i0=0;i1=S[k].pts.length-1}const pts=S[k].pts.slice(i0,i1+1);let L2=0;for(let i=1;i<pts.length;i++)L2+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
      const p=E('path',{d:pts.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1]).join(''),stroke:S[k].s.c,class:'hseg anim'},under);p.style.setProperty('--L',L2)},
    shade(a,b,fill,label,col){E('rect',{x:X(a),y:TP,width:X(b)-X(a),height:B-TP,fill,class:'shade fade'},under);if(label)tagAt(ov,(X(a)+X(b))/2,TP+18,label,col||'#16213A',true)},
    vline(yr){E('line',{x1:X(yr),x2:X(yr),y1:TP,y2:B,stroke:'#16213A','stroke-width':2.5,'stroke-dasharray':'7 6',class:'fade'},ov)},
    at(p,label,col,dy){const x=X(p[0]),y=Y(p[1]);ringAt(ov,x,y,col||'#16213A',true,18);if(label)tagAt(ov,x,y+(dy||-36),label,col||'#16213A',true)},
    end(k,txt,dy){const q=S[k],[x,y]=q.pts[q.pts.length-1];tagAt(ov,x+12+txt.length*4,y+(dy||0),txt,q.s.c,true)},
    zb(ya,yb,va,vb,pad){pad=pad==null?34:pad;return [X(ya)-pad,Y(vb)-pad,X(yb)-X(ya)+2*pad,Y(va)-Y(vb)+2*pad]},
    zoom(box){svgZoom(svg,box)}};
  return api}

/* ================= visibility: the teacher picks which slides the class sees ================= */
const LVNAME={'5':'5+','65':'6.5+',all:'chung'};
const lvOf=s=>s.dataset.lv||'all';
const LOCK=new Set(['sTitle','sScore']);
let HIDE=new Set();const VIS_KEY='wt1body:hide';
try{const h=JSON.parse(localStorage.getItem(VIS_KEY)||'null');if(Array.isArray(h))HIDE=new Set(h)}catch(e){}
const isVis=i=>!HIDE.has(slides[i].id);
function visList(){return slides.map((s,i)=>i).filter(isVis)}

/* ================= navigation ================= */
const STEP={},ENTER={};
const jump=$('#jump');
function buildJump(){jump.innerHTML='';visList().forEach((i,n)=>{const o=document.createElement('option');o.value=i;o.textContent=(n+1)+'. '+(slides[i].dataset.title||'');jump.appendChild(o)});jump.value=cur}
jump.onchange=()=>show(+jump.value);
function show(i,dir){i=Math.max(0,Math.min(slides.length-1,i));
  if(!isVis(i)){const d=dir||1;let j=i;while(j>=0&&j<slides.length&&!isVis(j))j+=d;if(j<0||j>=slides.length){j=i;while(j>=0&&j<slides.length&&!isVis(j))j-=d}i=(j>=0&&j<slides.length)?j:0}
  cur=i;slides.forEach((s,k)=>s.classList.toggle('on',k===cur));
  const vl=visList();$('#count').textContent=(vl.indexOf(cur)+1)+' / '+vl.length;jump.value=cur;SFX.stop();
  const s=slides[cur];if(s.id&&ENTER[s.id])ENTER[s.id](s);
  try{history.replaceState(null,'','#s'+(cur+1))}catch(e){}
  window.dispatchEvent(new Event('deck:show'))}
window.DECK={show:i=>show(i),cur:()=>cur,indexOf:id=>slides.findIndex(s=>s.id===id)};
const stepOf=s=>+(s.dataset.step||0);
function generic(s,n){$$('[data-s]',s).forEach(e=>e.classList.toggle('in',+e.dataset.s<=n));
  $$('[data-o]',s).forEach(e=>{const o=+e.dataset.o;e.classList.toggle('in',o===n);e.classList.toggle('gone',o<n)})}
function setStep(s,n){s.dataset.step=n;generic(s,n);if(STEP[s.id])STEP[s.id](s,n);else if(n)SFX.pop(Math.min(n,6))}
function nextVis(d){let j=cur+d;while(j>=0&&j<slides.length&&!isVis(j))j+=d;return j}
function next(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)<m){setStep(s,stepOf(s)+1);return}const j=nextVis(1);if(j<slides.length)show(j,1)}
function prev(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)>0){setStep(s,stepOf(s)-1);return}const j=nextVis(-1);if(j>=0)show(j,-1)}
$('#prev').onclick=prev;$('#next').onclick=next;
$('#fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen().catch(()=>{})}else if(el.requestFullscreen){el.requestFullscreen().catch(()=>{})}};
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){next();e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){prev();e.preventDefault()}
  else if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.metaKey){toggleEdit();e.preventDefault()}
  else if((e.key==='t'||e.key==='T')&&!e.ctrlKey&&!e.metaKey){togglePanel();e.preventDefault()}
  else if(e.key==='Escape'&&!vp.hidden){togglePanel(false)}});

/* chart slides: draw on enter, then replay the current step; each step = one function */
function chartSlide(id,cfg,steps,base){const ch=LineChart($('#c'+id),cfg);const sid=$('#c'+id).closest('.slide').id;
  ENTER[sid]=s=>{ch.reset();base&&base(ch,0);requestAnimationFrame(()=>{ch.draw();setTimeout(()=>{if(slides[cur]===s)run(s,stepOf(s))},1400)})};
  STEP[sid]=(s,n)=>{if(!ch.drawn)return;run(s,n);SFX.pop(Math.min(n||1,6))};
  function run(s,n){ch.clear();ch.focus(null);if(n)ch.zoom(null);base&&base(ch,n);const f=steps[n];if(f)f(ch,s);else ch.zoom(null)}
  return ch}
const ALL=c=>c.zoom(null);

/* ---------- Part 1 ---------- */
const tb=(c)=>{c.end('cd','TB1',12);c.end('dl','TB1',-10);c.end('st','TB2')};
const th=(c)=>{c.shade(2011,2014,'#E3ECFC','TB1 · 2011–2014','#1F5FD6');c.shade(2014,2018,'#FCEBDD','TB2 · 2014–2018','#C25E0C');c.vline(2014)};
chartSlide('Two',MUS,{1:c=>{c.seg('cd');c.seg('dl');tb(c)},2:c=>{tb(c)},3:c=>{th(c)},4:c=>{th(c)}});

/* ---------- Part 2 ---------- */
chartSlide('One',EMP,{
  1:c=>{c.focus(['a']);c.mark('a',0,'50%');c.zoom(c.zb(1988,2002,40,52))},
  2:c=>{c.focus(['a']);c.seg('a',0,6);c.mark('a',5,'40%',28);c.mark('a',6,'42%');c.zoom(c.zb(1990,2022,36,52))},
  3:c=>{c.focus(['a']);c.mark('a',7,'38%',28);c.zoom(c.zb(2013,2026,33,46))},
  4:c=>{c.focus(['c','d']);c.at(X_CD,'C vượt D');c.zoom(c.zb(2003,2020,25,38))}},
  (c,n)=>{if(!n)c.focus(['a'])});
chartSlide('Ways',EMP,{
  1:c=>{c.focus(['a','d']);c.seg('a');c.mark('a',0,'①');c.mark('a',5,'②',28);c.mark('a',7,'③',-30)},
  2:c=>{c.focus(['a','d']);c.seg('d');c.mark('d',0,'①');c.mark('d',7,'③',28)},
  3:c=>{c.focus(['c','d']);c.mark('d',0,'40%');c.mark('c',0,'20%',28);c.zoom(c.zb(1988,2002,16,44))},
  4:c=>{c.focus(['c','d']);c.seg('c');c.seg('d');c.at(X_CD,'C vượt D');c.zoom(c.zb(2003,2020,25,38))},
  5:c=>{c.focus(['c','d']);c.mark('c',7,'33%');c.mark('d',7,'29%',28);c.zoom(c.zb(2014,2026,25,38))}},
  (c,n)=>{if(!n)c.focus(['a','d'])});
chartSlide('Squash',EMP,{
  1:c=>{c.focus(['b']);c.mark('b',0,'30%',28);c.mark('b',5,'đỉnh 39%');c.mark('b',7,'38%',28)},
  2:c=>{c.focus(['b']);c.seg('b',5,7);c.mark('b',5,'39%');c.mark('b',6,'36%',28);c.mark('b',7,'38%',-30)},
  3:c=>{c.focus(['a']);c.seg('a',0,6);c.mark('a',0,'50%');c.mark('a',5,'40%',28);c.mark('a',6,'42%')},
  4:c=>{c.focus(['c']);c.seg('c',0,7);c.mark('c',6,'34%');c.mark('c',7,'33%',28)},
  5:c=>{c.focus(['a']);c.seg('a',2,4);c.mark('a',3,'47%');c.mark('a',4,'43%',28);c.zoom(c.zb(1997,2012,40,50))}},
  (c,n)=>{if(!n)c.focus(['b'])});

/* ---------- Part 3 ---------- */
chartSlide('How',MUS,{
  1:c=>{th(c);c.mark('dl',3,'đỉnh');c.mark('st',3,'bắt đầu vọt',28)},
  2:c=>{c.shade(2011,2014,'#E3ECFC');c.mark('cd',0,'#1 · 55%',0,62);c.mark('dl',0,'#2 · 35%',0,62);c.mark('st',0,'#3 · 5%',0,56);c.at(X_DLCD,'DL vượt CD');c.zoom(c.zb(2010.6,2014.6,0,60,30))},
  3:c=>{c.shade(2014,2018,'#FCEBDD');c.at(X_STCD,'');c.at(X_STDL,'');c.end('st','#1');c.end('dl','#2',-6);c.end('cd','#3',10);c.zoom(c.zb(2013.6,2018.6,0,50,30))},
  4:c=>{th(c)}});

/* ---------- Bài 1 ---------- */
chartSlide('E1',EMP,{});
chartSlide('5A',EMP,{
  1:c=>{c.focus(['a']);c.seg('a');c.mark('a',0,'50%');c.mark('a',7,'38%',28);c.end('a','↓',-14)},
  2:c=>{c.focus(['d']);c.seg('d');c.mark('d',0,'40%');c.mark('d',7,'29%',28);c.end('d','↓',12)},
  3:c=>{c.focus(['b']);c.seg('b');c.mark('b',0,'30%',28);c.mark('b',5,'39%');c.mark('b',7,'38%',28);c.end('b','↑',14)},
  4:c=>{c.focus(['c']);c.seg('c');c.mark('c',0,'20%',28);c.mark('c',7,'33%',28);c.at(X_CD,'vượt D');c.end('c','↑',-2)},
  5:c=>{c.end('a','↓',-14);c.end('b','↑',14);c.end('c','↑',-2);c.end('d','↓',12)}});
chartSlide('5D',EMP,{
  1:c=>{c.focus(['a','d']);c.seg('a');c.seg('d');c.end('a','TB1 ↓',-14);c.end('d','TB1 ↓',12)},
  2:c=>{c.focus(['b','c']);c.seg('b');c.seg('c');c.end('b','TB2 ↑',14);c.end('c','TB2 ↑',-2)},
  3:c=>{c.end('a','TB1 ↓',-14);c.end('d','TB1 ↓',12);c.end('b','TB2 ↑',14);c.end('c','TB2 ↑',-2)}});
chartSlide('5W1',EMP,{
  1:c=>{c.focus(['a']);c.mark('a',0,'50% · cao nhất');c.zoom(c.zb(1988,2003,40,52))},
  2:c=>{c.focus(['a']);c.seg('a',0,5);c.mark('a',5,'40%',28);c.zoom(c.zb(1990,2017,36,52))},
  3:c=>{c.focus(['a']);c.seg('a',5,7);c.mark('a',6,'42%');c.mark('a',7,'38%',28);c.zoom(c.zb(2013,2026,33,46))},
  4:c=>{c.focus(['d']);c.mark('d',0,'40%');c.zoom(c.zb(1988,2003,32,44))},
  5:c=>{c.focus(['d']);c.seg('d');c.mark('d',7,'29%',28)}},
  (c,n)=>{if(!n)c.focus(['a','d'])});
chartSlide('5W2',EMP,{
  1:c=>{c.focus(['b']);c.seg('b',0,5);c.mark('b',0,'30%',28);c.mark('b',5,'39%')},
  2:c=>{c.focus(['a','b']);c.seg('b',5,7);c.mark('b',6,'36%',28);c.at(X_AB,'38% = A',null,-40);c.zoom(c.zb(2012,2026,32,46))},
  3:c=>{c.focus(['c']);c.seg('c',0,6);c.mark('c',0,'20%',28);c.mark('c',6,'34%')},
  4:c=>{c.focus(['c','d']);c.at(X_CD,'vượt D');c.mark('c',7,'33%');c.zoom(c.zb(2003,2026,25,38))}},
  (c,n)=>{if(!n)c.focus(['b','c'])});
chartSlide('6A',EMP,{
  1:c=>{c.focus(['a','b']);c.mark('a',0,'50%');c.mark('b',0,'30%',28);c.zoom(c.zb(1988,2002,26,52))},
  2:c=>{c.focus(['a','b']);c.seg('a');c.seg('b');c.at(X_AB,'gặp nhau 38%')},
  3:c=>{c.focus(['c','d']);c.mark('d',0,'40%');c.mark('c',0,'20%',28);c.zoom(c.zb(1988,2002,16,44))},
  4:c=>{c.focus(['c','d']);c.seg('c');c.seg('d');c.at(X_CD,'C vượt D');c.zoom(c.zb(2000,2022,20,42))},
  5:c=>{c.focus(['c','d']);c.mark('c',7,'33%');c.mark('d',7,'29%',28);c.zoom(c.zb(2014,2026,25,38))}});
const pair=c=>{c.end('a','TB1',-14);c.end('b','TB1',14);c.end('c','TB2',-2);c.end('d','TB2',12);c.at(X_AB,'');c.at(X_CD,'')};
chartSlide('6D',EMP,{
  1:c=>{c.end('a','TB1',-14);c.end('d','TB1',12);c.end('b','TB2',14);c.end('c','TB2',-2)},
  2:c=>{pair(c)},3:c=>{pair(c)},4:c=>{pair(c)}});
chartSlide('6W1',EMP,{
  1:c=>{c.seg('a');c.seg('b');c.at(X_AB,'hội tụ')},
  2:c=>{c.mark('a',0,'50%');c.mark('b',0,'30%',28);c.zoom(c.zb(1988,2002,26,52))},
  3:c=>{c.seg('a');c.seg('b');c.mark('a',3,'2005');c.mark('a',6,'2020');c.mark('b',5,'39%',28)},
  4:c=>{c.at(X_AB,'38% · 38%');c.zoom(c.zb(2014,2026,33,45))}},
  (c)=>{c.focus(['a','b'])});
chartSlide('6W2',EMP,{
  1:c=>{c.seg('c');c.seg('d');c.at(X_CD,'đổi chỗ')},
  2:c=>{c.mark('d',0,'40%');c.mark('c',0,'20%',28);c.zoom(c.zb(1988,2002,16,44))},
  3:c=>{c.seg('c');c.seg('d');c.at(X_CD,'C vượt D');c.zoom(c.zb(2000,2022,20,42))},
  4:c=>{c.mark('c',7,'33%');c.mark('d',7,'29% · thấp nhất',30,-30);c.zoom(c.zb(2013,2026,25,38))}},
  (c)=>{c.focus(['c','d'])});

/* ---------- Bài 2 ---------- */
chartSlide('M2',MUS,{});
chartSlide('5mA',MUS,{
  1:c=>{c.focus(['cd']);c.seg('cd');c.mark('cd',0,'55%');c.mark('cd',4,'~30%',28);c.mark('cd',7,'25%',28)},
  2:c=>{c.focus(['dl']);c.seg('dl');c.mark('dl',0,'35%',28);c.mark('dl',3,'đỉnh 43%');c.mark('dl',7,'30%',28)},
  3:c=>{c.focus(['st']);c.seg('st');c.mark('st',0,'5%',-28);c.mark('st',3,'15%',28);c.mark('st',7,'42%')},
  4:c=>{c.end('cd','TB1 ↓',12);c.end('dl','TB1 ↓',-8);c.end('st','TB2 ↑')}});
chartSlide('5mW1',MUS,{
  1:c=>{c.focus(['cd']);c.mark('cd',0,'55%');c.zoom(c.zb(2010.6,2013,38,60))},
  2:c=>{c.focus(['cd']);c.seg('cd');c.mark('cd',4,'~30%',28);c.mark('cd',7,'25%',28)},
  3:c=>{c.focus(['dl']);c.seg('dl',0,3);c.mark('dl',0,'35%',28);c.mark('dl',3,'đỉnh 43%')},
  4:c=>{c.focus(['dl']);c.seg('dl',3,7);c.mark('dl',7,'30%',28)}},
  (c,n)=>{if(!n)c.focus(['cd','dl'])});
chartSlide('5mEx',MUS,{
  1:c=>{c.seg('st');c.mark('st',0,'5%',-28);c.mark('st',3,'15%',28);c.mark('st',7,'42%')},
  2:c=>{c.seg('st');c.at(X_STCD,'');c.at(X_STDL,'');c.mark('st',7,'42%')}},
  (c)=>{c.focus(['st'])});
chartSlide('6mA',MUS,{
  1:c=>{c.mark('cd',0,'#1',0,30);c.mark('dl',0,'#2',0,30);c.mark('st',0,'#3',0,30);c.zoom(c.zb(2010.6,2012.6,0,60,30))},
  2:c=>{c.focus(['dl','cd']);c.at(X_DLCD,'DL > CD');c.zoom(c.zb(2011.5,2014.5,30,50))},
  3:c=>{c.focus(['st','cd']);c.at(X_STCD,'ST > CD',null,40);c.zoom(c.zb(2014.5,2017.5,18,40))},
  4:c=>{c.focus(['st','dl']);c.at(X_STDL,'ST > DL');c.zoom(c.zb(2015.5,2018.4,24,44))},
  5:c=>{c.end('st','#1');c.end('dl','#2',-6);c.end('cd','#3',10);c.zoom(c.zb(2016,2018.7,18,48))}});
chartSlide('6mD',MUS,{
  1:c=>{c.focus(['cd','st']);c.seg('cd');c.seg('st');c.at(X_STCD,'đổi chỗ');c.end('cd','TB1',8);c.end('st','TB1')},
  2:c=>{c.focus(['dl']);c.seg('dl');c.mark('dl',3,'đỉnh');c.end('dl','TB2')},
  3:c=>{th(c)}});
chartSlide('6mW1',MUS,{
  1:c=>{c.mark('cd',0,'55%');c.mark('st',0,'5%',-28);c.zoom(c.zb(2010.6,2013,0,60))},
  2:c=>{c.focus(['cd']);c.seg('cd',0,4);c.mark('cd',4,'~30%',28)},
  3:c=>{c.focus(['st','cd']);c.seg('st');c.mark('st',3,'2014',28);c.at(X_STCD,'vượt CDs',null,40)},
  4:c=>{c.mark('st',7,'42%');c.mark('cd',7,'25%',28);c.zoom(c.zb(2016,2018.6,18,48))}},
  (c,n)=>{if(n!==3&&n!==2)c.focus(['cd','st'])});
chartSlide('6mW2',MUS,{
  1:c=>{c.focus(['dl']);c.seg('dl')},
  2:c=>{c.focus(['dl','cd']);c.seg('dl',0,3);c.mark('dl',0,'35%',28);c.mark('dl',3,'đỉnh 43%');c.at(X_DLCD,'',null)},
  3:c=>{c.focus(['dl','st']);c.seg('dl',3,7);c.at(X_STDL,'bị vượt')},
  4:c=>{c.focus(['dl']);c.mark('dl',0,'35%',28);c.mark('dl',7,'30%',28)}},
  (c,n)=>{if(!n)c.focus(['dl'])});
chartSlide('6T',MUS,{
  1:c=>{c.shade(2011,2014,'#E3ECFC','TB1','#1F5FD6');c.mark('cd',0,'55%',0,40);c.mark('dl',0,'35%',0,40);c.mark('st',0,'5%',0,34);c.at(X_DLCD,'');c.zoom(c.zb(2010.6,2014.6,0,60,30))},
  2:c=>{c.shade(2014,2018,'#FCEBDD','TB2','#C25E0C');c.at(X_STCD,'');c.at(X_STDL,'');c.end('st','#1');c.end('dl','#2',-6);c.end('cd','#3',10);c.zoom(c.zb(2013.6,2018.7,0,50,30))},
  3:c=>{th(c)}});

/* one paragraph = 5 bars: highlight the sentence the card talks about */
STEP.oRole=(s,n)=>{$$('.pbars>div',s).forEach((b,i)=>{b.classList.toggle('on',i===n-1);b.classList.toggle('done',i<n-1)});if(n)SFX.pop(Math.min(n,6))};
STEP.pTree=(s,n)=>{n&&SFX.zip()};

/* writing slides: fill "Bài của lớp" on the last step */
$$('.wr').forEach(w=>{const s=w.closest('.slide'),id=s.id,prevS=STEP[id];
  STEP[id]=(sl,n)=>{prevS&&prevS(sl,n);const m=+sl.dataset.steps;w.classList.toggle('full',n===m);if(n===m){const txt=$$('.wbox',sl).map(b=>b.innerText.trim()).filter(Boolean).join(' ');$('.wpara',sl).textContent=txt}}});

/* ================= click-to-zoom on any chart ================= */
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;
  const cb=e.target.closest('.cbox');if(cb&&!e.target.closest('button')){const svg=$('svg',cb);if(!svg||!svg._full)return;
    if(svg._z){svgZoom(svg,null);SFX.whoosh(false);return}
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());const F=svg._full,w=F[2]/2.2,h=F[3]/2.2;
    svgZoom(svg,[q.x-w/2,q.y-h/2,w,h]);SFX.whoosh()}});

/* ================= timers ================= */
$$('.timer').forEach(t=>{const total=+t.dataset.sec;let left=total,iv=null;const C=2*Math.PI*44;
  t.innerHTML=`<div class="ring"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><span class="tt"></span></div>
   <div><div class="tl">${t.dataset.label} · ${total/60}′</div><div class="tb"><button class="b pri sm" data-t="go">▶</button><button class="b sm" data-t="reset">↺</button></div></div>`;
  const fg=$('.fg',t),tt=$('.tt',t),go=$('[data-t="go"]',t);
  const paint=()=>{tt.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');fg.style.strokeDashoffset=C*(1-left/total);t.classList.toggle('low',left<=30&&left>0);t.classList.toggle('end',left===0)};
  const stop=()=>{clearInterval(iv);iv=null;go.textContent='▶'};
  t.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;
    if(b.dataset.t==='go'){if(iv){stop();return}if(left===0)left=total;go.textContent='❚❚';SFX.pop(3);
      iv=setInterval(()=>{left=Math.max(0,left-1);if(left<=5&&left>0)SFX.tick();paint();if(left===0){stop();SFX.cheer();setTimeout(()=>SFX.ding(),300)}},1000)}
    else{stop();left=total;paint()}});paint()});

/* ================= clicks ================= */
function syncBank(s){const used=$$('.blank.on',s).map(g=>g.textContent.trim());$$('.bank span',s).forEach(sp=>sp.classList.toggle('used',used.includes(sp.textContent.trim())))}
document.addEventListener('click',e=>{
  const editing=document.body.classList.contains('editing');
  const b=e.target.closest('[data-act]');
  if(!b){if(editing)return;
    const fc=e.target.closest('.fc');if(fc){fc.classList.toggle('on');SFX.tick();return}
    const fx=e.target.closest('.fix');if(fx){fx.classList.toggle('on');fx.classList.contains('on')?SFX.ding():SFX.tick();return}
    const gp=e.target.closest('.blank');if(gp){gp.classList.toggle('on');syncBank(gp.closest('.slide'));gp.classList.contains('on')?SFX.ding():SFX.tick();return}
    return}
  const s=b.closest('.slide');
  switch(b.dataset.act){
    case 'step':next();break;
    case 'flip-all':{const all=$$('.fc',s),on=!all.every(f=>f.classList.contains('on'));all.forEach((f,i)=>setTimeout(()=>f.classList.toggle('on',on),i*45));SFX.whoosh();break}
    case 'fix-all':{const all=$$('.fix',s),on=!all.every(f=>f.classList.contains('on'));all.forEach((f,i)=>setTimeout(()=>f.classList.toggle('on',on),i*120));SFX.chime();break}
    case 'gaps-all':{const g=$$('.blank',s),on=!g.every(x=>x.classList.contains('on'));g.forEach((x,i)=>setTimeout(()=>{x.classList.toggle('on',on);syncBank(s)},i*120));SFX.chime();break}
    case 'sug':{const box=b.closest('.wcard');const sg=$$('.sug',box);const on=!sg[0].classList.contains('on');sg.forEach(x=>x.classList.toggle('on',on));b.classList.toggle('on',on);if(on)SFX.chime();break}}});

/* ================= teacher edit mode ================= */
$$('.fc .bk').forEach(b=>{if(!b.firstElementChild||b.children.length>1||b.firstElementChild.tagName!=='SPAN')b.innerHTML='<span>'+b.innerHTML+'</span>'});
const EDSEL='h1,h2,h3,p,li,td,th,.lab,.fc .f b,.fc .f span,.fc .bk>span,.fix>span,.bank span,.chk div>p,.gc>b,.fr>b,.fr>span,.frq,.ta>span,.ask,.rank>div,.vs2>div';
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(s.id==='sScore')return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer,.wpara,.mg')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e});
  $$('.wbox',s).forEach((w,i)=>{const k=s.id+':w'+i;w.dataset.ek=k;w._orig='';w.contentEditable='true';w.spellcheck=false;BYK[k]=w})});
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{if(k==='_hide'){if(Array.isArray(v)){HIDE=new Set(v);visChanged(true)}return}
  const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)})}
const DRAFT_KEY='wt1body:draft';
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(PEND))}catch(e){}}
document.addEventListener('input',e=>{const el=e.target.closest('[data-ek]');if(!el)return;PEND[el.dataset.ek]=el.innerHTML;saveDraft();paintSave()});
/* bar controls */
const bar=$('#bar');
const bVis=document.createElement('button');bVis.className='ebtn';bVis.textContent='Tuỳ chỉnh (T)';bVis.title='Chọn phần hiện cho lớp: Aim 5+, Aim 6.5+ hoặc từng slide';
const bEdit=document.createElement('button');bEdit.className='ebtn';bEdit.textContent='✎ Sửa (E)';bEdit.title='Bật chế độ chỉnh sửa nội dung';
const bSave=document.createElement('button');bSave.className='ebtn';bSave.textContent='Lưu';
const bReset=document.createElement('button');bReset.className='ebtn';bReset.textContent='↺ Gốc slide này';
const msg=document.createElement('span');msg.id='edmsg';
[bVis,bEdit,bSave,bReset,msg].forEach(x=>bar.insertBefore(x,$('#help')));
$('#help').textContent='← → slide/bước · B bảng điểm · T tuỳ chỉnh';
bSave.hidden=bReset.hidden=true;
function paintSave(){const n=Object.keys(PEND).length;bSave.textContent=n?`Lưu (${n})`:'Lưu';bSave.classList.toggle('on',!!n);const vs=$('#vpSave');if(vs)vs.classList.toggle('on','_hide' in PEND)}
function say(t){msg.textContent=t;clearTimeout(say._t);say._t=setTimeout(()=>msg.textContent='',6000)}
function toggleEdit(){const on=document.body.classList.toggle('editing');bEdit.classList.toggle('on',on);bSave.hidden=bReset.hidden=!on;
  Object.values(BYK).forEach(el=>{if(!el.classList.contains('wbox'))el.contentEditable=on?'true':'false'});
  say(on?'Bấm vào chữ để sửa. Bấm ra ngoài rồi dùng ← → để chuyển bước.':'')}
bEdit.onclick=toggleEdit;
bReset.onclick=()=>{const s=slides[cur];Object.values(BYK).forEach(el=>{if(s.contains(el)){el.innerHTML=el._orig;PEND[el.dataset.ek]=null}});saveDraft();paintSave();say('Đã trả slide này về bản gốc. Bấm Lưu để giữ.')};
let ART=null;try{ART=(window.claude&&window.claude.use)?window.claude.use('artifact').catch(()=>null):Promise.resolve(null)}catch(e){ART=Promise.resolve(null)}
async function saveAll(sayFn){sayFn=sayFn||say;if(!Object.keys(PEND).length){sayFn('Không có thay đổi mới.');return}
  const merged={...PUB};Object.entries(PEND).forEach(([k,v])=>{if(v==null)delete merged[k];else merged[k]=v});
  const art=await ART;
  if(!art||typeof art.publish!=='function'){sayFn('Không lưu lên bài trình chiếu được ở đây; thay đổi vẫn được giữ trên trình duyệt này.');return}
  bSave.disabled=true;sayFn('Đang lưu…');
  try{await art.publish({'edits.json':JSON.stringify(merged)});PUB=merged;PEND={};saveDraft();paintSave();sayFn('Đã lưu. Mọi người mở link sẽ thấy bản đã sửa.')}
  catch(err){const c=err&&err.code;
    if(c==='conflict')sayFn('Có bản mới hơn vừa được lưu; trang đang tải lại.');
    else if(c==='not_writer'||c==='not_granted'||c==='capability_disabled'||c==='consent_required')sayFn('Bạn chỉ có quyền xem: thay đổi chỉ giữ trên trình duyệt này.');
    else if(c==='rate_limited')sayFn('Lưu quá nhanh, chờ một lát rồi bấm Lưu lại.');
    else sayFn('Chưa lưu được ('+(c||'lỗi')+'). Thay đổi vẫn giữ trên trình duyệt này.')}
  finally{bSave.disabled=false}}
bSave.onclick=()=>saveAll();

/* ================= visibility panel ================= */
const vp=document.createElement('div');vp.id='vispanel';vp.hidden=true;document.body.appendChild(vp);
const SECS=[];slides.forEach(s=>{if(LOCK.has(s.id))return;if(s.classList.contains('dark')||!SECS.length)SECS.push({head:s,items:[s]});else SECS[SECS.length-1].items.push(s)});
const lvChip=s=>`<span class="lv lv${lvOf(s)}">${LVNAME[lvOf(s)]}</span>`;
const tname=s=>(s.dataset.title||s.id).replace(/^(P\d|Bài \d|Luyện tập|Checklist) · /,'').replace(/^(5\+|6\.5\+) · /,'');
vp.innerHTML=`<div class="vph"><b>Chọn phần hiện cho lớp</b><button class="vpx" data-v="close" aria-label="Đóng">✕</button></div>
 <div class="vpre"><button data-v="p5">Lớp Aim 5+</button><button data-v="p65">Lớp Aim 6.5+</button><button data-v="all">Hiện tất cả</button></div>
 <p class="vpn">Bỏ tích để ẩn slide. Slide ẩn được bỏ qua khi bấm ← → và không có trong danh sách.</p>
 <div class="vpl">${SECS.map((g,gi)=>`<div class="vsec"><label class="vsh"><input type="checkbox" data-g="${gi}"><span>${g.head.dataset.title||''}</span></label>
   ${g.items.slice(1).map(s=>`<label class="vit"><input type="checkbox" data-id="${s.id}">${lvChip(s)}<span>${tname(s)}</span></label>`).join('')}</div>`).join('')}</div>
 <div class="vpf"><button id="vpSave" data-v="save">Lưu cấu hình cho mọi người</button><span id="vpMsg"></span></div>`;
const vpMsg=t=>{$('#vpMsg').textContent=t};
function paintPanel(){$$('input[data-id]',vp).forEach(c=>c.checked=!HIDE.has(c.dataset.id));
  SECS.forEach((g,gi)=>{const box=$(`input[data-g="${gi}"]`,vp);const on=g.items.filter(s=>!HIDE.has(s.id)).length;box.checked=on===g.items.length;box.indeterminate=on>0&&on<g.items.length})}
function visChanged(fromLoad){try{localStorage.setItem(VIS_KEY,JSON.stringify([...HIDE]))}catch(e){}
  if(!fromLoad){PEND._hide=[...HIDE];saveDraft();paintSave()}
  buildJump();paintPanel();if(!isVis(cur))show(cur,1);else{const vl=visList();$('#count').textContent=(vl.indexOf(cur)+1)+' / '+vl.length}}
function preset(lv){HIDE=new Set();if(lv)slides.forEach(s=>{if(!LOCK.has(s.id)&&lvOf(s)!=='all'&&lvOf(s)!==lv)HIDE.add(s.id)});visChanged();SFX.chime()}
vp.addEventListener('change',e=>{const c=e.target;
  if(c.dataset.id){c.checked?HIDE.delete(c.dataset.id):HIDE.add(c.dataset.id)}
  else if(c.dataset.g!=null){SECS[+c.dataset.g].items.forEach(s=>c.checked?HIDE.delete(s.id):HIDE.add(s.id))}
  visChanged();SFX.tick()});
vp.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;
  if(v==='close')togglePanel(false);else if(v==='p5')preset('5');else if(v==='p65')preset('65');else if(v==='all')preset(null);else if(v==='save')saveAll(vpMsg)});
function togglePanel(on){vp.hidden=on==null?!vp.hidden:!on;bVis.classList.toggle('on',!vp.hidden);if(!vp.hidden)paintPanel()}
bVis.onclick=()=>togglePanel();

/* load: published edits first, then this browser's unsaved draft */
fetch('edits.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{PUB=(m&&typeof m==='object')?m:{};applyMap(PUB);
  try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}');if(d&&typeof d==='object'){PEND=d;applyMap(d);if(Object.keys(d).length)say('Có '+Object.keys(d).length+' chỗ sửa chưa lưu trên trình duyệt này.')}}catch(e){}
  paintSave()});

/* ================= start ================= */
if(window.fillMG)fillMG(document);
slides.forEach(s=>{if(+s.dataset.steps)generic(s,0)});
SFX.stop();buildJump();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
