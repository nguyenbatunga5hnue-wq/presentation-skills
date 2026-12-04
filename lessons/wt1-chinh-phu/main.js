(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const slides=$$('.slide');let cur=0;
const NS='http://www.w3.org/2000/svg';
function E(tag,at,par){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e}
function T(par,x,y,txt,at){const t=E('text',Object.assign({x,y},at||{}),par);t.textContent=txt;return t}

/* ================= data (values read off the task images; estimates where the chart has no labels) ================= */
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const REST={x:MON,max:200,step:20,unit:'Income in 000s Dollars',series:[
  {k:'de',name:'Delicacy',c:'#2F6FC0',v:[30,20,30,21,38,21,37,50,40,57,60,120]},
  {k:'ep',name:'Evening Paradise',c:'#D13B3B',v:[50,50,52,60,63,85,98,76,61,81,122,190]},
  {k:'gf',name:'Grand Fiesta',c:'#5A9E2C',v:[99,90,82,80,78,77,81,98,102,110,110,135]},
  {k:'sf',name:'Spicy Fortune',c:'#7B4FB8',v:[160,124,170,141,150,121,130,128,120,138,82,50]}]};
const SX=['Nov 04','Jul 05','Nov 05','Jul 06','Jul 07','Aug 07','Sept 07','Oct 07','Mar 08','Apr 08','Apr 09','May 09','Aug 10','Sept 10'];
const SRCH={x:SX,max:70,step:10,unit:'% of internet searches',rot:true,series:[
  {k:'go',name:'Google',c:'#1F5FD6',v:[35.5,40.5,45,54.5,56.5,57,58,59,60.5,62,65,65.5,66,66.5]},
  {k:'ya',name:'Yahoo',c:'#7B4FB8',v:[32,30,29,24.5,25,25,25.3,24,22.5,21.5,22,22,19,18.5]},
  {k:'ms',name:'Microsoft',c:'#13968F',v:[15.2,14.3,13,12,11.5,11,10.5,10,9.5,9,8,10,12.5,12.4]},
  {k:'ao',name:'AOL',c:'#D9962A',v:[8.5,9.6,7,5.6,5.6,5.6,5.6,5.6,5.6,5.5,5,5,5,4.7]},
  {k:'as',name:'Ask Jeeves',c:'#C2410C',v:[5,6,5,3.5,3.5,3.5,3.5,3.5,3.5,3.4,3,3,2.8,2.6]}]};
const LEAD={x:['2000','2002','2004','2006','2008','2010'],max:100,step:20,unit:'Number of students',series:[
  {k:'st',name:'Number of students',c:'#1F5FD6',v:[40,48,55,63,75,90]}]};
const XING=[9.59,104.8]; /* where Evening Paradise crosses Spicy Fortune (between Oct and Nov) */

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
function tagAt(ov,x,y,txt,fill,anim,delay){const w=txt.length*8+20;const g=E('g',{class:'tg2'+(anim?' anim':'')},ov);if(delay)g.style.animationDelay=delay+'s';
  E('rect',{x:x-w/2,y:y-14,width:w,height:28,rx:8,fill},g);T(g,x,y+5,txt,{'text-anchor':'middle'});return g}
function ringAt(ov,x,y,col,anim,r){E('circle',{cx:x,cy:y,r:r||13,stroke:col,class:'ring'+(anim?' anim':'')},ov);if(anim)E('circle',{cx:x,cy:y,r:r||13,stroke:col,class:'pulse'},ov)}

/* ================= line chart (category x axis) ================= */
function LineChart(svg,cfg){
  const rot=!!cfg.rot,W=680,H=rot?436:398,L=58,R=622,TP=16,B=318;setFull(svg,W,H);svg.innerHTML='';
  const n=cfg.x.length,X=i=>L+26+i/(n-1)*(R-L-52),Y=v=>B-v/cfg.max*(B-TP);
  const ax=E('g',{},svg);
  for(let v=0;v<=cfg.max;v+=cfg.step){E('line',{x1:L,x2:R,y1:Y(v),y2:Y(v),class:'grid'},ax);T(ax,L-10,Y(v)+5,v,{'text-anchor':'end',class:'tk'})}
  const xl=cfg.x.map((t,i)=>rot?T(ax,X(i)+4,B+14,t,{'text-anchor':'end',class:'tk',transform:`rotate(-40 ${X(i)+4} ${B+14})`}):T(ax,X(i),B+24,t,{'text-anchor':'middle',class:'tk'}));
  T(ax,16,(TP+B)/2,cfg.unit,{transform:`rotate(-90 16 ${(TP+B)/2})`,'text-anchor':'middle',class:'ax'});
  const under=E('g',{},svg);const S={};
  cfg.series.forEach(s=>{const g=E('g',{class:'ser'},svg);const pts=s.v.map((v,i)=>[X(i),Y(v)]);
    const p=E('path',{d:pts.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1]).join(''),stroke:s.c,class:'lnp'},g);
    let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    const dots=pts.map(q=>E('circle',{cx:q[0],cy:q[1],r:rot?4.5:6,fill:s.c,class:'dot'},g));S[s.k]={g,p,dots,pts,len,s}});
  const lgY=H-12;let tw=cfg.series.reduce((a,s)=>a+34+s.name.length*8.4+20,0),lx=Math.max(L,(W-tw)/2);
  cfg.series.forEach(s=>{E('line',{x1:lx,x2:lx+26,y1:lgY-5,y2:lgY-5,stroke:s.c,'stroke-width':5,'stroke-linecap':'round'},svg);E('circle',{cx:lx+13,cy:lgY-5,r:5,fill:s.c},svg);
    T(svg,lx+34,lgY,s.name,{class:'lg'});S[s.k].lx=lx;lx+=34+s.name.length*8.4+20});
  const ov=E('g',{},svg);
  const api={svg,S,X,Y,ov,xl,drawn:false,tok:0,
    reset(){Object.values(S).forEach(q=>{q.p.style.transition='none';q.p.style.strokeDasharray=q.len;q.p.style.strokeDashoffset=q.len;q.dots.forEach(d=>d.classList.remove('in'))});api.drawn=false;api.clear();api.focus(null);svgZoom(svg,null,0)},
    draw(){api.reset();svg.getBoundingClientRect();
      Object.values(S).forEach((q,i)=>{q.p.style.transition=`stroke-dashoffset 1.3s ease-in-out ${i*.2}s`;q.p.style.strokeDashoffset=0;
        q.dots.forEach((d,j)=>setTimeout(()=>d.classList.add('in'),(i*.2+j/(n-1)*1.3)*1000))});api.drawn=true;SFX.whoosh()},
    clear(){api.tok++;ov.innerHTML='';under.innerHTML='';xl.forEach(t=>t.classList.remove('xhi'))},
    focus(keys){Object.entries(S).forEach(([k,q])=>q.g.classList.toggle('dim',!!keys&&!keys.includes(k)))},
    pt(k,i){return S[k].pts[i]},
    mark(k,i,label,dy,dx){const [x,y]=S[k].pts[i];ringAt(ov,x,y,S[k].s.c,true);if(label)tagAt(ov,x+(dx||0),y+(dy==null?-30:dy),label,S[k].s.c,true)},
    seg(k,i0,i1,col){const pts=S[k].pts.slice(i0,i1+1);let L2=0;for(let i=1;i<pts.length;i++)L2+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
      const p=E('path',{d:pts.map((q,i)=>(i?'L':'M')+q[0]+' '+q[1]).join(''),stroke:col||S[k].s.c,class:'hseg anim'},under);p.style.setProperty('--L',L2)},
    shade(a,b,fill){E('rect',{x:X(a),y:TP,width:X(b)-X(a),height:B-TP,fill,class:'shade fade'},under)},
    at(i,v,label,col,dy){const x=X(i),y=Y(v);ringAt(ov,x,y,col||'#16213A',true,18);if(label)tagAt(ov,x,y+(dy||-36),label,col||'#16213A',true)},
    end(k,txt,dy){const q=S[k],[x,y]=q.pts[q.pts.length-1];tagAt(ov,x+24,y+(dy||0),txt,q.s.c,true)},
    start(k,txt,dy){const q=S[k],[x,y]=q.pts[0];tagAt(ov,x-6,y+(dy||0),txt,q.s.c,true)},
    values(k,step){const q=S[k];q.pts.forEach(([x,y],i)=>tagAt(ov,x,y-22,String(q.s.v[i]),q.s.c,true,(step||0)+i*.06))},
    xhi(idx){idx.forEach(i=>xl[i].classList.add('xhi'))},
    /* a dot that walks along one or several series at the same time, leaving a trail */
    travel(segs,dur){const tok=api.tok;return new Promise(res=>{
      const items=segs.map(sg=>{const tr=E('path',{stroke:sg.col||S[sg.k].s.c,class:'trail'},under);const d=E('circle',{r:10,fill:sg.col||S[sg.k].s.c,class:'trv'},ov);return {sg,tr,d}});
      const t0=performance.now();SFX.zip();
      const f=t=>{if(api.tok!==tok){res(false);return}const k=Math.min(1,(t-t0)/(dur||1800));
        items.forEach(({sg,tr,d})=>{const P=S[sg.k].pts,u=sg.a+(sg.b-sg.a)*k,i=Math.max(0,Math.min(Math.floor(u),P.length-2)),fr=u-i;
          const x=P[i][0]+(P[i+1][0]-P[i][0])*fr,y=P[i][1]+(P[i+1][1]-P[i][1])*fr;d.setAttribute('cx',x);d.setAttribute('cy',y);
          const lo=Math.min(sg.a,u),hi=Math.max(sg.a,u),pts=[];const pAt=w=>{const j=Math.max(0,Math.min(Math.floor(w),P.length-2)),g=w-j;return [P[j][0]+(P[j+1][0]-P[j][0])*g,P[j][1]+(P[j+1][1]-P[j][1])*g]};
          pts.push(pAt(lo));for(let j=Math.ceil(lo);j<hi;j++)pts.push(P[j]);pts.push(pAt(hi));tr.setAttribute('d',pts.map((q,j)=>(j?'L':'M')+q[0]+' '+q[1]).join(''))});
        if(k<1)requestAnimationFrame(f);else res(true)};requestAnimationFrame(f)})},
    jump(k1,i1,k2,i2,label){const [x0,y0]=S[k1].pts[i1],[x1,y1]=S[k2].pts[i2];const top=Math.min(y0,y1)-90;
      const g=E('g',{class:'fade'},ov);const p=E('path',{d:`M${x0} ${y0} C${x0} ${top},${x1} ${top},${x1} ${y1}`,class:'jmp'},g);
      const L2=p.getTotalLength();p.style.setProperty('--L',L2);
      E('path',{d:`M${x1-8} ${y1-16} L${x1} ${y1-4} L${x1+8} ${y1-16}`,class:'jmpa'},g);
      if(label)tagAt(ov,(x0+x1)/2,top+10,label,'#C0392B',true);SFX.buzz()},
    zb(ia,ib,va,vb,pad){pad=pad==null?34:pad;return [X(ia)-pad,Y(vb)-pad,X(ib)-X(ia)+2*pad,Y(va)-Y(vb)+2*pad]},
    zoom(box){svgZoom(svg,box)},
    xaxis(){return [L,B-10,R-L,rot?70:40]}, yaxis(){return [0,TP,L+40,B-TP]}};
  return api}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ================= navigation ================= */
const STEP={},ENTER={},LEAVE=[];
const jump=$('#jump');
slides.forEach((s,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+(s.dataset.title||'');jump.appendChild(o)});
jump.onchange=()=>show(+jump.value);
function show(i){LEAVE.forEach(f=>f());cur=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,k)=>s.classList.toggle('on',k===cur));
  $('#count').textContent=(cur+1)+' / '+slides.length;jump.value=cur;SFX.stop();
  const s=slides[cur];if(s.id&&ENTER[s.id])ENTER[s.id](s);
  try{history.replaceState(null,'','#s'+(cur+1))}catch(e){}
  window.dispatchEvent(new Event('deck:show'))}
window.DECK={show:i=>show(i),cur:()=>cur,indexOf:id=>slides.findIndex(s=>s.id===id)};
const stepOf=s=>+(s.dataset.step||0);
function generic(s,n){$$('[data-s]',s).forEach(e=>e.classList.toggle('in',+e.dataset.s<=n));
  $$('[data-o]',s).forEach(e=>{const o=+e.dataset.o;e.classList.toggle('in',o===n);e.classList.toggle('gone',o<n)});
  /* student paragraphs: marks light up cumulatively, the current one pulses */
  $$('.hm',s).forEach(m=>{const hs=m.dataset.h.split(' ').map(Number);m.classList.toggle('in',hs.some(h=>h<=n));m.classList.toggle('now',hs.includes(n))})}
function setStep(s,n){s.dataset.step=n;generic(s,n);if(STEP[s.id])STEP[s.id](s,n);else if(n)SFX.pop(Math.min(n,6))}
function next(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)<m){setStep(s,stepOf(s)+1);return}show(cur+1)}
function prev(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)>0){setStep(s,stepOf(s)-1);return}show(cur-1)}
$('#prev').onclick=prev;$('#next').onclick=next;
$('#fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen().catch(()=>{})}else if(el.requestFullscreen){el.requestFullscreen().catch(()=>{})}};
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){next();e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){prev();e.preventDefault()}
  else if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.metaKey){toggleEdit();e.preventDefault()}});

/* chart slides: draw on enter, then replay the current step; each step = one function */
function chartSlide(id,cfg,steps,base){const ch=LineChart($('#c'+id.slice(1)),cfg);
  const prevStep=STEP[id];
  ENTER[id]=s=>{ch.reset();requestAnimationFrame(()=>{ch.draw();setTimeout(()=>{if(slides[cur]===s)run(s,stepOf(s))},1400)})};
  STEP[id]=(s,n)=>{prevStep&&prevStep(s,n);if(!ch.drawn)return;run(s,n);SFX.pop(Math.min(n||1,6))};
  function run(s,n){ch.clear();base&&base(ch,n);const f=steps[n];if(f)f(ch,s);else ch.zoom(null)}
  return ch}

/* ================= LEAD-IN + INTRO ================= */
chartSlide('sLead',LEAD,{
  1:c=>{c.zoom(null)},
  2:c=>{c.mark('st',5,'90?',-32);c.xhi([5]);c.zoom(c.zb(3.2,5,50,100,50))},
  3:c=>{c.seg('st',0,5);c.mark('st',5,'đỉnh',-32);c.zoom(null)}});
chartSlide('sIntro',REST,{
  1:c=>{c.focus(['sf','ep']);c.travel([{k:'sf',a:0,b:11},{k:'ep',a:0,b:11}],2600)},
  2:c=>{REST.series.forEach((s,j)=>c.values(s.k,j*.5));SFX.pour&&SFX.pour()},
  3:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'đổi chỗ','#16213A');c.zoom(null)}});

/* ================= ÔN: tuyến tính ================= */
chartSlide('sLin',REST,{
  1:c=>{c.end('sf','B1',-14);c.end('ep','B1',14);c.end('gf','B2',-14);c.end('de','B2',0)},
  2:async c=>{c.focus(['sf','ep']);const t=c.tok;if(!await c.travel([{k:'ep',a:0,b:11}],1800)||c.tok!==t)return;
    c.jump('ep',11,'sf',0,'quay về tháng 1');await wait(900);if(c.tok!==t)return;c.travel([{k:'sf',a:0,b:11,col:'#C0392B'}],1800)},
  3:async c=>{c.focus(['sf','ep']);const t=c.tok;if(!await c.travel([{k:'sf',a:0,b:9.59},{k:'ep',a:0,b:9.59}],2600)||c.tok!==t)return;
    c.at(XING[0],XING[1],'giao nhau','#16213A');SFX.ding();await wait(700);if(c.tok!==t)return;c.travel([{k:'sf',a:9.59,b:11},{k:'ep',a:9.59,b:11}],900)},
  4:c=>{c.focus(['de']);c.end('de','✗ Body 1');c.zoom(null)}});

/* ================= ÔN: theme–rheme arrows ================= */
function drawArrows(card){const svg=$('svg.arw',card);if(!svg||!card.dataset.ar)return;svg.innerHTML='';
  const cr=card.getBoundingClientRect(),k=cr.width/card.offsetWidth||1;svg.setAttribute('viewBox',`0 0 ${card.offsetWidth} ${card.offsetHeight}`);
  const defs=E('defs',{},svg),mk=E('marker',{id:'ah'+card.dataset.o,markerWidth:10,markerHeight:10,refX:7,refY:5,orient:'auto'},defs);E('path',{d:'M0 0 L10 5 L0 10 z',fill:'#E2622D'},mk);
  card.dataset.ar.split(',').forEach((pair,j)=>{const [a,b]=pair.split('>').map(id=>$('#'+id,card));if(!a||!b)return;
    const ra=a.getBoundingClientRect(),rb=b.getBoundingClientRect();
    const x0=(ra.left+ra.width/2-cr.left)/k,y0=(ra.bottom-cr.top)/k+2,x1=(rb.left+rb.width/2-cr.left)/k,y1=(rb.top-cr.top)/k-4;
    const p=E('path',{d:`M${x0} ${y0} C${x0} ${y0+60},${x1} ${y1-60},${x1} ${y1}`,class:'arp','marker-end':`url(#ah${card.dataset.o})`},svg);
    p.style.setProperty('--L',p.getTotalLength());p.style.animationDelay=(j*.35)+'s'})}
STEP.sTR=(s,n)=>{if(n)SFX.pop(Math.min(n,6));const c=$(`[data-o="${n}"]`,s);if(c)setTimeout(()=>{if(stepOf(s)===n){drawArrows(c);if(c.dataset.ar)SFX.zip()}},520)};
ENTER.sTR=s=>{const n=stepOf(s),c=$(`[data-o="${n}"]`,s);if(c)setTimeout(()=>drawArrows(c),300)};

/* ================= CHÍNH – PHỤ ================= */
chartSlide('sCP2',REST,{
  1:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'overtook','#1F5FD6');c.zoom(c.zb(8,11,40,200))},
  2:c=>{c.focus(['sf','ep']);c.mark('ep',11,'peaked');c.mark('sf',2,'peaked');c.zoom(null)},
  3:c=>{c.focus(['gf']);c.seg('gf',5,11);c.mark('gf',11,'rose steadily',-30,-60);c.zoom(c.zb(4,11,60,160))},
  4:c=>{c.focus(['ep']);c.mark('ep',6,'$98,000',-30);c.xhi([6]);c.zoom(c.zb(4,8,40,120))},
  5:c=>{c.focus(['de']);c.seg('de',0,6);c.zoom(c.zb(0,7,0,60))},
  6:c=>{c.focus(['de','gf']);c.end('de','while…',0);c.zoom(null)}});
chartSlide('sCP3',REST,{
  1:c=>{c.focus(['ep']);c.seg('ep',0,6);c.mark('ep',6,'$98,000 · phụ',-30);c.zoom(c.zb(0,8,30,120))},
  2:c=>{c.focus(['ep','sf']);c.mark('ep',11,'$190,000 · chính',-28,-60);c.zoom(c.zb(8,11,30,200))}});
STEP.sCP5=(s,n)=>{$('#spA').classList.toggle('strip',n>=2);$('#spB').classList.toggle('strip',n>=4);n===2?SFX.buzz():n===4?SFX.cheer():n&&SFX.pop(n)};

/* ================= CHỮA BÀI ================= */
chartSlide('sTask',REST,{
  1:c=>{c.zoom(c.yaxis())},
  2:c=>{c.focus(['sf']);c.shade(0,9,'#EDE5F7');c.seg('sf',0,9);c.zoom(null)},
  3:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'tháng 11','#16213A');c.zoom(c.zb(8,11,40,200))},
  4:c=>{c.focus(['sf','ep']);c.mark('ep',11,'cao nhất',-30,-40);c.mark('sf',11,'thấp nhất',30,-40);c.zoom(c.zb(8,11,30,200))},
  5:c=>{c.end('sf','B1',-14);c.end('ep','B1',14);c.end('gf','B2',-14);c.end('de','B2',0)}});
chartSlide('sCM2',REST,{
  1:c=>{c.focus(['ep','sf'])},
  2:c=>{c.focus(['ep']);c.seg('ep',0,6);c.seg('ep',6,8,'#C0392B')},
  3:c=>{c.focus(['ep']);c.seg('ep',6,8);c.mark('ep',8,'ý phụ',30);c.mark('ep',11,'190 · ý chính',-28,-56);c.zoom(c.zb(5,11,40,200))},
  4:c=>{c.focus(['ep']);c.mark('ep',0,'$50,000',-30,20);c.zoom(c.zb(0,4,20,90))}},(c,n)=>{if(!n)c.focus(['ep'])});
chartSlide('sCM3',REST,{
  1:async c=>{c.focus(['sf','ep']);const t=c.tok;if(!await c.travel([{k:'ep',a:0,b:11}],1500)||c.tok!==t)return;c.jump('ep',11,'sf',0,'lùi về T1')},
  2:c=>{c.focus(['de','sf']);c.start('de','Body 2',-26);c.zoom(c.zb(0,3,0,180))},
  3:c=>{c.focus(['sf']);c.mark('sf',0,'160')},
  4:c=>{c.focus(['sf']);c.mark('sf',9,'138',-30);c.mark('sf',10,'82',30);c.mark('sf',11,'50',30);c.zoom(c.zb(8,11,30,170))},
  5:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'giao nhau?','#C0392B');c.zoom(c.zb(8,11,40,200))},
  6:c=>{c.focus(['sf'])},7:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'đổi chỗ','#16213A')}});
chartSlide('sPT1',REST,{
  1:c=>{c.zoom(c.yaxis())},2:c=>{c.focus(['sf','ep'])},
  3:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'đổi chỗ','#16213A');c.zoom(c.zb(8,11,40,200))},
  4:c=>{c.focus(['ep']);c.mark('ep',0,'50',-30,20);c.mark('ep',6,'98');c.zoom(c.zb(0,7,30,110))}},(c,n)=>{if(!n)c.focus(['sf','ep'])});
chartSlide('sPT2',REST,{
  1:async c=>{c.focus(['sf']);c.zoom(c.zb(0,6,100,180));const t=c.tok;if(!await c.travel([{k:'sf',a:0,b:5}],1400)||c.tok!==t)return;c.jump('sf',5,'sf',2,'lùi về T3')},
  2:c=>{c.focus(['sf']);c.mark('sf',2,'~170',-30);c.zoom(c.zb(0,5,100,190))},
  3:c=>{c.focus(['sf']);c.mark('sf',0,'January?',-30,30)}},(c,n)=>{if(!n)c.focus(['sf'])});
chartSlide('sPT3',REST,{
  1:c=>{c.focus(['sf']);c.seg('sf',5,8)},
  2:c=>{c.focus(['ep','sf']);c.at(XING[0],XING[1],'surpassing = ý chính','#1F5FD6');c.zoom(c.zb(7,11,40,200))},
  3:c=>{c.focus(['ep','sf']);c.seg('ep',9,11);c.seg('sf',9,11);c.at(XING[0],XING[1],'cùng 1 điểm','#16213A');c.zoom(c.zb(7,11,40,200))},
  4:c=>{c.focus(['sf','de']);c.mark('sf',11,'50',30);c.mark('de',1,'~20',-28);c.zoom(null)}},(c,n)=>{if(!n)c.focus(['ep','sf'])});
chartSlide('sPT4',REST,{
  1:c=>{c.focus(['gf','de']);c.shade(0,0.15,'#E3F1DA');c.shade(0,6,'#EEF5E8');c.shade(6,11,'#E3F1DA');c.zoom(null)},
  2:c=>{c.focus(['gf','de']);c.travel([{k:'gf',a:0,b:11},{k:'de',a:0,b:11}],2400)},
  3:c=>{c.zoom(c.yaxis())}},(c,n)=>{if(!n)c.focus(['gf','de'])});
chartSlide('sQM1',REST,{
  1:c=>{c.focus(['ep','sf'])},
  2:c=>{c.focus(['ep']);c.seg('ep',6,8);c.mark('ep',8,'ý phụ',30);c.mark('ep',11,'ý chính',-28,-40);c.zoom(c.zb(5,11,40,200))},
  3:c=>{c.focus(['ep']);c.seg('ep',6,8,'#C0392B');c.mark('ep',6,'98');c.mark('ep',8,'60 · −40%',30);c.zoom(c.zb(5,9,40,110))},
  4:c=>{c.focus(['ep','sf']);c.shade(0,9.6,'#FBE3E1');c.mark('ep',11,'chỉ tháng 12',-28,-50);c.zoom(null)}},(c,n)=>{if(!n)c.focus(['ep'])});
chartSlide('sQM2',REST,{
  1:async c=>{c.focus(['ep','sf']);const t=c.tok;if(!await c.travel([{k:'ep',a:0,b:11}],1400)||c.tok!==t)return;c.jump('ep',11,'sf',0,'lùi về T1')},
  2:c=>{c.focus(['sf'])},
  3:c=>{c.focus(['sf']);c.mark('sf',1,'Feb ~124',30);c.mark('sf',2,'Mar ~170',-30);c.xhi([1,2]);c.zoom(c.zb(0,4,100,190))},
  4:c=>{c.focus(['sf']);c.values('sf');c.zoom(null)},
  6:c=>{c.focus(['sf']);c.seg('sf',2,8);c.mark('sf',8,'this figure',30)}},(c,n)=>{if(!n)c.focus(['sf'])});
chartSlide('sQM3',REST,{
  1:c=>{c.focus(['gf','de'])},
  2:c=>{c.focus(['gf','de']);c.seg('gf',0,5);c.start('gf','cao, giảm',-28);c.start('de','thấp nhất',28);c.zoom(c.zb(0,6,0,120))},
  3:c=>{c.focus(['gf','de']);c.end('gf','B2',-14);c.end('de','B2',0)}},(c,n)=>{if(!n)c.focus(['gf','de'])});

/* ================= CHỐT ================= */
chartSlide('sFix',REST,{
  1:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'swapped places','#16213A')},
  2:c=>{c.focus(['sf','ep']);c.mark('sf',0,'top · 160',-30,30);c.mark('ep',0,'50',30,20);c.zoom(c.zb(0,3,30,180))},
  3:c=>{c.focus(['sf']);c.seg('sf',0,9);c.mark('sf',2,'170');c.mark('sf',8,'120',30);c.zoom(c.zb(0,9.6,100,190))},
  4:c=>{c.focus(['ep']);c.seg('ep',0,6);c.seg('ep',6,8);c.mark('ep',6,'~100');c.mark('ep',8,'60',30);c.zoom(c.zb(0,9,30,120))},
  5:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'turning point','#16213A');c.mark('sf',10,'80',30);c.zoom(c.zb(8,11,40,200))},
  6:c=>{c.focus(['sf','ep']);c.mark('ep',11,'highest',-28,-40);c.mark('sf',11,'last',30,-30);c.zoom(c.zb(8,11,30,200))},
  7:c=>{c.focus(['sf','ep']);c.at(XING[0],XING[1],'đổi chỗ','#16213A')}},(c,n)=>{if(!n)c.focus(['sf','ep'])});
const SORT=[['overtook','c'],['remained the top earner','c'],['peaked','c'],['the two lines crossed','c'],['rose steadily','c'],['earned three times as much as','c'],['at 90','p'],['from 50 to 98','p'],['in July','p'],['despite minor fluctuations','p'],['…, while Delicacy stayed below $60,000','p'],[', peaking at 190 in December','p']];
function sortReset(){const pool=$('#sortPool');pool.innerHTML='';$$('#sSort .bi').forEach(b=>b.innerHTML='');
  [...SORT].sort(()=>Math.random()-.5).forEach(([t,k])=>{const d=document.createElement('div');d.className='sc2';d.dataset.k=k;d.textContent=t;pool.appendChild(d)})}
function sortOne(d){if(d.classList.contains('done'))return;const r0=d.getBoundingClientRect();const bin=$(`#sSort .bin.${d.dataset.k} .bi`);bin.appendChild(d);d.classList.add('done',d.dataset.k);
  const r1=d.getBoundingClientRect(),k=r1.width/d.offsetWidth||1;d.style.transition='none';d.style.transform=`translate(${(r0.left-r1.left)/k}px,${(r0.top-r1.top)/k}px)`;d.getBoundingClientRect();
  d.style.transition='transform .6s cubic-bezier(.3,1.2,.4,1)';d.style.transform='';d.dataset.k==='c'?SFX.ding():SFX.pop(3)}
sortReset();

/* ================= NGHIỆM THU ================= */
chartSlide('sN1',SRCH,{
  1:c=>{c.zoom(null)},2:c=>{c.zoom(c.yaxis())},
  3:c=>{c.focus(['go']);c.mark('go',0,'35%',-28);c.mark('go',13,'66%',-28,-20)},
  4:c=>{c.xhi([0,1,2,3,4,5,6,7]);c.zoom(c.xaxis())},5:c=>{c.zoom(null)}});
chartSlide('sN2',SRCH,{
  1:c=>{c.zoom(null)},
  2:c=>{c.focus(['go']);c.seg('go',0,13);c.mark('go',0,'~1/3',-28);c.mark('go',13,'~2/3',-28,-30)},
  3:c=>{c.focus(['ya','ms','ao','as']);c.seg('ya',0,13);c.mark('ya',0,'32%',-28);c.mark('ya',13,'18%',-28,-20);c.zoom(c.zb(0,13,0,36))},
  4:c=>{c.focus(['ms','ao','as']);c.mark('ms',10,'8%',26);c.mark('ms',13,'12%',-28,-20);c.zoom(c.zb(0,13,0,17))},
  5:c=>{c.focus(['go']);c.mark('go',13,'66% × 16 bn',-30,-50)}});
chartSlide('sN3',SRCH,{
  1:c=>{c.end('go','thắng');['ya','ms','ao','as'].forEach((k,i)=>c.end(k,'thua',[-12,-6,4,16][i]))},
  2:c=>{c.focus(['go']);c.end('go','B1')},
  3:async c=>{c.focus(['ya','ms','ao','as']);c.zoom(c.zb(0,13,0,36));const t=c.tok;
    for(const [i,k] of ['ya','ms','ao','as'].entries()){await wait(450);if(c.tok!==t)return;c.end(k,String(i+1),[0,0,-6,10][i]);SFX.pop(i+1)}},
  4:c=>{c.zoom(null)}});
chartSlide('sN5',SRCH,{1:c=>{c.zoom(null)},2:c=>{c.focus(['go']);c.seg('go',0,13);c.end('go','extended its lead')},3:c=>{c.zoom(null)}});
chartSlide('sN6',SRCH,{
  1:c=>{c.zoom(null)},2:c=>{c.focus(['go'])},
  3:c=>{c.focus(['go']);c.seg('go',0,3);c.seg('go',3,13,'#7FA6EA');c.mark('go',0,'35%',-28);c.mark('go',3,'55% · Jul 06',-30);c.mark('go',13,'~2/3',-28,-20);c.zoom(c.zb(0,13,30,70))},
  4:c=>{c.focus(['go']);c.mark('go',13,'> 10 bn',-30,-30)},5:c=>{c.zoom(null)}},(c,n)=>{if(!n)c.focus(['go'])});
chartSlide('sN7',SRCH,{
  1:c=>{c.focus(['ya','ms','ao','as'])},
  2:c=>{c.focus(['ya']);c.seg('ya',0,13);c.mark('ya',0,'32%',-28);c.mark('ya',13,'18%',-28,-20);c.zoom(c.zb(0,13,10,36))},
  3:c=>{c.focus(['ms','ao','as']);c.shade(0,13,'#F2F5FA');c.zoom(c.zb(0,13,0,18))},
  4:c=>{c.focus(['ms','ao','as']);c.mark('ms',10,'low 8%',28);c.mark('ms',13,'12%',-28,-20);c.mark('ao',13,'<5%',26,-26);c.mark('as',13,'2.5%',24,26);c.zoom(c.zb(0,13,0,17))},
  5:c=>{c.zoom(null)}},(c,n)=>{if(!n)c.focus(['ya','ms','ao','as'])});

/* writing slides: fill "Bài của lớp" on the last step */
$$('.wr').forEach(w=>{const s=w.closest('.slide');if(!$('.wpara',s))return;const id=s.id,prevS=STEP[id];
  STEP[id]=(sl,n)=>{prevS&&prevS(sl,n);const m=+sl.dataset.steps;w.classList.toggle('full',n===m);if(n===m){const txt=$$('.wbox',sl).map(b=>b.innerText.trim()).filter(Boolean).join(' ');$('.wpara',sl).textContent=txt}}});

/* ================= grader (Claude, via the page's sample capability) ================= */
const essay=$('#essay'),gOut=$('#gOut'),wc=$('#wc');
const words=t=>(t.trim().match(/\S+/g)||[]).length;
essay.addEventListener('input',()=>{wc.textContent=words(essay.value)+' từ';try{localStorage.setItem('wt1cp:essay',essay.value)}catch(e){}});
try{essay.value=localStorage.getItem('wt1cp:essay')||'';wc.textContent=words(essay.value)+' từ'}catch(e){}
function collect(){const g=p=>$$(`.wbox[data-part="${p}"]`).map(b=>b.innerText.trim()).filter(Boolean).join(' ');
  return ['intro','overview','b1','b2'].map(g).filter(Boolean).join('\n\n')}
const TASK=`ĐỀ (IELTS Writing Task 1): The table and graph below give information about Internet searches in the US between 2004 and 2010.
BẢNG – Total number of US searches: November 2004: 4.5 billion; September 2010: 16 billion.
BIỂU ĐỒ ĐƯỜNG – % of searches using different search engines (US, 2004–2010); trục thời gian KHÔNG đều (Nov 04, Jul 05, Nov 05, Jul 06, Jul 07, Aug 07, Sept 07, Oct 07, Mar 08, Apr 08, Apr 09, May 09, Aug 10, Sept 10). Số ước lượng:
- Google: ~35% (Nov 04) → ~55% (Jul 06) → ~60% (Mar 08) → ~65% (Apr 09) → ~66% (Sept 10); luôn dẫn đầu.
- Yahoo: ~32% → ~24% (Jul 06) → ~22% (2008–09) → ~18% (Sept 10); luôn thứ hai.
- Microsoft: ~15% → ~12% (Jul 06) → ~9% (Mar 08) → đáy ~8% (Apr 09) → ~12% (2010).
- AOL: ~8–9% → ~5% → ~4.5%. Ask Jeeves: ~5% → ~3% → ~2.5%; thấp nhất.
KEY FEATURES: (1) tổng lượt tìm kiếm tăng hơn gấp ba; (2) Google dẫn đầu suốt giai đoạn và nới rộng khoảng cách (~1/3 → ~2/3); (3) bốn công cụ còn lại đều mất thị phần, Yahoo 32% → 18%; (4) ba công cụ nhỏ luôn dưới 16%, Microsoft xuống đáy 2009 rồi hồi phục; (5) nâng cao: 66% × 16 tỉ ≈ 10.6 tỉ, hơn gấp đôi tổng năm 2004.`;
const RUBRIC=`Bạn là trợ lý chấm IELTS của thầy (skill IELTS grader). Chấm bài Writing Task 1 dưới đây, TẬP TRUNG vào bài học hôm nay: tuyến tính, Theme–Rheme và chính – phụ. Viết như chính thầy: xưng "thầy", gọi "em", tiếng Việt chen thuật ngữ tiếng Anh, ngắn, cụ thể, trích đúng chữ của em.

Tiêu chí:
1. TUYẾN TÍNH: có tiêu chí xếp nhóm rõ không (Body 1: tổng + Google tăng; Body 2: 4 công cụ giảm, đi từ lớn đến nhỏ); trong đoạn thời gian có đi lùi không; có kể hết A rồi quay về đầu kể B không; đối tượng có lạc đoạn không; bảng và biểu đồ có bị tách rời không.
2. THEME–RHEME: với MỖI câu thân bài, ghi Theme của câu và kiểu nối (RT = lấy lại Rheme câu trước, TT = giữ Theme, N = Theme mới không nối). Chỉ ra: marked theme thừa (In 2004… In 2005…), theme shift, lặp Rheme, reference shift (đổi tên cùng một đại lượng: searches/share/percentage/number), từ nối sai quan hệ (Moreover khi không có ý mới, Similarly cho hai xu hướng ngược, Meanwhile để chuyển nhóm, Unfortunately/Surprisingly là bình luận). Overview: Rheme có báo trước hai body không.
3. CHÍNH – PHỤ: đọc riêng các mệnh đề chính, chép chúng ra thành một chuỗi; chuỗi đó có kể được câu chuyện không hay chỉ còn "was… was…". Thứ hạng, điểm ngoặt, xu hướng phải ở động từ chính; con số, năm, tháng ở phần phụ; đỉnh/đáy quan trọng không được nằm trong "which…", V-ing hay "before…". "which/this/that of" phải có danh từ rõ ràng để gắn vào.
4. SỐ LIỆU & ĐƠN VỊ: số sai, nhầm số lượng (billion) với tỉ lệ (%, share), sai mốc thời gian, sai mức độ (slight cho thay đổi lớn), thiếu key feature nào ở trên.

Trần điểm C&C theo lỗi (lấy trần thấp nhất): đi lùi/phi tuyến tính trong 1 body → 6, cả bài → 5; từ nối sai quan hệ → 5; N không lý do nhiều hơn RT → 5; reference shift lặp lại → 5, 1 lần → 6; chính–phụ ngược lẻ tẻ → 6; marked theme thành thói quen → 6; ≥70% câu nối RT/TT, không đi lùi → 7–8. Tiêu chí chỉ cho số nguyên.

TRẢ LỜI ĐÚNG KHUÔN SAU (văn bản thường, không bảng, tối đa khoảng 350 từ):
## 1. Tuyến tính
- …
## 2. Theme–Rheme
- Câu 1: Theme "…" · RT/TT/N · nhận xét ngắn
- …
## 3. Chính – phụ
- Mệnh đề chính đọc riêng: … → nhận xét
- …
## 4. Số liệu & key features
- …
## 5. Sửa 2–3 câu quan trọng nhất
- Em viết: "…" ⇒ "…"
## C&C ước lượng: X.0 – một câu lý do (nêu trần áp dụng)`;
const buildPrompt=txt=>`${RUBRIC}\n\n${TASK}\n\nBÀI CỦA EM (${words(txt)} từ):\n"""\n${txt}\n"""`;
function esc(t){return t.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderOut(text){gOut.innerHTML=esc(text).split('\n').map(l=>{l=l.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
  if(/^#+\s/.test(l))return `<h4>${l.replace(/^#+\s*/,'')}</h4>`;if(/^\s*[-•]\s/.test(l))return `<p class="li">${l.replace(/^\s*[-•]\s/,'')}</p>`;return l.trim()?`<p>${l}</p>`:''}).join('');gOut.scrollTop=gOut.scrollHeight}
let SAMPLE;try{SAMPLE=(window.claude&&window.claude.use)?window.claude.use('sample').catch(()=>null):Promise.resolve(null)}catch(e){SAMPLE=Promise.resolve(null)}
let gAbort=null;
async function grade(){const txt=essay.value.trim();
  if(words(txt)<40){gOut.innerHTML='<p class="gmsg">Bài còn quá ngắn để chấm. Viết hoặc bấm “Lấy câu từ các slide viết” trước.</p>';return}
  const sm=await SAMPLE;
  if(!sm){gOut.innerHTML='<p class="gmsg">Ở chế độ xem này trang không gọi được Claude. Bấm “Sao chép bài + đề để chấm”, rồi dán vào Claude (skill IELTS grader).</p>';return}
  if(gAbort){gAbort.abort();gAbort=null}
  const btn=$('#gGo');btn.disabled=true;btn.textContent='Claude đang chấm…';gOut.innerHTML='<p class="gmsg">Thầy Claude đang đọc bài…</p>';SFX.whoosh();
  gAbort=new AbortController();
  try{const r=await sm(buildPrompt(txt),{signal:gAbort.signal,modelTier:'default',cache:false,onText:({text})=>{if(text&&!/^Thinking/.test(text))renderOut(text)}});renderOut(r.text||'');SFX.chime()}
  catch(err){const c=err&&err.code;
    gOut.innerHTML='<p class="gmsg">'+(c==='not_granted'?'Chưa được cấp quyền gọi Claude ở trang này. Dùng nút “Sao chép bài + đề để chấm”.':c==='rate_limited'?'Gọi quá nhanh, đợi một lát rồi bấm lại.':'Chưa chấm được ('+esc(String(c||(err&&err.message)||'lỗi'))+').')+'</p>'}
  finally{btn.disabled=false;btn.textContent='Chấm bằng Claude · IELTS grader';gAbort=null}}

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

/* ================= click-to-zoom on any chart ================= */
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;
  const cb=e.target.closest('.cbox');if(cb&&!e.target.closest('button')){const svg=$('svg',cb);if(!svg||!svg._full)return;
    if(svg._z){svgZoom(svg,null);SFX.whoosh(false);return}
    const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());const F=svg._full,w=F[2]/2.2,h=F[3]/2.2;
    svgZoom(svg,[q.x-w/2,q.y-h/2,w,h]);SFX.whoosh()}});

/* ================= clicks ================= */
document.addEventListener('click',e=>{
  const editing=document.body.classList.contains('editing');
  const b=e.target.closest('[data-act]');
  if(!b){if(editing)return;
    const fc=e.target.closest('.fc');if(fc){fc.classList.toggle('on');SFX.tick();return}
    const rv=e.target.closest('.rv');if(rv){rv.classList.toggle('on');rv.classList.contains('on')?(rv.classList.contains('x')?SFX.buzz():SFX.ding()):SFX.tick();return}
    const sc=e.target.closest('.sc2');if(sc){sortOne(sc);return}
    return}
  const s=b.closest('.slide');
  switch(b.dataset.act){
    case 'step':next();break;
    case 'flip-all':{const all=$$('.fc',s),on=!all.every(f=>f.classList.contains('on'));all.forEach((f,i)=>setTimeout(()=>f.classList.toggle('on',on),i*45));SFX.whoosh();break}
    case 'sug':{const box=b.closest('.wcard');const sg=$$('.sug',box);const on=!sg[0].classList.contains('on');sg.forEach(x=>x.classList.toggle('on',on));b.classList.toggle('on',on);if(on)SFX.chime();break}
    case 'sort-all':$$('#sortPool .sc2').forEach((d,i)=>setTimeout(()=>sortOne(d),i*140));break;
    case 'sort-reset':sortReset();SFX.whoosh(false);break;
    case 'g-collect':{const t=collect();if(t){essay.value=t;essay.dispatchEvent(new Event('input'));SFX.zip()}else{gOut.innerHTML='<p class="gmsg">Các ô viết ở Bước 6–8 còn trống.</p>'}break}
    case 'g-clear':essay.value='';essay.dispatchEvent(new Event('input'));gOut.innerHTML='';break;
    case 'g-grade':grade();break;
    case 'g-copy':{const txt=essay.value.trim();const all='Dùng skill IELTS grader, chấm bài Task 1 này.\n\n'+buildPrompt(txt||'(chưa có bài)');
      const done=()=>{gOut.innerHTML='<p class="gmsg">Đã sao chép bài kèm đề và tiêu chí. Mở Claude, dán vào khung chat.</p>';SFX.ding()};
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(all).then(done,()=>{essay.select();gOut.innerHTML='<p class="gmsg">Trình duyệt chặn sao chép tự động: bài đã được bôi đen, bấm Ctrl+C.</p>'});
      else{essay.select();gOut.innerHTML='<p class="gmsg">Bài đã được bôi đen, bấm Ctrl+C.</p>'}break}}});

/* ================= teacher edit mode ================= */
$$('.fc .bk').forEach(b=>{if(!b.firstElementChild||b.children.length>1||b.firstElementChild.tagName!=='SPAN')b.innerHTML='<span>'+b.innerHTML+'</span>'});
const EDSEL='h1,h2,h3,p,li,td,th,.lab,.fc .f b,.fc .f span,.fc .bk>span,.rv>span,.chain span,.tline span,.qchips span';
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(s.id==='sScore')return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer,.wpara,.gOut,#sortPool,.bins')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e});
  $$('.wbox',s).forEach((w,i)=>{const k=s.id+':w'+i;w.dataset.ek=k;w._orig='';w.contentEditable='true';w.spellcheck=false;BYK[k]=w})});
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)})}
const DRAFT_KEY='wt1cp:draft';
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(PEND))}catch(e){}}
document.addEventListener('input',e=>{const el=e.target.closest('[data-ek]');if(!el)return;PEND[el.dataset.ek]=el.innerHTML;saveDraft();paintSave()});
const bar=$('#bar');
const bEdit=document.createElement('button');bEdit.className='ebtn';bEdit.textContent='✎ Sửa (E)';bEdit.title='Bật chế độ chỉnh sửa nội dung';
const bSave=document.createElement('button');bSave.className='ebtn';bSave.textContent='Lưu';
const bReset=document.createElement('button');bReset.className='ebtn';bReset.textContent='↺ Gốc slide này';
const msg=document.createElement('span');msg.id='edmsg';
[bEdit,bSave,bReset,msg].forEach(x=>bar.insertBefore(x,$('#help')));
bSave.hidden=bReset.hidden=true;
function paintSave(){const n=Object.keys(PEND).length;bSave.textContent=n?`Lưu (${n})`:'Lưu';bSave.classList.toggle('on',!!n)}
function say(t){msg.textContent=t;clearTimeout(say._t);say._t=setTimeout(()=>msg.textContent='',6000)}
function toggleEdit(){const on=document.body.classList.toggle('editing');bEdit.classList.toggle('on',on);bSave.hidden=bReset.hidden=!on;
  Object.values(BYK).forEach(el=>{if(!el.classList.contains('wbox'))el.contentEditable=on?'true':'false'});
  say(on?'Bấm vào chữ để sửa. Bấm ra ngoài rồi dùng ← → để chuyển bước.':'')}
bEdit.onclick=toggleEdit;
bReset.onclick=()=>{const s=slides[cur];Object.values(BYK).forEach(el=>{if(s.contains(el)){el.innerHTML=el._orig;PEND[el.dataset.ek]=null}});saveDraft();paintSave();say('Đã trả slide này về bản gốc. Bấm Lưu để giữ.')};
let ART=null;try{ART=(window.claude&&window.claude.use)?window.claude.use('artifact').catch(()=>null):Promise.resolve(null)}catch(e){ART=Promise.resolve(null)}
bSave.onclick=async()=>{if(!Object.keys(PEND).length){say('Không có thay đổi mới.');return}
  const merged={...PUB};Object.entries(PEND).forEach(([k,v])=>{if(v==null)delete merged[k];else merged[k]=v});
  const art=await ART;
  if(!art||typeof art.publish!=='function'){say('Không lưu lên bài trình chiếu được ở đây; thay đổi vẫn được giữ trên trình duyệt này.');return}
  bSave.disabled=true;say('Đang lưu…');
  try{await art.publish({'edits.json':JSON.stringify(merged)});PUB=merged;PEND={};saveDraft();paintSave();say('Đã lưu. Mọi người mở link sẽ thấy bản đã sửa.')}
  catch(err){const c=err&&err.code;
    if(c==='conflict')say('Có bản mới hơn vừa được lưu; trang đang tải lại.');
    else if(c==='not_writer'||c==='not_granted'||c==='capability_disabled'||c==='consent_required')say('Bạn chỉ có quyền xem: thay đổi chỉ giữ trên trình duyệt này.');
    else if(c==='rate_limited')say('Lưu quá nhanh, chờ một lát rồi bấm Lưu lại.');
    else say('Chưa lưu được ('+(c||'lỗi')+'). Thay đổi vẫn giữ trên trình duyệt này.')}
  finally{bSave.disabled=false}};
fetch('edits.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{PUB=(m&&typeof m==='object')?m:{};applyMap(PUB);
  try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}');if(d&&typeof d==='object'){PEND=d;applyMap(d);if(Object.keys(d).length)say('Có '+Object.keys(d).length+' chỗ sửa chưa lưu trên trình duyệt này.')}}catch(e){}
  paintSave()});

/* ================= start ================= */
slides.forEach(s=>{if(+s.dataset.steps)generic(s,0)});
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
