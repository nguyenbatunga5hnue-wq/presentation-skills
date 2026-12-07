(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slides=$$('.slide');let cur=0;
const editing=()=>document.body.classList.contains('editing');

/* ================= lesson data ================= */
/* Vocab Bank (Chuyên đề 1) + two extra terms the lesson uses (personal income tax, VAT) */
const VG={ns:['Ngân sách','#1F5FD6'],tx:['Thuế & luật','#C25E0C'],ht:['Hạ tầng & dịch vụ công','#18794E'],nn:['Nhà nước & cá nhân','#5B3EA6']};
const V=[
 ['ns','public spending','chi tiêu công','increase / cut public spending'],
 ['ns','allocate funds to','phân bổ ngân sách cho','allocate more funds to healthcare'],
 ['ns',"taxpayers' money",'tiền thuế của dân',"a waste of taxpayers' money"],
 ['ns','opportunity cost','chi phí cơ hội','the opportunity cost of building a stadium'],
 ['ns','cost-effective','hiệu quả về chi phí','a cost-effective solution'],
 ['ns','long-term investment','đầu tư dài hạn','a long-term investment in the future'],
 ['tx','impose a tax on','đánh thuế lên','impose a heavy tax on sugary drinks'],
 ['tx','progressive taxation','thuế lũy tiến','the rich pay a higher tax rate'],
 ['tx','tax revenue','nguồn thu từ thuế','generate tax revenue'],
 ['tx','tax evasion','trốn thuế','crack down on tax evasion'],
 ['tx','introduce legislation','ban hành luật','introduce stricter legislation'],
 ['tx','a ban on','lệnh cấm','a ban on smoking in public places'],
 ['ht','infrastructure','cơ sở hạ tầng','invest in transport infrastructure'],
 ['ht','public services','dịch vụ công','free public services such as schools and hospitals'],
 ['ht','public goods','hàng hóa công','street lighting and parks are public goods'],
 ['ht','public amenities','tiện ích công cộng','parks, squares, libraries and museums'],
 ['ht','ease traffic congestion','giảm tắc đường','build metro lines to ease traffic congestion'],
 ['ht','renovate / restore','cải tạo / trùng tu','renovate existing public buildings'],
 ['nn','state intervention','sự can thiệp của nhà nước','excessive state intervention'],
 ['nn','personal freedom','tự do cá nhân','restrict personal freedom'],
 ['nn','subsidise','trợ giá','subsidise public transport'],
 ['nn','government funding','tiền tài trợ của chính phủ','government funding for the arts'],
 ['tx','personal income tax','thuế thu nhập cá nhân','pay personal income tax on your salary'],
 ['tx','VAT','thuế giá trị gia tăng','VAT is included in the price']];
const VM={};V.forEach(v=>VM[v[1].toLowerCase()]=v);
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
  $$('[data-o]',s).forEach(e=>{const o=+e.dataset.o;e.classList.toggle('in',o===n);e.classList.toggle('gone',o<n)})}
function setStep(s,n){s.dataset.step=n;generic(s,n);if(STEP[s.id])STEP[s.id](s,n);else if(n)SFX.pop(Math.min(n,6))}
function next(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)<m){setStep(s,stepOf(s)+1);return}show(cur+1)}
function prev(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)>0){setStep(s,stepOf(s)-1);return}show(cur-1)}
$('#prev').onclick=prev;$('#next').onclick=next;
$('#fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen().catch(()=>{})}else if(el.requestFullscreen){el.requestFullscreen().catch(()=>{})}};
/* no scoreboard in this lesson: swallow B before the scoreboard runtime sees it */
window.addEventListener('keydown',e=>{if((e.key==='b'||e.key==='B')&&!e.target.closest('input,textarea,[contenteditable="true"]'))e.stopImmediatePropagation()},true);
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){next();e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){prev();e.preventDefault()}
  else if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.metaKey){toggleEdit();e.preventDefault()}});


/* ================= read aloud + Vietnamese term → English term ================= */
/* voice: recorded clips in window.AUDIO (term → file) when present; otherwise the most natural English voice the browser has */
let VOICE=null;
function pickVoice(){const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
  const score=v=>(/natural|neural|online/i.test(v.name)?40:0)+(/google uk english|daniel|serena|libby|sonia|ryan|kate|arthur|martha/i.test(v.name)?25:0)+(/en-GB/i.test(v.lang)?15:0)+(/google/i.test(v.name)?8:0)+(v.localService?0:4);
  VOICE=vs.sort((a,b)=>score(b)-score(a))[0]||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
const AUD=window.AUDIO||{};let CLIP=null;
function speak(t){const key=t.trim().toLowerCase();
  if(CLIP){CLIP.pause();CLIP=null}
  if(AUD[key]){CLIP=new Audio(AUD[key]);CLIP.play().catch(()=>{});return}
  if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(' / ',' or '));u.lang='en-GB';if(VOICE)u.voice=VOICE;u.rate=.85;u.pitch=1;speechSynthesis.speak(u)}
/* .vt = Vietnamese term; click → it turns into the English term from the Vocab Bank (in place) */
function tagVB(root){$$('.vb',root).forEach(e=>{const v=VM[e.textContent.trim().toLowerCase()];if(v){e.dataset.vn=v[2];e.style.setProperty('--gc',VG[v[0]][1])}});
  $$('.vt',root).forEach(e=>{const v=VM[(e.dataset.en||'').toLowerCase()];e.style.setProperty('--gc',v?VG[v[0]][1]:'#1F5FD6');
    if(!e.querySelector('.vn'))e.innerHTML=`<span class="vn">${e.innerHTML}</span><span class="en">${esc(e.dataset.en)}</span>`})}
document.addEventListener('click',e=>{if(editing())return;
  const t=e.target.closest('.vt');if(t){e.stopPropagation();const on=!t.classList.contains('show');t.classList.toggle('show',on);if(on){speak(t.dataset.en);SFX.ding()}else SFX.tick();return}
  const v=e.target.closest('.vb');if(!v)return;
  e.stopPropagation();const on=!v.classList.contains('show');$$('.vb.show').forEach(x=>x.classList.remove('show'));v.classList.toggle('show',on);if(on){speak(v.textContent);SFX.tick()}},true);
/* T: show / hide every English term on the current slide */
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]')||editing())return;
  if((e.key==='t'||e.key==='T')&&!e.ctrlKey&&!e.metaKey){const all=$$('.vt',slides[cur]).filter(x=>x.offsetParent);if(!all.length)return;
    const on=!all.every(x=>x.classList.contains('show'));all.forEach((x,i)=>setTimeout(()=>x.classList.toggle('show',on),i*90));SFX.whoosh();e.preventDefault()}});

/* ================= P1 · six axes ================= */
STEP.sAxes=(s,n)=>{s.classList.toggle('focus',n>=7);n>=7?SFX.chime():SFX.pop(n)};

/* six lenses around one unfamiliar prompt */
const LENS=[['ax1','Chính phủ & ngân sách','Cấm = <span class="vt" data-en="state intervention">can thiệp nhà nước</span>',1],
 ['ax2','Công nghệ & công việc','Xe buýt điện, xe máy điện',1],
 ['ax3','Môi trường','Ít khói bụi, ít ồn',1],
 ['ax4','Giáo dục & con người','Ít ý',0],
 ['ax5','Xã hội & sức khỏe','Đi bộ khỏe hơn · người già khó đi lại',1],
 ['ax6','Văn hóa & du lịch','Phố đi bộ hút du khách',1]];
const lz=(l,i)=>`<div class="lz${l[3]?'':' weak'}" data-k="${i+1}"><span class="lc"><i>${i+1}</i><span class="mg" data-mg="${l[0]}"></span></span><div class="lt"><b>${l[1]}</b><p class="lid">${l[2]}</p></div></div>`;
$('#sLens .lensw').innerHTML=`<div class="lcol">${LENS.slice(0,3).map(lz).join('')}</div>
 <div class="lmid"><img src="hoankiem.jpg" alt="Hồ Hoàn Kiếm"><div class="lpq"><span class="lab">Đề lạ</span><p>Cấm xe máy ở trung tâm thành phố?</p></div><p class="lend">Chọn <b>2–3</b> lăng kính mạnh nhất</p></div>
 <div class="lcol">${LENS.slice(3).map((l,i)=>lz(l,i+3)).join('')}</div>`;
STEP.sLens=(s,n)=>{$$('.lz',s).forEach(r=>{const k=+r.dataset.k;r.classList.toggle('on',k<=n);r.classList.toggle('cur',k===n&&n<7)});s.classList.toggle('done',n>=7);
  if(n>=7)SFX.chime();else if(n&&!LENS[n-1][3])SFX.thud();else SFX.pop(n)};

/* ================= SVG helpers ================= */
function el(tag,at,parent){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(parent)parent.appendChild(e);return e}
function txt(parent,x,y,s,at={}){const t=el('text',Object.assign({x,y},at),parent);t.textContent=s;return t}

/* ---------- PIT (new 5-bracket schedule, from 1/7/2026) ---------- */
const BR=[[10,.05],[30,.10],[60,.20],[100,.30],[Infinity,.35]],DED=15.5,DEP=6.2;
function pit(sal,dep){const ti=Math.max(0,sal-DED-DEP*(dep||0));let t=0,lo=0;for(const[hi,r]of BR){if(ti>lo)t+=(Math.min(ti,hi)-lo)*r;lo=hi}return{ti,t}}
const fm=x=>(Math.round(x*100)/100).toLocaleString('vi-VN');
function drawPIT(svg,n){svg.innerHTML='';const g=el('g',{class:'fadeg'},svg);
  if(n<=1){/* salary bar split into deduction + taxable */
    const S=50,W=560,x0=40,y=150,sc=W/S;
    txt(g,x0,110,'Ví dụ: lương 50 triệu/tháng, không người phụ thuộc',{class:'st1'});
    el('rect',{x:x0,y,width:DED*sc,height:90,rx:10,fill:'#C9D3E3',class:'grow-x'},g);
    el('rect',{x:x0+DED*sc,y,width:(S-DED)*sc,height:90,rx:10,fill:'#1F5FD6',class:'grow-x d2'},g);
    txt(g,x0+DED*sc/2,y+55,'15,5 tr: miễn',{class:'st2','text-anchor':'middle'});
    txt(g,x0+DED*sc+(S-DED)*sc/2,y+55,'34,5 tr: tính thuế',{class:'st2 w','text-anchor':'middle'});
    txt(g,x0,y+140,'Lương dưới 15,5 triệu/tháng: không phải đóng thuế thu nhập cá nhân',{class:'st3'});return}
  if(n===2||n===4){/* staircase */
    const x0=70,y0=350,W=540,H=290,xm=130,ym=.4,X=v=>x0+Math.min(v,xm)/xm*W,Y=r=>y0-r/ym*H;
    el('line',{x1:x0,y1:y0,x2:x0+W,y2:y0,stroke:'#16213A','stroke-width':3},g);el('line',{x1:x0,y1:y0,x2:x0,y2:y0-H-10,stroke:'#16213A','stroke-width':3},g);
    let lo=0;BR.forEach(([hi,r],i)=>{const x1=X(lo),x2=X(hi);
      el('rect',{x:x1+2,y:Y(r),width:x2-x1-4,height:y0-Y(r),fill:i===4?'#E2622D':'#1F5FD6',opacity:.45+i*.12,class:'grow-y',style:`animation-delay:${i*.15}s`},g);
      txt(g,(x1+x2)/2,Y(r)-10,Math.round(r*100)+'%',{class:'st2','text-anchor':'middle'});
      txt(g,x2,y0+26,hi===Infinity?'':hi,{class:'st4','text-anchor':'middle'});lo=hi});
    txt(g,x0,y0+26,'0',{class:'st4','text-anchor':'middle'});txt(g,x0+W,y0+52,'thu nhập tính thuế (triệu/tháng)',{class:'st4','text-anchor':'end'});
    if(n===4){const v=CALC.ti;if(v>0){const xv=X(v);el('line',{x1:xv,y1:y0,x2:xv,y2:y0-H,stroke:'#B42318','stroke-width':4,'stroke-dasharray':'8 6'},g);
      txt(g,Math.max(x0+150,Math.min(xv,x0+W-150)),y0-H-14,'thu nhập tính thuế: '+fm(v)+' tr',{class:'st2 red','text-anchor':'middle'})}}
    return}
  /* n===3: three people, effective rate */
  const P=[['Công nhân',12],['Nhân viên văn phòng',30],['Giám đốc',150]];
  P.forEach(([who,s],i)=>{const{t}=pit(s),r=t/s,y=60+i*110;
    txt(g,40,y,who+' · '+s+' triệu',{class:'st1'});
    el('rect',{x:40,y:y+14,width:560,height:44,rx:8,fill:'#EEF2F7'},g);
    el('rect',{x:40,y:y+14,width:Math.max(4,r/.3*560),height:44,rx:8,fill:i===2?'#E2622D':'#1F5FD6',class:'grow-x',style:`animation-delay:${i*.35}s`},g);
    txt(g,52+Math.max(4,r/.3*560),y+45,t?`đóng ${fm(t)} tr = ${(r*100).toFixed(1).replace('.',',')}% lương`:'đóng 0 đồng',{class:'st2'})})}
const CALC={ti:0};
function paintCalc(){const s=+$('#pitIn').value||0,d=+$('#pitDep').value||0,r=pit(s,d);CALC.ti=r.ti;
  $('#pitOut').innerHTML=r.t?`Thu nhập tính thuế <b>${fm(r.ti)} tr</b> → thuế <b>${fm(r.t)} tr/tháng</b> = <b>${(r.t/s*100).toFixed(1).replace('.',',')}%</b> lương`:'Không phải đóng thuế thu nhập cá nhân.';
  const sv=$('#sPIT');if(stepOf(sv)===4)drawPIT($('#pitSvg'),4)}
['#pitIn','#pitDep'].forEach(q=>$(q).addEventListener('input',paintCalc));paintCalc();
STEP.sPIT=(s,n)=>{drawPIT($('#pitSvg'),n);SFX.pop(n+1)};ENTER.sPIT=s=>drawPIT($('#pitSvg'),stepOf(s));

/* ---------- budget 2025 (dự toán): total ≈ 2.549 nghìn tỷ; đầu tư phát triển ≈ 791 ---------- */
function drawBud(svg,n){svg.innerHTML='';const g=el('g',{},svg),x0=40,W=560,y=120,H=110,f=791/2549;
  txt(g,x0,y-24,'Tổng chi ngân sách 2025 ≈ 2,55 triệu tỷ đồng',{class:'st1'});
  el('rect',{x:x0,y,width:W*f,height:H,rx:10,fill:'#1F5FD6',opacity:n===2||n===0?1:.35,class:'grow-x'},g);
  el('rect',{x:x0+W*f+4,y,width:W*(1-f)-4,height:H,rx:10,fill:'#E2622D',opacity:n===3||n===0?1:.35,class:'grow-x d2'},g);
  txt(g,x0+W*f/2,y+62,'Đầu tư ≈ 31%',{class:'st2 w','text-anchor':'middle'});
  txt(g,x0+W*f+W*(1-f)/2,y+62,'Thường xuyên, trả nợ, khác ≈ 69%',{class:'st2 w','text-anchor':'middle'});
  if(n>=3){el('rect',{x:x0,y:y+H+50,width:W*.2,height:44,rx:8,fill:'#18794E',class:'grow-x'},g);
    txt(g,x0+W*.2+14,y+H+80,'Giáo dục: mục tiêu ≈ 20% tổng chi',{class:'st2'})}
  if(n===2){txt(g,x0,y+H+80,'metro · cao tốc · cầu · bệnh viện mới',{class:'st3'})}}
STEP.sBudget=(s,n)=>{drawBud($('#budSvg'),n);SFX.pop(n+1)};ENTER.sBudget=s=>drawBud($('#budSvg'),stepOf(s));

/* ---------- balance (used by three slides) ---------- */
function Scale(svg,lt,rt){svg.innerHTML='';const P=[300,70],L=180;
  el('path',{d:`M300 70V330M230 340h140`,stroke:'#16213A','stroke-width':10,'stroke-linecap':'round',fill:'none'},svg);
  const beam=el('g',{class:'beam'},svg);el('line',{x1:300-L,y1:70,x2:300+L,y2:70,stroke:'#16213A','stroke-width':9,'stroke-linecap':'round'},beam);
  el('circle',{cx:300,cy:70,r:12,fill:'#16213A'},svg);
  const pans=[-1,1].map((sd,i)=>{const g=el('g',{class:'pan'},svg);
    el('path',{d:`M0 0L-70 120M0 0L70 120`,stroke:'#4A5670','stroke-width':2.5,fill:'none'},g);
    el('path',{d:`M-85 120h170a85 26 0 0 1-170 0z`,fill:i?'#E2622D':'#1F5FD6'},g);
    txt(g,0,165,i?rt:lt,{class:'st2','text-anchor':'middle'});
    const st=el('g',{},g);return{g,st,sd}});
  const api={set(left,right,ang){if(ang==null)ang=Math.max(-11,Math.min(11,(right.length-left.length)*3.5));
      beam.style.transform=`rotate(${ang}deg)`;
      pans.forEach((p,i)=>{const a=ang*Math.PI/180,x=300+p.sd*L*Math.cos(a),y=70+p.sd*L*Math.sin(a);p.g.style.transform=`translate(${x}px,${y}px)`;
        const items=i?right:left;
        while(p.st.childNodes.length>items.length)p.st.lastChild.remove();
        items.forEach((t,k)=>{let c=p.st.childNodes[k];if(!c){c=el('g',{},p.st);const ci=el('g',{class:'chipg'},c);el('rect',{x:-82,y:0,width:164,height:30,rx:8,fill:'#fff',stroke:i?'#E2622D':'#1F5FD6','stroke-width':2.5},ci);txt(ci,0,21,'',{class:'st5','text-anchor':'middle'})}
          c.setAttribute('transform',`translate(0 ${88-k*33})`);c.querySelector('text').textContent=t})})}};
  return api}

/* opportunity cost */
const oppS=Scale($('#oppSvg'),'Công trình','Dùng vào việc khác');
STEP.sOpp=(s,n)=>{const L=n>=1?['Sân vận động']:[],R=[];if(n>=2)L.push('Bảo tàng 2.300 tỷ');if(n>=3)R.push('Trường học','Trường học','Bệnh viện');
  oppS.set(L,R,n>=4?0:null);n>=4?SFX.chime():n===3?SFX.thud():SFX.pop(n)};ENTER.sOpp=s=>STEP.sOpp(s,stepOf(s));

/* state vs market */
const stS=Scale($('#stSvg'),'Thị trường','Nhà nước');
STEP.sState=(s,n)=>{const L=[],R=[];if(n>=1)L.push('cạnh tranh','giá rẻ');if(n>=2)R.push('vùng xa','trợ giá xe buýt');if(n>=3)R.push('lệnh cấm');if(n>=4)L.push('tự do cá nhân');
  stS.set(L,R,n>=4?0:null);n>=4?SFX.chime():SFX.pop(n)};ENTER.sState=s=>STEP.sState(s,stepOf(s));

/* ---------- street lamp: walkers pass, nobody pays ---------- */
const lamp=(()=>{const svg=$('#lampSvg');
  el('rect',{x:0,y:0,width:640,height:400,fill:'#101A30'},svg);
  el('rect',{x:0,y:310,width:640,height:90,fill:'#2A3550'},svg);el('path',{d:'M0 355h640',stroke:'#F2B84B','stroke-width':4,'stroke-dasharray':'26 22'},svg);
  const cone=el('path',{d:'M290 92h60l150 228H140z',fill:'#F2B84B',opacity:0,class:'cone'},svg);
  el('path',{d:'M250 320V70q0-20 20-20h50',fill:'none',stroke:'#C9D3E3','stroke-width':9},svg);el('path',{d:'M296 44h56l10 50h-76z',fill:'#C9D3E3'},svg);
  const sign=el('g',{},svg);el('rect',{x:420,y:30,width:200,height:70,rx:10,fill:'#fff'},sign);const st=txt(sign,520,62,'THU PHÍ 2.000đ',{class:'st2','text-anchor':'middle'});const st2=txt(sign,520,88,'/ lượt đi qua',{class:'st4','text-anchor':'middle'});
  const cnt=txt(svg,20,40,'',{class:'st2 w'}),cash=txt(svg,20,72,'',{class:'st2 yl'});
  const W=[];for(let i=0;i<5;i++){const g=el('g',{},svg);el('circle',{cx:0,cy:262,r:13,fill:['#8FB2F5','#F2B84B','#E9925A','#9CD3B5','#C9B6F0'][i]},g);el('path',{d:'M-15 310a15 26 0 0 1 30 0z',fill:['#8FB2F5','#F2B84B','#E9925A','#9CD3B5','#C9B6F0'][i]},g);W.push({g,x:-60-i*150,v:1.4+i*.25})}
  let raf=0,n=0,passed=0;
  function frame(){W.forEach(w=>{w.x+=w.v;if(w.x>680){w.x=-60;passed++}const lit=w.x>150&&w.x<490&&n>=1;w.g.setAttribute('transform',`translate(${w.x} 0)`);w.g.style.opacity=n>=1?(lit?1:.45):.45});
    cnt.textContent=n>=1?'Người đi qua: '+passed:'';cash.textContent=n>=1&&n<4?'Công ty thu được: 0đ':n>=4?'Trả bằng tiền thuế':'';raf=requestAnimationFrame(frame)}
  return{set(k){n=k;cone.setAttribute('opacity',k>=1?.4:0);st.textContent=k>=4?'NHÀ NƯỚC LÀM':'THU PHÍ 2.000đ';st2.textContent=k>=4?'miễn phí cho mọi người':'/ lượt đi qua';if(k===1)passed=0},
    start(){if(!raf)frame()},stop(){cancelAnimationFrame(raf);raf=0}}})();
STEP.sLamp=(s,n)=>{lamp.set(n);n===1?SFX.thud():SFX.pop(n+1)};ENTER.sLamp=s=>{lamp.set(stepOf(s));lamp.start()};LEAVE.push(()=>lamp.stop());

/* ---------- metro photos ---------- */
const MP=[null,'metro.jpg','metro-hcm.jpg','metro2.jpg'];
STEP.sMetro=(s,n)=>{const f=MP[Math.max(1,n)],im=$('#metroImg');if(!im.src.endsWith(f)){im.classList.remove("swap");void im.offsetWidth;im.src=f;im.classList.add("swap")}SFX.pop(n+1)};

/* ---------- road: widening invites more vehicles ---------- */
const road=(()=>{const svg=$('#roadSvg');let raf=0,n=0,V=[];
  const bg=el('g',{},svg),train=el('g',{},svg),veh=el('g',{},svg),tag=el('g',{},svg);
  function layout(){bg.innerHTML='';tag.innerHTML='';const lanes=n>=2?4:2,top=n>=4?190:150,lh=n>=4?44:52;
    el('rect',{x:0,y:top-10,width:640,height:lanes*lh+20,fill:'#3B4660'},bg);
    for(let i=1;i<lanes;i++)el('path',{d:`M0 ${top+i*lh}h640`,stroke:'#fff','stroke-width':3,'stroke-dasharray':'24 18',opacity:.7},bg);
    el('path',{d:`M0 ${top-10}h640M0 ${top+lanes*lh+10}h640`,stroke:'#F2B84B','stroke-width':5},bg);
    const want=n<=1?34:n===2?34:84;
    while(V.length<want)V.push({x:Math.random()*700-40,lane:0,big:Math.random()<.25,c:['#F2B84B','#E9925A','#8FB2F5','#fff','#9CD3B5'][V.length%5]});
    V.length=want;V.forEach((v,i)=>{v.lane=i%lanes;v.y=top+v.lane*lh+lh/2});
    veh.innerHTML='';V.forEach(v=>{v.e=el('rect',{x:-(v.big?17:8),y:-(v.big?11:6),width:v.big?34:16,height:v.big?22:12,rx:4,fill:v.c},veh)});
    const jam=n===1||n>=3;const t=el('g',{transform:'translate(0 318)'},tag);if(n>=4)t.style.display='none';el('rect',{x:16,y:20,width:jam?120:200,height:46,rx:23,fill:jam?'#B42318':'#18794E'},t);txt(t,jam?76:116,51,jam?'TẮC':'THÔNG THOÁNG',{class:'st2 w','text-anchor':'middle'});
    if(n<4)txt(tag,624,369,V.length+' xe',{class:'st2','text-anchor':'end'});
    train.innerHTML='';if(n>=4){el('rect',{x:0,y:96,width:640,height:10,fill:'#16213A'},train);const tr=el('g',{class:'trn'},train);
      for(let k=0;k<4;k++){el('rect',{x:k*96,y:52,width:90,height:42,rx:10,fill:'#18794E'},tr);for(let w=0;w<3;w++)el('rect',{x:k*96+10+w*26,y:60,width:18,height:16,rx:3,fill:'#E3ECFC'},tr)}
      txt(train,632,140,'1 đoàn tàu ≈ 1.000 người',{class:'st2','text-anchor':'end'});train._tr=tr;train._x=-400}}
  function frame(){const sp=n===2?3.2:n===0?0:.45;const lanesN=n>=2?4:2;
    for(let l=0;l<lanesN;l++){const lv=V.filter(v=>v.lane===l).sort((a,b)=>a.x-b.x);
      lv.forEach((v,i)=>{v.x+=sp*(.8+((i*37)%10)/25);if(v.x>680)v.x-=740;v.e.setAttribute('transform',`translate(${v.x} ${v.y})`)})}
    if(train._tr){train._x+=5;if(train._x>680)train._x=-420;train._tr.setAttribute('transform',`translate(${train._x} 0)`)}
    raf=requestAnimationFrame(frame)}
  return{set(k){n=k;layout()},start(){if(!raf)frame()},stop(){cancelAnimationFrame(raf);raf=0}}})();
STEP.sRoad=(s,n)=>{road.set(n);n===3?SFX.thud():n===4?SFX.whoosh():SFX.pop(n+1)};ENTER.sRoad=s=>{road.set(Math.max(stepOf(s),0));road.start()};LEAVE.push(()=>road.stop());

/* mayor: reveal cells */
document.addEventListener('click',e=>{if(editing())return;const c=e.target.closest('.mc');if(c){c.classList.toggle('on');SFX.pop(3)}});

/* ---------- park area per person ---------- */
function drawSp(svg,n){svg.innerHTML='';const g=el('g',{},svg),u=80;
  const sq=(x,m,c,lab,show)=>{const a=Math.sqrt(m)*u;if(!show)return;el('rect',{x,y:340-a,width:a,height:a,rx:6,fill:c,class:'grow-s'},g);
    txt(g,x+a/2,340-a/2+10,m+' m²',{class:'st1 w','text-anchor':'middle'});txt(g,x+a/2,372,lab,{class:'st2','text-anchor':'middle'})};
  sq(60,2,'#E2622D','Hà Nội (nội thành)',n>=1||n===0);sq(330,8,'#18794E','Singapore',n>=2);
  if(n>=3)txt(g,320,40,'Gấp khoảng 4 lần',{class:'st1','text-anchor':'middle'})}
STEP.sSpace=(s,n)=>{drawSp($('#spSvg'),n);SFX.pop(n+1)};ENTER.sSpace=s=>drawSp($('#spSvg'),stepOf(s));

/* ================= the lesson as one building journey: blueprint → foundation (axis-1 knowledge) → bricks (meeting) → build each prompt's house ================= */
const AXC=['#1F5FD6','#8E3FB0','#18794E','#C25E0C','#B42318','#0E7490'];
const AXN=['Chính phủ & ngân sách','Công nghệ & lao động','Môi trường','Giáo dục & con người','Xã hội & sức khỏe','Văn hóa & toàn cầu hóa'];
/* small house that fills in stop by stop: 1 blueprint, 2 + foundation, 3 + bricks, 4 + frame and roof */
const miniHouse=k=>{const on=(i,c)=>k>=i?c:'none',ln=k>=4?'#8A5A34':'#8FB2F5',da=k>=4?'':' stroke-dasharray="4 3"';
  return `<svg viewBox="0 0 64 54" aria-hidden="true"><path d="M6 22L32 4L58 22z" fill="${on(4,'#E2622D')}" stroke="${k>=4?'#16213A':'#8FB2F5'}" stroke-width="2.5" stroke-linejoin="round"${da}/>
  <path d="M10 22v22M54 22v22M32 22v22M10 33h44" stroke="${ln}" stroke-width="2.5" fill="none"${da}/>
  ${k>=3?[0,1,2,3].map(i=>`<rect x="${12+(i%2)*21}" y="${24+Math.floor(i/2)*11}" width="18" height="7" rx="1.5" fill="${AXC[i]}"/>`).join(''):''}
  <rect x="4" y="44" width="56" height="8" rx="2" fill="${on(2,'#16213A')}" stroke="${k>=2?'#16213A':'#8FB2F5'}" stroke-width="2"${k>=2?'':' stroke-dasharray="4 3"'}/></svg>`};
const STOPS=[['Bản vẽ','Móng · tầng · gạch · mái'],['Đổ móng','Kiến thức trục 1 + từ vựng'],['Làm gạch','Phiên họp → ý'],['Xây nhà & viết','Đề 1 · Đề 2 → bài mẫu']];
const SUBS=['Thuế & ngân sách','Hàng hóa công','Hạ tầng','Văn hóa'];
const rmap=(at,sub,reveal)=>`<div class="rmap">${STOPS.map((s,i)=>`<div class="rst${i+1<at?' dn':''}${i+1===at?' cur':''}"${reveal?` data-s="${i+1}"`:''}>
  <span class="rmh">${miniHouse(i+1)}</span><b><i>${i+1}</i>${s[0]}</b><span class="rds">${s[1]}</span>
  ${i===1?`<span class="rsub">${SUBS.map((x,j)=>`<em class="${sub===j+1?'on':''}">${x}</em>`).join('')}</span>`:''}</div>`).join('<span class="rarr"></span>')}</div>`;
const DIV={m1:[1,0,'Biết một bài WT2 gồm móng, tầng, gạch, mái, và mỗi kiến thức sẽ đặt vào đâu',['Đề 1','Đề 2','Đề 3']],
 m2:[2,1,'Số liệu, ví dụ thật về thuế và ngân sách: ai trả, trả bao nhiêu, chi vào đâu',['Đề 2 · Thuế','Đề 1 · ai chi tiền?']],
 m3:[2,2,'Trả lời tầng ③ của khung: nhà nước hay tư nhân nên làm?',['Đề 1','Đề 2']],
 m4:[2,3,'Ví dụ metro, đường sá cho cả ba tầng của Đề 1',['Đề 1 · Metro']],
 m5:[2,4,'Ví dụ bảo tàng, công viên, nhà hát cho phiên họp',['Nghị quyết 1 · 5','Đề về văn hóa']],
 m6:[3,0,'Biến kiến thức thành ý: đại biểu ủng hộ, đại biểu phản biện, em chốt',['Đề 1','Đề 2']],
 m7:[4,0,'Chọn trục làm móng, dựng tầng, đặt gạch, lợp mái; rồi viết theo hướng phản biện',['Đề 1','Đề 2']]};
Object.entries(DIV).forEach(([id,d])=>{const s=$('#'+id);if(!s)return;s.classList.add('road');
  $('.mod',s).textContent=`Chặng ${d[0]} · ${STOPS[d[0]-1][0]}`;
  s.insertAdjacentHTML('beforeend',`${rmap(d[0],d[1])}<div class="rwhy"><span class="lab">Học để làm gì?</span><p>${d[2]}</p><span class="ruse">Dùng cho ${d[3].map(u=>`<em>${u}</em>`).join('')}</span></div>`)});
$('#sMap .rmapw').innerHTML=rmap(0,0,true);
/* every content slide says where it sits on the journey and which prompt it serves */
const WHERE={sHouse:[1,'cả 3 đề'],sAxes:[1,'cả 3 đề'],sFrames:[1,'cả 3 đề'],sLens:[1,'cả 3 đề'],
 sLead:[2,'Đề 2'],sTax:[2,'Đề 2'],sPIT:[2,'Đề 2'],sUses:[2,'Đề 2'],sBudget:[2,'Đề 1 · Đề 2'],sOpp:[2,'Đề 1 · Đề 2'],
 sLamp:[2,'Đề 2 · tầng ③'],sState:[2,'Đề 1 · Đề 2 · tầng ③'],sMetro:[2,'Đề 1'],sRoad:[2,'Đề 1'],sMayor:[2,'Đề 1'],
 sSpace:[2,'Nghị quyết 1 · 5'],sFree:[2,'Nghị quyết 1'],sRenov:[2,'Nghị quyết 5'],sIdeas:[3,'Đề 1 · Đề 2'],
 sHouseA:[4,'Đề 1'],sApply:[4,'Đề 1'],sOutA:[4,'Đề 1'],sWrite:[4,'Đề 1'],sHouseB:[4,'Đề 2'],sRebut:[4,'Đề 2'],sOutB:[4,'Đề 2'],sWriteB:[4,'Đề 2'],sSample:[4,'Đề 2']};
const whereChip=id=>{const w=WHERE[id];return w?`<span class="where"><span class="wmh">${miniHouse(w[0])}</span><span><b>${STOPS[w[0]-1][0]}</b>→ ${w[1]}</span></span>`:''};

/* ================= P1 · the essay as a house: foundation = 6 axes, frame = thinking frame, bricks = lenses, roof = opinion ================= */
(()=>{const svg=$('#houseSvg');
  svg.innerHTML=`<g class="hfound" data-s="1">${[0,1,2,3,4,5].map(i=>`<g><rect x="${66+i*79}" y="352" width="73" height="46" rx="6" fill="${AXC[i]}"/><text x="${102+i*79}" y="383" text-anchor="middle" class="st1 w">${i+1}</text></g>`).join('')}<path d="M40 400h520" stroke="#16213A" stroke-width="5"/></g>
  <g class="hframe" data-s="2"><path d="M90 350V130M510 350V130M300 350V130M90 350H510M90 277H510M90 204H510M90 131H510" stroke="#8A5A34" stroke-width="9" stroke-linecap="round" fill="none"/></g>
  <g class="hbricks" data-s="4">${[0,1,2].map(f=>[0,1].map(h=>[0,1].map(r=>[0,1,2].map(k=>{const x=98+h*210+k*66+(r?16:0),y=139+f*73+r*31;return `<rect class="hb" style="animation-delay:${(f*12+h*6+r*3+k)*.03}s" x="${x}" y="${y}" width="${r&&k===2?44:60}" height="26" rx="3" fill="${AXC[(f+h+r+k)%6]}" opacity=".6"/>`}).join('')).join('')).join('')).join('')}</g>
  <g class="hroof" data-s="5"><path d="M60 132L300 22L540 132z" fill="#E2622D" stroke="#16213A" stroke-width="5" stroke-linejoin="round"/><text x="300" y="104" text-anchor="middle" class="st1 w">Quan điểm cá nhân</text></g>
  <g class="hfl" data-s="3">${['① Ai hưởng lợi?','② Ai trả tiền?','③ Nhà nước hay tư nhân?'].map((t,i)=>`<g><rect x="170" y="${300-i*73-14}" width="260" height="34" rx="17" fill="#fff" stroke="#16213A" stroke-width="3"/><text x="300" y="${300-i*73+9}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}</g>`})();
STEP.sHouse=(s,n)=>{n===5?SFX.chime():n===4?SFX.zip():n?SFX.thud():SFX.tick()};

/* each prompt has its own frame and stands on only 1–2 axes */
const FR=[['metro','Đề 1 · Metro hay mở rộng đường?','Discuss both views',['Metro có lợi cho ai?','Ai chi tiền?','Nhà nước hay tư nhân làm?'],[1,3]],
 ['salary','Đề 2 · Giữ hết tiền, không đóng thuế?','Agree / Disagree',['Thuế có lợi cho ai?','Ai đóng nhiều nhất?','Không thuế, tư nhân lo được?'],[1,5]],
 ['oldphone','Đề 3 · Dạy máy tính cho người 65 tuổi?','Agree / Disagree',['Lớp học có lợi cho ai?','Ai chi tiền?','Nhà mạng, ngân hàng dạy được?'],[1,2]]];
$('#sFrames .frames').innerHTML=FR.map((f,i)=>`<div class="fhouse" data-s="${i+1}"><div class="froof"><span class="mg" data-mg="${f[0]}"></span><b>${f[1]}</b><em>${f[2]}</em></div>
  <div class="ffl">${f[3].map((q,k)=>`<span><i>${k+1}</i>${q}</span>`).join('')}</div><div class="ffound">${[1,2,3,4,5,6].map(a=>`<i class="${f[4].includes(a)?'on':''}">${a}</i>`).join('')}<small>trục nền</small></div></div>`).join('');

/* ================= P6 · Ideas Bank as a real council session, seen from the chair:
   the motion on the screen ahead, delegates seated below raise a hand and speak, the chair sides with A, B or both;
   the answer is the Ideas Bank sentence from the source lesson plan ================= */
const SRC={
 goods:['Hàng hóa công','Taxes pay for <span class="vb">public goods</span> that private companies have no incentive to provide, such as street lighting, rural roads and national defence.'],
 fair:['Giảm bất bình đẳng','<span class="vb">Progressive taxation</span> means the rich contribute more, so that poorer families can still access free education and healthcare.'],
 metro:['Đầu tư dài hạn','A metro line is expensive to build, but it serves millions of passengers for decades and reduces congestion and air pollution.'],
 habit:['Thuế đổi hành vi','A tax on cigarettes or sugary drinks discourages unhealthy habits and raises money for the health system at the same time.'],
 culture:['Văn hóa và không gian công cộng','Museums, public art and parks strengthen national identity, attract tourists and give residents free places to relax and meet.'],
 cost:['Chi phí cơ hội','Every budget is limited, so money spent on prestige projects such as statues or stadiums is money not spent on hospitals or schools.'],
 free:['Tự do cá nhân','Too much <span class="vb">state intervention</span> restricts <span class="vb">personal freedom</span>; adults should make their own choices as long as they do not harm others.'],
 renov:['Cải tạo thay vì xây mới','Renovating existing buildings is usually cheaper and more sustainable than building new ones, and it preserves a city\'s heritage.'],
 priv:['Vai trò của tư nhân','Private companies may run some services more efficiently because competition pushes them to cut costs; the government\'s role is to regulate, not to run everything.'],
 notax:['Nếu không có thuế','Without taxes, only people who could afford them would have access to basic services, which would widen the gap between rich and poor.']};
/* six delegates in the hall, drawn as motion-graphic people (real photos only on the motion screen):
   id, name, look [skin, hair colour, hair style, top colour, extra] */
const SEATS=[['vh','Sở Văn hóa',['#F3C9A4','#2B1E16','long','#7B3FA0','scarf']],['tc','Sở Tài chính',['#E9B98F','#1E1A17','short','#1F2F57','tie glasses']],
 ['gt','Sở Giao thông',['#D9A47A','#1E1A17','cap','#2E6DB4','badge']],['yt','Sở Y tế',['#F3C9A4','#3A2A20','bun','#F4F6FA','coat']],
 ['dn','Doanh nghiệp',['#EDBE95','#2A2522','slick','#555C66','tiegold']],['ct','Cử tri',['#C98E63','#5A4A3E','non','#8B5A2B','']]];
const person=([skin,hc,hs,top,ex])=>{
  const hair={long:`<path d="M43 52Q41 31 60 31Q79 31 77 52L79 72H70L72 47Q60 40 48 47L50 72H41Z" fill="${hc}"/>`,
    short:`<path d="M45 49Q44 32 60 32Q76 32 75 49Q71 40 60 40Q49 40 45 49Z" fill="${hc}"/>`,
    slick:`<path d="M45 48Q44 31 62 32Q77 33 75 48Q70 37 56 41Q49 42 45 48Z" fill="${hc}"/>`,
    bun:`<circle cx="60" cy="31" r="6" fill="${hc}"/><path d="M45 49Q44 33 60 33Q76 33 75 49Q71 41 60 41Q49 41 45 49Z" fill="${hc}"/>`,
    cap:`<path d="M44 44Q45 30 60 30Q75 30 76 44Z" fill="#16335E"/><path d="M42 44H84Q84 48 78 48H44Z" fill="#0F2442"/><circle cx="60" cy="38" r="2.6" fill="#F2B84B"/>`,
    non:`<path d="M60 22L86 46Q60 52 34 46Z" fill="#E8D29A" stroke="#B89A55" stroke-width="1.5"/><path d="M60 22L50 47M60 22L70 47M60 22L42 46M60 22L78 46" stroke="#C9AE6E" stroke-width="1"/><path d="M47 47Q49 62 54 64M73 47Q71 62 66 64" stroke="#8A6A3A" stroke-width="1" fill="none"/>`}[hs];
  const tie=/tiegold/.test(ex)?'#E0A526':'#C0392B';
  const extra=(/tie/.test(ex)?`<path d="M56 72L60 76L64 72L61 79L63 96L60 99L57 96L59 79Z" fill="${tie}"/><path d="M52 71L60 77L68 71" fill="none" stroke="#fff" stroke-width="3"/>`:'')+
    (/scarf/.test(ex)?`<path d="M50 70Q60 79 70 70L72 74Q60 85 48 74Z" fill="#F2B84B"/><path d="M64 77L67 92L62 92Z" fill="#F2B84B"/>`:'')+
    (/coat/.test(ex)?`<path d="M54 71L60 90L66 71" fill="#9FC3E8"/><path d="M60 90V112" stroke="#D5DBE6" stroke-width="1.5"/><path d="M52 74Q50 92 58 96M68 74Q70 92 62 96" fill="none" stroke="#2A3346" stroke-width="2"/><circle cx="60" cy="97" r="3" fill="#8C96AA"/>`:'')+
    (/badge/.test(ex)?`<rect x="66" y="80" width="9" height="7" rx="1.5" fill="#F2B84B"/><path d="M53 71L60 78L67 71" fill="none" stroke="#1C4F8C" stroke-width="3"/>`:'')+
    (ex===''?`<path d="M54 71Q60 76 66 71" fill="none" stroke="#6E4520" stroke-width="2.5"/>`:'');
  const glasses=/glasses/.test(ex)?`<g fill="none" stroke="#16213A" stroke-width="1.6"><circle cx="54" cy="51" r="4"/><circle cx="66" cy="51" r="4"/><path d="M58 51H62"/></g>`:'';
  return `<svg class="pfig" viewBox="0 0 120 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <rect x="31" y="34" width="58" height="72" rx="12" fill="#4A2F22"/><rect x="35" y="38" width="50" height="60" rx="9" fill="#5E3B2A"/>
  <g class="dpp"><g class="arm"><path d="M80 76L93 30" stroke="${top}" stroke-width="10" stroke-linecap="round"/><path d="M80 76L93 30" stroke="#16213A" stroke-opacity=".18" stroke-width="10" stroke-linecap="round"/>
    <path d="M88 22q0-5 3-5v9-12q0-3 2.5-3t2.5 3v11-9q0-3 2.5-3t2.5 3v13q0 7-6 9h-4q-4-2-4-8z" fill="${skin}" stroke="#16213A" stroke-width="1.4"/></g>
   <path d="M34 120Q34 74 60 71Q86 74 86 120Z" fill="${top}"/><path d="M34 120Q34 74 60 71Q86 74 86 120Z" fill="none" stroke="#16213A" stroke-opacity=".25" stroke-width="1.5"/>
   <rect x="55" y="62" width="10" height="11" fill="${skin}"/>${extra}
   <g class="hd"><circle cx="60" cy="51" r="15" fill="${skin}"/><circle cx="45.5" cy="53" r="3" fill="${skin}"/><circle cx="74.5" cy="53" r="3" fill="${skin}"/>
    <circle cx="54.5" cy="51" r="1.8" fill="#16213A"/><circle cx="65.5" cy="51" r="1.8" fill="#16213A"/>${glasses}
    <ellipse class="mouth" cx="60" cy="58.5" rx="3.2" ry="1.1" fill="#7A2E24"/>${hair}</g></g>
  <path d="M42 100L36 80" stroke="#2A3346" stroke-width="2.4" stroke-linecap="round"/><circle class="micl" cx="35.5" cy="78" r="3.2" fill="#4A5568"/>
  <rect x="-300" y="99" width="720" height="40" fill="#7A4E2D"/><rect x="-300" y="96" width="720" height="5" fill="#A0703F"/><rect x="-300" y="101" width="720" height="2" fill="#5B3A22"/></svg>`};
const SEATN=Object.fromEntries(SEATS.map(s=>[s[0],s[1]]));
/* motion: photo, question, speaker A [seat, view, keywords], speaker B, answer 'A'|'B'|'AB', why, source keys, which prompt it serves */
const MOT=[
 ['museum.jpg','Chi 2.300 tỷ xây một bảo tàng mới?',['vh','Bảo tàng giữ bản sắc, hút du khách, cho dân chỗ thư giãn',['national identity','attract tourists']],['tc','Ngân sách có hạn: số tiền đó là trường học, bệnh viện',['limited budget','opportunity cost']],
  'B','Tiền có hạn: ưu tiên trường, viện trước công trình "làm đẹp"',['cost'],'Kho gạch · đề văn hóa'],
 ['metro.jpg','Xây metro bằng tiền ngân sách?',['gt','Đắt nhưng chở hàng triệu người, dùng hàng chục năm',['long-term investment','ease traffic congestion']],['dn','Giao tư nhân: cạnh tranh nên vận hành rẻ, hiệu quả',['competition','efficient']],
  'AB','Nhà nước bỏ vốn xây (lợi lâu dài), tư nhân vận hành, nhà nước giám sát',['metro','priv'],'Gạch cho Đề 1'],
 ['coke.jpg','Đánh thuế nước ngọt có đường?',['yt','Người dân uống ít đi, có thêm tiền cho y tế',['impose a tax on','tax revenue']],['ct','Người lớn có quyền tự chọn đồ uống',['personal freedom','state intervention']],
  'A','Thuế không cấm ai: người lớn vẫn được chọn, chỉ là thói quen xấu đắt hơn',['habit'],'Gạch cho Đề 2'],
 ['hospital.jpg','Bỏ thuế thu nhập, để dân giữ hết tiền?',['ct','Tiền tôi làm ra, tôi muốn giữ hết',['keep all the money','hard work']],['tc','Không thuế thì chỉ người giàu có trường, có viện',['basic services','progressive taxation']],
  'B','Thuế lũy tiến giữ dịch vụ cơ bản cho cả người nghèo',['notax','fair'],'Gạch cho Đề 2'],
 ['opera.jpg','Phá nhà hát cũ, xây nhà hát mới hiện đại?',['dn','Nhà hát mới rộng hơn, hiện đại hơn',['modern','more seats']],['vh','Trùng tu rẻ hơn, bền vững, giữ di sản',['renovate / restore','heritage']],
  'B','Cải tạo rẻ hơn, bền vững hơn và giữ được di sản',['renov'],'Kho gạch · đề văn hóa'],
 ['ruralroad.jpg','Giao tư nhân làm đèn đường, đường làng rồi thu phí?',['dn','Tư nhân làm nhanh, rẻ hơn nhà nước',['efficient','cut costs']],['gt','Không thu phí được từng người đi qua: tư nhân sẽ không làm',['public goods','no incentive']],
  'B','Đèn đường, đường làng là hàng hóa công: nhà nước phải trả',['goods'],'Gạch cho Đề 2']];
const PICK={A:'Đồng tình A',B:'Đồng tình B',AB:'Kết hợp cả hai'};
(()=>{const s=$('#sIdeas');s.dataset.steps=MOT.length*5;
  const bub=(d,side)=>`<div class="spk ${side}"><span class="sptag">${side==='A'?'A':'B'} · ${SEATN[d[0]]}</span><p class="dv">${d[1]}</p><div class="idk">${d[2].map(k=>`<span>${k}</span>`).join('')}</div></div>`;
  s.innerHTML=`<div class="hdr"><h2>Phiên họp Hội đồng thành phố</h2><div class="idots">${MOT.map((m,i)=>`<i data-i="${i+1}"></i>`).join('')}</div></div>
  <div class="hall">
   <div class="screen">${MOT.map((m,i)=>`<div class="scr" data-i="${i+1}"><img src="${m[0]}" alt=""><div><span class="lab">Tờ trình ${i+1} / ${MOT.length}</span><p class="mq2">${m[1]}</p></div><span class="mfor${m[7].startsWith('Gạch')?' hot':''}">${m[7]}</span></div>`).join('')}</div>
   <div class="floor"><div class="dans">${MOT.map((m,i)=>`<div class="ans" data-i="${i+1}"><p class="av"><b>Chốt: ${PICK[m[4]]}</b> · ${m[5]}</p>${m[6].map(k=>`<p class="asrc"><span class="lab">Tài liệu gốc · ${SRC[k][0]}</span>${SRC[k][1]}</p>`).join('')}</div>`).join('')}</div>
    ${MOT.map((m,i)=>`<div class="spks" data-i="${i+1}">${bub(m[2],'A')}${bub(m[3],'B')}</div>`).join('')}
    <div class="seats">${SEATS.map(x=>`<div class="seat" data-seat="${x[0]}">${person(x[2])}<span class="spl">${x[1]}</span><em class="sab"></em></div>`).join('')}</div></div>
   <div class="desk"><span class="mg" data-mg="chair"></span>
    <div class="dask"><span class="lab">Chủ tịch thành phố (em)</span><p class="dq">Nghe xong hai bên, em đồng tình với ai?</p>
     <div class="vbtn">${['A','B','AB'].map(k=>`<button class="vote" data-v="${k}">${PICK[k]}</button>`).join('')}</div></div>
   </div>
  </div>`;
  s.addEventListener('click',e=>{const b=e.target.closest('.vote');if(!b||editing())return;const i=+s.dataset.mi;if(!i)return;
    $$('.vote',s).forEach(x=>x.classList.remove('me'));b.classList.add('me');s.dataset.vote=b.dataset.v;
    const ok=b.dataset.v===MOT[i-1][4];b.classList.add(ok?'ok':'no');ok?SFX.ding():SFX.thud()})})();
STEP.sIdeas=(s,n)=>{const i=Math.max(1,Math.ceil(n/5)),k=n?((n-1)%5)+1:0,M=MOT[i-1];s.dataset.mi=i;
  const on=(sel,f)=>$$(sel,s).forEach(x=>{const j=+x.dataset.i;x.classList.toggle('in',j===i);x.classList.toggle('gone',j<i);f&&f(x,j)});
  on('.scr');on('.ans');on('.spks',(x,j)=>{x.classList.toggle('ka',j===i&&k>=2);x.classList.toggle('kb',j===i&&k>=3)});
  $$('.seat',s).forEach(x=>{const id=x.dataset.seat,a=M[2][0]===id,b=M[3][0]===id;
    x.classList.toggle('upA',a&&k>=2);x.classList.toggle('upB',b&&k>=3);x.classList.toggle('talk',(a&&k===2)||(b&&k===3));$('.sab',x).textContent=a&&k>=2?'A':b&&k>=3?'B':''});
  s.classList.toggle('kvote',k>=4);s.classList.toggle('kreveal',k>=5);
  if(k<4){$$('.vote',s).forEach(x=>x.classList.remove('me','ok','no'))}
  $$('.vote',s).forEach(x=>x.classList.toggle('right',k>=5&&x.dataset.v===M[4]));
  $$('.idots i',s).forEach(d=>{const j=+d.dataset.i;d.classList.toggle('dn',j<i||(j===i&&k===5));d.classList.toggle('cur',j===i)});
  k===5?SFX.chime():k===1?SFX.thud():k===4?SFX.tick():n?SFX.pop(k+1):SFX.tick()};

/* ================= P7 · build each prompt's house: pick 1–2 axes as the foundation, raise the frame, lay idea bricks, roof = opinion ================= */
const HOUSE={
 A:{h:'Đề 1 · Metro hay mở rộng đường?',type:'Discuss both views + opinion',en:'Some people think cities should build <b>metro lines</b> to reduce traffic, while others prefer <b>widening roads</b>. Discuss both views and give your opinion.',
  ax:[1,3],side:['Metro','Mở rộng đường'],q:['Có lợi cho ai?','Ai chi tiền?','Nhà nước hay tư nhân chịu trách nhiệm?'],
  b:[[1,0,1,'Triệu người đi làm, dùng hàng chục năm'],[1,0,3,'Ít khói bụi hơn hàng nghìn xe máy'],[1,1,1,'Người đi ô tô: nhanh nhưng ngắn hạn'],[1,1,1,'Xe tải, nông thôn vẫn cần đường'],
   [2,0,1,'Ngân sách: rất đắt, Cát Linh ≈ 18.000 tỷ'],[2,1,1,'Rẻ hơn; người đi đường trả phí BOT'],
   [3,0,1,'Nhà nước: tư nhân khó hoàn vốn'],[3,1,1,'Tư nhân làm được (BOT)']],
  roof:'Ưu tiên metro; vẫn mở rộng đường ở nơi cần'},
 B:{h:'Đề 2 · Giữ hết tiền, không đóng thuế?',type:'Agree / Disagree',en:'People should be allowed to <b>keep all the money they earn</b> and should not have to pay tax. Do you agree or disagree?',
  ax:[1,5],side:['Không đóng thuế','Đóng thuế'],q:['Thuế có lợi cho ai?','Ai đóng nhiều nhất?','Không thuế, tư nhân lo được không?'],
  b:[[1,0,1,'Người thu nhập cao giữ nhiều nhất'],[1,1,1,'Cả xã hội: đường, đèn, trường công'],[1,1,5,'Miễn học phí, BHYT cho hộ nghèo'],
   [2,0,1,'Thuế có lúc bị lãng phí'],[2,1,1,'Người giàu đóng nhiều hơn (lũy tiến)'],
   [3,0,5,'Mỗi người tự trả trường tư, viện tư'],[3,1,1,'Tư nhân không làm đèn đường']],
  roof:'Không đồng ý: cần thuế, nhưng phải chi minh bạch'}};
const BSTEPS=['Móng: chọn 1–2 trục','Tầng: khung tư duy (3 câu hỏi)','Gạch: ý từ các lăng kính','Mái: quan điểm cá nhân'];
$$('.slide.bhouse').forEach(s=>{const D=HOUSE[s.dataset.task],N=D.b.length,roofS=4+N;s.dataset.steps=roofS;
  const cell=(f,side)=>D.b.map((x,k)=>[x,k]).filter(([x])=>x[0]===f&&x[1]===side).map(([x,k])=>`<span class="bk" data-s="${4+k}" style="--ac:${AXC[x[2]-1]}"><i>${x[2]}</i><span>${esc(x[3])}</span></span>`).join('');
  s.innerHTML=`<div class="hdr"><h2>${D.h}</h2><div class="timer sm2" data-sec="300" data-label="Nhóm"></div></div>
  <div class="bh">
   <div class="bhl"><div class="bprompt"><span class="lab">${D.type}</span><p>${D.en}</p></div>
    <ol class="bsteps">${BSTEPS.map((t,i)=>`<li data-k="${i+1}"><i>${i+1}</i>${t}</li>`).join('')}</ol></div>
   <div class="bhr">
    <div class="broof"><div class="brin"><span class="lab">Mái · quan điểm</span><p class="rq">?</p><p class="ra">${esc(D.roof)}</p></div></div>
    <div class="bbody">
     <span class="bcorner"></span><span class="bside L">${D.side[0]}</span><span class="bside R">${D.side[1]}</span>
     ${[3,2,1].map(f=>`<span class="bq"><i>${f}</i>${D.q[f-1]}</span><div class="bcell L">${cell(f,0)}</div><div class="bcell R">${cell(f,1)}</div>`).join('')}
    </div>
    <div class="bfound">${AXN.map((a,i)=>`<span class="bax${D.ax.includes(i+1)?' pick':''}" style="--ac:${AXC[i]}"><i>${i+1}</i>${a}</span>`).join('')}</div>
   </div>
  </div>`;
  STEP[s.id]=(s,n)=>{const ph=n===0?0:n===1?1:n===2?1:n<roofS?3:4;
    s.classList.toggle('f1',n>=1);s.classList.toggle('f2',n>=2);s.classList.toggle('f3',n>=3);s.classList.toggle('f4',n>=roofS);
    $$('.bsteps li',s).forEach(l=>{const k=+l.dataset.k,cur=n===1||n===2?1:n===3?2:n>3&&n<roofS?3:n>=roofS?4:0;l.classList.toggle('cur',k===cur);l.classList.toggle('dn',k<cur)});
    n===roofS?SFX.cheer():n===3?SFX.whoosh():n===2?SFX.ding():n===1?SFX.thud():n?SFX.pop((n%6)+1):SFX.tick()}});

/* the "where am I" chip goes into every content slide's header */
slides.forEach(s=>{const h=$('.hdr',s);if(h&&WHERE[s.id])h.insertAdjacentHTML('beforeend',whereChip(s.id))});

/* ================= Vocab Bank tracker: how many of the 24 terms the class has opened ================= */
const SEEN=new Set();const vbc=document.createElement('button');vbc.className='ebtn vbc';vbc.title='Từ vựng Vocab Bank đã mở';
const paintVB=()=>{vbc.textContent=`Vocab ${SEEN.size}/${Object.keys(VM).length}`;vbc.title=[...SEEN].join(' · ')||'Chưa mở từ nào'};paintVB();
const syncVB=()=>setTimeout(()=>{const n=SEEN.size;$$('.vt.show').forEach(t=>{const k=(t.dataset.en||'').toLowerCase();if(VM[k])SEEN.add(k)});if(SEEN.size>n){paintVB();vbc.classList.remove('bump');void vbc.offsetWidth;vbc.classList.add('bump')}},0);
document.addEventListener('click',syncVB);document.addEventListener('keydown',syncVB);
vbc.onclick=()=>{const all=$$('.vt',slides[cur]).filter(x=>x.offsetParent);all.forEach(x=>{x.classList.add('show');const k=x.dataset.en.toLowerCase();if(VM[k])SEEN.add(k)});paintVB();if(all.length)SFX.whoosh()};

/* ---------- "tree → one body paragraph": each part of the tree gives one sentence ---------- */
const AP=[['br','Cột · phía Metro','Lập trường của phía này','Câu chủ đề','Metro is a better long-term investment.'],
 ['q1','Tầng ① · Có lợi cho ai?','Gạch tầng ①','Lợi ích + giải thích','A train carries 1,000 people…'],
 ['q2','Tầng ② · Ai chi tiền?','Gạch tầng ②','Chi phí: vẫn đáng?','Although it cost 18,000 billion dong…'],
 ['q3','Tầng ③ · Nhà nước hay tư nhân?','Gạch tầng ③','Ai nên làm','Private firms won’t, so the state must.'],
 ['ln','Gạch trục 3','Môi trường','Ý mở rộng + ví dụ VN','It also cuts exhaust fumes…']];
$('#sApply .apw').innerHTML=`<div class="aph"><span>Phần của ngôi nhà</span><span></span><span>Vai trò câu</span><span>Đề 1 · Metro</span></div>`+
 AP.map((a,i)=>`<div class="apr ${a[0]}" data-s="${i+1}"><span class="apt"><b>${a[1]}</b><em>${a[2]}</em></span><span class="apa"></span><span class="apv">${a[3]}</span><span class="aps">${esc(a[4])}</span></div>`).join('')+
 `<div class="apend" data-s="6"><p class="big">Khung = <b>hướng + thứ tự câu</b> · gạch = <b>nội dung</b> · mái = <b>quan điểm</b></p></div>`;

/* guided writing, each sentence built from one part of the tree */
const WR={
 A:{tree:'Cột Metro',mg:'metro',S:[
  ['Câu chủ đề','br','Cột Metro','On the other hand, I believe that … is a better …','On the other hand, I believe that building metro lines is a better <span class="vb">long-term investment</span> for large cities.'],
  ['Tầng ①','q1','Triệu người đi làm, dùng hàng chục năm','A single train can carry …, so …','A single train can carry around a thousand passengers, so millions of commuters can benefit from it for decades.'],
  ['Tầng ②','q2','Rất đắt: Cát Linh ≈ 18.000 tỷ','Although …, it is … rather than …','Although the Cat Linh – Ha Dong line cost about 18,000 billion dong, it is a long-term investment rather than a waste of <span class="vb">taxpayers\' money</span>.'],
  ['Tầng ③','q3','Nhà nước: tư nhân khó hoàn vốn','Private companies are unlikely to …, so …','Private companies are unlikely to fund such projects because profits take decades, so the state has to lead.'],
  ['Gạch trục 3','ln','Ít khói bụi hơn hàng nghìn xe máy','In addition, …, which …','In addition, metro systems produce far less exhaust than thousands of motorbikes, which helps to reduce air pollution.']]},
 B:{tree:'Thân bài 1 · phản đề → phản bác',mg:'salary',S:[
  ['Mở phản đề','ph','Gạch cột "Không đóng thuế": tự làm ra, thuế bị lãng phí','Admittedly, … may feel that …, especially when …','Admittedly, people who work hard may feel that they deserve to keep every dong they earn, especially when some <span class="vb">taxpayers\' money</span> is wasted on unnecessary projects.'],
  ['Phản bác','rb','Lãng phí → chữa bằng kiểm soát chi, không phải bỏ thuế','However, this argument overlooks the fact that …, not …','However, this argument overlooks the fact that the answer to waste is better control of <span class="vb">public spending</span>, not the end of taxation.'],
  ['Phản bác · cách làm','rb','Công khai ngân sách','Governments can …, so that …','Governments can publish their budgets, so that citizens can see exactly how <span class="vb">tax revenue</span> is used.'],
  ['Phản bác · thêm lý do','rb','Người giàu cũng dùng đường, điện, an ninh','Moreover, even … still rely on …','Moreover, even those who earn the most still rely on roads, electricity and a safe environment, all of which are paid for by taxes.'],
  ['Câu chốt','ck','Lý do "giữ tiền" không đủ mạnh','Therefore, … is not a strong enough reason to …','Therefore, the wish to keep all of one\'s income is not a strong enough reason to abolish tax.']]}};
$$('.wslide').forEach(s=>{const D=WR[s.dataset.w],S=D.S;
  $('.wplan',s).innerHTML=`<div class="wtree"><span class="mg" data-mg="${D.mg}"></span><b>${D.tree}</b></div><ol class="wlist">${S.map(x=>`<li><span class="wsrc ${x[1]}">${x[0]}</span><span class="wleaf">${esc(x[2])}</span></li>`).join('')}</ol>`;
  $('.wmain',s).innerHTML=S.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${S.length}</span><div class="wfrom"><span class="wsrc ${x[1]}">${x[0]}</span><span class="wleaf">${esc(x[2])}</span></div><p class="hnt">${x[3]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[4]}</p></div>`).join('')+
   `<div class="ws all" data-k="5"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${S.map(x=>x[4]).join(' ')}</p></div></div></div>`;
  STEP[s.id]=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
    s.classList.toggle('full',n===5);if(n===5)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===5?SFX.chime():SFX.pop(n+1)}});
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});

/* ---------- uses of tax: one item, then who benefits / pays ---------- */
STEP.sUses=(s,n)=>{const f=Math.max(1,Math.ceil(n/2)),who=n>0&&n%2===0;
  $$('.uf',s).forEach(x=>{const k=+x.dataset.f;x.classList.toggle('in',k===f&&n>0);x.classList.toggle('gone',k<f);x.classList.toggle('shw',k===f&&who)});
  $$('.uprog i',s).forEach((d,i)=>{d.classList.toggle('cur',i+1===f&&n>0);d.classList.toggle('dn',i+1<f||(i+1===f&&who))});who?SFX.ding():n?SFX.pop(f+1):SFX.tick()};

/* ================= timers ================= */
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

fillMG(document);tagVB(document);

/* ================= teacher edit mode ================= */
const EDSEL='h1,h2,p,li,.lab,.ax b,.kh,.mc,.mq,.ft b,.rt b,.tcard b,.use b,figcaption,.lt b,.idv,.idk span,.leaf>span,.tpill,.brp,.troot2 b,.troot2 span,.fru b,.mq2,.dv,.dn2,.chot p,.ffl span,.froof b,.bk span,.bq,.ra,.bprompt p,.asrc,.av,.rwhy p,.spk .dv,.mq2,.essay p,.rbx p';
const SKIP=new Set(['sWrite','sWriteB']);
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(SKIP.has(s.id))return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer,.calc,.b2')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e})});
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)});tagVB(document)}
const DRAFT_KEY='wt2gov:draft';
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(PEND))}catch(e){}}
document.addEventListener('input',e=>{const el=e.target.closest('[data-ek]');if(!el)return;PEND[el.dataset.ek]=el.innerHTML;saveDraft();paintSave()});
const bar=$('#bar');
const bEdit=document.createElement('button');bEdit.className='ebtn';bEdit.textContent='✎ Sửa (E)';bEdit.title='Bật chế độ chỉnh sửa nội dung';
const bSave=document.createElement('button');bSave.className='ebtn';bSave.textContent='Lưu';
const bReset=document.createElement('button');bReset.className='ebtn';bReset.textContent='↺ Gốc slide này';
const msg=document.createElement('span');msg.id='edmsg';
[vbc,bEdit,bSave,bReset,msg].forEach(x=>bar.insertBefore(x,$('#help')));
bSave.hidden=bReset.hidden=true;$('#help').textContent='← → slide/bước · T tiếng Anh · E sửa';
function paintSave(){const n=Object.keys(PEND).length;bSave.textContent=n?`Lưu (${n})`:'Lưu';bSave.classList.toggle('on',!!n)}
function say(t){msg.textContent=t;clearTimeout(say._t);say._t=setTimeout(()=>msg.textContent='',6000)}
function toggleEdit(){const on=document.body.classList.toggle('editing');bEdit.classList.toggle('on',on);bSave.hidden=bReset.hidden=!on;
  Object.values(BYK).forEach(el=>{el.contentEditable=on?'true':'false'});
  say(on?'Bấm vào chữ để sửa. Bấm ra ngoài rồi dùng ← → để chuyển bước.':'')}
bEdit.onclick=toggleEdit;
bReset.onclick=()=>{const s=slides[cur];Object.values(BYK).forEach(el=>{if(s.contains(el)){el.innerHTML=el._orig;PEND[el.dataset.ek]=null}});saveDraft();paintSave();say('Đã trả slide này về bản gốc. Bấm Lưu để áp dụng cho mọi người.')};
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
slides.forEach(s=>{if(+s.dataset.steps){s.dataset.step=0;generic(s,0);if(STEP[s.id]&&!ENTER[s.id]&&s.id!=='sAxes'&&s.id!=='sLens'&&!s.classList.contains('tree'))STEP[s.id](s,0)}});
STEP.sLens($('#sLens'),0);STEP.sIdeas($('#sIdeas'),0);STEP.sUses($('#sUses'),0);$$('.wslide').forEach(w=>STEP[w.id](w,0));
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
