(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slides=$$('.slide');let cur=0;
const editing=()=>document.body.classList.contains('editing');

/* ================= lesson data ================= */
/* Vocab Bank (Chuyên đề 2 · Công nghệ, truyền thông & lao động): 25 terms */
const VG={cv:['Công việc','#1F5FD6'],tt:['Truyền thông','#8E3FB0'],qc:['Quảng cáo','#C25E0C'],te:['Trẻ em & màn hình','#18794E'],dl:['Dữ liệu','#B42318']};
const V=[
 ['cv','remote working','làm việc từ xa','the rise of remote working'],
 ['cv','commute','quãng đường đi làm','a long daily commute'],
 ['cv','automation','tự động hóa','automation replaces repetitive jobs'],
 ['cv','job displacement','mất việc do công nghệ','AI-driven job displacement'],
 ['cv','boost productivity','tăng năng suất','technology can boost productivity'],
 ['cv','work-life balance','cân bằng công việc – cuộc sống','maintain a healthy work-life balance'],
 ['tt','misinformation','thông tin sai lệch','spread misinformation online'],
 ['tt','algorithm','thuật toán','algorithms promote sensational content'],
 ['tt','role model','hình mẫu','celebrities act as role models for the young'],
 ['tt','influencer','người có sức ảnh hưởng','social media influencers'],
 ['tt','digital divide','khoảng cách số','bridge the digital divide'],
 ['qc','consumerism','chủ nghĩa tiêu dùng','a culture of consumerism'],
 ['qc','targeted advertising','quảng cáo nhắm mục tiêu','targeted advertising aimed at children'],
 ['qc','impulse buying','mua sắm bốc đồng','encourage impulse buying'],
 ['qc','materialistic','chạy theo vật chất','a materialistic lifestyle'],
 ['te','screen time','thời gian dùng màn hình',"limit children's screen time"],
 ['te','addictive','gây nghiện','video games can be highly addictive'],
 ['te','attention span','khả năng tập trung','a shorter attention span'],
 ['te','sedentary','ít vận động','a sedentary lifestyle'],
 ['te','face-to-face interaction','giao tiếp trực tiếp','less face-to-face interaction'],
 ['te','literacy skills','kỹ năng đọc viết','a decline in literacy skills'],
 ['dl','personal data','dữ liệu cá nhân','collect and store personal data'],
 ['dl','data breach','rò rỉ dữ liệu','a major data breach'],
 ['dl','privacy concerns','lo ngại về quyền riêng tư','raise serious privacy concerns'],
 ['dl','personalised services','dịch vụ cá nhân hóa','personalised recommendations']];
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
  if(AUD[key]){const c=new Audio(AUD[key]);CLIP=c;c.addEventListener('error',()=>{if(CLIP===c){CLIP=null;tts(t)}});c.play().catch(()=>{if(CLIP===c){CLIP=null;tts(t)}});return}
  tts(t)}
function tts(t){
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
const LENS=[['ax1','Chính phủ & ngân sách','Ai ra quy định: Bộ hay từng trường?',1],
 ['ax2','Công nghệ & lao động','Tra cứu nhanh · nhưng dễ xao nhãng',1],
 ['ax3','Môi trường','Ít ý',0],
 ['ax4','Giáo dục & con người','Tập trung nghe giảng hơn',1],
 ['ax5','Xã hội & sức khỏe','Ra chơi nói chuyện thật · bớt bắt nạt mạng',1],
 ['ax6','Văn hóa & toàn cầu hóa','Pháp cấm điện thoại ở trường từ 2018',1]];
const lz=(l,i)=>`<div class="lz${l[3]?'':' weak'}" data-k="${i+1}"><span class="lc"><i>${i+1}</i><span class="mg" data-mg="${l[0]}"></span></span><div class="lt"><b>${l[1]}</b><p class="lid">${l[2]}</p></div></div>`;
if($('#sLens'))$('#sLens .lensw').innerHTML=`<div class="lcol">${LENS.slice(0,3).map(lz).join('')}</div>
 <div class="lmid"><img src="kidphone.jpg" alt="Trẻ dùng điện thoại"><div class="lpq"><span class="lab">Đề lạ</span><p>Có nên cấm điện thoại trong trường học?</p></div><p class="lend">Chọn <b>2–3</b> lăng kính mạnh nhất</p></div>
 <div class="lcol">${LENS.slice(3).map((l,i)=>lz(l,i+3)).join('')}</div>`;
STEP.sLens=(s,n)=>{$$('.lz',s).forEach(r=>{const k=+r.dataset.k;r.classList.toggle('on',k<=n);r.classList.toggle('cur',k===n&&n<7)});s.classList.toggle('done',n>=7);
  if(n>=7)SFX.chime();else if(n&&!LENS[n-1][3])SFX.thud();else SFX.pop(n)};

/* ================= SVG helpers ================= */
function el(tag,at,parent){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(parent)parent.appendChild(e);return e}
function txt(parent,x,y,s,at={}){const t=el('text',Object.assign({x,y},at),parent);t.textContent=s;return t}
function swapImg(im,f){if(!im.getAttribute('src').endsWith(f)){im.classList.remove('swap');void im.offsetWidth;im.src=f;im.classList.add('swap')}}
/* a small person (head + body) */
const man=(g,x,y,c,sc=1)=>{const p=el('g',{transform:`translate(${x} ${y}) scale(${sc})`},g);el('circle',{cx:0,cy:-30,r:11,fill:c},p);el('path',{d:'M-15 4a15 22 0 0 1 30 0z',fill:c,transform:'translate(0 -4)'},p);return p};

/* ---------- balance (used by the jobs slide) ---------- */
function Scale(svg,lt,rt,cols=['#B42318','#18794E']){svg.innerHTML='';const L=180;
  el('path',{d:`M300 70V330M230 340h140`,stroke:'#16213A','stroke-width':10,'stroke-linecap':'round',fill:'none'},svg);
  const beam=el('g',{class:'beam'},svg);el('line',{x1:300-L,y1:70,x2:300+L,y2:70,stroke:'#16213A','stroke-width':9,'stroke-linecap':'round'},beam);
  el('circle',{cx:300,cy:70,r:12,fill:'#16213A'},svg);
  const pans=[-1,1].map((sd,i)=>{const g=el('g',{class:'pan'},svg);
    el('path',{d:`M0 0L-70 120M0 0L70 120`,stroke:'#4A5670','stroke-width':2.5,fill:'none'},g);
    el('path',{d:`M-85 120h170a85 26 0 0 1-170 0z`,fill:cols[i]},g);
    txt(g,0,165,i?rt:lt,{class:'st2','text-anchor':'middle'});
    const st=el('g',{},g);return{g,st,sd}});
  const api={set(left,right,ang){if(ang==null)ang=Math.max(-11,Math.min(11,(right.length-left.length)*3.5));
      beam.style.transform=`rotate(${ang}deg)`;
      pans.forEach((p,i)=>{const a=ang*Math.PI/180,x=300+p.sd*L*Math.cos(a),y=70+p.sd*L*Math.sin(a);p.g.style.transform=`translate(${x}px,${y}px)`;
        const items=i?right:left;
        while(p.st.childNodes.length>items.length)p.st.lastChild.remove();
        items.forEach((t,k)=>{let c=p.st.childNodes[k];if(!c){c=el('g',{},p.st);const ci=el('g',{class:'chipg'},c);el('rect',{x:-82,y:0,width:164,height:30,rx:8,fill:'#fff',stroke:cols[i],'stroke-width':2.5},ci);txt(ci,0,21,'',{class:'st5','text-anchor':'middle'})}
          c.setAttribute('transform',`translate(0 ${88-k*33})`);c.querySelector('text').textContent=t})})}};
  return api}
/* mayor-style matrix: reveal cells */
document.addEventListener('click',e=>{if(editing())return;const c=e.target.closest('.mc');if(c){c.classList.toggle('on');SFX.pop(3)}});

/* ---------- free app: who pays, what rises to the top ---------- */
function drawFeed(svg,n){svg.innerHTML='';const g=el('g',{},svg);
  /* phone */
  el('rect',{x:220,y:14,width:200,height:372,rx:26,fill:'#16213A'},g);
  const scr=el('g',{},g);el('rect',{x:232,y:40,width:176,height:326,rx:6,fill:'#EEF2F7'},scr);
  const clip=el('clipPath',{id:'fdclip'},g);el('rect',{x:232,y:40,width:176,height:326,rx:6},clip);
  const feed=el('g',{'clip-path':'url(#fdclip)'},g),inner=el('g',{class:n>=4?'fscroll':''},feed);
  const posts=n>=2?['SỐC','ad','tin','SỐC','ad','tin','SỐC','ad']:['tin','ad','tin','tin','ad','tin','tin','ad'];
  for(let r=0;r<2;r++)posts.forEach((p,i)=>{const y=48+(i+r*8)*84,c=p==='SỐC'?'#B42318':p==='ad'?'#F2B84B':'#fff';
    el('rect',{x:240,y,width:160,height:74,rx:8,fill:c,stroke:'#C9D3E3'},inner);
    txt(inner,320,y+44,p==='ad'?'Quảng cáo':p==='SỐC'?'TIN GÂY SỐC':'Bài bạn bè',{class:'st4'+(p==='SỐC'?' w':''),'text-anchor':'middle'})});
  if(n>=1){el('rect',{x:20,y:120,width:150,height:70,rx:12,fill:'#F2B84B'},g);txt(g,95,150,'Nhà quảng cáo',{class:'st2','text-anchor':'middle'});txt(g,95,176,'trả tiền',{class:'st4','text-anchor':'middle'});
    [0,1,2].forEach(i=>el('circle',{cx:176,cy:156,r:8,fill:'#F2B84B',stroke:'#16213A','stroke-width':2,class:'cflow c'+i},g))}
  if(n>=2){el('rect',{x:452,y:60,width:170,height:60,rx:12,fill:'#8E3FB0'},g);txt(g,537,97,'Thuật toán',{class:'st2 w','text-anchor':'middle'});
    el('path',{d:'M452 90q-20 0-30 20',fill:'none',stroke:'#8E3FB0','stroke-width':4,'marker-end':''},g)}
  if(n>=3){const y=200;txt(g,450,y,'Tốc độ lan',{class:'st4'});
    el('rect',{x:450,y:y+12,width:170,height:30,rx:6,fill:'#B42318',class:'grow-x'},g);txt(g,456,y+33,'tin giả ≈ 6',{class:'st5 w'});
    el('rect',{x:450,y:y+52,width:28,height:30,rx:6,fill:'#1F5FD6',class:'grow-x d2'},g);txt(g,486,y+73,'tin thật 1',{class:'st5'})}
  if(n>=4){txt(g,20,250,'Lướt mãi',{class:'st2 red'});txt(g,20,276,'không hết',{class:'st2 red'})}}
STEP.sFeed=(s,n)=>{drawFeed($('#feedSvg'),n);n===3?SFX.thud():SFX.pop(n+1)};ENTER.sFeed=s=>drawFeed($('#feedSvg'),stepOf(s));

/* ---------- screen time: WHO guidance vs the class ---------- */
const SCR={h:5};
function drawScr(svg,n){svg.innerHTML='';const g=el('g',{},svg),x0=200,W=400,mx=8,X=v=>x0+Math.min(v,mx)/mx*W;
  const row=(y,lab,v,c,show,note)=>{if(!show)return;txt(g,x0-14,y+30,lab,{class:'st2','text-anchor':'end'});
    el('rect',{x:x0,y,width:W,height:46,rx:8,fill:'#EEF2F7'},g);
    if(v>0)el('rect',{x:x0,y,width:X(v)-x0,height:46,rx:8,fill:c,class:'grow-x'},g);
    txt(g,(v>0?X(v):x0)+10,y+31,note,{class:'st2'+(v>mx*.75?' w':''),'text-anchor':v>mx*.75?'end':'start',dx:v>mx*.75?-20:0})};
  txt(g,x0,40,'Giờ màn hình mỗi ngày',{class:'st1'});
  [0,2,4,6,8].forEach(v=>{el('line',{x1:X(v),y1:60,x2:X(v),y2:330,stroke:'#C9D3E3','stroke-dasharray':'4 6'},g);txt(g,X(v),356,v+' giờ',{class:'st4','text-anchor':'middle'})});
  row(80,'Dưới 2 tuổi',0,'#18794E',n>=1||n===0,'0 giờ (không nên)');
  row(160,'2–4 tuổi',1,'#18794E',n>=2,'tối đa 1 giờ');
  row(240,'Em',SCR.h,SCR.h>2?'#B42318':'#C25E0C',n>=3,(SCR.h+'').replace('.',',')+' giờ')}
function paintScr(){SCR.h=Math.max(0,Math.min(16,+$('#scrIn').value||0));const y=SCR.h*365;
  $('#scrOut').innerHTML=`${(SCR.h+'').replace('.',',')} giờ × 365 ngày = <b>${y.toLocaleString('vi-VN')} giờ/năm</b> ≈ <b>${Math.round(y/24)} ngày</b> liền`;
  const s=$('#sScreen');if(stepOf(s)>=3)drawScr($('#scrSvg'),stepOf(s))}
$('#scrIn').addEventListener('input',paintScr);paintScr();
STEP.sScreen=(s,n)=>{drawScr($('#scrSvg'),n);n===4?SFX.thud():SFX.pop(n+1)};ENTER.sScreen=s=>drawScr($('#scrSvg'),stepOf(s));

/* ---------- personal data: app permissions ---------- */
function drawData(svg,n){svg.innerHTML='';const g=el('g',{},svg);
  el('rect',{x:30,y:14,width:230,height:372,rx:26,fill:'#16213A'},g);el('rect',{x:42,y:40,width:206,height:326,rx:6,fill:'#fff'},g);
  txt(g,145,70,'Cho phép app truy cập',{class:'st4','text-anchor':'middle'});
  const P=['Vị trí','Danh bạ','Micro','Ảnh','Lịch sử tìm kiếm'];
  P.forEach((p,i)=>{const y=92+i*52,on=n>=1&&!(n>=4&&i%2);txt(g,56,y+24,p,{class:'st5'});
    const t=el('g',{class:'tgl'+(on?' on':''),style:`transition-delay:${i*.12}s`},g);el('rect',{x:186,y:y+6,width:48,height:26,rx:13,class:'tgb'},t);el('circle',{cx:199,cy:y+19,r:10,fill:'#fff',class:'tgk'},t)});
  if(n>=1){[0,1,2].forEach(i=>el('rect',{x:262,y:150+i*40,width:16,height:12,rx:3,fill:['#1F5FD6','#18794E','#F2B84B'][i],class:'cflow2 c'+i},g));
    el('rect',{x:360,y:120,width:250,height:90,rx:14,fill:'#E3ECFC'},g);txt(g,485,160,'Công ty',{class:'st1','text-anchor':'middle'});txt(g,485,190,'lưu dữ liệu của em',{class:'st4','text-anchor':'middle'})}
  if(n>=2){el('rect',{x:360,y:230,width:250,height:52,rx:12,fill:'#DFF3E8'},g);txt(g,485,263,'Gợi ý đúng ý · chặn gian lận',{class:'st5','text-anchor':'middle'})}
  if(n>=3){el('rect',{x:360,y:296,width:250,height:52,rx:12,fill:'#FDECEA',class:'shake'},g);txt(g,485,329,'Rò rỉ · bị bán · bị lợi dụng',{class:'st5 red','text-anchor':'middle'})}
  if(n>=4){const sh=el('g',{class:'pop2'},g);el('path',{d:'M560 20l40 14v30c0 26-18 40-40 48c-22-8-40-22-40-48V34z',fill:'#1F5FD6',stroke:'#16213A','stroke-width':3},sh);el('path',{d:'M545 64l11 11 21-23',stroke:'#fff','stroke-width':6,fill:'none','stroke-linecap':'round'},sh)}}
STEP.sData=(s,n)=>{drawData($('#dataSvg'),n);n===3?SFX.thud():n===4?SFX.chime():SFX.pop(n+1)};ENTER.sData=s=>drawData($('#dataSvg'),stepOf(s));

/* ================= the lesson as one building journey: blueprint → foundation (axis-2 knowledge) → bricks (meeting) → build each prompt's house ================= */
const AXC=['#1F5FD6','#8E3FB0','#18794E','#C25E0C','#B42318','#0E7490'];
const AXN=['Chính phủ & ngân sách','Công nghệ & lao động','Môi trường','Giáo dục & con người','Xã hội & sức khỏe','Văn hóa & toàn cầu hóa'];
/* small house that fills in stop by stop: 1 blueprint, 2 + foundation, 3 + bricks, 4 + frame and roof */
const miniHouse=k=>{const on=(i,c)=>k>=i?c:'none',ln=k>=4?'#8A5A34':'#8FB2F5',da=k>=4?'':' stroke-dasharray="4 3"';
  return `<svg viewBox="0 0 64 54" aria-hidden="true"><path d="M6 22L32 4L58 22z" fill="${on(4,'#E2622D')}" stroke="${k>=4?'#16213A':'#8FB2F5'}" stroke-width="2.5" stroke-linejoin="round"${da}/>
  <path d="M10 22v22M54 22v22M32 22v22M10 33h44" stroke="${ln}" stroke-width="2.5" fill="none"${da}/>
  ${k>=3?[0,1,2,3].map(i=>`<rect x="${12+(i%2)*21}" y="${24+Math.floor(i/2)*11}" width="18" height="7" rx="1.5" fill="${AXC[i]}"/>`).join(''):''}
  <rect x="4" y="44" width="56" height="8" rx="2" fill="${on(2,'#16213A')}" stroke="${k>=2?'#16213A':'#8FB2F5'}" stroke-width="2"${k>=2?'':' stroke-dasharray="4 3"'}/></svg>`};
const STOPS=[['Bản vẽ','Móng · tầng · gạch · mái'],['Đổ móng','Kiến thức trục 2 + từ vựng'],['Làm gạch','Phiên họp → ý'],['Xây nhà & viết','Đề 1 · 2 · 3 → bài mẫu']];
const SUBS=['Việc làm & AI','Làm & học từ xa','Mạng xã hội & quảng cáo','Trẻ em & dữ liệu'];
const rmap=(at,sub,reveal)=>`<div class="rmap">${STOPS.map((s,i)=>`<div class="rst${i+1<at?' dn':''}${i+1===at?' cur':''}"${reveal?` data-s="${i+1}"`:''}>
  <span class="rmh">${miniHouse(i+1)}</span><b><i>${i+1}</i>${s[0]}</b><span class="rds">${s[1]}</span>
  ${i===1?`<span class="rsub">${SUBS.map((x,j)=>`<em class="${sub===j+1?'on':''}">${x}</em>`).join('')}</span>`:''}</div>`).join('<span class="rarr"></span>')}</div>`;
/* ================= P1 · the essay as a house: foundation = 6 axes, frame = thinking frame, bricks = lenses, roof = opinion ================= */
(()=>{const svg=$('#houseSvg');
  svg.innerHTML=`<g class="hfound" data-s="1">${['Tự động hoá','Làm &amp; học online','Quảng cáo','Ứng dụng'].map((t,i)=>`<rect x="${66+i*118}" y="352" width="114" height="46" rx="6" fill="${AXC[1]}" opacity="${1-i*.1}"/><text x="${123+i*118}" y="381" text-anchor="middle" class="fdt">${t}</text>`).join('')}<path d="M40 400h520" stroke="#10222B" stroke-width="5"/></g>
  <g class="hframe" data-s="2"><path d="M90 350V130M510 350V130M300 350V130M90 350H510M90 277H510M90 204H510M90 131H510" stroke="#8A5A34" stroke-width="9" stroke-linecap="round" fill="none"/></g>
  <g class="hbricks" data-s="4">${[0,1,2].map(f=>[0,1].map(h=>[0,1].map(r=>[0,1,2].map(k=>{const x=98+h*210+k*66+(r?16:0),y=139+f*73+r*31;return `<rect class="hb" style="animation-delay:${(f*12+h*6+r*3+k)*.03}s" x="${x}" y="${y}" width="${r&&k===2?44:60}" height="26" rx="3" fill="${AXC[(f+h+r+k)%6]}" opacity=".6"/>`}).join('')).join('')).join('')).join('')}</g>
  <g class="hroof" data-s="5"><path d="M60 132L300 22L540 132z" fill="#E2622D" stroke="#16213A" stroke-width="5" stroke-linejoin="round"/><text x="300" y="104" text-anchor="middle" class="st1 w">Quan điểm cá nhân</text></g>
  <g class="hfl" data-s="3">${['① Ngắn hạn: được / mất?','② Dài hạn: được / mất?','③ Xã hội: được / mất?'].map((t,i)=>`<g><rect x="160" y="${300-i*73-14}" width="280" height="34" rx="17" fill="#fff" stroke="#16213A" stroke-width="3"/><text x="300" y="${300-i*73+9}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}</g>`})();
STEP.sHouse=(s,n)=>{n===5?SFX.chime():n===4?SFX.zip():n?SFX.thud():SFX.tick()};

/* each prompt has its own frame and stands on only 1–2 axes */
const FR=[['wfh','Đề 1 · Làm việc tại nhà','Discuss both views',['Người làm được / mất gì ngay?','Lâu dài thì sao?','Công ty, xã hội được / mất gì?'],[2]],
 ['kidgame','Đề 2 · TV, game và tinh thần trẻ','Agree / Disagree',['Trẻ được / mất gì ngay?','Lâu dài thì sao?','Gia đình, bạn bè được / mất gì?'],[2]],
 ['data','Đề 3 · Dữ liệu cá nhân (dự phòng)','Advantages / Disadvantages',['Người dùng được / mất gì?','Lâu dài thì sao?','Xã hội, nhà nước được / mất gì?'],[2]]];
if($('#sFrames'))$('#sFrames .frames').innerHTML=FR.map((f,i)=>`<div class="fhouse" data-s="${i+1}"><div class="froof"><span class="mg" data-mg="${f[0]}"></span><b>${f[1]}</b><em>${f[2]}</em></div>
  <div class="ffl">${f[3].map((q,k)=>`<span><i>${k+1}</i>${q}</span>`).join('')}</div><div class="ffound">${[1,2,3,4,5,6].map(a=>`<i class="${f[4].includes(a)?'on':''}">${a}</i>`).join('')}<small>trục nền</small></div></div>`).join('');

/* ================= P3 · Ideas Bank as a council session taken in turns, seen from the chair:
   one side proposes → the chair (the class) agrees or objects → agree: the other sides test the idea (3 turns);
   object: the proposer and allies persuade (3 turns) → the class settles A, B or both; a wrong pick shows why it is wrong,
   the right pick shows the answer and the Ideas Bank sentence from the lesson plan (verbatim). The minutes keep the chain. ================= */
const SRC={
 flex:['Linh hoạt','<span class="vb">Remote working</span> saves hours of commuting and lets employees organise their time around family needs.'],
 access:['Tiếp cận tri thức','The internet gives people in rural areas access to online courses and information that were once available only in big cities.'],
 prod:['Năng suất','<span class="vb">Automation</span> takes over repetitive tasks, so workers can focus on creative and higher-value work.'],
 game:['Game có kiểm soát','Some video games, especially strategy and puzzle games, develop problem-solving skills and teamwork.'],
 pers:['Dịch vụ cá nhân hóa','Companies use <span class="vb">personal data</span> to offer free services, useful recommendations and faster fraud detection.'],
 lonely:['Cô lập','Working or studying online for long periods can cause loneliness and weaker social skills because <span class="vb">face-to-face interaction</span> is reduced.'],
 jobs:['Mất việc','<span class="vb">Automation</span> may destroy low-skilled jobs faster than new ones appear, so workers need retraining.'],
 screen:['Trẻ em và màn hình','Too much <span class="vb">screen time</span> replaces physical activity, reading and real conversations, which can harm children\'s concentration and mental health.'],
 lit:['Kỹ năng đọc viết','Short videos, text messages and autocorrect mean young people read fewer long texts and rely less on their own spelling and grammar.'],
 ads:['Quảng cáo','Advertising creates artificial needs and encourages <span class="vb">impulse buying</span>, sometimes pushing people into debt.'],
 data:['Dữ liệu cá nhân','<span class="vb">Personal data</span> can be leaked, sold or used to manipulate users, who often have little control over it, so strong data protection laws are needed.']};
/* six delegates at the table (drawn as motion graphics in the meeting room) */
const SEATS=[['dn','Doanh nghiệp công nghệ'],['ld','Người lao động'],['nt','Nhà trường'],['bs','Bác sĩ'],['ph','Phụ huynh'],['nd','Người dùng mạng']];
const SEATN=Object.fromEntries(SEATS);
/* motion: motion graphic, question, proposer [seat, view, keywords], agree branch (others test the idea), object branch (proposer + allies persuade),
   answer 'A'|'B'|'AB', what the class settles, why each wrong pick is wrong, Ideas Bank keys, which prompt it serves */
const MOT=[
 {mg:'wfh',q:'Cho nhân viên làm tại nhà 3 ngày mỗi tuần?',pro:['dn','Nhân viên đỡ 1–2 giờ đi lại, tự sắp xếp giờ cho gia đình',['remote working','commute']],
  agree:[['bs','Ở nhà lâu dễ cô đơn, ít gặp đồng nghiệp',['face-to-face interaction']],['ph','Con quấy, việc nhà xen vào: việc – nhà lẫn lộn',['work-life balance']],['ld','Thợ máy, shipper không làm từ xa được: có công bằng không?',['not every job']]],
  oppose:[['dn','Công ty bớt tiền thuê văn phòng, giữ được người giỏi',['office rents']],['ph','Bố mẹ có giờ đón con, ăn tối cùng nhau',['family needs']],['ld','Đỡ tắc đường, đỡ mệt nên làm việc tập trung hơn',['boost productivity']]],
  ans:'AB',fin:'Làm từ xa vài ngày, vẫn họp nhóm trực tiếp: giữ lợi ích, bớt cô lập',
  why:{A:'Bỏ qua nguy cơ cô lập: vẫn cần ngày gặp nhau',B:'Mất lợi ích mỗi ngày của hầu hết nhân viên'},src:['flex','lonely'],for:'Gạch cho Đề 1'},
 {mg:'robot',q:'Thay toàn bộ người thu phí bằng thu phí không dừng?',pro:['dn','Xe không phải dừng, máy làm việc lặp lại thay người',['automation','boost productivity']],
  agree:[['ld','Hàng nghìn người thu phí mất việc',['job displacement']],['nt','Người lớn tuổi, ít kỹ năng khó học nghề mới',['retraining']],['nd','Tài khoản bị trừ tiền sai thì kêu ai?',['errors']]],
  oppose:[['dn','Người thu phí chuyển sang giám sát, bảo trì hệ thống',['new jobs']],['nd','Không phải xếp hàng ở trạm, bớt ùn tắc',['save time']],['nt','Mở lớp đào tạo lại cho người lao động',['retraining']]],
  ans:'AB',fin:'Tự động hóa, kèm đào tạo lại người lao động',
  why:{A:'Người mất việc không có đường lui',B:'Bỏ lợi ích năng suất, cả xã hội chịu ùn tắc'},src:['prod','jobs'],for:'Kho gạch · đề AI, việc làm'},
 {mg:'kidgame',q:'Giới hạn trẻ em chơi game 1 giờ mỗi ngày?',pro:['bs','Màn hình lấy mất giờ vận động, giờ ngủ, giờ đọc sách',['screen time','sedentary']],
  agree:[['dn','Game chiến thuật rèn tư duy, làm việc nhóm',['problem-solving','teamwork']],['nd','Trẻ mượn tài khoản người lớn: khó kiểm soát',['hard to enforce']],['nt','Bài tập online cũng cần màn hình',['online homework']]],
  oppose:[['bs','Ngồi lâu, ngủ ít: trẻ mệt và dễ lo âu',['mental health']],['ph','Con chơi đến khuya, ít nói chuyện với bố mẹ',['face-to-face interaction']],['nt','Học sinh kém tập trung trong lớp',['attention span']]],
  ans:'AB',fin:'Giới hạn giờ giải trí, khuyến khích game phù hợp',
  why:{A:'Chặn cả game có ích và bài tập online',B:'Để mặc trẻ, tác hại tinh thần lớn hơn'},src:['screen','game'],for:'Gạch cho Đề 2'},
 {mg:'live',q:'Cấm quảng cáo nhắm vào trẻ em dưới 13 tuổi?',pro:['ph','Quảng cáo khiến con đòi mua, mua bốc đồng',['impulse buying','targeted advertising']],
  agree:[['dn','Quảng cáo trả tiền cho phim, video miễn phí',['free content']],['nd','Trẻ dùng tài khoản người lớn: khó nhận ra',['hard to enforce']],['nt','Có cả quảng cáo sách, khóa học tốt',['useful ads']]],
  oppose:[['ph','Trẻ chưa phân biệt quảng cáo với nội dung',['children']],['bs','Quảng cáo đồ ăn nhanh, nước ngọt gây béo phì',['health']],['nt','Trẻ chạy theo vật chất từ nhỏ',['materialistic']]],
  ans:'A',fin:'Trẻ em chưa đủ tỉnh táo trước quảng cáo: nên cấm',
  why:{B:'Nhu cầu giả hình thành rất sớm, trẻ không tự vệ được',AB:'Quảng cáo "có kiểm soát" vẫn nhắm vào trẻ: khó đặt giới hạn'},src:['ads'],for:'Gạch cho Đề 2'},
 {mg:'data',q:'Cho app dùng dữ liệu cá nhân để gợi ý nội dung?',pro:['dn','App miễn phí, gợi ý đúng ý, chặn gian lận nhanh',['personalised services','personal data']],
  agree:[['nd','Dữ liệu bị lộ, bị bán thì sao?',['data breach']],['ph','Con bị theo dõi, quảng cáo bám đuổi',['privacy concerns']],['bs','Hồ sơ sức khỏe phải giữ bí mật',['sensitive data']]],
  oppose:[['dn','Không có dữ liệu thì app phải thu phí',['free services']],['nd','Ngân hàng chặn được giao dịch lạ',['fraud detection']],['nt','Gợi ý bài học đúng trình độ',['personalised learning']]],
  ans:'AB',fin:'Được dùng, nhưng phải có luật bảo vệ dữ liệu đủ mạnh',
  why:{A:'Người dùng mất kiểm soát; rò rỉ rồi không lấy lại được',B:'Mất dịch vụ miễn phí và cả chặn gian lận'},src:['pers','data'],for:'Gạch cho Đề 3'},
 {mg:'school',q:'Thay toàn bộ sách giấy bằng máy tính bảng?',pro:['nt','Học sinh vùng xa cũng có tài liệu, khóa học online',['digital divide','online courses']],
  agree:[['ph','Đọc lướt trên màn hình: kỹ năng đọc viết giảm',['literacy skills']],['bs','Thêm giờ màn hình, mỏi mắt',['screen time']],['ld','Nhà nghèo lấy đâu ra máy, ra mạng?',['digital divide']]],
  oppose:[['nt','Một máy chứa cả thư viện',['access']],['dn','In sách giấy mỗi năm tốn kém hơn',['cost']],['nd','Tra cứu, nghe phát âm ngay',['instant help']]],
  ans:'AB',fin:'Dùng thêm máy tính bảng, không bỏ sách giấy',
  why:{A:'Kỹ năng đọc sâu giảm, trẻ nghèo bị bỏ lại',B:'Bỏ lỡ cơ hội tri thức cho vùng xa'},src:['access','lit'],for:'Gạch cho Đề 2'}];
const PICK={A:'A · Theo bên đề xuất',B:'B · Theo bên phản biện',AB:'Kết hợp hai bên'};
/* each motion is a run of phases: proposal, chair asks, (objects: one persuasion, ask again ... until the chair agrees), three critiques, vote.
   The chair's answers per motion live in data-an{i} ('o' object / 'a' agree); an unanswered ask counts as agree. */
let TL=[];
function buildTL(s){TL=[];MOT.forEach((M,x)=>{const i=x+1,an=s.dataset['an'+i]||'';TL.push({i,t:'pro'});
  for(let r=0;;r++){TL.push({i,t:'ask',r});if(an[r]==='o'&&r<3){TL.push({i,t:'per',j:r});continue}break}
  [0,1,2].forEach(j=>TL.push({i,t:'crit',j}));TL.push({i,t:'vote'})});s.dataset.steps=TL.length}
/* ---------- the meeting room, drawn as motion graphics (viewBox 1000×380, seen from the chair at the near end of the table) ---------- */
const ROOM=(()=>{
  const W=1000,H=270;
  /* six delegates sit in one row behind a long table, facing the chair */
  const ORD=['dn','ld','nt','bs','ph','nd'];
  const at=id=>{const i=ORD.indexOf(id),x=105+i*158;return {side:x>500?1:0,s:.82,x,y:206,ex:x}};
  const LOOK={
   dn:{skin:'#F1C7A1',out:'#24364F',hair:'#2B1D14',kind:'short'},
   ld:{skin:'#D9A47A',out:'#2F6FB3',hair:'#1F1A17',kind:'hat'},
   nt:{skin:'#F3CDA8',out:'#3A7D5C',hair:'#3B2418',kind:'long'},
   bs:{skin:'#EBC09A',out:'#F8F9FA',hair:'#8C8C8C',kind:'short'},
   ph:{skin:'#E7B48C',out:'#9C5BB5',hair:'#2A1A12',kind:'bun'},
   nd:{skin:'#F0C39B',out:'#E8590C',hair:'#151515',kind:'messy'}};
  const hair=(k,c)=>({short:`<path d="M-25 -140Q-27 -170 0 -170Q27 -170 25 -140Q20 -156 0 -157Q-18 -157 -25 -140Z" fill="${c}"/>`,
    long:`<path d="M-30 -128Q-34 -172 0 -172Q34 -172 30 -128L32 -96H-32Z" fill="${c}"/>`,
    bun:`<circle cx="0" cy="-174" r="12" fill="${c}"/><path d="M-26 -136Q-28 -170 0 -170Q28 -170 26 -136Q20 -158 0 -158Q-20 -158 -26 -136Z" fill="${c}"/>`,
    messy:`<path d="M-26 -136Q-30 -168 -6 -172L2 -178L8 -171Q30 -170 26 -136Q22 -150 10 -156L4 -150L-4 -157Q-20 -154 -26 -136Z" fill="${c}"/>`,
    hat:`<path d="M-29 -146Q-29 -178 0 -178Q29 -178 29 -146Z" fill="#FAB005" stroke="#9C6B00" stroke-width="2"/><rect x="-34" y="-150" width="68" height="8" rx="3" fill="#F59F00"/><path d="M0 -178V-150" stroke="#9C6B00" stroke-width="3"/>`})[k];
  const outfit=id=>({
   dn:`<path d="M-14 -100L0 -66L14 -100Z" fill="#fff"/><path d="M-4 -97H4L6 -64L0 -56L-6 -64Z" fill="#E8590C"/><path d="M-14 -100L-4 -60M14 -100L4 -60" stroke="#132236" stroke-width="3"/>`,
   ld:`<path d="M-40 -88V0M40 -88V0" stroke="#F59F00" stroke-width="16"/><path d="M-48 -40H-32M32 -40H48" stroke="#E9ECEF" stroke-width="6"/><path d="M-10 -100L0 -84L10 -100" stroke="#1E4F87" stroke-width="3" fill="none"/>`,
   nt:`<path d="M-16 -100L0 -58L16 -100Z" fill="#F1E7D0"/><circle cx="-4" cy="-48" r="3" fill="#F1E7D0"/><circle cx="-4" cy="-30" r="3" fill="#F1E7D0"/>`,
   bs:`<path d="M-16 -100L0 -66L16 -100Z" fill="#38A3A5"/><path d="M-16 -100L-6 -40M16 -100L6 -40" stroke="#C5CED6" stroke-width="3"/><path d="M-12 -98Q-24 -62 -8 -52Q6 -46 10 -62" stroke="#343A40" stroke-width="3.5" fill="none"/><circle cx="10" cy="-64" r="5" fill="#868E96"/><rect x="22" y="-70" width="16" height="16" rx="2" fill="#fff" stroke="#C5CED6"/><path d="M30 -67v10M25 -62h10" stroke="#E03131" stroke-width="3"/>`,
   ph:`<path d="M-14 -100Q0 -86 14 -100" stroke="#7B3F94" stroke-width="4" fill="none"/>`,
   nd:`<path d="M-30 -100Q0 -84 30 -100L26 -108Q0 -94 -26 -108Z" fill="#C2410C"/><path d="M-8 -96V-70M8 -96V-70" stroke="#FFF4E6" stroke-width="2.5"/><circle cx="-8" cy="-69" r="2.5" fill="#FFF4E6"/><circle cx="8" cy="-69" r="2.5" fill="#FFF4E6"/>`})[id];
  const person=id=>{const L=LOOK[id],P=at(id),dx=P.side?-4:4,line=id==='bs'?' stroke="#C5CED6" stroke-width="2"':'';
    const kid=false?`<g transform="translate(${P.side?70:-70} 0) scale(.5)"><path d="M-40 0V-56Q-40 -84 -14 -86H14Q40 -84 40 -56V0Z" fill="#FCC419"/><rect x="-7" y="-102" width="14" height="18" fill="#F3CDA8"/><ellipse cx="0" cy="-122" rx="22" ry="24" fill="#F3CDA8"/><path d="M-22 -124Q-24 -150 0 -150Q24 -150 22 -124Q16 -140 0 -140Q-16 -140 -22 -124Z" fill="#3B2418"/><circle cx="${-7+dx}" cy="-124" r="2.6" fill="#1D1D1D"/><circle cx="${7+dx}" cy="-124" r="2.6" fill="#1D1D1D"/><path d="M-6 -110Q0 -105 6 -110" stroke="#1D1D1D" stroke-width="2" fill="none"/></g>`:'';
    return `<g class="dl" data-seat="${id}" transform="translate(${P.x.toFixed(1)} ${P.y.toFixed(1)}) scale(${P.s.toFixed(3)})"><g class="dlb">
     <rect x="-48" y="-158" width="96" height="158" rx="20" fill="#33414B"/><ellipse class="glow" cx="0" cy="-110" rx="78" ry="86"/>
     ${L.kind==='long'?hair('long',L.hair):''}
     <g class="arm"><path d="M38 -84L60 -150L62 -186" stroke="${L.out}" stroke-width="18" stroke-linecap="round" fill="none"${line}/><circle cx="62" cy="-196" r="12" fill="${L.skin}"/></g>
     <path d="M-54 0V-62Q-54 -98 -18 -102H18Q54 -98 54 -62V0Z" fill="${L.out}"${line}/>${outfit(id)}
     <rect x="-9" y="-118" width="18" height="20" fill="${L.skin}"/><circle cx="-24" cy="-136" r="5.5" fill="${L.skin}"/><circle cx="24" cy="-136" r="5.5" fill="${L.skin}"/>
     <ellipse cx="0" cy="-138" rx="24" ry="27" fill="${L.skin}"/>${L.kind==='long'?`<path d="M-24 -138Q-22 -168 0 -166Q22 -168 24 -138Q14 -156 -4 -154Q-16 -150 -24 -138Z" fill="${L.hair}"/>`:hair(L.kind,L.hair)}
     ${id==='nt'?`<g fill="none" stroke="#343A40" stroke-width="2.2"><circle cx="${-9+dx}" cy="-139" r="7.5"/><circle cx="${9+dx}" cy="-139" r="7.5"/><path d="M${-1.5+dx} -139h3"/></g>`:''}
     <path d="M${-15+dx} -150l10 -2M${5+dx} -152l10 2" stroke="#3B2A20" stroke-width="2.4" stroke-linecap="round"/>
     <circle cx="${-9+dx}" cy="-139" r="2.8" fill="#1D1D1D"/><circle cx="${9+dx}" cy="-139" r="2.8" fill="#1D1D1D"/>
     <path class="mc" d="M${-7+dx} -124Q${dx} -119 ${7+dx} -124" stroke="#7A3B2E" stroke-width="2.6" stroke-linecap="round" fill="none"/><ellipse class="mo" cx="${dx}" cy="-122" rx="6" ry="4.5" fill="#7A3B2E"/>
     ${id==='nd'?`<g transform="translate(-26 -22) rotate(-12)"><rect x="-10" y="-18" width="20" height="34" rx="4" fill="#212529"/><rect class="m-pulse" x="-7" y="-14" width="14" height="24" rx="2" fill="#74C0FC"/></g>`:''}
     <g class="bdg"><circle cx="-40" cy="-182" r="16"/><text x="-40" y="-175" text-anchor="middle"></text></g>
    </g>${kid}</g>`};
  /* what lies on the table in front of each seat: a microphone (its light shows who has the floor) and a prop of their sector */
  const prop=id=>{const P=at(id),s=P.s,px=P.x+46*s,py=P.y+6,f=1;
    const extra={dn:`<g transform="translate(${18*f} -2)"><path d="M-22 0H22L18 -6H-18Z" fill="#ADB5BD"/><path d="M-16 -6L-14 -34H14L16 -6Z" fill="#495057"/><path d="M-11 -10L-10 -30H10L11 -10Z" fill="#74C0FC" class="m-pulse"/></g>`,
     nt:`<g transform="translate(${18*f} -2)"><rect x="-18" y="-8" width="36" height="8" rx="1" fill="#C92A2A"/><rect x="-15" y="-16" width="30" height="8" rx="1" fill="#1971C2"/><rect x="-17" y="-23" width="34" height="7" rx="1" fill="#2B8A3E"/></g>`,
     bs:`<g transform="translate(${18*f} -2)"><rect x="-14" y="-24" width="28" height="24" rx="3" fill="#fff" stroke="#ADB5BD" stroke-width="2"/><path d="M-9 -16h18M-9 -10h12" stroke="#ADB5BD" stroke-width="2"/></g>`,
     ph:`<g transform="translate(${18*f} -2)"><rect x="-14" y="-22" width="28" height="22" rx="5" fill="#F06595"/><path d="M-8 -22Q0 -32 8 -22" stroke="#C2255C" stroke-width="3" fill="none"/></g>`,
     ld:`<g transform="translate(${18*f} -2)"><path d="M-14 0V-14Q-14 -26 0 -26Q14 -26 14 -14V0Z" fill="#FAB005"/><rect x="-18" y="-3" width="36" height="5" rx="2" fill="#F59F00"/></g>`,
     nd:`<g transform="translate(${18*f} -2)"><path d="M-10 0V-18H10V0Z" fill="#fff" stroke="#ADB5BD" stroke-width="2"/><path d="M10 -14q8 0 8 6t-8 6" stroke="#ADB5BD" stroke-width="2" fill="none"/></g>`}[id];
    return `<g class="crp" data-seat="${id}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${s.toFixed(3)})">
     <ellipse cx="0" cy="0" rx="12" ry="4" fill="#343A40"/><path d="M0 0L${-10*f} -30" stroke="#343A40" stroke-width="3"/><rect x="${-10*f-4}" y="-40" width="8" height="12" rx="4" fill="#212529" transform="rotate(${-20*f} ${-10*f} -34)"/><circle class="mic" cx="${-3*f}" cy="-6" r="3"/>${extra}</g>`};
  const ids=ORD;
  const svg=`<svg class="crsvg" viewBox="0 0 ${W} ${H}" aria-hidden="true">
   <defs><linearGradient id="crSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A5D8FF"/><stop offset="1" stop-color="#E7F5FF"/></linearGradient></defs>
   <rect width="${W}" height="${H}" fill="#E9DFCF"/>
   ${[22,858].map(x=>`<rect x="${x}" y="10" width="120" height="90" rx="4" fill="url(#crSky)" stroke="#8D7B63" stroke-width="6"/><path d="M${x} 100V74L${x+24} 71V62L${x+48} 60V72L${x+76} 69V56L${x+120} 53V100Z" fill="#91A7BA"/><path d="M${x+60} 10V100" stroke="#8D7B63" stroke-width="5"/>`).join('')}
   <rect x="0" y="106" width="${W}" height="50" fill="#D4C1A4"/><path d="M0 106H${W}" stroke="#B89E7C" stroke-width="3"/>
   <rect x="0" y="156" width="${W}" height="${H-156}" fill="#56707B"/>
   <g transform="translate(500 50)"><circle r="30" fill="#FFF8EE" stroke="#8D7B63" stroke-width="5"/><path d="M0 0V-18M0 0L13 7" stroke="#10222B" stroke-width="4" stroke-linecap="round"/><circle r="3" fill="#10222B"/></g>
   <g class="crppl">${ids.map(person).join('')}</g>
   <rect x="20" y="200" width="960" height="18" rx="4" fill="#A9764D"/><rect x="34" y="218" width="932" height="52" fill="#7A4E2D"/><path d="M34 218H966" stroke="#5C3A20" stroke-width="4"/>
   ${ids.map(prop).join('')}
  </svg>`;
  const tags=ids.map(id=>{const P=at(id);return `<span class="crn" data-seat="${id}" style="left:${(P.x/W*100).toFixed(2)}%;top:86%">${SEATN[id]}</span>`}).join('');
  return {svg,tags,px:id=>at(id).x/W,py:.36}})();
(()=>{const s=$('#sIdeas');buildTL(s);
  s.innerHTML=`<div class="hdr"><h2>Phiên họp Hội đồng thành phố</h2><div class="idots">${MOT.map((m,i)=>`<i data-i="${i+1}"></i>`).join('')}</div></div>
  <div class="croom">
   <div class="crscreen">${MOT.map((m,i)=>`<div class="scr" data-i="${i+1}"><span class="mg" data-mg="${m.mg}"></span><div><span class="lab">Tờ trình ${i+1} / ${MOT.length}</span><p class="mq2">${m.q}</p><span class="mfor${m.for.startsWith('Gạch')?' hot':''}">${m.for}</span></div></div>`).join('')}</div>
   <div class="crcam">${ROOM.svg}${ROOM.tags}</div>
   <div class="crbub"></div>
   <div class="dans">${MOT.map((m,i)=>`<div class="ans" data-i="${i+1}"><p class="av"><b>Chốt: ${PICK[m.ans]}</b> · ${m.fin}</p>${m.src.map(k=>`<p class="asrc"><span class="lab">Ideas Bank · ${SRC[k][0]}</span>${SRC[k][1]}</p>`).join('')}</div>`).join('')}</div>
  </div>
  <div class="desk"><span class="mg" data-mg="chair"></span>
   <div class="dask"><span class="lab">Chủ tọa (cả lớp)</span><p class="dq"></p><div class="vbtn"></div><p class="dfb"></p></div>
   <div class="crmin"><span class="lab">Biên bản</span><ol class="mlog"></ol></div>
  </div>`;
  /* the chair's buttons: agree / object at step 2, A / B / both at step 6 */
  s.addEventListener('click',e=>{if(editing())return;const i=+s.dataset.mi,M=MOT[i-1];if(!i)return;
    const c=e.target.closest('[data-c]');if(c&&s.classList.contains('kchair')){const n=stepOf(s),P=TL[n-1];
      s.dataset['an'+i]=(s.dataset['an'+i]||'').slice(0,P.r)+c.dataset.c;buildTL(s);SFX.ding();setStep(s,n+1);return}
    const b=e.target.closest('.vote[data-v]');if(!b||!s.classList.contains('kvote'))return;
    if(b.dataset.v===M.ans){s.dataset['ok'+i]=1;$('.dfb',s).textContent='';SFX.chime();STEP.sIdeas(s,stepOf(s),true)}
    else{b.classList.add('no');$('.dfb',s).textContent='Chưa đúng: '+M.why[b.dataset.v]+'. Chọn lại.';SFX.thud()}})})();
STEP.sIdeas=(s,n,quiet)=>{const P=n?TL[n-1]:{i:1,t:'idle'},i=P.i,M=MOT[i-1];s.dataset.mi=i;
  if(P.t!=='vote')delete s.dataset['ok'+i];
  const ok=!!s.dataset['ok'+i],an=s.dataset['an'+i]||'';
  const hist=TL.slice(0,n).filter(q=>q.i===i);   /* this motion's phases so far, current one last */
  const on=sel=>$$(sel,s).forEach(x=>{const j=+x.dataset.i;x.classList.toggle('in',j===i);x.classList.toggle('gone',j<i)});on('.scr');on('.ans');
  /* who has the floor: proposer, persuaders (A, green) while the chair objects, critics (B, orange) once the chair agrees */
  const cur=P.t==='pro'?[...M.pro,'A','Đề xuất']:P.t==='per'?[...M.oppose[P.j],'A','Thuyết phục · lượt '+(P.j+1)]:P.t==='crit'?[...M.agree[P.j],'B','Phản biện · lượt '+(P.j+1)]:null;
  const tb=$('.crbub',s),key=n+':'+i;
  if(tb.dataset.key!==key){tb.dataset.key=key;tb.className='crbub'+(cur?' k'+cur[3]+(ROOM.px(cur[0])>.5?' L':' R'):'');
    tb.innerHTML=cur?`<span class="sptag">${cur[4]} · ${SEATN[cur[0]]}</span><p class="dv">${cur[1]}</p><div class="idk">${cur[2].map(w=>`<span>${w}</span>`).join('')}</div>`:''}
  const spoke={};hist.forEach(q=>{const t=q.t==='pro'?[M.pro[0],'A']:q.t==='per'?[M.oppose[q.j][0],'A']:q.t==='crit'?[M.agree[q.j][0],'B']:null;if(t)spoke[t[0]]=spoke[t[0]]||t[1]});
  const talk=cur?cur[0]:'';
  {const cam=$('.crcam',s);if(talk){const z=1.75,px=ROOM.px(talk)*100,py=ROOM.py*100,cl=v=>Math.max((1-z)*100,Math.min(0,v));
    cam.style.transform=`translate(${cl(50-z*px)}%,${cl(50-z*py)}%) scale(${z})`}else cam.style.transform=''}
  $$('[data-seat]',s).forEach(x=>{const id=x.dataset.seat,sd=spoke[id];x.classList.toggle('upA',sd==='A');x.classList.toggle('upB',sd==='B');x.classList.toggle('talk',talk===id)});
  $$('.dl .bdg text',s).forEach(t=>{t.textContent=spoke[t.closest('.dl').dataset.seat]||''});
  /* minutes: who spoke, key words, each answer of the chair, what was settled */
  const L=[];hist.forEach((q,x)=>{
    if(q.t==='pro')L.push(`<li class="mgA"><b>${SEATN[M.pro[0]]}</b> · <i>${M.pro[2][0]}</i></li>`);
    else if(q.t==='ask'&&x<hist.length-1){const o=an[q.r]==='o';L.push(`<li class="mgch"><b>Chủ tịch</b> ${q.r===0?(o?'phản đối':'đồng tình'):(o?'chưa đồng ý':'đồng ý')}</li>`)}
    else if(q.t==='per')L.push(`<li class="mgA"><b>${SEATN[M.oppose[q.j][0]]}</b> · <i>${M.oppose[q.j][2][0]}</i></li>`);
    else if(q.t==='crit')L.push(`<li class="mgB"><b>${SEATN[M.agree[q.j][0]]}</b> · <i>${M.agree[q.j][2][0]}</i></li>`)});
  if(ok)L.push(`<li class="mgfin"><b>Chốt:</b> ${PICK[M.ans]}</li>`);const ml=$('.mlog',s),K=6;ml.start=Math.max(1,L.length-K+1);ml.innerHTML=L.slice(-K).join('');
  /* the chair's desk */
  const ask=P.t==='ask',vote=P.t==='vote';
  s.classList.toggle('kchair',ask);s.classList.toggle('kvote',vote&&!ok);s.classList.toggle('kreveal',ok);
  $('.dq',s).textContent=ask?(P.r===0?'Đồng tình hay phản đối?':P.r<3?'Đã bị thuyết phục chưa?':'Các bên đã thuyết phục xong.'):vote?(ok?'Ghi câu tiếng Anh vào Ideas Bank.':'Em chốt phương án nào?'):P.t==='per'?'Phản đối → các bên thuyết phục':P.t==='crit'?'Đồng ý → các bên phản biện':'';
  const vb=$('.vbtn',s);const want=vote?'v':ask?'c'+P.r:'';
  if(vb.dataset.mode!==want+':'+i){vb.dataset.mode=want+':'+i;$('.dfb',s).textContent='';
    vb.innerHTML=vote?['A','B','AB'].map(v=>`<button class="vote" data-v="${v}">${PICK[v]}</button>`).join(''):
      ask?(P.r===0?`<button class="vote" data-c="a">Đồng tình</button><button class="vote" data-c="o">Phản đối</button>`:
        `<button class="vote" data-c="a">Đồng ý</button>${P.r<3?'<button class="vote" data-c="o">Chưa đồng ý</button>':''}`):''}
  if(ask)$$('.vote[data-c]',s).forEach(x=>x.classList.toggle('me',an[P.r]===x.dataset.c));
  $$('.vote[data-v]',s).forEach(x=>x.classList.toggle('right',ok&&x.dataset.v===M.ans));
  $$('.idots i',s).forEach(d=>{const j=+d.dataset.i;d.classList.toggle('dn',j<i||(j===i&&ok));d.classList.toggle('cur',j===i)});
  if(quiet)return;vote||ask?SFX.tick():P.t==='pro'?SFX.thud():n?SFX.pop(Math.min(hist.length,6)):SFX.tick()};

/* ================= P4 · build each prompt's house: pick 1–2 axes as the foundation, raise the frame, lay idea bricks, roof = opinion ================= */
const HOUSE={
 A:{h:'Đề 1 · Làm việc tại nhà',type:'Discuss both views',en:'Some people think that <b>working from home</b> is good for both employees and companies, while others believe it causes more problems. Discuss both views and give your own opinion.',
  ax:[2],side:['Quan điểm 1: bất lợi','Quan điểm 2: lợi ích'],q:['Người làm được / mất gì ngay?','Lâu dài thì sao?','Công ty, xã hội được / mất gì?'],
  b:[[1,0,5,'Cô đơn, ít gặp đồng nghiệp'],[1,1,2,'Đỡ 1–2 giờ đi lại mỗi ngày'],
   [2,0,2,'Khó thăng tiến; việc – nhà lẫn lộn'],[2,1,5,'Cân bằng công việc – gia đình'],
   [3,0,2,'Văn hóa công ty yếu đi'],[3,1,2,'Công ty giảm tiền thuê văn phòng'],[3,1,3,'Bớt xe, bớt tắc đường']],
  roof:'Nghiêng về quan điểm 2: lợi có mỗi ngày; hại khắc phục được'},
 B:{h:'Đề 2 · TV, game và tinh thần trẻ',type:'Agree / Disagree',en:'Children watch a lot of <b>TV</b> and play <b>video games</b>. Some people think these activities are not good for a child\'s <b>mental health</b>. To what extent do you agree or disagree?',
  ax:[2],side:['Có lợi','Có hại'],q:['Trẻ được / mất gì ngay?','Lâu dài thì sao?','Gia đình, bạn bè được / mất gì?'],
  b:[[1,0,4,'Game chiến thuật rèn tư duy'],[1,1,5,'Ngồi nhiều, ngủ ít'],
   [2,0,4,'Học ngoại ngữ qua video'],[2,1,5,'Giảm tập trung, dễ nghiện'],[2,1,4,'Ít đọc sách dài'],
   [3,0,2,'Chơi chung, làm việc nhóm'],[3,1,4,'Ít nói chuyện với bố mẹ']],
  roof:'Đồng ý phần lớn: quá nhiều thì hại; cần giới hạn'},
 C:{h:'Đề 3 (dự phòng) · Dữ liệu cá nhân',type:'Advantages / Disadvantages',en:'The <b>personal information</b> of many individuals is held by large internet companies and organisations. Do you think the advantages of this outweigh the disadvantages?',
  ax:[2],side:['Lợi','Hại'],q:['Người dùng được / mất gì?','Lâu dài thì sao?','Xã hội, nhà nước được / mất gì?'],
  b:[[1,0,2,'App miễn phí, gợi ý đúng ý'],[1,1,2,'Bị theo dõi, quảng cáo bám đuổi'],
   [2,0,2,'Phát hiện gian lận nhanh'],[2,1,2,'Rò rỉ: không lấy lại được'],
   [3,0,1,'Luật bảo vệ: GDPR, NĐ 13/2023'],[3,1,2,'Người dùng khó kiểm soát dữ liệu']],
  roof:'Hại lớn hơn: rò rỉ rồi thì khó khắc phục'}};
const BSTEPS=['Móng: 1 trục gần đề nhất','Tầng: 3 câu hỏi để brainstorm','Gạch: ý, ghi rõ lăng kính','Mái: quan điểm cá nhân'];
$$('.slide.bhouse').forEach(s=>{const D=HOUSE[s.dataset.task],N=D.b.length,roofS=4+N;s.dataset.steps=roofS;
  const cell=(f,side)=>D.b.map((x,k)=>[x,k]).filter(([x])=>x[0]===f&&x[1]===side).map(([x,k])=>`<span class="bk" data-s="${4+k}" style="--ac:${AXC[x[2]-1]}"><i>${x[2]}</i><span>${esc(x[3])}</span></span>`).join('');
  s.innerHTML=`<div class="hdr"><h2>${D.h}</h2><div class="timer sm2" data-sec="300" data-label="Nhóm"></div></div>
  <div class="bh">
   <div class="bhl"><div class="bprompt"><span class="lab">${D.type}</span><p>${D.en}</p></div>
    </div>
   <div class="bhr">
    <div class="broof"><div class="brin"><span class="lab">Mái · quan điểm</span><p class="rq">?</p><p class="ra">${esc(D.roof)}</p></div></div>
    <div class="bbody">
     <span class="bcorner"></span><span class="bside L">${D.side[0]}</span><span class="bside R">${D.side[1]}</span>
     ${[3,2,1].map(f=>`<span class="bq"><i>${f}</i>${D.q[f-1]}</span><div class="bcell L">${cell(f,0)}</div><div class="bcell R">${cell(f,1)}</div>`).join('')}
    </div>
    <div class="bfound">${AXN.map((a,i)=>`<span class="bax${D.ax.includes(i+1)?' pick':''}" style="--ac:${AXC[i]}"><i>${i+1}</i>${a}</span>`).join('')}</div>
   </div>
  </div>`;
  STEP[s.id]=(s,n)=>{
    s.classList.toggle('f1',n>=1);s.classList.toggle('f2',n>=2);s.classList.toggle('f3',n>=3);s.classList.toggle('f4',n>=roofS);
    $$('.bsteps li',s).forEach(l=>{const k=+l.dataset.k,cur=n===1||n===2?1:n===3?2:n>3&&n<roofS?3:n>=roofS?4:0;l.classList.toggle('cur',k===cur);l.classList.toggle('dn',k<cur)});
    n===roofS?SFX.cheer():n===3?SFX.whoosh():n===2?SFX.ding():n===1?SFX.thud():n?SFX.pop((n%6)+1):SFX.tick()}});



/* ================= where this lesson sits: topic 2 of the 6-axis route ================= */
(()=>{const T=['Tự động hoá','Làm việc & học online','Quảng cáo','Ứng dụng trực tuyến'];
  $('#sRoad .road6').innerHTML=`<div class="r6">${AXN.map((a,i)=>`<div class="r6s${i===0?' dn':i===1?' cur':''}" style="--ac:${AXC[i]}"><span class="mg" data-mg="ax${i+1}"></span><i>${i+1}</i><b>${a}</b>${i===1?'<em>Hôm nay</em>':''}</div>`).join('<span class="r6l"></span>')}</div>
   <div class="r6t" data-s="2">${T.map((t,i)=>`<span><i>${i+1}</i>${t}</span>`).join('')}</div>`})();
STEP.sRoad=(s,n)=>{s.classList.toggle('z',n>=1);n?SFX.pop(n+2):SFX.tick()};

/* ================= vocabulary taught alongside each topic: Vietnamese first, click → English + collocation + sound ================= */
$$('.vgrid').forEach(g=>{const ks=g.dataset.terms.split(',');g.style.setProperty('--n',ks.length>4?3:ks.length);
  g.innerHTML=ks.map(k=>{const v=VM[k];return v?`<div class="vcard" style="--gc:${VG[v[0]][1]}"><span class="vt" data-en="${v[1]}">${v[2]}</span><em>${esc(v[3])}</em></div>`:''}).join('')});

/* ================= topic dividers: a short motion-graphics clip plays when the slide opens; click to replay ================= */

/* ================= Theory scenes: animated SVG stages (no video, no photos). Each <svg data-scene="…"> is filled here;
   step reveals use [data-s] on plain <g> wrappers (never on a transformed or animated element). ================= */
(()=>{const K={ink:'#16213A',blue:'#1F5FD6',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',red:'#B42318',sky:'#E3ECFC',wall:'#F6EFE3',skin:'#F3CDA8'};
  const P=(x,y,c,o={})=>`<g transform="translate(${x} ${y}) scale(${o.s||1})"${o.op?` opacity="${o.op}"`:''}><path d="M-24 0V-32Q-24 -54 0 -54Q24 -54 24 -32V0Z" fill="${c}"/><rect x="-6" y="-62" width="12" height="10" fill="${K.skin}"/><ellipse cx="0" cy="-74" rx="15" ry="17" fill="${K.skin}"/><path d="M-16 -74Q-17 -94 0 -93Q17 -94 16 -74Q10 -86 0 -85Q-10 -86 -16 -74Z" fill="${o.hair||'#3B2418'}"/><circle cx="-5" cy="-74" r="2" fill="${K.ink}"/><circle cx="5" cy="-74" r="2" fill="${K.ink}"/><path d="M-5 ${o.sad?-64:-66}Q0 ${o.sad?-68:-62} 5 ${o.sad?-64:-66}" stroke="${K.ink}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  const tag=(x,y,t,c)=>`<g><rect x="${x}" y="${y}" width="${t.length*10+28}" height="30" rx="15" fill="${c}"/><text x="${x+14}" y="${y+21}" class="st5 w">${t}</text></g>`;
  const clock=(x,y,r,sp)=>`<g><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${K.ink}" stroke-width="5"/><path d="M${x} ${y}V${y-r*.7}" stroke="${K.ink}" stroke-width="5" stroke-linecap="round" class="a-spin" style="transform-origin:${x}px ${y}px;animation-duration:${sp}s"/><path d="M${x} ${y}H${x+r*.5}" stroke="${K.ora}" stroke-width="5" stroke-linecap="round" class="a-spin" style="transform-origin:${x}px ${y}px;animation-duration:${sp*12}s"/><circle cx="${x}" cy="${y}" r="4" fill="${K.ink}"/></g>`;
  const laptop=(x,y,w,inner)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${w*.62}" rx="6" fill="${K.ink}"/><rect x="${x+6}" y="${y+6}" width="${w-12}" height="${w*.62-12}" fill="#E7F0FF"/>${inner||''}<path d="M${x-14} ${y+w*.62+6}H${x+w+14}" stroke="${K.ink}" stroke-width="9" stroke-linecap="round"/></g>`;
  const car=(y,c,d,dl,cl)=>`<g class="a-drive${cl?' '+cl:''}" style="animation-duration:${d}s;animation-delay:-${dl}s"><rect x="0" y="${y-22}" width="62" height="22" rx="7" fill="${c}"/><path d="M12 ${y-22}l8 -14h22l8 14z" fill="${c}"/><circle cx="15" cy="${y}" r="7" fill="${K.ink}"/><circle cx="47" cy="${y}" r="7" fill="${K.ink}"/></g>`;
  const bike=(y,c,d,dl)=>`<g class="a-drive" style="animation-duration:${d}s;animation-delay:-${dl}s"><circle cx="8" cy="${y}" r="8" fill="none" stroke="${K.ink}" stroke-width="4"/><circle cx="42" cy="${y}" r="8" fill="none" stroke="${K.ink}" stroke-width="4"/><path d="M8 ${y}L20 ${y-14}H38L42 ${y}" stroke="${c}" stroke-width="6" fill="none"/><circle cx="26" cy="${y-38}" r="8" fill="${K.yel}"/><path d="M18 ${y-14}L24 ${y-30}" stroke="${c}" stroke-width="10" stroke-linecap="round"/></g>`;
  const home=(x,y,w,h,c)=>`<path d="M${x-10} ${y}L${x+w/2} ${y-56}L${x+w+10} ${y}Z" fill="${c}" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${K.ink}" stroke-width="4"/>`;
  const wifi=(x,y,on)=>`<g>${[16,30,44].map((r,i)=>`<path d="M${x-r*.8} ${y-r*.3}a${r} ${r} 0 0 1 ${r*1.6} 0" fill="none" stroke="${on?K.grn:K.line}" stroke-width="6" stroke-linecap="round"${on?` class="a-blink" style="animation-delay:${i*.3}s"`:''}/>`).join('')}</g>`;
  const notif=(x,y,t,dl,c)=>`<g class="a-pop" style="animation-delay:${dl}s"><rect x="${x}" y="${y}" width="${t.length*8.6+34}" height="34" rx="10" fill="#fff" stroke="${c||K.red}" stroke-width="3"/><circle cx="${x+16}" cy="${y+17}" r="6" fill="${c||K.red}"/><text x="${x+28}" y="${y+23}" class="st5">${t}</text></g>`;
  const split=(lt,rt)=>`<rect width="640" height="400" fill="${K.wall}"/><rect x="320" width="320" height="400" fill="#EAF3EC"/><path d="M320 0V400" stroke="${K.ink}" stroke-width="3" stroke-dasharray="8 8"/>${tag(16,14,lt,K.ink)}<g data-s="1">${tag(336,14,rt,K.grn)}</g>`;
  const S={
  /* ---- 1. what automation is: the same stamping job, by hand, then by a machine that never rests ---- */
  autoWhat:`<rect width="640" height="400" fill="${K.wall}"/><g data-s="2"><rect width="640" height="400" fill="#1B2A44"/><circle cx="560" cy="70" r="30" fill="#FFF3BF"/><circle cx="574" cy="62" r="28" fill="#1B2A44"/>${[[80,60],[200,40],[420,80],[300,110]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#FFF3BF" class="a-blink"/>`).join('')}</g>
   <rect x="0" y="330" width="640" height="70" fill="#C9B79C"/>
   <g clip-path="url(#beltClip)"><g class="a-belt">${Array.from({length:10},(_,i)=>`<g transform="translate(${-80+i*80} 0)"><rect x="0" y="262" width="44" height="38" rx="4" fill="#D9A066" stroke="#8D6234" stroke-width="3"/><path d="M0 276H44" stroke="#8D6234" stroke-width="2"/><circle cx="22" cy="288" r="7" fill="${K.red}" opacity=".85" class="stampmk"/></g>`).join('')}</g></g>
   <defs><clipPath id="beltClip"><rect x="20" y="200" width="600" height="110"/></clipPath></defs>
   <rect x="20" y="300" width="600" height="18" rx="9" fill="${K.ink}"/>${Array.from({length:15},(_,i)=>`<circle cx="${40+i*40}" cy="309" r="5" fill="#6B7A99"/>`).join('')}
   <path d="M40 318V350M600 318V350" stroke="${K.ink}" stroke-width="8"/>
   <g class="only0">${P(330,250,K.blue)}<g class="a-stamp"><path d="M354 214L368 186" stroke="${K.blue}" stroke-width="12" stroke-linecap="round"/><rect x="356" y="180" width="26" height="16" rx="3" fill="${K.ink}"/><rect x="362" y="196" width="14" height="40" fill="#8D6234"/><rect x="354" y="236" width="30" height="10" rx="2" fill="${K.red}"/></g>
     <path d="M346 168q6 10 0 14q-6 -4 0 -14z" fill="#74C0FC" class="a-blink"/>${tag(250,90,'Làm bằng tay',K.blue)}</g>
   <g class="only1"><rect x="330" y="128" width="52" height="24" rx="6" fill="${K.ink}"/><path d="M356 140V96H420" stroke="${K.ora}" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="356" cy="140" r="10" fill="${K.ink}"/><circle cx="356" cy="96" r="9" fill="${K.ink}"/>
     <g class="a-stamp f"><path d="M420 96V200" stroke="${K.ora}" stroke-width="12"/><rect x="404" y="200" width="32" height="12" rx="3" fill="${K.ink}"/><rect x="408" y="212" width="24" height="34" fill="#868E96"/><rect x="402" y="246" width="36" height="10" rx="2" fill="${K.red}"/></g>
     <circle cx="342" cy="120" r="4" fill="#51CF66" class="a-blink"/>${tag(430,90,'Máy tự làm',K.ora)}</g>`,
  /* ---- 2. work: then (commute, office) and now (home, video call) ---- */
  workShift:`${split('Trước','Nay')}
   <rect x="0" y="300" width="320" height="60" fill="#868E96"/><path d="M0 330H320" stroke="#fff" stroke-width="3" stroke-dasharray="16 12"/>
   <g clip-path="url(#roadL)">${car(324,K.red,9,1)}${bike(350,K.blue,11,3)}${car(352,K.yel,10,6)}${bike(324,K.pur,12,8)}${car(324,'#495057',9,5.5)}</g><defs><clipPath id="roadL"><rect x="0" y="250" width="318" height="120"/></clipPath><clipPath id="roadR"><rect x="322" y="300" width="318" height="70"/></clipPath></defs>
   <rect x="200" y="96" width="96" height="204" fill="#fff" stroke="${K.ink}" stroke-width="4"/>${[0,1,2,3,4].map(r=>[0,1].map(c=>`<rect x="${212+c*42}" y="${108+r*36}" width="30" height="24" fill="${K.sky}"/>`).join('')).join('')}
   ${clock(90,120,42,2.5)}<g data-s="2"><text x="90" y="200" text-anchor="middle" class="st2">1–2 giờ / ngày</text></g>
   <g data-s="1">${home(360,150,240,170,K.grn)}<rect x="380" y="278" width="200" height="10" rx="3" fill="#8D6234"/>${laptop(440,206,90,`<g>${[0,1,2,3].map(i=>`<g class="a-blink" style="animation-delay:${i*.5}s"><rect x="${449+(i%2)*37}" y="${215+Math.floor(i/2)*21}" width="33" height="18" rx="3" fill="${[K.blue,K.ora,K.pur,K.grn][i]}"/><circle cx="${465+(i%2)*37}" cy="${222+Math.floor(i/2)*21}" r="5" fill="${K.skin}"/></g>`).join('')}</g>`)}
     ${P(410,278,K.blue,{s:.9})}<g><rect x="546" y="258" width="18" height="20" rx="3" fill="#fff" stroke="${K.ink}" stroke-width="3"/>${[0,1].map(i=>`<path d="M${551+i*8} 252q-4 -8 0 -16" stroke="#ADB5BD" stroke-width="3" fill="none" class="a-steam" style="animation-delay:${i*.7}s"/>`).join('')}</g></g>
   <g data-s="2"><g class="pop2">${tag(360,60,'+ 22 giờ / tháng',K.grn)}</g></g>
   <g data-s="3">${P(600,320,K.yel,{s:.6,hair:'#5C3A20'})}<path d="M584 244q8 -12 16 0q8 -12 16 0q0 10 -16 20q-16 -10 -16 -20z" fill="${K.red}" class="a-bob"/></g>
   <g data-s="4"><rect x="196" y="72" width="104" height="30" rx="6" fill="${K.red}"/><text x="248" y="93" text-anchor="middle" class="st5 w">– tiền thuê</text></g>`,
  /* ---- 3. work online, the costs: alone at the desk, work late into the night ---- */
  workHarm:`<rect width="640" height="400" fill="#33415C"/><rect x="40" y="40" width="150" height="120" rx="4" fill="#1B2A44" stroke="#8D7B63" stroke-width="6"/><circle cx="140" cy="86" r="22" fill="#FFF3BF"/><circle cx="152" cy="80" r="20" fill="#1B2A44"/><path d="M115 40V160" stroke="#8D7B63" stroke-width="4"/>
   <rect x="0" y="320" width="640" height="80" fill="#2A3550"/><rect x="170" y="272" width="300" height="12" rx="3" fill="#8D6234"/><path d="M190 284V330M450 284V330" stroke="#5C3A20" stroke-width="8"/>
   ${laptop(330,204,100,`<rect x="338" y="212" width="84" height="46" fill="#A5D8FF" class="a-blink"/>`)}${P(270,272,K.blue,{sad:1})}
   <g data-s="1">${[110,560].map(x=>`<g opacity=".55"><path d="M${x-26} 330V250Q${x-26} 228 ${x} 228Q${x+26} 228 ${x+26} 250V330" fill="none" stroke="#C9D3E3" stroke-width="4" stroke-dasharray="10 8"/><circle cx="${x}" cy="200" r="16" fill="none" stroke="#C9D3E3" stroke-width="4" stroke-dasharray="8 6"/></g>`).join('')}
     <g class="a-blink"><rect x="214" y="136" width="70" height="40" rx="14" fill="#fff"/><text x="249" y="163" text-anchor="middle" class="st2">…</text></g></g>
   <g data-s="2">${clock(560,90,40,3)}<text x="560" y="156" text-anchor="middle" class="st2 w">23:00</text>${notif(400,170,'Gửi gấp nhé',0)}${notif(450,216,'Họp lúc 22h?',1.2)}</g>
   <g data-s="3"><path d="M600 330V190M636 330V190" stroke="#C9D3E3" stroke-width="6"/>${[0,1,2,3].map(i=>`<path d="M600 ${310-i*36}H636" stroke="#C9D3E3" stroke-width="5"/>`).join('')}<circle cx="618" cy="176" r="9" fill="${K.yel}"/></g>`,
  /* ---- 4. study: then (classroom) and now (video lessons, reaching remote areas) ---- */
  studyShift:`${split('Trước','Nay')}
   <rect x="30" y="60" width="260" height="120" rx="6" fill="#2B6A4F" stroke="#8D6234" stroke-width="8"/>${[0,1,2].map(i=>`<path d="M50 ${92+i*28}H${230-i*40}" stroke="#fff" stroke-width="5" stroke-linecap="round" pathLength="1" class="a-dash d${i}"/>`).join('')}
   ${P(260,280,K.pur,{s:.9})}<path d="M240 222L210 170" stroke="${K.pur}" stroke-width="10" stroke-linecap="round"/>
   ${[0,1,2].map(i=>`<g>${P(60+i*70,350,[K.blue,K.ora,K.grn][i],{s:.7})}<rect x="${34+i*70}" y="330" width="52" height="10" rx="2" fill="#8D6234"/></g>`).join('')}
   <g data-s="1"><rect x="370" y="60" width="220" height="160" rx="14" fill="${K.ink}"/><rect x="382" y="72" width="196" height="122" rx="4" fill="#E7F0FF"/>${P(480,190,K.pur,{s:.8})}
     <rect x="390" y="204" width="180" height="6" rx="3" fill="#495057"/><rect x="390" y="204" width="180" height="6" rx="3" fill="${K.ora}" class="a-prog"/></g>
   <g data-s="2"><g class="a-spin" style="transform-origin:410px 260px;animation-duration:3s"><path d="M410 240a20 20 0 1 1 -20 20" fill="none" stroke="${K.grn}" stroke-width="6" stroke-linecap="round"/><path d="M386 250l4 12 11 -6z" fill="${K.grn}"/></g><text x="440" y="268" class="st2">Xem lại</text></g>
   <g data-s="3">${home(520,330,70,40,K.ora)}${wifi(555,262,1)}<text x="555" y="390" text-anchor="middle" class="st4">vùng xa</text></g>`,
  /* ---- 5. study online, the costs: no device or signal, endless notifications ---- */
  studyHarm:`<rect width="640" height="400" fill="${K.wall}"/><rect x="320" width="320" height="400" fill="#F8EDE3"/>
   ${home(80,200,160,130,K.blue)}${laptop(120,250,80)}${P(160,330,K.grn,{s:.7})}${wifi(160,130,1)}<text x="160" y="374" text-anchor="middle" class="st2">Thành phố</text>
   ${home(400,200,160,130,K.ora)}${P(480,330,K.yel,{s:.7,sad:1})}<g data-s="1"><g class="pop2">${wifi(480,130,0)}<path d="M450 70l60 60M510 70l-60 60" stroke="${K.red}" stroke-width="8" stroke-linecap="round"/></g></g><text x="480" y="374" text-anchor="middle" class="st2">Vùng xa</text>
   <g data-s="2">${notif(14,24,'Game mới!',0,K.pur)}${notif(176,40,'5 tin nhắn',1,K.ora)}${notif(40,150,'Video hot',2,K.red)}</g>
   <g data-s="4"><rect x="250" y="210" width="60" height="110" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="3"/><rect x="258" y="218" width="44" height="94" rx="4" fill="${K.red}" class="a-fill"/><text x="280" y="200" text-anchor="middle" class="st4">giờ màn hình</text></g>`,
  /* ---- 6. shopping: then (market, cash) and now (app, QR, delivery) ---- */
  shopShift:`${split('Trước','Nay')}
   <path d="M30 120H290L276 160H44Z" fill="#fff"/>${[0,1,2,3,4,5].map(i=>`<path d="M${30+i*43.3} 120h21.6l-2 40h-21z" fill="${K.red}"/>`).join('')}<rect x="44" y="160" width="232" height="10" fill="#8D6234"/><path d="M52 170V300M268 170V300" stroke="#8D6234" stroke-width="8"/>
   <rect x="60" y="236" width="200" height="22" rx="4" fill="#8D6234"/>${[0,1,2,3,4,5,6].map(i=>`<circle cx="${80+i*27}" cy="226" r="12" fill="${[K.ora,K.yel,K.grn,K.red][i%4]}"/>`).join('')}${P(160,226,K.grn,{s:.8})}
   <g class="a-walk2">${P(0,360,K.blue,{s:.8})}<rect x="18" y="300" width="26" height="16" rx="3" fill="#69DB7C" stroke="${K.grn}" stroke-width="2"/></g>
   <g data-s="1"><rect x="380" y="56" width="120" height="220" rx="18" fill="${K.ink}"/><rect x="390" y="74" width="100" height="184" rx="4" fill="#fff"/>${[0,1,2,3,4,5].map(i=>`<rect x="${396+(i%2)*46}" y="${80+Math.floor(i/2)*52}" width="40" height="44" rx="4" fill="${[K.sky,'#FFE8CC','#E6FCF5'][i%3]}"/>`).join('')}
     <g class="a-bob"><path d="M520 120h12l10 40h38l8 -28h-52" stroke="${K.ora}" stroke-width="6" fill="none" stroke-linejoin="round"/><circle cx="552" cy="172" r="6" fill="${K.ink}"/><circle cx="576" cy="172" r="6" fill="${K.ink}"/></g>
     <g transform="translate(540 200)"><rect width="64" height="64" rx="4" fill="#fff" stroke="${K.ink}" stroke-width="3"/>${[[6,6],[40,6],[6,40]].map(([x,y])=>`<rect x="${x}" y="${y}" width="18" height="18" fill="${K.ink}"/>`).join('')}${[[30,30],[44,44],[30,48],[48,30]].map(([x,y])=>`<rect x="${x}" y="${y}" width="8" height="8" fill="${K.ink}"/>`).join('')}</g>
     <rect x="322" y="330" width="318" height="40" fill="#868E96"/><g clip-path="url(#roadR)"><g class="a-drive r" style="animation-duration:5s">${'<g transform="translate(300 0)">'}<circle cx="0" cy="362" r="8" fill="${K.ink}"/><circle cx="40" cy="362" r="8" fill="${K.ink}"/><path d="M0 362L14 346H36L40 362" stroke="${K.grn}" stroke-width="6" fill="none"/><rect x="-6" y="320" width="26" height="22" rx="3" fill="${K.ora}"/><circle cx="28" cy="326" r="8" fill="${K.grn}"/></g></g></g></g>`,
  /* ---- 7. consumerism: the loop that never closes ---- */
  consumer:`<rect width="640" height="400" fill="${K.wall}"/><circle cx="320" cy="200" r="138" fill="none" stroke="${K.line}" stroke-width="10"/>
   <g data-s="4"><g class="a-spin" style="transform-origin:320px 200px;animation-duration:6s"><circle cx="320" cy="62" r="11" fill="${K.ora}"/><path d="M332 54l14 8 -14 8z" fill="${K.ora}"/></g><text x="320" y="196" text-anchor="middle" class="st1">Mua · khoe ·</text><text x="320" y="224" text-anchor="middle" class="st1">muốn thêm</text></g>
   ${[['Thấy quảng cáo',320,62,1,`<rect x="-16" y="-26" width="32" height="52" rx="6" fill="${K.ink}"/><rect x="-11" y="-19" width="22" height="34" fill="${K.yel}"/><path d="M0 -12l3 7h7l-6 4 2 7 -6 -4 -6 4 2 -7 -6 -4h7z" fill="${K.red}"/>`],
     ['Mua',458,200,2,`<path d="M-22 -16h8l8 30h26l6 -22h-38" stroke="${K.ora}" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="-2" cy="22" r="5" fill="${K.ink}"/><circle cx="16" cy="22" r="5" fill="${K.ink}"/>`],
     ['Khoe lên mạng',320,338,3,`<rect x="-22" y="-16" width="44" height="32" rx="6" fill="${K.blue}"/><circle cx="0" cy="0" r="10" fill="#fff"/><circle cx="0" cy="0" r="5" fill="${K.blue}"/><path d="M14 -24q4 -6 8 0q4 -6 8 0q0 6 -8 12q-8 -6 -8 -12z" fill="${K.red}" class="a-bob"/>`],
     ['Thấy thiếu',182,200,4,`<path d="M-20 -6h40v26h-40z" fill="#D9A066" stroke="#8D6234" stroke-width="3"/><path d="M-20 -6l8 -12h24l8 12" fill="none" stroke="#8D6234" stroke-width="3"/><text x="0" y="14" text-anchor="middle" class="st2">?</text>`]]
     .map(([t,x,y,s,ic])=>`<g data-s="${s}"><circle cx="${x}" cy="${y}" r="44" fill="#fff" stroke="${K.ink}" stroke-width="4"/><g transform="translate(${x} ${y})">${ic}</g><text x="${x}" y="${y+(y>300?-56:y<100?72:72)}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}`};
  $$('svg[data-scene]').forEach(v=>{v.innerHTML=S[v.dataset.scene]||''});
  /* the two "lợi / hại" slides weigh their points on a balance */
  const IMP={sAutoImpact:[['năng suất','an toàn','việc mới'],['mất việc','người yếu thế','học lại']],sAdsPC:[['thông tin','nội dung miễn phí','cửa hàng nhỏ'],['theo dõi','mua bốc đồng','trẻ em']]};
  Object.keys(IMP).forEach(id=>{const s=$('#'+id);if(!s)return;const sc=Scale($('.impsvg',s),'Tích cực','Tiêu cực',['#18794E','#B42318']),[pl,mi]=IMP[id];
    STEP[id]=(s,n)=>{const a=pl.slice(0,Math.min(n,3)),b=mi.slice(0,Math.max(0,n-3));sc.set(a,b,n>=6?0:Math.max(-11,Math.min(11,(b.length-a.length)*4)));n>=6?SFX.chime():n>3?SFX.thud():SFX.pop(n+1)};
    ENTER[id]=s=>STEP[id](s,stepOf(s))});
})();

/* ================= Vocab Bank tracker: how many of the 25 terms the class has opened ================= */
const SEEN=new Set();const vbc=document.createElement('button');vbc.className='ebtn vbc';vbc.title='Từ vựng Vocab Bank đã mở';
const paintVB=()=>{vbc.textContent=`Vocab ${SEEN.size}/${Object.keys(VM).length}`;vbc.title=[...SEEN].join(' · ')||'Chưa mở từ nào'};paintVB();
const syncVB=()=>setTimeout(()=>{const n=SEEN.size;$$('.vt.show').forEach(t=>{const k=(t.dataset.en||'').toLowerCase();if(VM[k])SEEN.add(k)});if(SEEN.size>n){paintVB();vbc.classList.remove('bump');void vbc.offsetWidth;vbc.classList.add('bump')}},0);
document.addEventListener('click',syncVB);document.addEventListener('keydown',syncVB);
vbc.onclick=()=>{const all=$$('.vt',slides[cur]).filter(x=>x.offsetParent);all.forEach(x=>{x.classList.add('show');const k=x.dataset.en.toLowerCase();if(VM[k])SEEN.add(k)});paintVB();if(all.length)SFX.whoosh()};

/* ---------- step 2: lay the "benefit" bricks of prompt 1 in one chain, why → so, joined by linking words ---------- */
const CHAIN=[['Đỡ 1–2 giờ đi lại mỗi ngày','Tầng ①',2,''],['Có giờ nghỉ, lo cho gia đình: cân bằng công việc – cuộc sống','Tầng ②',5,'so · As a result'],
 ['Đỡ mệt nên tập trung hơn: năng suất tăng','Tầng ②',2,'because'],['Công ty bớt tiền thuê văn phòng','Tầng ③',2,'In addition'],['Bớt xe giờ cao điểm','Tầng ③',3,'Moreover']];
$('#sChain .chain').innerHTML=`<div class="chrow">${CHAIN.map((c,i)=>`${i?`<span class="chlink" data-s="${i+1}"><em>${c[3]}</em></span>`:''}<div class="chn" data-s="${i+1}"><span class="chf">${c[1]}</span><p>${c[0]}</p><span class="chl" style="--ac:${AXC[c[2]-1]}"><i>${c[2]}</i>${AXN[c[2]-1]}</span></div>`).join('')}</div>
 <p class="chend" data-s="6">Mỗi mắt xích = <b>một câu</b> · nối bằng <b>so, As a result, because, In addition, Moreover</b></p>`;

/* guided writing: body paragraph 1 = counter-argument (Admittedly…) → rebuttal (However…), rebuttal longer */
const WR={
 A:{tree:'Chuỗi lập luận chính',mg:'wfh',S:[
  ['Câu chủ đề','br','Mái + cột "Lợi ích"','On the other hand, I believe that …, and the most significant one is …','On the other hand, I believe that the benefits of <span class="vb">remote working</span> are greater, and the most significant one is the time it saves.'],
  ['Mắt xích 1','q1','Đỡ 1–2 giờ đi lại','Employees no longer …, so they can …','Employees no longer face a long daily <span class="vb">commute</span>, so they can spend those hours resting, exercising or looking after their families.'],
  ['Mắt xích 2','q2','Cân bằng công việc – cuộc sống','As a result, they …','As a result, they enjoy a better <span class="vb">work-life balance</span> and feel less stressed.'],
  ['Mắt xích 3','q2','Đỡ mệt → tập trung → năng suất','This flexibility can even …, because …','This flexibility can even <span class="vb">boost productivity</span>, because staff who are less tired tend to concentrate better.'],
  ['Mắt xích 4','q3','Công ty bớt tiền thuê · bớt xe','In addition, …, and …','In addition, companies can reduce office rents, and cities have fewer vehicles on the roads during rush hour.']]},
 B:{tree:'Phản đề → phản bác',mg:'kidgame',rebut:1,S:[
  ['Mở phản đề','ph','Cột "Có lợi": game rèn tư duy','Admittedly, some …, especially …, develop …','Admittedly, some video games, especially strategy and puzzle games, develop problem-solving skills and teamwork.'],
  ['Phản bác','rb','Chỉ khi chơi ít, chọn kỹ','However, this benefit only applies when …','However, this benefit only applies when children play for a limited time and choose suitable games.'],
  ['Phản bác · thực tế','rb','Thực tế: hàng giờ, game gây nghiện','In reality, many children spend hours on …','In reality, many children spend hours on violent or highly <span class="vb">addictive</span> games that are designed to keep them playing.'],
  ['Phản bác · thêm','rb','Chương trình giáo dục: phần nhỏ','Moreover, … are only a small part of …','Moreover, educational TV programmes are only a small part of what young viewers watch.'],
  ['Câu chốt','ck','Lợi ích không bù được tác hại','Therefore, the possible benefits do not cancel out …','Therefore, the possible benefits do not cancel out the harm that too much <span class="vb">screen time</span> does to children\'s minds.']]}};
$$('.wslide').forEach(s=>{const D=WR[s.dataset.w],S=D.S;
  $('.wplan',s).innerHTML=`<div class="wtree"><span class="mg" data-mg="${D.mg}"></span><b>${D.tree}</b></div><ol class="wlist">${S.map(x=>`<li><span class="wsrc ${x[1]}">${x[0]}</span><span class="wleaf">${esc(x[2])}</span></li>`).join('')}</ol>`;
  $('.wmain',s).innerHTML=S.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${S.length}</span><div class="wfrom"><span class="wsrc ${x[1]}">${x[0]}</span><span class="wleaf">${esc(x[2])}</span></div><p class="hnt">${x[3]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[4]}</p></div>`).join('')+
   `<div class="ws all" data-k="5"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${S.map((x,i)=>D.rebut?`<span class="${i?'rp':'cp'}">${x[4]}</span>`:x[4]).join(' ')}</p></div></div></div>`;
  STEP[s.id]=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
    s.classList.toggle('full',n===5);if(n===5)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===5?SFX.chime():SFX.pop(n+1)}});
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});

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
const EDSEL='.fml b,.fml span,.fmax b,.fmq li,.fbk span,.fmr,.fmend,.tfask p,.tfsrc,.tcore,.cbf span,.stp b,.stp p,.chn p,h1,h2,p,li,.lab,.ax b,.kh,.mc,.mq,.ft b,.rt b,.tcard b,.use b,figcaption,.lt b,.idv,.idk span,.leaf>span,.tpill,.brp,.troot2 b,.troot2 span,.fru b,.mq2,.dv,.dn2,.chot p,.ffl span,.froof b,.bk span,.bq,.ra,.bprompt p,.asrc,.av,.rwhy p,.spk .dv,.mq2,.essay p,.rbx p';
const SKIP=new Set(['sWrite','sWriteB']);
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(SKIP.has(s.id))return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer,.calc,.b2')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e})});
/* allowlist sanitizer: only inline text formatting survives; spans keep a class, everything else loses every attribute */
const OKTAG=new Set(['B','I','U','EM','STRONG','SPAN','BR','SUB','SUP']);
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3)return;if(c.nodeType!==1){c.remove();return}
    walk(c);if(!OKTAG.has(c.tagName)){c.replaceWith(...c.childNodes);return}
    [...c.attributes].forEach(a=>{if(!(c.tagName==='SPAN'&&a.name==='class'))c.removeAttribute(a.name)})})};
  walk(t.content);return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)});tagVB(document)}
const DRAFT_KEY='wt2tech:draft2';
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
if($('#sLens'))STEP.sLens($('#sLens'),0);STEP.sIdeas($('#sIdeas'),0);$$('.wslide').forEach(w=>STEP[w.id](w,0));
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
