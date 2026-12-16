(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const slides=$$('.slide');let cur=0;
const NS='http://www.w3.org/2000/svg';
function E(tag,at,par){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e}
function T(par,x,y,txt,at){const t=E('text',Object.assign({x,y},at||{}),par);t.textContent=txt;return t}

/* ================= data (values read off the two task charts; estimates are rounded to the gridlines) ================= */
const k=v=>Math.round(v/1000)+'k';
const GOODS={max:500000,step:50000,tick:v=>v.toLocaleString('en-GB'),fmt:v=>'£'+k(v),unit:'Pounds sterling',
  series:[{k:'fr',name:'France',c:'#2F6FD6'},{k:'uk',name:'UK',c:'#E2622D'}],
  cats:[{k:'car',name:'Cars',v:[400000,450000]},{k:'com',name:'Computers',v:[380000,350000]},{k:'boo',name:'Books',v:[300000,400000]},
        {k:'per',name:'Perfume',v:[200000,140000]},{k:'cam',name:'Cameras',v:[150000,360000]}]};
const PAY={max:140,step:20,tick:v=>v,fmt:v=>'$'+v+'k',unit:'Annual pay (thousand $)',horiz:true,
  series:[{k:'ow',name:'other workers',c:'#C0392B'},{k:'dr',name:'doctors',c:'#2F6FD6'}],
  cats:[{k:'fr',name:'France',v:[30,70]},{k:'it',name:'Italy',v:[20,60]},{k:'cz',name:'Czech',v:[20,65]},{k:'de',name:'Germany',v:[20,63]},
        {k:'fi',name:'Finland',v:[25,50]},{k:'ch',name:'Switzerland',v:[40,70]},{k:'us',name:'The US',v:[45,120]}]};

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

/* ================= grouped bar chart: vertical (columns) or horizontal (bars) ================= */
function GBar(svg,cfg){
  const W=680,H=398,hz=!!cfg.horiz,ns=cfg.series.length,n=cfg.cats.length;setFull(svg,W,H);svg.innerHTML='';
  const L=hz?128:104,R=hz?640:664,TP=hz?10:18,B=hz?338:296;
  const band=hz?(B-TP)/n:(R-L)/n,bw=Math.min(hz?20:40,band*.72/ns);
  const V=v=>hz?L+v/cfg.max*(R-L):B-v/cfg.max*(B-TP);
  const ax=E('g',{},svg);
  for(let v=0;v<=cfg.max;v+=cfg.step){if(hz){E('line',{x1:V(v),x2:V(v),y1:TP,y2:B,class:'grid'},ax);T(ax,V(v),B+20,cfg.tick(v),{'text-anchor':'middle',class:'tk'})}
    else{E('line',{x1:L,x2:R,y1:V(v),y2:V(v),class:'grid'},ax);T(ax,L-8,V(v)+5,cfg.tick(v),{'text-anchor':'end',class:'tk'})}}
  if(!hz)T(ax,14,(TP+B)/2,cfg.unit,{transform:`rotate(-90 14 ${(TP+B)/2})`,'text-anchor':'middle',class:'ax'});
  const C={};
  cfg.cats.forEach((c,i)=>{const g=E('g',{class:'cat'},svg);const bars={};
    if(hz)T(g,L-10,band/2+5,c.name,{'text-anchor':'end',class:'cl'});else T(g,band/2,B+22,c.name,{'text-anchor':'middle',class:'cl'});
    cfg.series.forEach((s,j)=>{const off=band/2-ns*bw/2+j*bw,v=c.v[j];
      bars[s.k]=hz?E('rect',{x:L,y:off+1,width:V(v)-L,height:bw-2,rx:3,fill:s.c,class:'gb h'},g):E('rect',{x:off+2,y:V(v),width:bw-4,height:B-V(v),rx:3,fill:s.c,class:'gb v'},g)});
    C[c.k]={g,bars,c,pos:i}});
  const lw=cfg.series.reduce((a,s)=>a+30+s.name.length*8.6+24,0)-24;let lx=(L+R)/2-lw/2;
  cfg.series.forEach(s=>{E('rect',{x:lx,y:H-22,width:18,height:16,rx:3,fill:s.c},svg);T(svg,lx+26,H-9,s.name,{class:'lg'});lx+=30+s.name.length*8.6+24});
  const ov=E('g',{},svg);const si=k=>cfg.series.findIndex(s=>s.k===k);
  const api={svg,C,ov,drawn:false,
    reset(){Object.values(C).forEach(q=>Object.values(q.bars).forEach(b=>{b.style.transition='none';b.classList.remove('in')}));api.drawn=false;api.clear();api.focus(null);api.order(cfg.cats.map(c=>c.k),true);svgZoom(svg,null,0)},
    draw(){api.reset();svg.getBoundingClientRect();Object.values(C).forEach((q,i)=>Object.values(q.bars).forEach((b,j)=>{b.style.transition='';b.style.transitionDelay=(i*.12+j*.06)+'s';b.classList.add('in')}));api.drawn=true;SFX.whoosh()},
    clear(){ov.innerHTML=''},
    focus(cats,sers){Object.entries(C).forEach(([k,q])=>{q.g.classList.toggle('dim',!!cats&&!cats.includes(k));Object.entries(q.bars).forEach(([sk,b])=>b.classList.toggle('dims',!!sers&&!sers.includes(sk)))})},
    order(keys,instant){keys.forEach((k,i)=>{const g=C[k].g;if(instant)g.style.transition='none';g.style.transform=hz?`translate(0px,${TP+i*band}px)`:`translate(${L+i*band}px,0px)`;if(instant){g.getBoundingClientRect();g.style.transition=''}C[k].pos=i})},
    end(ck,sk){const q=C[ck],j=si(sk),v=q.c.v[j],off=band/2-ns*bw/2+j*bw+bw/2;return hz?[V(v),TP+q.pos*band+off]:[L+q.pos*band+off,V(v)]},
    mark(ck,sk,label,d){const [x,y]=api.end(ck,sk),col=cfg.series[si(sk)].c;ringAt(ov,x,y,col,true,9);
      if(label){if(hz)tagAt(ov,x+16+label.length*4+(d||0),y,label,col,true);else tagAt(ov,x,y-24+(d||0),label,col,true)}},
    val(ck,sk,d){const j=si(sk);api.mark(ck,sk,cfg.fmt(C[ck].c.v[j]),d)},
    note(ck,label,col,d){const q=C[ck],mx=Math.max(...q.c.v);if(hz){const y=TP+q.pos*band+band/2;tagAt(ov,V(mx)+70+label.length*4+(d||0),y,label,col||'#16213A',true)}
      else{tagAt(ov,L+q.pos*band+band/2,B+50+(d||0),label,col||'#16213A',true)}},
    zc(keys,pad){pad=pad||0;const ps=keys.map(k=>C[k].pos),a=Math.min(...ps),b=Math.max(...ps);
      return hz?[L-125,TP+a*band-6-pad,R-L+140,(b-a+1)*band+12+2*pad]:[L+a*band-16,TP-36,(b-a+1)*band+32,B-TP+104]},
    zoom(box){svgZoom(svg,box)}};
  api.order(cfg.cats.map(c=>c.k),true);
  return api}

/* ================= visibility: the teacher picks which slides the class sees ================= */
const LVNAME={'5':'5+','65':'6.5+',all:'chung'};
const lvOf=s=>s.dataset.lv||'all';
const LOCK=new Set(['sTitle','sScore']);
let HIDE=new Set();const VIS_KEY='wt1static:hide';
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
function chartSlide(id,cfg,steps,base){const ch=GBar($('#c'+id),cfg);const sid=$('#c'+id).closest('.slide').id;
  ENTER[sid]=s=>{ch.reset();base&&base(ch,0);requestAnimationFrame(()=>{ch.draw();setTimeout(()=>{if(slides[cur]===s)run(s,stepOf(s))},1400)})};
  STEP[sid]=(s,n)=>{if(!ch.drawn)return;run(s,n);SFX.pop(Math.min(n||1,6))};
  function run(s,n){ch.clear();ch.focus(null);if(n)ch.zoom(null);base&&base(ch,n);const f=steps[n];if(f)f(ch,s);else ch.zoom(null)}
  return ch}
const ALL=c=>c.zoom(null);

/* ---------- P1 · luyện chọn cách chia: three small invented charts ---------- */
const PK=[
 {max:14,step:2,tick:v=>v,fmt:v=>v+'h',unit:'Hours per week',series:[{k:'m',name:'Men',c:'#2F6FD6'},{k:'w',name:'Women',c:'#E2622D'}],
  cats:[{k:'tv',name:'TV',v:[12,8]},{k:'sp',name:'Sport',v:[10,3]},{k:'re',name:'Reading',v:[4,7]},{k:'sh',name:'Shopping',v:[3,9]}]},
 {max:100,step:20,tick:v=>v,fmt:v=>v+'t',unit:'Sales (tonnes)',series:[{k:'s',name:'Sales',c:'#8E3FB0'}],
  cats:[{k:'ap',name:'Apples',v:[80]},{k:'ba',name:'Bananas',v:[75]},{k:'or',name:'Oranges',v:[70]},{k:'gr',name:'Grapes',v:[20]},{k:'ki',name:'Kiwis',v:[15]},{k:'ma',name:'Mangoes',v:[12]}]},
 {max:70,step:10,tick:v=>v,fmt:v=>v+'%',unit:'Internet users (%)',series:[{k:'u',name:'Urban',c:'#16213A'},{k:'r',name:'Rural',c:'#3E9B4F'}],
  cats:[{k:'em',name:'Email',v:[60,30]},{k:'ne',name:'News',v:[45,20]},{k:'sh',name:'Shopping',v:[40,25]},{k:'ga',name:'Games',v:[30,10]}]}];
{const pc=PK.map((cfg,i)=>GBar($('#cPk'+(i+1)),cfg));
 ENTER.sPick=s=>{pc.forEach(c=>c.reset());requestAnimationFrame(()=>{pc.forEach(c=>c.draw());setTimeout(()=>STEP.sPick(s,stepOf(s),true),1400)})};
 STEP.sPick=(s,n,quiet)=>{pc.forEach(c=>{c.clear();c.focus(null)});
  if(n>=1){[['tv','Nam'],['sp','Nam'],['re','Nữ'],['sh','Nữ']].forEach(([k,t])=>pc[0].note(k,t+' >',t==='Nam'?'#2F6FD6':'#E2622D'))}
  if(n>=2){['ap','ba','or'].forEach(k=>pc[1].note(k,'cao','#8E3FB0'));['gr','ki','ma'].forEach(k=>pc[1].note(k,'thấp','#8A94A6'))}
  if(n>=3){['em','ne','sh','ga'].forEach(k=>pc[2].note(k,'U >','#16213A'))}
  if(n&&!quiet)SFX.ding()}}

/* ---------- P2 · report (doctors' pay) ---------- */
const DR=['dr'],OW=['ow'];
chartSlide('RA',PAY,{
  1:c=>{PAY.cats.forEach(q=>{c.val(q.k,'ow');c.val(q.k,'dr')})},
  2:c=>{c.val('us','dr');c.val('fi','dr');c.val('us','ow');c.val('it','ow')},
  3:c=>{c.focus(['us','fr','ch'],DR);c.val('us','dr');c.val('fr','dr');c.val('ch','dr')},
  4:c=>{c.focus(['it','cz','de']);['it','cz','de'].forEach(k=>{c.mark(k,'dr');c.mark(k,'ow')});c.note('cz','60–65k','#2F6FD6');c.note('de','20k','#C0392B');c.zoom(c.zc(['it','cz','de'],20))},
  5:c=>{c.focus(['it','us']);c.val('it','ow');c.val('it','dr');c.note('it','× 3');c.val('us','ow');c.val('us','dr');c.note('us','× 2.7')},
  6:c=>{c.val('us','dr');c.note('cz','60–65k','#2F6FD6');c.note('it','× 3')}});

/* ---------- P3 · two ways of writing (consumer goods) ---------- */
const ORIG=GOODS.cats.map(c=>c.k),UKDESC=['car','boo','cam','com','per'];
chartSlide('Hor',GOODS,{
  1:c=>{c.order(ORIG);c.focus(null,['uk'])},
  2:c=>{c.order(UKDESC);c.focus(null,['uk']);setTimeout(()=>{if(c.drawn)UKDESC.forEach(k=>c.val(k,'uk'))},750)},
  3:c=>{c.order(UKDESC);c.focus(null,['uk']);c.mark('car','uk','#1');c.mark('per','uk','thấp nhất')},
  4:c=>{c.order(ORIG)}},
  (c,n)=>{if(!n)c.order(ORIG)});
chartSlide('Ver',GOODS,{
  1:c=>{},
  2:c=>{c.focus(['car']);c.val('car','fr');c.val('car','uk');c.note('car','UK +50k','#E2622D');c.zoom(c.zc(['car','com']))},
  3:c=>{c.focus(['cam']);c.val('cam','fr');c.val('cam','uk');c.note('cam','UK × 2.4','#E2622D');c.zoom(c.zc(['per','cam']))},
  4:c=>{c.focus(['per']);c.val('per','fr');c.val('per','uk');c.note('per','FR +60k','#2F6FD6');c.zoom(c.zc(['per','cam']))},
  5:c=>{winners(c)}});
function winners(c){GOODS.cats.forEach(q=>{const uk=q.v[1]>q.v[0];c.note(q.k,uk?'UK >':'FR >',uk?'#E2622D':'#2F6FD6')})}

/* ---------- Bài 1 · consumer goods ---------- */
chartSlide('E1',GOODS,{});
const pairStep=(k,txt,col,zk)=>c=>{c.focus([k]);c.val(k,'fr');c.val(k,'uk');c.note(k,txt,col);c.zoom(c.zc(zk))};
chartSlide('E1A',GOODS,{
  1:pairStep('car','UK +50k','#E2622D',['car','com']),
  2:pairStep('com','FR +30k','#2F6FD6',['car','com']),
  3:pairStep('boo','UK +100k','#E2622D',['com','boo']),
  4:pairStep('per','FR +60k','#2F6FD6',['per','cam']),
  5:pairStep('cam','UK × 2.4','#E2622D',['per','cam']),
  6:c=>winners(c),7:c=>winners(c)});
chartSlide('B5W1',GOODS,{
  1:c=>{c.val('car','uk',-4);c.note('car','#1','#E2622D')},
  2:c=>{c.val('boo','uk');c.val('cam','uk')},
  3:c=>{c.val('com','uk')},
  4:c=>{c.val('per','uk');c.note('per','thấp nhất','#E2622D')}},
  (c)=>{c.focus(null,['uk'])});
chartSlide('B5W2',GOODS,{
  1:c=>{c.val('car','fr');c.note('car','#1','#2F6FD6')},
  2:c=>{c.val('com','fr');c.val('boo','fr')},
  3:c=>{c.val('per','fr');c.val('cam','fr')}},
  (c)=>{c.focus(null,['fr'])});
chartSlide('B6W1',GOODS,{
  1:c=>{c.focus(['car','boo','cam']);['car','boo','cam'].forEach(k=>c.note(k,'UK >','#E2622D'))},
  2:pairStep('car','UK +50k','#E2622D',['car','com']),
  3:pairStep('boo','UK +100k','#E2622D',['com','boo']),
  4:pairStep('cam','UK × 2.4','#E2622D',['per','cam'])});
chartSlide('B6W2',GOODS,{
  1:c=>{c.focus(['com','per']);['com','per'].forEach(k=>c.note(k,'FR >','#2F6FD6'))},
  2:pairStep('com','FR +30k','#2F6FD6',['car','com']),
  3:c=>{pairStep('per','FR +60k','#2F6FD6',['per','cam'])(c);c.mark('per','uk','')}});

/* ---------- Bài 2 · doctors' pay ---------- */
chartSlide('M2',PAY,{});
const grp=(c,s,lab,col)=>{['it','cz','de'].forEach(k=>c.mark(k,s));c.note('cz',lab,col)};
chartSlide('M2A',PAY,{
  1:c=>{c.focus(null,DR);c.val('us','dr');c.val('fr','dr')},
  2:c=>{c.focus(null,DR);c.val('fr','dr');c.val('ch','dr');grp(c,'dr','60–65k','#2F6FD6');c.val('fi','dr')},
  3:c=>{c.focus(null,OW);c.val('us','ow');c.val('ch','ow');c.val('fr','ow');c.val('fi','ow');grp(c,'ow','đều 20k','#C0392B')},
  4:c=>{c.note('it','× 3');c.note('us','× 2.7');c.note('fi','× 2');c.note('ch','× 1.75')},
  5:c=>{}});
chartSlide('M2W1',PAY,{
  1:c=>{c.val('us','dr');c.note('us','#1','#2F6FD6')},
  2:c=>{c.val('fr','dr');c.val('ch','dr');c.mark('us','dr')},
  3:c=>{grp(c,'dr','60–65k','#2F6FD6');c.zoom(c.zc(['it','cz','de'],20))},
  4:c=>{c.val('fi','dr');c.note('fi','thấp nhất','#2F6FD6')}},
  (c)=>{c.focus(null,DR)});
chartSlide('M2W2',PAY,{
  1:c=>{c.focus(null,OW)},
  2:c=>{c.focus(null,OW);c.val('us','ow');c.val('ch','ow')},
  3:c=>{c.focus(null,OW);c.val('fr','ow');c.val('fi','ow');grp(c,'ow','đều 20k','#C0392B')},
  4:c=>{c.note('it','× 3');c.note('us','× 2.7');c.note('fi','× 2')}});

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
const EDSEL='h1,h2,h3,p,li,td,th,.lab,.rr>span,.pa>b,.pa>span,.fc .f b,.fc .f span,.fc .bk>span,.fix>span,.bank span,.chk div>p,.gc>b,.fr>b,.fr>span,.frq,.ta>span,.ask,.rank>div,.vs2>div';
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
const DRAFT_KEY='wt1static:draft';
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
