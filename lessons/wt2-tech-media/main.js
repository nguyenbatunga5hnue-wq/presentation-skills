(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slides=$$('.slide');let cur=0;
const editing=()=>document.body.classList.contains('editing');

/* ================= lesson data ================= */
/* Vocab Bank (Chuyên đề 2 · Công nghệ, truyền thông & lao động): "Từ vựng trọng tâm" of the six areas + the teacher's job words */
const VG={m1:['Việc làm & AI','#1F5FD6'],m2:['Làm & học từ xa','#18794E'],m3:['Mạng xã hội','#8E3FB0'],m4:['Quảng cáo','#C25E0C'],m5:['Trẻ em & màn hình','#0E7490'],m6:['Dữ liệu','#B42318']};
const V=[
 ['m1','automation','tự động hóa','automation replaces repetitive jobs'],
 ['m1','artificial intelligence','trí tuệ nhân tạo','AI can now translate, write and analyse data'],
 ['m1','job displacement','mất việc do công nghệ','AI-driven job displacement'],
 ['m1','retrain / upskill','đào tạo lại / nâng cao kỹ năng','retrain workers for new roles'],
 ['m1','low-skilled workers','lao động kỹ năng thấp','low-skilled workers are most at risk'],
 ['m1','boost productivity','tăng năng suất','technology can boost productivity'],
 ['m1','repetitive tasks','công việc lặp đi lặp lại','machines take over repetitive tasks'],
 ['m1','assembly line','dây chuyền lắp ráp','work on an assembly line'],
 ['m1','manual labour','lao động chân tay','reduce the need for manual labour'],
 ['m2','remote working','làm việc từ xa','the rise of remote working'],
 ['m2','commute','quãng đường đi làm hằng ngày','a long daily commute'],
 ['m2','work-life balance','cân bằng công việc – cuộc sống','maintain a healthy work-life balance'],
 ['m2','face-to-face interaction','giao tiếp trực tiếp','less face-to-face interaction'],
 ['m2','hybrid working','làm việc kết hợp','adopt a hybrid working model'],
 ['m3','algorithm','thuật toán','algorithms promote sensational content'],
 ['m3','misinformation','thông tin sai lệch','spread misinformation online'],
 ['m3','echo chamber','buồng vang','trapped in an echo chamber'],
 ['m3','social media addiction','nghiện mạng xã hội','a growing problem of social media addiction'],
 ['m3','digital divide','khoảng cách số','bridge the digital divide'],
 ['m3','stay connected','giữ liên lạc','stay connected with relatives abroad'],
 ['m4','consumerism','chủ nghĩa tiêu dùng','a culture of consumerism'],
 ['m4','targeted advertising','quảng cáo nhắm mục tiêu','targeted advertising aimed at children'],
 ['m4','impulse buying','mua sắm bốc đồng','encourage impulse buying'],
 ['m4','materialistic','chạy theo vật chất','a materialistic lifestyle'],
 ['m4','role model','hình mẫu','celebrities act as role models for the young'],
 ['m4','influencer','người có sức ảnh hưởng','social media influencers'],
 ['m5','screen time','thời gian dùng màn hình',"limit children's screen time"],
 ['m5','addictive','gây nghiện','video games can be highly addictive'],
 ['m5','attention span','khả năng tập trung','a shorter attention span'],
 ['m5','sedentary','ít vận động','a sedentary lifestyle'],
 ['m5','literacy skills','kỹ năng đọc viết','a decline in literacy skills'],
 ['m5','problem-solving skills','kỹ năng giải quyết vấn đề','develop problem-solving skills'],
 ['m6','personal data','dữ liệu cá nhân','collect and store personal data'],
 ['m6','data breach','rò rỉ dữ liệu','a major data breach'],
 ['m6','privacy concerns','lo ngại về quyền riêng tư','raise serious privacy concerns'],
 ['m6','personalised services','dịch vụ cá nhân hóa','personalised recommendations'],
 ['m6','data protection laws','luật bảo vệ dữ liệu','introduce strict data protection laws'],
 ['m6','give consent','đồng ý, cho phép','users rarely read what they give consent to']];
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
const SUBS=['Việc làm & AI','Làm & học từ xa','Mạng xã hội','Quảng cáo','Màn hình','Dữ liệu'];
const rmap=(at,sub,reveal)=>`<div class="rmap">${STOPS.map((s,i)=>`<div class="rst${i+1<at?' dn':''}${i+1===at?' cur':''}"${reveal?` data-s="${i+1}"`:''}>
  <span class="rmh">${miniHouse(i+1)}</span><b><i>${i+1}</i>${s[0]}</b><span class="rds">${s[1]}</span>
  ${i===1?`<span class="rsub">${SUBS.map((x,j)=>`<em class="${sub===j+1?'on':''}">${x}</em>`).join('')}</span>`:''}</div>`).join('<span class="rarr"></span>')}</div>`;
/* ================= P1 · the essay as a house: foundation = 6 axes, frame = thinking frame, bricks = lenses, roof = opinion ================= */
(()=>{const svg=$('#houseSvg');
  svg.innerHTML=`<g class="hfound" data-s="1">${['Việc làm','Từ xa','Mạng xã hội','Quảng cáo','Màn hình','Dữ liệu'].map((t,i)=>`<rect x="${66+i*79}" y="352" width="76" height="46" rx="6" fill="${AXC[1]}" opacity="${1-i*.08}"/><text x="${104+i*79}" y="381" text-anchor="middle" class="fdt sm">${t}</text>`).join('')}<path d="M40 400h520" stroke="#10222B" stroke-width="5"/></g>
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

/* ================= P3 · Ideas Bank: the city council (document 2.7), run as the chair sees it.
   Each part of the proposal is read → the chair (the class) agrees or objects → object: the proposer and allies persuade,
   the chair is asked again after each turn, until the chair agrees → then the other departments critique →
   finally the chair settles: pass / pass with conditions / reject. A wrong pick shows why; the right one shows
   the settled text and the Ideas Bank sentences (verbatim from the document). Minutes keep the chain. ================= */
const SEATS=[['ct','Lãnh đạo thành phố'],['cd','Công đoàn tổng đài'],['ng','Hội người cao tuổi'],['an','Chuyên gia an ninh dữ liệu'],['cc','Công chức trẻ']];
const SEATN=Object.fromEntries(SEATS);
const IB={
 auto:['Năng suất','<span class="vb">Automation</span> takes over repetitive tasks, so workers can focus on creative and higher-value work.'],
 retrain:['Giải pháp','Governments and companies should invest in retraining programmes so that workers can move into the new jobs that technology creates.'],
 law:['Rủi ro dữ liệu','<span class="vb">Personal data</span> can be leaked, sold or used to manipulate users, who often have little control over it, so strong data protection laws are needed.'],
 flex:['Linh hoạt','<span class="vb">Remote working</span> saves hours of commuting and lets employees organise their time around family needs.'],
 lonely:['Cô lập','Working or studying online for long periods can cause loneliness and weaker social skills because <span class="vb">face-to-face interaction</span> is reduced.'],
 hybrid:['Giải pháp cân bằng','A hybrid model, with some days at home and some in the office, keeps most of the benefits while limiting isolation.']};
/* motion: proposal, proposer [seat, view, must-use words], persuasion turns (if the chair objects), critiques (once the chair agrees),
   the right decision, the settled text, why each wrong pick is wrong, Ideas Bank keys */
const MOT=[
 {mg:'robot',k:'A',q:'Dùng chatbot AI thay một nửa nhân viên tổng đài dịch vụ công',
  pro:['ct','Chatbot trả lời 24/7 các câu hỏi lặp lại, người dân không phải chờ máy, thành phố tiết kiệm ngân sách.',['automation','boost productivity','repetitive tasks']],
  per:[['ct','Giữ việc bằng mọi giá sẽ làm dịch vụ công lạc hậu; người bị thay sẽ được đào tạo lại để giám sát chatbot.',['retrain / upskill']],
       ['cc','Vẫn giữ một nửa tổng đài viên cho các ca khó và người cao tuổi; chatbot chỉ xử lý câu hỏi đơn giản.',['repetitive tasks']],
       ['an','Tôi đồng ý nếu có quy định bảo vệ dữ liệu và kiểm tra độc lập trước khi chạy chatbot.',['personal data']]],
  crit:[['cd','Hàng trăm người sẽ mất việc, phần lớn đã ngoài 40 tuổi và khó tìm việc mới.',['job displacement','low-skilled workers','retrain / upskill']],
        ['ng','Người già cần nói chuyện với người thật; máy khó hiểu giọng địa phương và các câu hỏi phức tạp.',['digital divide','face-to-face interaction','stay connected']],
        ['an','Chatbot lưu số căn cước, địa chỉ của hàng triệu người; rò rỉ một lần là hậu quả rất lớn.',['personal data','data breach','privacy concerns']]],
  ans:'C',fin:'Đào tạo lại trước khi cắt giảm · giữ một nửa tổng đài viên cho ca khó và người cao tuổi · có quy định bảo vệ dữ liệu và kiểm tra độc lập',
  why:{Y:'Thông qua ngay thì người mất việc, người già và dữ liệu của dân đều chưa được bảo vệ',N:'Bác bỏ thì mất dịch vụ 24/7 và khoản tiết kiệm; công nghệ không dừng lại'},src:['auto','retrain','law']},
 {mg:'wfh',k:'B',q:'Cho công chức làm việc từ xa 2 ngày mỗi tuần',
  pro:['cc','Đỡ 2 tiếng đi lại mỗi ngày, có thời gian cho gia đình, làm việc tập trung hơn.',['remote working','commute','work-life balance']],
  per:[['cc','Xếp lịch luân phiên để ngày nào cũng có người trực tiếp dân.',['hybrid working']],
       ['ct','Đánh giá công chức theo kết quả công việc thay vì giờ ngồi ở cơ quan.',['boost productivity']]],
  crit:[['ng','Người dân đến cơ quan sẽ không gặp được ai để hỏi.',['face-to-face interaction']],
        ['cd','Ở nhà lâu dễ cô đơn, khó tách công việc khỏi đời sống; nhân viên mới khó học hỏi từ đồng nghiệp.',['work-life balance']]],
  ans:'C',fin:'Lịch trực luân phiên, luôn có người tiếp dân · đánh giá theo kết quả công việc · vài ngày vẫn lên cơ quan để gặp nhau',
  why:{Y:'Thông qua ngay thì dân đến không gặp ai, nhân viên dễ cô lập',N:'Bác bỏ thì mất 2 giờ mỗi ngày của hàng nghìn công chức'},src:['flex','lonely','hybrid']}];
const PICK={Y:'Thông qua',C:'Thông qua có điều kiện',N:'Bác bỏ'};
const RNDS=[['Vòng 1 · Đề xuất – Thuyết phục','8 phút',480],['Vòng 2 · Phản biện','12 phút',720],['Vòng 3 · Chốt','5 phút',300]];
/* each motion is a run of phases: proposal, chair asks, (objects: one persuasion, ask again … until the chair agrees), critiques, settle.
   The chair's answers per motion live in data-an{i} ('o' object / 'a' agree); an unanswered ask counts as agree. */
let TL=[];
function buildTL(s){TL=[];MOT.forEach((M,x)=>{const i=x+1,an=s.dataset['an'+i]||'';TL.push({i,t:'pro'});
  for(let r=0;;r++){TL.push({i,t:'ask',r});if(an[r]==='o'&&r<M.per.length){TL.push({i,t:'per',j:r});continue}break}
  M.crit.forEach((c,j)=>TL.push({i,t:'crit',j}));TL.push({i,t:'vote'})});s.dataset.steps=TL.length}
/* ---------- the meeting room, drawn as motion graphics (viewBox 1000×270, seen from the chair at the near end of the table) ---------- */
const ROOM=(()=>{
  const W=1000,H=270;
  const ORD=SEATS.map(x=>x[0]);
  const at=id=>{const i=ORD.indexOf(id),x=130+i*185;return {side:x>500?1:0,s:.82,x,y:206,ex:x}};
  const LOOK={
   ct:{skin:'#F1C7A1',out:'#24364F',hair:'#2B1D14',kind:'short'},
   cd:{skin:'#D9A47A',out:'#2F6FB3',hair:'#1F1A17',kind:'short'},
   ng:{skin:'#EBC09A',out:'#8C6A4F',hair:'#D5D5D5',kind:'bun'},
   an:{skin:'#F0C39B',out:'#343A40',hair:'#151515',kind:'messy'},
   cc:{skin:'#F3CDA8',out:'#3A7D5C',hair:'#3B2418',kind:'long'}};
  const hair=(k,c)=>({short:`<path d="M-25 -140Q-27 -170 0 -170Q27 -170 25 -140Q20 -156 0 -157Q-18 -157 -25 -140Z" fill="${c}"/>`,
    long:`<path d="M-30 -128Q-34 -172 0 -172Q34 -172 30 -128L32 -96H-32Z" fill="${c}"/>`,
    bun:`<circle cx="0" cy="-174" r="12" fill="${c}"/><path d="M-26 -136Q-28 -170 0 -170Q28 -170 26 -136Q20 -158 0 -158Q-20 -158 -26 -136Z" fill="${c}"/>`,
    messy:`<path d="M-26 -136Q-30 -168 -6 -172L2 -178L8 -171Q30 -170 26 -136Q22 -150 10 -156L4 -150L-4 -157Q-20 -154 -26 -136Z" fill="${c}"/>`})[k];
  const outfit=id=>({
   ct:`<path d="M-14 -100L0 -66L14 -100Z" fill="#fff"/><path d="M-4 -97H4L6 -64L0 -56L-6 -64Z" fill="#C92A2A"/><path d="M-14 -100L-4 -60M14 -100L4 -60" stroke="#132236" stroke-width="3"/>`,
   cd:`<path d="M-10 -100L0 -84L10 -100" stroke="#1E4F87" stroke-width="3" fill="none"/><rect x="-30" y="-60" width="22" height="14" rx="3" fill="#fff"/><path d="M-26 -53h14" stroke="#2F6FB3" stroke-width="2.5"/>`,
   ng:`<path d="M-16 -100L0 -60L16 -100" stroke="#6E513C" stroke-width="5" fill="none"/>${[0,1,2].map(i=>`<circle cx="0" cy="${-50+i*16}" r="3" fill="#E9DFCF"/>`).join('')}`,
   an:`<path d="M-30 -100Q0 -84 30 -100L26 -108Q0 -94 -26 -108Z" fill="#212529"/><g transform="translate(0 -52)"><rect x="-11" y="-6" width="22" height="18" rx="3" fill="#FAB005"/><path d="M-7 -6V-12a7 7 0 0 1 14 0V-6" fill="none" stroke="#FAB005" stroke-width="3"/></g>`,
   cc:`<path d="M-16 -100L0 -58L16 -100Z" fill="#F1E7D0"/><rect x="10" y="-74" width="14" height="18" rx="2" fill="#fff"/><path d="M13 -68h8M13 -63h8" stroke="#3A7D5C" stroke-width="2"/>`})[id];
  const person=id=>{const L=LOOK[id],P=at(id),dx=P.side?-4:4;
    return `<g class="dl" data-seat="${id}" transform="translate(${P.x.toFixed(1)} ${P.y.toFixed(1)}) scale(${P.s.toFixed(3)})"><g class="dlb">
     <rect x="-48" y="-158" width="96" height="158" rx="20" fill="#33414B"/><ellipse class="glow" cx="0" cy="-110" rx="78" ry="86"/>
     ${L.kind==='long'?hair('long',L.hair):''}
     <g class="arm"><path d="M38 -84L60 -150L62 -186" stroke="${L.out}" stroke-width="18" stroke-linecap="round" fill="none"/><circle cx="62" cy="-196" r="12" fill="${L.skin}"/></g>
     <path d="M-54 0V-62Q-54 -98 -18 -102H18Q54 -98 54 -62V0Z" fill="${L.out}"/>${outfit(id)}
     <rect x="-9" y="-118" width="18" height="20" fill="${L.skin}"/><circle cx="-24" cy="-136" r="5.5" fill="${L.skin}"/><circle cx="24" cy="-136" r="5.5" fill="${L.skin}"/>
     <ellipse cx="0" cy="-138" rx="24" ry="27" fill="${L.skin}"/>${L.kind==='long'?`<path d="M-24 -138Q-22 -168 0 -166Q22 -168 24 -138Q14 -156 -4 -154Q-16 -150 -24 -138Z" fill="${L.hair}"/>`:hair(L.kind,L.hair)}
     ${id==='cc'||id==='ng'?`<g fill="none" stroke="#343A40" stroke-width="2.2"><circle cx="${-9+dx}" cy="-139" r="7.5"/><circle cx="${9+dx}" cy="-139" r="7.5"/><path d="M${-1.5+dx} -139h3"/></g>`:''}
     ${id==='cd'?`<path d="M-26 -140Q-26 -172 0 -172Q26 -172 26 -140" fill="none" stroke="#212529" stroke-width="5"/><rect x="-32" y="-146" width="10" height="18" rx="4" fill="#212529"/><path d="M-27 -130Q-24 -116 -10 -118" stroke="#212529" stroke-width="3" fill="none"/>`:''}
     ${id==='ng'?`<path d="M-14 -124q4 3 8 0M6 -124q4 3 8 0" stroke="#B08968" stroke-width="1.6" fill="none"/>`:''}
     <path d="M${-15+dx} -150l10 -2M${5+dx} -152l10 2" stroke="#3B2A20" stroke-width="2.4" stroke-linecap="round"/>
     <circle cx="${-9+dx}" cy="-139" r="2.8" fill="#1D1D1D"/><circle cx="${9+dx}" cy="-139" r="2.8" fill="#1D1D1D"/>
     <path class="mc" d="M${-7+dx} -124Q${dx} -119 ${7+dx} -124" stroke="#7A3B2E" stroke-width="2.6" stroke-linecap="round" fill="none"/><ellipse class="mo" cx="${dx}" cy="-122" rx="6" ry="4.5" fill="#7A3B2E"/>
     <g class="bdg"><circle cx="-40" cy="-182" r="16"/><text x="-40" y="-175" text-anchor="middle"></text></g>
    </g></g>`};
  /* what lies on the table in front of each seat: a microphone (its light shows who has the floor) and a prop of their role */
  const prop=id=>{const P=at(id),s=P.s,px=P.x+46*s,py=P.y+6;
    const extra={ct:`<g transform="translate(18 -2)"><rect x="-16" y="-24" width="32" height="24" rx="2" fill="#fff" stroke="#ADB5BD" stroke-width="2"/><path d="M-10 -16h20M-10 -10h14" stroke="#C92A2A" stroke-width="2"/></g>`,
     cd:`<g transform="translate(18 -2)"><path d="M-14 0V-14Q-14 -26 0 -26Q14 -26 14 -14V0" fill="none" stroke="#212529" stroke-width="4"/><rect x="-18" y="-12" width="8" height="12" rx="3" fill="#212529"/><rect x="10" y="-12" width="8" height="12" rx="3" fill="#212529"/></g>`,
     ng:`<g transform="translate(18 -2)"><path d="M-8 0V-22M8 0V-22" stroke="#8D6234" stroke-width="3"/><path d="M-8 -22Q0 -34 8 -22" stroke="#8D6234" stroke-width="3" fill="none"/></g>`,
     an:`<g transform="translate(18 -2)"><path d="M-22 0H22L18 -6H-18Z" fill="#ADB5BD"/><path d="M-16 -6L-14 -34H14L16 -6Z" fill="#495057"/><path d="M-11 -10L-10 -30H10L11 -10Z" fill="#69DB7C" class="m-pulse"/></g>`,
     cc:`<g transform="translate(18 -2)"><path d="M-10 0V-18H10V0Z" fill="#fff" stroke="#ADB5BD" stroke-width="2"/><path d="M10 -14q8 0 8 6t-8 6" stroke="#ADB5BD" stroke-width="2" fill="none"/></g>`}[id];
    return `<g class="crp" data-seat="${id}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${s.toFixed(3)})">
     <ellipse cx="0" cy="0" rx="12" ry="4" fill="#343A40"/><path d="M0 0L-10 -30" stroke="#343A40" stroke-width="3"/><rect x="-14" y="-40" width="8" height="12" rx="4" fill="#212529" transform="rotate(-20 -10 -34)"/><circle class="mic" cx="-3" cy="-6" r="3"/>${extra}</g>`};
  const svg=`<svg class="crsvg" viewBox="0 0 ${W} ${H}" aria-hidden="true">
   <defs><linearGradient id="crSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A5D8FF"/><stop offset="1" stop-color="#E7F5FF"/></linearGradient></defs>
   <rect width="${W}" height="${H}" fill="#E9DFCF"/>
   ${[22,858].map(x=>`<rect x="${x}" y="10" width="120" height="90" rx="4" fill="url(#crSky)" stroke="#8D7B63" stroke-width="6"/><path d="M${x} 100V74L${x+24} 71V62L${x+48} 60V72L${x+76} 69V56L${x+120} 53V100Z" fill="#91A7BA"/><path d="M${x+60} 10V100" stroke="#8D7B63" stroke-width="5"/>`).join('')}
   <rect x="0" y="106" width="${W}" height="50" fill="#D4C1A4"/><path d="M0 106H${W}" stroke="#B89E7C" stroke-width="3"/>
   <rect x="0" y="156" width="${W}" height="${H-156}" fill="#56707B"/>
   <g transform="translate(500 50)"><circle r="30" fill="#FFF8EE" stroke="#8D7B63" stroke-width="5"/><path d="M0 0V-18M0 0L13 7" stroke="#10222B" stroke-width="4" stroke-linecap="round"/><circle r="3" fill="#10222B"/></g>
   <g class="crppl">${ORD.map(person).join('')}</g>
   <rect x="20" y="200" width="960" height="18" rx="4" fill="#A9764D"/><rect x="34" y="218" width="932" height="52" fill="#7A4E2D"/><path d="M34 218H966" stroke="#5C3A20" stroke-width="4"/>
   ${ORD.map(prop).join('')}
  </svg>`;
  const tags=ORD.map(id=>{const P=at(id);return `<span class="crn" data-seat="${id}" style="left:${(P.x/W*100).toFixed(2)}%;top:86%">${SEATN[id]}</span>`}).join('');
  return {svg,tags,px:id=>at(id).x/W,py:.36}})();
(()=>{const s=$('#sIdeas');buildTL(s);
  s.innerHTML=`<div class="hdr"><h2>Phiên họp Hội đồng thành phố</h2><span class="rndc"></span><div class="idots">${MOT.map((m,i)=>`<i data-i="${i+1}"></i>`).join('')}</div></div>
  <div class="croom">
   <div class="crscreen">${MOT.map((m,i)=>`<div class="scr" data-i="${i+1}"><span class="mg" data-mg="${m.mg}"></span><div><span class="lab">Kiến nghị · phần ${m.k}</span><p class="mq2">${m.q}</p><span class="mfor hot">Có nên thông qua không?</span></div></div>`).join('')}</div>
   <div class="crcam">${ROOM.svg}${ROOM.tags}</div>
   <div class="crbub"></div>
   <div class="dans">${MOT.map((m,i)=>`<div class="ans" data-i="${i+1}"><p class="av"><b>Chốt (${m.k}): ${PICK[m.ans]}</b> · ${m.fin}</p>${m.src.map(k=>`<p class="asrc"><span class="lab">Ideas Bank · ${IB[k][0]}</span>${IB[k][1]}</p>`).join('')}</div>`).join('')}</div>
  </div>
  <div class="desk"><span class="mg" data-mg="chair"></span>
   <div class="dask"><span class="lab">Chủ tọa (cả lớp)</span><p class="dq"></p><div class="vbtn"></div><p class="dfb"></p></div>
   <div class="rts">${RNDS.map((r,i)=>`<div class="timer sm2 rt rt${i+1}" data-sec="${r[2]}" data-label="Vòng ${i+1}"></div>`).join('')}</div>
   <div class="crmin"><span class="lab">Biên bản</span><ol class="mlog"></ol></div>
  </div>`;
  /* the chair's buttons: agree / object after the proposal and after each persuasion; pass / with conditions / reject at the end */
  s.addEventListener('click',e=>{if(editing())return;const i=+s.dataset.mi,M=MOT[i-1];if(!i)return;
    const c=e.target.closest('[data-c]');if(c&&s.classList.contains('kchair')){const n=stepOf(s),P=TL[n-1];
      s.dataset['an'+i]=(s.dataset['an'+i]||'').slice(0,P.r)+c.dataset.c;buildTL(s);SFX.ding();setStep(s,n+1);return}
    const b=e.target.closest('.vote[data-v]');if(!b||!s.classList.contains('kvote'))return;
    if(b.dataset.v===M.ans){s.dataset['ok'+i]=1;$('.dfb',s).textContent='';SFX.chime();STEP.sIdeas(s,stepOf(s),true)}
    else{b.classList.add('no');$('.dfb',s).textContent='Chưa ổn: '+M.why[b.dataset.v]+'. Chốt lại.';SFX.thud()}})})();
STEP.sIdeas=(s,n,quiet)=>{const P=n?TL[n-1]:{i:1,t:'idle'},i=P.i,M=MOT[i-1];s.dataset.mi=i;
  if(P.t!=='vote')delete s.dataset['ok'+i];
  const ok=!!s.dataset['ok'+i],an=s.dataset['an'+i]||'';
  const rnd=P.t==='crit'?1:P.t==='vote'?2:0;
  $('.rndc',s).textContent=RNDS[rnd][0];$$('.rt',s).forEach((t,k)=>t.classList.toggle('on',k===rnd));
  const hist=TL.slice(0,n).filter(q=>q.i===i);
  const on=sel=>$$(sel,s).forEach(x=>{const j=+x.dataset.i;x.classList.toggle('in',j===i);x.classList.toggle('gone',j<i)});on('.scr');on('.ans');
  /* who has the floor: proposer, persuaders (green) while the chair objects, critics (orange) once the chair agrees */
  const cur=P.t==='pro'?[...M.pro,'A','Đề xuất']:P.t==='per'?[...M.per[P.j],'A','Thuyết phục · lượt '+(P.j+1)]:P.t==='crit'?[...M.crit[P.j],'B','Phản biện · lượt '+(P.j+1)]:null;
  const tb=$('.crbub',s),key=n+':'+i;
  if(tb.dataset.key!==key){tb.dataset.key=key;tb.className='crbub'+(cur?' k'+cur[3]+(ROOM.px(cur[0])>.5?' L':' R'):'');
    tb.innerHTML=cur?`<span class="sptag">${cur[4]} · ${SEATN[cur[0]]}</span><p class="dv">${cur[1]}</p><div class="idk">${cur[2].map(w=>`<span>${w}</span>`).join('')}</div>`:''}
  const spoke={};hist.forEach(q=>{const t=q.t==='pro'?[M.pro[0],'A']:q.t==='per'?[M.per[q.j][0],'A']:q.t==='crit'?[M.crit[q.j][0],'B']:null;if(t)spoke[t[0]]=spoke[t[0]]||t[1]});
  const talk=cur?cur[0]:'';
  {const cam=$('.crcam',s);if(talk){const z=1.6,px=ROOM.px(talk)*100,py=ROOM.py*100,cl=v=>Math.max((1-z)*100,Math.min(0,v));
    cam.style.transform=`translate(${cl(50-z*px)}%,${cl(50-z*py)}%) scale(${z})`}else cam.style.transform=''}
  $$('[data-seat]',s).forEach(x=>{const id=x.dataset.seat,sd=spoke[id];x.classList.toggle('upA',sd==='A');x.classList.toggle('upB',sd==='B');x.classList.toggle('talk',talk===id)});
  $$('.dl .bdg text',s).forEach(t=>{t.textContent=''});
  /* minutes: who spoke and the chair's answers */
  const L=[];hist.forEach((q,x)=>{
    if(q.t==='pro')L.push(`<li class="mgA"><b>${SEATN[M.pro[0]]}</b> đề xuất (${M.k})</li>`);
    else if(q.t==='ask'&&x<hist.length-1){const o=an[q.r]==='o';L.push(`<li class="mgch"><b>Chủ tọa</b> ${q.r===0?(o?'phản đối':'đồng ý'):(o?'chưa đồng ý':'đồng ý')}</li>`)}
    else if(q.t==='per')L.push(`<li class="mgA"><b>${SEATN[M.per[q.j][0]]}</b> thuyết phục</li>`);
    else if(q.t==='crit')L.push(`<li class="mgB"><b>${SEATN[M.crit[q.j][0]]}</b> phản biện</li>`)});
  if(ok)L.push(`<li class="mgfin"><b>Chốt:</b> ${PICK[M.ans]}</li>`);const ml=$('.mlog',s),K=6;ml.start=Math.max(1,L.length-K+1);ml.innerHTML=L.slice(-K).join('');
  /* the chair's desk */
  const ask=P.t==='ask',vote=P.t==='vote';
  s.classList.toggle('kchair',ask);s.classList.toggle('kvote',vote&&!ok);s.classList.toggle('kreveal',ok);
  $('.dq',s).textContent=ask?(P.r===0?'Chủ tọa đồng ý hay phản đối?':P.r<M.per.length?'Đã bị thuyết phục chưa?':'Các bên đã thuyết phục xong.'):vote?(ok?'Ghi câu tiếng Anh vào Ideas Bank.':'Chủ tọa chốt thế nào?'):P.t==='per'?'Phản đối → các bên thuyết phục':P.t==='crit'?'Đồng ý → các sở phản biện':P.t==='pro'?'Nghe đề xuất, đánh dấu 3 từ bắt buộc':'';
  const vb=$('.vbtn',s);const want=vote?'v':ask?'c'+P.r:'';
  if(vb.dataset.mode!==want+':'+i){vb.dataset.mode=want+':'+i;$('.dfb',s).textContent='';
    vb.innerHTML=vote?['Y','C','N'].map(v=>`<button class="vote" data-v="${v}">${PICK[v]}</button>`).join(''):
      ask?(P.r===0?`<button class="vote" data-c="a">Đồng ý</button><button class="vote" data-c="o">Phản đối</button>`:
        `<button class="vote" data-c="a">Đồng ý</button>${P.r<M.per.length?'<button class="vote" data-c="o">Chưa đồng ý</button>':''}`):''}
  if(ask)$$('.vote[data-c]',s).forEach(x=>x.classList.toggle('me',an[P.r]===x.dataset.c));
  $$('.vote[data-v]',s).forEach(x=>x.classList.toggle('right',ok&&x.dataset.v===M.ans));
  $$('.idots i',s).forEach(d=>{const j=+d.dataset.i;d.classList.toggle('dn',j<i||(j===i&&ok));d.classList.toggle('cur',j===i)});
  if(quiet)return;vote||ask?SFX.tick():P.t==='pro'?SFX.thud():P.t==='crit'?SFX.thud():n?SFX.pop(Math.min(hist.length,6)):SFX.tick()};

/* ================= P4 · build each prompt's house: pick 1–2 axes as the foundation, raise the frame, lay idea bricks, roof = opinion ================= */
const HOUSE={
 A:{h:'Đề 1 · Làm việc tại nhà',type:'Advantages / Disadvantages',en:'Nowadays, many people <b>work from home</b> using modern technology. Do the <b>advantages</b> of this development outweigh the <b>disadvantages</b>?',
  ax:[2],side:['Bất lợi','Lợi ích'],kn:['Cân hai bên',['Ai chịu tác động: nhân viên, công ty, xã hội?','Ngắn hạn hay dài hạn?','Bên nào nhiều người hơn, lâu hơn?','Bên nào khó khắc phục hơn?']],q:['Người làm được / mất gì ngay?','Lâu dài thì sao?','Công ty, xã hội được / mất gì?'],
  b:[[1,0,5,'Cô đơn, ít gặp đồng nghiệp'],[1,1,2,'Đỡ 1–2 giờ đi lại mỗi ngày'],
   [2,0,2,'Việc – nhà lẫn lộn; khó thăng tiến'],[2,1,5,'Cân bằng công việc – gia đình'],
   [3,0,2,'Văn hóa công ty yếu đi'],[3,1,2,'Công ty giảm tiền thuê văn phòng'],[3,1,3,'Bớt xe, bớt tắc đường']],
  roof:'Lợi nặng hơn: mỗi ngày, cho hầu hết mọi người; hại khắc phục được'},
 B:{h:'Đề 2 · TV, game và tinh thần trẻ',type:'Agree / Disagree',en:'Children watch a lot of <b>TV</b> and play <b>video games</b>. Some people think these activities are not good for a child\'s <b>mental health</b>. To what extent do you agree or disagree?',
  ax:[2],side:['Có lợi','Có hại'],kn:['Đồng ý đến mức nào?',['Lợi chỉ có khi nào: xem ít, chọn kỹ?','Hại đến khi nào: quá nhiều giờ?','Thực tế trẻ xem, chơi bao nhiêu?','Hại nào khó đảo ngược?']],q:['Trẻ được / mất gì ngay?','Lâu dài thì sao?','Gia đình, bạn bè được / mất gì?'],
  b:[[1,0,4,'Game chiến thuật rèn tư duy'],[1,1,5,'Ngồi nhiều, ngủ ít'],
   [2,0,4,'Học ngoại ngữ qua video'],[2,1,5,'Giảm tập trung, dễ nghiện'],[2,1,4,'Ít đọc sách dài'],
   [3,0,2,'Chơi chung, làm việc nhóm'],[3,1,4,'Ít nói chuyện với bố mẹ']],
  roof:'Đồng ý phần lớn: quá nhiều thì hại; cần giới hạn'},
 C:{h:'Đề 3 (dự phòng) · Dữ liệu cá nhân',type:'Advantages / Disadvantages',en:'The <b>personal information</b> of many individuals is held by large internet companies and organisations. Do you think the advantages of this outweigh the disadvantages?',
  ax:[2],side:['Lợi','Hại'],kn:['Cân hai bên',['Lợi cho ai: người dùng hay công ty?','Hại cho ai, kéo dài bao lâu?','Lợi có đạt được với ít dữ liệu hơn?','Rò rỉ rồi có sửa được không?']],q:['Người dùng được / mất gì?','Lâu dài thì sao?','Xã hội, nhà nước được / mất gì?'],
  b:[[1,0,2,'App miễn phí, gợi ý đúng ý'],[1,1,2,'Bị theo dõi, quảng cáo bám đuổi'],
   [2,0,2,'Phát hiện gian lận nhanh'],[2,1,2,'Rò rỉ: không lấy lại được'],
   [3,0,1,'Luật bảo vệ: GDPR, NĐ 13/2023'],[3,1,2,'Người dùng khó kiểm soát dữ liệu']],
  roof:'Hại lớn hơn: rò rỉ rồi thì khó khắc phục'}};
const BSTEPS=['Móng: 1 trục gần đề nhất','Tầng: 3 câu hỏi để brainstorm','Gạch: ý, ghi rõ lăng kính','Mái: quan điểm cá nhân'];
$$('.slide.bhouse').forEach(s=>{const D=HOUSE[s.dataset.task],N=D.b.length,roofS=4+N;s.dataset.steps=roofS;
  const cell=(f,side)=>D.b.map((x,k)=>[x,k]).filter(([x])=>x[0]===f&&x[1]===side).map(([x,k])=>`<span class="bk" data-s="${4+k}" style="--ac:${AXC[x[2]-1]}"><i>${x[2]}</i><span>${esc(x[3])}</span></span>`).join('');
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title||D.h}</h2><div class="timer sm2" data-sec="300" data-label="Nhóm"></div></div>
  <div class="bh">
   <div class="bhl"><div class="bprompt"><span class="lab">${D.type}</span><p>${D.en}</p></div>${D.kn?`<div class="bkn"><span class="lab">Khung tư duy · ${D.kn[0]}</span><ul>${D.kn[1].map(x=>`<li>${x}</li>`).join('')}</ul></div>`:''}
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
(()=>{const T=['Tự động hoá, AI','Làm & học từ xa','Mạng xã hội','Quảng cáo','Trẻ em & màn hình','Dữ liệu cá nhân'];
  $('#sRoad .road6').innerHTML=`<div class="r6">${AXN.map((a,i)=>`<div class="r6s${i===0?' dn':i===1?' cur':''}" style="--ac:${AXC[i]}"><span class="mg" data-mg="ax${i+1}"></span><i>${i+1}</i><b>${a}</b>${i===1?'<em>Hôm nay</em>':''}</div>`).join('<span class="r6l"></span>')}</div>
   <div class="r6t" data-s="2">${T.map((t,i)=>`<span><i>${i+1}</i>${t}</span>`).join('')}</div>`})();
STEP.sRoad=(s,n)=>{s.classList.toggle('z',n>=1);n?SFX.pop(n+2):SFX.tick()};

/* ================= vocabulary taught alongside each topic: Vietnamese first, click → English + collocation + sound ================= */
$$('.vgrid').forEach(g=>{const ks=g.dataset.terms?g.dataset.terms.split(','):V.filter(v=>v[0]==='m'+g.dataset.m).map(v=>v[1]);g.style.setProperty('--n',ks.length>4?3:ks.length);
  g.innerHTML=ks.map(k=>{const v=VM[k];return v?`<div class="vcard" style="--gc:${VG[v[0]][1]}"><span class="vt" data-en="${v[1]}">${v[2]}</span><em>${esc(v[3])}</em></div>`:''}).join('')});

/* ================= topic dividers: a short motion-graphics clip plays when the slide opens; click to replay ================= */

/* ================= Background knowledge: one animated scene per idea, then the idea goes into the class notebook.
   Step 2k-1 → note k is written; step 2k → scene k+1 plays. Scene 1 plays on arrival. No headings: the teacher talks. ================= */
(()=>{const K={ink:'#16213A',blue:'#1F5FD6',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',red:'#B42318',sky:'#E3ECFC',wall:'#F6EFE3',skin:'#F3CDA8',wood:'#8D6234',grey:'#868E96',night:'#1B2A44'};
  const P=(x,y,c,o={})=>`<g transform="translate(${x} ${y}) scale(${o.s||1})"${o.cl?` class="${o.cl}"`:''}${o.st?` style="${o.st}"`:''}><path d="M-24 0V-32Q-24 -54 0 -54Q24 -54 24 -32V0Z" fill="${c}"/><rect x="-6" y="-62" width="12" height="10" fill="${K.skin}"/><ellipse cx="0" cy="-74" rx="15" ry="17" fill="${K.skin}"/><path d="M-16 -74Q-17 -94 0 -93Q17 -94 16 -74Q10 -86 0 -85Q-10 -86 -16 -74Z" fill="${o.hair||'#3B2418'}"/><circle cx="-5" cy="-74" r="2" fill="${K.ink}"/><circle cx="5" cy="-74" r="2" fill="${K.ink}"/><path d="M-5 ${o.sad?-64:-66}Q0 ${o.sad?-68:-62} 5 ${o.sad?-64:-66}" stroke="${K.ink}" stroke-width="2" fill="none" stroke-linecap="round"/>${o.acc||''}</g>`;
  const bg=(c,floor)=>`<rect width="640" height="400" fill="${c||K.wall}"/>${floor?`<rect y="${floor}" width="640" height="${400-floor}" fill="${floor>300?'#D8CBB4':'#CDBFA6'}"/>`:''}`;
  const mv=(dx,dy,t,d,inner,cl='')=>`<g class="a-mv ${cl}" style="--dx:${dx}px;--dy:${dy}px;--t:${t}s;--d:${d}s">${inner}</g>`;
  const coin=(x,y,r=11)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${K.yel}" stroke="${K.ink}" stroke-width="2.5"/><path d="M${x} ${y-r*.5}v${r}" stroke="${K.ink}" stroke-width="2"/>`;
  const clock=(x,y,r,sp,c='#fff')=>`<g><circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${K.ink}" stroke-width="5"/><path d="M${x} ${y}V${y-r*.7}" stroke="${K.ink}" stroke-width="5" stroke-linecap="round" class="a-spin" style="transform-origin:${x}px ${y}px;animation-duration:${sp}s"/><path d="M${x} ${y}H${x+r*.5}" stroke="${K.ora}" stroke-width="5" stroke-linecap="round" class="a-spin" style="transform-origin:${x}px ${y}px;animation-duration:${sp*12}s"/><circle cx="${x}" cy="${y}" r="4" fill="${K.ink}"/></g>`;
  const laptop=(x,y,w,inner='')=>`<g><rect x="${x}" y="${y}" width="${w}" height="${w*.62}" rx="6" fill="${K.ink}"/><rect x="${x+6}" y="${y+6}" width="${w-12}" height="${w*.62-12}" fill="#E7F0FF"/>${inner}<path d="M${x-14} ${y+w*.62+6}H${x+w+14}" stroke="${K.ink}" stroke-width="9" stroke-linecap="round"/></g>`;
  const phone=(x,y,w,h,inner='')=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w*.14}" fill="${K.ink}"/><rect x="${x+8}" y="${y+18}" width="${w-16}" height="${h-36}" rx="4" fill="#fff"/>${inner}</g>`;
  const carS=(y,c)=>`<rect x="0" y="${y-22}" width="62" height="22" rx="7" fill="${c}"/><path d="M12 ${y-22}l8 -14h22l8 14z" fill="${c}"/><circle cx="15" cy="${y}" r="7" fill="${K.ink}"/><circle cx="47" cy="${y}" r="7" fill="${K.ink}"/>`;
  const drive=(y,c,d,dl,extra='')=>`<g class="a-drive${extra}" style="animation-duration:${d}s;animation-delay:-${dl}s">${carS(y,c)}</g>`;
  const scooter=(c=K.grn,box=K.ora)=>`<circle cx="0" cy="0" r="9" fill="${K.ink}"/><circle cx="44" cy="0" r="9" fill="${K.ink}"/><path d="M0 0L16 -18H38L44 0" stroke="${c}" stroke-width="7" fill="none"/><rect x="-10" y="-46" width="28" height="24" rx="3" fill="${box}"/><circle cx="32" cy="-40" r="9" fill="${c}"/><rect x="26" y="-32" width="12" height="16" fill="${c}"/>`;
  const home=(x,y,w,h,c)=>`<path d="M${x-10} ${y}L${x+w/2} ${y-56}L${x+w+10} ${y}Z" fill="${c}" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${K.ink}" stroke-width="4"/>`;
  const wifi=(x,y,on)=>`<g>${[16,30,44].map((r,i)=>`<path d="M${x-r*.8} ${y-r*.3}a${r} ${r} 0 0 1 ${r*1.6} 0" fill="none" stroke="${on?K.grn:K.line}" stroke-width="6" stroke-linecap="round"${on?` class="a-blink" style="animation-delay:${i*.3}s"`:''}/>`).join('')}${on?'':`<path d="M${x-28} ${y-56}l56 50M${x+28} ${y-56}l-56 50" stroke="${K.red}" stroke-width="7" stroke-linecap="round"/>`}</g>`;
  const notif=(x,y,t,dl,c=K.red)=>`<g class="a-pop" style="animation-delay:${dl}s"><rect x="${x}" y="${y}" width="${t.length*8.6+34}" height="34" rx="10" fill="#fff" stroke="${c}" stroke-width="3"/><circle cx="${x+16}" cy="${y+17}" r="6" fill="${c}"/><text x="${x+28}" y="${y+23}" class="st5">${t}</text></g>`;
  const belt=(y,fast)=>`<g clip-path="url(#nbBelt${y})"><g class="a-belt"${fast?' style="animation-duration:.8s"':''}>${Array.from({length:10},(_,i)=>`<g transform="translate(${-80+i*80} 0)"><rect x="0" y="${y-38}" width="44" height="38" rx="4" fill="#D9A066" stroke="${K.wood}" stroke-width="3"/><path d="M0 ${y-24}H44" stroke="${K.wood}" stroke-width="2"/></g>`).join('')}</g></g><defs><clipPath id="nbBelt${y}"><rect x="20" y="${y-120}" width="600" height="120"/></clipPath></defs><rect x="20" y="${y}" width="600" height="18" rx="9" fill="${K.ink}"/>${Array.from({length:15},(_,i)=>`<circle cx="${40+i*40}" cy="${y+9}" r="5" fill="#6B7A99"/>`).join('')}`;
  const robot=(x,y,fast)=>`<g><rect x="${x-26}" y="${y}" width="52" height="24" rx="6" fill="${K.ink}"/><path d="M${x} ${y+12}V${y-44}H${x+64}" stroke="${K.ora}" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="${x}" cy="${y+12}" r="10" fill="${K.ink}"/><circle cx="${x}" cy="${y-44}" r="9" fill="${K.ink}"/><g class="a-stamp${fast?' f':''}"><path d="M${x+64} ${y-44}V${y+60}" stroke="${K.ora}" stroke-width="12"/><rect x="${x+48}" y="${y+60}" width="32" height="12" rx="3" fill="${K.ink}"/><rect x="${x+52}" y="${y+72}" width="24" height="30" fill="${K.grey}"/></g><circle cx="${x-14}" cy="${y-20}" r="4" fill="#51CF66" class="a-blink"/></g>`;
  const office=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${K.ink}" stroke-width="4"/>${Array.from({length:Math.floor((h-20)/36)},(_,r)=>[0,1,2].map(c=>`<rect x="${x+10+c*(w-20)/3}" y="${y+12+r*36}" width="${(w-20)/3-8}" height="24" fill="${K.sky}"/>`).join('')).join('')}`;
  const book=(x,y,c=K.blue)=>`<g transform="translate(${x} ${y})"><path d="M-40 0L0 10L40 0V-50L0 -40L-40 -50Z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M0 10V-40" stroke="${K.ink}" stroke-width="3"/><path d="M-32 -36L-8 -30M-32 -24L-8 -18M8 -30L32 -36M8 -18L32 -24" stroke="${c}" stroke-width="3"/></g>`;
  const heart=(x,y,s=1,c=K.red)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 6q-12 -10 -12 -18q0 -8 8 -8q4 0 4 4q0 -4 4 -4q8 0 8 8q0 8 -12 18z" fill="${c}"/>`;
  const feedCard=(x,y,w,c,lab)=>`<rect x="${x}" y="${y}" width="${w}" height="58" rx="8" fill="${c}" stroke="${K.line}" stroke-width="2"/><rect x="${x+10}" y="${y+10}" width="38" height="38" rx="5" fill="rgba(255,255,255,.55)"/><text x="${x+58}" y="${y+35}" class="st5${c===K.red||c===K.pur?' w':''}">${lab}</text>`;
  const S={
  /* ----- added with the revised document (Dec 2026) ----- */
  aiDesk:bg(K.wall,330)+`<rect x="120" y="300" width="400" height="14" rx="4" fill="${K.wood}"/>`+laptop(170,130,250,`<g>${[0,1,2,3,4].map(i=>`<rect x="190" y="${152+i*22}" width="${[200,170,210,140,180][i]}" height="10" rx="5" fill="${i%2?K.blue:K.line}" class="a-prog" style="animation-delay:${i*.7}s"/>`).join('')}</g>`)+
   `<g transform="translate(530 120)"><rect x="-46" y="-40" width="92" height="76" rx="18" fill="${K.ink}"/><circle cx="-18" cy="-4" r="10" fill="#51CF66" class="a-blink"/><circle cx="18" cy="-4" r="10" fill="#51CF66" class="a-blink" style="animation-delay:.2s"/><path d="M-16 20h32" stroke="#51CF66" stroke-width="5" stroke-linecap="round"/><path d="M0 -40V-58" stroke="${K.ink}" stroke-width="5"/><circle cx="0" cy="-62" r="7" fill="${K.ora}"/></g>
   ${[['VI → EN',60,70,0],['Viết thư',60,150,.9],['Phân tích số liệu',40,230,1.8]].map(([t,x,y,d])=>`<g class="a-pop" style="animation-delay:${d}s"><rect x="${x}" y="${y}" width="${t.length*9+30}" height="40" rx="12" fill="#fff" stroke="${K.ora}" stroke-width="3"/><text x="${x+15}" y="${y+27}" class="st5">${t}</text></g>`).join('')}`,
  connect:bg('#E3ECFC',330)+`${home(70,200,150,130,K.ora)}${P(145,322,K.pur,{hair:'#ADB5BD',s:.85})}${phone(186,220,40,70,`<rect x="194" y="238" width="24" height="34" fill="#A5D8FF"/>`)}
   ${home(420,200,150,130,K.blue)}${P(495,322,K.grn,{s:.85})}${phone(414,220,40,70,`<rect x="422" y="238" width="24" height="34" fill="#A5D8FF"/>`)}
   <path d="M230 200Q320 60 410 200" fill="none" stroke="${K.ink}" stroke-width="4" stroke-dasharray="10 10"/>${[0,1,2,3].map(i=>mv(180,0,2.6,i*.65,`<g transform="translate(232 150)">${heart(0,0,1.6)}</g>`)).join('')}${[0,1,2].map(i=>mv(-180,0,2.6,i*.85+.3,`<g transform="translate(408 120)"><rect x="-16" y="-12" width="32" height="24" rx="6" fill="${K.grn}"/></g>`)).join('')}`,
  echo:bg('#1B2A44')+`<circle cx="320" cy="210" r="150" fill="#E3ECFC" opacity=".14" stroke="#A5D8FF" stroke-width="5" stroke-dasharray="14 10" class="a-spin" style="transform-origin:320px 210px;animation-duration:30s"/>
   ${P(320,280,K.blue)}<g class="a-spin" style="transform-origin:320px 210px;animation-duration:9s">${[0,1,2,3,4,5].map(i=>{const a=i/6*Math.PI*2,x=320+Math.cos(a)*112,y=210+Math.sin(a)*112;return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><rect x="-26" y="-16" width="52" height="32" rx="10" fill="${K.blue}"/><path d="M-12 0h24" stroke="#fff" stroke-width="4"/></g>`}).join('')}</g>
   ${[[60,80,0],[560,90,.8],[70,330,1.6],[570,320,2.4]].map(([x,y,d])=>`<g class="a-mv" style="--dx:${x<320?60:-60}px;--dy:${y<200?40:-40}px;--t:1.6s;--d:${d}s"><g transform="translate(${x} ${y})"><rect x="-26" y="-16" width="52" height="32" rx="10" fill="${K.ora}"/><path d="M-12 0h24M0 -10v20" stroke="#fff" stroke-width="4"/></g></g>`).join('')}`,
  envy:bg(K.wall,330)+`${P(190,330,K.pur,{sad:1})}${phone(206,240,46,80,`<rect x="214" y="258" width="30" height="42" fill="#FFE8CC"/>`)}
   ${[[330,60,'#FFE8CC',0],[450,110,'#D3F9D8',.9],[340,190,'#E5DBFF',1.8],[480,230,'#FFF3BF',2.7]].map(([x,y,c,d])=>`<g class="a-pop" style="animation-delay:${d}s"><rect x="${x}" y="${y}" width="120" height="96" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="3"/><rect x="${x+8}" y="${y+8}" width="104" height="60" fill="${c}"/><circle cx="${x+40}" cy="${y+40}" r="14" fill="${K.yel}"/><path d="M${x+8} ${y+68}l34 -24 24 16 46 -26v34z" fill="${K.grn}" opacity=".6"/>${heart(x+100,y+82,1.1)}<text x="${x+12}" y="${y+88}" class="st5">${['9,8k','12k','5,6k','21k'][Math.round(d/.9)]}</text></g>`).join('')}
   ${[0,1].map(i=>`<path d="M${150+i*22} 212q4 10 0 18" stroke="#74C0FC" stroke-width="4" fill="none" class="a-blink" style="animation-delay:${i*.5}s"/>`).join('')}`,
  roleGood:bg('#E3ECFC',320)+`<rect x="240" y="200" width="160" height="120" fill="${K.yel}" stroke="${K.ink}" stroke-width="4"/><text x="320" y="270" text-anchor="middle" class="st1">1</text><rect x="100" y="250" width="140" height="70" fill="#DEE2E6" stroke="${K.ink}" stroke-width="4"/><rect x="400" y="270" width="140" height="50" fill="#E9C46A" stroke="${K.ink}" stroke-width="4" opacity=".6"/>
   <g class="a-nod" style="transform-origin:320px 200px">${P(320,200,K.ora,{acc:`<path d="M-24 -40L60 -92" stroke="${K.ora}" stroke-width="14" stroke-linecap="round"/><circle cx="0" cy="-30" r="11" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/>`})}</g>
   ${[0,1,2].map(i=>P(110+i*42,382,[K.blue,K.grn,K.pur][i],{s:.55})).join('')}${[0,1,2].map(i=>`<g class="a-pop" style="animation-delay:${i*.6}s">${heart(130+i*42,300,1.2)}</g>`).join('')}
   <g transform="translate(520 210)"><rect x="-44" y="-30" width="88" height="70" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="4"/>${heart(0,4,2)}<rect x="-20" y="-36" width="40" height="8" rx="3" fill="${K.ink}"/></g>${[0,1,2].map(i=>mv(0,60,1.8,i*.6,`<g transform="translate(520 120)">${coin(0,0,12)}</g>`)).join('')}`,
  gameGood:bg(K.wall,330)+`<rect x="170" y="70" width="300" height="180" rx="10" fill="${K.ink}"/><rect x="184" y="84" width="272" height="152" fill="#1B2A44"/>
   ${[[214,190,K.blue],[262,190,K.ora],[310,190,K.grn],[358,190,K.pur],[214,142,K.yel],[262,142,K.blue],[406,190,K.grn]].map(([x,y,c],i)=>`<rect x="${x}" y="${y}" width="44" height="44" rx="5" fill="${c}"/>`).join('')}<g class="a-mv" style="--dx:0px;--dy:48px;--t:2.4s"><rect x="310" y="94" width="44" height="44" rx="5" fill="${K.red}"/></g>
   ${P(240,360,K.blue)}${P(400,360,K.grn,{hair:'#5C3A20'})}<rect x="210" y="300" width="60" height="22" rx="10" fill="${K.ink}"/><rect x="370" y="300" width="60" height="22" rx="10" fill="${K.ink}"/>
   <g class="a-blink"><circle cx="560" cy="90" r="26" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/><rect x="550" y="114" width="20" height="16" fill="${K.grey}"/></g>`,
  parentLimit:bg(K.wall,330)+`${P(220,330,K.pur,{s:1.15})}${P(400,330,K.yel,{s:.7,hair:'#5C3A20'})}<g class="a-mv" style="--dx:0px;--dy:46px;--t:2.6s"><g transform="translate(140 200)"><rect x="-14" y="-24" width="28" height="48" rx="5" fill="${K.ink}"/><rect x="-10" y="-18" width="20" height="34" fill="#74C0FC"/></g></g>
   <rect x="100" y="250" width="80" height="50" rx="6" fill="${K.wood}" stroke="${K.ink}" stroke-width="3"/><text x="140" y="282" text-anchor="middle" class="st5 w">OFF</text>
   ${clock(520,140,58,2.4)}<rect x="470" y="210" width="100" height="34" rx="17" fill="${K.grn}"/><text x="520" y="233" text-anchor="middle" class="st5 w">1 giờ / ngày</text>${book(400,250)}`,
  consent:bg(K.wall)+`<defs><clipPath id="nbTerms"><rect x="228" y="58" width="184" height="210" rx="4"/></clipPath></defs>${phone(220,40,200,330)}<g clip-path="url(#nbTerms)"><g class="a-scroll">${Array.from({length:36},(_,i)=>`<rect x="238" y="${66+i*14}" width="${120+(i*37)%44}" height="6" rx="3" fill="${K.line}"/>`).join('')}</g></g>
   <rect x="244" y="282" width="152" height="46" rx="12" fill="${K.grn}"/><text x="320" y="312" text-anchor="middle" class="st2 w">Đồng ý</text><circle cx="340" cy="306" r="30" fill="none" stroke="${K.grn}" stroke-width="4" class="a-tap"/>
   ${[['Vị trí',60,70],['Danh bạ',470,90],['Ảnh',480,220],['Micro',50,230]].map(([t,x,y],i)=>`<g class="a-pop" style="animation-delay:${i*.7}s"><rect x="${x}" y="${y}" width="${t.length*10+30}" height="38" rx="10" fill="#fff" stroke="${K.red}" stroke-width="3"/><text x="${x+15}" y="${y+25}" class="st5">${t}</text></g>`).join('')}`,
  law:bg('#E3ECFC',330)+`<g transform="translate(320 210)"><path d="M0 -130L110 -90V0Q110 90 0 130Q-110 90 -110 0V-90Z" fill="${K.blue}" stroke="${K.ink}" stroke-width="5"/><rect x="-36" y="-14" width="72" height="58" rx="8" fill="${K.yel}" stroke="${K.ink}" stroke-width="4"/><path d="M-22 -14V-38a22 22 0 0 1 44 0V-14" fill="none" stroke="${K.ink}" stroke-width="8"/><circle cx="0" cy="12" r="7" fill="${K.ink}"/></g>
   ${[0,1,2,3,4,5].map(i=>{const a=i/6*Math.PI*2;return mv(Math.cos(a)*-40,Math.sin(a)*-40,2.4,i*.4,`<g transform="translate(${(320+Math.cos(a)*200).toFixed(0)} ${(210+Math.sin(a)*150).toFixed(0)})"><path d="M-12 -16h16l8 8v24h-24z" fill="#fff" stroke="${K.ink}" stroke-width="2"/><path d="M-6 -2h12M-6 6h12" stroke="${K.red}" stroke-width="2"/></g>`)}).join('')}
   <g class="a-ham" style="transform-origin:560px 330px"><rect x="520" y="300" width="80" height="26" rx="6" fill="${K.wood}" stroke="${K.ink}" stroke-width="3"/><path d="M560 326V380" stroke="${K.wood}" stroke-width="10"/></g>`,
  /* ----- automation ----- */
  robotBelt:bg(K.wall,330)+belt(300,1)+robot(300,170,1),
  toll:bg('#DFF0FF',290)+`<rect y="290" width="640" height="80" fill="${K.grey}"/><path d="M0 330H640" stroke="#fff" stroke-width="4" stroke-dasharray="22 16"/>
   <path d="M330 120V292M520 120V292" stroke="${K.ink}" stroke-width="10"/><rect x="320" y="104" width="210" height="34" rx="6" fill="${K.grn}"/>${[0,1,2].map(i=>`<path d="M${400+i*14} 156q14 10 28 0" stroke="${K.grn}" stroke-width="4" fill="none" class="a-blink" style="animation-delay:${i*.25}s" transform="translate(0 ${i*10})"/>`).join('')}
   <rect x="240" y="196" width="70" height="96" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect x="250" y="210" width="50" height="34" fill="${K.sky}"/><path d="M262 228h26" stroke="${K.line}" stroke-width="6"/>
   <g class="a-toll">${carS(318,K.red)}<rect x="40" y="276" width="14" height="10" rx="2" fill="${K.yel}"/></g>
   <rect x="316" y="268" width="20" height="24" fill="${K.ink}"/><g class="a-bar" style="transform-origin:326px 272px"><rect x="326" y="266" width="170" height="12" rx="6" fill="#fff" stroke="${K.red}" stroke-width="3"/>${[0,1,2,3].map(i=>`<rect x="${346+i*38}" y="267" width="18" height="10" fill="${K.red}"/>`).join('')}</g>`,
  output:bg(K.wall,340)+`<path d="M90 60V320H560" stroke="${K.ink}" stroke-width="5" fill="none"/>${[0,1,2,3,4].map(i=>`<rect x="${120+i*86}" y="${320-(50+i*48)}" width="56" height="${50+i*48}" rx="6" fill="${i>2?K.grn:K.blue}" class="a-grow" style="animation-delay:${i*.25}s"/>`).join('')}
   <path d="M130 250L520 70" stroke="${K.ora}" stroke-width="7" stroke-linecap="round" pathLength="1" class="a-dash"/><path d="M500 64l26 2-12 22z" fill="${K.ora}"/>`,
  weld:bg('#2B3346',330)+`<rect x="40" y="250" width="300" height="50" rx="10" fill="#495057"/><path d="M80 250l40 -50h140l40 50" fill="#6B7A99" stroke="#343A40" stroke-width="4"/>${robot(470,170,0).replace('class="a-stamp"','class="a-weld"')}
   <g transform="translate(250 230)">${Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2;return mv(Math.cos(a)*70,Math.sin(a)*50-20,.9,i*.09,`<circle cx="0" cy="0" r="4" fill="${i%2?K.yel:'#FF922B'}"/>`)}).join('')}<circle r="12" fill="#FFF3BF" class="a-blink" style="animation-duration:.3s"/></g>
   <rect x="430" y="40" width="180" height="120" rx="8" fill="#A5D8FF" opacity=".35" stroke="#C5CED6" stroke-width="5"/>${P(520,160,K.blue,{s:.9})}<rect x="540" y="104" width="34" height="46" rx="4" fill="${K.ink}"/>`,
  /* ----- automation: the costs ----- */
  jobLoss:bg(K.wall,330)+belt(300,1)+robot(250,170,1)+`<rect x="520" y="140" width="96" height="190" fill="#fff" stroke="${K.ink}" stroke-width="5"/><rect x="530" y="152" width="76" height="178" fill="#DEE2E6"/>
   <g class="a-leave">${P(0,330,K.blue,{sad:1,acc:'<rect x="-30" y="-46" width="60" height="38" rx="3" fill="#D9A066" stroke="#8D6234" stroke-width="3"/>'})}</g>`,
  oldWorker:bg(K.wall,330)+`<rect x="200" y="70" width="260" height="170" rx="12" fill="${K.ink}"/><rect x="214" y="84" width="232" height="142" rx="4" fill="#E7F0FF"/>${Array.from({length:12},(_,i)=>`<rect x="${226+(i%4)*56}" y="${96+Math.floor(i/4)*42}" width="44" height="32" rx="6" fill="${[K.blue,K.ora,K.grn,K.pur][i%4]}" opacity=".8"/>`).join('')}<rect x="310" y="240" width="40" height="40" fill="${K.ink}"/><rect x="270" y="280" width="120" height="10" rx="4" fill="${K.ink}"/>
   ${P(150,340,K.wood,{hair:'#ADB5BD',sad:1})}${[0,1,2].map(i=>`<g class="a-pop" style="animation-delay:${i*.8}s"><circle cx="${120+i*30}" cy="${220-i*34}" r="${14+i*3}" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="${120+i*30}" y="${228-i*34}" text-anchor="middle" class="st2">?</text></g>`).join('')}
   ${P(520,340,K.grn)}<g class="a-type"><rect x="470" y="300" width="100" height="14" rx="3" fill="${K.grey}"/></g>${[0,1,2].map(i=>mv(-40,-60,1.4,i*.45,`<circle cx="520" cy="270" r="5" fill="${K.grn}"/>`)).join('')}`,
  retrain:bg(K.wall,350)+[0,1,2,3,4].map(i=>`<rect x="${120+i*80}" y="${350-(i+1)*44}" width="80" height="${(i+1)*44}" fill="${i===4?K.grn:K.blue}" opacity="${.45+i*.12}"/>`).join('')+
   `<g class="a-climb">${P(150,306,K.yel,{s:.8})}</g>${book(560,90)}<g transform="translate(520 120) rotate(-30)"><rect x="-6" y="0" width="12" height="60" rx="4" fill="${K.grey}"/><circle cx="0" cy="0" r="14" fill="none" stroke="${K.grey}" stroke-width="8"/></g>${laptop(450,40,70,`<path d="M466 56l-8 8 8 8M490 56l8 8-8 8" stroke="${K.grn}" stroke-width="4" fill="none"/>`)}`,
  /* ----- working online ----- */
  traffic:bg('#E3ECFC',260)+`<rect y="260" width="640" height="110" fill="${K.grey}"/><path d="M0 315H640" stroke="#fff" stroke-width="4" stroke-dasharray="22 16"/>
   <g clip-path="url(#nbRoad)">${[[296,K.red,14,0],[296,K.yel,14,4],[296,K.pur,14,8],[296,'#495057',14,11],[350,K.blue,16,2],[350,K.grn,16,7],[350,K.ora,16,12]].map(a=>drive(...a)).join('')}</g><defs><clipPath id="nbRoad"><rect width="640" height="400"/></clipPath></defs>
   ${clock(110,120,60,1.6)}${office(470,60,130,200)}${[0,1,2].map(i=>`<g class="a-blink" style="animation-delay:${i*.4}s"><path d="M${250+i*60} 220q6 -16 12 0" stroke="${K.red}" stroke-width="4" fill="none"/></g>`).join('')}`,
  remote:bg(K.wall,300)+`<rect x="70" y="60" width="140" height="110" rx="4" fill="#A5D8FF" stroke="${K.wood}" stroke-width="6"/><path d="M140 60V170" stroke="${K.wood}" stroke-width="5"/><rect x="150" y="262" width="400" height="14" rx="4" fill="${K.wood}"/><path d="M180 276V340M520 276V340" stroke="#5C3A20" stroke-width="10"/>
   ${laptop(330,150,180,`<g>${[0,1,2,3].map(i=>`<g class="a-blink" style="animation-delay:${i*.6}s"><rect x="${344+(i%2)*78}" y="${163+Math.floor(i/2)*44}" width="74" height="40" rx="4" fill="${[K.blue,K.ora,K.pur,K.grn][i]}"/><circle cx="${381+(i%2)*78}" cy="${178+Math.floor(i/2)*44}" r="8" fill="${K.skin}"/><path d="M${369+(i%2)*78} ${203+Math.floor(i/2)*44}q12 -14 24 0" fill="${K.skin}"/></g>`).join('')}</g>`)}
   <g class="a-nod" style="transform-origin:250px 262px">${P(250,262,K.blue)}</g><g><rect x="560" y="240" width="22" height="24" rx="3" fill="#fff" stroke="${K.ink}" stroke-width="3"/>${[0,1].map(i=>`<path d="M${566+i*9} 232q-4 -8 0 -16" stroke="#ADB5BD" stroke-width="3" fill="none" class="a-steam" style="animation-delay:${i*.7}s"/>`).join('')}</g>`,
  family:bg(K.wall,320)+`${clock(130,110,50,1.2)}${[0,1,2,3,4].map(i=>mv(300,170,3,i*.6,`<g transform="translate(130 160)"><rect x="-16" y="-10" width="32" height="20" rx="10" fill="${K.grn}"/><text x="0" y="5" text-anchor="middle" class="st5 w">1h</text></g>`)).join('')}
   ${P(430,320,K.blue)}${P(520,320,K.yel,{s:.65,hair:'#5C3A20'})}<circle cx="476" cy="270" r="14" fill="${K.ora}" class="a-ball"/>${heart(476,190,2.2)}`,
  officeCost:bg('#E3ECFC',330)+`<g class="a-shrink">${office(90,60,180,270)}</g>${[0,1,2,3].map(i=>mv(230,80,2.4,i*.6,`<g transform="translate(240 150)">${coin(0,0,14)}</g>`)).join('')}
   <g transform="translate(500 260)"><ellipse rx="70" ry="54" fill="#F783AC" stroke="${K.ink}" stroke-width="4"/><circle cx="54" cy="-20" r="5" fill="${K.ink}"/><rect x="-20" y="-58" width="40" height="8" rx="3" fill="${K.ink}"/><path d="M-40 50v20M30 50v20" stroke="${K.ink}" stroke-width="10"/><ellipse cx="70" cy="0" rx="12" ry="14" fill="#F06595" stroke="${K.ink}" stroke-width="3"/></g>`,
  lonely:bg('#33415C',320)+`<rect x="170" y="272" width="300" height="12" rx="3" fill="${K.wood}"/><path d="M190 284V330M450 284V330" stroke="#5C3A20" stroke-width="8"/>${laptop(330,204,100,`<rect x="338" y="212" width="84" height="46" fill="#A5D8FF" class="a-blink"/>`)}${P(270,272,K.blue,{sad:1})}
   ${[90,560].map((x,i)=>`<g class="a-fade" style="animation-delay:${i*1.2}s"><path d="M${x-26} 330V250Q${x-26} 228 ${x} 228Q${x+26} 228 ${x+26} 250V330" fill="none" stroke="#C9D3E3" stroke-width="4" stroke-dasharray="10 8"/><circle cx="${x}" cy="200" r="16" fill="none" stroke="#C9D3E3" stroke-width="4" stroke-dasharray="8 6"/></g>`).join('')}
   <g class="a-blink"><rect x="214" y="126" width="70" height="40" rx="14" fill="#fff"/><text x="249" y="153" text-anchor="middle" class="st2">…</text></g>`,
  lateNight:bg('#1B2A44',320)+`<rect x="40" y="40" width="150" height="120" rx="4" fill="#0F1A2E" stroke="#8D7B63" stroke-width="6"/><circle cx="140" cy="86" r="22" fill="#FFF3BF"/><circle cx="152" cy="80" r="20" fill="#0F1A2E"/>
   <rect x="170" y="272" width="300" height="12" rx="3" fill="${K.wood}"/>${laptop(330,204,100,`<rect x="338" y="212" width="84" height="46" fill="#A5D8FF"/>`)}${P(270,272,K.blue,{sad:1})}${clock(560,90,44,3)}<text x="560" y="160" text-anchor="middle" class="st2 w">23:00</text>
   ${notif(380,170,'Gửi gấp nhé',0)}${notif(410,214,'Họp lúc 22h?',1.2)}${notif(200,120,'Sửa lại file',2.4)}`,
  onSite:bg(K.wall,330)+`${P(130,330,'#fff',{acc:'<path d="M-12 -50Q-20 -20 -4 -14" stroke="#343A40" stroke-width="3" fill="none"/><circle cx="-4" cy="-14" r="4" fill="#868E96"/><path d="M10 -40v12M4 -34h12" stroke="#E03131" stroke-width="4"/>'})}<path d="M106 330V276Q106 270 112 270" fill="none"/>
   <g>${P(320,330,'#1E4F87',{acc:'<path d="M-16 -88Q-16 -104 0 -104Q16 -104 16 -88Z" fill="#FAB005"/>'})}<g class="a-ham" style="transform-origin:350px 270px"><path d="M350 270l40 -40" stroke="${K.wood}" stroke-width="8" stroke-linecap="round"/><rect x="378" y="214" width="34" height="16" rx="3" fill="${K.grey}" transform="rotate(-45 395 222)"/></g><rect x="370" y="290" width="80" height="40" fill="${K.ora}" stroke="${K.ink}" stroke-width="3"/></g>
   <rect y="360" width="640" height="40" fill="${K.grey}"/><g class="a-drive" style="animation-duration:5s">${'<g transform="translate(380 378)">'+scooter()+'</g>'}</g>`,
  /* ----- studying online ----- */
  rewatch:bg('#EAF3EC',330)+`<rect x="140" y="50" width="360" height="250" rx="20" fill="${K.ink}"/><rect x="160" y="68" width="320" height="196" rx="6" fill="#E7F0FF"/>${P(320,250,K.pur)}<rect x="210" y="90" width="80" height="50" rx="4" fill="#2B6A4F"/>
   <rect x="170" y="276" width="300" height="8" rx="4" fill="#495057"/><rect x="170" y="276" width="300" height="8" rx="4" fill="${K.ora}" class="a-prog"/>
   <g class="a-spin" style="transform-origin:560px 160px;animation-duration:2.4s"><path d="M560 126a34 34 0 1 1 -34 34" fill="none" stroke="${K.grn}" stroke-width="9" stroke-linecap="round"/><path d="M516 146l10 18 16 -10z" fill="${K.grn}"/></g>${P(80,380,K.yel,{s:.8})}`,
  farReach:bg('#E7F5FF',300)+`<path d="M0 300Q160 260 320 300T640 290V400H0Z" fill="#B2F2BB"/><path d="M420 300l60 -90 60 90z M500 300l50 -70 50 70z" fill="#8CE99A"/>${office(60,140,120,160)}<rect x="60" y="120" width="120" height="20" fill="${K.blue}"/>
   ${[0,1,2,3].map(i=>mv(380,40,2.6,i*.65,`<g transform="translate(190 190)"><path d="M0 0a20 20 0 0 1 0 28" stroke="${K.grn}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`)).join('')}
   ${home(530,240,80,60,K.ora)}${P(570,300,K.yel,{s:.55})}${laptop(546,260,40)}`,
  divide:bg(K.wall,330)+`${home(80,200,160,130,K.blue)}${laptop(120,250,80)}${P(160,330,K.grn,{s:.7})}${wifi(160,130,1)}
   ${home(400,200,160,130,K.ora)}${P(480,330,K.yel,{s:.7,sad:1})}${wifi(480,130,0)}<path d="M290 120V330" stroke="${K.red}" stroke-width="5" stroke-dasharray="12 10" class="a-blink"/>`,
  distract:bg(K.wall,320)+`<rect x="170" y="290" width="300" height="12" rx="3" fill="${K.wood}"/>${laptop(250,190,140)}${P(320,330,K.grn,{acc:'<g class="a-eyes"><circle cx="-5" cy="-74" r="2.4" fill="#16213A"/><circle cx="5" cy="-74" r="2.4" fill="#16213A"/></g>'})}
   ${notif(40,60,'Game mới!',0,K.pur)}${notif(420,50,'5 tin nhắn',.9,K.ora)}${notif(60,190,'Video hot',1.8,K.red)}${notif(460,170,'Like!',2.7,K.blue)}`,
  /* ----- shopping ----- */
  shopApp:bg('#EAF3EC',330)+phone(70,60,140,250,`${[0,1,2,3].map(i=>`<rect x="${86+(i%2)*56}" y="${86+Math.floor(i/2)*66}" width="50" height="58" rx="5" fill="${['#FFE8CC',K.sky,'#E6FCF5','#F3D9FA'][i]}"/>`).join('')}<rect x="86" y="230" width="108" height="34" rx="8" fill="${K.ora}"/><text x="140" y="253" text-anchor="middle" class="st5 w">Mua</text><circle cx="140" cy="247" r="22" fill="none" stroke="${K.ink}" stroke-width="3" class="a-tap"/>`)+
   `<rect y="330" width="640" height="40" fill="${K.grey}"/>${home(520,250,90,80,K.grn)}<g class="a-deliver">${'<g transform="translate(220 360)">'+scooter()+'</g>'}</g>${mv(230,-60,2.2,0,`<rect x="200" y="200" width="30" height="24" rx="3" fill="${K.ora}"/>`)}`,
  compare:bg(K.wall)+`${[['389.000',160,0],['345.000',320,1],['412.000',480,0]].map(([p,x,best],i)=>`<g class="a-swing" style="transform-origin:${x}px 60px;animation-delay:${i*.3}s"><path d="M${x} 60V110" stroke="${K.ink}" stroke-width="3"/><path d="M${x-70} 110H${x+50}L${x+76} 150L${x+50} 190H${x-70}Z" fill="${best?'#D3F9D8':'#fff'}" stroke="${best?K.grn:K.ink}" stroke-width="4"/><circle cx="${x+58}" cy="150" r="6" fill="${K.ink}"/><text x="${x-14}" y="160" text-anchor="middle" class="st1">${p}đ</text></g>`).join('')}
   <g class="a-pop" style="animation-delay:.6s"><circle cx="320" cy="250" r="30" fill="${K.grn}"/><path d="M304 250l12 12 22 -24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></g>
   ${[0,1,2,3,4].map(i=>`<path transform="translate(${240+i*40} 330)" d="M0 -16l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2z" fill="${i<4?K.yel:K.line}" class="a-pop" style="animation-delay:${1+i*.2}s"/>`).join('')}`,
  seller:bg('#E7F5FF')+`<g transform="translate(110 260)"><path d="M-70 -60H70L60 -90H-60Z" fill="${K.red}"/><rect x="-60" y="-60" width="120" height="90" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect x="-20" y="-20" width="40" height="50" fill="${K.wood}"/></g>${P(110,280,K.grn,{s:.6})}
   ${[[520,70],[580,190],[470,330],[380,120],[560,300]].map(([x,y],i)=>`<g><path d="M${x} ${y}c0 -16 -22 -16 -22 0c0 12 11 22 11 26c0 -4 11 -14 11 -26z" transform="translate(11 -10)" fill="${K.ora}"/><circle cx="${x}" cy="${y}" r="20" fill="none" stroke="${K.ora}" stroke-width="3" class="a-ping" style="animation-delay:${i*.4}s"/></g>${mv(x-170,y-230,2.4,i*.5,`<rect x="160" y="220" width="22" height="18" rx="3" fill="#D9A066" stroke="${K.wood}" stroke-width="2"/>`)}`).join('')}`,
  /* ----- advertising ----- */
  freeApp:bg(K.wall)+`<g transform="translate(110 200)"><rect x="-80" y="-60" width="160" height="120" rx="14" fill="${K.yel}"/><path d="M-40 -10l50 -26v62l-50 -26z" fill="${K.ink}"/><rect x="-56" y="-22" width="20" height="26" fill="${K.ink}"/><path d="M20 -24q20 24 0 48" stroke="${K.ink}" stroke-width="5" fill="none" class="a-blink"/></g>
   ${[0,1,2,3].map(i=>mv(240,0,2,i*.5,`<g transform="translate(200 200)">${coin(0,0,14)}</g>`)).join('')}
   ${phone(440,60,150,280,`<rect x="456" y="96" width="118" height="80" rx="4" fill="${K.ink}"/><path d="M505 120l26 16-26 16z" fill="#fff"/><rect x="456" y="190" width="118" height="10" rx="5" fill="#495057"/><rect x="456" y="190" width="118" height="10" rx="5" fill="${K.red}" class="a-prog"/>`)}<g class="a-pop"><rect x="470" y="230" width="90" height="44" rx="10" fill="${K.grn}"/><text x="515" y="259" text-anchor="middle" class="st2 w">0đ</text></g>`,
  target:bg(K.wall)+phone(240,30,160,330,`${[0,1,2,3].map(i=>`<g class="a-blink" style="animation-delay:${i*.5}s"><rect x="256" y="${58+i*70}" width="128" height="60" rx="6" fill="${i%2?'#FFE8CC':K.sky}"/><path d="M276 ${100+i*70}q10 -26 40 -14l24 4q8 8 0 12h-64z" fill="${K.ora}"/></g>`).join('')}`)+
   `${P(110,380,K.blue)}<g class="a-track"><circle cx="110" cy="300" r="40" fill="none" stroke="${K.red}" stroke-width="5"/><circle cx="110" cy="300" r="20" fill="none" stroke="${K.red}" stroke-width="4"/><path d="M110 250V275M110 325V350M60 300H85M135 300H160" stroke="${K.red}" stroke-width="5"/></g>
   ${[0,1,2].map(i=>mv(310,-200,2.4,i*.8,`<circle cx="160" cy="300" r="8" fill="${K.red}"/>`)).join('')}`,
  impulse:bg('#2B1D3A')+phone(60,30,200,340,`<rect x="68" y="48" width="184" height="304" fill="#F3D9FA"/>${P(160,260,K.pur,{s:1.2})}<rect x="80" y="56" width="62" height="26" rx="6" fill="${K.red}" class="a-blink"/><text x="111" y="75" text-anchor="middle" class="st5 w">LIVE</text>
   <rect x="160" y="290" width="84" height="40" rx="10" fill="${K.yel}"/><text x="202" y="317" text-anchor="middle" class="st2 tmr">00:59</text>`)+
   `<g transform="translate(440 270)"><path d="M-90 -80h20l20 120h120l20 -90h-150" stroke="#fff" stroke-width="8" fill="none" stroke-linejoin="round"/><circle cx="-30" cy="60" r="12" fill="#fff"/><circle cx="60" cy="60" r="12" fill="#fff"/></g>
   ${[0,1,2,3].map(i=>mv(0,140,1.6,i*.4,`<rect x="${400+i*22}" y="80" width="30" height="30" rx="5" fill="${[K.ora,K.yel,K.grn,K.blue][i]}"/>`)).join('')}<text x="520" y="80" class="st1 w a-blink">-50%</text>`,
  influencer:bg('#FFF0F6')+`${P(320,260,K.pur,{s:1.3,acc:'<rect x="18" y="-40" width="26" height="30" rx="4" fill="#E2622D"/>'})}<circle cx="320" cy="170" r="110" fill="none" stroke="#FCC2D7" stroke-width="4" stroke-dasharray="10 10" class="a-spin" style="transform-origin:320px 170px;animation-duration:20s"/>
   ${[[110,340],[200,370],[440,370],[530,340]].map(([x,y],i)=>P(x,y,[K.blue,K.grn,K.yel,K.ora][i],{s:.7,acc:`<g class="a-copy" style="animation-delay:${i*.5}s"><rect x="14" y="-30" width="20" height="24" rx="3" fill="#E2622D"/></g>`})+mv(320-x,-150-(y-340),2.4,i*.6,heart(x,y-80,1.6))).join('')}`,
  loop:bg(K.wall)+`<circle cx="320" cy="200" r="140" fill="none" stroke="${K.line}" stroke-width="10"/><g class="a-spin" style="transform-origin:320px 200px;animation-duration:5s"><circle cx="320" cy="60" r="12" fill="${K.ora}"/><path d="M334 52l16 8-16 8z" fill="${K.ora}"/></g>
   ${[[320,60,`<rect x="-16" y="-26" width="32" height="52" rx="6" fill="${K.ink}"/><rect x="-11" y="-19" width="22" height="34" fill="${K.yel}"/>`],[460,200,`<path d="M-22 -16h8l8 30h26l6 -22h-38" stroke="${K.ora}" stroke-width="5" fill="none"/><circle cx="-2" cy="22" r="5" fill="${K.ink}"/><circle cx="16" cy="22" r="5" fill="${K.ink}"/>`],[320,340,`<rect x="-22" y="-16" width="44" height="32" rx="6" fill="${K.blue}"/><circle r="10" fill="#fff"/><circle r="5" fill="${K.blue}"/>`],[180,200,`<path d="M-20 -6h40v26h-40z" fill="#D9A066" stroke="${K.wood}" stroke-width="3"/><text x="0" y="14" text-anchor="middle" class="st2">?</text>`]].map(([x,y,ic],i)=>`<g class="a-hl" style="animation-delay:${i*1.25}s;transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="44" fill="#fff" stroke="${K.ink}" stroke-width="4"/><g transform="translate(${x} ${y})">${ic}</g></g>`).join('')}`,
  waste:bg(K.wall,330)+`${[0,1,2,3,4,5].map(i=>mv(0,180+(i%3)*12,2.4,i*.4,`<path transform="translate(${200+i*40} 80)" d="M-20 0l10 -10h20l10 10-8 6v34h-24v-34z" fill="${[K.ora,K.blue,K.pur,K.yel,K.grn,K.red][i]}"/>`)).join('')}
   <path d="M150 330Q320 220 490 330Z" fill="#ADB5BD"/>${[0,1,2,3,4,5,6].map(i=>`<path transform="translate(${200+i*40} ${300-(i%3)*14}) rotate(${i*25})" d="M-16 0l8 -8h16l8 8-6 5v26h-20v-26z" fill="${[K.ora,K.blue,K.pur,K.yel,K.grn,K.red,K.pur][i]}"/>`).join('')}
   <g transform="translate(540 110)"><rect x="-56" y="-36" width="112" height="72" rx="10" fill="${K.ink}"/><rect x="-56" y="-18" width="112" height="14" fill="${K.yel}"/><text x="0" y="28" text-anchor="middle" class="st2 red a-blink">- 5.000.000đ</text></g>`,
  /* ----- apps ----- */
  screenTime:bg('#E7F5FF')+`<g class="a-sky"><circle cx="90" cy="80" r="34" fill="${K.yel}"/></g>${phone(220,40,200,330,`<text x="320" y="170" text-anchor="middle" class="st1">Giờ màn hình</text><text x="320" y="240" text-anchor="middle" class="bigN">6 giờ 30</text><rect x="244" y="270" width="152" height="14" rx="7" fill="${K.line}"/><rect x="244" y="270" width="152" height="14" rx="7" fill="${K.red}" class="a-prog"/>`)}
   ${clock(530,120,56,1)}`,
  scroll:bg(K.wall)+`<defs><clipPath id="nbFeed"><rect x="228" y="58" width="184" height="294" rx="4"/></clipPath></defs>${phone(220,40,200,330)}<g clip-path="url(#nbFeed)"><g class="a-scroll">${Array.from({length:10},(_,i)=>`<rect x="236" y="${66+i*74}" width="168" height="64" rx="8" fill="${[K.sky,'#FFE8CC','#E6FCF5','#F3D9FA','#FFF3BF'][i%5]}"/>`).join('')}</g></g>
   <g class="a-thumb"><ellipse cx="460" cy="250" rx="26" ry="34" fill="${K.skin}" stroke="${K.ink}" stroke-width="3"/><path d="M450 230q10 -8 20 0" stroke="${K.ink}" stroke-width="2" fill="none"/></g><path d="M470 160v-50M454 126l16 -16 16 16" stroke="${K.grey}" stroke-width="5" fill="none" class="a-blink"/>`,
  attention:bg(K.wall)+`${[0,1,2].map(i=>`<g class="a-flick" style="animation-delay:${i*.4}s"><rect x="${70+i*120}" y="70" width="100" height="170" rx="12" fill="${[K.pur,K.ora,K.blue][i]}"/><path d="M${110+i*120} 140l26 16-26 16z" fill="#fff"/><text x="${120+i*120}" y="226" text-anchor="middle" class="st5 w">15 giây</text></g>`).join('')}
   <g transform="translate(470 120)"><rect width="120" height="200" rx="14" fill="#fff" stroke="${K.ink}" stroke-width="6"/><rect x="40" y="-16" width="40" height="16" rx="4" fill="${K.ink}"/><rect x="12" y="12" width="96" height="176" rx="6" fill="${K.grn}" class="a-drain"/></g>`,
  sedentary:bg(K.wall,320)+`<path d="M120 320V250Q120 220 150 220H450Q480 220 480 250V320Z" fill="${K.pur}"/><rect x="100" y="270" width="400" height="50" rx="14" fill="#9C36B5"/>${P(300,300,K.yel,{acc:'<rect x="-16" y="-46" width="32" height="20" rx="3" fill="#16213A"/><rect x="-12" y="-43" width="24" height="14" fill="#74C0FC" class="a-blink"/>'})}
   <g transform="translate(540 100)"><circle r="60" fill="#fff" stroke="${K.ink}" stroke-width="5"/><path d="M-24 4l10 -24 14 8 10 -18" stroke="${K.line}" stroke-width="5" fill="none"/><text y="30" text-anchor="middle" class="st5 red">312 bước</text></g>${[0,1,2].map(i=>`<text x="${380+i*18}" y="${170-i*20}" class="st1 a-zz" style="animation-delay:${i*.5}s">z</text>`).join('')}`,
  reading:bg(K.wall,320)+`<g class="a-dust">${book(200,250,K.grey)}</g>${[0,1,2,3,4].map(i=>mv(-20+i*10,-60,2.6,i*.5,`<circle cx="${180+i*10}" cy="210" r="3" fill="#ADB5BD"/>`)).join('')}
   ${phone(380,90,140,230,`<rect x="396" y="128" width="108" height="154" fill="#A5D8FF" class="a-blink"/>`)}<text x="200" y="300" text-anchor="middle" class="st2">0 trang / tuần</text>`,
  algorithm:bg(K.wall)+`<g transform="translate(70 40)"><rect width="170" height="70" rx="12" fill="${K.pur}"/><g class="a-spin" style="transform-origin:40px 35px;animation-duration:3s"><circle cx="40" cy="35" r="18" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="9 6"/></g><text x="72" y="44" class="st5 w">Thuật toán</text></g>
   ${phone(300,20,220,360)}<g class="a-sink">${feedCard(318,60,184,K.sky,'Bài bạn bè')}${feedCard(318,128,184,'#FFE8CC','Tin tức')}${feedCard(318,196,184,'#E6FCF5','Bài học')}</g><g class="a-rise">${feedCard(318,264,184,K.red,'TIN GÂY SỐC')}</g>`,
  fake:bg('#1B2A44')+(()=>{const N=[[320,200],[200,120],[440,120],[160,250],[480,260],[320,330],[90,150],[560,170],[250,360],[400,60],[90,330],[560,340]];
    const E=[[0,1],[0,2],[0,3],[0,4],[0,5],[1,6],[2,7],[3,10],[4,11],[5,8],[1,9],[2,9],[3,8],[4,5]];
    return E.map(([a,b])=>`<path d="M${N[a][0]} ${N[a][1]}L${N[b][0]} ${N[b][1]}" stroke="#495A7A" stroke-width="3"/>`).join('')+N.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="16" fill="#495A7A"/><circle cx="${x}" cy="${y}" r="16" fill="${K.red}" class="a-lit" style="animation-delay:${i===0?0:(i<6?.4:.8)}s"/>`).join('')+
    `<circle cx="80" cy="40" r="12" fill="${K.blue}"/><path d="M80 40L130 60" stroke="${K.blue}" stroke-width="3"/><circle cx="130" cy="60" r="12" fill="${K.blue}" class="a-lit" style="animation-delay:1.6s"/>`})(),
  myData:bg(K.wall)+phone(60,60,150,280,`<rect x="76" y="96" width="118" height="200" fill="${K.sky}"/>`)+
   `<g transform="translate(500 200)"><rect x="-70" y="-110" width="140" height="220" rx="10" fill="${K.ink}"/>${[0,1,2,3].map(i=>`<rect x="-54" y="${-94+i*52}" width="108" height="38" rx="4" fill="#2F3E5C"/><circle cx="34" cy="${-75+i*52}" r="5" fill="#51CF66" class="a-blink" style="animation-delay:${i*.3}s"/>`).join('')}</g>
   ${[[`<path d="M0 -12c-8 0 -12 6 -12 11c0 8 12 19 12 19s12 -11 12 -19c0 -5 -4 -11 -12 -11z" fill="${K.red}"/>`,0],[heart(0,0,1.5),.7],[`<circle cx="0" cy="-6" r="7" fill="${K.blue}"/><path d="M-12 12a12 10 0 0 1 24 0z" fill="${K.blue}"/>`,1.4],[`<rect x="-12" y="-9" width="24" height="18" rx="2" fill="${K.grn}"/>`,2.1]].map(([ic,d])=>mv(290,0,2.8,d,`<g transform="translate(150 200)">${ic}</g>`)).join('')}
   ${mv(-300,-90,2.8,1.4,`<g transform="translate(440 150)"><path d="M0 -14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/></g>`)}`,
  breach:bg('#2B3346')+`<g transform="translate(320 220)"><rect x="-80" y="-120" width="160" height="240" rx="10" fill="${K.ink}"/>${[0,1,2,3].map(i=>`<rect x="-64" y="${-104+i*56}" width="128" height="42" rx="4" fill="#2F3E5C"/>`).join('')}
    <g transform="translate(0 -150)"><rect x="-30" y="0" width="60" height="46" rx="8" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/><g class="a-unlock" style="transform-origin:22px 0px"><path d="M-18 0V-18a18 18 0 0 1 36 0V0" fill="none" stroke="${K.grey}" stroke-width="8"/></g></g></g>
   ${Array.from({length:8},(_,i)=>{const a=-.6+i*.17;return mv(Math.cos(a)*260*(i%2?1:-1),Math.sin(a)*120+60,2.6,i*.32,`<g transform="translate(320 200)"><path d="M-12 -16h16l8 8v24h-24z" fill="#fff" stroke="${K.ink}" stroke-width="2"/><path d="M-6 -2h12M-6 6h12" stroke="${K.red}" stroke-width="2"/></g>`)}).join('')}`};
  /* ideas per slide: [scene, Vietnamese idea (with .vt vocab), English to note (collocation) or ''] */
  /* scene order inside each aspect follows the house frame without showing it: ① short term → ② long term → ③ society (gains before losses) */
  const NB={
   n1a:[['robotBelt','Máy móc, phần mềm làm thay <span class="vt" data-en="repetitive tasks">công việc lặp đi lặp lại</span>: <span class="vt" data-en="automation">tự động hoá</span>',''],
        ['toll','VD: thu phí không dừng trên cao tốc (từ 8/2022): không cần người thu tiền','electronic toll collection'],
        ['aiDesk','<span class="vt" data-en="artificial intelligence">Trí tuệ nhân tạo</span> nay làm cả việc trí óc: dịch, viết, phân tích dữ liệu',''],
        ['output','Làm nhanh hơn, ít lỗi, hàng rẻ hơn: <span class="vt" data-en="boost productivity">tăng năng suất</span>',''],
        ['weld','Robot thay <span class="vt" data-en="manual labour">lao động chân tay</span> nặng, nguy hiểm ở mỏ, nhà máy → ít tai nạn','take over dangerous jobs']],
   n1b:[['jobLoss','Thu phí, nhập liệu, tổng đài mất việc: <span class="vt" data-en="job displacement">mất việc do công nghệ</span>',''],
        ['oldWorker','Thiệt nhất: người lớn tuổi, <span class="vt" data-en="low-skilled workers">lao động kỹ năng thấp</span>',''],
        ['retrain','Cốt lõi: có kịp <span class="vt" data-en="retrain / upskill">đào tạo lại</span> không? Trường dạy kỹ năng máy khó thay: sáng tạo, giao tiếp, phản biện','invest in retraining programmes']],
   n2a:[['traffic','Trước: mất 1–2 giờ mỗi ngày cho <span class="vt" data-en="commute">quãng đường đi làm</span>',''],
        ['remote','Nay: làm ở nhà, họp online: <span class="vt" data-en="remote working">làm việc từ xa</span>',''],
        ['family','Linh hoạt, có giờ cho gia đình: <span class="vt" data-en="work-life balance">cân bằng công việc – cuộc sống</span>',''],
        ['officeCost','Công ty bớt tiền thuê văn phòng; thành phố bớt tắc đường, khí thải','cut office costs']],
   n2b:[['lonely','Ít <span class="vt" data-en="face-to-face interaction">giao tiếp trực tiếp</span> → cô đơn; nhân viên mới khó học từ đồng nghiệp',''],
        ['lateNight','Khó tách công việc khỏi đời sống: tối vẫn trả lời tin nhắn','blur the line between work and home'],
        ['onSite','Phẫu thuật, nhà máy, bếp không làm từ xa được → <span class="vt" data-en="hybrid working">làm việc kết hợp</span> phổ biến','']],
   n2c:[['rewatch','Học qua video: xem lại bài bao nhiêu lần cũng được','learn at their own pace'],
        ['farReach','Người ở vùng xa học được khóa học online của thành phố','access to online courses'],
        ['distract','Học online cần tự giác cao: game, tin nhắn, video gọi mời','easily distracted'],
        ['divide','Không máy, không sóng → bị bỏ lại: <span class="vt" data-en="digital divide">khoảng cách số</span>','']],
   n3a:[['connect','Người thân ở xa vẫn gọi video mỗi ngày: <span class="vt" data-en="stay connected">giữ liên lạc</span>',''],
        ['seller','Cửa hàng nhỏ bán được khắp cả nước qua mạng xã hội','help small businesses'],
        ['algorithm','App miễn phí sống bằng quảng cáo → <span class="vt" data-en="algorithm">thuật toán</span> đẩy bài gây sốc để giữ em xem lâu','sensational content']],
   n3b:[['fake','<span class="vt" data-en="misinformation">Thông tin sai lệch</span> lan nhanh hơn sự thật (MIT, 2018: ≈ 6 lần)',''],
        ['echo','Chỉ thấy ý kiến giống mình: <span class="vt" data-en="echo chamber">buồng vang</span> → xã hội phân cực',''],
        ['scroll','Lướt mãi không dừng: <span class="vt" data-en="social media addiction">nghiện mạng xã hội</span>',''],
        ['envy','So mình với ảnh "hoàn hảo" → tự ti. Học sinh dùng MXH trên 7 giờ/ngày kém hạnh phúc hơn hẳn nhóm dưới 1 giờ','World Happiness Report 2026']],
   n4a:[['compare','Quảng cáo báo có sản phẩm mới; các hãng cạnh tranh → giá tốt hơn','inform consumers'],
        ['freeApp','Nhà quảng cáo trả tiền → báo mạng, video, mạng xã hội được miễn phí','free content'],
        ['target','Dùng dữ liệu cá nhân để quảng cáo đúng ý: <span class="vt" data-en="targeted advertising">quảng cáo nhắm mục tiêu</span>; khó cưỡng nhất với trẻ em',''],
        ['impulse','Livestream "chốt đơn", giảm giá giờ vàng → <span class="vt" data-en="impulse buying">mua sắm bốc đồng</span>','']],
   n4b:[['loop','Tạo nhu cầu giả: mua → khoe → thấy thiếu → mua tiếp: <span class="vt" data-en="consumerism">chủ nghĩa tiêu dùng</span>',''],
        ['waste','Hệ quả: nợ nần, lối sống <span class="vt" data-en="materialistic">chạy theo vật chất</span>','']],
   n4c:[['roleGood','<span class="vt" data-en="role model">Hình mẫu</span> tốt: chăm chỉ, làm từ thiện, sống lành mạnh',''],
        ['influencer','<span class="vt" data-en="influencer">Người có sức ảnh hưởng</span> quảng cáo hàng kém, khoe xa hoa, chuẩn đẹp phi thực tế','unrealistic beauty standards']],
   n5a:[['screenTime','WHO: dưới 2 tuổi không xem màn hình; 2–4 tuổi tối đa 1 giờ/ngày: <span class="vt" data-en="screen time">thời gian dùng màn hình</span>',''],
        ['sedentary','Ngồi một chỗ cả ngày, ngủ muộn: lối sống <span class="vt" data-en="sedentary">ít vận động</span>',''],
        ['attention','Video ngắn, game <span class="vt" data-en="addictive">gây nghiện</span> → <span class="vt" data-en="attention span">khả năng tập trung</span> giảm',''],
        ['reading','Tin nhắn, tự sửa lỗi, ít đọc dài → <span class="vt" data-en="literacy skills">kỹ năng đọc viết</span> đi xuống','']],
   n5b:[['gameGood','Game chiến thuật, ứng dụng học: rèn <span class="vt" data-en="problem-solving skills">kỹ năng giải quyết vấn đề</span>, làm việc nhóm',''],
        ['parentLimit','Vấn đề là thiếu giới hạn: cha mẹ đặt giờ, chọn nội dung, làm gương','lead by example']],
   n6a:[['myData','App miễn phí: em trả bằng <span class="vt" data-en="personal data">dữ liệu cá nhân</span>, đổi lại <span class="vt" data-en="personalised services">dịch vụ cá nhân hóa</span>, chặn gian lận',''],
        ['consent','Bấm "Đồng ý" mà không đọc: <span class="vt" data-en="give consent">đồng ý cho phép</span> mà gần như không kiểm soát được',''],
        ['breach','<span class="vt" data-en="data breach">Rò rỉ dữ liệu</span>, bị mua bán, dùng để lừa đảo: <span class="vt" data-en="privacy concerns">lo ngại về quyền riêng tư</span>',''],
        ['law','<span class="vt" data-en="data protection laws">Luật bảo vệ dữ liệu</span>: GDPR ở châu Âu (2018), Luật Bảo vệ dữ liệu cá nhân ở Việt Nam (1/1/2026)','']]};
const ANC={"aiDesk": [300, 160], "connect": [320, 110], "echo": [320, 200], "envy": [200, 250], "roleGood": [320, 150], "gameGood": [330, 150], "parentLimit": [140, 210], "consent": [320, 305], "law": [320, 200], "robotBelt": [364, 250], "toll": [420, 150], "output": [520, 72], "weld": [250, 230], "jobLoss": [560, 250], "oldWorker": [150, 262], "retrain": [520, 180], "traffic": [300, 300], "remote": [420, 190], "family": [476, 190], "officeCost": [500, 240], "lonely": [270, 200], "lateNight": [450, 190], "onSite": [320, 250], "rewatch": [560, 160], "farReach": [570, 250], "divide": [480, 100], "distract": [320, 250], "shopApp": [140, 247], "compare": [320, 250], "seller": [110, 220], "freeApp": [515, 252], "target": [110, 300], "impulse": [202, 310], "influencer": [320, 190], "loop": [320, 200], "waste": [320, 290], "screenTime": [320, 230], "scroll": [320, 200], "attention": [530, 220], "sedentary": [300, 240], "reading": [200, 230], "algorithm": [410, 89], "fake": [320, 200], "myData": [500, 200], "breach": [320, 90]};
const ZONE={"aiDesk": "tc", "connect": "tl", "echo": "tl", "envy": "tl", "roleGood": "tr", "gameGood": "tl", "parentLimit": "tc", "consent": "tl", "law": "tl", "robotBelt": "tl", "toll": "tl", "output": "tl", "weld": "tl", "jobLoss": "tl", "oldWorker": "tr", "retrain": "tl", "traffic": "tc", "remote": "tr", "family": "tr", "officeCost": "tr", "lonely": "tr", "lateNight": "tc", "onSite": "tc", "rewatch": "br", "farReach": "tc", "divide": "tl", "distract": "tc", "shopApp": "tr", "compare": "bl", "seller": "tl", "freeApp": "tl", "target": "tl", "impulse": "tr", "influencer": "tl", "loop": "bl", "waste": "tl", "screenTime": "tl", "scroll": "tl", "attention": "bl", "sedentary": "tl", "reading": "tl", "algorithm": "bl", "fake": "tc", "myData": "tc", "breach": "bl"};
  /* full-screen scene (16:9 slice of the 640×400 drawing); on click the idea grows out of a point in the scene along a pointer line, like a caption on a short video */
  const AP=k=>{const [ax,ay]=ANC[k]||[320,200];return [ax/640*100,Math.max(4,Math.min(96,(ay-20)/360*100))]};

  const V=(vn,en)=>`<span class="vt" data-en="${en}">${vn}</span>`;
  /* file names spelled out so the offline export can inline them */
  const PF={factoryvn:'factoryvn.jpg',toll2:'toll2.jpg',xeom:'xeom.jpg',jamhcm:'jamhcm.jpg',wfh:'wfh.jpg',msgs:'msgs.jpg',classvn:'classvn.jpg',meovac:'meovac.jpg',gameclass:'gameclass.jpg',dongxuan:'dongxuan.jpg',mall:'mall.jpg',live:'live.jpg',shopee:'shopee.jpg',idol:'idol.jpg',kidphone:'kidphone.jpg',cafephone:'cafephone.jpg',leak:'leak.jpg',atmtcb:'atmtcb.jpg',assembly:'assembly.jpg',live_mp4:'live.mp4'};
  const IM={factoryvn:[1280/831,'Dây chuyền lắp ráp ô tô ở Việt Nam'],toll2:[4/3,'Trạm thu phí trên cao tốc phía Bắc'],xeom:[1280/852,'Xe ôm trên phố'],
   jamhcm:[1280/854,'Giờ cao điểm ở TP. Hồ Chí Minh'],wfh:[1280/852,'Làm việc tại nhà'],msgs:[16/9,'Tin nhắn học sinh gửi thầy'],
   classvn:[1280/724,'Một lớp học ở Việt Nam'],meovac:[4/3,'Trường THCS ở Mèo Vạc, Hà Giang'],gameclass:[1200/630,'Giờ học online'],
   dongxuan:[4/3,'Chợ Đồng Xuân, Hà Nội'],
   mall:[1280/853,'Trung tâm thương mại ở trung tâm Hà Nội'],live:[9/16,'Một phiên livestream bán hàng',1],shopee:[16/9,'Thống kê chi tiêu Shopee 12 tháng'],
   idol:[660/485,'Một “idol mạng” khoe tiền'],
   kidphone:[1280/854,'Một cảnh rất quen trong nhiều gia đình'],cafephone:[1280/1707,'Quán cà phê ở Hà Nội'],
   leak:[16/9,'Dữ liệu cá nhân trôi nổi khắp nơi'],atmtcb:[4/3,'Cây ATM ở Hà Nội'],assembly:[1280/858,'Nhà Quốc hội, Hà Nội']};
  /* scene -> [[photo, x%, y% on the photo, heading, explanation, news headline?], ...] shown right after that scene's idea; every photo is used once */
  const RL={
   robotBelt:[['factoryvn',30,72,'Ở Việt Nam','Hàng triệu công nhân đứng ở '+V('dây chuyền lắp ráp','assembly line')+' trong các nhà máy điện tử, ô tô, may mặc. Mỗi người làm một '+V('thao tác lặp đi lặp lại','repetitive tasks')+' cả ngày: đúng loại việc máy dễ thay nhất.']],
   toll:[['toll2',50,52,'Những cabin này giờ ra sao?','Trước đây mỗi cabin có một nhân viên thu tiền, xé vé. Từ 1/8/2022, cao tốc chuyển hẳn sang thu phí không dừng: camera đọc biển số, tiền tự trừ trong tài khoản.']],
   oldWorker:[['xeom',55,45,'Người lớn tuổi','Nhiều người lớn tuổi rời nhà máy đi chạy xe ôm. Nhưng nay khách gọi xe qua ứng dụng, ai không dùng được điện thoại thông minh lại thiệt thêm lần nữa.']],
   traffic:[['jamhcm',45,55,'Mỗi sáng, mỗi chiều','Hàng triệu xe máy và ô tô cùng đổ ra đường. Quãng đường 10 km có thể mất cả tiếng.']],
   officeCost:[['wfh',50,62,'Sau dịch','Nhiều công ty chọn cách làm kết hợp: vài ngày ở văn phòng, vài ngày ở nhà, thuê văn phòng nhỏ hơn.']],
   lateNight:[['msgs',35,48,'23:14 và 5:02 sáng','Tin nhắn học sinh hỏi bài, xin đổi lịch gửi thầy lúc nửa đêm, lúc rạng sáng. Liên lạc online tiện, nhưng không còn ranh giới giữa giờ làm và giờ nghỉ.']],
   rewatch:[['classvn',50,55,'Năm 2020–2021','Lớp học bỏ trống nhiều tháng. Học sinh học qua Zoom, qua ứng dụng và cả trên truyền hình.']],
   divide:[['meovac',50,45,'Thành phố và vùng núi','Ở nhiều xã vùng núi, có nơi phải leo đồi tìm sóng, nhiều nhà chỉ có một chiếc điện thoại cho hai, ba con. Năm 2021, chương trình “Sóng và máy tính cho em” phải quyên góp máy tính cho học sinh.']],
   distract:[['gameclass',53,43,'Bật camera học, tay chơi game','Màn hình máy tính đang là lớp học online, còn trên tay là trận game. Giáo viên không nhìn thấy, học sinh dễ mất tập trung nhất.']],
   seller:[['dongxuan',50,40,'Chợ truyền thống lên mạng','Tiểu thương ở các chợ lớn livestream, bán qua Facebook, Zalo, TikTok, treo mã QR để khách chuyển khoản, gửi hàng đi khắp các tỉnh.']],
   freeApp:[['mall',55,60,'Biển quảng cáo','Quảng cáo ngoài trời vẫn còn, nhưng tiền quảng cáo chuyển dần lên mạng xã hội, nơi người trẻ dành nhiều giờ mỗi ngày.']],
   impulse:[['live',30,54,'“Chốt đơn”','Người bán la hét, nhảy múa, đếm ngược; góc màn hình liên tục báo “106 người khác đang mua”. Người xem sợ hết hàng nên bấm mua ngay.'],
            ['shopee',26,46,'Ví dụ thật: chính thầy','12 tháng: 185 đơn hàng, hơn 51 triệu đồng, bằng một chiếc iPhone. Từng đơn đều nhỏ, cộng lại mới thấy giật mình.']],
   influencer:[['idol',30,50,'“Idol mạng”','Khoe tiền, khoe đồ hiệu, liên tục có drama để giữ người xem. Nhiều bạn trẻ coi đó là hình mẫu thành công và chạy theo.']],
   screenTime:[['kidphone',55,35,'Từ rất nhỏ','Nhiều phụ huynh đưa điện thoại cho con khi ăn cơm hoặc khi bận việc. Trẻ tiếp xúc màn hình từ trước khi biết đọc, sớm hơn nhiều so với khuyến nghị của WHO.']],
   scroll:[['cafephone',50,40,'Ngồi cạnh nhau','Ra quán cà phê cùng bạn, nhưng mỗi người cắm mặt vào một chiếc điện thoại, lướt video ngắn không dừng.']],
   breach:[['leak',30,40,'Cuộc gọi lạ','Nhiều người nhận cuộc gọi biết rõ họ tên, địa chỉ, con học trường nào. Kẻ gian giả làm công an, ngân hàng để lừa chuyển tiền.'],
           ['atmtcb',70,45,'Từ 1/7/2024','Chuyển khoản trên 10 triệu đồng một lần phải xác thực bằng khuôn mặt. Ngân hàng chặn bớt giao dịch đáng ngờ.']],
   law:[['assembly',50,55,'Luật có hiệu lực từ 1/1/2026','Luật Bảo vệ dữ liệu cá nhân công nhận quyền được biết, đồng ý, truy cập, chỉnh sửa và yêu cầu xóa dữ liệu; cấm mua bán dữ liệu cá nhân trái phép.']]};
  /* photo point -> where it sits on the full 16:9 screen once the photo covers it */
  const PP=(im,x,y)=>{const ri=IM[im][0],rc=16/9;let L=x/100,T=y/100;if(IM[im][2])L=.5+(L-.5)*ri/rc;else if(ri<rc)T=.5+(T-.5)*rc/ri;else L=.5+(L-.5)*ri/rc;
    return [Math.max(6,Math.min(94,L*100)),Math.max(8,Math.min(92,T*100))]};
  $$('.slide.nbk').forEach(s=>{const L=NB[s.id];if(!L)return;
    /* frames: scene, its idea, then the real photos that go with it */
    const F=[],PH=[];let lay=0;
    L.forEach((x,i)=>{F.push({k:i+1,cap:0,lay:lay});F.push({k:i+1,cap:1,lay:lay});lay++;
      (RL[x[0]]||[]).forEach(r=>{PH.push(r);F.push({k:i+1,cap:0,lay:lay,ph:PH.length});lay++})});
    s.dataset.steps=F.length-1;
    const cap=(x,i)=>{const [X,Y]=AP(x[0]);return `<div class="ttcap z-${ZONE[x[0]]||'tl'}" data-k="${i+1}"><p>${x[1]}</p>${x[2]?`<em>${x[2]}</em>`:''}</div>
      <svg class="ttln" data-k="${i+1}" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1="${X}" y1="${Y}" x2="${X}" y2="${Y}"/></svg><i class="ttdot" data-k="${i+1}" style="left:${X.toFixed(1)}%;top:${Y.toFixed(1)}%"></i>`};
    const phf=(r,j)=>{const [X,Y]=PP(r[0],r[1],r[2]),side=X<50?'right:4%':'left:4%',vert=Y<50?'bottom:9%':'top:7%';
      const vid=IM[r[0]][2],news=r[5]?`<div class="phnews" style="${X<50?'left':'right'}:4%;top:7%"><span>Báo Văn hóa</span><b>${r[5]}</b></div>`:'';
      return `<div class="ttph${vid?' vid':''}" data-r="${j+1}">${vid?`<div class="phbg" style="background-image:url(${PF[r[0]]})"></div><video class="phv" src="${PF[r[0]+'_mp4']}" poster="${PF[r[0]]}" playsinline preload="metadata" loop></video>`:`<div class="phin" style="transform-origin:${X.toFixed(1)}% ${Y.toFixed(1)}%"><img src="${PF[r[0]]}" alt="${IM[r[0]][1]}"></div>`}${news}
       <i class="vpin" style="left:${X.toFixed(1)}%;top:${Y.toFixed(1)}%"></i><span class="vrloc">${IM[r[0]][1]}</span>
       <div class="phcap" style="${vid?'right:2.5%;top:24%':side+';'+vert}"><span class="phtag">Thực tế ở Việt Nam</span><b>${r[3]}</b><p>${r[4]}</p></div></div>`};
    /* stack order: each scene, then its photos, so a swipe always moves to the next layer */
    let layers='';L.forEach((x,i)=>{layers+=`<svg class="nbsc" data-k="${i+1}" data-l="${F.find(f=>f.k===i+1).lay}" viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${S[x[0]]||''}</svg>`;
      F.filter(f=>f.k===i+1&&f.ph).forEach(f=>{layers+=phf(PH[f.ph-1],f.ph-1).replace('<div class="ttph',`<div data-l="${f.lay}" class="ttph`)})});
    s.innerHTML=`<div class="nbstage">${layers}${L.map(cap).join('')}<div class="nbdots">${L.map((x,i)=>`<i data-k="${i+1}"></i>`).join('')}</div></div>`;
    /* aim the pointer line at the nearest edge of the caption and grow the caption from the scene point */
    const aim=k=>{const st=$('.nbstage',s),c=$(`.ttcap[data-k="${k}"]`,s),ln=$(`.ttln[data-k="${k}"] line`,s);if(!st.offsetWidth)return;
      const W=st.offsetWidth,H=st.offsetHeight,[X,Y]=AP(L[k-1][0]),l=c.offsetLeft/W*100,t=c.offsetTop/H*100,w=c.offsetWidth/W*100,h=c.offsetHeight/H*100;
      const cx=Math.max(l+4,Math.min(l+w-4,X)),inV=Y>=t&&Y<=t+h,fx=inV?(X<l?l:l+w):cx,fy=inV?Y:(Y<t?t:t+h);
      ln.setAttribute('x2',fx);ln.setAttribute('y2',fy);c.style.transformOrigin=`${((X-l)/w*100).toFixed(0)}% ${((Y-t)/h*100).toFixed(0)}%`};
    STEP[s.id]=(s,n,quiet)=>{const f=F[Math.min(n,F.length-1)];if(f.cap)aim(f.k);
      $$('.nbsc,.ttph',s).forEach(v=>{const l=+v.dataset.l;v.classList.toggle('in',l===f.lay);v.classList.toggle('past',l<f.lay)});
      $$('.ttcap,.ttdot,.ttln',s).forEach(c=>{c.classList.toggle('in',+c.dataset.k===f.k&&!!f.cap)});
      $$('.nbdots i',s).forEach(d=>{const k=+d.dataset.k;d.classList.toggle('cur',k===f.k);d.classList.toggle('dn',k<f.k)});
      s.classList.toggle('onph',!!f.ph);
      $$('video.phv',s).forEach(v=>{if(v.closest('.ttph').classList.contains('in')){if(!quiet){v.currentTime=0;v.play().catch(()=>{})}}else v.pause()});
      if(quiet||!n)return;f.cap?SFX.pop(3):SFX.whoosh()};
    STEP[s.id](s,0,true)});
  LEAVE.push(()=>$$('video.phv').forEach(v=>v.pause()));
})();

(()=>{
const ASP=[['robot','Việc làm & AI','Máy, AI thay người','t1','#1F5FD6'],['wfh','Làm & học từ xa','Văn phòng, lớp học online','t2','#18794E'],
  ['lonely','Mạng xã hội','Thuật toán, tin giả','t3','#8E3FB0'],['live','Quảng cáo','Người nổi tiếng, tiêu dùng','t4','#C25E0C'],
  ['kidgame','Trẻ em & màn hình','Game, đọc viết','t5','#0E7490'],['data','Dữ liệu cá nhân','Quyền riêng tư','t6','#B42318']];
const MORE=[['hospital','Sức khỏe'],['ax3','Môi trường'],['ax6','Văn hóa & giải trí']];
/* --- overview hub: six areas, three a side --- */
const ov=$('#sOver');
if(ov){const P=[[17,15],[17,45],[17,75],[83,15],[83,45],[83,75]];
  ov.innerHTML=`<div class="hdr"><h2>Công nghệ tác động đến những mảng nào?</h2></div><div class="hub h6">
   <svg class="hubln" viewBox="0 0 100 100" preserveAspectRatio="none">${P.map((p,i)=>`<line pathLength="1" data-s="${i+1}" x1="50" y1="46" x2="${p[0]}" y2="${p[1]}" style="--c:${ASP[i][4]}"/>`).join('')}
<line class="faint" data-s="7" x1="50" y1="56" x2="50" y2="86"/></svg>
   <div class="hubc"><span class="mg" data-mg="coder"></span><b>Công nghệ</b></div>
   ${ASP.map((a,i)=>`<div class="hubn" data-s="${i+1}" data-go="${a[3]}" style="left:${P[i][0]}%;top:${P[i][1]}%;--c:${a[4]}"><span class="mg" data-mg="${a[0]}"></span><div><i>${i+1}</i><b>${a[1]}</b><span>${a[2]}</span></div></div>`).join('')}
   <div class="hubmore" data-s="7"><em>và còn nữa…</em>${MORE.map(m=>`<span><span class="mg" data-mg="${m[0]}"></span>${m[1]}</span>`).join('')}</div>
  </div>`;
  ov.dataset.steps=7;
  ov.addEventListener('click',e=>{const n=e.target.closest('.hubn[data-go]');if(!n||editing())return;e.stopPropagation();DECK.show(DECK.indexOf(n.dataset.go))});
  STEP.sOver=(s,n)=>{n===7?SFX.chime():n?SFX.pop(n):SFX.tick()}}
/* --- dividers show where we are among the six areas --- */
ASP.forEach((a,i)=>{const d=$('#'+a[3]);if(!d)return;d.insertAdjacentHTML('beforeend',`<div class="aspbar">${ASP.map((b,j)=>`<span class="${j<i?'dn':j===i?'cur':''}" style="--c:${b[4]}"><span class="mg" data-mg="${b[0]}"></span>${b[1]}</span>`).join('')}</div>`)});


/* --- summary of all background knowledge: six areas in a 3 × 2 grid --- */
const SUM=[
 [['Năng suất tăng, hàng rẻ hơn','Robot làm việc nguy hiểm'],['Lao động kỹ năng thấp, lớn tuổi mất việc','Đào tạo lại không kịp'],'Thu phí không dừng từ 1/8/2022',['automation','artificial intelligence','job displacement','retrain / upskill']],
 [['Đỡ giờ đi lại, cân bằng cuộc sống','Công ty bớt chi phí; vùng xa học online'],['Ít giao tiếp trực tiếp, cô đơn','Việc lẫn vào giờ nghỉ'],'Học online 2020–2021 · “Sóng và máy tính cho em”',['remote working','commute','work-life balance','hybrid working']],
 [['Giữ liên lạc với người thân','Cửa hàng nhỏ bán khắp nước'],['Thuật toán đẩy tin sốc, tin sai','Buồng vang, nghiện, so sánh bản thân'],'Tiểu thương livestream, bán qua Zalo, TikTok',['algorithm','misinformation','echo chamber','digital divide']],
 [['Thông tin sản phẩm, cạnh tranh','Nuôi nội dung miễn phí; hình mẫu tốt'],['Nhu cầu giả, mua bốc đồng','Lối sống xa hoa, chuẩn đẹp phi thực tế'],'Livestream “chốt đơn” · “idol mạng”',['targeted advertising','impulse buying','consumerism','role model']],
 [['Game chiến thuật rèn tư duy','App học ngoại ngữ, video giáo dục'],['Ít vận động, giảm tập trung','Kỹ năng đọc viết đi xuống'],'Trẻ cầm điện thoại từ trước khi biết đọc',['screen time','attention span','literacy skills','problem-solving skills']],
 [['Dịch vụ cá nhân hóa, miễn phí','Phát hiện gian lận nhanh'],['Rò rỉ, mua bán, lừa đảo','Bấm “đồng ý” mà không đọc'],'Xác thực khuôn mặt 1/7/2024 · Luật BVDLCN 1/1/2026',['personal data','data breach','privacy concerns','data protection laws']]];
const sm=$('#sSum');
if(sm){sm.dataset.steps=6;
  sm.innerHTML=`<div class="hdr"><h2>Tổng hợp kiến thức nền</h2></div><div class="sumg s6">${SUM.map((c,i)=>`<div class="sumc" data-s="${i+1}" style="--c:${ASP[i][4]}">
   <div class="sumh"><span class="mg" data-mg="${ASP[i][0]}"></span><b>${ASP[i][1]}</b></div>
   <div class="sumr g"><em>Được</em><ul>${c[0].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr r"><em>Mất</em><ul>${c[1].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr v"><em>Việt Nam</em><p>${c[2]}</p></div>
   <div class="sumv">${c[3].map(k=>{const v=VM[k];return v?`<span class="vt" data-en="${v[1]}">${v[2]}</span>`:''}).join('')}</div></div>`).join('')}</div>`;
  STEP.sSum=(s,n)=>{n===6?SFX.chime():n?SFX.pop(n):SFX.tick()}}
})();

/* ================= the topic's own frame: the gains/losses matrix (who × when), then how to weigh the two sides ================= */
(()=>{const f=$('#sFrame');if(!f)return;
 const C=[['Cá nhân · ngắn hạn','g','Tiết kiệm thời gian đi lại'],['Cá nhân · dài hạn','r','Dễ cô lập xã hội, khó thăng tiến'],
          ['Tổ chức, xã hội · ngắn hạn','g','Giảm chi phí văn phòng'],['Tổ chức, xã hội · dài hạn','b','Giảm tắc đường, nhưng văn hóa công ty yếu đi']];
 const K3=[['crowd','Nhiều người hơn','Ảnh hưởng bao nhiêu người?'],['clock','Lâu hơn','Kéo dài bao lâu?'],['wrench','Khó khắc phục hơn','Sửa được không, bằng cách nào?']];
 f.dataset.steps=6;
 f.innerHTML=`<div class="hdr"><h2>Khung tư duy trục 2 · Ma trận lợi/hại</h2></div>
 <div class="fm">
  <div class="fmx"><span class="fmeg"><span class="mg" data-mg="wfh"></span>Ví dụ: làm việc từ xa</span>
   <span class="fmc0"></span><span class="fmh">Ngắn hạn</span><span class="fmh">Dài hạn</span>
   <span class="fmr">Cá nhân</span>${C.slice(0,2).map((c,i)=>`<div class="fmcell ${c[1]}" data-s="${i+1}"><em>${c[0]}</em><b>${c[2]}</b></div>`).join('')}
   <span class="fmr">Tổ chức, xã hội</span>${C.slice(2).map((c,i)=>`<div class="fmcell ${c[1]}" data-s="${i+3}"><em>${c[0]}</em><b>${c[2]}</b></div>`).join('')}</div>
  <div class="fmw" data-s="5"><span class="lab">Cân bên nào nặng hơn?</span>${K3.map(k=>`<div class="fmk"><span class="mg" data-mg="${k[0]==='crowd'?'ax5':k[0]==='clock'?'clock':'balance'}"></span><div><b>${k[1]}</b><p>${k[2]}</p></div></div>`).join('')}
   <p class="fmend" data-s="6">Cái hại <b>khắc phục được</b> nhẹ hơn một lợi ích <b>lâu dài</b>.</p></div>
 </div>`;
 STEP.sFrame=(s,n)=>{n===6?SFX.chime():n===5?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}})();

/* worked example with the follow-up question asked in each cell, ending in the Super Idea it leads to */
(()=>{const f=$('#sFrameEx');if(!f)return;
 const C=[['Cá nhân · ngắn hạn','Nhân viên mất việc','Ai khó chuyển việc?','Lao động lớn tuổi, kỹ năng thấp','8','Job Displacement and Skills Mismatch'],
          ['Cá nhân · dài hạn','Thu nhập bấp bênh','Ngoài tiền còn mất gì?','Căng thẳng, mất tự tin','10','Financial Security and Psychological Well-being'],
          ['Tổ chức · ngắn hạn','Công ty giảm chi phí, phục vụ 24/7','Khách có hài lòng hơn không?','Nhanh hơn, nhưng người già bực vì phải nói chuyện với máy','9','Convenience versus Human Well-being'],
          ['Tổ chức · dài hạn','Nhân viên còn lại thoát việc lặp lại, xử lý ca khó','Họ được gì?','Được tự quyết nhiều hơn','12','Autonomy and Intrinsic Motivation']];
 f.dataset.steps=9;
 f.innerHTML=`<div class="hdr"><h2>Ma trận lợi/hại · ví dụ có đường đi</h2></div>
 <div class="fx2"><div class="fxp"><span class="mg" data-mg="robot"></span><p><span class="lab">Đề</span>Nhiều công ty dùng AI thay nhân viên chăm sóc khách hàng.</p></div>
  <div class="fxg">${C.map((c,i)=>`<div class="fxc" data-s="${i*2+1}"><em>${c[0]}</em><b class="fxraw">${c[1]}</b>
    <p class="fxq"><i>Hỏi tiếp</i>${c[2]}</p><div class="fxa" data-s="${i*2+2}"><span>→ ${c[3]}</span><span class="si"><i>${c[4]}</i>${c[5]}</span></div></div>`).join('')}</div>
  <p class="fxend" data-s="9"><b>Cân hai bên:</b> mất việc là hại lớn nhưng khắc phục được bằng đào tạo lại → kết luận phụ thuộc vào việc công ty và nhà nước có đào tạo lại người lao động hay không.</p></div>`;
 STEP.sFrameEx=(s,n)=>{n===9?SFX.chime():n%2===0&&n?SFX.ding():n?SFX.pop(3):SFX.tick()}})();

/* ================= Tự chốt Super Ideas: example → why (A → B → C) → still true elsewhere? → name; one example per step, click a box to reveal ================= */
(()=>{const s=$('#sSuper');if(!s)return;
 const R=[['Nhân viên làm thêm giờ liên tục hay sai sót và mất động lực','Làm việc & học từ xa',['Làm quá giờ','Kiệt sức thể chất, tinh thần','Giảm tập trung','Năng suất thấp hơn'],'7','Work-life Balance','Cân bằng công việc và cuộc sống','giờ làm, làm từ xa, tuần làm 4 ngày, hài lòng với công việc, căng thẳng, quan hệ gia đình'],
  ['Người thu phí BOT mất việc, trong khi doanh nghiệp thiếu người biết lập trình','Tự động hoá, AI',['Công nghệ tiến bộ','Tự động hóa việc lặp lại','Nhu cầu lao động đổi','Lệch kỹ năng','Thất nghiệp cơ cấu'],'8','Job Displacement and Skills Mismatch','Thay thế việc làm và mất cân đối kỹ năng','AI, tự động hóa, thất nghiệp, học nghề, giáo dục đại học'],
  ['Học sinh chép đáp án từ AI, dựa vào tự sửa lỗi thì yếu dần chính tả','Trẻ em & màn hình',['Tiện lợi hơn','Bớt nỗ lực thể chất, trí óc','Phụ thuộc','Kỹ năng thiết yếu yếu đi'],'9','Convenience versus Human Well-being','Tiện lợi và chất lượng sống','AI, điện thoại, ô tô riêng, mua sắm online, đồ ăn nhanh, lối sống ít vận động'],
  ['Người giao hàng thu nhập bấp bênh khó dành tiền học thêm, khám sức khỏe','Việc làm',['Thu nhập bấp bênh','Căng thẳng kéo dài','Chỉ lo trước mắt','Chất lượng sống giảm'],'10','Financial Security and Psychological Well-being','An toàn tài chính và sức khỏe tinh thần','lương, ổn định việc làm, giá nhà, nghèo đói, nghỉ hưu, hài lòng với công việc'],
  ['Nhân viên được tự sắp xếp giờ làm thường chủ động hơn','Làm việc & học từ xa',['Được tự chủ','Thấy việc là của mình','Động lực từ bên trong','Gắn bó, làm tốt hơn'],'12','Autonomy and Intrinsic Motivation','Quyền tự chủ và động lực nội tại','chọn nghề, làm việc linh hoạt, cách nuôi dạy con, môn học, hài lòng với công việc, sáng tạo']];
 s.dataset.steps=R.length+1;
 s.innerHTML=`<div class="hdr"><h2>Tự chốt Super Ideas</h2><ol class="sp3"><li><i>1</i>Chọn ví dụ</li><li><i>2</i>Hỏi vì sao: A → B → C</li><li><i>3</i>Còn đúng ở đâu? Đặt tên</li></ol></div>
 <div class="one spw">${R.map((r,i)=>`<div class="spr" data-o="${i+1}">
   <div class="spx"><span class="lab">Kiến thức nền · ${r[1]}</span><p>${r[0]}</p></div>
   <div class="spcol"><div class="spb" tabindex="0"><span class="lab">Vì sao? Cơ chế</span><div class="spa spch">${r[2].map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('')}</div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Super Idea</span><div class="spa"><b class="spn"><i>${r[3]}</i>${r[4]}</b><span class="spvn">${r[5]}</span></div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Dùng cho đề nào khác?</span><div class="spa"><p>${r[6]}</p></div><p class="spph">?</p></div></div></div>`).join('')}
  <div class="spr" data-o="${R.length+1}"><div class="spsum">${R.map(r=>`<span class="spn"><i>${r[3]}</i>${r[4]}</span>`).join('')}</div>
   <p class="spre"><b>Dùng lại từ chuyên đề khác:</b> 6 Market Failure (Chuyên đề 1) cho đề quảng cáo, mạng xã hội, dữ liệu cá nhân · 11 Social Connectedness (Chuyên đề 5) cho đề làm việc, học trực tuyến · 20 Critical Thinking (Chuyên đề 4) cho đề tin giả.</p>
   <p class="spre"><b>Khi viết:</b> không gọi tên nguyên lý; diễn đạt thẳng cơ chế bằng ví dụ của đề.</p></div></div>`;
 s.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('.spb');if(!b)return;b.classList.toggle('open');SFX.ding()});
 STEP.sSuper=(s,n)=>{n===R.length+1?SFX.chime():n?SFX.whoosh():SFX.tick()}})();

/* ================= from the meeting to the essay: a counter-argument paragraph in 3 moves ================= */
(()=>{const s=$('#sRebut');if(!s)return;
 const T=['Critics may argue that …; however, …','Admittedly, … . Nevertheless, …','While it is true that …, this overlooks the fact that …','This argument only holds if …'];
 s.dataset.steps=3;
 s.innerHTML=`<div class="hdr"><h2>Từ phiên họp sang bài viết</h2><div class="timer sm2" data-sec="300" data-label="Viết"></div></div>
 <div class="rbw"><div class="rb3">${['Nêu lập luận','Thừa nhận ý kiến ngược lại','Đáp lại'].map((t,i)=>`<span class="${['rba','rbb','rbc'][i]}"><i>${i+1}</i>${t}</span>`).join('<span class="oar"></span>')}</div>
  <div class="rbt" data-s="1"><span class="lab">Chọn một lượt "Bị phản biện – Đáp lại" · viết 2–3 câu với một mẫu</span><div class="rbtl">${T.map(t=>`<span>${t}</span>`).join('')}</div></div>
  <div class="rbs" data-s="2"><span class="lab">Câu mẫu · Công đoàn nhân viên tổng đài</span><p><span class="cp"><b>Admittedly,</b> replacing call-centre staff with chatbots will cost some workers their jobs.</span> <span class="rp"><b>Nevertheless,</b> this problem can be managed if employees are retrained before the changes take effect and moved into roles that supervise the system or handle complex cases.</span></p></div>
  <p class="rbn" data-s="3">Đến lượt lớp: mỗi em một đoạn 2–3 câu.</p></div>`;
 STEP.sRebut=(s,n)=>{n?SFX.pop(n+2):SFX.tick()}})();

/* ================= Vocab Bank tracker: how many of the 38 terms the class has opened ================= */
const SEEN=new Set();const vbc=document.createElement('button');vbc.className='ebtn vbc';vbc.title='Từ vựng Vocab Bank đã mở';
const paintVB=()=>{vbc.textContent=`Vocab ${SEEN.size}/${Object.keys(VM).length}`;vbc.title=[...SEEN].join(' · ')||'Chưa mở từ nào'};paintVB();
const syncVB=()=>setTimeout(()=>{const n=SEEN.size;$$('.vt.show').forEach(t=>{const k=(t.dataset.en||'').toLowerCase();if(VM[k])SEEN.add(k)});if(SEEN.size>n){paintVB();vbc.classList.remove('bump');void vbc.offsetWidth;vbc.classList.add('bump')}},0);
document.addEventListener('click',syncVB);document.addEventListener('keydown',syncVB);
vbc.onclick=()=>{const all=$$('.vt',slides[cur]).filter(x=>x.offsetParent);all.forEach(x=>{x.classList.add('show');const k=x.dataset.en.toLowerCase();if(VM[k])SEEN.add(k)});paintVB();if(all.length)SFX.whoosh()};

/* steps 3–4 · Super Ideas → background knowledge (Tổng quan: Trục → Khung tư duy → Super Ideas → Kiến thức nền).
   Click 1: look the prompt's topic up in the topic × Super Ideas matrix and pick 2–3. Then, per Super Idea:
   the general mechanism A → B → C and the same chain told with this prompt's own example (step 3),
   then the background knowledge that makes it concrete: fact, example, vocabulary (step 4). Each row says where it goes in the essay. */
const SI={
 A:{look:[['Employment',[7,8,10,12,19,23]],['Technology & AI',[8,9,12,20,23]],['Family & Children',[7,11,12,21,24,29]]],pick:[11,7],
  r:[{n:11,name:'Social Connectedness',vn:'Gắn kết xã hội',from:'Chuyên đề 5',use:'Thân bài 1 · phản đề',side:'cp',
      gen:['Ít gặp trực tiếp','Quan hệ lỏng dần','Cô đơn, kém gắn bó'],
      de:['Làm ở nhà, chỉ gặp qua màn hình','Ít trò chuyện với đồng nghiệp','Thấy cô lập; việc và nhà lẫn lộn'],
      kn:'Mảng 2.2: thiếu giao tiếp trực tiếp, khó tách công việc khỏi đời sống; mô hình kết hợp 1–2 ngày lên văn phòng giữ được phần lớn lợi ích.',v:['face-to-face interaction','hybrid working']},
     {n:7,name:'Work-life Balance',vn:'Cân bằng công việc – cuộc sống',from:'Chuyên đề 2',use:'Thân bài 2 · lập luận chính',side:'rp',
      gen:['Làm quá sức','Kiệt sức','Giảm tập trung','Năng suất thấp'],
      de:['Bỏ 2 giờ đi lại mỗi ngày','Có giờ nghỉ, lo gia đình','Đỡ mệt, tập trung hơn','Năng suất tăng'],
      kn:'Mảng 2.2: tiết kiệm thời gian và chi phí đi lại, linh hoạt, cân bằng công việc – cuộc sống; doanh nghiệp giảm tiền thuê văn phòng.',v:['remote working','commute','work-life balance','boost productivity']}]},
 B:{look:[['Family & Children',[7,11,12,21,24,29]],['Social Media',[6,9,11,20,25,29]],['Education',[4,19,20,21,22,23,24]]],pick:[9,11,24],
  r:[{n:9,name:'Convenience versus Human Well-being',vn:'Tiện lợi và chất lượng sống',from:'Chuyên đề 2',use:'Thân bài 2 · ý 1',side:'rp',
      gen:['Tiện lợi hơn','Bớt nỗ lực','Phụ thuộc','Kỹ năng yếu đi'],
      de:['Video ngắn liên tục có hình mới','Không cần cố tập trung','Quen nhịp nhanh','Khó ngồi học, đọc hết sách'],
      kn:'Mảng 2.5: quá nhiều thời gian màn hình làm giảm khả năng tập trung và thói quen đọc sâu.',v:['screen time','attention span']},
     {n:11,name:'Social Connectedness',vn:'Gắn kết xã hội',from:'Chuyên đề 5',use:'Thân bài 2 · ý 2',side:'rp',
      gen:['Ít gặp trực tiếp','Quan hệ lỏng dần','Cô đơn, lo âu'],
      de:['Hàng giờ một mình với màn hình','Ít nói chuyện với bố mẹ, bạn bè','Không học được cách nói ra cảm xúc'],
      kn:'Mảng 2.5: màn hình thay chỗ vận động, đọc sách và những cuộc trò chuyện thật.',v:['face-to-face interaction']},
     {n:24,name:'Early Intervention and Habit Formation',vn:'Can thiệp sớm, hình thành thói quen',from:'Chuyên đề 4',use:'Câu kết thân bài 2 + kết bài',side:'rp',
      gen:['Thói quen hình thành sớm','Theo đến khi lớn','Sửa sớm dễ hơn sửa muộn'],
      de:['Buồn chán là cầm máy','Thành thói quen, dẫn tới lo âu','Bố mẹ đặt giới hạn từ sớm'],
      kn:'Mảng 2.5: WHO khuyến nghị trẻ 2–4 tuổi không quá 1 giờ màn hình mỗi ngày; cha mẹ đặt giới hạn, chọn nội dung, làm gương.',v:['addictive','screen time']}]},
 C:{look:[['Technology & AI',[8,9,12,20,23]],['Advertising',[3,6,17,20]],['Social Media',[6,9,11,20,25,29]]],pick:[9,10,6],
  r:[{n:9,name:'Convenience versus Human Well-being',vn:'Tiện lợi và chất lượng sống',from:'Chuyên đề 2',use:'Thân bài 1 · phản đề → phản bác',side:'cp',
      gen:['Tiện lợi hơn','Ít cân nhắc','Phụ thuộc','Mất điều quan trọng hơn'],
      de:['App miễn phí, gợi ý đúng ý','Bấm "đồng ý" không đọc','Đưa ngày càng nhiều dữ liệu','Đổi quyền riêng tư lấy lợi nhỏ'],
      kn:'Mảng 2.6: người dùng "trả" cho dịch vụ miễn phí bằng dữ liệu cá nhân; dữ liệu dùng để cá nhân hóa, gợi ý, phát hiện gian lận.',v:['personalised services','give consent']},
     {n:10,name:'Financial Security and Psychological Well-being',vn:'An toàn tài chính và sức khỏe tinh thần',from:'Chuyên đề 2',use:'Thân bài 2 · lập luận chính',side:'rp',
      gen:['Bất an tài chính','Căng thẳng kéo dài','Chất lượng sống giảm'],
      de:['Dữ liệu lộ, kẻ gian gọi lừa','Mất tiền, không lấy lại được','Hại nhiều năm'],
      kn:'Mảng 2.6: rò rỉ dữ liệu, dữ liệu bị mua bán, bị dùng để lừa đảo; người dùng gần như không kiểm soát được dữ liệu của mình.',v:['data breach','personal data']},
     {n:6,name:'Market Failure and Government Intervention',vn:'Thị trường thất bại, nhà nước can thiệp',from:'Chuyên đề 1',use:'Kết bài · điều kiện',side:'rp',
      gen:['Công ty hưởng lợi, người khác chịu rủi ro','Thị trường không tự sửa','Nhà nước đặt luật'],
      de:['Công ty thu lợi từ dữ liệu','Người dùng chịu rủi ro bị lộ','Luật bảo vệ dữ liệu phải được thực thi'],
      kn:'Mảng 2.6: GDPR của EU (2018); Luật Bảo vệ dữ liệu cá nhân của Việt Nam có hiệu lực từ 1/1/2026, cấm mua bán dữ liệu trái phép.',v:['data protection laws','privacy concerns']}]}};
$$('.slide.psi').forEach(s=>{const D=SI[s.dataset.w],R=D.r;s.dataset.steps=1+R.length*2;
  const ch=a=>a.map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('');
  const borrowed=D.pick.filter(p=>!D.look.some(l=>l[1].includes(p)));
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="siw">
   <div class="silook" data-s="1"><span class="lab">Tra ma trận chủ đề × Super Ideas · chọn 2–3</span>${D.look.map(l=>`<span class="sirow"><b>${l[0]}</b>${l[1].map(n=>`<i class="${D.pick.includes(n)?'pk':''}">${n}</i>`).join('')}</span>`).join('')}</div>
   <div class="sihd"><span>Super Idea · dùng ở đâu</span><span>③ Cơ chế A → B → C, rồi kể lại bằng ví dụ của đề</span><span>④ Kiến thức nền làm ý cụ thể</span></div>
   ${R.map((r,i)=>`<div class="sir" data-s="${2+i*2}">
     <div class="sic ${r.side}"><span class="si"><i>${r.n}</i>${r.name}</span><em>${r.vn}${r.from!=='Chuyên đề 2'?' · mượn '+r.from:''}</em><b class="siuse">${r.use}</b></div>
     <div class="sim"><div class="sigen"><em>Cơ chế</em>${ch(r.gen)}</div><div class="sde"><em>Vào đề</em>${ch(r.de)}</div></div>
     <div class="sikn" data-s="${3+i*2}"><p>${r.kn}</p><div class="sivb">${r.v.map(w=>`<span class="vb">${w}</span>`).join('')}</div></div></div>`).join('')}
  </div>`;
  STEP[s.id]=(s,n)=>{const kn=n>=3&&n%2===1;$$('.wsb span',s).forEach((x,i)=>{x.classList.toggle('cur',i===(kn?3:2));x.classList.toggle('dn',i<(kn?3:2))});
    n===+s.dataset.steps?SFX.chime():kn?SFX.ding():n?SFX.pop(n+1):SFX.tick()}});

/* a small Super Idea chip used in the outline, guided writing and sample essay */
const SIN={};Object.values(SI).forEach(d=>d.r.forEach(r=>SIN[r.n]=r.name));
const sic=n=>`<span class="si sm" title="${SIN[n]||''}"><i>${n}</i>${SIN[n]||''}</span>`;

/* guided writing: body paragraph 1 = counter-argument (Admittedly…) → rebuttal (However…), rebuttal longer */
/* guided writing = the body paragraph of the sample essay, one sentence per click (prompt 1: main chain · prompt 2: counter-argument → rebuttal) */
const WR={
 A:{tree:'Thân bài 2 · lợi ích (nặng hơn)',mg:'wfh',S:[
  ['P · Luận điểm','br','Lợi lớn nhất: đỡ thời gian và tiền','The most significant benefit of remote working is …','The most significant benefit of <span class="vb">remote working</span> is the time and money it saves.'],
  ['E · Giải thích','q1','Không đi làm xa → giờ cho nghỉ ngơi, gia đình → cân bằng','Employees no longer face …, so they can …, which …','Employees no longer face a long daily <span class="vb">commute</span>, so they can spend those hours resting, exercising or looking after their families, which improves their <span class="vb">work-life balance</span>.',7],
  ['R · Hệ quả','q2','Đỡ mệt → tập trung → năng suất','In many cases, this flexibility even helps to …, because …','In many cases, this flexibility even helps to <span class="vb">boost productivity</span>, because staff who are less tired tend to concentrate better.',7],
  ['+ Lợi cho công ty','q3','Công ty bớt tiền thuê, chi phí','Companies also gain, as they can …','Companies also gain, as they can reduce office rents and running costs.'],
  ['Cân hai bên','ck','Hại khắc phục được; lợi có mỗi ngày','Although some people miss …, this problem can be …, whereas …','Although some people miss <span class="vb">face-to-face interaction</span>, this problem can be reduced through regular team meetings, whereas the benefits apply to almost every worker every day.',11]]},
 B:{tree:'Thân bài 2 · hại tinh thần theo hai đường',mg:'kidgame',S:[
  ['P · Luận điểm','br','Màn hình quá nhiều hại tinh thần theo hai đường','Excessive screen time harms children\'s mental health …','Excessive <span class="vb">screen time</span> harms children\'s mental health in two ways.'],
  ['E · Đường 1','q1','Video nhanh → khó tập trung','First, fast-moving cartoons and short videos …, so their attention span …','<b>First,</b> fast-moving cartoons and short videos constantly reward children with new images, so their <span class="vb">attention span</span> becomes shorter and they find it harder to focus on schoolwork or finish a book.',9],
  ['E · Đường 2','q2','Một mình với màn hình → ít nói chuyện → không học cách nói ra cảm xúc','More seriously, hours alone with a screen mean less …, which is how …','<b>More seriously,</b> hours alone with a screen mean less <span class="vb">face-to-face interaction</span> with parents and friends, which is how children learn to understand and express their feelings.',11],
  ['R · Hệ quả','q3','Buồn lại cầm máy → thói quen → lo âu, cô đơn','Without this practice, many children turn back to the screen whenever …, and this habit …','Without this practice, many children turn back to the screen whenever they feel bored or upset instead of talking to someone, and this habit can gradually lead to anxiety and loneliness.',24]]}};
$$('.wslide').forEach(s=>{const D=WR[s.dataset.w],S=D.S,E=S.length;s.dataset.steps=E;
  $('.wplan',s).innerHTML=`<div class="wtree"><span class="mg" data-mg="${D.mg}"></span><b>${D.tree}</b></div><ol class="wlist">${S.map(x=>`<li><span class="wsrc ${x[1]}">${x[0]}${x[5]?`<i class="sin" title="${SIN[x[5]]}">${x[5]}</i>`:''}</span><span class="wleaf">${esc(x[2])}</span></li>`).join('')}</ol>`;
  $('.wmain',s).innerHTML=S.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${S.length}</span><div class="wfrom"><span class="wsrc ${x[1]}">${x[0]}</span>${x[5]?sic(x[5]):''}<span class="wleaf">${esc(x[2])}</span></div><p class="hnt">${x[3]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[4]}</p></div>`).join('')+
   `<div class="ws all" data-k="${S.length}"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${S.map((x,i)=>D.rebut?`<span class="${x[1]==='ph'?'cp':'rp'}">${x[4]}</span>`:x[4]).join(' ')}</p></div></div></div>`;
  STEP[s.id]=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
    s.classList.toggle('full',n===E);if(n===E)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===E?SFX.chime():SFX.pop(n+1)}});
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});

const SAMP={"A": ["Thanks to fast internet and video calls, a growing number of people now work from home instead of travelling to an office. Although this development has some drawbacks, I believe its advantages clearly outweigh them, because the benefits are felt every day by almost every worker, while the problems can be fixed.", "<span class=\"cp\"><b>Admittedly,</b> working from home has two main disadvantages. Without daily <span class=\"vb\">face-to-face interaction</span>, many employees feel isolated from their colleagues, and because their office is also their living room, the line between work and private life can become blurred.</span> <span class=\"rp\"><b>However,</b> both problems can be reduced with simple measures. Regular team meetings and one or two office days a week allow colleagues to stay in touch, while fixed working hours help employees to switch off in the evening. <b>In other words,</b> these drawbacks come from poor organisation rather than from <span class=\"vb\">remote working</span> itself.</span>", "The most significant benefit of <span class=\"vb\">remote working</span> is the time and money it saves. Employees no longer face a long daily <span class=\"vb\">commute</span>, so they can spend those hours resting, exercising or looking after their families, which improves their <span class=\"vb\">work-life balance</span>. In many cases, this flexibility even helps to <span class=\"vb\">boost productivity</span>, because staff who are less tired tend to concentrate better. Companies also gain, as they can reduce office rents and running costs. Although some people miss <span class=\"vb\">face-to-face interaction</span>, this problem can be reduced through regular team meetings, whereas the benefits apply to almost every worker every day.", "<b>In conclusion,</b> although working from home can leave employees isolated and blur the boundary between work and home, these problems can be managed through regular contact and clear working hours. The daily savings in time and money, together with a better work-life balance, affect far more people for far longer, so the advantages of this development outweigh its disadvantages."], "B": ["Many children today spend hours watching TV and playing video games, and some people believe that these activities damage their mental health. Although carefully chosen programmes and games can be useful, I largely agree with this view, because too much <span class=\"vb\">screen time</span> affects young minds in ways that are hard to reverse.", "<span class=\"cp\"><b>Admittedly,</b> some TV programmes and video games can be educational. Documentaries teach children about the world, while strategy and puzzle games develop problem-solving skills and teamwork.</span> <span class=\"rp\"><b>However,</b> these benefits only appear when children watch and play for a limited time and choose suitable content. <b>In reality,</b> educational programmes make up only a small part of what children watch, and many children spend hours on violent or highly <span class=\"vb\">addictive</span> games that are designed to keep them playing. <b>Therefore,</b> the possible benefits do not cancel out the harm that excessive screen time does to their minds.</span>", "Excessive screen time harms children's mental health in two ways. <b>First,</b> fast-moving cartoons and short videos constantly reward children with new images, so their <span class=\"vb\">attention span</span> becomes shorter and they find it harder to focus on schoolwork or finish a book. <b>More seriously,</b> hours alone with a screen mean less <span class=\"vb\">face-to-face interaction</span> with parents and friends, which is how children learn to understand and express their feelings. Without this practice, many children turn back to the screen whenever they feel bored or upset instead of talking to someone, and this habit can gradually lead to anxiety and loneliness.", "<b>In conclusion,</b> although some programmes and games can train children's thinking, I largely agree that watching too much TV and playing too many video games harms their mental health. Parents should therefore set clear limits on screen time, as the World Health Organization recommends for young children, and encourage their children to read, play outside and talk with others."], "C": ["Large internet companies and organisations now store the <span class=\"vb\">personal data</span> of millions of people. Although this practice makes many services more convenient, I believe that its disadvantages outweigh its advantages, because the damage caused when such data is leaked or misused is far greater and much harder to undo.", "<span class=\"cp\"><b>Admittedly,</b> holding personal data allows these organisations to offer useful services. By recording what users search for and buy, online platforms can recommend suitable products and keep many apps free of charge, while banks can use customers' data to detect unusual transactions and stop fraud quickly.</span> <span class=\"rp\"><b>However,</b> these benefits are mostly about convenience, and many of them could be achieved with far less information than companies currently collect. Users are therefore paying a high price, namely their privacy, for advantages that are relatively small.</span>", "The greater disadvantage is that personal data, once leaked, cannot be taken back. When a company's database is hacked, names, phone numbers and addresses can be sold to criminals within days. <b>In Vietnam, for example,</b> many people have received calls from scammers who knew their full names and even their children's schools, and some victims were persuaded to transfer money to fake police officers. Such losses are rarely recovered, because the stolen information keeps circulating long after the company has repaired its system, so a single <span class=\"vb\">data breach</span> can harm its victims for years.", "<b>In conclusion,</b> while the personal data held by large companies makes online services more convenient and helps prevent some fraud, the risks of leaks and misuse are far more serious. Unless strict laws, such as Vietnam's new Personal Data Protection Law, are firmly enforced, the disadvantages of this practice will continue to outweigh its advantages."]};
/* ================= Writing: 4 steps per prompt · 1 analyse the prompt → 2 brainstorm (house + background knowledge) → 3 outline → 4 write =================
   Every writing slide carries data-ws (1–4); the bar in its header shows where the class is. Sample essays: see SAMP (graded with the ielts-writing-grader skill, sample-grading.md). */
(()=>{
const WS=[['Trục & đề','Vấn đề thật · đối tượng · phạm vi · dạng bài','lens'],['Khung tư duy','Ngôi nhà: ai được, ai mất; cân hai bên','house'],['Super Ideas','Nguyên lý nào giải thích? A → B → C','star'],['Kiến thức nền','Ví dụ, số liệu, từ vựng làm ý cụ thể','school'],['Dàn ý','Mái → thân bài → luận điểm → phản đề → tuyến tính','stairs'],['Viết (PEER)','Point → Explanation → Example → Result','coder']];
/* the process, once, before the first prompt */
const P=$('#sProc');if(P){P.innerHTML=`<div class="hdr"><h2>Viết bài Task 2: 6 bước</h2></div>
 <div class="prc">${WS.map((w,i)=>`<div class="prs" data-s="${i+1}"><span class="mg" data-mg="${w[2]}"></span><i>${i+1}</i><b>${w[0]}</b><p>${w[1]}</p></div>`).join('<span class="prar"></span>')}</div>
 `;
 STEP.sProc=(s,n)=>{n?SFX.pop(n+1):SFX.tick()}}

/* step 1 · analyse: who the prompt is about, what it covers (and what it does not), what it asks for */
const ANA={
 A:{en:'Nowadays, <span class="pk dt">many people</span> <span class="pk pv">work from home using modern technology</span>. <span class="pk db">Do the advantages of this development outweigh the disadvantages?</span>',
  c:[['dt','Đối tượng','many people (who work from home)','Người làm việc tại nhà; công ty và xã hội chỉ là bên chịu tác động thêm.','Viết sang học sinh học online là đổi đối tượng.'],
     ['pv','Phạm vi','working from home with technology','Chỉ việc làm tại nhà nhờ công nghệ, và lợi, hại của nó.','Mạng xã hội, game, học online: ngoài phạm vi.'],
     ['db','Dạng bài','Advantages vs disadvantages (bàn cân)','Nói rõ bên nào nặng hơn và vì sao: nhiều người hơn, lâu hơn, khó khắc phục hơn.','Liệt kê lợi, hại riêng rẽ là chưa trả lời câu hỏi.']]},
 B:{en:'<span class="pk dt">Children</span> watch a lot of <span class="pk pv">TV</span> and play <span class="pk pv">video games</span>. Some people think these activities are not good for <span class="pk dt">a child\'s</span> <span class="pk pv">mental health</span>. <span class="pk db">To what extent do you agree or disagree?</span>',
  c:[['dt','Đối tượng','children','Giữ một cách gọi: children / they đến hết bài.','Đổi sang teenagers, we, you là lệch đối tượng.'],
     ['pv','Phạm vi','TV + video games · mental health','Nói cả TV lẫn game; mọi ý quay về sức khỏe tinh thần.','Mắt kém, béo phì là sức khỏe thể chất: ngoài phạm vi.'],
     ['db','Dạng bài','Agree / Disagree · to what extent','Nói rõ mức đồng ý (largely agree) và giữ nguyên mức đó.','Mở bài "agree", kết bài "it depends" là quan điểm không nhất quán.']]},
 C:{en:'The <span class="pk pv">personal information</span> of <span class="pk dt">many individuals</span> is <span class="pk pv">held by large internet companies and organisations</span>. <span class="pk db">Do you think the advantages of this outweigh the disadvantages?</span>',
  c:[['dt','Đối tượng','individuals','Người có dữ liệu bị lưu: lợi, hại đối với họ.','Công ty, ngân hàng chỉ là bên giữ dữ liệu.'],
     ['pv','Phạm vi','personal information held by companies','Việc lưu giữ dữ liệu cá nhân và hệ quả của nó.','Nghiện mạng xã hội, tin giả: ngoài phạm vi.'],
     ['db','Dạng bài','Advantages vs disadvantages (bàn cân)','Đặt hai bên lên cân, nói rõ bên nào nặng hơn và vì sao.','Liệt kê lợi, hại riêng rẽ là chưa trả lời câu hỏi.']]}};
const TRUC={
 A:['Trục 2 · công nghệ & lao động','Vấn đề thật: làm việc tại nhà được gì, mất gì. Mượn thêm trục 5 (gắn kết xã hội).','Thấy "technology" mà chỉ viết về máy móc, quên người làm việc.'],
 B:['Trục 2 · trẻ em & màn hình','Vấn đề thật: sức khỏe tinh thần của trẻ. Mượn thêm trục 4 (thói quen) và trục 5 (gia đình).','Thấy "TV" mà viết về ngành truyền hình, quảng cáo.'],
 C:['Trục 2 · dữ liệu cá nhân','Vấn đề thật: quyền riêng tư và an toàn của người dùng. Mượn thêm trục 1 (luật, nhà nước can thiệp).','Thấy "companies" mà chỉ bàn lợi nhuận công ty.']};
$$('.slide.pana').forEach(s=>{const D=ANA[s.dataset.w],T=TRUC[s.dataset.w];s.dataset.steps=4;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="wana"><div class="wapr"><p>${D.en}</p></div>
   <div class="acs a4"><div class="ac tr" data-s="1"><span class="lab">Trục</span><b>${T[0]}</b><p>${T[1]}</p><p class="atr"><em>Bẫy</em>${T[2]}</p></div>${D.c.map((c,i)=>`<div class="ac ${c[0]}" data-s="${i+2}"><span class="lab">${c[1]}</span><b>${c[2]}</b><p>${c[3]}</p><p class="atr"><em>Bẫy</em>${c[4]}</p></div>`).join('')}</div></div>`;
  STEP[s.id]=(s,n)=>{['dt','pv','db'].forEach((k,i)=>s.classList.toggle('h'+k,n===i+2));n?SFX.pop(n+2):SFX.tick()}});

/* step 3 · outline: roof (opinion) → body roles → topic points → counter-argument → linear order (out-of-scope bricks dropped) */
const OUT={
 A:{roof:'Lợi nặng hơn: có mỗi ngày, lâu dài; hại khắc phục được',end:'Nhắc lại quan điểm; gợi ý làm việc kết hợp',
  b1:{si:[11],pt:'Bất lợi: cô lập, việc – nhà lẫn lộn',cp:['Thiếu giao tiếp trực tiếp, cô đơn','Ranh giới việc – nhà mờ đi'],rp:['Họp nhóm đều, 1–2 ngày lên văn phòng','Giờ làm cố định','Khắc phục được: do tổ chức, không do bản thân cách làm']},
  b2:{si:[7],pt:'Lợi lớn nhất: đỡ thời gian và tiền',ch:['Không phải đi làm xa','Có giờ nghỉ, lo gia đình → cân bằng','Đỡ mệt → tập trung → năng suất','Công ty còn bớt tiền thuê, chi phí','Hại khắc phục được; lợi có mỗi ngày'],cut:[['Bớt xe, bớt tắc đường','đúng đề nhưng làm đứt chuỗi; dùng nếu còn chỗ']]}},
 B:{roof:'Đồng ý phần lớn: quá nhiều thì hại tinh thần',end:'Đồng ý phần lớn; bố mẹ giới hạn giờ màn hình',esi:[24],
  b1:{pt:'Có lợi, nhưng chỉ khi ít và chọn kỹ',cp:['Phim tài liệu, game chiến thuật rèn tư duy'],rp:['Chỉ đúng khi xem, chơi ít và chọn kỹ','Thực tế: ít chương trình giáo dục, nhiều game gây nghiện','Lợi không bù được hại']},
  b2:{si:[9,11,24],pt:'Hại tinh thần theo hai đường',ch:['Video nhanh → khó tập trung','Hàng giờ một mình → ít nói chuyện','Không học cách hiểu, nói ra cảm xúc','Buồn chán lại cầm máy','Lo âu, cô đơn'],cut:[['Ngồi nhiều, ngủ ít','sức khỏe thể chất, ngoài phạm vi'],['Ít đọc sách dài','kỹ năng đọc, không phải tinh thần']]}},
 C:{roof:'Hại lớn hơn lợi',end:'Hại lớn hơn, trừ khi luật bảo vệ dữ liệu được thực thi nghiêm',esi:[6],
  b1:{si:[9],pt:'Lợi có, nhưng nhỏ',cp:['Gợi ý đúng ý, app miễn phí','Ngân hàng phát hiện gian lận'],rp:['Lợi chủ yếu là tiện','Làm được với ít dữ liệu hơn','Đổi quyền riêng tư lấy lợi nhỏ']},
  b2:{si:[10],pt:'Rò rỉ rồi không lấy lại được',ch:['Bị tấn công, lộ dữ liệu','Tên, số điện thoại bị bán','Kẻ gian gọi điện lừa tiền','Dữ liệu vẫn trôi nổi','Hại nhiều năm'],cut:[['Luật bảo vệ dữ liệu','không phải lý do hại: chuyển xuống kết bài làm điều kiện']]}}};
const OS=['Mái: quan điểm cá nhân','Thân bài: mỗi đoạn một vai','Luận điểm: câu chủ đề','Phản đề → phản bác','Sắp xếp tuyến tính'];
$$('.slide.pout').forEach(s=>{const D=OUT[s.dataset.w];s.dataset.steps=5;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="otl"><ol class="osl">${OS.map((t,i)=>`<li data-k="${i+1}"><i>${i+1}</i>${t}</li>`).join('')}</ol>
   <div class="obp">
    <div class="orow roof" data-s="1"><span class="otag">Mở bài</span><p><span class="mg" data-mg="house"></span>${D.roof}</p></div>
    <div class="orow ob1" data-s="2"><span class="otag">Thân bài 1</span><div class="obd"><b class="orl">Phản đề → phản bác${(D.b1.si||[]).map(sic).join('')}</b><p class="wopt" data-s="3">${D.b1.pt}</p>
      <div class="ocr" data-s="4"><div class="ocp"><em>Phản đề · ngắn</em>${D.b1.cp.map(x=>`<span>${x}</span>`).join('')}</div><span class="oar"></span><div class="orp"><em>Phản bác · dài hơn</em>${D.b1.rp.map(x=>`<span>${x}</span>`).join('')}</div></div></div></div>
    <div class="orow ob2" data-s="2"><span class="otag">Thân bài 2</span><div class="obd"><b class="orl">Lập luận chính · ý mạnh nhất để sau${(D.b2.si||[]).map(sic).join('')}</b><p class="wopt" data-s="3">${D.b2.pt}</p>
      <div class="och" data-s="5">${D.b2.ch.map((x,i)=>`${i?'<span class="oar"></span>':''}<span class="ocn">${x}</span>`).join('')}</div>
      <div class="ocut" data-s="5">${D.b2.cut.map(x=>`<span><s>${x[0]}</s><em>${x[1]}</em></span>`).join('')}</div></div></div>
    <div class="orow roof" data-s="1"><span class="otag">Kết bài</span><p><span class="mg" data-mg="house"></span>${D.end}${(D.esi||[]).map(sic).join('')}</p></div>
   </div></div>`;
  STEP[s.id]=(s,n)=>{$$('.osl li',s).forEach(l=>{const k=+l.dataset.k;l.classList.toggle('cur',k===n);l.classList.toggle('dn',k<n)});n===5?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}});

/* step 4 · the sample essay, one paragraph per click; linking words bold, vocabulary highlighted, counter-argument / rebuttal shaded */
const TAG=[['roof','Mở bài · mái'],['e1','Thân bài 1 · phản đề → phản bác'],['e2','Thân bài 2 · lập luận chính'],['roof','Kết bài · mái']];
const SIT={A:[[],[11],[7],[]],B:[[],[],[9,11,24],[24]],C:[[],[9],[10],[6]]};
$$('.slide.psam').forEach(s=>{const E=SAMP[s.dataset.w],G=SIT[s.dataset.w];s.dataset.steps=4;
  const wc=E.map(p=>p.replace(/<[^>]+>/g,'')).join(' ').split(/\s+/).filter(Boolean).length;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2><span class="wc">${wc} words · band 7.0+</span></div>
  <div class="essay">${E.map((p,i)=>`<div class="ep" data-s="${i+1}"><span class="etag ${TAG[i][0]}">${TAG[i][1]}</span>${G[i].map(sic).join('')}<p>${p}</p></div>`).join('')}</div>`});
/* step bar last: the builders above rewrite each slide's header */
$$('[data-ws]').forEach(s=>{const k=+s.dataset.ws,h=$('.hdr',s);if(!h)return;
  h.insertAdjacentHTML('beforeend',`<div class="wsb">${WS.map((w,i)=>`<span class="${i+1===k?'cur':i+1<k?'dn':''}"><i>${i+1}</i>${w[0]}</span>`).join('')}</div>`)});
['w1','w2','w3'].forEach(id=>{const d=$('#'+id);if(d)d.insertAdjacentHTML('beforeend',`<div class="wsb dk">${WS.map((w,i)=>`<span><i>${i+1}</i>${w[0]}</span>`).join('')}</div>`)});

})();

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
