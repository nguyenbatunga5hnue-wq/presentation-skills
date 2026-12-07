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

/* photo credits (Wikimedia Commons) */
const CR=window.CREDITS||{};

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

/* ================= read aloud + vocab highlights ================= */
let VOICE=null;function pickVoice(){const vs=speechSynthesis.getVoices();VOICE=vs.find(v=>/en-GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(t){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(' / ',' or '));u.lang='en-GB';if(VOICE)u.voice=VOICE;u.rate=.9;speechSynthesis.speak(u)}
function tagVB(root){$$('.vb',root).forEach(e=>{const v=VM[e.textContent.trim().toLowerCase()];if(v){e.dataset.vn=v[2];e.style.setProperty('--gc',VG[v[0]][1])}})}
document.addEventListener('click',e=>{if(editing())return;const v=e.target.closest('.vb');if(!v)return;
  e.stopPropagation();const on=!v.classList.contains('show');$$('.vb.show').forEach(x=>x.classList.remove('show'));v.classList.toggle('show',on);if(on){speak(v.textContent);SFX.tick()}},true);

/* ================= P1 · six axes ================= */
STEP.sAxes=(s,n)=>{s.classList.toggle('focus',n>=7);n>=7?SFX.chime():SFX.pop(n)};

/* six lenses on an unfamiliar prompt */
const LENS=[['Chính phủ & ngân sách','Ai trả tiền? Nhà nước nên chi, đánh thuế hay cấm gì?','Lệnh cấm = state intervention; tiền làm phố đi bộ, xe buýt thay thế lấy từ đâu?',1],
 ['Công nghệ & công việc','Công nghệ thay đổi chuyện này thế nào? Ảnh hưởng việc làm ra sao?','Xe điện, xe buýt điện thay xe xăng; người bán hàng, xe ôm có thể mất khách.',1],
 ['Môi trường & trách nhiệm','Có tác động môi trường không? Ai chịu trách nhiệm?','Ít khói bụi, ít tiếng ồn: không khí trong trung tâm sạch hơn.',1],
 ['Giáo dục & con người','Giáo dục giải quyết được gì? Mỗi người hạnh phúc hơn hay kém đi?','Ít ý ở lăng kính này.',0],
 ['Xã hội, gia đình & sức khỏe','Gia đình, sức khỏe, người yếu thế bị ảnh hưởng thế nào?','Người già, người khuyết tật đi lại khó hơn nếu thiếu xe buýt; đi bộ tốt cho sức khỏe.',1],
 ['Văn hóa & toàn cầu hóa','Bản sắc, truyền thống thay đổi ra sao? Nước giàu, nước nghèo khác gì?','Phố đi bộ Hồ Gươm: không gian văn hóa, hút du khách.',1]];
$('#sLens .lrows').innerHTML=LENS.map((l,i)=>`<div class="lr${l[3]?'':' weak'}" data-k="${i+1}"><i>${i+1}</i><div class="lq"><b>${l[0]}</b><span>${l[1]}</span></div><div class="li">${l[2]}</div></div>`).join('')+
 `<div class="lend">Thường <b>2–3 lăng kính</b> là đủ ý để viết.</div>`;
STEP.sLens=(s,n)=>{$$('.lr',s).forEach(r=>{const k=+r.dataset.k;r.classList.toggle('on',k<=n);r.classList.toggle('cur',k===n)});s.classList.toggle('done',n>=7);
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
STEP.sState=(s,n)=>{const L=[],R=[];if(n>=1)L.push('cạnh tranh','giá rẻ');if(n>=2)R.push('người nghèo, vùng xa','trợ giá xe buýt');if(n>=3)R.push('lệnh cấm');if(n>=4)L.push('tự do cá nhân');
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
STEP.sMetro=(s,n)=>{const f=MP[Math.max(1,n)],im=$('#metroImg');if(!im.src.endsWith(f)){im.classList.remove('swap');void im.offsetWidth;im.src=f;im.classList.add('swap');const c=$('#metroCr');c.dataset.cr=f;fillCr(c.parentNode)}SFX.pop(n+1)};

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

/* ================= P6 · vocab cards, matching, ideas ================= */
$$('.slide.vocab').forEach(s=>{const f=+s.dataset.from,set=V.slice(f,f+12);
  s.innerHTML=`<div class="hdr"><h2>Vocab Bank · ${s.dataset.h}</h2><div class="tools"><button class="b" data-act="flip-all">Lật tất cả</button></div></div>
  <div class="vgrid">${set.map(v=>`<div class="fc vc" style="--gc:${VG[v[0]][1]}" data-say="${esc(v[1])}"><div class="in2"><div class="f"><small>${VG[v[0]][0]}</small><b>${esc(v[1])}</b></div><div class="bk"><span><b class="fn">${esc(v[2])}</b><em>${esc(v[3])}</em></span></div></div></div>`).join('')}</div>`});

/* matching game: 8 random pairs */
function buildMatch(){const s=$('#sMatch'),pick=[...V].sort(()=>Math.random()-.5).slice(0,8),L=[...pick].sort(()=>Math.random()-.5),R=[...pick].sort(()=>Math.random()-.5);
  $('.mcol.l',s).innerHTML=L.map(v=>`<div class="mi" data-k="${esc(v[1])}">${esc(v[1])}</div>`).join('');
  $('.mcol.r',s).innerHTML=R.map(v=>`<div class="mi" data-k="${esc(v[1])}">${esc(v[2])}</div>`).join('');
  s._done=0;$('.mcount',s).textContent='Đã nối 0 / 8'}
buildMatch();
document.addEventListener('click',e=>{if(editing())return;const s=e.target.closest('#sMatch');if(!s)return;
  if(e.target.closest('[data-act="reshuffle"]')){buildMatch();SFX.whoosh();return}
  const m=e.target.closest('.mi');if(!m||m.classList.contains('ok'))return;
  const col=m.parentNode;$$('.mi.sel',col).forEach(x=>x!==m&&x.classList.remove('sel'));m.classList.toggle('sel');
  const a=$('.mcol.l .mi.sel',s),b=$('.mcol.r .mi.sel',s);if(!a||!b){SFX.tick();return}
  if(a.dataset.k===b.dataset.k){[a,b].forEach(x=>{x.classList.remove('sel');x.classList.add('ok')});s._done++;speak(a.dataset.k);
    $('.mcount',s).textContent=`Đã nối ${s._done} / 8`;s._done===8?SFX.cheer():SFX.ding()}
  else{[a,b].forEach(x=>{x.classList.remove('sel','bad');void x.offsetWidth;x.classList.add('bad')});SFX.buzz()}});

/* Ideas Bank on a balance */
const IDEAS=[
 ['L','hàng hóa công','Hàng hóa công','Taxes pay for <span class="vb">public goods</span> that private companies have no incentive to provide, such as street lighting, rural roads and national defence.'],
 ['R','chi phí cơ hội','Chi phí cơ hội','Every budget is limited, so money spent on prestige projects such as statues or stadiums is money not spent on hospitals or schools.'],
 ['L','giảm bất bình đẳng','Giảm bất bình đẳng','<span class="vb">progressive taxation</span> means the rich contribute more, so that poorer families can still access free education and healthcare.'],
 ['R','tự do cá nhân','Tự do cá nhân','Too much <span class="vb">state intervention</span> restricts <span class="vb">personal freedom</span>; adults should make their own choices as long as they do not harm others.'],
 ['L','đầu tư dài hạn','Đầu tư dài hạn','A metro line is expensive to build, but it serves millions of passengers for decades and reduces congestion and air pollution.'],
 ['R','cải tạo thay vì xây mới','Cải tạo thay vì xây mới','Renovating existing buildings is usually cheaper and more sustainable than building new ones, and it preserves a city’s heritage.'],
 ['L','thuế đổi hành vi','Thuế đổi hành vi','A tax on cigarettes or sugary drinks discourages unhealthy habits and raises money for the health system at the same time.'],
 ['R','vai trò tư nhân','Vai trò của tư nhân','Private companies may run some services more efficiently because competition pushes them to cut costs; the government’s role is to regulate, not to run everything.'],
 ['L','văn hóa, công viên','Văn hóa & không gian công cộng','Museums, public art and parks strengthen national identity, attract tourists and give residents free places to relax and meet.'],
 ['L','nếu không có thuế','Nếu không có thuế','Without taxes, only people who could afford them would have access to basic services, which would widen the gap between rich and poor.']];
$('#sIdeas .idone').innerHTML=IDEAS.map((d,i)=>`<div data-o="${i+1}" class="idc ${d[0]}"><span class="lab">${d[0]==='L'?'Vì sao nhà nước cần thu thuế và chi tiêu':'Giới hạn và phản biện'} · ${d[2]}</span><p class="ide">${d[3]}</p></div>`).join('');
const idS=Scale($('#idSvg'),'Cần thuế & chi tiêu','Giới hạn & phản biện');
STEP.sIdeas=(s,n)=>{const sh=IDEAS.slice(0,n);idS.set(sh.filter(d=>d[0]==='L').map(d=>d[1]).slice(-4),sh.filter(d=>d[0]==='R').map(d=>d[1]).slice(-4),
  Math.max(-11,Math.min(11,(sh.filter(d=>d[0]==='R').length-sh.filter(d=>d[0]==='L').length)*3.5)));n?SFX.pop((n%6)+1):SFX.tick()};
ENTER.sIdeas=s=>STEP.sIdeas(s,stepOf(s));

/* ================= P7 · brainstorm boards ================= */
const LN=['','Chính phủ & ngân sách','Công nghệ & công việc','Môi trường','Giáo dục & con người','Xã hội & sức khỏe','Văn hóa & toàn cầu hóa'];
const BRAIN={
 A:{h:'Đề A · Brainstorm theo khung',type:'Discuss both views',
  q:'Some people believe the government should spend money on building train and subway lines to reduce traffic congestion. Others think that building more and wider roads is the better way to reduce traffic congestion. Discuss both views and give your opinion.',
  cols:['Metro, đường sắt','Đường bộ rộng hơn'],
  cells:[['Hàng triệu người đi làm, học sinh; dùng hàng chục năm','Người đi xe máy, ô tô, xe tải; thấy kết quả nhanh nhưng chỉ vài năm'],
   ['Người nộp thuế, vốn rất lớn (Cát Linh ≈ 18.000 tỷ); hành khách trả một phần qua vé','Người nộp thuế, rẻ hơn; có thể thu phí người dùng (trạm BOT)'],
   ['Khó: vốn lớn, lâu hoàn vốn → nhà nước phải làm','Được: cao tốc BOT do doanh nghiệp đầu tư rồi thu phí']],
  lens:[[3,0,'Ít khói bụi, ít khí thải hơn hàng nghìn xe máy'],[5,0,'Người già, học sinh, người không có xe vẫn đi được'],[5,1,'Ngoại thành, nông thôn chưa có metro vẫn cần đường; xe chở hàng chặng ngắn']],
  thesis:'Metro là khoản <span class="vb">long-term investment</span> tốt hơn cho đô thị lớn; đường bộ vẫn cần ở vùng xa → kết hợp cả hai.'},
 B:{h:'Đề B · Brainstorm theo khung',type:'Agree / Disagree',
  q:'Training 65-year-olds to use computers would be a good use of government money. To what extent do you agree or disagree?',
  cols:['Đồng ý: nên chi','Phản biện'],
  cells:[['Người cao tuổi tự làm thủ tục trên VNeID, đặt lịch khám, gọi video với con cháu','Chỉ một nhóm hưởng lợi; nhiều người đã được con cháu dạy'],
   ['Người nộp thuế, nhưng chi phí thấp: lớp ở nhà văn hóa phường, sinh viên tình nguyện','Số tiền đó có thể dành cho bệnh viện lão khoa (chi phí cơ hội)'],
   ['Thị trường không lo cho người già nghèo, ở nông thôn','Nhà mạng, ngân hàng có thể tự dạy vì muốn có thêm khách hàng']],
  lens:[[2,0,'Chuyển đổi số: thanh toán QR, ngân hàng số, dịch vụ công trực tuyến'],[5,0,'Bớt cô đơn; biết tránh lừa đảo qua mạng nhắm vào người già'],[4,0,'Học tập suốt đời: tuổi nào cũng học được']],
  thesis:'Đồng ý: chi phí nhỏ mà lợi ích lớn và lâu dài; nhà nước nên phối hợp với doanh nghiệp để <span class="vb">cost-effective</span> hơn.'}};
const FQ=['① Ai hưởng lợi? Bao nhiêu, bao lâu?','② Ai trả tiền?','③ Tư nhân tự làm được không?'];
$$('.slide.brain').forEach(s=>{const D=BRAIN[s.dataset.task];
  let k=0;const cell=(r,c)=>`<div class="bc c${c}" data-s="${++k}">${esc(D.cells[r][c])}</div>`;
  const rows=FQ.map((q,r)=>`<div class="bq">${q}</div>${cell(r,0)}${cell(r,1)}`).join('');
  const lens=[0,1].map(c=>`<div class="bl c${c}">${D.lens.map((l,i)=>l[1]===c?`<span class="lch" data-s="${7+i}"><i>${l[0]}</i><b>${LN[l[0]]}</b>${esc(l[2])}</span>`:'').join('')}</div>`).join('');
  s.dataset.steps=7+D.lens.length;
  s.innerHTML=`<div class="hdr"><h2>${D.h}</h2><span class="btype">${D.type}</span></div>
   <p class="bprompt">${esc(D.q)}</p>
   <div class="bgrid"><div></div><div class="bh c0">${D.cols[0]}</div><div class="bh c1">${D.cols[1]}</div>${rows}<div class="bq lq2">+ Lăng kính</div>${lens}</div>
   <div class="bthesis" data-s="${7+D.lens.length}"><b>Lập trường</b> ${D.thesis}</div>`;
  STEP[s.id]=(s,n)=>{n>6&&n<7+D.lens.length?SFX.zip():n===7+D.lens.length?SFX.chime():SFX.pop((n%6)+1)}});

/* sample paragraph: function of each sentence */
STEP.sParaA=(s,n)=>{s.classList.toggle('vbon',n>=1);s.classList.toggle('roleon',n>=2);n?SFX.zip():SFX.tick()};
$('#sParaA .roles').innerHTML=$$('#sParaA .sg').map((g,i)=>`<span class="rl2 s${i+1}">${i+1} · ${g.dataset.r}</span>`).join('');

/* ================= P8 · skeleton → flesh ================= */
const BONES=[['Mở bài','Paraphrase đề + lập trường: không đồng ý, vì thuế trả cho những thứ cả xã hội cùng dùng.'],
 ['Thân bài 1','Thừa nhận: vì sao nhiều người muốn giữ toàn bộ thu nhập.'],
 ['Thân bài 2','Phản bác: thuế trả cho hàng hóa công và giảm bất bình đẳng.'],
 ['Kết bài','Nhắc lại lập trường + đề xuất: thu thuế công bằng, chi minh bạch.']];
const FLESH=[[1,1,'Tiền do mình làm ra; thuế có lúc bị lãng phí (Bảo tàng Hà Nội ≈ 2.300 tỷ)',"a waste of taxpayers' money"],
 [1,4,'Thuế quá cao làm giảm động lực làm việc','personal freedom'],
 [2,1,'Đèn đường, đường nông thôn, quốc phòng: tư nhân không làm','public goods'],
 [2,5,'Miễn học phí công lập từ 2025; BHYT miễn phí cho hộ nghèo','progressive taxation'],
 [3,1,'Đánh thuế lũy tiến, chống trốn thuế, công khai cách chi tiêu','tax evasion']];
$('#sSkel .bones').innerHTML=BONES.map((b,i)=>`<div class="bn" data-b="${i}" data-s="${i+2}"><span class="bnl">${b[0]}</span><div class="bone"><span class="mg" data-mg="bone"></span><p>${b[1]}</p></div><div class="flesh">${
  FLESH.map((f,k)=>f[0]===i?`<span class="fl" data-s="${6+k}"><i>${f[1]}</i><span>${esc(f[2])}</span><span class="vb">${esc(f[3])}</span></span>`:'').join('')}</div></div>`).join('');
STEP.sSkel=(s,n)=>{s.classList.toggle('t1',n>=1);
  $$('.bn',s).forEach(b=>{const i=+b.dataset.b,f=FLESH.filter((x,k)=>x[0]===i&&6+k<=n).length;b.classList.toggle('meat',f>0);b.style.setProperty('--m',f)});
  s.classList.toggle('alive',n>=10);n>=10?SFX.cheer():n>=6?SFX.zip():n>=2?SFX.thud():SFX.pop(1)};

/* guided writing of body paragraph 2 */
const SENT=[['Câu chủ đề: thuế là cần thiết','However, I believe that taxes are essential because …','However, I believe that taxes are essential because they pay for <span class="vb">public goods</span> and <span class="vb">public services</span> that everyone needs.'],
 ['Giải thích: vì sao tư nhân không làm','Private companies have no incentive to …, since …','Private companies have no incentive to provide street lighting, rural roads or national defence, since it is almost impossible to charge each user.'],
 ['Ý thứ hai: thuế lũy tiến','In addition, … means that …, so that …','In addition, <span class="vb">progressive taxation</span> means that the rich contribute a higher share of their income, so that poorer families can still access education and healthcare.'],
 ['Ví dụ Việt Nam','For example, since …, the Vietnamese government has …','For example, since 2025 the Vietnamese government has used <span class="vb">tax revenue</span> to make public schools tuition-free from kindergarten to high school, which benefits millions of families.'],
 ['Hệ quả / chốt đoạn','Without taxes, only … would …, which would …','Without taxes, only people who could afford to pay would have access to these basic services, which would widen the gap between rich and poor.']];
const WS={notes:SENT.map(()=>'')};
$('#sWrite .wplan').innerHTML=`<span class="lab">Thân bài 2 · khung + thịt</span><p class="wb">${BONES[2][1]}</p>${FLESH.filter(f=>f[0]===2).map(f=>`<p class="wf"><i>${f[1]}</i>${esc(f[2])}</p>`).join('')}<ol class="wlist">${SENT.map(x=>`<li>${x[0]}</li>`).join('')}</ol>`;
$('#sWrite .wmain').innerHTML=SENT.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${SENT.length} · ${x[0]}</span><p class="hnt">${x[1]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[2]}</p></div>`).join('')+
 `<div class="ws all" data-k="5"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${SENT.map(x=>x[2]).join(' ')}</p></div></div></div>`;
STEP.sWrite=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
  s.classList.toggle('full',n===5);if(n===5)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===5?SFX.chime():SFX.pop(n+1)};
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});

/* ================= practice prompts ================= */
const PR=[['People believe that they should be able to keep all the money they earn and should not pay tax to the state. To what extent do you agree or disagree?','Agree / Disagree',[1,4,5],'Đã làm ở Đề C: hàng hóa công, thuế lũy tiến, miễn học phí.'],
 ['Money should be spent on creating new public buildings such as museums or town halls rather than renovating the existing ones. To what extent do you agree or disagree?','Agree / Disagree',[1,3,6],'Chi phí cơ hội (Bảo tàng Hà Nội); cải tạo ít rác xây dựng hơn; giữ di sản (Nhà hát Lớn).'],
 ['Many people think that it is important for the government to pay for large pieces of art such as sculptures to be displayed in public. To what extent do you agree or disagree?','Agree / Disagree',[1,6,5],'Tượng đài nghìn tỷ vs bệnh viện; bản sắc, du lịch; tinh thần cộng đồng.'],
 ['It is important for all towns and cities to have large public outdoor places like squares and parks. To what extent do you agree or disagree?','Agree / Disagree',[5,3,6],'Hà Nội ≈ 2 m² cây xanh/người; công viên giảm nóng, nơi tập thể dục, gắn kết; đất đô thị đắt.'],
 ['Training 65-year-olds to use computers would be a good use of government money. To what extent do you agree or disagree?','Agree / Disagree',[2,5,4],'Đã làm ở Đề B: VNeID, chống lừa đảo, học tập suốt đời.']];
$('#sPractice .prac').innerHTML=PR.map((p,i)=>`<div class="pr" tabindex="0"><i>${i+1}</i><div><p class="pt">${esc(p[0])}</p><p class="ph">${p[2].map(k=>`<span class="lch2"><i>${k}</i>${LN[k]}</span>`).join('')}<span class="pi">${esc(p[3])}</span></p></div></div>`).join('');
document.addEventListener('click',e=>{if(editing())return;const p=e.target.closest('.pr');if(p){p.classList.toggle('on');SFX.pop(3)}});

/* ================= photo credits ================= */
function fillCr(root){$$('.cr[data-cr]',root).forEach(c=>{const d=CR[c.dataset.cr];c.textContent=d?`Ảnh: ${d.author} · ${d.license} · Wikimedia Commons`:''})}
fillCr(document);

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

/* ================= flip cards ================= */
document.addEventListener('click',e=>{if(editing())return;
  const b=e.target.closest('[data-act="flip-all"]');
  if(b){const s=b.closest('.slide'),all=$$('.fc',s),on=!all.every(f=>f.classList.contains('on'));all.forEach((f,i)=>setTimeout(()=>f.classList.toggle('on',on),i*45));SFX.whoosh();return}
  const fc=e.target.closest('.fc');if(fc){fc.classList.toggle('on');SFX.tick();if(fc.dataset.say&&fc.classList.contains('on'))speak(fc.dataset.say)}});

fillMG(document);tagVB(document);

/* ================= teacher edit mode ================= */
$$('.fc .bk').forEach(b=>{if(!b.firstElementChild||b.children.length>1||b.firstElementChild.tagName!=='SPAN')b.innerHTML='<span>'+b.innerHTML+'</span>'});
const EDSEL='h1,h2,p,li,.lab,.fc .f b,.fc .f>span,.fc .bk>span,.ax b,.fq b,.ol b,.mc,.mq,.bc,.lch,.fl,.bthesis,.ft b,.rt b,.hm b,.lq b,.lq span,.li,.tcard b,.use b,.figcaption,figcaption';
const SKIP=new Set(['sMatch','sWrite']);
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
[bEdit,bSave,bReset,msg].forEach(x=>bar.insertBefore(x,$('#help')));
bSave.hidden=bReset.hidden=true;$('#help').textContent='← → slide/bước · E sửa';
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
slides.forEach(s=>{if(+s.dataset.steps){s.dataset.step=0;generic(s,0);if(STEP[s.id]&&!ENTER[s.id]&&s.id!=='sAxes'&&s.id!=='sLens')STEP[s.id](s,0)}});
STEP.sLens($('#sLens'),0);STEP.sWrite($('#sWrite'),0);
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
