(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slides=$$('.slide');let cur=0;
const editing=()=>document.body.classList.contains('editing');

/* ================= lesson data ================= */
/* Vocab Bank (Chuyên đề 4 · Giáo dục & phát triển con người): "Từ vựng trọng tâm" of the six areas (document 2.1–2.6) */
const VG={m1:['Học thuật & kỹ năng sống','#4338CA'],m2:['Đại học & học nghề','#0E7490'],m3:['Lớp học tương lai','#8E3FB0'],m4:['Gia đình','#C96A04'],m5:['Tội phạm & cải tạo','#B42318'],m6:['Tham vọng & hạnh phúc','#2F7D4F']};
const V=[
 ['m1','academic subjects','môn học thuật','focus on academic subjects'],
 ['m1','life skills','kỹ năng sống','teach practical life skills'],
 ['m1','curriculum','chương trình học','a rigid, exam-oriented curriculum'],
 ['m1','critical thinking','tư duy phản biện','develop critical thinking'],
 ['m1','rote learning','học vẹt, học thuộc lòng','rely too much on rote learning'],
 ['m1','well-rounded individuals','con người phát triển toàn diện','produce well-rounded individuals'],
 ['m2','higher education','giáo dục đại học','access to higher education'],
 ['m2','vocational training','đào tạo nghề','vocational training courses'],
 ['m2','employability','khả năng có việc làm',"improve graduates' employability"],
 ['m2','skills gap','khoảng cách kỹ năng','close the skills gap'],
 ['m2','lifelong learning','học tập suốt đời','encourage lifelong learning'],
 ['m2','practical experience','kinh nghiệm thực tế','gain practical experience through internships'],
 ['m3','online learning','học trực tuyến','the growth of online learning'],
 ['m3','personalised learning','học tập cá nhân hóa','AI makes personalised learning possible'],
 ['m3','blended learning','học kết hợp','a blended learning model'],
 ['m3','motivate','tạo động lực','teachers motivate and inspire students'],
 ['m3','self-discipline','tính tự giác','online courses require self-discipline'],
 ['m4','upbringing','sự nuôi dạy','a strict upbringing'],
 ['m4','set a good example','làm gương','parents should set a good example'],
 ['m4','overprotective','bao bọc quá mức','overprotective parents'],
 ['m4','independence','tính tự lập','develop independence'],
 ['m4','generation gap','khoảng cách thế hệ','bridge the generation gap'],
 ['m4','outdated','lỗi thời','some traditional ideas are outdated'],
 ['m5','rehabilitation','cải tạo','rehabilitation programmes in prison'],
 ['m5','reoffend','tái phạm','reduce the rate of reoffending'],
 ['m5','deterrent','biện pháp răn đe','act as a deterrent'],
 ['m5','community service','lao động công ích','sentence minor offenders to community service'],
 ['m5','juvenile delinquency','tội phạm vị thành niên','the rise in juvenile delinquency'],
 ['m5','reintegrate into society','tái hòa nhập xã hội','help ex-prisoners reintegrate into society'],
 ['m6','ambition','tham vọng','a strong ambition to succeed'],
 ['m6','cut-throat competition','cạnh tranh khốc liệt','cut-throat competition at work'],
 ['m6','well-being','sự an lạc, sức khỏe tinh thần','mental well-being'],
 ['m6','life satisfaction','mức độ hài lòng với cuộc sống','higher life satisfaction'],
 ['m6','material wealth','của cải vật chất','pursue material wealth'],
 ['m6','diminishing returns','lợi ích giảm dần','money has diminishing returns']];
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
const STOPS=[['Bản vẽ','Móng · tầng · gạch · mái'],['Đổ móng','Kiến thức trục 4 + từ vựng'],['Làm gạch','Phiên họp → ý'],['Xây nhà & viết','Đề 1 · 2 · 3 → bài mẫu']];
const SUBS=['Học thuật','Đại học & nghề','Lớp học tương lai','Gia đình','Tội phạm','Hạnh phúc'];
const rmap=(at,sub,reveal)=>`<div class="rmap">${STOPS.map((s,i)=>`<div class="rst${i+1<at?' dn':''}${i+1===at?' cur':''}"${reveal?` data-s="${i+1}"`:''}>
  <span class="rmh">${miniHouse(i+1)}</span><b><i>${i+1}</i>${s[0]}</b><span class="rds">${s[1]}</span>
  ${i===1?`<span class="rsub">${SUBS.map((x,j)=>`<em class="${sub===j+1?'on':''}">${x}</em>`).join('')}</span>`:''}</div>`).join('<span class="rarr"></span>')}</div>`;
/* ================= P1 · the essay as a house: foundation = 6 axes, frame = thinking frame, bricks = lenses, roof = opinion ================= */
(()=>{const svg=$('#houseSvg');
  svg.innerHTML=`<g class="hfound" data-s="1">${['Học thuật','Đại học','Lớp học','Gia đình','Tội phạm','Hạnh phúc'].map((t,i)=>`<rect x="${66+i*79}" y="352" width="76" height="46" rx="6" fill="${AXC[3]}" opacity="${1-i*.08}"/><text x="${104+i*79}" y="381" text-anchor="middle" class="fdt sm">${t}</text>`).join('')}<path d="M40 400h520" stroke="#10222B" stroke-width="5"/></g>
  <g class="hframe" data-s="2"><path d="M90 350V130M510 350V130M300 350V130M90 350H510M90 277H510M90 204H510M90 131H510" stroke="#8A5A34" stroke-width="9" stroke-linecap="round" fill="none"/></g>
  <g class="hbricks" data-s="4">${[0,1,2].map(f=>[0,1].map(h=>[0,1].map(r=>[0,1,2].map(k=>{const x=98+h*210+k*66+(r?16:0),y=139+f*73+r*31;return `<rect class="hb" style="animation-delay:${(f*12+h*6+r*3+k)*.03}s" x="${x}" y="${y}" width="${r&&k===2?44:60}" height="26" rx="3" fill="${AXC[(f+h+r+k)%6]}" opacity=".6"/>`}).join('')).join('')).join('')).join('')}</g>
  <g class="hroof" data-s="5"><path d="M60 132L300 22L540 132z" fill="#E2622D" stroke="#16213A" stroke-width="5" stroke-linejoin="round"/><text x="300" y="104" text-anchor="middle" class="st1 w">Quan điểm cá nhân</text></g>
  <g class="hfl" data-s="3">${['① Học để làm gì?','② Ai dạy, dạy ở đâu?','③ Thế nào là sống tốt?'].map((t,i)=>`<g><rect x="160" y="${300-i*73-14}" width="280" height="34" rx="17" fill="#fff" stroke="#16213A" stroke-width="3"/><text x="300" y="${300-i*73+9}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}</g>`})();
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
const SEATS=[['ct','Hiệu trưởng trường chuyên'],['an','Hội phụ huynh'],['cd','Doanh nghiệp tuyển dụng'],['cc','Đại diện học sinh'],['ng','Chuyên gia giáo dục']];
const SEATN=Object.fromEntries(SEATS);
/* Ideas Bank: the document's English ideas (2.1–2.2), verbatim */
const IB={
 nen:['Nền tảng tư duy','<span class="vb">Academic subjects</span> such as maths and science train logical thinking, which helps people learn new skills throughout their lives.'],
 kn:['Kỹ năng thực tế','Many graduates cannot manage money or communicate well at work, so schools should include these skills in the <span class="vb">curriculum</span>.'],
 vet:['Học vẹt','An exam-oriented curriculum that relies on <span class="vb">rote learning</span> produces students who can repeat facts but struggle to solve real problems.'],
 nghe:['Đại học hay học nghề','Not everyone needs a university degree; <span class="vb">vocational training</span> can lead to stable, well-paid jobs and fill the <span class="vb">skills gap</span>.'],
 gap:['Khoảng cách kỹ năng','Universities should work with employers so that graduates leave with the <span class="vb">practical experience</span> the job market demands.'],
 suot:['Học suốt đời','Because technology changes quickly, the ability to keep learning is now more valuable than any single qualification.']};
/* motion: proposal, proposer [seat, view, must-use words], persuasion turns (if the chair objects), critiques (once the chair agrees),
   the right decision, the settled text, why each wrong pick is wrong, Ideas Bank keys. Ideas from the document's 2.7, in the chair format. */
const MOT=[
 {mg:'ax4',k:'A',q:'Bớt 2 tiết môn học thuật mỗi tuần để dạy kỹ năng sống và kỹ năng số',
  pro:['an','Con điểm cao nhưng không biết tự nấu ăn, quản lý tiền hay giao tiếp.',['life skills','overprotective','independence']],
  per:[['cc','Chương trình nặng, học thuộc để thi, gần như không còn thời gian phát triển bản thân.',['rote learning','curriculum','well-rounded individuals']],
       ['an','Nhiều cha mẹ đi làm cả ngày, không đủ thời gian và kiến thức để dạy; trường là nơi duy nhất mọi trẻ đều được học.',['life skills']],
       ['cc','Học sâu ít hơn tốt hơn học vẹt nhiều hơn; kỹ năng tự học và làm việc nhóm cũng giúp học thuật tốt lên.',['rote learning']]],
  crit:[['ct','Môn học thuật rèn tư duy, là nền cho đại học và các ngành kỹ thuật cao mà đất nước cần.',['academic subjects','critical thinking','higher education']],
        ['ct','Kỹ năng sống là việc của gia đình, không phải của nhà trường.',['life skills']],
        ['ct','Lỗi nằm ở cách dạy chứ không ở môn học: dạy kỹ năng qua dự án ngay trong môn học thuật thay vì cắt giờ. Cắt giờ thì điểm thi giảm, khó vào đại học.',['academic subjects']]],
  ans:'C',fin:'Không cắt giờ một cách máy móc: dạy kỹ năng qua dự án ngay trong môn học thuật · ưu tiên kỹ năng gia đình khó dạy (tiền, giao tiếp) · học sâu ít hơn thay cho học vẹt nhiều hơn',
  why:{Y:'Thông qua ngay thì nền tư duy và điểm thi đại học bị ảnh hưởng, mà lỗi lại nằm ở cách dạy',N:'Bác bỏ thì học sinh vẫn ra trường giỏi lý thuyết mà không biết quản lý tiền, giao tiếp'},src:['nen','kn','vet']},
 {mg:'grad',k:'B',q:'Dùng ngân sách dự kiến mở rộng trường chuyên để xây trung tâm học nghề',
  pro:['cd','Thành phố thiếu thợ lành nghề và kỹ thuật viên; sinh viên ra trường phải đào tạo lại từ đầu.',['employability','skills gap','practical experience']],
  per:[['cd','Học nghề bị xem thấp nên mới cần đầu tư cho có chất lượng, thu nhập tốt; định kiến chỉ đổi khi người học nghề có việc làm tốt.',['vocational training']],
       ['ng','Không có con đường duy nhất: thành phố cần cả đại học, học nghề và học suốt đời.',['vocational training','lifelong learning','personalised learning']]],
  crit:[['cc','Học nghề bị xem thấp hơn đại học, học sinh giỏi sẽ không chọn.',['vocational training']],
        ['ct','Chia ngân sách ra hai nơi thì nơi nào cũng thiếu.',['higher education']]],
  ans:'C',fin:'Phân bổ theo nhu cầu lao động thực tế của thành phố · trung tâm học nghề làm cùng doanh nghiệp, có thực tập · đánh giá lại sau 3 năm',
  why:{Y:'Thông qua ngay thì có thể chia đều cho có, nơi nào cũng thiếu; học nghề kém chất lượng càng bị xem thấp',N:'Bác bỏ thì thành phố vẫn thiếu thợ lành nghề, doanh nghiệp vẫn phải đào tạo lại từ đầu'},src:['nghe','gap','suot']}];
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
   an:`<path d="M-16 -100L0 -66L16 -100" stroke="#E9DFCF" stroke-width="6" fill="none"/><circle cx="18" cy="-74" r="5" fill="#F2B84B"/>`,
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
     ${id==='cd'?`<path d="M-30 -148Q-30 -182 0 -182Q30 -182 30 -148Z" fill="#FAB005"/><rect x="-36" y="-152" width="72" height="7" rx="3" fill="#E8A100"/>`:''}
     ${id==='ng'?`<path d="M-14 -124q4 3 8 0M6 -124q4 3 8 0" stroke="#B08968" stroke-width="1.6" fill="none"/>`:''}
     <path d="M${-15+dx} -150l10 -2M${5+dx} -152l10 2" stroke="#3B2A20" stroke-width="2.4" stroke-linecap="round"/>
     <circle cx="${-9+dx}" cy="-139" r="2.8" fill="#1D1D1D"/><circle cx="${9+dx}" cy="-139" r="2.8" fill="#1D1D1D"/>
     <path class="mc" d="M${-7+dx} -124Q${dx} -119 ${7+dx} -124" stroke="#7A3B2E" stroke-width="2.6" stroke-linecap="round" fill="none"/><ellipse class="mo" cx="${dx}" cy="-122" rx="6" ry="4.5" fill="#7A3B2E"/>
     <g class="bdg"><circle cx="-40" cy="-182" r="16"/><text x="-40" y="-175" text-anchor="middle"></text></g>
    </g></g>`};
  /* what lies on the table in front of each seat: a microphone (its light shows who has the floor) and a prop of their role */
  const prop=id=>{const P=at(id),s=P.s,px=P.x+46*s,py=P.y+6;
    const extra={ct:`<g transform="translate(18 -2)"><rect x="-16" y="-24" width="32" height="24" rx="2" fill="#fff" stroke="#ADB5BD" stroke-width="2"/><path d="M-10 -16h20M-10 -10h14" stroke="#C92A2A" stroke-width="2"/></g>`,
     cd:`<g transform="translate(18 -2)"><path d="M-14 -4l20 -20" stroke="#868E96" stroke-width="6" stroke-linecap="round"/><circle cx="10" cy="-28" r="8" fill="none" stroke="#868E96" stroke-width="5"/></g>`,
     ng:`<g transform="translate(18 -2)"><path d="M-8 0V-22M8 0V-22" stroke="#8D6234" stroke-width="3"/><path d="M-8 -22Q0 -34 8 -22" stroke="#8D6234" stroke-width="3" fill="none"/></g>`,
     an:`<g transform="translate(18 -2)"><rect x="-18" y="-20" width="36" height="20" rx="5" fill="#E2622D"/><path d="M-18 -12h36" stroke="#fff" stroke-width="2"/><rect x="-6" y="-26" width="12" height="6" rx="2" fill="#E2622D"/></g>`,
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
 A:{h:'Đề 1 · Học thuật hay kỹ năng thực tế',type:'Discuss both views',en:'Some people believe that schools should focus on <b>academic subjects</b>, while others think <b>practical skills</b> like financial management and communication are more important. Discuss both views and give your opinion.',
  ax:[4,1],side:['Học thuật','Kỹ năng thực tế'],kn:['Cân hai phía',['Thiếu bên nào thì người học gặp hậu quả gì?','10 năm nữa cái nào còn dùng được?','Bên nào hợp với giai đoạn, đối tượng nào?','Có cách nào có cả hai không?']],q:['Học để làm gì?','Ai dạy, dạy ở đâu?','Sống tốt, thành công cần gì?'],
  b:[[1,0,4,'Rèn tư duy logic, tự học'],[1,1,4,'Biết quản lý tiền, giao tiếp'],
   [2,0,4,'Nền cho đại học, nghề chuyên môn'],[2,1,1,'Gia đình không dạy thì trường dạy'],[2,1,4,'Làm thật, qua dự án mới nhớ'],
   [3,0,4,'Nền để học suốt đời'],[3,1,2,'Tránh nợ; có, giữ được việc']],
  roof:'Học thuật là nền; kỹ năng thực tế lồng vào qua dự án'},
 B:{h:'Đề 2 · Tái phạm tội',type:'Causes – Solutions',en:'Many <b>offenders</b> commit more crimes after serving the first punishment. <b>Why</b> is this happening, and what <b>measures</b> can be taken to tackle this problem?',
  ax:[4,1],side:['Nguyên nhân','Giải pháp'],kn:['Khớp nguyên nhân – giải pháp',['Nguyên nhân nào gốc nhất?','Mỗi giải pháp gỡ đúng nguyên nhân nào?','Ai làm: nhà tù, doanh nghiệp, cộng đồng?','Rẻ hơn hay đắt hơn ngồi tù lại?']],q:['Người ra tù thiếu gì?','Ai giúp họ, giúp ở đâu?','Xã hội được gì?'],
  b:[[1,0,2,'Có tiền án, ít kỹ năng: không ai thuê'],[1,1,4,'Học nghề, học chữ trong tù'],
   [2,0,5,'Bị kỳ thị, quay về bạn cũ'],[2,1,4,'Tội nhẹ: lao động công ích'],
   [3,0,1,'Nhà tù đông: học thêm mánh mới'],[3,1,1,'Ít tái phạm: rẻ hơn xây nhà tù']],
  roof:'Gốc là không việc, bị kỳ thị → cải tạo, dạy nghề'},
 C:{h:'Đề 3 (dự phòng) · Giàu thêm có hài lòng hơn?',type:'Agree / Disagree',en:'Some experts believe that when a country is already rich, any additional increase in <b>economic wealth</b> does not make its citizens any more <b>satisfied</b>. To what extent do you agree or disagree?',
  ax:[4,1],side:['Thêm giàu vẫn giúp','Thêm giàu không giúp'],kn:['Đồng ý đến mức nào?',['Thêm tiền giúp ai? Nhóm đó lớn không?','Hài lòng còn phụ thuộc vào gì?','Giàu tuyệt đối hay so với người khác?','Có nước không giàu nhất mà hạnh phúc nhất?']],q:['Tiền là mục đích hay phương tiện?','Ai còn cần thêm tiền?','Cả xã hội được gì?'],
  b:[[1,0,2,'Nhà nghèo trong nước giàu bớt lo'],[1,1,4,'Đủ nhu cầu rồi: lợi ích giảm dần'],
   [2,1,4,'So với người khác: ai cũng giàu thì không thấy giàu'],[2,1,2,'Làm thêm giờ, ít thời gian gia đình'],
   [3,0,1,'Thêm tiền cho y tế, phúc lợi'],[3,1,6,'Phần Lan: lòng tin, ít chênh lệch']],
  roof:'Đồng ý phần lớn: đủ rồi thì thêm tiền thêm rất ít hài lòng'}};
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
(()=>{const T=['Học thuật & kỹ năng sống','Đại học & học nghề','Lớp học tương lai','Gia đình & nuôi dạy','Tội phạm & cải tạo','Tham vọng & hạnh phúc'];
  $('#sRoad .road6').innerHTML=`<div class="r6">${AXN.map((a,i)=>`<div class="r6s${i<3?' dn':i===3?' cur':''}" style="--ac:${AXC[i]}"><span class="mg" data-mg="ax${i+1}"></span><i>${i+1}</i><b>${a}</b>${i===3?'<em>Hôm nay</em>':''}</div>`).join('<span class="r6l"></span>')}</div>
   <div class="r6t" data-s="2">${T.map((t,i)=>`<span><i>${i+1}</i>${t}</span>`).join('')}</div>`})();
STEP.sRoad=(s,n)=>{s.classList.toggle('z',n>=1);n?SFX.pop(n+2):SFX.tick()};

/* ================= vocabulary taught alongside each topic: Vietnamese first, click → English + collocation + sound ================= */
$$('.vgrid').forEach(g=>{const ks=g.dataset.terms?g.dataset.terms.split(','):V.filter(v=>v[0]==='m'+g.dataset.m).map(v=>v[1]);g.style.setProperty('--n',ks.length>4?3:ks.length);
  g.innerHTML=ks.map(k=>{const v=VM[k];return v?`<div class="vcard" style="--gc:${VG[v[0]][1]}"><span class="vt" data-en="${v[1]}">${v[2]}</span><em>${esc(v[3])}</em></div>`:''}).join('')});

/* ================= topic dividers: a short motion-graphics clip plays when the slide opens; click to replay ================= */

/* ================= Background knowledge: one animated scene per idea, then the idea goes into the class notebook.
   Step 2k-1 → note k is written; step 2k → scene k+1 plays. Scene 1 plays on arrival. No headings: the teacher talks. ================= */
(()=>{const K={ink:'#16213A',blue:'#4338CA',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',red:'#B42318',sky:'#E3ECFC',wall:'#F6EFE3',skin:'#F3CDA8',wood:'#8D6234',grey:'#868E96',night:'#1B2A44'};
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
  /* ----- Chuyên đề 4 helpers ----- */
  const board=(x,y,w,h,inner='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#2F5D50" stroke="${K.wood}" stroke-width="8"/>${inner}`;
  const desk=(x,y,w=120)=>`<rect x="${x}" y="${y}" width="${w}" height="12" rx="3" fill="${K.wood}"/><path d="M${x+10} ${y+12}v46M${x+w-10} ${y+12}v46" stroke="${K.wood}" stroke-width="7"/>`;
  const door=(x,y,c,lab)=>`<rect x="${x}" y="${y}" width="70" height="120" rx="4" fill="${c}" stroke="${K.ink}" stroke-width="4"/><circle cx="${x+56}" cy="${y+64}" r="5" fill="${K.yel}"/>${lab?`<rect x="${x-14}" y="${y-38}" width="98" height="30" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="${x+35}" y="${y-17}" text-anchor="middle" class="st5">${lab}</text>`:''}`;
  const tag=(x,y,t,c=K.blue,cl='',st='')=>`<g${cl?` class="${cl}"`:''}${st?` style="${st}"`:''}><rect x="${x}" y="${y}" width="${t.length*8.4+26}" height="34" rx="10" fill="#fff" stroke="${c}" stroke-width="3"/><text x="${x+13}" y="${y+23}" class="st5">${t}</text></g>`;
  const bars=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${K.ink}" stroke-width="6"/>${Array.from({length:Math.floor(w/22)},(_,i)=>`<path d="M${x+11+i*22} ${y}v${h}" stroke="${K.grey}" stroke-width="5"/>`).join('')}`;
  const tick=(x,y,c=K.grn)=>`<path d="M${x-10} ${y}l7 8 14 -16" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cross=(x,y,c=K.red)=>`<path d="M${x-9} ${y-9}l18 18M${x+9} ${y-9}l-18 18" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
  const cap=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -14L30 -2L0 10L-30 -2Z" fill="${K.ink}"/><path d="M-18 4v10q18 8 36 0V4" fill="${K.ink}"/><path d="M28 -2v16" stroke="${K.yel}" stroke-width="3"/></g>`;
  const S={
  /* ---------- 2.1 Mục đích giáo dục: học thuật và kỹ năng sống ---------- */
  purpose4:bg('#E5E3FB',330)+`<path d="M210 330V210L320 150L430 210V330Z" fill="#fff" stroke="${K.ink}" stroke-width="5" stroke-linejoin="round"/><path d="M190 214L320 140L450 214" fill="none" stroke="${K.red}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><rect x="295" y="270" width="50" height="60" fill="${K.ora}"/>${[0,1].map(i=>`<rect x="${235+i*120}" y="230" width="50" height="34" fill="${K.sky}" stroke="${K.ink}" stroke-width="3"/>`).join('')}
   ${[['Kiến thức',60,170,0,K.blue],['Tư duy',470,170,.7,K.pur],['Nghề nghiệp',40,260,1.4,K.ora],['Công dân',480,260,2.1,K.grn]].map(([t,x,y,d,c])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,c)}</g>`).join('')}
   ${[0,1,2].map(i=>P(250+i*70,392,[K.blue,K.grn,K.pur][i],{s:.5})).join('')}`,
  mathBrain:bg(K.wall,330)+board(330,60,270,170,`<text x="360" y="120" class="st1 w">f'(x) = 2x + 3</text><text x="360" y="170" class="st1 w">E = mc²</text><g class="a-dash"><path d="M360 200q60 -40 120 0t110 -10" stroke="#FFE27A" stroke-width="4" fill="none" pathLength="1"/></g>`)+desk(90,300,200)+P(190,300,K.blue)+
   `<circle cx="222" cy="200" r="5" fill="#fff" stroke="${K.ink}" stroke-width="2"/><circle cx="238" cy="178" r="8" fill="#fff" stroke="${K.ink}" stroke-width="2"/><g transform="translate(270 140)"><circle r="30" fill="#fff" stroke="${K.ink}" stroke-width="3"/><g class="a-spin" style="transform-origin:-8px -4px;animation-duration:3s"><circle cx="-8" cy="-4" r="12" fill="none" stroke="${K.pur}" stroke-width="6" stroke-dasharray="6 4"/></g><g class="a-spin" style="transform-origin:12px 10px;animation-duration:3s;animation-direction:reverse"><circle cx="12" cy="10" r="9" fill="none" stroke="${K.ora}" stroke-width="5" stroke-dasharray="5 3"/></g></g>`+book(150,300,K.pur),
  budget:bg('#FDF0D8',330)+P(220,330,K.grn,{sad:1,s:1.1})+`<g transform="translate(300 260)"><rect x="-10" y="-26" width="70" height="46" rx="8" fill="${K.wood}" stroke="${K.ink}" stroke-width="3"/><rect x="40" y="-12" width="24" height="18" rx="4" fill="${K.yel}"/></g>`+
   [0,1,2,3].map(i=>mv(150+i*20,-120-i*10,2.4,i*.6,coin(340,250,12))).join('')+notif(420,90,'Trả góp: quá hạn',0)+notif(430,150,'Hết tiền ngày 20',1.2,K.ora)+
   `<g transform="translate(470 250)"><rect x="-40" y="-10" width="80" height="60" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M-26 6h52M-26 22h40M-26 38h30" stroke="${K.line}" stroke-width="5"/><text x="0" y="-18" text-anchor="middle" class="st5">Ngân sách?</text></g>`,
  rote:bg(K.wall,330)+desk(110,290,180)+P(200,290,K.blue)+book(165,288,K.red)+`<g transform="translate(470 230)"><rect x="-80" y="-60" width="160" height="150" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="-64" y="-34" class="st5">BÀI THI</text>${[0,1,2,3].map(i=>`<rect x="-64" y="${-20+i*24}" width="${[120,100,124,90][i]}" height="10" rx="4" fill="${K.blue}" class="a-prog" style="animation-delay:${i*.6}s"/>`).join('')}</g>`+
   [0,1,2].map(i=>mv(260,0,2.2,i*.7,`<g transform="translate(150 190)"><rect x="0" y="0" width="70" height="20" rx="6" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/><path d="M10 10h50" stroke="${K.ink}" stroke-width="3"/></g>`)).join('')+
   `<g class="a-pop" style="animation-delay:1.4s"><circle cx="560" cy="110" r="30" fill="#fff" stroke="${K.red}" stroke-width="4"/><text x="560" y="122" text-anchor="middle" class="st1" style="fill:${K.red}">?</text></g><text x="470" y="370" text-anchor="middle" class="st5">Vấn đề thật: chưa gặp bao giờ</text>`,
  critical:bg('#E5E3FB',330)+P(160,330,K.pur,{s:1.1})+`<g transform="translate(390 220)"><rect x="-110" y="-90" width="220" height="170" rx="10" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect x="-96" y="-76" width="192" height="70" fill="#FFE8CC"/><text x="-96" y="18" class="st2">“Uống nước chanh</text><text x="-96" y="44" class="st2">chữa ung thư!”</text><text x="-96" y="68" class="st5" style="fill:${K.grey}">nguồn: ???</text></g>`+
   `<g class="a-track" style="animation-duration:4s"><g transform="translate(330 150)"><circle r="34" fill="rgba(255,255,255,.35)" stroke="${K.ink}" stroke-width="8"/><path d="M24 24l34 34" stroke="${K.ink}" stroke-width="12" stroke-linecap="round"/></g></g>`+
   `<g class="a-pop" style="animation-delay:1.5s"><rect x="470" y="70" width="140" height="40" rx="10" fill="${K.red}"/><text x="540" y="97" text-anchor="middle" class="st2 w">Tin giả</text></g>`,
  project:bg(K.wall,330)+`<rect x="180" y="250" width="280" height="16" rx="4" fill="${K.wood}"/><g transform="translate(320 170)"><rect x="-100" y="-80" width="200" height="120" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="3"/>${[0,1,2,3].map(i=>`<rect x="${-80+i*42}" y="${20-[30,50,70,90][i]}" width="28" height="${[30,50,70,90][i]}" fill="${[K.blue,K.grn,K.ora,K.pur][i]}" class="a-grow" style="animation-delay:${i*.3}s"/>`).join('')}</g>`+
   P(150,330,K.blue,{s:.95})+P(490,330,K.grn,{s:.95,hair:'#5C3A20'})+P(320,380,K.ora,{s:.8})+
   [['Toán',40,80,0],['Khoa học',30,140,.6],['Tiền',520,80,1.2],['Làm nhóm',500,140,1.8]].map(([t,x,y,d])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,K.pur)}</g>`).join(''),
  /* ---------- 2.2 Đại học, học nghề và việc làm ---------- */
  gap:bg('#E3ECFC',330)+[0,1,2].map(i=>P(90+i*70,330,[K.blue,K.pur,K.grn][i],{s:.9,acc:cap(0,-92,.8)})).join('')+`<rect x="60" y="340" width="200" height="16" rx="6" fill="${K.ink}"/><text x="160" y="380" text-anchor="middle" class="st5">Cử nhân · tìm việc</text>`+
   office(420,110,160,220)+`<g class="a-blink"><rect x="400" y="60" width="200" height="40" rx="10" fill="${K.ora}"/><text x="500" y="87" text-anchor="middle" class="st2 w">Tuyển: biết làm việc</text></g>`+
   `<g class="a-mv" style="--dx:70px;--dy:0px;--t:3s"><path d="M270 230h40v-14a12 12 0 1 1 0 28v-14" fill="${K.blue}" stroke="${K.ink}" stroke-width="3"/></g><path d="M384 216v14h-30v-14a12 12 0 1 0 0 28v-14" fill="${K.ora}" stroke="${K.ink}" stroke-width="3"/>${cross(350,190)}`,
  hotMajor:bg(K.wall,330)+door(120,200,K.ora,'Ngành “hot”')+door(450,200,K.grn,'Kỹ thuật')+
   Array.from({length:6},(_,i)=>mv(-200-i*6,0,3,i*.45,P(360,330,[K.blue,K.pur,K.grn,K.red,K.ora,K.blue][i],{s:.7}))).join('')+
   `<g class="a-blink"><text x="485" y="350" text-anchor="middle" class="st5" style="fill:${K.grey}">trống</text></g>`,
  intern:bg('#E5E3FB',330)+`<rect x="60" y="296" width="520" height="16" rx="4" fill="${K.wood}"/><g transform="translate(320 266)"><rect x="-60" y="-30" width="120" height="30" rx="6" fill="${K.grey}"/><g class="a-weld"><path d="M0 -70v40" stroke="${K.ora}" stroke-width="10"/></g></g>`+
   P(200,330,K.blue,{acc:`<path d="M-16 -90h32l-4 -12h-24z" fill="${K.yel}"/>`})+P(440,330,K.ora,{hair:'#ADB5BD',acc:`<path d="M-16 -90h32l-4 -12h-24z" fill="${K.yel}"/>`})+
   `<g transform="translate(60 80)"><rect width="230" height="26" rx="13" fill="#fff" stroke="${K.ink}" stroke-width="3"/><rect x="4" y="4" width="222" height="18" rx="9" fill="${K.grn}" class="a-prog" style="animation-duration:4s"/><text x="0" y="-10" class="st5">Kinh nghiệm thực tế</text></g>`,
  twoRoads:bg('#E3ECFC',320)+`<path d="M60 380L300 250" stroke="#ADB5BD" stroke-width="40" fill="none"/><path d="M300 250Q420 120 600 90" stroke="#ADB5BD" stroke-width="34" fill="none"/><path d="M300 250Q450 270 600 250" stroke="#ADB5BD" stroke-width="34" fill="none"/>
   <g transform="translate(560 72)">${cap(0,0,1.2)}<text x="-20" y="46" text-anchor="middle" class="st5">Đại học · 4–5 năm</text></g><g transform="translate(560 240)"><path d="M-14 0l20 -20 8 8 -20 20z" fill="${K.ora}"/><circle cx="12" cy="-18" r="10" fill="none" stroke="${K.ora}" stroke-width="6"/><text x="-40" y="44" text-anchor="middle" class="st5">Học nghề · 1–2 năm</text></g>
   ${mv(230,-150,4,0,P(300,250,K.blue,{s:.55}))}${mv(240,0,2.4,.5,P(300,250,K.grn,{s:.55}))}${[0,1,2].map(i=>mv(0,40,2,i*.7,coin(470+i*26,130,9))).join('')}`,
  obsolete:bg(K.wall,330)+`<g transform="translate(150 200)"><rect x="-80" y="-60" width="160" height="110" rx="6" fill="#FFF8E1" stroke="${K.ink}" stroke-width="3"/><text x="0" y="-26" text-anchor="middle" class="st2">BẰNG CỬ NHÂN</text><text x="0" y="6" text-anchor="middle" class="st5">năm 2015</text><circle cx="0" cy="30" r="12" fill="${K.red}"/><rect x="-80" y="-60" width="160" height="110" fill="#868E96" class="a-fade"/></g>`+
   `<g class="a-climb" style="animation-duration:6s">${P(300,350,K.blue,{s:.7})}</g>${[0,1,2,3,4].map(i=>`<rect x="${300+i*80}" y="${350-i*44}" width="80" height="${44+i*44}" fill="${['#D0EBFF','#A5D8FF','#74C0FC','#4DABF7','#339AF0'][i]}"/><text x="${340+i*80}" y="${340-i*44}" text-anchor="middle" class="st5">${['Excel','AI','Dữ liệu','Ngoại ngữ','?'][i]}</text>`).join('')}`,
  fee:bg('#FDF0D8',330)+`<path d="M320 120v200M260 330h120" stroke="${K.ink}" stroke-width="10" stroke-linecap="round"/><g class="a-swing" style="transform-origin:320px 130px"><path d="M150 130H490" stroke="${K.ink}" stroke-width="9" stroke-linecap="round"/>
   <path d="M150 130l-50 90M150 130l50 90M490 130l-50 90M490 130l50 90" stroke="#4A5670" stroke-width="2.5"/><path d="M90 220h120a60 18 0 0 1 -120 0z" fill="${K.blue}"/><path d="M430 220h120a60 18 0 0 1 -120 0z" fill="${K.ora}"/>
   <text x="150" y="270" text-anchor="middle" class="st5">Nhà nước trả</text><text x="490" y="270" text-anchor="middle" class="st5">Người học trả</text>${coin(130,208,10)}${coin(170,208,10)}${coin(490,208,10)}</g>
   <text x="150" y="300" text-anchor="middle" class="st5" style="fill:${K.grey}">cả xã hội được lợi</text><text x="490" y="300" text-anchor="middle" class="st5" style="fill:${K.grey}">người học hưởng trực tiếp</text>`,
  /* ---------- 2.3 Công nghệ và lớp học tương lai ---------- */
  aiTutor:bg('#E5E3FB',330)+[0,1,2].map(i=>`<g transform="translate(${130+i*190} 0)">${P(0,330,[K.blue,K.grn,K.pur][i],{s:.9})}${laptop(-60,190,120,`<rect x="${-48}" y="${206}" width="${[30,60,90][i]}" height="10" rx="4" fill="${K.grn}" class="a-prog" style="animation-delay:${i*.5}s;animation-duration:${[6,4,2.6][i]}s"/><text x="-48" y="248" class="st5">Bài ${[2,5,9][i]}</text>`)}<g class="a-pop" style="animation-delay:${1+i*.6}s"><circle cx="50" cy="172" r="16" fill="#fff" stroke="${K.grn}" stroke-width="3"/>${tick(50,174)}</g></g>`).join('')+
   `<g transform="translate(560 90)"><rect x="-40" y="-34" width="80" height="64" rx="16" fill="${K.ink}"/><circle cx="-14" cy="-4" r="8" fill="#51CF66" class="a-blink"/><circle cx="14" cy="-4" r="8" fill="#51CF66" class="a-blink"/><path d="M-12 16h24" stroke="#51CF66" stroke-width="4"/><text x="0" y="56" text-anchor="middle" class="st5">AI · 24/7</text></g>`,
  farReach:bg('#E3ECFC',300)+`<path d="M0 300L120 170L220 260L330 150L470 300Z" fill="#8CB369"/><path d="M330 150L380 210L300 220Z" fill="#fff" opacity=".6"/>${home(110,250,90,50,K.ora)}${P(155,300,K.grn,{s:.55})}${laptop(170,268,34)}
   ${office(470,110,130,190)}${[0,1,2,3].map(i=>mv(-280,100,2.6,i*.6,`<g transform="translate(460 120)"><rect x="-14" y="-10" width="28" height="20" rx="4" fill="${K.blue}"/><path d="M-6 -4l10 4-10 4z" fill="#fff"/></g>`)).join('')}${wifi(200,240,1)}`,
  distract:bg(K.wall,330)+desk(140,280,360)+laptop(230,150,180,`<rect x="246" y="166" width="148" height="80" fill="#D0EBFF"/>${[0,1,2].map(i=>`<circle cx="${270+i*50}" cy="200" r="16" fill="${[K.ora,K.grn,K.pur][i]}"/>`).join('')}<text x="320" y="240" text-anchor="middle" class="st5">Lớp online</text>`)+
   P(150,380,K.blue,{s:1.1})+`<g class="a-shake">${phone(90,180,50,90,`<rect x="98" y="198" width="34" height="54" fill="#FFE8CC"/><circle cx="115" cy="225" r="10" fill="${K.red}" class="a-blink"/>`)}</g>`+
   notif(440,60,'Game: trận mới!',0)+notif(450,110,'Tin nhắn (5)',1,K.ora)+notif(430,160,'Video hot',2,K.pur),
  noDevice:bg('#E3ECFC',320)+home(70,200,200,120,K.blue)+P(130,320,K.grn,{s:.8})+laptop(170,250,60)+wifi(240,190,1)+
   home(370,200,200,120,K.grey)+P(470,320,K.ora,{s:.8,sad:1})+wifi(540,190,0)+`<rect x="300" y="150" width="40" height="190" fill="${K.ink}" opacity=".08"/>
   <g class="a-pop"><text x="170" y="370" text-anchor="middle" class="st2" style="fill:${K.grn}">học tiếp</text></g><g class="a-pop" style="animation-delay:1s"><text x="470" y="370" text-anchor="middle" class="st2" style="fill:${K.red}">bị bỏ lại</text></g>`,
  teacherRole:bg('#FDF0D8',330)+board(380,60,230,130,`<text x="400" y="110" class="st1 w">Em làm được!</text>`)+P(250,330,K.pur,{s:1.15,hair:'#5C3A20'})+P(420,330,K.blue,{s:.85})+
   `<g class="a-fade"><g transform="translate(420 170)"><ellipse cx="0" cy="0" rx="40" ry="20" fill="#868E96"/>${[0,1,2].map(i=>`<path d="M${-20+i*20} 22v14" stroke="#74C0FC" stroke-width="4"/>`).join('')}</g></g><g class="a-pop" style="animation-delay:1.6s"><circle cx="470" cy="160" r="22" fill="${K.yel}"/></g>
   <path d="M270 250Q330 230 380 250" stroke="${K.pur}" stroke-width="12" fill="none" stroke-linecap="round"/>${[0,1].map(i=>`<g class="a-pop" style="animation-delay:${.5+i*.8}s">${heart(330+i*30,200-i*20,1.4)}</g>`).join('')}`,
  blended:bg(K.wall,330)+`<rect x="320" y="40" width="4" height="320" fill="${K.line}"/>`+laptop(90,150,170,`<rect x="104" y="166" width="${142}" height="10" rx="4" fill="${K.grn}" class="a-prog"/><rect x="104" y="186" width="100" height="10" rx="4" fill="${K.blue}" class="a-prog" style="animation-delay:.6s"/><text x="104" y="226" class="st5">Luyện · tự chấm</text>`)+
   `<text x="175" y="330" text-anchor="middle" class="st2">Công nghệ hỗ trợ</text>`+board(380,150,220,80,`<text x="400" y="198" class="st2 w">Thảo luận nhóm</text>`)+P(430,330,K.pur,{s:.9})+[0,1].map(i=>P(510+i*50,330,[K.blue,K.grn][i],{s:.6})).join('')+`<text x="490" y="372" text-anchor="middle" class="st2">Giáo viên dẫn dắt</text>`,
  /* ---------- 2.4 Gia đình, nuôi dạy và khoảng cách thế hệ ---------- */
  example:bg(K.wall,330)+P(200,330,K.pur,{s:1.2})+P(400,330,K.yel,{s:.75,hair:'#5C3A20'})+`<g class="a-nod" style="transform-origin:200px 250px">${book(230,250,K.blue)}</g><g class="a-nod" style="transform-origin:400px 280px;animation-delay:.6s">${book(420,290,K.blue)}</g>
   ${[0,1,2].map(i=>`<g class="a-pop" style="animation-delay:${i*.9}s">${tag(90+i*170,338,['Trung thực','Tôn trọng','Chăm chỉ'][i],K.grn)}</g>`).join('')}<path d="M260 160Q300 120 360 170" stroke="${K.ink}" stroke-width="4" fill="none" stroke-dasharray="8 8" class="a-dash" pathLength="1"/>`,
  upbringing:bg('#E3ECFC',320)+`<rect y="320" width="640" height="80" fill="#8CB369"/>${[[120,.4],[320,.7],[520,1]].map(([x,s],i)=>`<g transform="translate(${x} 320) scale(${s})"><rect x="-8" y="-120" width="16" height="120" fill="${K.wood}"/><path d="M0 -120l-40 -50M0 -90l40 -50" stroke="${K.wood}" stroke-width="10"/><circle cx="-40" cy="-180" r="40" fill="#51CF66"/><circle cx="40" cy="-150" r="40" fill="#40C057"/><circle cx="0" cy="-200" r="46" fill="#37B24D"/></g>`).join('')}
   <path d="M120 300v-30M120 270l-16 -20M120 260l16 -20" stroke="${K.ora}" stroke-width="5" fill="none"/>${[0,1].map(i=>`<path d="M${180+i*200} 250h60" stroke="${K.ink}" stroke-width="5" marker-end="url(#upA)"/>`).join('')}<defs><marker id="upA" markerUnits="userSpaceOnUse" markerWidth="16" markerHeight="16" refX="4" refY="8" orient="auto"><path d="M0 0L16 8L0 16z" fill="${K.ink}"/></marker></defs>
   <text x="120" y="370" text-anchor="middle" class="st5">5 tuổi</text><text x="320" y="370" text-anchor="middle" class="st5">15 tuổi</text><text x="520" y="370" text-anchor="middle" class="st5">40 tuổi</text>`,
  supervise:bg(K.wall,330)+[[100,.55,80],[300,.75,130],[500,.95,190]].map(([x,s,gap],i)=>`<g>${P(x-gap/2,330,K.pur,{s:1})}${P(x+gap/2-20,330,[K.yel,K.grn,K.blue][i],{s})}${i<2?`<path d="M${x-gap/2+20} 270Q${x} ${290-i*20} ${x+gap/2-40} ${330-90*s}" stroke="${K.ora}" stroke-width="4" fill="none" stroke-dasharray="${i?'10 10':''}"/>`:''}<text x="${x}" y="378" text-anchor="middle" class="st5">${['6 tuổi','11 tuổi','16 tuổi'][i]}</text></g>`).join('')+
   `<g transform="translate(470 120)"><rect x="-90" y="-26" width="180" height="20" rx="10" fill="#fff" stroke="${K.ink}" stroke-width="3"/><rect x="-86" y="-22" width="172" height="12" rx="6" fill="${K.ora}" class="a-shrink" style="transform-origin:-86px 0;transform-box:view-box"/><text x="-90" y="-36" class="st5">Mức giám sát</text></g>`,
  bubble:bg('#E3ECFC',330)+`<circle cx="320" cy="250" r="110" fill="#fff" opacity=".55" stroke="#74C0FC" stroke-width="6"/>${P(320,330,K.yel,{s:.9,sad:1})}`+P(140,330,K.pur,{s:1.15})+`<g class="a-nod" style="transform-origin:140px 200px"><path d="M140 130v110" stroke="${K.ink}" stroke-width="6"/><path d="M60 130Q140 50 220 130Z" fill="${K.red}"/></g>`+
   [['Tự nấu ăn',440,90,0],['Tự giải quyết',470,150,1],['Tự sửa lỗi',450,210,2]].map(([t,x,y,d])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,K.red)}${cross(x+t.length*8.4+46,y+17)}</g>`).join(''),
  genGap:bg(K.wall,330)+P(170,330,K.ora,{hair:'#E9ECEF',s:1.1})+P(470,330,K.blue,{s:1})+`<path d="M140 380h60M156 330v50" stroke="${K.wood}" stroke-width="6"/>
   <g class="a-pop"><path d="M70 140h220v62h-150l-20 22v-22h-50z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="180" y="168" text-anchor="middle" class="st5">“Làm nhà nước</text><text x="180" y="190" text-anchor="middle" class="st5">cho ổn định”</text></g>
   <g class="a-pop" style="animation-delay:1.4s"><path d="M350 140h220v62h-50l-20 22v-22h-150z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="460" y="168" text-anchor="middle" class="st5">“Con muốn làm</text><text x="460" y="190" text-anchor="middle" class="st5">thiết kế game”</text></g>
   <g class="a-blink"><path d="M300 260h40" stroke="${K.red}" stroke-width="8" stroke-dasharray="6 8"/></g>`,
  filter:bg('#FDF0D8',330)+`<path d="M200 170h240l-60 100h-120z" fill="#fff" stroke="${K.ink}" stroke-width="5"/>${Array.from({length:9},(_,i)=>`<circle cx="${250+i*17}" cy="${214+(i%2)*14}" r="4" fill="${K.ink}"/>`).join('')}
   ${[['Chăm chỉ',0],['Tiết kiệm',1.3],['Gắn kết gia đình',2.6]].map(([t,d])=>mv(0,190,3.9,d,`<g transform="translate(270 80)">${tag(0,0,t,K.grn)}</g>`)).join('')}
   <g transform="translate(450 120)">${tag(0,0,'Định kiến giới',K.red)}${cross(150,17)}</g><g transform="translate(430 180)">${tag(0,0,'Chỉ nghề “ổn định”',K.red)}</g><text x="560" y="250" text-anchor="middle" class="st5" style="fill:${K.red}">lỗi thời</text><text x="320" y="370" text-anchor="middle" class="st2" style="fill:${K.grn}">giữ lại</text>`,
  /* ---------- 2.5 Tội phạm, hình phạt và cải tạo ---------- */
  twoWays:bg(K.wall,330)+`<rect x="316" y="40" width="8" height="320" fill="${K.line}"/><g transform="translate(160 240)"><g class="a-ham" style="transform-origin:40px 20px"><rect x="-60" y="-80" width="90" height="44" rx="8" fill="${K.wood}" stroke="${K.ink}" stroke-width="3"/><path d="M-15 -36L40 20" stroke="${K.wood}" stroke-width="12" stroke-linecap="round"/></g><rect x="-90" y="40" width="160" height="22" rx="4" fill="${K.ink}"/></g><text x="160" y="360" text-anchor="middle" class="st2">Răn đe: phạt nặng</text>
   ${board(380,90,200,110,`<text x="400" y="140" class="st5" style="fill:#fff">Học nghề · học chữ</text><path d="M400 160h120" stroke="#fff" stroke-width="3"/>`)}${P(430,330,K.ora,{s:.8})}${P(520,330,K.blue,{s:.8})}<text x="480" y="360" text-anchor="middle" class="st2">Cải tạo: dạy, hỗ trợ</text>`,
  revolving:bg('#E3ECFC',330)+bars(40,170,140,160)+`<text x="110" y="160" text-anchor="middle" class="st5">Nhà tù</text>`+door(260,210,'#fff','Tuyển dụng')+cross(295,270)+door(420,210,K.grey,'Bạn cũ')+
   `<g class="a-walk2" style="animation-duration:7s">${P(0,330,K.ora,{s:.7})}</g><path d="M520 120Q330 10 140 120" stroke="${K.red}" stroke-width="6" fill="none" stroke-dasharray="14 10" marker-end="url(#rvA)" class="a-dash" pathLength="1"/><defs><marker id="rvA" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" refX="9" refY="9" orient="auto"><path d="M0 0L18 9L0 18z" fill="${K.red}"/></marker></defs><text x="330" y="54" text-anchor="middle" class="st2" style="fill:${K.red}">quay lại</text>`,
  crowded:bg('#868E96',330)+bars(80,90,480,240)+[0,1,2,3,4].map(i=>P(150+i*90,330,'#495057',{s:1.05,sad:i%2})).join('')+P(330,330,K.yel,{s:.65})+
   `<g class="a-pop" style="animation-delay:1s"><path d="M380 160h120v50h-80l-16 18v-18h-24z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="440" y="192" text-anchor="middle" class="st5">“Học” mẹo mới</text></g>`,
  norway:bg('#E3ECFC',330)+`<rect x="40" y="250" width="300" height="16" rx="4" fill="${K.wood}"/><rect x="120" y="226" width="140" height="24" fill="#D9A066" stroke="${K.wood}" stroke-width="3"/><g class="a-ham" style="transform-origin:190px 200px"><path d="M190 200l30 -40" stroke="${K.wood}" stroke-width="7"/><rect x="208" y="146" width="30" height="16" rx="3" fill="${K.grey}"/></g>${P(150,330,K.ora)}
   <path d="M360 320h240" stroke="${K.ink}" stroke-width="4"/>${office(470,170,120,150)}<g class="a-walk2" style="animation-duration:6s">${P(360,330,K.ora,{s:.65})}</g>${tag(400,80,'Có nghề → có việc',K.grn)}`,
  service:bg('#E3ECFC',310)+`<rect y="310" width="640" height="90" fill="#8CB369"/>${[100,540].map(x=>`<rect x="${x-6}" y="220" width="12" height="90" fill="${K.wood}"/><circle cx="${x}" cy="200" r="40" fill="#40C057"/>`).join('')}
   ${P(280,330,K.ora,{acc:`<path d="M-20 -50h40v30h-40z" fill="${K.yel}" opacity=".85"/>`})}<g class="a-swing" style="transform-origin:300px 250px"><path d="M300 250l40 80" stroke="${K.wood}" stroke-width="6"/><path d="M330 326l26 -6 6 20z" fill="${K.yel}"/></g>
   ${home(430,250,120,60,K.blue)}${P(470,320,K.pur,{s:.5})}${P(510,320,K.yel,{s:.4})}<text x="490" y="372" text-anchor="middle" class="st5">tối vẫn về nhà</text>`,
  rootCause:bg(K.wall,330)+`<path d="M60 330V200L150 150L240 200V330Z" fill="#fff" stroke="${K.ink}" stroke-width="4"/><text x="150" y="250" text-anchor="middle" class="st5">Trường</text>
   <g class="a-leave" style="animation-duration:7s">${P(0,330,K.blue,{s:.7})}</g><rect x="470" y="120" width="150" height="220" fill="#343A40"/><text x="545" y="110" text-anchor="middle" class="st5" style="fill:${K.red}">Ngõ tối</text>
   <g class="a-pop" style="animation-delay:.5s">${tag(280,160,'Bỏ học',K.red)}</g><g class="a-pop" style="animation-delay:1.3s">${tag(270,206,'Không ai quan tâm',K.red)}</g>`,
  /* ---------- 2.6 Tham vọng, tiền bạc và hạnh phúc ---------- */
  ambition:bg('#E3ECFC',350)+[0,1,2,3,4].map(i=>`<rect x="${120+i*80}" y="${330-i*50}" width="80" height="${20+i*50}" fill="${['#D0BFFF','#B197FC','#9775FA','#845EF7','#7048E8'][i]}"/>`).join('')+
   `<g class="a-climb" style="animation-duration:6s">${P(150,330,K.ora,{s:.7})}</g><path d="M520 130V40" stroke="${K.ink}" stroke-width="5"/><path d="M520 40h60l-14 16 14 16h-60z" fill="${K.red}" class="a-swing" style="transform-origin:520px 40px"/>`,
  race:bg('#FDF0D8',300)+`<rect y="300" width="640" height="100" fill="#E8590C" opacity=".35"/>${[320,350,380].map(y=>`<path d="M0 ${y}H640" stroke="#fff" stroke-width="3" stroke-dasharray="20 14"/>`).join('')}
   ${[0,1,2].map(i=>`<g class="a-drive" style="animation-duration:${4+i}s;animation-delay:-${i*1.3}s">${P(0,320+i*30,[K.blue,K.grn,K.pur][i],{s:.6})}</g>`).join('')}
   ${[['Sức khỏe',60,60],['Bạn bè',250,60],['Gia đình',440,60]].map(([t,x,y],i)=>`<g transform="translate(${x} ${y})"><rect width="150" height="40" rx="10" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="12" y="27" class="st5">${t}</text><rect x="92" y="10" width="46" height="20" rx="4" fill="${K.grn}" class="a-drain" style="animation-delay:${i*.5}s"/></g>`).join('')}`,
  examNight:bg('#1B2A44',330)+`<circle cx="540" cy="80" r="30" fill="#FFF3BF"/>`+desk(140,280,300)+P(260,280,K.blue,{sad:1})+`<path d="M380 280l-30 -110h40" stroke="${K.yel}" stroke-width="6" fill="none"/><path d="M330 170h80l-20 30h-40z" fill="${K.yel}"/><path d="M330 200l-60 80h200l-60 -80z" fill="#FFF3BF" opacity=".25"/>
   ${[0,1,2,3].map(i=>book(190-i*4,278-i*14,[K.red,K.blue,K.grn,K.pur][i])).join('')}${clock(470,190,34,1.2)}<text x="470" y="250" text-anchor="middle" class="st5 w">23:40</text>${[0,1].map(i=>`<text x="${300+i*20}" y="${170-i*16}" class="st2 w a-zz" style="animation-delay:${i*.8}s">z</text>`).join('')}`,
  diminish:bg(K.wall)+`<path d="M110 330H590M110 330V70" stroke="${K.ink}" stroke-width="5"/><text x="560" y="362" class="st5">Thu nhập</text><text x="80" y="60" class="st5">Hạnh phúc</text>
   <path d="M110 330C180 150 260 120 590 105" stroke="${K.grn}" stroke-width="8" fill="none" class="a-dash" pathLength="1"/><path d="M250 70V330" stroke="${K.ora}" stroke-width="3" stroke-dasharray="8 8"/><text x="256" y="360" class="st5" style="fill:${K.ora}">đủ nhu cầu cơ bản</text>
   ${[0,1,2].map(i=>`<g transform="translate(${170+i*150} ${[210,128,112][i]})">${coin(0,0,12)}</g>`).join('')}<g class="a-pop" style="animation-delay:1.5s">${tag(420,170,'+ tiền, + rất ít vui',K.red)}</g>`,
  compare:bg('#E3ECFC',330)+P(200,330,K.blue,{sad:1,s:1.1})+P(440,330,K.grn,{s:1.1})+`<g transform="translate(200 192)"><rect x="-40" y="-30" width="80" height="54" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="0" y="8" text-anchor="middle" class="st1">8</text></g><g transform="translate(440 192)"><rect x="-40" y="-30" width="80" height="54" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="0" y="8" text-anchor="middle" class="st1" style="fill:${K.grn}">9</text></g>
   <g class="a-eyes"><path d="M250 175Q320 135 390 175" stroke="${K.ink}" stroke-width="4" fill="none" stroke-dasharray="8 8"/></g><g class="a-pop" style="animation-delay:1s"><text x="200" y="370" text-anchor="middle" class="st2" style="fill:${K.red}">thấy mình kém</text></g>`,
  finland:bg('#E3ECFC',330)+`<rect x="250" y="200" width="140" height="130" fill="${K.yel}" stroke="${K.ink}" stroke-width="4"/><text x="320" y="280" text-anchor="middle" class="st1">1</text><rect x="110" y="250" width="140" height="80" fill="#DEE2E6" stroke="${K.ink}" stroke-width="4"/><rect x="390" y="270" width="140" height="60" fill="#E9C46A" stroke="${K.ink}" stroke-width="4" opacity=".6"/>
   <g transform="translate(320 120)"><rect x="-50" y="-34" width="100" height="64" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M-50 -6h100M-16 -34v64" stroke="#1C4CA4" stroke-width="12"/></g><text x="320" y="186" text-anchor="middle" class="st5">Phần Lan · 9 năm liền</text>
   ${[['Lòng tin',470,60,0],['Phúc lợi',470,110,.8],['Ít chênh lệch',470,160,1.6]].map(([t,x,y,d])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,K.grn)}</g>`).join('')}`,
  success:bg(K.wall,330)+`<path d="M320 110v210M250 330h140" stroke="${K.ink}" stroke-width="10" stroke-linecap="round"/><g class="a-swing" style="transform-origin:320px 120px"><path d="M150 120H490" stroke="${K.ink}" stroke-width="9" stroke-linecap="round"/><path d="M150 120l-50 90M150 120l50 90M490 120l-50 90M490 120l50 90" stroke="#4A5670" stroke-width="2.5"/><path d="M90 210h120a60 18 0 0 1 -120 0z" fill="${K.yel}"/><path d="M430 210h120a60 18 0 0 1 -120 0z" fill="${K.grn}"/>
   ${[0,1,2].map(i=>coin(125+i*25,196,11)).join('')}${heart(475,198,1.4)}${heart(505,196,1.4,K.ora)}</g><text x="150" y="270" text-anchor="middle" class="st5">Của cải</text><text x="490" y="270" text-anchor="middle" class="st5">Trưởng thành · đóng góp · an lạc</text>`
  };
  /* ideas per slide: [scene, Vietnamese idea (with .vt vocab), English collocation or ''] — the document's areas 2.1–2.6, in its order */
  const NB={
   n1a:[['purpose4','Trường học có 4 mục đích: kiến thức, tư duy, nghề nghiệp, công dân có trách nhiệm. Đề hay hỏi: nên ưu tiên cái nào?','the purpose of education'],
        ['mathBrain','<span class="vt" data-en="academic subjects">Môn học thuật</span> (toán, khoa học, văn, sử) rèn tư duy logic và khả năng tự học suốt đời','train logical thinking'],
        ['budget','<span class="vt" data-en="life skills">Kỹ năng sống</span>: quản lý tiền, giao tiếp, nấu ăn, sơ cứu giúp sống tự lập ngay','live independently']],
   n1b:[['rote','Chương trình nặng thi cử, <span class="vt" data-en="rote learning">học thuộc lòng</span>: nhắc lại được, nhưng lúng túng trước vấn đề thật','an exam-oriented curriculum'],
        ['critical','Ít rèn <span class="vt" data-en="critical thinking">tư duy phản biện</span>: không biết kiểm tra nguồn, dễ tin tin giả',''],
        ['project','Cân bằng: học thuật là nền, kỹ năng dạy qua dự án liên môn (Phần Lan) → <span class="vt" data-en="well-rounded individuals">con người phát triển toàn diện</span>','project-based learning']],
   n2a:[['gap','Cử nhân thất nghiệp, doanh nghiệp vẫn thiếu người: <span class="vt" data-en="skills gap">khoảng cách kỹ năng</span> → giảm <span class="vt" data-en="employability">khả năng có việc làm</span>',''],
        ['hotMajor','Vì sao? Học nặng lý thuyết, thiếu thực tập, chọn ngành theo phong trào','choose a major based on trends'],
        ['intern','Thực tập cùng doanh nghiệp: có <span class="vt" data-en="practical experience">kinh nghiệm thực tế</span> trước khi ra trường','work with employers']],
   n2b:[['twoRoads','<span class="vt" data-en="higher education">Đại học</span> không phải con đường duy nhất: <span class="vt" data-en="vocational training">học nghề</span> ngắn hơn, rẻ hơn, ra nghề ổn định',''],
        ['obsolete','Công nghệ đổi nhanh, kiến thức nhanh lỗi thời → phải <span class="vt" data-en="lifelong learning">học tập suốt đời</span>','keep learning new skills'],
        ['fee','Học phí đại học: nhà nước trả (cả xã hội được lợi) hay người học trả (người học hưởng trực tiếp)? Nối sang Chuyên đề 1','tuition fees']],
   n3a:[['aiTutor','AI dạy kèm 24/7: mỗi em học theo tốc độ riêng, có phản hồi ngay: <span class="vt" data-en="personalised learning">học tập cá nhân hóa</span>',''],
        ['farReach','<span class="vt" data-en="online learning">Học trực tuyến</span>: người ở vùng xa vẫn học được khóa học chất lượng','access to quality courses'],
        ['distract','Học online cần <span class="vt" data-en="self-discipline">tính tự giác</span>: game, tin nhắn, video luôn gọi mời','easily distracted']],
   n3b:[['noDevice','Không thiết bị, không mạng ổn định → bị bỏ lại: khoảng cách giàu nghèo trong giáo dục rộng thêm','widen the education gap'],
        ['teacherRole','Giáo viên làm điều máy khó thay: <span class="vt" data-en="motivate">tạo động lực</span>, giữ kỷ luật, dạy kỹ năng xã hội, nhận ra em đang buồn',''],
        ['blended','Hướng hợp lý: <span class="vt" data-en="blended learning">học kết hợp</span>: công nghệ hỗ trợ, giáo viên dẫn dắt','']],
   n4a:[['example','Trẻ học trung thực, tôn trọng, chăm chỉ chủ yếu bằng cách nhìn cha mẹ <span class="vt" data-en="set a good example">làm gương</span>',''],
        ['upbringing','<span class="vt" data-en="upbringing">Sự nuôi dạy</span> trong gia đình theo con lâu hơn bài giảng ở trường','shape children\'s values'],
        ['supervise','Giám sát giảm dần theo tuổi: trẻ nhỏ cần được bảo vệ, tuổi teen cần tự do để <span class="vt" data-en="independence">tự lập</span>','close supervision']],
   n4b:[['bubble','Cha mẹ <span class="vt" data-en="overprotective">bao bọc quá mức</span> → con thiếu kỹ năng tự giải quyết vấn đề','learn from their mistakes'],
        ['genGap','<span class="vt" data-en="generation gap">Khoảng cách thế hệ</span>: ông bà, cha mẹ khuyên "nghề ổn định mới tốt"',''],
        ['filter','Chọn lọc: giữ chăm chỉ, tiết kiệm, gắn kết gia đình; bỏ cái đã <span class="vt" data-en="outdated">lỗi thời</span> như định kiến về vai trò giới','']],
   n5a:[['twoWays','Hai cách: phạt nặng để người khác sợ (<span class="vt" data-en="deterrent">răn đe</span>), hay giáo dục, dạy nghề, hỗ trợ tâm lý (<span class="vt" data-en="rehabilitation">cải tạo</span>)',''],
        ['revolving','Ra tù khó xin việc, bị kỳ thị, quay về môi trường cũ → <span class="vt" data-en="reoffend">tái phạm</span>','a cycle of reoffending'],
        ['crowded','Nhà tù đông đúc: người phạm tội nhẹ có thể thành tội phạm chuyên nghiệp','overcrowded prisons']],
   n5b:[['norway','Na Uy: nhà tù dạy học, dạy nghề để <span class="vt" data-en="reintegrate into society">tái hòa nhập xã hội</span> → tỷ lệ tái phạm thuộc nhóm thấp nhất thế giới',''],
        ['service','Vi phạm nhẹ: <span class="vt" data-en="community service">lao động công ích</span> rẻ hơn ngồi tù, vẫn giữ được việc làm và gia đình',''],
        ['rootCause','Phòng từ gốc: có học, có việc thì ít lý do phạm tội. <span class="vt" data-en="juvenile delinquency">Tội phạm vị thành niên</span> thường gắn với bỏ học, thiếu quan tâm','']],
   n6a:[['ambition','<span class="vt" data-en="ambition">Tham vọng</span> tạo động lực đặt mục tiêu, cố gắng: có lợi cho cả xã hội','set ambitious goals'],
        ['race','Khi thành <span class="vt" data-en="cut-throat competition">cạnh tranh khốc liệt</span>: hy sinh sức khỏe, các mối quan hệ, cả đạo đức',''],
        ['examNight','VD: áp lực thi cử ở Hàn Quốc và các thành phố lớn ở Việt Nam: học thêm đến khuya','exam pressure']],
   n6b:[['diminish','Đủ nhu cầu cơ bản rồi, thêm tiền chỉ thêm rất ít hạnh phúc: <span class="vt" data-en="diminishing returns">lợi ích giảm dần</span>',''],
        ['compare','Hay so với người xung quanh: giàu tương đối quan trọng hơn giàu tuyệt đối','relative wealth'],
        ['finland','World Happiness Report 2026: Phần Lan đứng đầu năm thứ 9 liên tiếp (lòng tin, phúc lợi, ít chênh lệch); Việt Nam trong top 50: <span class="vt" data-en="life satisfaction">mức độ hài lòng</span> không chỉ do giàu',''],
        ['success','Thành công không chỉ là <span class="vt" data-en="material wealth">của cải vật chất</span>: còn là trưởng thành, đóng góp, <span class="vt" data-en="well-being">sức khỏe tinh thần</span>','measure success']]};
  /* where each caption grows from (scene point, 640×400) and which corner it sits in */
  const ANC={purpose4:[320,180],mathBrain:[190,190],budget:[300,250],rote:[200,240],critical:[390,200],project:[320,150],
   gap:[350,215],hotMajor:[155,200],intern:[320,190],twoRoads:[300,250],obsolete:[150,200],fee:[320,200],
   aiTutor:[320,250],farReach:[155,280],distract:[115,225],noDevice:[470,270],teacherRole:[420,250],blended:[490,190],
   example:[400,260],upbringing:[320,280],supervise:[470,110],bubble:[320,250],genGap:[320,260],filter:[320,220],
   twoWays:[320,220],revolving:[300,270],crowded:[330,280],norway:[190,240],service:[280,280],rootCause:[300,300],
   ambition:[360,230],race:[320,330],examNight:[260,220],diminish:[250,200],compare:[200,162],finland:[320,200],success:[320,200]};
  const ZONE={purpose4:'tc',mathBrain:'tl',budget:'tl',rote:'tl',critical:'tl',project:'tc',
   gap:'tl',hotMajor:'tl',intern:'tr',twoRoads:'tl',obsolete:'tl',fee:'tc',
   aiTutor:'tl',farReach:'tl',distract:'tl',noDevice:'tc',teacherRole:'tl',blended:'tr',
   example:'tc',upbringing:'tl',supervise:'tl',bubble:'tr',genGap:'tc',filter:'tl',
   twoWays:'tc',revolving:'tc',crowded:'tc',norway:'tl',service:'tl',rootCause:'tl',
   ambition:'tc',race:'tc',examNight:'tl',diminish:'tr',compare:'tl',finland:'tl',success:'tc'};
  /* full-screen scene (16:9 slice of the 640×400 drawing); on click the idea grows out of a point in the scene along a pointer line, like a caption on a short video */
  const AP=k=>{const [ax,ay]=ANC[k]||[320,200];return [ax/640*100,Math.max(4,Math.min(96,(ay-20)/360*100))]};

  const V=(vn,en)=>`<span class="vt" data-en="${en}">${vn}</span>`;
  /* file names spelled out so the offline export can inline them */
  const PF={classvn:'classvn.jpg',factoryvn:'factoryvn.jpg',gameclass:'gameclass.jpg',meovac:'meovac.jpg',kidphone:'kidphone.jpg'};
  const IM={classvn:[1280/724,'Một lớp học ở Việt Nam'],factoryvn:[1280/831,'Công nhân, kỹ thuật viên ở một nhà máy ô tô'],gameclass:[1200/630,'Giờ học online'],
   meovac:[4/3,'Trường THCS ở Mèo Vạc, Hà Giang'],kidphone:[1280/854,'Một cảnh rất quen trong nhiều gia đình']};
  /* scene -> [[photo, x%, y% on the photo, heading, explanation], ...] shown right after that scene's idea; every photo is used once */
  const RL={
   rote:[['classvn',50,60,'Học để thi','Chương trình GDPT 2018 chuyển từ truyền thụ kiến thức sang phát triển năng lực. Nhưng kỳ thi tốt nghiệp THPT, thi vào lớp 10 vẫn khiến nhiều học sinh học thêm, luyện đề, '+V('học thuộc','rote learning')+' để lấy điểm.']],
   twoRoads:[['factoryvn',40,70,'Nghề kỹ thuật thiếu người','Nhà máy ô tô, điện tử cần thợ điện, thợ hàn, kỹ thuật viên lành nghề. Vậy mà tâm lý "phải có bằng đại học" khiến nhiều gia đình vẫn ép con thi đại học.']],
   distract:[['gameclass',53,43,'Bật camera học, tay chơi game','Màn hình máy tính là lớp học online, còn trên tay là trận game. Giáo viên không nhìn thấy: học online đòi hỏi '+V('tính tự giác','self-discipline')+' rất cao.']],
   noDevice:[['meovac',50,45,'Thành phố và vùng núi','Năm 2020–2021, nhiều học sinh vùng núi phải leo đồi tìm sóng, nhiều nhà một chiếc điện thoại cho hai, ba con. Chương trình “Sóng và máy tính cho em” (2021) phải quyên góp máy tính cho học sinh.']],
   supervise:[['kidphone',55,35,'Bao nhiêu tuổi thì được tự do?','Ở trường, Thông tư 32/2020 chỉ cho học sinh dùng điện thoại trong giờ học khi giáo viên cho phép. Ở nhà, đặt giới hạn và nới dần là việc của cha mẹ.']]};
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
const ASP=[['ax4','Học thuật & kỹ năng sống','Học để làm gì?','t1','#4338CA'],['grad','Đại học & học nghề','Bằng cấp, việc làm','t2','#0E7490'],
  ['coder','Lớp học tương lai','AI, học online','t3','#8E3FB0'],['family','Gia đình','Nuôi dạy, thế hệ','t4','#C96A04'],
  ['jail','Tội phạm & cải tạo','Răn đe hay dạy nghề','t5','#B42318'],['happy','Tham vọng & hạnh phúc','Tiền, thành công','t6','#2F7D4F']];
const MORE=[['ax2','Việc làm'],['ax5','Sức khỏe'],['ax3','Môi trường']];
/* --- overview hub: six areas, three a side --- */
const ov=$('#sOver');
if(ov){const P=[[17,15],[17,45],[17,75],[83,15],[83,45],[83,75]];
  ov.innerHTML=`<div class="hdr"><h2>Giáo dục chạm tới những mảng nào?</h2></div><div class="hub h6">
   <svg class="hubln" viewBox="0 0 100 100" preserveAspectRatio="none">${P.map((p,i)=>`<line pathLength="1" data-s="${i+1}" x1="50" y1="46" x2="${p[0]}" y2="${p[1]}" style="--c:${ASP[i][4]}"/>`).join('')}
<line class="faint" data-s="7" x1="50" y1="56" x2="50" y2="86"/></svg>
   <div class="hubc"><span class="mg" data-mg="root"></span><b>Giáo dục</b></div>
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
 [['Môn học thuật rèn tư duy, tự học','Kỹ năng sống giúp tự lập ngay'],['Nặng thi cử, học thuộc lòng','Ít tư duy phản biện, sáng tạo'],'GDPT 2018: phát triển năng lực · áp lực thi vẫn lớn',['academic subjects','life skills','rote learning','critical thinking']],
 [['Học nghề: ngắn, rẻ, ra nghề ổn định','Thực tập → kinh nghiệm thực tế'],['Khoảng cách kỹ năng, cử nhân thất nghiệp','Kiến thức nhanh lỗi thời'],'Nhà máy thiếu thợ lành nghề, kỹ thuật viên',['vocational training','skills gap','employability','lifelong learning']],
 [['Học theo tốc độ riêng, phản hồi ngay','Vùng xa học được khóa học tốt'],['Dễ mất tập trung, thiếu tự giác','Nhà nghèo không thiết bị, không mạng'],'Học online 2020–2021 · “Sóng và máy tính cho em”',['online learning','personalised learning','blended learning','self-discipline']],
 [['Cha mẹ làm gương: giá trị theo con lâu dài','Tuổi teen được tự do → tự lập'],['Bao bọc quá mức → thiếu kỹ năng','Quan niệm lỗi thời về nghề, giới'],'Điện thoại: trường có quy định, ở nhà do cha mẹ',['upbringing','set a good example','overprotective','generation gap']],
 [['Cải tạo, dạy nghề → tái hòa nhập','Lao động công ích: rẻ, giữ việc, giữ gia đình'],['Ra tù khó xin việc, bị kỳ thị → tái phạm','Nhà tù đông → thành tội phạm chuyên nghiệp'],'Na Uy: tái phạm thuộc nhóm thấp nhất thế giới',['rehabilitation','reoffend','deterrent','community service']],
 [['Tham vọng tạo động lực, cố gắng','Thành công: trưởng thành, đóng góp'],['Cạnh tranh khốc liệt: mất sức khỏe, quan hệ','Thêm tiền, thêm rất ít hạnh phúc'],'Phần Lan đứng đầu 9 năm · Việt Nam trong top 50',['ambition','cut-throat competition','diminishing returns','life satisfaction']]];
const sm=$('#sSum');
if(sm){sm.dataset.steps=6;
  sm.innerHTML=`<div class="hdr"><h2>Tổng hợp kiến thức nền</h2></div><div class="sumg s6">${SUM.map((c,i)=>`<div class="sumc" data-s="${i+1}" style="--c:${ASP[i][4]}">
   <div class="sumh"><span class="mg" data-mg="${ASP[i][0]}"></span><b>${ASP[i][1]}</b></div>
   <div class="sumr g"><em>Mặt tốt</em><ul>${c[0].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr r"><em>Vấn đề</em><ul>${c[1].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr v"><em>Ví dụ thật</em><p>${c[2]}</p></div>
   <div class="sumv">${c[3].map(k=>{const v=VM[k];return v?`<span class="vt" data-en="${v[1]}">${v[2]}</span>`:''}).join('')}</div></div>`).join('')}</div>`;
  STEP.sSum=(s,n)=>{n===6?SFX.chime():n?SFX.pop(n):SFX.tick()}}
})();

/* ================= the topic's own frame: "giáo dục là gốc" (document section 1): many social problems trace back to education; every prompt turns on 3 questions ================= */
(()=>{const f=$('#sFrame');if(!f)return;
 const Q=[['Học để làm gì?','Kiến thức hàn lâm (tư duy, đại học) hay kỹ năng thực tế (việc làm, tự lập)?',['Thiếu điều này thì người học gặp hậu quả gì?','10 năm nữa điều này còn dùng được không?']],
  ['Ai dạy, dạy ở đâu?','Nhà trường, gia đình, xã hội hay chính người học?',['Nơi này không dạy thì ai dạy, có dạy được không?','Học từ sách hay phải làm thật mới hiểu?','Dạy lúc nào hiệu quả nhất?']],
  ['Thế nào là sống tốt?','Tham vọng, tiền bạc, hạnh phúc, các mối quan hệ: cái nào là mục đích, cái nào là phương tiện?',['Cái này là mục đích hay chỉ là phương tiện?','Cả xã hội được gì nếu mỗi người đều có nó?']]];
 const LF=[['Tội phạm',120,70],['Thất nghiệp',300,40],['Sức khỏe',480,70],['Môi trường',300,140]];
 f.dataset.steps=5;
 f.innerHTML=`<div class="hdr"><h2>Khung tư duy trục 4 · Giáo dục là gốc</h2></div>
 <div class="grw">
  <div class="grt" data-s="1"><svg viewBox="0 0 600 420" aria-hidden="true">
    <path d="M300 400V200M300 250L150 120M300 230L450 120M300 210L300 110" stroke="#8A5A34" stroke-width="16" stroke-linecap="round" fill="none"/>
    ${LF.map(([t,x,y],i)=>`<g class="grleaf" style="animation-delay:${i*.25}s"><ellipse cx="${x}" cy="${y}" rx="${t.length*7+22}" ry="30" fill="#E8F3EC" stroke="#2F7D4F" stroke-width="4"/><text x="${x}" y="${y+7}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}
    <path d="M40 330H560" stroke="#1B1A33" stroke-width="4"/>
    <g class="grroot"><path d="M300 330v70M300 345l-90 50M300 345l90 50M300 338l-170 30M300 338l170 30" stroke="#C96A04" stroke-width="9" stroke-linecap="round" fill="none"/></g>
    <rect x="215" y="350" width="170" height="44" rx="12" fill="#4338CA"/><text x="300" y="379" text-anchor="middle" class="st2 w">Giáo dục</text></svg>
   <p class="grcap">Truy đến cùng, nhiều vấn đề xã hội đều về <b>giáo dục</b>.</p></div>
  <div class="grq">${Q.map((q,i)=>`<div class="grc" data-s="${i+2}"><span class="grn">${i+1}</span><div><b>${q[0]}</b><p>${q[1]}</p><div class="grf"><i>Hỏi tiếp</i>${q[2].map(x=>`<span>${x}</span>`).join('')}</div></div></div>`).join('')}
   <p class="grend" data-s="5">Trả lời thuyết phục thường là <b>cân bằng</b>: không bỏ hẳn bên nào, mà chỉ ra mỗi bên hợp với <b>giai đoạn</b> hoặc <b>đối tượng</b> nào.</p></div>
 </div>`;
 STEP.sFrame=(s,n)=>{n===5?SFX.chime():n===1?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}})();

/* worked example (document section 1): each question, one follow-up, ending in the Super Idea it leads to */
(()=>{const f=$('#sFrameEx');if(!f)return;
 const C=[['Câu 1 · Học để làm gì?','Tự quản lý tiền','Thiếu thì sao?','Vay nợ tiêu dùng, bị lừa đầu tư dù điểm cao','21','Holistic Development'],
          ['Câu 1 · Học để làm gì?','Công cụ tài chính đổi liên tục','10 năm nữa còn dùng được không?','Phải biết tự cập nhật','23','Lifelong Learning and Adaptability'],
          ['Câu 2 · Ai dạy, ở đâu?','Học từ sách có đủ không?','Làm thật thì sao?','Tự lập ngân sách tháng, mô phỏng mua sắm mới nhớ','22','Experiential Learning'],
          ['Câu 2 · Ai dạy, ở đâu?','Dạy lúc nào?','Sớm hay muộn?','Càng sớm càng thành thói quen tiết kiệm','24','Early Intervention and Habit Formation'],
          ['Câu 2 · Ai dạy, ở đâu?','Gia đình không dạy được?','Ai thiệt nhất?','Con nhà khó khăn không ai dạy → trường phải dạy','4','Equality of Opportunity · trục 1'],
          ['Câu 3 · Sống tốt','Mỗi người biết quản lý tiền','Cả xã hội được gì?','Ít nợ xấu, kinh tế ổn định hơn','19','Human Capital Development']];
 f.dataset.steps=13;
 f.innerHTML=`<div class="hdr"><h2>Giáo dục là gốc · ví dụ có đường đi</h2></div>
 <div class="fx2"><div class="fxp"><span class="mg" data-mg="happy"></span><p><span class="lab">Đề</span>Trường học có nên dạy kỹ năng quản lý tài chính không?</p></div>
  <div class="fxg g6">${C.map((c,i)=>`<div class="fxc" data-s="${i*2+1}"><em>${c[0]}</em><b class="fxraw">${c[1]}</b>
    <p class="fxq"><i>Hỏi tiếp</i>${c[2]}</p><div class="fxa" data-s="${i*2+2}"><span>→ ${c[3]}</span><span class="si"><i>${c[4]}</i>${c[5]}</span></div></div>`).join('')}</div>
  <p class="fxend" data-s="13"><b>Kết luận cân bằng:</b> trường nên dạy, vì đây là nơi duy nhất mọi trẻ đều được học; nhưng dạy qua thực hành, từ sớm, và kèm gia đình làm gương.</p></div>`;
 STEP.sFrameEx=(s,n)=>{n===13?SFX.chime():n%2===0&&n?SFX.ding():n?SFX.pop(3):SFX.tick()}})();

/* ================= Tự chốt Super Ideas (document 2.8): example → why (A → B → C) → still true elsewhere? → name; one example per step, click a box to reveal ================= */
(()=>{const s=$('#sSuper');if(!s)return;
 const R=[['Nước có nhiều kỹ sư giỏi phát triển được ngành công nghệ cao','Đại học & học nghề',['Đầu tư cho giáo dục','Kiến thức, kỹ năng tốt hơn','Năng suất lao động cao hơn','Kinh tế cạnh tranh hơn'],'19','Human Capital Development','Phát triển vốn con người','đại học miễn phí, môn khoa học, học nghề, chi tiêu công, tăng trưởng kinh tế'],
  ['Học sinh biết kiểm tra nguồn ít bị lừa bởi tin giả','Học thuật & kỹ năng sống',['Tiếp cận nhiều nguồn tin','Đánh giá bằng chứng','Tự phán đoán','Quyết định sáng suốt'],'20','Critical Thinking and Independent Learning','Tư duy phản biện và học tập độc lập','AI trong giáo dục, Internet, chương trình học, thi cử, tin giả'],
  ['Học sinh điểm cao nhưng không biết làm việc nhóm vẫn khó thành công','Học thuật & kỹ năng sống',['Trải nghiệm học đa dạng','Phát triển trí tuệ, cảm xúc, xã hội','Thích nghi tốt hơn','Thành công lâu dài'],'21','Holistic Development','Phát triển toàn diện','nghệ thuật, thể dục, ngoại khóa, làm việc nhóm, áp lực học tập'],
  ['Sinh viên đi thực tập hiểu công việc thật hơn sinh viên chỉ học sách','Đại học & học nghề',['Tiếp xúc thực tế','Áp dụng lý thuyết','Hiểu sâu hơn','Kỹ năng dùng được ở nhiều nơi'],'22','Experiential Learning','Học qua trải nghiệm','gap year, thực tập, học nghề, tham quan, du học'],
  ['Người lao động học thêm kỹ năng số để không bị máy thay thế','Đại học & học nghề',['Xã hội, công nghệ đổi nhanh','Kỹ năng lỗi thời','Học liên tục','Giữ được việc làm lâu dài'],'23','Lifelong Learning and Adaptability','Học tập suốt đời và khả năng thích nghi','AI, thất nghiệp, giáo dục người lớn, nghỉ hưu, đổi nghề'],
  ['Trẻ được cha mẹ làm gương từ nhỏ giữ thói quen tốt khi lớn','Gia đình',['Tiếp xúc sớm','Lặp lại nhiều lần','Giá trị thành của mình','Thay đổi hành vi lâu dài'],'24','Early Intervention and Habit Formation','Can thiệp sớm và hình thành thói quen','nuôi dạy con, giáo dục môi trường, tài chính, lối sống lành mạnh, tội phạm vị thành niên']];
 s.dataset.steps=R.length+1;
 s.innerHTML=`<div class="hdr"><h2>Tự chốt Super Ideas</h2><ol class="sp3"><li><i>1</i>Chọn ví dụ</li><li><i>2</i>Hỏi vì sao: A → B → C</li><li><i>3</i>Còn đúng ở đâu? Đặt tên</li></ol></div>
 <div class="one spw">${R.map((r,i)=>`<div class="spr" data-o="${i+1}">
   <div class="spx"><span class="lab">Kiến thức nền · ${r[1]}</span><p>${r[0]}</p></div>
   <div class="spcol"><div class="spb" tabindex="0"><span class="lab">Vì sao? Cơ chế</span><div class="spa spch">${r[2].map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('')}</div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Super Idea</span><div class="spa"><b class="spn"><i>${r[3]}</i>${r[4]}</b><span class="spvn">${r[5]}</span></div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Dùng cho đề nào khác?</span><div class="spa"><p>${r[6]}</p></div><p class="spph">?</p></div></div></div>`).join('')}
  <div class="spr" data-o="${R.length+1}"><div class="spsum">${R.map(r=>`<span class="spn"><i>${r[3]}</i>${r[4]}</span>`).join('')}</div>
   <p class="spre"><b>Dùng lại từ chuyên đề khác:</b> 4 Equality of Opportunity và 5 Prevention over Remediation (Chuyên đề 1) cho đề học phí, tội phạm · 10 Financial Security (Chuyên đề 2) cho đề tiền và hạnh phúc · 12 Autonomy (Chuyên đề 2) cho đề nuôi dạy con, chọn ngành.</p>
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
  <div class="rbs" data-s="2"><span class="lab">Câu mẫu · Hội phụ huynh đáp Hiệu trưởng trường chuyên</span><p><span class="cp"><b>Critics may argue that</b> life skills should be taught at home rather than at school.</span> <span class="rp"><b>However,</b> many parents work long hours and lack the time or knowledge to do so, which means that schools are the only place where every child can acquire these skills.</span></p></div>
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
 A:{look:[['Education',[4,19,20,21,22,23,24]],['Employment',[7,8,10,12,19,23]],['Family & Children',[7,11,12,21,24,29]]],pick:[20,21,22],
  r:[{n:20,name:'Critical Thinking and Independent Learning',vn:'Tư duy phản biện, học tập độc lập',from:'Chuyên đề 4',use:'Thân bài 1 · quan điểm 1',side:'cp',
      gen:['Tiếp cận nhiều nguồn','Đánh giá bằng chứng','Tự phán đoán','Quyết định sáng suốt'],
      de:['Giải toán, phân tích thơ','Suy luận từng bước, tự học','Đại học, nghề chuyên môn cần','Tự học thứ mới suốt đời'],
      kn:'Mảng 2.1: môn học thuật rèn tư duy logic và khả năng tự học, giúp học được thứ mới suốt đời; là nền cho đại học và các ngành kỹ thuật cao.',v:['academic subjects','critical thinking','higher education']},
     {n:21,name:'Holistic Development',vn:'Phát triển toàn diện',from:'Chuyên đề 4',use:'Thân bài 2 · quan điểm 2',side:'rp',
      gen:['Trải nghiệm học đa dạng','Phát triển trí tuệ, cảm xúc, xã hội','Thích nghi tốt hơn','Thành công lâu dài'],
      de:['Chỉ học để thi','Điểm cao, không biết lập ngân sách, làm nhóm','Nợ nần; khó có, khó giữ việc','Chưa sẵn sàng cho đời thật'],
      kn:'Mảng 2.1–2.2: chương trình nặng thi cử, học vẹt; khoảng cách kỹ năng làm giảm khả năng có việc làm.',v:['life skills','rote learning','skills gap','employability']},
     {n:22,name:'Experiential Learning',vn:'Học qua trải nghiệm',from:'Chuyên đề 4',use:'Kết bài · giải pháp',side:'rp',
      gen:['Tiếp xúc thực tế','Áp dụng lý thuyết','Hiểu sâu hơn','Kỹ năng dùng được nhiều nơi'],
      de:['Lập ngân sách thật trong dự án toán','Dùng phần trăm, lãi suất','Nhớ lâu, hiểu vì sao học','Vừa vững học thuật vừa có kỹ năng'],
      kn:'Mảng 2.1: Phần Lan dạy theo chủ đề liên môn; kỹ năng được dạy qua cách học, không nhất thiết là môn riêng.',v:['curriculum','well-rounded individuals']}]},
 B:{look:[['Crime & Punishment',[3,4,5,10,18,24]],['Education',[4,19,20,21,22,23,24]],['Employment',[7,8,10,12,19,23]]],pick:[10,22,5],
  r:[{n:10,name:'Financial Security and Psychological Well-being',vn:'An toàn tài chính và sức khỏe tinh thần',from:'Chuyên đề 2',use:'Thân bài 1 · nguyên nhân',side:'cp',
      gen:['Thu nhập bấp bênh','Căng thẳng kéo dài','Chỉ lo trước mắt','Chất lượng sống giảm'],
      de:['Có tiền án, không ai thuê','Không thu nhập, bị kỳ thị','Quay về bạn cũ','Phạm tội lại để kiếm tiền'],
      kn:'Mảng 2.5: người ra tù khó xin việc, bị kỳ thị, quay lại môi trường cũ; nhà tù đông đúc biến người phạm tội nhẹ thành tội phạm chuyên nghiệp.',v:['reoffend','reintegrate into society']},
     {n:22,name:'Experiential Learning',vn:'Học qua trải nghiệm',from:'Chuyên đề 4',use:'Thân bài 2 · giải pháp chính',side:'rp',
      gen:['Tiếp xúc thực tế','Áp dụng lý thuyết','Hiểu sâu hơn','Kỹ năng dùng được nhiều nơi'],
      de:['Học nghề mộc, nấu ăn, điện trong tù','Có tay nghề thật','Doanh nghiệp chịu thuê','Có việc, có đồng nghiệp tử tế'],
      kn:'Mảng 2.5: Na Uy: nhà tù tập trung vào học tập, dạy nghề, chuẩn bị cho cuộc sống sau khi ra tù; tỷ lệ tái phạm thuộc nhóm thấp nhất thế giới.',v:['rehabilitation','practical experience']},
     {n:5,name:'Prevention over Remediation',vn:'Phòng ngừa hơn khắc phục',from:'Chuyên đề 1',use:'Thân bài 2 câu cuối + kết bài',side:'rp',
      gen:['Can thiệp sớm','Giảm rủi ro sau này','Bớt chi phí khắc phục','Tiết kiệm lâu dài'],
      de:['Dạy nghề; công ích cho tội nhẹ','Ít người tái phạm','Ít phải xử, giam lại','Rẻ hơn xây thêm nhà tù'],
      kn:'Mảng 2.5: lao động công ích rẻ hơn ngồi tù, vẫn giữ được việc làm và gia đình; giáo dục, việc làm ổn định là phòng ngừa từ gốc.',v:['community service','deterrent']}]},
 C:{look:[['Employment',[7,8,10,12,19,23]],['Family & Children',[7,11,12,21,24,29]],['Consumerism',[3,9,13,16,17]]],pick:[10,7,11],
  r:[{n:10,name:'Financial Security and Psychological Well-being',vn:'An toàn tài chính và sức khỏe tinh thần',from:'Chuyên đề 2',use:'Thân bài 1 · phản đề → phản bác',side:'cp',
      gen:['Thu nhập bấp bênh','Căng thẳng kéo dài','Chất lượng sống giảm'],
      de:['Nhà nghèo: lo tiền nhà, viện phí','Thêm tiền → bớt lo','Nhưng đa số đã đủ: thêm rất ít vui'],
      kn:'Mảng 2.6: đủ nhu cầu cơ bản rồi thì thêm tiền làm tăng hạnh phúc rất ít: lợi ích cận biên giảm dần.',v:['diminishing returns','material wealth']},
     {n:7,name:'Work-life Balance',vn:'Cân bằng công việc – cuộc sống',from:'Chuyên đề 2',use:'Thân bài 2 · lập luận chính',side:'rp',
      gen:['Làm quá sức','Kiệt sức','Mất thời gian cho gia đình','Kém hài lòng'],
      de:['Ai cũng giàu thêm, không ai thấy giàu','Làm thêm giờ để theo kịp','Ít thời gian gia đình, sức khỏe','Hài lòng không tăng'],
      kn:'Mảng 2.6: con người hay so sánh nên giàu tương đối quan trọng hơn giàu tuyệt đối; tham vọng thành cạnh tranh khốc liệt thì hy sinh sức khỏe, các mối quan hệ.',v:['cut-throat competition','well-being']},
     {n:11,name:'Social Connectedness',vn:'Gắn kết xã hội',from:'Chuyên đề 5',use:'Kết bài · ví dụ',side:'rp',
      gen:['Gặp gỡ, tin nhau','Quan hệ bền chặt','Hài lòng hơn'],
      de:['Phần Lan: lòng tin xã hội cao','Phúc lợi tốt, ít chênh lệch','Đứng đầu 9 năm liền dù không giàu nhất'],
      kn:'Mảng 2.6: World Happiness Report 2026: Phần Lan đứng đầu năm thứ 9 liên tiếp; Việt Nam trong top 50, cao hơn Nhật Bản, Hàn Quốc.',v:['life satisfaction','well-being']}]}};
$$('.slide.psi').forEach(s=>{const D=SI[s.dataset.w],R=D.r;s.dataset.steps=1+R.length*2;
  const ch=a=>a.map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('');
  const borrowed=D.pick.filter(p=>!D.look.some(l=>l[1].includes(p)));
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="siw">
   <div class="silook" data-s="1"><span class="lab">Tra ma trận chủ đề × Super Ideas · chọn 2–3</span>${D.look.map(l=>`<span class="sirow"><b>${l[0]}</b>${l[1].map(n=>`<i class="${D.pick.includes(n)?'pk':''}">${n}</i>`).join('')}</span>`).join('')}</div>
   <div class="sihd"><span>Super Idea · dùng ở đâu</span><span>③ Cơ chế A → B → C, rồi kể lại bằng ví dụ của đề</span><span>④ Kiến thức nền làm ý cụ thể</span></div>
   ${R.map((r,i)=>`<div class="sir" data-s="${2+i*2}">
     <div class="sic ${r.side}"><span class="si"><i>${r.n}</i>${r.name}</span><em>${r.vn}${r.from!=='Chuyên đề 4'?' · mượn '+r.from:''}</em><b class="siuse">${r.use}</b></div>
     <div class="sim"><div class="sigen"><em>Cơ chế</em>${ch(r.gen)}</div><div class="sde"><em>Vào đề</em>${ch(r.de)}</div></div>
     <div class="sikn" data-s="${3+i*2}"><p>${r.kn}</p><div class="sivb">${r.v.map(w=>`<span class="vb">${w}</span>`).join('')}</div></div></div>`).join('')}
  </div>`;
  STEP[s.id]=(s,n)=>{const kn=n>=3&&n%2===1;$$('.wsb span',s).forEach((x,i)=>{x.classList.toggle('cur',i===(kn?3:2));x.classList.toggle('dn',i<(kn?3:2))});
    n===+s.dataset.steps?SFX.chime():kn?SFX.ding():n?SFX.pop(n+1):SFX.tick()}});

/* a small Super Idea chip used in the outline, guided writing and sample essay */
const SIN={};Object.values(SI).forEach(d=>d.r.forEach(r=>SIN[r.n]=r.name));
const sic=n=>`<span class="si sm" title="${SIN[n]||''}"><i>${n}</i>${SIN[n]||''}</span>`;

/* guided writing = the body paragraph of the sample essay, one sentence per click (prompt 1: view 2, the document's model paragraph in linear order · prompt 2: the solutions) */
const WR={
 A:{tree:'Thân bài 2 · quan điểm 2: kỹ năng thực tế',mg:'happy',S:[
  ['P · Luận điểm','br','Phía 2: trường nên dành thêm giờ cho kỹ năng sống','On the other hand, many people argue that schools should …','On the other hand, many people argue that schools should spend more time on <span class="vb">life skills</span> such as managing money and communicating with others.'],
  ['E · Giải thích','q1','Thực tế: điểm cao nhưng không biết lập ngân sách, làm nhóm','In reality, a large number of young people leave school with … but without …','In reality, a large number of young people leave school with good grades but without knowing how to plan a budget or work in a team.',21],
  ['E · Nhánh 1','q2','Thiếu kiến thức tài chính → nợ nần → trường dạy thì tránh được','Without basic financial knowledge, many of them …, which is why …','Without basic financial knowledge, many of them soon fall into debt, which is why teaching financial management at school could protect young adults.',21],
  ['E · Nhánh 2 · nặng hơn','q3','Thiếu làm nhóm, giao tiếp → khoảng cách kỹ năng → khó có việc','More seriously, weak … create a skills gap that …, because …','<b>More seriously,</b> weak teamwork and communication skills create a <span class="vb">skills gap</span> that reduces their <span class="vb">employability</span>, because employers value communication as much as knowledge.',21],
  ['R · Hệ quả','ck','Chương trình học vẹt không chuẩn bị cho đời thật','From this perspective, an exam-oriented curriculum that … fails to …','From this perspective, an exam-oriented <span class="vb">curriculum</span> that relies on <span class="vb">rote learning</span> fails to prepare students for real life.']]},
 B:{tree:'Thân bài 2 · giải pháp, khớp từng nguyên nhân',mg:'jail',S:[
  ['P · Luận điểm','br','Giải pháp hiệu quả nhất: biến thời gian ngồi tù thành cải tạo','The most effective solution is to turn …','The most effective solution is to turn prison time into a period of <span class="vb">rehabilitation</span>.'],
  ['E · Giải thích','q1','Học nghề trong tù → ra tù có kỹ năng doanh nghiệp cần','If prisoners …, they leave prison with …','If prisoners take courses and learn a trade such as carpentry, cooking or electrical work, they leave prison with skills that employers actually need.',22],
  ['E · Hệ quả','q2','Dễ được thuê → có thu nhập, có đồng nghiệp tử tế thay bạn cũ','This practical experience makes them …, and a stable job not only … but also …','This <span class="vb">practical experience</span> makes them far easier to employ, and a stable job not only gives them an income but also surrounds them with law-abiding colleagues instead of their old criminal friends.',22],
  ['E · Ví dụ','q3','Na Uy: tái phạm thuộc nhóm thấp nhất thế giới','This approach works in practice: Norway, whose prisons …, has …','This approach works in practice: Norway, whose prisons focus on education and job training, has one of the lowest reoffending rates in the world.'],
  ['R · Thêm giải pháp','ck','Tội nhẹ: lao động công ích thay án tù ngắn','In addition, for minor offences, … should replace …, because …','<b>In addition,</b> for minor offences, <span class="vb">community service</span> should replace short prison sentences, because it allows offenders to keep their jobs and families while keeping them away from more experienced criminals.',5]]}};
$$('.wslide').forEach(s=>{const D=WR[s.dataset.w],S=D.S,E=S.length;s.dataset.steps=E;
  $('.wplan',s).innerHTML=`<div class="wtree"><span class="mg" data-mg="${D.mg}"></span><b>${D.tree}</b></div><ol class="wlist">${S.map(x=>`<li><span class="wsrc ${x[1]}">${x[0]}${x[5]?`<i class="sin" title="${SIN[x[5]]}">${x[5]}</i>`:''}</span><span class="wleaf">${esc(x[2])}</span></li>`).join('')}</ol>`;
  $('.wmain',s).innerHTML=S.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${S.length}</span><div class="wfrom"><span class="wsrc ${x[1]}">${x[0]}</span>${x[5]?sic(x[5]):''}<span class="wleaf">${esc(x[2])}</span></div><p class="hnt">${x[3]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[4]}</p></div>`).join('')+
   `<div class="ws all" data-k="${S.length}"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${S.map((x,i)=>D.rebut?`<span class="${x[1]==='ph'?'cp':'rp'}">${x[4]}</span>`:x[4]).join(' ')}</p></div></div></div>`;
  STEP[s.id]=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
    s.classList.toggle('full',n===E);if(n===E)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===E?SFX.chime():SFX.pop(n+1)}});
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});

const SAMP={"A": ["Some people believe that schools should concentrate on academic subjects, while others argue that practical skills such as managing money and communicating are more valuable. In my view, academic subjects should remain the foundation of school education, but practical skills need to be built into them rather than left out of the timetable.", "Those who support an academic focus argue that subjects such as maths, science and literature train the mind. Solving a maths problem or analysing a poem requires students to reason step by step and to study on their own, and this kind of <span class=\"vb\">critical thinking</span> is exactly what universities and professional careers such as engineering or medicine demand. <b>More importantly,</b> a mind trained in this way keeps learning long after school, so students with a strong grounding in <span class=\"vb\">academic subjects</span> can pick up new skills, from new software to a new language, much more easily throughout their lives.", "On the other hand, many people argue that schools should spend more time on <span class=\"vb\">life skills</span> such as managing money and communicating with others. In reality, a large number of young people leave school with good grades but without knowing how to plan a budget or work in a team. Without basic financial knowledge, many of them soon fall into debt, which is why teaching financial management at school could protect young adults. <b>More seriously,</b> weak teamwork and communication skills create a <span class=\"vb\">skills gap</span> that reduces their <span class=\"vb\">employability</span>, because employers value communication as much as knowledge. From this perspective, an exam-oriented <span class=\"vb\">curriculum</span> that relies on <span class=\"vb\">rote learning</span> fails to prepare students for real life.", "<b>In conclusion,</b> academic subjects give students the thinking skills they need for further study and for a lifetime of learning, while practical skills help them to manage money and work with others. I believe the best solution is not to cut academic lessons but to teach practical skills through them, for example by asking students to plan a real monthly budget in a maths project or to present a science project in groups, so that young people leave school both knowledgeable and ready for adult life."], "B": ["In many countries, a large proportion of people who leave prison soon commit another crime. This essay will argue that reoffending is mainly caused by the difficulty ex-prisoners face in finding work and being accepted by society, and that prisons should therefore focus on education and job training, while minor offenders should be given alternative punishments.", "The main reason for this problem is that ex-prisoners struggle to rebuild a normal life. Because they have a criminal record and often lack useful skills, most employers refuse to hire them, so they are left without a stable income. <b>At the same time,</b> many of them are rejected by neighbours and even relatives, which pushes them back to the only people who still accept them: their old criminal friends. In this environment, committing another crime becomes the easiest way to earn money, and the cycle of reoffending begins again. This situation is made worse when minor offenders are sent to overcrowded prisons, where they learn new criminal skills from more experienced inmates.", "The most effective solution is to turn prison time into a period of <span class=\"vb\">rehabilitation</span>. If prisoners take courses and learn a trade such as carpentry, cooking or electrical work, they leave prison with skills that employers actually need. This <span class=\"vb\">practical experience</span> makes them far easier to employ, and a stable job not only gives them an income but also surrounds them with law-abiding colleagues instead of their old criminal friends. This approach works in practice: Norway, whose prisons focus on education and job training, has one of the lowest reoffending rates in the world. <b>In addition,</b> for minor offences, <span class=\"vb\">community service</span> should replace short prison sentences, because it allows offenders to keep their jobs and families while keeping them away from more experienced criminals.", "<b>In conclusion,</b> many offenders commit further crimes because they cannot find work, are rejected by society and return to their old environment. Education and job training in prison, together with community service for minor offences, would help them to <span class=\"vb\">reintegrate into society</span>, and in the long run this is far cheaper than sending the same people to prison again and again."], "C": ["It is often assumed that a richer country is a happier one. However, I largely agree that once a nation is already wealthy, further economic growth does little to make its citizens more satisfied with their lives, because at that stage their happiness depends far more on time, health and relationships than on money.", "<span class=\"cp\"><b>Admittedly,</b> extra wealth can still improve some people's lives. Even in rich countries, poorer families may struggle to pay their rent or medical bills, and for them a higher income brings real security and less stress.</span> <span class=\"rp\"><b>However,</b> this benefit applies mainly to people whose basic needs are not yet met, and in a wealthy nation they are a minority. For most citizens, these needs are already secure, so additional income has <span class=\"vb\">diminishing returns</span>: a second car or a bigger television adds far less happiness than their first stable salary did.</span>", "The main reason why extra wealth fails to raise satisfaction is that people judge their income by comparing it with other people's. When the whole country becomes richer, their neighbours and colleagues also earn more, so nobody feels much better off than before. To keep up with those around them, many people then work even longer hours, which leaves them less time for their families, their friends and their own health. <b>As a result,</b> the very things that contribute most to <span class=\"vb\">life satisfaction</span> are sacrificed in the pursuit of <span class=\"vb\">material wealth</span>.", "<b>In conclusion,</b> although additional wealth can help the poorest citizens of a rich country, it adds little to the satisfaction of the majority, whose happiness depends more on relationships, health and free time. This is why Finland, which is far from the richest country in the world, was ranked the happiest nation in the World Happiness Report for the ninth year in a row in 2026, largely thanks to high social trust and a small gap between rich and poor."]};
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
 A:{en:'Some people believe that <span class="pk dt">schools</span> should focus on <span class="pk pv">academic subjects</span>, while others think <span class="pk pv">practical skills like financial management and communication</span> are more important. <span class="pk db">Discuss both views and give your opinion.</span>',
  c:[['dt','Đối tượng','schools (and the students they teach)','Trường nên dạy gì; học sinh là bên chịu tác động.','Viết sang đại học, học thêm, tự học ở nhà là lệch đối tượng.'],
     ['pv','Phạm vi','academic subjects vs practical skills','Kỹ năng thực tế ở đây cụ thể là quản lý tài chính và giao tiếp.','Nấu ăn, thể thao, nghệ thuật: chỉ dùng nếu nối về ý chính.'],
     ['db','Dạng bài','Discuss both views + opinion','Mỗi thân bài một quan điểm; ý kiến riêng ở mở bài và kết bài.','Chỉ bàn một phía, hoặc quên nêu quan điểm của mình.']]},
 B:{en:'Many <span class="pk dt">offenders</span> <span class="pk pv">commit more crimes after serving the first punishment</span>. <span class="pk db">Why is this happening, and what measures can be taken to tackle this problem?</span>',
  c:[['dt','Đối tượng','offenders who have already been punished','Người đã chịu hình phạt lần đầu; mọi ý quay về họ.','Viết vì sao người ta phạm tội lần đầu là lệch đối tượng.'],
     ['pv','Phạm vi','reoffending after the first punishment','Chỉ chuyện tái phạm: vì sao, và làm gì để giảm.','Án tử hình, cảnh sát tuần tra: ngoài phạm vi.'],
     ['db','Dạng bài','Causes – Solutions (2 câu hỏi)','Trả lời đủ cả hai; mỗi giải pháp khớp với một nguyên nhân đã nêu.','Giải pháp không gỡ nguyên nhân nào ở thân bài 1.']]},
 C:{en:'Some experts believe that when <span class="pk dt">a country</span> is <span class="pk pv">already rich</span>, any <span class="pk pv">additional increase in economic wealth</span> does not make <span class="pk dt">its citizens</span> any more <span class="pk pv">satisfied</span>. <span class="pk db">To what extent do you agree or disagree?</span>',
  c:[['dt','Đối tượng','citizens of an already rich country','Người dân nước đã giàu, không phải nước nghèo.','Viết về nước đang phát triển là đổi đối tượng.'],
     ['pv','Phạm vi','additional wealth → satisfaction','Phần tiền thêm, và mức hài lòng với cuộc sống.','Bàn "tiền có quan trọng không" nói chung là lệch phạm vi.'],
     ['db','Dạng bài','Agree / Disagree · to what extent','Nói rõ mức đồng ý (largely agree) và giữ nguyên đến kết bài.','Mở bài đồng ý, thân bài toàn ý phản đối.']]}};
const TRUC={
 A:['Trục 4 · mục đích giáo dục','Vấn đề thật: trường học để làm gì. Mượn thêm trục 1 (gia đình không dạy được thì trường phải dạy: bình đẳng cơ hội).','Thấy "financial management" mà viết về ngân hàng, kinh tế.'],
 B:['Trục 4 · tội phạm và cải tạo','Vấn đề thật: vì sao hình phạt không đổi được người. Mượn thêm trục 2 (việc làm, thu nhập) và trục 1 (chi phí nhà tù, phòng ngừa).','Thấy "crimes" mà chỉ đòi phạt nặng hơn.'],
 C:['Trục 4 · tiền bạc và hạnh phúc','Vấn đề thật: thế nào là sống tốt. Mượn thêm trục 2 (giờ làm, áp lực) và trục 1 (phúc lợi, chênh lệch giàu nghèo).','Thấy "economic wealth" mà viết về GDP, tăng trưởng.']};
$$('.slide.pana').forEach(s=>{const D=ANA[s.dataset.w],T=TRUC[s.dataset.w];s.dataset.steps=4;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="wana"><div class="wapr"><p>${D.en}</p></div>
   <div class="acs a4"><div class="ac tr" data-s="1"><span class="lab">Trục</span><b>${T[0]}</b><p>${T[1]}</p><p class="atr"><em>Bẫy</em>${T[2]}</p></div>${D.c.map((c,i)=>`<div class="ac ${c[0]}" data-s="${i+2}"><span class="lab">${c[1]}</span><b>${c[2]}</b><p>${c[3]}</p><p class="atr"><em>Bẫy</em>${c[4]}</p></div>`).join('')}</div></div>`;
  STEP[s.id]=(s,n)=>{['dt','pv','db'].forEach((k,i)=>s.classList.toggle('h'+k,n===i+2));n?SFX.pop(n+2):SFX.tick()}});

/* step 5 · outline: roof (opinion) → body roles → topic points → chains or counter-argument → linear order (out-of-scope bricks dropped) */
const OUT={
 A:{roof:'Học thuật là nền; trường cần lồng kỹ năng thực tế vào',end:'Không cắt giờ học thuật: dạy kỹ năng qua dự án trong chính các môn',esi:[22],s4:'Thân bài 1: chuỗi ý',
  b1:{lab:'Quan điểm 1 · ủng hộ học thuật',si:[20],pt:'Môn học thuật rèn trí óc',ch:['Giải toán, phân tích thơ','Suy luận từng bước, tự học','Đại học, nghề chuyên môn cần','Tự học thứ mới suốt đời'],cut:[]},
  b2:{lab:'Quan điểm 2 · ủng hộ kỹ năng thực tế',si:[21],pt:'Trường nên dành thêm giờ cho kỹ năng sống',ch:['Điểm cao, không biết lập ngân sách, làm nhóm','Thiếu kiến thức tài chính → nợ','Thiếu làm nhóm → khoảng cách kỹ năng → khó có việc','Học vẹt không chuẩn bị cho đời thật'],cut:[['Nấu ăn, sơ cứu','đề chỉ nêu tài chính, giao tiếp; thêm vào thì loãng']]}},
 B:{roof:'Gốc là không việc, bị kỳ thị → cải tạo, dạy nghề',end:'Nhắc lại nguyên nhân – giải pháp; rẻ hơn bỏ tù lại nhiều lần',esi:[5],s4:'Thân bài 1: chuỗi nguyên nhân',
  b1:{lab:'Câu hỏi 1 · nguyên nhân',si:[10],pt:'Người ra tù khó làm lại cuộc đời',ch:['Tiền án, ít kỹ năng → không ai thuê','Không thu nhập; bị kỳ thị','Quay về bạn cũ','Phạm tội lại để kiếm tiền','(thêm) Nhà tù đông → học mánh mới'],cut:[]},
  b2:{lab:'Câu hỏi 2 · giải pháp khớp nguyên nhân',si:[22,5],pt:'Biến thời gian ngồi tù thành cải tạo',ch:['Học nghề trong tù','Có tay nghề → dễ được thuê','Thu nhập + đồng nghiệp tử tế','VD: Na Uy','(thêm) Tội nhẹ: công ích'],cut:[['Phạt tù lâu hơn','không gỡ nguyên nhân nào; đa số phạm tội không nghĩ đến mức án']]}},
 C:{roof:'Đồng ý phần lớn: đủ rồi thì thêm tiền thêm rất ít hài lòng',end:'Đồng ý phần lớn; ví dụ Phần Lan',esi:[11],
  b1:{lab:'Phản đề → phản bác',si:[10],pt:'Thêm tiền vẫn giúp người nghèo',cp:['Nhà nghèo trong nước giàu: bớt lo tiền nhà, viện phí'],rp:['Chỉ đúng với người chưa đủ nhu cầu: thiểu số','Đa số đã đủ → lợi ích giảm dần','Xe thứ hai, TV to hơn: thêm rất ít vui']},
  b2:{lab:'Lập luận chính · ý mạnh nhất để sau',si:[7],pt:'Người ta đo thu nhập bằng cách so với người khác',ch:['Cả nước giàu thêm','Hàng xóm, đồng nghiệp cũng giàu thêm','Không ai thấy mình khá hơn','Làm thêm giờ để theo kịp','Mất thời gian gia đình, sức khỏe'],cut:[['Thêm tiền cho y tế, phúc lợi','lợi của nhà nước, không phải mức hài lòng của từng người']]}}};
const OS0=['Mái: quan điểm cá nhân','Thân bài: mỗi đoạn một vai','Luận điểm: câu chủ đề','Phản đề → phản bác','Sắp xếp tuyến tính'];
$$('.slide.pout').forEach(s=>{const D=OUT[s.dataset.w];s.dataset.steps=5;const OS=OS0.slice();if(D.s4)OS[3]=D.s4;
  const chain=(b,st)=>`<div class="och" data-s="${st}">${b.ch.map((x,i)=>`${i?'<span class="oar"></span>':''}<span class="ocn">${x}</span>`).join('')}</div>`+(b.cut&&b.cut.length?`<div class="ocut" data-s="${st}">${b.cut.map(x=>`<span><s>${x[0]}</s><em>${x[1]}</em></span>`).join('')}</div>`:'');
  const body=(b,cl,tag,st)=>`<div class="orow ${cl}" data-s="2"><span class="otag">${tag}</span><div class="obd"><b class="orl">${b.lab}${(b.si||[]).map(sic).join('')}</b><p class="wopt" data-s="3">${b.pt}</p>
      ${b.cp?`<div class="ocr" data-s="4"><div class="ocp"><em>Phản đề · ngắn</em>${b.cp.map(x=>`<span>${x}</span>`).join('')}</div><span class="oar"></span><div class="orp"><em>Phản bác · dài hơn</em>${b.rp.map(x=>`<span>${x}</span>`).join('')}</div></div>`:chain(b,st)}</div></div>`;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="otl"><ol class="osl">${OS.map((t,i)=>`<li data-k="${i+1}"><i>${i+1}</i>${t}</li>`).join('')}</ol>
   <div class="obp">
    <div class="orow roof" data-s="1"><span class="otag">Mở bài</span><p><span class="mg" data-mg="house"></span>${D.roof}</p></div>
    ${body(D.b1,'ob1','Thân bài 1',4)}${body(D.b2,'ob2','Thân bài 2',5)}
    <div class="orow roof" data-s="1"><span class="otag">Kết bài</span><p><span class="mg" data-mg="house"></span>${D.end}${(D.esi||[]).map(sic).join('')}</p></div>
   </div></div>`;
  STEP[s.id]=(s,n)=>{$$('.osl li',s).forEach(l=>{const k=+l.dataset.k;l.classList.toggle('cur',k===n);l.classList.toggle('dn',k<n)});n===5?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}});

/* step 6 · the sample essay, one paragraph per click; linking words bold, vocabulary highlighted, counter-argument / rebuttal shaded */
const TAGS={A:['Mở bài · mái','Thân bài 1 · quan điểm 1','Thân bài 2 · quan điểm 2','Kết bài · mái'],B:['Mở bài · mái','Thân bài 1 · nguyên nhân','Thân bài 2 · giải pháp','Kết bài · mái'],C:['Mở bài · mái','Thân bài 1 · phản đề → phản bác','Thân bài 2 · lập luận chính','Kết bài · mái']};
const TAG=['roof','e1','e2','roof'];
const SIT={A:[[],[20],[21],[22]],B:[[],[10],[22,5],[5]],C:[[],[10],[7],[11]]};
$$('.slide.psam').forEach(s=>{const E=SAMP[s.dataset.w],G=SIT[s.dataset.w],T=TAGS[s.dataset.w];s.dataset.steps=4;
  const wc=E.map(p=>p.replace(/<[^>]+>/g,'')).join(' ').split(/\s+/).filter(Boolean).length;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2><span class="wc">${wc} words · band 7.0+</span></div>
  <div class="essay">${E.map((p,i)=>`<div class="ep" data-s="${i+1}"><span class="etag ${TAG[i]}">${T[i]}</span>${G[i].map(sic).join('')}<p>${p}</p></div>`).join('')}</div>`});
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
const DRAFT_KEY='wt2edu:draft1';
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
