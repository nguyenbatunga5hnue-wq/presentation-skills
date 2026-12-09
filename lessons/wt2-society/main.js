(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slides=$$('.slide');let cur=0;
const editing=()=>document.body.classList.contains('editing');

/* ================= lesson data ================= */
/* Vocab Bank (Chuyên đề 5 · Xã hội, gia đình & sức khỏe): "Từ vựng trọng tâm" of the five areas (document 2.1–2.5) */
const VG={m1:['Dân số già','#0F766E'],m2:['Gia đình thay đổi','#C2410C'],m3:['Vai trò giới','#7C3AED'],m4:['Sức khỏe & y tế','#BE123C'],m5:['Đô thị & xã hội','#1D4ED8']};
const V=[
 ['m1','ageing population','dân số già','cope with an ageing population'],
 ['m1','life expectancy','tuổi thọ trung bình','rising life expectancy'],
 ['m1','birth rate','tỷ suất sinh','a falling birth rate'],
 ['m1','pension system','hệ thống lương hưu','put pressure on the pension system'],
 ['m1','labour shortage','thiếu hụt lao động','face a labour shortage'],
 ['m1','raise the retirement age','nâng tuổi nghỉ hưu','raise the retirement age gradually'],
 ['m2','nuclear family','gia đình hạt nhân','the shift to nuclear families'],
 ['m2','extended family','đại gia đình','live with the extended family'],
 ['m2','delay parenthood','sinh con muộn','couples choose to delay parenthood'],
 ['m2','financially stable','ổn định tài chính','become financially stable before having children'],
 ['m2','generation gap','khoảng cách thế hệ','widen the generation gap'],
 ['m3','gender roles','vai trò giới','traditional gender roles'],
 ['m3','gender equality','bình đẳng giới','promote gender equality'],
 ['m3','breadwinner','trụ cột kinh tế','the main breadwinner of the family'],
 ['m3','stay-at-home father','bố ở nhà chăm con','the rise of stay-at-home fathers'],
 ['m3','gender stereotypes','định kiến giới','challenge gender stereotypes'],
 ['m3','parental leave','nghỉ chăm con','paid parental leave for fathers'],
 ['m4','obesity','béo phì','childhood obesity'],
 ['m4','junk food','đồ ăn kém dinh dưỡng','cut down on junk food'],
 ['m4','preventive healthcare','y tế dự phòng','invest in preventive healthcare'],
 ['m4','mental health','sức khỏe tinh thần','mental health problems'],
 ['m4','private healthcare','y tế tư nhân','profit-making private healthcare'],
 ['m4','universal healthcare','y tế toàn dân','provide universal healthcare'],
 ['m5','affordable housing','nhà ở giá phải chăng','a lack of affordable housing'],
 ['m5','overcrowding','quá tải dân số','overcrowding in big cities'],
 ['m5','poverty','nghèo đói','live in poverty'],
 ['m5','antisocial behaviour','hành vi phản xã hội','an increase in antisocial behaviour'],
 ['m5','social cohesion','sự gắn kết xã hội','weaken social cohesion'],
 ['m5','root cause','nguyên nhân gốc','address the root causes']];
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
  svg.innerHTML=`<g class="hfound" data-s="1">${['Dân số già','Gia đình','Vai trò giới','Sức khỏe','Đô thị'].map((t,i)=>`<rect x="${66+i*95}" y="352" width="92" height="46" rx="6" fill="${AXC[3]}" opacity="${1-i*.08}"/><text x="${112+i*95}" y="381" text-anchor="middle" class="fdt sm">${t}</text>`).join('')}<path d="M40 400h520" stroke="#10222B" stroke-width="5"/></g>
  <g class="hframe" data-s="2"><path d="M90 350V130M510 350V130M300 350V130M90 350H510M90 277H510M90 204H510M90 131H510" stroke="#8A5A34" stroke-width="9" stroke-linecap="round" fill="none"/></g>
  <g class="hbricks" data-s="4">${[0,1,2].map(f=>[0,1].map(h=>[0,1].map(r=>[0,1,2].map(k=>{const x=98+h*210+k*66+(r?16:0),y=139+f*73+r*31;return `<rect class="hb" style="animation-delay:${(f*12+h*6+r*3+k)*.03}s" x="${x}" y="${y}" width="${r&&k===2?44:60}" height="26" rx="3" fill="${AXC[(f+h+r+k)%6]}" opacity=".6"/>`}).join('')).join('')).join('')).join('')}</g>
  <g class="hroof" data-s="5"><path d="M60 132L300 22L540 132z" fill="#E2622D" stroke="#16213A" stroke-width="5" stroke-linejoin="round"/><text x="300" y="104" text-anchor="middle" class="st1 w">Quan điểm cá nhân</text></g>
  <g class="hfl" data-s="3">${['① Vì sao? Hỏi 2 lần','② Ai bị ảnh hưởng?','③ Giải pháp nào, tầng nào?'].map((t,i)=>`<g><rect x="160" y="${300-i*73-14}" width="280" height="34" rx="17" fill="#fff" stroke="#16213A" stroke-width="3"/><text x="300" y="${300-i*73+9}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}</g>`})();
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
const SEATS=[['an','Người lao động nhập cư'],['ng','Hội người cao tuổi'],['cc','Hội phụ huynh có con tuổi teen'],['ct','Bác sĩ y tế dự phòng'],['cd','Sở Xây dựng']];
const SEATN=Object.fromEntries(SEATS);
/* Ideas Bank: the document's English ideas (2.1–2.5), verbatim */
const IB={
 nha:['Nhà ở','Rapid migration to cities pushes up house prices, forcing young people into small rented rooms or long commutes.'],
 muon:['Vì sao sinh con muộn','Young people spend longer in education and building a career, and high housing and childcare costs make them delay having children.'],
 goc:['Gốc rễ tội phạm','<span class="vb">Poverty</span> and unemployment are root causes of many minor crimes, and harsher punishment alone does not address them.'],
 gia:['Dân số già · vấn đề','A shrinking workforce has to support more retired people, which puts pressure on pensions and hospitals.'],
 gp:['Dân số già · giải pháp','Governments can raise the retirement age gradually, attract foreign workers and build community care centres for the elderly.'],
 xa:['Sống xa gia đình','People move to cities or abroad for better jobs and education; they gain income and experience, but they may feel lonely and their elderly parents lose daily support.'],
 pxh:['Phản xã hội · nguyên nhân','Weak family supervision, violent online content and a lack of community activities can lead young people to <span class="vb">antisocial behaviour</span>.'],
 gpx:['Phản xã hội · giải pháp','Youth clubs, sports programmes and civic education give young people a sense of belonging and responsibility.'],
 phong:['Phòng bệnh','Preventing illness is cheaper than treating it, so spending on sports facilities, healthy school meals and health education saves money later.']};
/* motion: proposal, proposer [seat, view, must-use words], persuasion turns (if the chair objects), critiques (once the chair agrees),
   the right decision, the settled text, why each wrong pick is wrong, Ideas Bank keys. Ideas from the document's 2.6, in the chair format.
   Proposal: a 5-hectare empty plot in the city centre: (A) social housing, (B) an elderly care and community centre, (C) a park and sports ground for teenagers. */
const MOT=[
 {mg:'city',k:'A',q:'Xây chung cư nhà ở xã hội trên khu đất trống 5 ha ở trung tâm',
  pro:['an','Tiền thuê nhà chiếm phần lớn thu nhập; có nhà giá rẻ mới ổn định để lập gia đình, sinh con.',['affordable housing','poverty','financially stable']],
  per:[['an','Người trẻ ở trọ chật, xa chỗ làm và hoãn sinh con vì chưa có chỗ ở: nhà ở xã hội đánh đúng vào nguyên nhân đó.',['delay parenthood','birth rate']],
       ['an','Không có nhà ổn định thì con cái nhà lao động nghèo cũng không có chỗ học, chỗ chơi đàng hoàng.',['poverty']]],
  crit:[['cd','Thêm hàng nghìn dân vào trung tâm sẽ làm trường học, bệnh viện càng quá tải.',['overcrowding']],
        ['cd','Trung tâm đã quá tải; nguyên nhân gốc là mọi thứ đều dồn về trung tâm.',['overcrowding','root cause']],
        ['cc','Phủ kín 5 ha bằng chung cư thì trẻ em cả khu không còn chỗ chơi.',['antisocial behaviour']]],
  ans:'C',fin:'Chỉ một phần đất làm nhà ở xã hội, xây kèm trường và trạm y tế ngay trong khu · phần lớn nhà ở xã hội đặt gần tuyến metro ở ngoại thành',
  why:{Y:'Thông qua ngay thì trung tâm vốn đã quá tải lại thêm hàng nghìn dân, trường và bệnh viện càng chật',N:'Bác bỏ thì người lao động vẫn ở trọ chật, xa chỗ làm, tiếp tục hoãn lập gia đình, sinh con'},src:['nha','muon','goc']},
 {mg:'elder',k:'B',q:'Xây trung tâm dưỡng lão và sinh hoạt cộng đồng',
  pro:['ng','Người già sống một mình ngày càng nhiều; trung tâm sinh hoạt giúp họ có bạn và được chăm sóc.',['ageing population','life expectancy','generation gap']],
  per:[['ng','Con cái đi làm cả ngày hoặc ở xa; gia đình hạt nhân không còn ai ở nhà chăm ông bà.',['nuclear family']],
       ['ct','Người già có chỗ tập, được khám định kỳ thì ít phải nằm viện: phòng bệnh rẻ hơn chữa bệnh.',['preventive healthcare']]],
  crit:[['cc','Chăm sóc người già là việc của gia đình; đất trung tâm nên dành cho trẻ em.',['extended family']],
        ['an','Nhiều gia đình còn chưa có chỗ ở, sao lại ưu tiên dưỡng lão?',['affordable housing']]],
  ans:'C',fin:'Trung tâm mở chung sân chơi để ông bà và cháu cùng đến · có góc khám sức khỏe định kỳ · dùng một phần đất, không chiếm cả khu',
  why:{Y:'Thông qua nguyên bản thì đất trung tâm chỉ phục vụ người già, trẻ em và người thuê nhà bị bỏ lại',N:'Bác bỏ thì người già sống một mình vẫn cô đơn, bệnh nhẹ thành bệnh nặng mới vào viện'},src:['gia','gp','xa']},
 {mg:'sport',k:'C',q:'Xây công viên và sân thể thao cho thanh thiếu niên',
  pro:['cc','Thiếu chỗ chơi, trẻ ôm điện thoại hoặc tụ tập ngoài đường; sân thể thao giúp trẻ khỏe và có bạn.',['antisocial behaviour','mental health','nuclear family']],
  per:[['ct','Vận động đều đặn giảm béo phì, tiểu đường và trầm cảm; tiền phòng bệnh rẻ hơn tiền chữa bệnh.',['preventive healthcare','obesity','junk food']],
       ['cc','Khu nhà ở không có không gian chung sẽ chỉ là nơi để ngủ; con cái của các gia đình nhập cư cũng cần sân chơi.',['social cohesion']]],
  crit:[['an','Công viên là thứ xa xỉ khi nhiều gia đình còn chưa có chỗ ở.',['poverty']],
        ['cd','Có công viên chưa chắc người dân đã ra tập.',['root cause']]],
  ans:'C',fin:'Kèm chương trình thể thao miễn phí, câu lạc bộ cho trẻ em và người già, có người hướng dẫn · phương án kết hợp của Sở Xây dựng: một phần nhà ở xã hội, phần còn lại là không gian chung cho mọi lứa tuổi',
  why:{Y:'Thông qua ngay thì có thể thành công viên đẹp mà vắng người, không ai hướng dẫn, không chạm được tới nguyên nhân',N:'Bác bỏ thì trẻ vẫn không có chỗ chơi, vẫn tụ tập ngoài đường; béo phì, trầm cảm tiếp tục tăng'},src:['pxh','gpx','phong']}];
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
   ct:{skin:'#F1C7A1',out:'#DDE5EC',hair:'#2B1D14',kind:'short'},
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
 A:{h:'Đề 1 · Dân số già',type:'Problem – Solution',en:'In many countries, the <b>proportion of older people</b> is steadily increasing. What <b>problems</b> does this cause, and what <b>measures</b> could be taken to solve them?',
  ax:[5,1],side:['Vấn đề','Giải pháp'],kn:['Cây nguyên nhân → giải pháp',['Vì sao điều đó xảy ra? Hỏi ít nhất 2 lần','Ngoài người già, ai còn bị ảnh hưởng?','Giải pháp này đánh vào vấn đề nào?','Ai làm: gia đình, cộng đồng, chính phủ?']],q:['Gia đình chịu gì?','Kinh tế, ngân sách chịu gì?','Mỗi vấn đề: ai gỡ, gỡ thế nào?'],
  b:[[1,0,5,'Gánh nặng chăm sóc dồn lên con: 4-2-1'],[1,1,5,'Chăm sóc người già tại cộng đồng'],
   [2,0,1,'Ít người đi làm nuôi nhiều người hưu'],[2,1,4,'Nâng dần tuổi nghỉ hưu'],[2,1,6,'Thu hút lao động nước ngoài'],
   [3,0,1,'Bệnh viện quá tải, ngân sách dồn cho y tế'],[3,1,5,'Y tế dự phòng: rẻ hơn chữa bệnh']],
  roof:'Áp lực kinh tế, y tế; gỡ bằng chính sách lao động và y tế'},
 B:{h:'Đề 2 · Hành vi phản xã hội',type:'Causes – Solutions',en:'Many people think there is an <b>increase in antisocial behaviors</b> and a lack of respect for others. What do you think are the <b>causes</b> of this and how to <b>improve</b> the situation?',
  ax:[5,4],side:['Nguyên nhân','Giải pháp'],kn:['Cây nguyên nhân → giải pháp',['Vì sao các em làm vậy? Vì sao nữa?','Ngoài các em, ai bị ảnh hưởng?','Giải pháp đánh vào nguyên nhân nào?','Vì sao chỉ phạt nặng chưa hiệu quả?']],q:['Trong nhà thiếu gì?','Khu phố, mạng thiếu gì?','Ai gỡ? Rẻ hơn xử phạt không?'],
  b:[[1,0,5,'Cha mẹ đi làm cả ngày, ông bà ở quê'],[1,1,4,'Cha mẹ dành thời gian, giáo dục công dân'],
   [2,0,2,'Nội dung bạo lực trên mạng'],[2,0,5,'Không chỗ chơi: buồn chán, tụ tập'],[2,1,5,'CLB, sân thể thao miễn phí'],
   [3,0,1,'Phạt nặng: chỉ xử lý phần ngọn'],[3,1,1,'Rẻ hơn xử lý vi phạm về sau']],
  roof:'Gốc là thiếu gắn kết → cho các em một chỗ để thuộc về'},
 C:{h:'Đề 3 (dự phòng) · Bố ở nhà, mẹ đi làm',type:'Reason + Positive / Negative',en:'These days, more <b>fathers stay at home</b> and take care of their children while <b>mothers go out to work</b>. What could be the <b>reason</b> for this? Is it a <b>positive or negative</b> development?',
  ax:[5,2],side:['Vì sao','Tốt hay xấu'],kn:['Cây nguyên nhân → tác động',['Vì sao bố ở nhà? Vì sao nữa?','Ai được, ai mất: bố, mẹ, con, xã hội?','Rào cản lớn nhất là gì?','Chính sách nào đổi được hành vi?']],q:['Trong nhà: ai kiếm nhiều hơn?','Phụ nữ, trẻ em được gì?','Xã hội: rào cản, chính sách'],
  b:[[1,0,2,'Mẹ thu nhập cao hơn'],[1,1,5,'Bị coi là thiếu bản lĩnh'],
   [2,0,4,'Phụ nữ học vấn cao'],[2,1,4,'Mẹ dùng được học vấn, kỹ năng'],[2,1,5,'Con thấy mô hình gia đình cân bằng'],
   [3,0,1,'Thụy Điển: phép riêng cho bố'],[3,1,1,'Thế hệ sau coi bình đẳng là bình thường']],
  roof:'Tích cực; rào cản là định kiến giới'}};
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
(()=>{const T=['Dân số già','Gia đình: sinh muộn, sống xa','Vai trò giới','Sức khỏe & y tế','Đô thị, nhà ở & phản xã hội'];
  $('#sRoad .road6').innerHTML=`<div class="r6">${AXN.map((a,i)=>`<div class="r6s${i<4?' dn':i===4?' cur':''}" style="--ac:${AXC[i]}"><span class="mg" data-mg="ax${i+1}"></span><i>${i+1}</i><b>${a}</b>${i===4?'<em>Hôm nay</em>':''}</div>`).join('<span class="r6l"></span>')}</div>
   <div class="r6t" data-s="2">${T.map((t,i)=>`<span><i>${i+1}</i>${t}</span>`).join('')}</div>`})();
STEP.sRoad=(s,n)=>{s.classList.toggle('z',n>=1);n?SFX.pop(n+2):SFX.tick()};

/* ================= vocabulary taught alongside each topic: Vietnamese first, click → English + collocation + sound ================= */
$$('.vgrid').forEach(g=>{const ks=g.dataset.terms?g.dataset.terms.split(','):V.filter(v=>v[0]==='m'+g.dataset.m).map(v=>v[1]);g.style.setProperty('--n',ks.length>4?3:ks.length);
  g.innerHTML=ks.map(k=>{const v=VM[k];return v?`<div class="vcard" style="--gc:${VG[v[0]][1]}"><span class="vt" data-en="${v[1]}">${v[2]}</span><em>${esc(v[3])}</em></div>`:''}).join('')});

/* ================= topic dividers: a short motion-graphics clip plays when the slide opens; click to replay ================= */

/* ================= Background knowledge: one animated scene per idea, then the idea goes into the class notebook.
   Step 2k-1 → note k is written; step 2k → scene k+1 plays. Scene 1 plays on arrival. No headings: the teacher talks. ================= */
(()=>{const K={teal:'#0F766E',ink:'#16213A',blue:'#1D4ED8',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',red:'#B42318',sky:'#E3ECFC',wall:'#F6EFE3',skin:'#F3CDA8',wood:'#8D6234',grey:'#868E96',night:'#1B2A44'};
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
  /* ----- Chuyên đề 5 helpers ----- */
  const elder=(x,y,c,o={})=>P(x,y,c,Object.assign({hair:'#DEE2E6',acc:`<path d="M22 -30L30 0" stroke="${K.wood}" stroke-width="5" stroke-linecap="round"/>`},o));
  const tower=(x,y,w,h,c='#fff',win=K.sky)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${K.ink}" stroke-width="3"/>${Array.from({length:Math.max(1,Math.floor((h-14)/26))},(_,r)=>Array.from({length:Math.max(1,Math.floor((w-8)/22))},(_,q)=>`<rect x="${x+7+q*22}" y="${y+9+r*26}" width="13" height="15" fill="${win}"/>`).join('')).join('')}`;
  const say2=(x,y,w,l1,l2,c=K.ink,dl=0,flip=0)=>`<g class="a-pop" style="animation-delay:${dl}s"><path d="M${x} ${y}h${w}v62h${flip?-(w-40):-40}l-20 20v-20h${flip?-20:-(w-60)}z" fill="#fff" stroke="${c}" stroke-width="3"/><text x="${x+w/2}" y="${y+27}" text-anchor="middle" class="st5">${l1}</text>${l2?`<text x="${x+w/2}" y="${y+49}" text-anchor="middle" class="st5">${l2}</text>`:''}</g>`;
  const burger=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 -6q22 -26 44 0z" fill="#E8A25A" stroke="${K.ink}" stroke-width="2.5"/><rect x="-24" y="-6" width="48" height="7" rx="3" fill="#2F9E44"/><rect x="-24" y="1" width="48" height="8" rx="3" fill="#7A3B2E"/><path d="M-22 9h44q0 10 -22 10t-22 -10z" fill="#E8A25A" stroke="${K.ink}" stroke-width="2.5"/></g>`;
  const cup=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-12 -30h24l-4 30h-16z" fill="${K.red}" stroke="${K.ink}" stroke-width="2.5"/><path d="M4 -30l6 -14" stroke="${K.ink}" stroke-width="3"/></g>`;
  const baby=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="16" ry="11" fill="#FFF3BF" stroke="${K.ink}" stroke-width="2.5"/><circle cx="-12" cy="-10" r="9" fill="${K.skin}" stroke="${K.ink}" stroke-width="2"/></g>`;
  const pram=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-30 -40a30 26 0 0 0 60 0z" fill="${K.pur}" stroke="${K.ink}" stroke-width="3"/><path d="M-30 -40h60" stroke="${K.ink}" stroke-width="3"/><path d="M30 -40l18 -26" stroke="${K.ink}" stroke-width="4"/><circle cx="-18" cy="0" r="9" fill="${K.ink}"/><circle cx="18" cy="0" r="9" fill="${K.ink}"/></g>`;
  const bed=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-50" y="-20" width="100" height="18" rx="4" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M-50 -2v20M50 -2v20M-50 -34v14" stroke="${K.ink}" stroke-width="4"/><rect x="-46" y="-30" width="22" height="12" rx="4" fill="${K.sky}"/></g>`;
  const plus=(x,y,c=K.red,r=14)=>`<path d="M${x-r} ${y}h${2*r}M${x} ${y-r}v${2*r}" stroke="${c}" stroke-width="${r*.6}"/>`;
  const S={
  /* ---------- 2.1 Dân số già ---------- */
  pyramid:bg('#E0F2F1',350)+[0,1,2,3,4,5,6].map(i=>{const w=[210,184,158,130,104,76,48][i];return `<rect x="${170-w/2}" y="${312-i*36}" width="${w}" height="28" rx="5" fill="${i>4?K.ora:K.teal}" opacity="${.95-i*.06}"/>`}).join('')+
   [0,1,2,3,4,5,6].map(i=>{const w=[96,104,112,122,132,138,124][i];return `<rect x="${470-w/2}" y="${312-i*36}" width="${w}" height="28" rx="5" fill="${i>4?K.ora:K.teal}" opacity="${.95-i*.06}"/>`}).join('')+
   `<text x="170" y="368" text-anchor="middle" class="st2">Trước</text><text x="470" y="368" text-anchor="middle" class="st2">Bây giờ, sắp tới</text><text x="320" y="110" text-anchor="middle" class="st5" style="fill:${K.ora}">người già</text><text x="320" y="332" text-anchor="middle" class="st5" style="fill:${K.teal}">trẻ em</text>
   <g class="a-pop" style="animation-delay:.6s">${tag(510,40,'Tuổi thọ ↑',K.grn)}</g><g class="a-pop" style="animation-delay:1.4s">${tag(250,200,'Sinh ít ↓',K.red)}</g>`,
  tfr:bg(K.wall,350)+`<path d="M80 330H580" stroke="${K.ink}" stroke-width="4"/>`+[['2024','1,91',191],['2025','1,93',193]].map(([y,v,h],i)=>`<rect class="a-grow" style="animation-delay:${i*.4}s" x="${260+i*120}" y="${330-h}" width="80" height="${h}" rx="6" fill="${K.teal}"/><text x="${300+i*120}" y="${370-h}" text-anchor="middle" class="st1 w">${v}</text><text x="${300+i*120}" y="356" text-anchor="middle" class="st2">${y}</text>`).join('')+
   `<path d="M40 120H520" stroke="${K.red}" stroke-width="4" stroke-dasharray="12 8"/><text x="40" y="108" text-anchor="start" class="st5" style="fill:${K.red}">mức sinh thay thế 2,1</text>
   <g transform="translate(120 230)"><circle r="52" fill="#fff" stroke="${K.ora}" stroke-width="6"/><text y="-6" text-anchor="middle" class="st1" style="fill:${K.ora}">18 tr</text><text y="22" text-anchor="middle" class="st5">người 60+ (2030)</text></g>`,
  seesaw:bg('#E0F2F1',340)+`<path d="M320 340l-30 -50h60z" fill="${K.ink}"/><g style="transform-origin:320px 290px;transform:rotate(-9deg)"><rect x="80" y="282" width="480" height="14" rx="7" fill="${K.wood}"/>
   ${[0,1,2,3,4].map(i=>elder(110+i*44,282,[K.grey,K.pur,K.grey,K.ora,K.grey][i],{s:.62})).join('')}${[0,1].map(i=>P(470+i*52,282,[K.teal,K.blue][i],{s:.75,sad:1})).join('')}</g>
   <g transform="translate(20 40)"><rect width="190" height="74" rx="12" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="95" y="32" text-anchor="middle" class="st2">Quỹ lương hưu</text><rect x="20" y="46" width="150" height="14" rx="7" fill="${K.line}"/><rect class="a-shrink" style="transform-origin:20px 53px;transform-box:view-box" x="20" y="46" width="150" height="14" rx="7" fill="${K.red}"/></g>
   ${[0,1,2].map(i=>mv(-280,-120,2.6,i*.8,coin(500,250,10))).join('')}${tag(460,40,'Thiếu người đi làm',K.red)}`,
  f421:bg(K.wall,360)+[0,1,2,3].map(i=>elder(100+i*146,140,[K.grey,K.pur,K.grey,K.ora][i],{s:.78})).join('')+[0,1].map(i=>P(220+i*200,256,[K.teal,K.blue][i],{s:.8})).join('')+P(320,370,K.ora,{s:.8,sad:1})+
   `<g stroke="${K.ink}" stroke-width="3" fill="none" stroke-dasharray="8 6" class="a-dash">${[100,246].map(x=>`<path d="M${x} 150L220 190" pathLength="1"/>`).join('')}${[392,538].map(x=>`<path d="M${x} 150L420 190" pathLength="1"/>`).join('')}<path d="M220 266L320 300M420 266L320 300" pathLength="1"/></g>
   <g transform="translate(560 300)"><text class="st1" style="fill:${K.ora}" text-anchor="middle">4-2-1</text></g>`,
  retire:bg('#E0F2F1',330)+`<g transform="translate(160 150)"><rect x="-80" y="-60" width="160" height="110" rx="12" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text y="-24" text-anchor="middle" class="st5">Tuổi nghỉ hưu</text><g class="a-blink"><text y="24" text-anchor="middle" class="st1" style="fill:${K.teal}">60 → 62</text></g></g>`+desk(70,290,180)+elder(150,290,K.teal,{s:.9,acc:''})+laptop(176,250,50)+
   `<path d="M330 330H620" stroke="${K.line}" stroke-width="6" stroke-dasharray="14 10"/><g class="a-walk2" style="animation-duration:6s"><g transform="translate(300 0)">${P(40,330,K.ora,{s:.75})}<rect x="58" y="296" width="26" height="30" rx="4" fill="${K.blue}"/></g></g>${tag(370,80,'Lao động nước ngoài',K.ora)}${office(500,150,110,180)}`,
  careCentre:bg('#FFF4E8',330)+`<path d="M60 330V190L230 120L400 190V330Z" fill="#fff" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="200" y="260" width="60" height="70" fill="${K.teal}"/><text x="230" y="180" text-anchor="middle" class="st5">Trung tâm cộng đồng</text>
   ${[0,1,2].map(i=>`<g class="a-swing" style="transform-origin:${110+i*70}px 300px;animation-delay:${i*.3}s">${elder(110+i*70,330,[K.pur,K.grey,K.ora][i],{s:.6,acc:''})}</g>`).join('')}
   ${P(500,330,'#fff',{s:1,acc:plus(0,-30,K.red,8)})}${elder(560,330,K.grey,{s:.8})}<g transform="translate(470 220)"><rect x="-26" y="-16" width="52" height="32" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M-18 0h10l5 -9 6 18 5 -9h10" stroke="${K.red}" stroke-width="3" fill="none" class="a-dash" pathLength="1"/></g>${tag(430,80,'Khám định kỳ',K.grn)}`,
  silver:bg('#E0F2F1',330)+elder(160,330,K.pur,{s:1.05})+P(230,330,K.yel,{s:.55})+`<g class="a-nod" style="transform-origin:200px 260px">${book(200,270,K.teal)}</g>`+
   elder(420,330,K.teal,{s:.9,acc:`<rect x="-26" y="-50" width="52" height="16" rx="4" fill="${K.yel}"/>`})+`<g transform="translate(520 300)"><rect x="-30" y="-30" width="60" height="40" rx="6" fill="#D9A066" stroke="${K.wood}" stroke-width="3"/><path d="M-30 -18h60" stroke="${K.wood}" stroke-width="2"/></g>`+
   [['Trông cháu',20,40,0],['Tình nguyện',20,90,.8],['Làm bán thời gian',20,140,1.6]].map(([t,x,y,d])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,K.grn)}</g>`).join('')+[0,1].map(i=>`<g class="a-pop" style="animation-delay:${.4+i*.9}s">${heart(200+i*30,180-i*16,1.3)}</g>`).join(''),
  /* ---------- 2.2 Gia đình thay đổi ---------- */
  bigToSmall:bg(K.wall,330)+home(50,200,220,130,K.ora)+[0,1].map(i=>elder(80+i*44,320,[K.grey,K.pur][i],{s:.5,acc:''})).join('')+[0,1].map(i=>P(170+i*40,320,[K.teal,K.blue][i],{s:.52})).join('')+P(250,320,K.yel,{s:.36})+
   `<text x="160" y="370" text-anchor="middle" class="st5">Đại gia đình</text><path d="M300 250h60" stroke="${K.ink}" stroke-width="6" marker-end="url(#bsA)"/><defs><marker id="bsA" markerUnits="userSpaceOnUse" markerWidth="18" markerHeight="18" refX="4" refY="9" orient="auto"><path d="M0 0L18 9L0 18z" fill="${K.ink}"/></marker></defs>
   ${tower(400,60,180,270)}<rect x="452" y="164" width="76" height="62" fill="#FFF3BF" stroke="${K.ink}" stroke-width="3"/>${[0,1,2].map(i=>P(470+i*20,220,[K.teal,K.blue,K.yel][i],{s:.26})).join('')}<text x="490" y="370" text-anchor="middle" class="st5">Gia đình hạt nhân</text>`,
  lateAge:bg('#E0F2F1',330)+`<path d="M60 110H600" stroke="${K.ink}" stroke-width="5"/>${[20,25,30,35].map((a,i)=>`<path d="M${100+i*150} 102v16" stroke="${K.ink}" stroke-width="4"/><text x="${100+i*150}" y="146" text-anchor="middle" class="st5">${a} tuổi</text>`).join('')}
   ${[['Ông bà',150,K.grey],['Bố mẹ',250,K.blue],['Người trẻ nay',420,K.teal]].map(([t,x,c],i)=>`<g class="a-pop" style="animation-delay:${i*.7}s"><circle cx="${x}" cy="110" r="13" fill="${c}" stroke="${K.ink}" stroke-width="3"/><text x="${x}" y="86" text-anchor="middle" class="st5">${t}</text></g>`).join('')}
   ${[['Học lâu hơn',20,190],['Ưu tiên sự nghiệp',150,190],['Nhà đắt',20,240],['Nuôi con đắt',115,240],['Muốn ổn định trước',20,290]].map(([t,x,y],i)=>`<g class="a-pop" style="animation-delay:${.4+i*.3}s">${tag(x,y,t,K.ora)}</g>`).join('')}`,
  lateImpact:bg(K.wall,340)+`<path d="M320 120v200M260 330h120" stroke="${K.ink}" stroke-width="10" stroke-linecap="round"/><g class="a-swing" style="transform-origin:320px 130px"><path d="M140 130H500" stroke="${K.ink}" stroke-width="9" stroke-linecap="round"/><path d="M80 220h120a60 18 0 0 1 -120 0z" fill="${K.grn}"/><path d="M440 220h120a60 18 0 0 1 -120 0z" fill="${K.red}"/><path d="M140 130l-50 90M140 130l50 90M500 130l-50 90M500 130l50 90" stroke="#4A5670" stroke-width="2.5"/></g>
   ${[['Chín chắn hơn',20,262],['Vững tài chính',20,306]].map(([t,x,y],i)=>`<g class="a-pop" style="animation-delay:${i*.6}s">${tag(x,y,t,K.grn)}</g>`).join('')}
   ${[['Rủi ro khi mang thai',400,252],['Cách tuổi bố mẹ – con',400,294],['Ít trẻ em → già hóa',400,336]].map(([t,x,y],i)=>`<g class="a-pop" style="animation-delay:${.6+i*.4}s">${tag(x,y,t,K.red)}</g>`).join('')}`,
  migrate:bg('#E0F2F1',300)+`<rect y="300" width="640" height="100" fill="#8CB369"/>${[0,1,2,3].map(i=>`<path d="M${20+i*36} 330q8 -20 16 0" stroke="#2B8A3E" stroke-width="4" fill="none"/>`).join('')}${home(40,250,100,50,K.ora)}${elder(170,300,K.grey,{s:.55})}
   <path d="M200 340Q330 300 450 320" stroke="#ADB5BD" stroke-width="26" fill="none"/>${tower(440,90,70,210)}${tower(520,60,90,240)}
   <g class="a-walk2" style="animation-duration:7s"><g transform="translate(150 0)">${P(40,330,K.teal,{s:.6})}<rect x="18" y="282" width="16" height="22" rx="4" fill="${K.ora}"/></g></g>
   ${[0,1,2].map(i=>mv(-330,-20,2.8,i*.9,coin(470,250,11))).join('')}${tag(30,60,'Thu nhập cao hơn',K.grn)}${tag(30,110,'Tiền gửi về quê',K.grn)}`,
  lonelyHome:bg('#1B2A44',300)+`<circle cx="540" cy="70" r="30" fill="#FFF3BF"/>${[0,1,2,3,4].map(i=>`<circle cx="${60+i*110}" cy="${50+(i%2)*30}" r="2.5" fill="#fff" class="a-blink" style="animation-delay:${i*.4}s"/>`).join('')}
   <rect x="80" y="130" width="440" height="220" fill="#F6EFE3" stroke="${K.ink}" stroke-width="4"/><rect x="80" y="300" width="440" height="50" fill="#CDBFA6"/>${elder(200,330,K.pur,{s:1,sad:1})}
   ${[0,1].map(i=>`<g transform="translate(${330+i*80} 330)"><rect x="-20" y="-50" width="40" height="8" rx="3" fill="${K.wood}"/><path d="M-16 -42v42M16 -42v42M-20 -90v40" stroke="${K.wood}" stroke-width="5"/></g>`).join('')}
   <g class="a-shake">${phone(250,220,34,60)}</g><g class="a-pop">${tag(96,150,'Con gọi: Tết mới về',K.ora)}</g>`,
  /* ---------- 2.3 Vai trò giới ---------- */
  breadwinner:bg(K.wall,330)+P(140,330,K.blue,{s:1.1,acc:`<rect x="22" y="-24" width="30" height="22" rx="3" fill="${K.wood}"/>`})+tag(20,40,'Trụ cột kinh tế',K.blue)+P(300,330,K.ora,{s:1,hair:'#5C3A20'})+`<g transform="translate(340 280)"><rect x="-6" y="-14" width="40" height="22" rx="6" fill="${K.grey}"/><g class="a-steam"><path d="M8 -20q4 -8 0 -16M20 -20q4 -8 0 -16" stroke="${K.grey}" stroke-width="3" fill="none"/></g></g>
   <g transform="translate(470 90)"><text class="st5" x="0" y="0">Thu nhập của phụ nữ</text><rect x="0" y="14" width="140" height="22" rx="11" fill="#fff" stroke="${K.ink}" stroke-width="3"/><rect class="a-prog" style="animation-duration:4s" x="4" y="18" width="132" height="14" rx="7" fill="${K.ora}"/></g>
   <g transform="translate(540 220)">${cap(0,0,1.2)}</g><g class="a-blink"><text x="540" y="290" text-anchor="middle" class="st5">Học vấn cao</text></g>`,
  stayDad:bg('#FFF4E8',330)+home(40,190,300,140,K.teal)+P(150,320,K.blue,{s:.95,acc:`<g transform="translate(18 -40)">${baby(0,0)}</g>`})+pram(260,320)+
   `<path d="M360 330H620" stroke="${K.line}" stroke-width="6"/><g class="a-walk2" style="animation-duration:6s"><g transform="translate(320 0)">${P(40,330,K.ora,{s:.9,hair:'#5C3A20',acc:`<rect x="16" y="-30" width="22" height="18" rx="3" fill="${K.ink}"/>`})}</g></g>${office(520,120,100,210)}
   ${tag(40,36,'Mẹ thu nhập cao hơn',K.ora)}${tag(40,80,'Bố ở nhà chăm con',K.blue)}`,
  sweden:bg('#E0F2F1',350)+`<g transform="translate(20 60) scale(.68)"><rect width="480" height="230" rx="14" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect width="480" height="44" rx="14" fill="${K.teal}"/><text x="240" y="30" text-anchor="middle" class="st2 w">480 ngày nghỉ chăm con có lương</text>
   ${Array.from({length:40},(_,i)=>{const r=Math.floor(i/10),c=i%10,dad=i>=30;return `<rect x="${20+c*45}" y="${60+r*40}" width="36" height="30" rx="5" fill="${dad?K.blue:'#FFE8CC'}"${dad?' class="a-fade"':''}/>`}).join('')}</g>
   <g class="a-pop" style="animation-delay:.8s">${tag(20,240,'Phần riêng cho bố: không dùng là mất',K.blue)}</g>`,
  stereo:bg(K.wall,330)+P(170,330,K.blue,{s:1,acc:`<g transform="translate(18 -44)">${baby(0,0)}</g>`})+P(470,330,K.ora,{s:1,hair:'#5C3A20',acc:`<rect x="16" y="-30" width="22" height="18" rx="3" fill="${K.ink}"/>`})+
   say2(40,150,250,'“Đàn ông ở nhà','là thiếu bản lĩnh”',K.red,0)+say2(350,150,250,'“Theo sự nghiệp là','thiếu quan tâm gia đình”',K.red,1.2,1)+`<g class="a-pop" style="animation-delay:2.2s">${cross(270,160)}${cross(580,160)}</g>`,
  ability:bg('#E0F2F1',330)+`<g transform="translate(320 170)"><circle r="70" fill="#fff" stroke="${K.ink}" stroke-width="5"/><circle r="48" fill="none" stroke="${K.red}" stroke-width="10"/><circle r="22" fill="${K.red}"/><g class="a-pop"><circle cx="6" cy="-4" r="6" fill="${K.ink}"/></g></g>
   ${P(130,330,K.grn,{s:1,acc:`<rect x="-18" y="-96" width="36" height="12" rx="4" fill="${K.grn}"/>`})}${P(510,330,K.grn,{s:1,hair:'#5C3A20',acc:`<rect x="-18" y="-96" width="36" height="12" rx="4" fill="${K.grn}"/>`})}
   ${[130,510].map((x,i)=>`<g class="a-pop" style="animation-delay:${.6+i*.6}s"><circle cx="${x+40}" cy="190" r="18" fill="#fff" stroke="${K.grn}" stroke-width="3"/>${tick(x+40,192)}</g>`).join('')}${tag(200,330,'Đánh giá theo năng lực',K.grn)}`,
  /* ---------- 2.4 Sức khỏe và y tế ---------- */
  obeseRoot:bg(K.wall,330)+`<path d="M60 330V260q0 -20 20 -20h200q20 0 20 20v70z" fill="${K.teal}"/>`+P(180,320,K.ora,{s:1.25,sad:1})+burger(230,250,1)+cup(140,300)+
   `<g transform="translate(540 150)"><rect x="-80" y="-60" width="160" height="110" rx="8" fill="${K.ink}"/><rect x="-70" y="-50" width="140" height="90" fill="#FFE8CC"/>${burger(-20,0,1.2)}<g class="a-blink"><text x="40" y="10" text-anchor="middle" class="st2" style="fill:${K.red}">-50%</text></g></g>
   ${clock(570,290,30,1.2)}`+[['Rẻ, tiện',20,36,0],['Ngồi nhiều',20,82,.6],['Thiếu sân chơi',20,128,1.2],['Cha mẹ bận',400,326,1.8]].map(([t,x,y,d])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,K.red)}</g>`).join(''),
  prevent:bg('#E0F2F1',330)+`<rect x="316" y="40" width="8" height="320" fill="${K.line}"/>`+
   `<g transform="translate(90 220)"><path d="M0 110V20h60v90" stroke="${K.ora}" stroke-width="6" fill="none"/><path d="M60 20l40 90" stroke="${K.ora}" stroke-width="6"/><g class="a-swing" style="transform-origin:30px 20px"><path d="M30 20v60" stroke="${K.ink}" stroke-width="3"/><rect x="18" y="80" width="24" height="8" fill="${K.ink}"/></g></g>`+
   `<g transform="translate(230 250)"><rect x="-34" y="-20" width="68" height="40" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="3"/><circle cx="-14" cy="0" r="9" fill="${K.grn}"/><circle cx="10" cy="-2" r="7" fill="${K.ora}"/></g>`+coin(150,190,12)+coin(180,190,12)+`<text x="160" y="372" text-anchor="middle" class="st2" style="fill:${K.grn}">Phòng bệnh</text>`+
   bed(470,300)+elder(470,268,K.pur,{s:.5,sad:1,acc:''})+[0,1,2,3,4,5].map(i=>`<g class="a-pop" style="animation-delay:${i*.3}s">${coin(420+(i%3)*30,180+Math.floor(i/3)*28,12)}</g>`).join('')+`<text x="470" y="372" text-anchor="middle" class="st2" style="fill:${K.red}">Chữa bệnh</text>`,
  mental:bg('#E9ECEF',330)+desk(180,280,280)+P(320,280,K.teal,{s:1.15,sad:1})+book(260,278,K.red)+
   `<g class="a-bob"><path d="M230 110q-30 0 -30 -26q0 -26 30 -26q10 -24 40 -20q30 -20 56 6q34 -4 38 30q20 14 -4 36z" fill="#868E96"/>${[0,1,2].map(i=>`<path d="M${250+i*30} 118l-8 16" stroke="#74C0FC" stroke-width="4" class="a-blink" style="animation-delay:${i*.3}s"/>`).join('')}</g>`+
   notif(400,60,'Bài kiểm tra ngày mai',0)+notif(400,112,'Deadline 23:59',1,K.ora)+notif(400,164,'Mọi người đều giỏi hơn',2,K.pur),
  twoHosp:bg(K.wall,340)+`<rect x="316" y="180" width="8" height="200" fill="${K.line}"/><rect x="40" y="230" width="250" height="110" fill="#fff" stroke="${K.ink}" stroke-width="4"/>${plus(80,270,K.teal,16)}<text x="180" y="280" text-anchor="middle" class="st2">Bệnh viện tư</text>`+P(170,384,K.blue,{s:.55})+
   `<g class="a-blink">${tag(40,186,'Phí cao',K.ora)}</g><rect x="350" y="230" width="250" height="110" fill="#fff" stroke="${K.ink}" stroke-width="4"/>${plus(390,270,K.red,16)}<text x="490" y="280" text-anchor="middle" class="st2">Bệnh viện công</text>${Array.from({length:7},(_,i)=>P(370+i*36,384,[K.grey,K.pur,K.ora,K.grey,K.blue,K.grey,K.grn][i],{s:.5,sad:i%2})).join('')}<g class="a-blink">${tag(500,186,'Quá tải',K.red)}</g>`,
  insurance:bg('#E0F2F1',340)+`<path d="M320 60l150 50v80q0 110 -150 160q-150 -50 -150 -160v-80z" fill="#fff" stroke="${K.teal}" stroke-width="8" class="a-bob"/>${plus(320,150,K.teal,26)}`+
   [[220,K.blue,0],[290,K.grey,1],[350,K.ora,0],[420,K.pur,1]].map(([x,c,o])=>o?elder(x,320,c,{s:.6,acc:''}):P(x,320,c,{s:.6})).join('')+
   `<g transform="translate(60 80)"><rect width="110" height="70" rx="10" fill="${K.teal}"/><text x="55" y="32" text-anchor="middle" class="st5 w">BẢO HIỂM</text><text x="55" y="54" text-anchor="middle" class="st5 w">Y TẾ</text></g>`,
  /* ---------- 2.5 Đô thị, nhà ở và hành vi phản xã hội ---------- */
  cityFlow:bg('#E0F2F1',330)+[[300,150,70,180],[372,100,80,230],[454,130,70,200],[526,80,90,250]].map(([x,y,w,h])=>tower(x,y,w,h)).join('')+`<rect y="330" width="640" height="70" fill="#ADB5BD"/>`+
   Array.from({length:7},(_,i)=>mv(260,0,3.4,i*.5,P(30,350,[K.teal,K.ora,K.blue,K.pur,K.grn,K.ora,K.blue][i],{s:.45}))).join('')+drive(372,K.red,5,1)+drive(372,K.yel,5,3.5)+
   `<g class="a-blink"><rect x="380" y="40" width="190" height="40" rx="10" fill="${K.red}"/><text x="475" y="67" text-anchor="middle" class="st2 w">Giá nhà ↑</text></g>${tag(60,200,'Quá tải',K.red)}`,
  rentRoom:bg(K.wall,330)+`<rect x="60" y="90" width="260" height="240" fill="#FFF3BF" stroke="${K.ink}" stroke-width="5"/><rect x="80" y="210" width="110" height="20" fill="${K.wood}"/><path d="M80 230v100M190 230v100" stroke="${K.wood}" stroke-width="6"/>`+P(250,330,K.teal,{s:.8,sad:1})+
   `<g transform="translate(240 130)"><circle r="22" fill="#fff" stroke="${K.ink}" stroke-width="3"/><g class="a-spin" style="transform-origin:0 0;animation-duration:.6s"><path d="M0 0L0 -18M0 0L16 9M0 0L-16 9" stroke="${K.grey}" stroke-width="6"/></g></g><text x="190" y="370" text-anchor="middle" class="st5">Phòng trọ chật</text>
   <g transform="translate(470 120)">${[0,1,2,3,4,5,6,7].map(i=>`<g class="a-pop" style="animation-delay:${i*.25}s">${coin(0,150-i*16,16)}</g>`).join('')}</g><text x="470" y="320" text-anchor="middle" class="st2">Một căn hộ</text><text x="470" y="350" text-anchor="middle" class="st5">= bao nhiêu năm thu nhập?</text>`,
  streetTeens:bg('#1B2A44',320)+`<rect y="320" width="640" height="80" fill="#495057"/>${tower(30,120,120,200,'#343A40','#5C6B80')}${tower(490,100,130,220,'#343A40','#5C6B80')}<path d="M380 320V140h30" stroke="#868E96" stroke-width="6" fill="none"/><g class="a-blink"><circle cx="410" cy="146" r="10" fill="#FFE066"/></g>
   <g transform="translate(160 200)"><rect width="160" height="80" fill="#5C6B80"/><path d="M14 50q20 -40 40 0t40 -6t40 -10" stroke="${K.ora}" stroke-width="7" fill="none" class="a-dash" pathLength="1"/></g>`+[0,1,2].map(i=>P(220+i*60,340,['#495057','#343A40','#5C3A20'][i],{s:.8})).join('')+
   [['Gia đình ít quan tâm',20,30,0],['Nội dung bạo lực trên mạng',330,30,.8],['Thiếu hoạt động cộng đồng',20,80,1.6],['Nghèo, thất nghiệp',360,80,2.4]].map(([t,x,y,d])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,K.red)}</g>`).join(''),
  weed:bg('#E0F2F1',240)+`<rect y="240" width="640" height="160" fill="#B08968"/><g class="a-fade"><path d="M320 240V120M320 170l-40 -40M320 150l40 -40" stroke="#2F9E44" stroke-width="10" fill="none"/><circle cx="280" cy="126" r="16" fill="#51CF66"/><circle cx="360" cy="106" r="16" fill="#51CF66"/></g>
   <g class="a-swing" style="transform-origin:400px 180px"><path d="M370 170l70 -30M370 190l70 30" stroke="${K.ink}" stroke-width="8" stroke-linecap="round"/><circle cx="452" cy="136" r="14" fill="none" stroke="${K.red}" stroke-width="6"/><circle cx="452" cy="224" r="14" fill="none" stroke="${K.red}" stroke-width="6"/></g>${tag(470,90,'Phạt nặng hơn',K.red)}
   <path d="M320 240v60M320 260l-90 60M320 260l90 60M320 280l-30 70M320 280l40 70" stroke="#7A5C3E" stroke-width="8" fill="none"/>${[['Nghèo',90,300],['Thiếu quan tâm',230,334],['Thất nghiệp',420,300]].map(([t,x,y])=>tag(x,y,t,K.ink)).join('')}`,
  youthClub:bg('#E0F2F1',220)+`<rect y="220" width="640" height="180" fill="#69DB7C"/><path d="M40 360H600V240H40z" fill="none" stroke="#fff" stroke-width="5"/><path d="M320 240v120" stroke="#fff" stroke-width="5"/><circle cx="320" cy="300" r="30" fill="none" stroke="#fff" stroke-width="5"/>
   <rect x="20" y="80" width="230" height="130" fill="#fff" stroke="${K.ink}" stroke-width="4"/><text x="135" y="118" text-anchor="middle" class="st5">Câu lạc bộ</text><text x="135" y="142" text-anchor="middle" class="st5">thanh thiếu niên</text><rect x="110" y="160" width="40" height="50" fill="${K.teal}"/>`+
   [[200,K.ora],[280,K.blue],[400,K.ora],[480,K.blue]].map(([x,c],i)=>`<g class="a-swing" style="transform-origin:${x}px 330px;animation-delay:${i*.3}s">${P(x,340,c,{s:.65})}</g>`).join('')+`<g class="a-ball" style="animation-duration:.8s;animation-direction:alternate;animation-iteration-count:infinite"><circle cx="340" cy="330" r="10" fill="#fff" stroke="${K.ink}" stroke-width="3"/></g>`+
   P(570,340,K.grn,{s:.8,hair:'#868E96'})+`<g class="a-pop">${tag(376,196,'Thấy mình thuộc về một nhóm',K.grn)}</g>`
  };
  /* ideas per slide: [scene, Vietnamese idea (with .vt vocab), English collocation or ''] — the document's areas 2.1–2.5, in its order.
     Inside each area the scenes follow the cause tree: why (and why again) → who is affected → which solution hits which cause. */
  const NB={
   n1a:[['pyramid','<span class="vt" data-en="ageing population">Dân số già</span> do hai nguyên nhân: <span class="vt" data-en="life expectancy">tuổi thọ</span> tăng và <span class="vt" data-en="birth rate">tỷ suất sinh</span> giảm','rising life expectancy · a falling birth rate'],
        ['tfr','Việt Nam 2025: tuổi thọ trung bình 74,7; sinh 1,93 con/phụ nữ, dưới mức thay thế 2,1 (2024: 1,91, thấp nhất từng ghi nhận); 2030 có khoảng 18 triệu người từ 60 tuổi',''],
        ['seesaw','Ít người đi làm phải nuôi nhiều người nghỉ hưu: áp lực lên <span class="vt" data-en="pension system">hệ thống lương hưu</span>, bệnh viện; <span class="vt" data-en="labour shortage">thiếu hụt lao động</span>','put pressure on the pension system']],
   n1b:[['f421','Gánh nặng chăm sóc dồn lên con cái: mô hình "4-2-1": 4 ông bà, 2 bố mẹ trông vào 1 người con',''],
        ['retire','<span class="vt" data-en="raise the retirement age">Nâng dần tuổi nghỉ hưu</span>, thu hút lao động nước ngoài','raise the retirement age gradually'],
        ['careCentre','Chăm sóc người già tại cộng đồng, y tế dự phòng; khuyến khích sinh con bằng hỗ trợ nhà ở, nhà trẻ, nghỉ thai sản','community care centres'],
        ['silver','Mặt tích cực: người già khỏe vẫn đóng góp kinh nghiệm, trông cháu, làm tình nguyện; dịch vụ cho người cao tuổi phát triển','continue to contribute']],
   n2a:[['bigToSmall','Từ <span class="vt" data-en="extended family">đại gia đình</span> nhiều thế hệ sang <span class="vt" data-en="nuclear family">gia đình hạt nhân</span>: bố mẹ và con','the shift to nuclear families'],
        ['lateAge','Vì sao <span class="vt" data-en="delay parenthood">sinh con muộn</span>? Học lâu hơn, ưu tiên sự nghiệp, nhà ở và nuôi con đắt, muốn <span class="vt" data-en="financially stable">ổn định tài chính</span> trước','become financially stable before having children'],
        ['lateImpact','Tác động: bố mẹ chín chắn, vững tài chính; nhưng rủi ro khi mang thai tăng, <span class="vt" data-en="generation gap">khoảng cách thế hệ</span> lớn hơn, ít trẻ em → già hóa nhanh hơn','widen the generation gap']],
   n2b:[['migrate','Sống xa gia đình vì học, làm ở thành phố, nước ngoài. Được: thu nhập cao hơn, trải nghiệm, tiền gửi về quê','send money home'],
        ['lonelyHome','Mất: cô đơn, cha mẹ già thiếu người chăm hằng ngày, gắn kết gia đình yếu đi','lose daily support']],
   n3a:[['breadwinner','Phụ nữ học cao, thu nhập cao: mô hình đàn ông là <span class="vt" data-en="breadwinner">trụ cột kinh tế</span>, phụ nữ lo việc nhà đang thay đổi','the main breadwinner of the family'],
        ['stayDad','Mẹ thu nhập cao hơn → nhiều nhà chọn để <span class="vt" data-en="stay-at-home father">bố ở nhà chăm con</span>','the rise of stay-at-home fathers']],
   n3b:[['sweden','Chính sách đổi được hành vi: Thụy Điển cho 480 ngày <span class="vt" data-en="parental leave">nghỉ chăm con</span> có lương, một phần dành riêng cho bố, không dùng là mất','paid parental leave for fathers'],
        ['stereo','Rào cản lớn nhất: <span class="vt" data-en="gender stereotypes">định kiến giới</span>','challenge gender stereotypes'],
        ['ability','<span class="vt" data-en="gender equality">Bình đẳng giới</span> trong nghề nghiệp (quân đội, cảnh sát): đánh giá theo năng lực, không theo giới tính; khác với <span class="vt" data-en="gender roles">vai trò giới</span> truyền thống','promote gender equality']],
   n4a:[['obeseRoot','<span class="vt" data-en="obesity">Béo phì</span> ở trẻ tăng nhanh. Gốc: <span class="vt" data-en="junk food">đồ ăn kém dinh dưỡng</span> rẻ và tiện, cha mẹ bận, ngồi nhiều, thiếu sân chơi, quảng cáo nhắm vào trẻ','childhood obesity'],
        ['prevent','Phòng bệnh rẻ hơn chữa bệnh: <span class="vt" data-en="preventive healthcare">y tế dự phòng</span> = sân chơi, bữa ăn học đường, khám định kỳ, tiêm chủng','invest in preventive healthcare'],
        ['mental','<span class="vt" data-en="mental health">Sức khỏe tinh thần</span>: áp lực học, việc làm, mạng xã hội, cô đơn','mental health problems']],
   n4b:[['twoHosp','<span class="vt" data-en="private healthcare">Y tế tư nhân</span>: cơ sở tốt, ít chờ, nhưng chạy theo lợi nhuận nên đắt; y tế công ai cũng được chữa nhưng hay quá tải','profit-making private healthcare'],
        ['insurance','Mục tiêu: <span class="vt" data-en="universal healthcare">y tế toàn dân</span> qua bảo hiểm y tế: chữa bệnh không phụ thuộc thu nhập','provide universal healthcare']],
   n5a:[['cityFlow','Dân đổ về thành phố → <span class="vt" data-en="overcrowding">quá tải</span>, giá nhà tăng','overcrowding in big cities'],
        ['rentRoom','Thiếu <span class="vt" data-en="affordable housing">nhà ở giá phải chăng</span>: người trẻ thuê phòng trọ chật, hoặc sống xa nơi làm việc','a lack of affordable housing'],
        ['streetTeens','<span class="vt" data-en="antisocial behaviour">Hành vi phản xã hội</span> có nhiều gốc: <span class="vt" data-en="poverty">nghèo đói</span>, thất nghiệp, gia đình ít quan tâm, nội dung bạo lực, thiếu <span class="vt" data-en="social cohesion">gắn kết xã hội</span>','weaken social cohesion']],
   n5b:[['weed','Phạt nặng hơn chỉ xử lý phần ngọn; giải pháp phải chạm tới <span class="vt" data-en="root cause">nguyên nhân gốc</span>','address the root causes'],
        ['youthClub','Câu lạc bộ thanh thiếu niên, thể thao, giáo dục công dân, hỗ trợ việc làm, cha mẹ dành thời gian cho con','a sense of belonging']]};
  /* where each caption grows from (scene point, 640×400) and which corner it sits in */
  const ANC={pyramid:[470,200],tfr:[230,190],seesaw:[320,280],f421:[320,320],retire:[160,170],careCentre:[230,250],silver:[200,250],
   bigToSmall:[490,200],lateAge:[420,110],lateImpact:[320,300],migrate:[300,300],lonelyHome:[200,260],
   breadwinner:[140,250],stayDad:[150,250],sweden:[200,190],stereo:[320,300],ability:[320,170],
   obeseRoot:[200,250],prevent:[320,280],mental:[320,200],twoHosp:[320,300],insurance:[320,160],
   cityFlow:[420,200],rentRoom:[200,200],streetTeens:[280,280],weed:[320,250],youthClub:[320,300]};
  const ZONE={pyramid:'tl',tfr:'tr',seesaw:'tc',f421:'bl',retire:'tr',careCentre:'tr',silver:'tr',
   bigToSmall:'tl',lateAge:'br',lateImpact:'tc',migrate:'tr',lonelyHome:'tr',
   breadwinner:'tc',stayDad:'tr',sweden:'tr',stereo:'tc',ability:'tl',
   obeseRoot:'tc',prevent:'tc',mental:'tl',twoHosp:'tc',insurance:'tl',
   cityFlow:'tl',rentRoom:'tr',streetTeens:'br',weed:'tl',youthClub:'tc'};
  /* full-screen scene (16:9 slice of the 640×400 drawing); on click the idea grows out of a point in the scene along a pointer line, like a caption on a short video */
  const AP=k=>{const [ax,ay]=ANC[k]||[320,200];return [ax/640*100,Math.max(4,Math.min(96,(ay-20)/360*100))]};

  const V=(vn,en)=>`<span class="vt" data-en="${en}">${vn}</span>`;
  /* file names spelled out so the offline export can inline them */
  const PF={};
  const IM={};
  /* scene -> [[photo, x%, y% on the photo, heading, explanation], ...] shown right after that scene's idea; every photo is used once */
  const RL={};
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
const ASP=[['elder','Dân số già','Sống lâu, sinh ít','t1','#0F766E'],['family','Gia đình thay đổi','Sinh muộn, sống xa','t2','#C2410C'],
  ['gender','Vai trò giới','Bố ở nhà, mẹ đi làm','t3','#7C3AED'],['hospital','Sức khỏe & y tế','Béo phì, tư hay công','t4','#BE123C'],
  ['city','Đô thị & xã hội','Nhà ở, phản xã hội','t5','#1D4ED8']];
const MORE=[['ax1','Ngân sách'],['ax4','Giáo dục'],['ax2','Việc làm']];
/* --- overview hub: five areas around the centre --- */
const ov=$('#sOver');
if(ov){const P=[[17,18],[17,50],[17,82],[83,30],[83,70]];
  ov.innerHTML=`<div class="hdr"><h2>Xã hội, gia đình & sức khỏe gồm những mảng nào?</h2></div><div class="hub h6">
   <svg class="hubln" viewBox="0 0 100 100" preserveAspectRatio="none">${P.map((p,i)=>`<line pathLength="1" data-s="${i+1}" x1="50" y1="46" x2="${p[0]}" y2="${p[1]}" style="--c:${ASP[i][4]}"/>`).join('')}
<line class="faint" data-s="6" x1="50" y1="56" x2="50" y2="86"/></svg>
   <div class="hubc"><span class="mg" data-mg="tree"></span><b>Xã hội</b></div>
   ${ASP.map((a,i)=>`<div class="hubn" data-s="${i+1}" data-go="${a[3]}" style="left:${P[i][0]}%;top:${P[i][1]}%;--c:${a[4]}"><span class="mg" data-mg="${a[0]}"></span><div><i>${i+1}</i><b>${a[1]}</b><span>${a[2]}</span></div></div>`).join('')}
   <div class="hubmore" data-s="6"><em>và còn nữa…</em>${MORE.map(m=>`<span><span class="mg" data-mg="${m[0]}"></span>${m[1]}</span>`).join('')}</div>
  </div>`;
  ov.dataset.steps=6;
  ov.addEventListener('click',e=>{const n=e.target.closest('.hubn[data-go]');if(!n||editing())return;e.stopPropagation();DECK.show(DECK.indexOf(n.dataset.go))});
  STEP.sOver=(s,n)=>{n===6?SFX.chime():n?SFX.pop(n):SFX.tick()}}
/* --- dividers show where we are among the five areas --- */
ASP.forEach((a,i)=>{const d=$('#'+a[3]);if(!d)return;d.insertAdjacentHTML('beforeend',`<div class="aspbar">${ASP.map((b,j)=>`<span class="${j<i?'dn':j===i?'cur':''}" style="--c:${b[4]}"><span class="mg" data-mg="${b[0]}"></span>${b[1]}</span>`).join('')}</div>`)});


/* --- summary of all background knowledge: one card per area (cause tree: why → effects → solutions) --- */
const SUM=[
 [['Tuổi thọ tăng','Tỷ suất sinh giảm'],['Lương hưu căng, thiếu lao động','Gánh nặng chăm sóc 4-2-1'],'Nâng dần tuổi hưu · lao động nước ngoài · chăm sóc tại cộng đồng',['ageing population','life expectancy','pension system','labour shortage']],
 [['Học lâu, ưu tiên sự nghiệp','Nhà, nuôi con đắt; đi xa tìm việc'],['Ít trẻ em → già hóa nhanh hơn','Cha mẹ già cô đơn, gắn kết yếu'],'Hỗ trợ nhà ở, nhà trẻ, nghỉ thai sản',['nuclear family','delay parenthood','financially stable','generation gap']],
 [['Phụ nữ học cao, thu nhập cao','Mẹ kiếm nhiều hơn → bố ở nhà'],['Mẹ dùng được kỹ năng; con thấy gia đình cân bằng','Rào cản: định kiến giới'],'Phép chăm con dành riêng cho bố (Thụy Điển)',['breadwinner','stay-at-home father','gender stereotypes','parental leave']],
 [['Đồ ăn nhanh rẻ, cha mẹ bận','Ngồi nhiều, thiếu sân chơi'],['Béo phì, áp lực tinh thần','Y tế tư đắt, y tế công quá tải'],'Y tế dự phòng · y tế toàn dân qua bảo hiểm',['obesity','junk food','preventive healthcare','universal healthcare']],
 [['Dân đổ về thành phố','Nghèo, ít quan tâm, thiếu gắn kết'],['Quá tải, giá nhà tăng','Hành vi phản xã hội'],'Nhà ở xã hội · CLB, thể thao, giáo dục công dân',['affordable housing','overcrowding','antisocial behaviour','root cause']]];
const sm=$('#sSum');
if(sm){sm.dataset.steps=5;
  sm.innerHTML=`<div class="hdr"><h2>Tổng hợp kiến thức nền</h2></div><div class="sumg s6 s5">${SUM.map((c,i)=>`<div class="sumc" data-s="${i+1}" style="--c:${ASP[i][4]}">
   <div class="sumh"><span class="mg" data-mg="${ASP[i][0]}"></span><b>${ASP[i][1]}</b></div>
   <div class="sumr g"><em>Vì sao</em><ul>${c[0].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr r"><em>Tác động</em><ul>${c[1].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr v"><em>Giải pháp</em><p>${c[2]}</p></div>
   <div class="sumv">${c[3].map(k=>{const v=VM[k];return v?`<span class="vt" data-en="${v[1]}">${v[2]}</span>`:''}).join('')}</div></div>`).join('')}</div>`;
  STEP.sSum=(s,n)=>{n===5?SFX.chime():n?SFX.pop(n):SFX.tick()}}
})();

/* ================= the topic's own frame (document section 1): cause tree → solutions by tier ================= */
(()=>{const f=$('#sFrame');if(!f)return;
 const Q=[['Tìm nguyên nhân gốc','Hỏi "vì sao" ít nhất 2 lần: béo phì ← đồ ăn nhanh, ít vận động ← cha mẹ bận, đồ ăn nhanh rẻ, thiếu sân chơi.',['Vì sao?','Vì sao nữa?']],
  ['Ghép giải pháp với từng nguyên nhân','Mỗi nguyên nhân một giải pháp, đúng tầng: cá nhân, gia đình · cộng đồng, doanh nghiệp · chính phủ.',['Đánh vào nguyên nhân nào?','Vì sao cách cũ chưa hiệu quả?']],
  ['Giải pháp phải cụ thể','Ai làm, làm gì, vì sao hiệu quả. Tránh "raise awareness" chung chung.',['Ngoài người trong cuộc, ai còn bị ảnh hưởng?']]];
 f.dataset.steps=5;
 f.innerHTML=`<div class="hdr"><h2>Khung tư duy trục 5 · Cây nguyên nhân → giải pháp</h2></div>
 <div class="grw">
  <div class="grt" data-s="1"><svg viewBox="0 0 600 420" aria-hidden="true">
    <path d="M300 300V170M300 220L170 120M300 200L430 120" stroke="#8A5A34" stroke-width="16" stroke-linecap="round" fill="none"/>
    ${[['Cá nhân, gia đình',150,92],['Cộng đồng, DN',450,92],['Chính phủ',300,40]].map(([t,x,y],i)=>`<g class="grleaf" style="animation-delay:${i*.25}s"><ellipse cx="${x}" cy="${y}" rx="${t.length*6.4+22}" ry="28" fill="#E1F3F1" stroke="#0F766E" stroke-width="4"/><text x="${x}" y="${y+7}" text-anchor="middle" class="st5">${t}</text></g>`).join('')}
    <rect x="212" y="236" width="176" height="44" rx="12" fill="#BE123C"/><text x="300" y="265" text-anchor="middle" class="st2 w">Trẻ béo phì</text>
    <path d="M40 300H560" stroke="#14272B" stroke-width="4"/>
    <g class="grroot"><path d="M300 300v40M300 316l-120 30M300 316l120 30M180 346l-50 34M180 346l40 34M420 346l-40 34M420 346l50 34" stroke="#C2410C" stroke-width="7" stroke-linecap="round" fill="none"/>
     ${[['Đồ ăn nhanh',180,340],['Ít vận động',420,340]].map(([t,x,y])=>`<rect x="${x-62}" y="${y-18}" width="124" height="30" rx="9" fill="#fff" stroke="#C2410C" stroke-width="3"/><text x="${x}" y="${y+3}" text-anchor="middle" class="st5">${t}</text>`).join('')}
     ${[['Rẻ, tiện',120,398],['Cha mẹ bận',230,398],['Ngồi học lâu',380,398],['Thiếu sân chơi',490,398]].map(([t,x,y])=>`<text x="${x}" y="${y}" text-anchor="middle" class="st5" style="fill:#C2410C">${t}</text>`).join('')}</g></svg>
   <p class="grcap">Rễ = nguyên nhân (hỏi <b>vì sao</b> 2 lần) · tán = giải pháp theo <b>3 tầng</b></p></div>
  <div class="grq">${Q.map((q,i)=>`<div class="grc" data-s="${i+2}"><span class="grn">${i+1}</span><div><b>${q[0]}</b><p>${q[1]}</p><div class="grf"><i>Hỏi tiếp</i>${q[2].map(x=>`<span>${x}</span>`).join('')}</div></div></div>`).join('')}
   <p class="grend" data-s="5"><b>Lưu ý:</b> đề hỏi <b>effects / impacts</b> là hỏi hậu quả, không phải giải pháp. Khi đó nhánh thứ hai của cây là <b>tác động đến cá nhân, gia đình, xã hội</b>.</p></div>
 </div>`;
 STEP.sFrame=(s,n)=>{n===5?SFX.chime():n===1?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}})();

/* worked example (document section 1): each "why", one follow-up, ending in the Super Idea it leads to */
(()=>{const f=$('#sFrameEx');if(!f)return;
 const C=[['Hỏi vì sao · lần 1','Các em buồn chán, tụ tập ngoài đường','Vì sao nữa?','Không có ai trò chuyện, không thuộc nhóm nào','11','Social Connectedness'],
          ['Hỏi vì sao · lần 2','Vì sao không có ai trò chuyện?','Nhà em thế nào?','Cha mẹ đi làm cả ngày, ông bà ở quê, mỗi nhà một căn hộ đóng cửa','29','Social Fragmentation'],
          ['Hỏi vì sao · nhánh khác','Vì sao không có chỗ chơi?','Đất đi đâu?','Dân đổ về thành phố, đất dành xây nhà, không còn sân chơi','28','Infrastructure Overload'],
          ['Ai còn bị ảnh hưởng?','Ngoài các em?','Gia đình, khu phố, thành phố?','Hàng xóm mất an toàn, khu phố mất gắn kết, gia đình lo lắng','',''],
          ['Kiểm tra giải pháp','CLB, sân thể thao miễn phí','Đánh vào nguyên nhân nào?','Buồn chán và thiếu gắn kết; rẻ hơn xử lý vi phạm sau này','5','Prevention over Remediation · trục 1'],
          ['Vì sao cách cũ chưa hiệu quả?','Chỉ phạt nặng hơn','Gốc có đổi không?','Không: các em vẫn không có chỗ chơi, không có người quan tâm','','']];
 f.dataset.steps=13;
 f.innerHTML=`<div class="hdr"><h2>Cây nguyên nhân · ví dụ có đường đi</h2></div>
 <div class="fx2"><div class="fxp"><span class="mg" data-mg="tree"></span><p><span class="lab">Đề</span>Vì sao hành vi phản xã hội ở thanh thiếu niên tăng, và giải quyết thế nào?</p></div>
  <div class="fxg g6">${C.map((c,i)=>`<div class="fxc" data-s="${i*2+1}"><em>${c[0]}</em><b class="fxraw">${c[1]}</b>
    <p class="fxq"><i>Hỏi tiếp</i>${c[2]}</p><div class="fxa" data-s="${i*2+2}"><span>→ ${c[3]}</span>${c[4]?`<span class="si"><i>${c[4]}</i>${c[5]}</span>`:''}</div></div>`).join('')}</div>
  <p class="fxend" data-s="13"><b>Dừng hỏi</b> khi chạm tới một nguyên nhân có thể đặt giải pháp, rồi gọi tên nguyên lý cho mỗi nhánh: phạt nặng chỉ là phần ngọn, giải pháp phải chạm tới gốc.</p></div>`;
 STEP.sFrameEx=(s,n)=>{n===13?SFX.chime():n%2===0&&n?SFX.ding():n?SFX.pop(3):SFX.tick()}})();

/* ================= Tự chốt Super Ideas (document 2.7): example → why (A → B → C) → still true elsewhere? → name; one example per step, click a box to reveal ================= */
(()=>{const s=$('#sSuper');if(!s)return;
 const R=[['Thanh thiếu niên tham gia câu lạc bộ, thể thao ít có hành vi phản xã hội','Đô thị & xã hội',['Gặp gỡ, sinh hoạt chung có ý nghĩa','Cảm giác thuộc về','Được nâng đỡ tinh thần','Sức khỏe tinh thần tốt hơn'],'11','Social Connectedness','Sự gắn kết xã hội','mạng xã hội, học trực tuyến, làm việc từ xa, người cao tuổi, tình nguyện, hoạt động cộng đồng'],
  ['Dân đổ về Hà Nội, TP.HCM làm giá nhà tăng, bệnh viện quá tải','Đô thị & xã hội',['Dân số tăng nhanh','Nhu cầu dịch vụ công tăng','Hạ tầng quá tải','Chất lượng sống giảm'],'28','Infrastructure Overload','Quá tải cơ sở hạ tầng','đô thị hóa, nhập cư, nhà ở, ùn tắc giao thông, gia tăng dân số, giao thông công cộng'],
  ['Con cái lên thành phố làm việc, cha mẹ già ở quê cô đơn','Gia đình thay đổi',['Lối sống cá nhân, di chuyển nhiều','Gắn kết cộng đồng yếu đi','Ít hỗ trợ lẫn nhau','Cô lập xã hội'],'29','Social Fragmentation','Sự phân mảnh xã hội','chăm sóc người già, lối sống đô thị, quan hệ gia đình, chủ nghĩa cá nhân, công nghệ hiện đại']];
 s.dataset.steps=R.length+1;
 s.innerHTML=`<div class="hdr"><h2>Tự chốt Super Ideas</h2><ol class="sp3"><li><i>1</i>Chọn ví dụ</li><li><i>2</i>Hỏi vì sao: A → B → C</li><li><i>3</i>Còn đúng ở đâu? Đặt tên</li></ol></div>
 <div class="one spw">${R.map((r,i)=>`<div class="spr" data-o="${i+1}">
   <div class="spx"><span class="lab">Kiến thức nền · ${r[1]}</span><p>${r[0]}</p></div>
   <div class="spcol"><div class="spb" tabindex="0"><span class="lab">Vì sao? Cơ chế</span><div class="spa spch">${r[2].map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('')}</div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Super Idea</span><div class="spa"><b class="spn"><i>${r[3]}</i>${r[4]}</b><span class="spvn">${r[5]}</span></div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Dùng cho đề nào khác?</span><div class="spa"><p>${r[6]}</p></div><p class="spph">?</p></div></div></div>`).join('')}
  <div class="spr" data-o="${R.length+1}"><div class="spsum">${R.map(r=>`<span class="spn"><i>${r[3]}</i>${r[4]}</span>`).join('')}</div>
   <p class="spre"><b>Dùng lại từ chuyên đề khác:</b> 5 Prevention over Remediation (Chuyên đề 1) cho đề y tế, béo phì · 4 Equality of Opportunity (Chuyên đề 1) cho đề y tế toàn dân, bình đẳng giới · 10 Financial Security (Chuyên đề 2) cho đề sinh con muộn, nhà ở · 12 Autonomy (Chuyên đề 2) cho đề vai trò giới · 24 Early Intervention (Chuyên đề 4) cho đề hành vi phản xã hội.</p>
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
  <div class="rbs" data-s="2"><span class="lab">Câu mẫu · Hội phụ huynh đáp Người lao động nhập cư</span><p><span class="cp"><b>Admittedly,</b> using central land for a park may seem a luxury when many families cannot afford housing.</span> <span class="rp"><b>Nevertheless,</b> housing estates without shared spaces become places only to sleep, and children from low-income families need somewhere to play just as much as anyone else.</span></p></div>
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
 A:{look:[['Ageing Population',[1,5,10,11,23,29]],['Health & Obesity',[3,5,6,9,15,24]],['Employment',[7,8,10,12,19,23]]],pick:[1,23,5],
  r:[{n:1,name:'Opportunity Cost',vn:'Chi phí cơ hội',from:'Chuyên đề 1',use:'Thân bài 1 · vấn đề',side:'cp',
      gen:['Nguồn lực công có hạn','Nhiều ưu tiên tranh nhau','Bớt tiền cho dịch vụ thiết yếu khác'],
      de:['Ít người đi làm nuôi nhiều người hưu','Quỹ lương hưu, bệnh viện căng','Ngân sách dồn cho y tế, bớt cho trường, hạ tầng'],
      kn:'Mảng 2.1: Việt Nam 2025 tuổi thọ 74,7, sinh 1,93 con/phụ nữ (dưới 2,1); 2030 khoảng 18 triệu người từ 60 tuổi; mô hình gia đình 4-2-1.',v:['ageing population','pension system','labour shortage']},
     {n:23,name:'Lifelong Learning and Adaptability',vn:'Học tập suốt đời, thích nghi',from:'Chuyên đề 4',use:'Thân bài 2 · giải pháp 1',side:'rp',
      gen:['Xã hội đổi nhanh','Kỹ năng lỗi thời','Học liên tục','Có việc làm lâu dài'],
      de:['Sống lâu hơn, khỏe lâu hơn','Nâng dần tuổi nghỉ hưu','Người lớn tuổi cập nhật kỹ năng, làm tiếp','Bớt áp lực lương hưu, bớt thiếu lao động'],
      kn:'Mảng 2.1: nâng dần tuổi nghỉ hưu, thu hút lao động nước ngoài; người già khỏe vẫn đóng góp qua việc bán thời gian, tình nguyện, trông cháu.',v:['life expectancy','raise the retirement age']},
     {n:5,name:'Prevention over Remediation',vn:'Phòng ngừa hơn khắc phục',from:'Chuyên đề 1',use:'Thân bài 2 câu cuối + kết bài',side:'rp',
      gen:['Can thiệp sớm','Giảm rủi ro sau này','Bớt chi phí khắc phục','Tiết kiệm lâu dài'],
      de:['Y tế dự phòng, chăm sóc tại cộng đồng','Người già khỏe, tự lập lâu hơn','Ít phải nằm viện','Rẻ hơn nhiều so với điều trị'],
      kn:'Mảng 2.1, 2.4: chăm sóc người già tại cộng đồng, khám định kỳ, tiêm chủng; phòng bệnh rẻ hơn chữa bệnh.',v:['preventive healthcare']}]},
 B:{look:[['Crime & Punishment',[3,4,5,10,18,24]],['Family & Children',[7,11,12,21,24,29]],['Urbanisation',[15,27,28,29]]],pick:[29,11,5],
  r:[{n:29,name:'Social Fragmentation',vn:'Phân mảnh xã hội',from:'Chuyên đề 5',use:'Thân bài 1 · nguyên nhân gốc',side:'cp',
      gen:['Lối sống cá nhân, di chuyển nhiều','Gắn kết cộng đồng yếu đi','Ít hỗ trợ lẫn nhau','Cô lập xã hội'],
      de:['Cha mẹ đi làm cả ngày, ông bà ở quê','Mỗi nhà một căn hộ đóng cửa','Không ai trò chuyện, nhắc nhở','Lên mạng, ra đường tìm chỗ thuộc về'],
      kn:'Mảng 2.2, 2.5: gia đình hạt nhân, sống xa gia đình; gia đình ít quan tâm, nội dung bạo lực trên mạng, thiếu hoạt động cộng đồng.',v:['nuclear family','antisocial behaviour','social cohesion']},
     {n:11,name:'Social Connectedness',vn:'Gắn kết xã hội',from:'Chuyên đề 5',use:'Thân bài 2 · giải pháp chính',side:'rp',
      gen:['Sinh hoạt chung có ý nghĩa','Cảm giác thuộc về','Được nâng đỡ tinh thần','Sức khỏe tinh thần tốt hơn'],
      de:['CLB, đội bóng có huấn luyện viên','Có bạn, có người để ý mình','Bớt buồn chán, bớt gây chú ý bằng hành vi xấu','Biết tôn trọng người khác'],
      kn:'Mảng 2.5: câu lạc bộ thanh thiếu niên, thể thao, giáo dục công dân, cha mẹ dành thời gian cho con.',v:['mental health','social cohesion']},
     {n:5,name:'Prevention over Remediation',vn:'Phòng ngừa hơn khắc phục',from:'Chuyên đề 1',use:'Thân bài 2 câu cuối + kết bài',side:'rp',
      gen:['Can thiệp sớm','Giảm rủi ro sau này','Bớt chi phí khắc phục','Tiết kiệm lâu dài'],
      de:['CLB, sân chơi miễn phí','Ít em sa vào vi phạm','Ít phải xử lý, phạt về sau','Rẻ hơn; phạt nặng không đổi được gốc'],
      kn:'Mảng 2.5: phạt nặng hơn chỉ xử lý phần ngọn; nghèo đói, thất nghiệp là gốc rễ của nhiều tội nhỏ.',v:['root cause','poverty']}]},
 C:{look:[['Gender Equality',[4,12,19]],['Family & Children',[7,11,12,21,24,29]],['Employment',[7,8,10,12,19,23]]],pick:[19,12,4],
  r:[{n:19,name:'Human Capital Development',vn:'Phát triển vốn con người',from:'Chuyên đề 4',use:'Thân bài 1 · lý do chính',side:'cp',
      gen:['Đầu tư cho giáo dục','Kiến thức, kỹ năng tốt hơn','Năng suất cao hơn','Kinh tế cạnh tranh hơn'],
      de:['Phụ nữ học đại học nhiều','Việc chuyên môn, lương cao','Nhiều nhà mẹ kiếm nhiều hơn','Ai thu nhập thấp hơn ở nhà: thường là bố'],
      kn:'Mảng 2.3: phụ nữ học vấn, thu nhập ngày càng cao; mô hình đàn ông là trụ cột kinh tế đang thay đổi.',v:['breadwinner','stay-at-home father']},
     {n:12,name:'Autonomy and Intrinsic Motivation',vn:'Tự chủ và động lực nội tại',from:'Chuyên đề 2',use:'Thân bài 1 · chính sách',side:'cp',
      gen:['Quyền tự chủ','Cảm giác làm chủ','Động lực nội tại','Gắn bó, làm tốt hơn'],
      de:['Phép chăm con riêng cho bố','Bố tự chọn ở nhà','Chăm con thành việc của mình','Chuyện bình thường của đàn ông'],
      kn:'Mảng 2.3: Thụy Điển cho 480 ngày nghỉ chăm con có lương, một phần dành riêng cho bố; không dùng là mất.',v:['parental leave']},
     {n:4,name:'Equality of Opportunity',vn:'Bình đẳng cơ hội',from:'Chuyên đề 1',use:'Thân bài 2 · tích cực + kết bài',side:'rp',
      gen:['Điều kiện xuất phát khác nhau','Cơ hội khác nhau','Bất bình đẳng kéo dài'],
      de:['Việc nhà chia theo năng lực, thu nhập','Phụ nữ giỏi không phải bỏ nghề','Con thấy bình đẳng là bình thường'],
      kn:'Mảng 2.3: rào cản lớn nhất là định kiến giới; bình đẳng giới: đánh giá theo năng lực, không theo giới tính.',v:['gender stereotypes','gender equality']}]}};
$$('.slide.psi').forEach(s=>{const D=SI[s.dataset.w],R=D.r;s.dataset.steps=1+R.length*2;
  const ch=a=>a.map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('');
  const borrowed=D.pick.filter(p=>!D.look.some(l=>l[1].includes(p)));
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="siw">
   <div class="silook" data-s="1"><span class="lab">Tra ma trận chủ đề × Super Ideas · chọn 2–3</span>${D.look.map(l=>`<span class="sirow"><b>${l[0]}</b>${l[1].map(n=>`<i class="${D.pick.includes(n)?'pk':''}">${n}</i>`).join('')}</span>`).join('')}</div>
   <div class="sihd"><span>Super Idea · dùng ở đâu</span><span>③ Cơ chế A → B → C, rồi kể lại bằng ví dụ của đề</span><span>④ Kiến thức nền làm ý cụ thể</span></div>
   ${R.map((r,i)=>`<div class="sir" data-s="${2+i*2}">
     <div class="sic ${r.side}"><span class="si"><i>${r.n}</i>${r.name}</span><em>${r.vn}${r.from!=='Chuyên đề 5'?' · mượn '+r.from:''}</em><b class="siuse">${r.use}</b></div>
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
 A:{tree:'Thân bài 2 · giải pháp khớp từng vấn đề',mg:'elder',S:[
  ['P · Luận điểm','br','Chính phủ có nhiều cách gỡ các vấn đề trên','Governments can take several …','Governments can take several measures to tackle these problems.'],
  ['E · Giải pháp 1','q1','Nâng dần tuổi hưu: người ta sống lâu, còn khỏe','Firstly, the retirement age could be …, as people now …','Firstly, the retirement age could be raised gradually, as people now enjoy a longer <span class="vb">life expectancy</span> and many are still healthy enough to work.',23],
  ['R · Khớp vấn đề','q2','Gỡ áp lực lương hưu và thiếu lao động','This would ease … and reduce …','This would ease the pressure on the <span class="vb">pension system</span> and reduce the <span class="vb">labour shortage</span>.',23],
  ['E · Giải pháp 2','q3','Lao động trẻ nước ngoài lấp chỗ trống','Secondly, attracting … to sectors such as … would …','Secondly, attracting young foreign workers to sectors such as healthcare and construction would fill the remaining gaps in the workforce.'],
  ['R · Giải pháp 3','ck','Y tế dự phòng, chăm sóc cộng đồng: rẻ hơn điều trị','Finally, investment in … would help …, which costs far less than …','Finally, investment in <span class="vb">preventive healthcare</span> and community care centres would help older people stay healthy and independent for longer, which costs far less than hospital treatment.',5]]},
 B:{tree:'Thân bài 2 · giải pháp khớp nguyên nhân',mg:'sport',S:[
  ['P · Luận điểm','br','Cho các em cảm giác thuộc về','The most effective solution is to give young people …','The most effective solution is to give young people a sense of belonging in their community.'],
  ['E · Giải thích','q1','CLB, thể thao miễn phí thay đường phố','Local authorities should open …, where teenagers can … instead of …','Local authorities should open youth clubs and free sports programmes, where teenagers can spend their free time with friends and trained coaches instead of on the streets.',11],
  ['E · Hệ quả','q2','Có nhóm, có người để ý → bớt buồn chán','Being part of a team or a club gives them …, which reduces …','Being part of a team or a club gives them people who notice and support them, which reduces both boredom and the need to seek attention through bad behaviour.',11],
  ['E · Thêm giải pháp','q3','Giáo dục công dân, thời gian với cha mẹ','In addition, … at school and … at home would teach children to …','<b>In addition,</b> civic education at school and more time with parents at home would teach children to respect others from an early age.'],
  ['R · Kết đoạn','ck','Rẻ hơn xử phạt; phạt nặng không đổi gốc','Such programmes are far cheaper than …, whereas harsher punishment alone …','Such programmes are far cheaper than dealing with offences later, whereas harsher punishment alone does not change the <span class="vb">root causes</span>, as young offenders return to the same empty streets and empty homes.',5]]}};
$$('.wslide').forEach(s=>{const D=WR[s.dataset.w],S=D.S,E=S.length;s.dataset.steps=E;
  $('.wplan',s).innerHTML=`<div class="wtree"><span class="mg" data-mg="${D.mg}"></span><b>${D.tree}</b></div><ol class="wlist">${S.map(x=>`<li><span class="wsrc ${x[1]}">${x[0]}${x[5]?`<i class="sin" title="${SIN[x[5]]}">${x[5]}</i>`:''}</span><span class="wleaf">${esc(x[2])}</span></li>`).join('')}</ol>`;
  $('.wmain',s).innerHTML=S.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${S.length}</span><div class="wfrom"><span class="wsrc ${x[1]}">${x[0]}</span>${x[5]?sic(x[5]):''}<span class="wleaf">${esc(x[2])}</span></div><p class="hnt">${x[3]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[4]}</p></div>`).join('')+
   `<div class="ws all" data-k="${S.length}"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${S.map((x,i)=>D.rebut?`<span class="${x[1]==='ph'?'cp':'rp'}">${x[4]}</span>`:x[4]).join(' ')}</p></div></div></div>`;
  STEP[s.id]=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
    s.classList.toggle('full',n===E);if(n===E)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===E?SFX.chime():SFX.pop(n+1)}});
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});

const SAMP={"A": ["In many countries, people are living longer while fewer babies are being born, so older people make up a growing share of the population. This trend puts heavy pressure on public finances and health services, but these problems can be eased through sensible labour and healthcare policies.", "The most serious problem is economic. As the number of retired people rises and the number of young workers falls, a shrinking workforce has to support more and more pensioners through its taxes. This puts enormous pressure on the <span class=\"vb\">pension system</span> and creates a <span class=\"vb\">labour shortage</span> in sectors such as manufacturing and nursing. <b>At the same time,</b> older people need more medical care, so hospitals become overcrowded and governments have to spend a growing share of their budgets on healthcare, leaving less money for schools and infrastructure. <b>More seriously,</b> much of the burden falls on families: where most couples now have only one or two children, a single working adult may eventually have to look after two parents and four grandparents.", "Governments can take several measures to tackle these problems. Firstly, the retirement age could be raised gradually, as people now enjoy a longer <span class=\"vb\">life expectancy</span> and many are still healthy enough to work. This would ease the pressure on the <span class=\"vb\">pension system</span> and reduce the <span class=\"vb\">labour shortage</span>. Secondly, attracting young foreign workers to sectors such as healthcare and construction would fill the remaining gaps in the workforce. Finally, investment in <span class=\"vb\">preventive healthcare</span> and community care centres would help older people stay healthy and independent for longer, which costs far less than hospital treatment.", "<b>In conclusion,</b> an <span class=\"vb\">ageing population</span> strains pension systems, workforces and hospitals, and places a heavy burden on families. Raising the retirement age gradually, welcoming foreign workers and investing in preventive care would allow societies to support their older citizens without sacrificing the needs of younger generations."], "B": ["It is often claimed that <span class=\"vb\">antisocial behaviour</span>, from vandalism to rudeness in public, is becoming more common. In my view, it is mainly caused by weak family ties and a lack of activities for young people, and the best response is to give them a sense of belonging rather than harsher punishment.", "The main cause lies in the way many modern families live. In big cities, parents often work long hours while grandparents stay in their home towns, so many teenagers have nobody to talk to after school. Without guidance at home, they spend hours online, where violent content can make aggression seem normal. <b>At the same time,</b> rapid urban growth has turned many open spaces into housing, leaving young people nowhere to play sport or meet friends. Bored and unsupervised, some of them gather on the streets, where vandalism and reckless driving often begin.", "The most effective solution is to give young people a sense of belonging in their community. Local authorities should open youth clubs and free sports programmes, where teenagers can spend their free time with friends and trained coaches instead of on the streets. Being part of a team or a club gives them people who notice and support them, which reduces both boredom and the need to seek attention through bad behaviour. <b>In addition,</b> civic education at school and more time with parents at home would teach children to respect others from an early age. Such programmes are far cheaper than dealing with offences later, whereas harsher punishment alone does not change the <span class=\"vb\">root causes</span>, as young offenders return to the same empty streets and empty homes.", "<b>In conclusion,</b> antisocial behaviour largely stems from weak family supervision, harmful online content and a lack of places for young people to go. Youth clubs, sports and civic education, rather than harsher punishment alone, would tackle these root causes."], "C": ["In many families today, the father stays at home to look after the children while the mother goes out to work. This shift is largely the result of women's rising education and earnings, and I believe it is a positive development for both families and society.", "The main reason for this trend is that women are now as well educated as men and often earn as much or more. When a couple has a young child and one parent needs to stay at home, it is logical for the lower earner to do so, and increasingly this is the father. Government policy has also played a part: in Sweden, part of the 480 days of <span class=\"vb\">paid parental leave</span> is reserved for fathers and is lost if they do not use it, so caring for a baby has become a normal part of a man's life.", "<span class=\"cp\"><b>Admittedly,</b> a <span class=\"vb\">stay-at-home father</span> may still face <span class=\"vb\">gender stereotypes</span>, as some people regard a man who does not earn money as weak.</span> <span class=\"rp\"><b>However,</b> this prejudice is a barrier to overcome rather than a reason to return to traditional <span class=\"vb\">gender roles</span>. When childcare is shared according to income and ability instead of gender, highly skilled women can continue their careers, so the education that society has invested in them is not wasted. <b>More importantly,</b> children who see both parents working and caring grow up with a balanced model of family life, which helps the next generation to regard <span class=\"vb\">gender equality</span> as normal.</span>", "<b>In conclusion,</b> more fathers are staying at home mainly because women's education and earnings have risen and because policies such as reserved parental leave encourage men to share childcare. Despite lingering prejudice, this is a positive trend, as it makes the best use of both parents' talents and passes on a fairer model of family life."]};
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
 A:{en:'In many countries, the <span class="pk dt">proportion of older people</span> is <span class="pk pv">steadily increasing</span>. <span class="pk db">What problems does this cause, and what measures could be taken to solve them?</span>',
  c:[['dt','Đối tượng','the proportion of older people (the whole society)','Cả xã hội có tỷ lệ người già tăng, không chỉ từng cụ già.','Viết về cách con cháu nên đối xử với ông bà là lệch đối tượng.'],
     ['pv','Phạm vi','problems caused by an ageing population','Vấn đề do dân số già gây ra: kinh tế, y tế, gia đình.','Giải thích vì sao sinh ít, sống lâu: đó là nguyên nhân, đề không hỏi.'],
     ['db','Dạng bài','Problem – Solution (2 câu hỏi)','Trả lời đủ cả hai; mỗi giải pháp khớp với một vấn đề đã nêu.','Giải pháp chung chung ("raise awareness") không gỡ vấn đề nào.']]},
 B:{en:'Many people think there is an increase in <span class="pk dt">antisocial behaviors</span> and <span class="pk pv">a lack of respect for others</span>. <span class="pk db">What do you think are the causes of this and how to improve the situation?</span>',
  c:[['dt','Đối tượng','antisocial behaviour (often among young people)','Hành vi gây hại, thiếu văn minh nơi công cộng; đề thường bàn ở giới trẻ.','Viết sang tội phạm nghiêm trọng (giết người, ma túy) là lệch đối tượng.'],
     ['pv','Phạm vi','its increase + a lack of respect for others','Vì sao tăng, vì sao thiếu tôn trọng người khác.','Chỉ liệt kê các loại hành vi, không giải thích vì sao.'],
     ['db','Dạng bài','Causes – Solutions (ý kiến của em)','Mỗi giải pháp đánh vào một nguyên nhân đã nêu ở thân bài 1.','Chỉ đề xuất phạt nặng hơn: không chạm tới nguyên nhân gốc.']]},
 C:{en:'These days, more <span class="pk dt">fathers</span> <span class="pk pv">stay at home and take care of their children</span> while <span class="pk dt">mothers</span> <span class="pk pv">go out to work</span>. <span class="pk db">What could be the reason for this? Is it a positive or negative development?</span>',
  c:[['dt','Đối tượng','fathers and mothers with young children','Cha mẹ có con nhỏ; tác động tới cả con và xã hội.','Viết về người độc thân, việc nhà nói chung là lệch đối tượng.'],
     ['pv','Phạm vi','the role swap: father at home, mother at work','Lý do của việc đổi vai, và đổi vai đó tốt hay xấu.','Bàn chung "phụ nữ có nên đi làm" là rộng hơn đề.'],
     ['db','Dạng bài','Two-part: Reason + Positive / Negative','Trả lời đủ 2 câu; nói rõ tích cực hay tiêu cực ngay ở mở bài.','Chỉ trả lời câu 1, hoặc không chọn phía.']]}};
const TRUC={
 A:['Trục 5 · dân số già','Vấn đề thật: ít người đi làm phải nuôi nhiều người già. Mượn thêm trục 1 (ngân sách lương hưu, y tế) và trục 2 (thiếu lao động).','Thấy "older people" mà chỉ kể chuyện ông bà cô đơn.'],
 B:['Trục 5 · hành vi phản xã hội','Vấn đề thật: vì sao các em không thấy mình thuộc về cộng đồng. Mượn thêm trục 4 (cha mẹ, giáo dục công dân) và trục 1 (phòng ngừa rẻ hơn xử phạt).','Thấy "antisocial" mà chỉ đòi phạt nặng, lắp thêm camera.'],
 C:['Trục 5 · vai trò giới','Vấn đề thật: ai kiếm tiền, ai chăm con nên theo năng lực hay theo giới. Mượn thêm trục 4 (học vấn của phụ nữ) và trục 1 (chính sách nghỉ chăm con).','Thấy "fathers" mà viết về bố nghiêm khắc, cách dạy con.']};
$$('.slide.pana').forEach(s=>{const D=ANA[s.dataset.w],T=TRUC[s.dataset.w];s.dataset.steps=4;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="wana"><div class="wapr"><p>${D.en}</p></div>
   <div class="acs a4"><div class="ac tr" data-s="1"><span class="lab">Trục</span><b>${T[0]}</b><p>${T[1]}</p><p class="atr"><em>Bẫy</em>${T[2]}</p></div>${D.c.map((c,i)=>`<div class="ac ${c[0]}" data-s="${i+2}"><span class="lab">${c[1]}</span><b>${c[2]}</b><p>${c[3]}</p><p class="atr"><em>Bẫy</em>${c[4]}</p></div>`).join('')}</div></div>`;
  STEP[s.id]=(s,n)=>{['dt','pv','db'].forEach((k,i)=>s.classList.toggle('h'+k,n===i+2));n?SFX.pop(n+2):SFX.tick()}});

/* step 5 · outline: roof (opinion) → body roles → topic points → chains or counter-argument → linear order (out-of-scope bricks dropped) */
const OUT={
 A:{roof:'Gây áp lực kinh tế và y tế; gỡ bằng chính sách lao động và y tế',end:'Tóm tắt vấn đề – giải pháp; hỗ trợ người già mà không hy sinh thế hệ trẻ',esi:[5],s4:'Thân bài 1: chuỗi vấn đề',
  b1:{lab:'Câu hỏi 1 · vấn đề',si:[1],pt:'Vấn đề nặng nhất là kinh tế',ch:['Ít người đi làm, nhiều người hưu','Lương hưu căng, thiếu lao động','Người già cần chữa nhiều → bệnh viện quá tải','Ngân sách dồn y tế, bớt cho trường','(nặng hơn) Gánh nặng 4-2-1 lên gia đình'],cut:[['Người già cô đơn','đúng, nhưng đề hỏi vấn đề của cả nước; giữ cho đề khác']]},
  b2:{lab:'Câu hỏi 2 · giải pháp khớp vấn đề',si:[23,5],pt:'Chính phủ có nhiều cách',ch:['Nâng dần tuổi hưu','Bớt áp lực lương hưu, thiếu lao động','Lao động nước ngoài lấp chỗ trống','Y tế dự phòng: rẻ hơn điều trị'],cut:[['Khuyến khích sinh thêm con','20 năm sau mới có tác dụng, không gỡ vấn đề hiện tại']]}},
 B:{roof:'Gốc là gia đình lỏng lẻo, thiếu chỗ sinh hoạt → cho các em cảm giác thuộc về',end:'Nhắc lại gốc; CLB, thể thao, giáo dục công dân thay cho chỉ phạt nặng',esi:[5],s4:'Thân bài 1: chuỗi nguyên nhân',
  b1:{lab:'Câu hỏi 1 · nguyên nhân',si:[29],pt:'Gốc nằm ở cách gia đình hiện đại sống',ch:['Cha mẹ đi làm cả ngày, nhà đóng cửa','Không ai trò chuyện, hướng dẫn','Bạo lực trên mạng thành bình thường','Đô thị hóa lấy mất sân chơi','Buồn chán, ra đường → phản xã hội'],cut:[]},
  b2:{lab:'Câu hỏi 2 · giải pháp khớp nguyên nhân',si:[11,5],pt:'Cho các em cảm giác thuộc về',ch:['CLB, thể thao miễn phí','Có nhóm, có người để ý','Giáo dục công dân, thời gian với cha mẹ','Rẻ hơn xử lý vi phạm'],cut:[['Lắp thêm camera, phạt nặng hơn','chỉ xử lý phần ngọn; gốc vẫn còn']]}},
 C:{roof:'Lý do: phụ nữ học cao, kiếm nhiều; đây là xu hướng tích cực',end:'Tích cực dù còn định kiến: dùng hết tài năng của cả bố và mẹ',esi:[4],s4:'Thân bài 1: chuỗi lý do',
  b1:{lab:'Câu hỏi 1 · lý do',si:[19,12],pt:'Phụ nữ học cao, kiếm nhiều ngang hoặc hơn nam',ch:['Phụ nữ tốt nghiệp đại học nhiều','Việc chuyên môn lương cao','Ai thu nhập thấp hơn thì ở nhà: ngày càng là bố','(thêm) Chính sách: phép riêng cho bố'],cut:[]},
  b2:{lab:'Câu hỏi 2 · tích cực (phản đề → phản bác)',si:[4],pt:'Phần lớn là tích cực',cp:['Bố ở nhà bị coi là thiếu bản lĩnh'],rp:['Định kiến là rào cản cần vượt, không phải lý do quay lại','Chia việc theo năng lực → mẹ không phải bỏ nghề','Con thấy mô hình cân bằng → bình đẳng thành bình thường']}}};
const OS0=['Mái: quan điểm cá nhân','Thân bài: mỗi đoạn một vai','Luận điểm: câu chủ đề','Phản đề → phản bác','Sắp xếp tuyến tính'];
$$('.slide.pout').forEach(s=>{const D=OUT[s.dataset.w];s.dataset.steps=5;const OS=OS0.slice();if(D.s4)OS[3]=D.s4;
  const chain=(b,st)=>`<div class="och" data-s="${st}">${b.ch.map((x,i)=>`${i?'<span class="oar"></span>':''}<span class="ocn">${x}</span>`).join('')}</div>`+(b.cut&&b.cut.length?`<div class="ocut" data-s="${st}">${b.cut.map(x=>`<span><s>${x[0]}</s><em>${x[1]}</em></span>`).join('')}</div>`:'');
  const body=(b,cl,tag,st)=>`<div class="orow ${cl}" data-s="2"><span class="otag">${tag}</span><div class="obd"><b class="orl">${b.lab}${(b.si||[]).map(sic).join('')}</b><p class="wopt" data-s="3">${b.pt}</p>
      ${b.cp?`<div class="ocr" data-s="${st}"><div class="ocp"><em>Phản đề · ngắn</em>${b.cp.map(x=>`<span>${x}</span>`).join('')}</div><span class="oar"></span><div class="orp"><em>Phản bác · dài hơn</em>${b.rp.map(x=>`<span>${x}</span>`).join('')}</div></div>`:chain(b,st)}</div></div>`;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="otl"><ol class="osl">${OS.map((t,i)=>`<li data-k="${i+1}"><i>${i+1}</i>${t}</li>`).join('')}</ol>
   <div class="obp">
    <div class="orow roof" data-s="1"><span class="otag">Mở bài</span><p><span class="mg" data-mg="house"></span>${D.roof}</p></div>
    ${body(D.b1,'ob1','Thân bài 1',4)}${body(D.b2,'ob2','Thân bài 2',5)}
    <div class="orow roof" data-s="1"><span class="otag">Kết bài</span><p><span class="mg" data-mg="house"></span>${D.end}${(D.esi||[]).map(sic).join('')}</p></div>
   </div></div>`;
  STEP[s.id]=(s,n)=>{$$('.osl li',s).forEach(l=>{const k=+l.dataset.k;l.classList.toggle('cur',k===n);l.classList.toggle('dn',k<n)});n===5?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}});

/* step 6 · the sample essay, one paragraph per click; linking words bold, vocabulary highlighted, counter-argument / rebuttal shaded */
const TAGS={A:['Mở bài · mái','Thân bài 1 · vấn đề','Thân bài 2 · giải pháp','Kết bài · mái'],B:['Mở bài · mái','Thân bài 1 · nguyên nhân','Thân bài 2 · giải pháp','Kết bài · mái'],C:['Mở bài · mái','Thân bài 1 · lý do','Thân bài 2 · tích cực (phản đề → phản bác)','Kết bài · mái']};
const TAG=['roof','e1','e2','roof'];
const SIT={A:[[],[1],[23,5],[5]],B:[[],[29],[11,5],[5]],C:[[],[19,12],[4],[4]]};
$$('.slide.psam').forEach(s=>{const E=SAMP[s.dataset.w],G=SIT[s.dataset.w],T=TAGS[s.dataset.w];s.dataset.steps=4;
  const wc=E.map(p=>p.replace(/<[^>]+>/g,'')).join(' ').split(/\s+/).filter(Boolean).length;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2><span class="wc">${wc} words · band 7.0+</span></div>
  <div class="essay">${[[0,1],[2,3]].map(c=>`<div class="ecol">${c.map(i=>`<div class="ep" data-s="${i+1}"><span class="etag ${TAG[i]}">${T[i]}</span>${G[i].map(sic).join('')}<p>${E[i]}</p></div>`).join('')}</div>`).join('')}</div>`});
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
const DRAFT_KEY='wt2soc:draft1';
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
