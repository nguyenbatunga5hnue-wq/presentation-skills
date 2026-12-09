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
const LENS=[['ax1','Chính phủ & ngân sách','Cấm = <span class="vt" data-en="state intervention">can thiệp nhà nước</span>',1],
 ['ax2','Công nghệ & lao động','Xe buýt điện, xe máy điện',1],
 ['ax3','Môi trường','Ít khói bụi, ít ồn',1],
 ['ax4','Giáo dục & con người','Ít ý',0],
 ['ax5','Xã hội & sức khỏe','Đi bộ khỏe hơn · người già khó đi lại',1],
 ['ax6','Văn hóa & toàn cầu hóa','Phố đi bộ hút du khách',1]];
const lz=(l,i)=>`<div class="lz${l[3]?'':' weak'}" data-k="${i+1}"><span class="lc"><i>${i+1}</i><span class="mg" data-mg="${l[0]}"></span></span><div class="lt"><b>${l[1]}</b><p class="lid">${l[2]}</p></div></div>`;
$('#sLens .lensw').innerHTML=`<div class="lcol">${LENS.slice(0,3).map(lz).join('')}</div>
 <div class="lmid"><span class="mg lmg" data-mg="road"></span><div class="lpq"><span class="lab">Đề lạ</span><p>Cấm xe máy ở trung tâm thành phố?</p></div><p class="lend">Chọn <b>2–3</b> lăng kính mạnh nhất</p></div>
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


/* ================= the lesson as one building journey: blueprint → foundation (axis-1 knowledge) → bricks (meeting) → build each prompt's house ================= */
const AXC=['#1F5FD6','#8E3FB0','#18794E','#C25E0C','#B42318','#0E7490'];
const AXN=['Chính phủ & ngân sách','Công nghệ & lao động','Môi trường','Giáo dục & con người','Xã hội & sức khỏe','Văn hóa & toàn cầu hóa'];
/* small house that fills in stop by stop: 1 blueprint, 2 + foundation, 3 + bricks, 4 + frame and roof */
const miniHouse=k=>{const on=(i,c)=>k>=i?c:'none',ln=k>=4?'#8A5A34':'#8FB2F5',da=k>=4?'':' stroke-dasharray="4 3"';
  return `<svg viewBox="0 0 64 54" aria-hidden="true"><path d="M6 22L32 4L58 22z" fill="${on(4,'#E2622D')}" stroke="${k>=4?'#16213A':'#8FB2F5'}" stroke-width="2.5" stroke-linejoin="round"${da}/>
  <path d="M10 22v22M54 22v22M32 22v22M10 33h44" stroke="${ln}" stroke-width="2.5" fill="none"${da}/>
  ${k>=3?[0,1,2,3].map(i=>`<rect x="${12+(i%2)*21}" y="${24+Math.floor(i/2)*11}" width="18" height="7" rx="1.5" fill="${AXC[i]}"/>`).join(''):''}
  <rect x="4" y="44" width="56" height="8" rx="2" fill="${on(2,'#16213A')}" stroke="${k>=2?'#16213A':'#8FB2F5'}" stroke-width="2"${k>=2?'':' stroke-dasharray="4 3"'}/></svg>`};
const STOPS=[['Bản vẽ','Móng · tầng · gạch · mái'],['Đổ móng','Kiến thức trục 1 + từ vựng'],['Làm gạch','Phiên họp → ý'],['Xây nhà & viết','Đề 1 · 2 · 3 → bài mẫu']];
const SUBS=['Thuế','Ngân sách','Hàng hóa công','Hạ tầng','Văn hóa'];
const rmap=(at,sub,reveal)=>`<div class="rmap">${STOPS.map((s,i)=>`<div class="rst${i+1<at?' dn':''}${i+1===at?' cur':''}"${reveal?` data-s="${i+1}"`:''}>
  <span class="rmh">${miniHouse(i+1)}</span><b><i>${i+1}</i>${s[0]}</b><span class="rds">${s[1]}</span>
  ${i===1?`<span class="rsub">${SUBS.map((x,j)=>`<em class="${sub===j+1?'on':''}">${x}</em>`).join('')}</span>`:''}</div>`).join('<span class="rarr"></span>')}</div>`;
/* ================= P1 · the essay as a house: foundation = 6 axes, frame = thinking frame, bricks = lenses, roof = opinion ================= */
(()=>{const svg=$('#houseSvg');
  svg.innerHTML=`<g class="hfound" data-s="1">${['Thuế','Ngân sách','Hàng hóa công','Hạ tầng','Văn hóa'].map((t,i)=>`<rect x="${66+i*94.4}" y="352" width="90.4" height="46" rx="6" fill="${AXC[0]}" opacity="${1-i*.1}"/><text x="${111.2+i*94.4}" y="381" text-anchor="middle" class="fdt">${t}</text>`).join('')}<path d="M40 400h520" stroke="#10222B" stroke-width="5"/></g>
  <g class="hframe" data-s="2"><path d="M90 350V130M510 350V130M300 350V130M90 350H510M90 277H510M90 204H510M90 131H510" stroke="#8A5A34" stroke-width="9" stroke-linecap="round" fill="none"/></g>
  <g class="hbricks" data-s="4">${[0,1,2].map(f=>[0,1].map(h=>[0,1].map(r=>[0,1,2].map(k=>{const x=98+h*210+k*66+(r?16:0),y=139+f*73+r*31;return `<rect class="hb" style="animation-delay:${(f*12+h*6+r*3+k)*.03}s" x="${x}" y="${y}" width="${r&&k===2?44:60}" height="26" rx="3" fill="${AXC[(f+h+r+k)%6]}" opacity=".6"/>`}).join('')).join('')).join('')).join('')}</g>
  <g class="hroof" data-s="5"><path d="M60 132L300 22L540 132z" fill="#E2622D" stroke="#16213A" stroke-width="5" stroke-linejoin="round"/><text x="300" y="104" text-anchor="middle" class="st1 w">Quan điểm cá nhân</text></g>
  <g class="hfl" data-s="3">${['① Ngắn hạn: được gì ngay?','② Dài hạn: vài năm sau?','③ Xã hội: ai được, ai mất?'].map((t,i)=>`<g><rect x="145" y="${300-i*73-14}" width="310" height="34" rx="17" fill="#fff" stroke="#16213A" stroke-width="3"/><text x="300" y="${300-i*73+9}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}</g>`})();
STEP.sHouse=(s,n)=>{n===5?SFX.chime():n===4?SFX.zip():n?SFX.thud():SFX.tick()};

/* ================= P3 · Ideas Bank as a council session taken in turns, seen from the chair:
   one side proposes → the chair (the class) agrees or objects → agree: the other sides test the idea (3 turns);
   object: the proposer and allies persuade (3 turns) → the class settles A, B or both; a wrong pick shows why it is wrong,
   the right pick shows the answer and the Ideas Bank sentence from the lesson plan (verbatim). The minutes keep the chain. ================= */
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
/* six delegates at the table (drawn as motion graphics in the meeting room; the look of each seat stays, the roles are this topic's) */
const SEATS=[['dn','Doanh nghiệp'],['ld','Sở Giao thông'],['nt','Sở Văn hóa'],['bs','Sở Y tế'],['ph','Sở Tài chính'],['nd','Người dân']];
const SEATN=Object.fromEntries(SEATS);
/* motion: motion graphic, question, proposer [seat, view, keywords], agree branch (others test the idea), object branch (proposer + allies persuade),
   answer 'A'|'B'|'AB', what the class settles, why each wrong pick is wrong, Ideas Bank keys, which prompt it serves */
const MOT=[
 {mg:'metro',q:'Xây metro bằng tiền ngân sách?',pro:['ld','Đắt nhưng chở hàng triệu người, dùng hàng chục năm',['long-term investment','ease traffic congestion']],
  agree:[['ph','Cát Linh ≈ 18.000 tỷ, xây mất 10 năm',['cost']],['dn','Giao tư nhân vận hành: cạnh tranh nên rẻ hơn',['efficient']],['nd','Dân dọc tuyến chịu công trường nhiều năm',['disruption']]],
  oppose:[['ld','Tư nhân khó hoàn vốn: hàng chục năm mới có lãi',['no incentive']],['bs','Ít khói bụi hơn hàng nghìn xe máy',['air pollution']],['nd','Người không có xe cũng đi làm được',['public transport']]],
  ans:'AB',fin:'Nhà nước bỏ vốn xây, tư nhân vận hành, nhà nước giám sát',
  why:{A:'Bỏ qua cách vận hành hiệu quả của tư nhân',B:'Tư nhân không tự bỏ vốn xây metro'},src:['metro','priv'],for:'Gạch cho Đề 1'},
 {mg:'salary',q:'Bỏ thuế thu nhập, để dân giữ hết tiền?',pro:['nd','Tiền tôi làm ra, tôi muốn giữ hết',['keep all the money']],
  agree:[['ph','Không thuế thì lấy đâu tiền làm đường, trường, viện?',['tax revenue']],['bs','Hộ nghèo mất thẻ bảo hiểm y tế miễn phí',['basic services']],['nt','Trường công phải thu học phí trở lại',['public services']]],
  oppose:[['nd','Thuế có lúc bị lãng phí vào công trình vô ích',["taxpayers' money"]],['dn','Dân giữ tiền thì chi tiêu nhiều, kinh tế chạy',['spending']],['ld','Làm nhiều đóng nhiều: có công bằng không?',['hard work']]],
  ans:'B',fin:'Thuế lũy tiến giữ dịch vụ cơ bản cho cả người nghèo',
  why:{A:'Mất dịch vụ công, người nghèo thiệt nhất',AB:'Thu một nửa vẫn không đủ cho dịch vụ cơ bản'},src:['notax','fair'],for:'Gạch cho Đề 2'},
 {mg:'soda',q:'Đánh thuế nước ngọt có đường?',pro:['bs','Người dân uống ít đi, có thêm tiền cho y tế',['impose a tax on','tax revenue']],
  agree:[['nd','Người lớn có quyền tự chọn đồ uống',['personal freedom']],['dn','Doanh nghiệp nước giải khát bán ít đi',['sales']],['ph','Người nghèo chịu nặng hơn so với thu nhập',['unfair']]],
  oppose:[['bs','Béo phì, tiểu đường ở trẻ em đang tăng',['public health']],['ph','Tiền thuế thu về dùng cho bệnh viện',['tax revenue']],['nd','Không cấm ai: muốn uống vẫn mua được',['still a choice']]],
  ans:'A',fin:'Thuế không cấm ai: người lớn vẫn được chọn, chỉ là thói quen xấu đắt hơn',
  why:{B:'Tác hại sức khỏe lớn, cả xã hội trả viện phí',AB:'Thuế vốn đã để người lớn tự chọn: không cần thêm điều kiện'},src:['habit'],for:'Gạch cho Đề 2'},
 {mg:'lamp',q:'Giao tư nhân làm đèn đường, đường làng rồi thu phí?',pro:['dn','Tư nhân làm nhanh, rẻ hơn nhà nước',['efficient','cut costs']],
  agree:[['ld','Không thu phí được từng người đi qua: tư nhân sẽ không làm',['public goods']],['nd','Dân nghèo phải trả tiền để đi đường làng',['fair access']],['ph','Đường ít xe: không bao giờ hoàn vốn',['no incentive']]],
  oppose:[['dn','Đường cao tốc BOT tư nhân đã làm được',['BOT']],['ph','Ngân sách đỡ một khoản lớn',['budget']],['ld','Tư nhân bảo trì kỹ hơn để giữ khách',['maintenance']]],
  ans:'B',fin:'Đèn đường, đường làng là hàng hóa công: nhà nước phải trả',
  why:{A:'Không ai trả tiền thì tư nhân bỏ dở',AB:'Thu phí đường làng vẫn là thu phí: người nghèo vẫn thiệt'},src:['goods'],for:'Gạch cho Đề 2'},
 {mg:'museum',q:'Chi 2.300 tỷ xây một bảo tàng mới?',pro:['nt','Bảo tàng giữ bản sắc, hút du khách, cho dân chỗ thư giãn',['national identity','attract tourists']],
  agree:[['ph','Số tiền đó là hàng chục trường học',['opportunity cost']],['bs','Bệnh viện còn quá tải, nên ưu tiên trước',['allocate funds to']],['nd','Xây xong ít người đến thì phí',['waste']]],
  oppose:[['nt','Bảo tàng dùng hàng trăm năm, cho mọi thế hệ',['long-term investment']],['dn','Du khách đến, khách sạn, nhà hàng có thêm việc',['tourism']],['nd','Học sinh có chỗ học lịch sử tận mắt',['education']]],
  ans:'B',fin:'Tiền có hạn: ưu tiên trường, viện trước công trình "làm đẹp"',
  why:{A:'Bỏ qua chi phí cơ hội: trường, viện còn thiếu',AB:'Ngân sách không đủ làm cả hai cùng lúc'},src:['cost','culture'],for:'Kho gạch · đề văn hóa'},
 {mg:'statue',q:'Phá nhà hát cũ, xây nhà hát mới hiện đại?',pro:['dn','Nhà hát mới rộng hơn, hiện đại hơn',['modern','more seats']],
  agree:[['nt','Nhà hát hơn 100 năm là di sản, phá là mất',['heritage']],['ph','Cải tạo rẻ hơn nhiều',['renovate / restore']],['bs','Phá dỡ thêm bụi, thêm rác xây dựng',['waste']]],
  oppose:[['dn','Sân khấu cũ chật, thiếu chỗ ngồi',['capacity']],['nd','Khán giả muốn âm thanh, ghế ngồi tốt hơn',['comfort']],['ld','Công trình mới thành điểm du lịch',['landmark']]],
  ans:'B',fin:'Cải tạo rẻ hơn, bền vững hơn và giữ được di sản',
  why:{A:'Mất di sản thì không lấy lại được',AB:'Giữ nhà hát rồi thì cải tạo bên trong là đủ'},src:['renov'],for:'Kho gạch · đề văn hóa'}];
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
  if(ok)L.push(`<li class="mgfin"><b>Chốt:</b> ${PICK[M.ans]}</li>`);const ml=$('.mlog',s),K=4;ml.start=Math.max(1,L.length-K+1);ml.innerHTML=L.slice(-K).join('');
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
const HQ=['Ngắn hạn: được gì, mất gì ngay?','Dài hạn: vài năm sau thì sao?','Xã hội: cả cộng đồng được, mất gì?'];
const HOUSE={
 A:{type:'Discuss both views',en:'Some people think cities should build <b>metro lines</b> to reduce traffic, while others prefer <b>widening roads</b>. Discuss both views and give your own opinion.',
  ax:[1],side:['Mở rộng đường','Metro'],q:HQ,kn:['Hạ tầng & giao thông',['Một đoàn tàu ≈ 1.000 người, bằng hàng trăm xe máy','Cát Linh – Hà Đông ≈ 18.000 tỷ, xây 2011 → 2021','Đường rộng hút thêm xe: vài năm sau tắc lại','Hạ tầng dùng hàng chục năm = đầu tư dài hạn']],
  b:[[1,0,1,'Xong trong vài năm, rẻ hơn nhiều'],[1,0,1,'Metro rất đắt, xây hơn 10 năm'],[1,1,1,'1 tàu ≈ vài trăm xe máy, không chiếm đường'],
   [2,0,1,'Tư nhân bỏ vốn được (BOT)'],[2,1,5,'Đường rộng hút thêm xe → tắc lại'],[2,1,1,'Metro dùng hàng chục năm'],
   [3,1,2,'Ai cũng đi nhanh hơn: tiết kiệm giờ làm'],[3,1,3,'Bớt khói bụi cho cả thành phố']],
  roof:'Ưu tiên metro; chỉ mở rộng đường ở nơi tàu chưa tới'},
 B:{type:'Agree / Disagree',en:'People should be allowed to <b>keep all the money they earn</b> and should not have to pay tax. Do you agree or disagree?',
  ax:[1],side:['Không đóng thuế','Đóng thuế'],q:HQ,kn:['Thuế · Hàng hóa công',['Thuế → nguồn thu làm trường, viện, đường','Hàng hóa công: đèn đường, đê; tư nhân không thu tiền được','Thuế lũy tiến: lương càng cao, bậc thuế càng cao','Hộ nghèo được thẻ bảo hiểm y tế miễn phí']],
  b:[[1,0,2,'Làm vất vả, giữ hết tiền công'],[1,0,1,'Thuế có lúc bị lãng phí'],[1,1,1,'Có đường, điện để làm ăn'],
   [2,0,5,'Tự trả trường tư, viện tư'],[2,1,4,'Trường công đào tạo người lao động'],
   [3,0,1,'Người thu nhập cao giữ được nhiều nhất'],[3,1,1,'Đèn đường, đê: tư nhân không làm'],[3,1,5,'Vắc-xin miễn phí: cả xã hội an toàn']],
  roof:'Không đồng ý: cần thuế, nhưng phải chi minh bạch'},
 C:{type:'To what extent',en:'Training <b>65-year-olds</b> to use computers is a good use of <b>government money</b>. To what extent do you agree or disagree?',
  ax:[1],side:['Không đáng chi','Đáng chi'],q:HQ,kn:['Ngân sách · Dịch vụ công',['Chi phí cơ hội: tiền chi chỗ này thì mất chỗ kia','Dịch vụ công: nhà nước lo cho mọi người','Lớp ở nhà văn hóa phường rẻ hơn nhiều một khu bệnh viện','Phân bổ ngân sách: chọn việc lợi nhiều, tốn ít']],
  b:[[1,0,1,'Tiền đó cho trường, viện thì hơn'],[1,1,2,'Tự làm thủ tục trên VNeID'],[1,1,5,'Nhận ra lừa đảo qua mạng'],
   [2,0,4,'Ít năm dùng hơn người trẻ'],[2,1,1,'Lớp ở nhà văn hóa: chi phí nhỏ'],
   [3,0,5,'Con cháu, ngân hàng dạy miễn phí'],[3,1,5,'Nhiều người sống xa con'],[3,1,2,'Không bị bỏ lại khi mọi thứ lên mạng']],
  roof:'Đồng ý: chi phí nhỏ, giúp người trên 65 không bị bỏ lại'}};
const BSTEPS=['Móng: 1 trục gần đề nhất','Tầng: 3 câu hỏi để brainstorm','Gạch: ý, ghi rõ lăng kính','Mái: quan điểm cá nhân'];
$$('.slide.bhouse').forEach(s=>{const D=HOUSE[s.dataset.task],N=D.b.length,roofS=4+N;s.dataset.steps=roofS;
  const cell=(f,side)=>D.b.map((x,k)=>[x,k]).filter(([x])=>x[0]===f&&x[1]===side).map(([x,k])=>`<span class="bk" data-s="${4+k}" style="--ac:${AXC[x[2]-1]}"><i>${x[2]}</i><span>${esc(x[3])}</span></span>`).join('');
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2><div class="timer sm2" data-sec="300" data-label="Nhóm"></div></div>
  <div class="bh">
   <div class="bhl"><div class="bprompt"><span class="lab">${D.type}</span><p>${D.en}</p></div><div class="bkn"><span class="lab">Kiến thức nền · ${D.kn[0]}</span><ul>${D.kn[1].map(x=>`<li>${x}</li>`).join('')}</ul></div>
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



/* ================= where this lesson sits: topic 1 of the 6-axis route ================= */
(()=>{const T=['Thuế','Ngân sách','Hàng hóa công & nhà nước','Hạ tầng & giao thông','Văn hóa & không gian công cộng'];
  $('#sRoad .road6').innerHTML=`<div class="r6">${AXN.map((a,i)=>`<div class="r6s${i===0?' cur':''}" style="--ac:${AXC[i]}"><span class="mg" data-mg="ax${i+1}"></span><i>${i+1}</i><b>${a}</b>${i===0?'<em>Hôm nay</em>':''}</div>`).join('<span class="r6l"></span>')}</div>
   <div class="r6t" data-s="2">${T.map((t,i)=>`<span><i>${i+1}</i>${t}</span>`).join('')}</div>`})();
STEP.sRoad=(s,n)=>{s.classList.toggle('z',n>=1);n?SFX.pop(n+2):SFX.tick()};

/* ================= vocabulary taught alongside each topic: Vietnamese first, click → English + collocation + sound ================= */
$$('.vgrid').forEach(g=>{const ks=g.dataset.terms.split(',');g.style.setProperty('--n',ks.length>4?3:ks.length);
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
  /* ----- extra drawing kit for this topic ----- */
  const gov=(x,y,w,h)=>`<g><path d="M${x+w/2} ${y-44}V${y-92}" stroke="${K.ink}" stroke-width="3"/><path d="M${x+w/2} ${y-92}h30v18h-30z" fill="${K.red}" class="g-flag" style="transform-origin:${x+w/2}px ${y-83}px"/><path d="M${x+w/2+10} ${y-86}l2 4 4 0-3 3 1 4-4-2-4 2 1-4-3-3 4 0z" fill="${K.yel}"/>
   <path d="M${x-12} ${y}L${x+w/2} ${y-44}L${x+w+12} ${y}Z" fill="#fff" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${K.ink}" stroke-width="4"/>
   ${[0,1,2,3].map(i=>`<rect x="${x+w*.1+i*w*.23}" y="${y+12}" width="${w*.1}" height="${h-24}" fill="${K.sky}" stroke="${K.ink}" stroke-width="2"/>`).join('')}<rect x="${x-16}" y="${y+h}" width="${w+32}" height="12" rx="2" fill="${K.ink}"/></g>`;
  const schoolB=(x,y,w,h,lab='TRƯỜNG')=>`<g><path d="M${x-10} ${y}L${x+w/2} ${y-50}L${x+w+10} ${y}Z" fill="${K.ora}" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFF8EE" stroke="${K.ink}" stroke-width="4"/>
   <rect x="${x+w/2-lab.length*5.6-12}" y="${y+10}" width="${lab.length*11.2+24}" height="26" rx="4" fill="${K.blue}"/><text x="${x+w/2}" y="${y+29}" text-anchor="middle" class="st5 w">${lab}</text>
   ${(h>110?[0,1]:[]).map(i=>`<rect x="${x+14+i*(w-58)}" y="${y+48}" width="30" height="30" fill="${K.sky}" stroke="${K.ink}" stroke-width="2"/>`).join('')}<rect x="${x+w/2-18}" y="${y+h-Math.min(60,h*.42)}" width="36" height="${Math.min(60,h*.42)}" fill="${K.wood}"/></g>`;
  const hosp=(x,y,w,h)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect x="${x+w/2-22}" y="${y-30}" width="44" height="44" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M${x+w/2} ${y-22}v28M${x+w/2-14} ${y-8}h28" stroke="${K.red}" stroke-width="8"/>
   ${[0,1,2].slice(0,Math.max(1,Math.floor((h-30)/34))).map(r=>[0,1,2].map(c=>`<rect x="${x+10+c*(w-20)/3}" y="${y+26+r*34}" width="${(w-20)/3-8}" height="22" fill="${K.sky}"/>`).join('')).join('')}</g>`;
  const lampP=(x,y,on=1)=>`<g><path d="M${x} ${y}V${y-180}q0 -14 14 -14h30" stroke="#495057" stroke-width="7" fill="none"/><path d="M${x+34} ${y-198}h26l6 12h-38z" fill="#495057"/>${on?`<path d="M${x+32} ${y-186}h32l70 ${186}h-172z" fill="#FFE066" opacity=".28" class="a-blink" style="animation-duration:4s"/><circle cx="${x+48}" cy="${y-184}" r="8" fill="#FFF3BF"/>`:''}</g>`;
  const busV=(c=K.grn)=>`<rect x="0" y="-70" width="190" height="62" rx="10" fill="${c}"/>${[0,1,2,3].map(i=>`<rect x="${14+i*40}" y="-62" width="30" height="24" rx="3" fill="#E7F5FF"/>`).join('')}<rect x="168" y="-62" width="16" height="44" fill="#E7F5FF"/><circle cx="40" cy="-6" r="13" fill="${K.ink}"/><circle cx="150" cy="-6" r="13" fill="${K.ink}"/>`;
  const treeS=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-40" width="12" height="40" fill="${K.wood}"/><circle cx="0" cy="-60" r="30" fill="#40A05A"/><circle cx="-18" cy="-48" r="18" fill="#37904F"/><circle cx="18" cy="-48" r="18" fill="#4CB266"/></g>`;
  const bike=(c)=>`<circle cx="0" cy="0" r="8" fill="${K.ink}"/><circle cx="36" cy="0" r="8" fill="${K.ink}"/><path d="M0 0L14 -14H30L36 0" stroke="${c}" stroke-width="6" fill="none"/><circle cx="22" cy="-34" r="8" fill="${c}"/><rect x="16" y="-28" width="12" height="16" fill="${c}"/>`;
  const smoke=(x,y,n=3)=>Array.from({length:n},(_,i)=>`<circle cx="${x}" cy="${y}" r="${7+i*3}" fill="#ADB5BD" opacity=".6" class="a-steam" style="animation-delay:${i*.5}s"/>`).join('');
  const bag=(x,y,s=1,t='')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0Q-40 -50 -12 -62H12Q40 -50 30 0Z" fill="#C8A26B" stroke="${K.ink}" stroke-width="3"/><path d="M-12 -62L-18 -76H18L12 -62" fill="#B08850" stroke="${K.ink}" stroke-width="3"/>${t?`<text x="0" y="-22" text-anchor="middle" class="st5">${t}</text>`:''}</g>`;
  const pan=(x,y,items,c)=>`<g transform="translate(${x} ${y})"><path d="M0 0L-60 90M0 0L60 90" stroke="#4A5670" stroke-width="2.5"/><path d="M-80 90h160a80 22 0 0 1 -160 0z" fill="${c}"/>${items}</g>`;
  const scaleSc=(L,R,lc=K.red,rc=K.grn,cl='g-tiltL')=>`<g transform="translate(0 50)"><path d="M320 90V340M250 350h140" stroke="${K.ink}" stroke-width="10" stroke-linecap="round"/><g class="${cl}" style="transform-origin:320px 90px"><path d="M140 90H500" stroke="${K.ink}" stroke-width="9" stroke-linecap="round"/>${pan(140,90,L,lc)}${pan(500,90,R,rc)}</g><circle cx="320" cy="90" r="12" fill="${K.ink}"/></g>`;
  const lanes=(n,y0,h)=>`<rect y="${y0}" width="640" height="${h}" fill="${K.grey}"/>${Array.from({length:n-1},(_,i)=>`<path d="M0 ${y0+h/n*(i+1)}H640" stroke="#fff" stroke-width="3" stroke-dasharray="20 14"/>`).join('')}`;
  const S={
  /* ----- 1 · tax ----- */
  taxflow:bg('#EEF3FB',330)+gov(280,190,130,140)+[[70,K.blue],[130,K.grn],[190,K.pur]].map(([x,c])=>P(x,330,c,{s:.8})).join('')+
   [0,1,2,3].map(i=>mv(200,-70,2.4,i*.6,`<g transform="translate(${90+(i%3)*50} 240)">${coin(0,0,11)}</g>`)).join('')+
   `${schoolB(495,150,130,80,'TRƯỜNG')}${hosp(500,262,120,68)}`+[0,1].map(i=>mv(110,i?60:-80,2.4,.9+i*1.2,`<g transform="translate(390 230)">${coin(0,0,10)}</g>`)).join(''),
  pit:bg(K.wall,340)+[5,10,20,30,35].map((p,i)=>{const x=100+i*84,h=40+i*45;return `<rect x="${x}" y="${340-h}" width="84" height="${h}" fill="${K.blue}" opacity="${.45+i*.13}" stroke="#fff" stroke-width="3"/><text x="${x+42}" y="${340-h+30}" text-anchor="middle" class="st2 w">${p}%</text>`}).join('')+
   `${P(55,340,K.grn,{s:.7})}<rect x="18" y="240" width="74" height="26" rx="13" fill="#fff" stroke="${K.ink}" stroke-width="2"/><text x="55" y="259" text-anchor="middle" class="st5">12 tr</text>
   ${P(226,255,K.ora,{s:.7})}<rect x="189" y="157" width="74" height="26" rx="13" fill="#fff" stroke="${K.ink}" stroke-width="2"/><text x="226" y="176" text-anchor="middle" class="st5">30 tr</text>
   ${P(478,120,K.pur,{s:.7,acc:'<path d="M-6 -50L0 -38L6 -50" fill="#F2B84B"/>'})}<rect x="356" y="56" width="88" height="26" rx="13" fill="#fff" stroke="${K.ink}" stroke-width="2"/><text x="400" y="75" text-anchor="middle" class="st5">150 tr</text>`+
   [0,1,2,3].map(i=>mv(90,-10,1.8,i*.45,`<g transform="translate(500 90)">${coin(0,0,9)}</g>`)).join('')+mv(70,-60,2.4,.3,`<g transform="translate(250 200)">${coin(0,0,8)}</g>`)+
   `<g transform="translate(596 84)"><rect x="-26" y="-20" width="52" height="40" rx="6" fill="${K.ink}"/><rect x="-14" y="-24" width="28" height="6" rx="2" fill="${K.yel}"/></g>`,
  vat:bg(K.wall,330)+`<g transform="translate(60 40)"><path d="M0 0H200V270L184 260L168 270L152 260L136 270L120 260L104 270L88 260L72 270L56 260L40 270L24 260L8 270L0 262Z" fill="#fff" stroke="${K.ink}" stroke-width="3"/>
    <text x="100" y="36" text-anchor="middle" class="st2">HÓA ĐƠN</text><path d="M16 50H184" stroke="${K.line}" stroke-width="2" stroke-dasharray="6 5"/>
    <text x="16" y="84" class="st5">Bánh mì</text><text x="184" y="84" text-anchor="end" class="st5">25.000</text><text x="16" y="116" class="st5">Trà đá</text><text x="184" y="116" text-anchor="end" class="st5">5.000</text>
    <g class="a-blink"><rect x="8" y="134" width="184" height="34" rx="6" fill="#FFE8CC"/><text x="16" y="157" class="st2" style="fill:#C25E0C">VAT 8%</text><text x="184" y="157" text-anchor="end" class="st2" style="fill:#C25E0C">2.222</text></g>
    <path d="M16 186H184" stroke="${K.ink}" stroke-width="2"/><text x="16" y="216" class="st2">Tổng</text><text x="184" y="216" text-anchor="end" class="st2">30.000</text></g>
   ${P(400,330,'#24364F',{acc:'<path d="M-14 -54L0 -30L14 -54Z" fill="#fff"/><path d="M-3 -52H3L4 -30L0 -24L-4 -30Z" fill="#B42318"/>'})}${P(540,330,K.yel,{s:.8})}
   <g class="a-pop"><rect x="350" y="150" width="100" height="40" rx="10" fill="#FFE8CC" stroke="${K.ora}" stroke-width="3"/><text x="400" y="177" text-anchor="middle" class="st2" style="fill:#C25E0C">2.222đ</text></g>
   <g class="a-pop" style="animation-delay:.4s"><rect x="490" y="172" width="100" height="40" rx="10" fill="#FFE8CC" stroke="${K.ora}" stroke-width="3"/><text x="540" y="199" text-anchor="middle" class="st2" style="fill:#C25E0C">2.222đ</text></g>
   <text x="470" y="120" text-anchor="middle" class="st1">=</text>`,
  evasion:bg('#EEF0F5',330)+`<rect x="330" y="210" width="260" height="16" rx="4" fill="${K.wood}"/><path d="M350 226V330M570 226V330" stroke="#5C3A20" stroke-width="10"/>${P(460,210,'#24364F',{acc:'<path d="M-14 -54L0 -30L14 -54Z" fill="#fff"/>'})}
   <rect x="420" y="282" width="80" height="48" rx="4" fill="#D9A066" stroke="${K.wood}" stroke-width="3"/>${[0,1,2,3].map(i=>mv(0,70,1.6,i*.4,`<g transform="translate(${440+(i%2)*40} 220)">${coin(0,0,9)}</g>`)).join('')}
   <g class="g-scan"><circle cx="180" cy="120" r="34" fill="#E7F5FF" fill-opacity=".5" stroke="${K.ink}" stroke-width="7"/><path d="M204 144l36 36" stroke="${K.ink}" stroke-width="12" stroke-linecap="round"/></g>
   <text x="40" y="262" class="st5">Doanh thu thật</text><rect x="40" y="270" width="260" height="26" rx="6" fill="${K.red}"/><text x="290" y="289" text-anchor="end" class="st5 w">101 tỷ</text>
   <text x="40" y="320" class="st5">Khai với thuế</text><rect x="40" y="328" width="40" height="26" rx="6" fill="${K.grey}"/><text x="88" y="347" class="st5">15 tỷ</text>`,
  services:bg('#EAF3EC',330)+schoolB(330,150,230,180,'TRƯỜNG CÔNG')+[0,1,2].map(i=>`<g class="a-walk2" style="animation-delay:-${i*3}s">${P(100+i*0,330,[K.blue,K.ora,K.pur][i],{s:.6,acc:'<rect x="-14" y="-50" width="28" height="30" rx="5" fill="#E2622D"/>'})}</g>`).join('')+
   `<g class="a-blink"><rect x="330" y="70" width="230" height="38" rx="19" fill="${K.grn}"/><text x="445" y="96" text-anchor="middle" class="st2 w">Học phí: 0đ</text></g>`,
  redistribute:bg('#EEF3FB',330)+home(60,210,170,120,K.blue)+`${[0,1,2,3,4].map(i=>coin(110+i*6,300-i*10,12)).join('')}${home(440,250,110,80,K.ora)}${P(495,330,K.yel,{s:.6})}`+
   [0,1,2,3].map(i=>mv(260,50,2.6,i*.6,`<g transform="translate(200 240)">${coin(0,0,10)}</g>`)).join('')+
   `<g class="a-pop" style="animation-delay:1s"><rect x="460" y="130" width="90" height="50" rx="6" fill="${K.blue}"/><rect x="468" y="138" width="22" height="22" rx="3" fill="#fff"/><path d="M479 141v16M471 149h16" stroke="${K.red}" stroke-width="4"/><text x="522" y="172" text-anchor="middle" class="st5 w">BHYT</text></g>`,
  soda:bg(K.wall,330)+`<rect x="80" y="170" width="300" height="14" fill="${K.wood}"/><rect x="80" y="250" width="300" height="14" fill="${K.wood}"/><path d="M84 170V330M376 170V330" stroke="#5C3A20" stroke-width="8"/>
   ${[0,1,2,3,4].map(i=>`<g transform="translate(${110+i*56} 170)"><rect x="-12" y="-58" width="24" height="58" rx="6" fill="${K.red}"/><rect x="-6" y="-70" width="12" height="12" fill="${K.ink}"/><rect x="-12" y="-38" width="24" height="12" fill="#fff"/></g>`).join('')}
   ${[0,1,2,3,4].map(i=>`<g transform="translate(${110+i*56} 250)"><rect x="-12" y="-58" width="24" height="58" rx="6" fill="${K.red}"/><rect x="-6" y="-70" width="12" height="12" fill="${K.ink}"/><rect x="-12" y="-38" width="24" height="12" fill="#fff"/></g>`).join('')}
   <g class="a-swing" style="transform-origin:360px 98px"><path d="M360 98V130" stroke="${K.ink}" stroke-width="3"/><path d="M300 130H420L436 152L420 174H300Z" fill="#FFE3E3" stroke="${K.red}" stroke-width="4"/><text x="360" y="160" text-anchor="middle" class="st2" style="fill:#B42318">+ thuế ↑</text></g>
   ${P(520,330,K.grn,{acc:'<g transform="translate(30 -46)"><rect x="-8" y="-24" width="16" height="34" rx="4" fill="#74C0FC"/><rect x="-4" y="-30" width="8" height="7" fill="#1F5FD6"/></g>'})}<path d="M440 250q-30 -40 0 -80" stroke="${K.grn}" stroke-width="5" fill="none" stroke-dasharray="8 7" class="a-blink"/>`,
  /* ----- 2 · budget ----- */
  budgetPie:bg('#EEF3FB')+`<circle cx="420" cy="200" r="130" fill="#C9D3E3"/><circle cx="420" cy="200" r="65" fill="none" stroke="${K.blue}" stroke-width="130" pathLength="1" stroke-dasharray=".31 1" transform="rotate(-90 420 200)" class="g-sweep"/>
   <circle cx="420" cy="200" r="54" fill="#fff"/><text x="420" y="196" text-anchor="middle" class="st2">2025</text><text x="420" y="220" text-anchor="middle" class="st5">dự toán</text>
   <g class="a-pop" style="animation-delay:.8s"><rect x="520" y="70" width="110" height="40" rx="10" fill="${K.blue}"/><text x="575" y="97" text-anchor="middle" class="st2 w">≈ 31%</text></g>
   <text x="60" y="300" class="bigN">2,55</text><text x="60" y="336" class="st1">triệu tỷ đồng</text>`,
  eduShare:bg(K.wall)+Array.from({length:10},(_,i)=>{const x=150+(i%5)*72,y=150+Math.floor(i/5)*84,on=i<2;return `<g${on?` class="a-pop" style="animation-delay:${i*.3}s"`:''}><rect x="${x}" y="${y}" width="62" height="72" rx="8" fill="${on?K.grn:'#fff'}" stroke="${on?K.grn:K.line}" stroke-width="3"/>${on?`<g transform="translate(${x+31} ${y+44}) scale(.6)">${book(0,0,K.grn)}</g>`:coin(x+31,y+36,12)}</g>`}).join('')+
   `<g transform="translate(570 290)"><rect x="-58" y="-26" width="116" height="52" rx="12" fill="${K.grn}"/><text x="0" y="10" text-anchor="middle" class="st1 w">≥ 20%</text></g>`,
  oppCost:bg('#EEF3FB',360)+scaleSc(`<g transform="translate(0 60)"><path d="M-60 30Q0 -30 60 30Z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><rect x="-60" y="22" width="120" height="10" fill="${K.ink}"/><path d="M-40 10V-10M40 10V-10" stroke="${K.ink}" stroke-width="3"/></g><text x="0" y="150" text-anchor="middle" class="st5">1 công trình lớn</text>`,
   [-46,0,46].map(dx=>`<g transform="translate(${dx} 80)"><path d="M-18 0L0 -18L18 0Z" fill="${K.ora}"/><rect x="-14" y="0" width="28" height="22" fill="#FFF8EE" stroke="${K.ink}" stroke-width="2"/></g>`).join('')+`<text x="0" y="150" text-anchor="middle" class="st5">hàng chục trường học</text>`,'#FFE3E3','#D3F9D8','g-tilt'),
  /* ----- 3 · public goods & the state ----- */
  lamp:bg('#1B2A44',320)+`<rect y="320" width="640" height="80" fill="#343A40"/><path d="M0 356H640" stroke="#ADB5BD" stroke-width="3" stroke-dasharray="20 14"/>${lampP(90,320)}${lampP(300,320)}${lampP(510,320)}
   ${[0,1,2].map(i=>`<g class="g-walk" style="animation-delay:-${i*3.2}s">${P(0,330,[K.blue,K.ora,K.grn][i],{s:.65})}</g>`).join('')}
   <g transform="translate(560 250)"><rect x="-30" y="-40" width="60" height="70" rx="6" fill="#495057"/><rect x="-20" y="-30" width="40" height="22" fill="#212529"/><text x="0" y="-13" text-anchor="middle" class="st5" style="fill:#51CF66">0đ</text><path d="M-10 10h20" stroke="#212529" stroke-width="5"/></g>`,
  goodsTrio:bg('#EEF3FB',330)+gov(270,90,100,60)+
   `<g transform="translate(40 180)"><rect width="170" height="150" rx="12" fill="#1B2A44"/><g transform="translate(30 12) scale(.62)">${lampP(40,220)}</g></g>
   <g transform="translate(235 180)"><rect width="170" height="150" rx="12" fill="#D3F9D8"/><path d="M60 150L80 40H90L110 150Z" fill="${K.grey}"/><path d="M85 140V120M85 100V80M85 60V48" stroke="#fff" stroke-width="3"/>${treeS(30,140,.6)}${treeS(140,140,.6)}</g>
   <g transform="translate(430 180)"><rect width="170" height="150" rx="12" fill="#E3ECFC"/><path d="M85 30L130 46V86Q130 120 85 140Q40 120 40 86V46Z" fill="${K.grn}" stroke="${K.ink}" stroke-width="4"/><path d="M85 60l6 14 15 1-11 10 4 15-14-8-14 8 4-15-11-10 15-1z" fill="${K.yel}"/></g>`+
   [[-195,60],[0,60],[195,60]].map(([dx,dy],i)=>mv(dx,dy,2.4,i*.5,`<g transform="translate(320 160)">${coin(0,0,10)}</g>`)).join(''),
  market:bg('#E7F5FF',330)+[[60,K.blue],[150,K.ora]].map(([y,c],i)=>`<g class="a-drive" style="animation-duration:${6+i}s;animation-delay:-${i*2}s"><g transform="translate(60 ${y})"><path d="M0 30Q10 14 40 14H130Q150 14 160 30Q150 46 130 46H40Q10 46 0 30Z" fill="#fff" stroke="${c}" stroke-width="4"/><path d="M70 14L50 -16H70L100 14ZM70 46L50 76H70L100 46Z" fill="${c}"/><path d="M0 30L-14 6H4L14 26Z" fill="${c}"/></g></g>`).join('')+
   `<g transform="translate(470 300)"><rect x="-90" y="-36" width="180" height="56" rx="12" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="0" y="-6" text-anchor="middle" class="st5" style="text-decoration:line-through">2.000.000đ</text><g class="a-blink"><text x="0" y="16" text-anchor="middle" class="st2" style="fill:#18794E">900.000đ</text></g></g>
   <path d="M580 280l24 24 24-24" stroke="${K.grn}" stroke-width="8" fill="none" stroke-linecap="round" class="a-bob"/>`,
  busSub:bg('#EAF3EC',330)+`<rect y="330" width="640" height="70" fill="${K.grey}"/><g transform="translate(220 336)">${busV(K.grn)}</g><rect x="120" y="230" width="10" height="100" fill="${K.ink}"/><rect x="92" y="200" width="66" height="36" rx="6" fill="${K.blue}"/><text x="125" y="224" text-anchor="middle" class="st5 w">BUS</text>
   ${[0,1].map(i=>`<g class="a-walk2" style="animation-duration:5s;animation-delay:-${i*2.5}s">${P(40,330,[K.ora,K.pur][i],{s:.6})}</g>`).join('')}
   ${gov(500,90,90,60)}${[0,1,2].map(i=>mv(-230,90,2.4,i*.7,`<g transform="translate(540 160)">${coin(0,0,10)}</g>`)).join('')}
   <g class="a-pop"><rect x="440" y="270" width="130" height="44" rx="10" fill="#fff" stroke="${K.grn}" stroke-width="3"/><text x="505" y="299" text-anchor="middle" class="st2" style="fill:#18794E">Vé rẻ</text></g>`,
  noSmoke:bg(K.wall,330)+`<rect x="80" y="230" width="240" height="14" fill="${K.wood}"/><path d="M100 244V330M300 244V330" stroke="#5C3A20" stroke-width="8"/>
   ${P(150,330,'#495057',{acc:'<g transform="translate(18 -70)"><rect x="0" y="-3" width="26" height="6" fill="#fff"/><rect x="22" y="-3" width="6" height="6" fill="#E2622D"/></g>'})}${smoke(200,230,4)}
   ${[0,1,2].map(i=>mv(160,-10,3,i*.9,`<circle cx="210" cy="220" r="10" fill="#ADB5BD" opacity=".6"/>`)).join('')}${P(400,330,K.yel,{s:.65,sad:1})}
   <g transform="translate(500 120)"><g class="a-hl" style="transform-origin:0px 0px"><circle r="64" fill="#fff" stroke="${K.red}" stroke-width="12"/><rect x="-40" y="-8" width="64" height="16" fill="${K.ink}"/><rect x="24" y="-8" width="14" height="16" fill="${K.ora}"/><path d="M-44 -44L44 44" stroke="${K.red}" stroke-width="12"/></g></g>`,
  freedom:bg('#EEF3FB',360)+scaleSc(`<g transform="translate(0 86)">${P(0,0,K.blue,{s:.55,acc:'<path d="M-24 -40L-44 -66M24 -40L44 -66" stroke="#1F5FD6" stroke-width="8" stroke-linecap="round"/>'})}</g><text x="0" y="150" text-anchor="middle" class="st5">tự do cá nhân</text>`,
   `<g transform="translate(0 86)">${P(-20,0,'#495057',{s:.5})}${P(30,0,K.yel,{s:.4,sad:1})}</g><text x="0" y="150" text-anchor="middle" class="st5">hại người khác</text>`,'#D0EBFF','#FFE3E3','g-tilt')+
   `<g transform="translate(560 60)"><g class="g-gavel" style="transform-origin:0px 0px"><path d="M0 0L-40 40" stroke="${K.wood}" stroke-width="8" stroke-linecap="round"/><rect x="-14" y="-26" width="44" height="24" rx="4" fill="#7A4E2D" transform="rotate(45)"/></g></g>`,
  /* ----- 4 · infrastructure ----- */
  build:bg('#DFF0FF',300)+`<rect y="300" width="640" height="100" fill="#74C0FC"/>${[0,1,2].map(i=>`<path d="M${80+i*200} 330q20 -8 40 0" stroke="#fff" stroke-width="3" fill="none" class="a-blink" style="animation-delay:${i*.5}s"/>`).join('')}
   <rect x="0" y="220" width="250" height="20" fill="#868E96"/><rect x="390" y="220" width="250" height="20" fill="#868E96"/><path d="M60 240V310M200 240V310M440 240V310M580 240V310" stroke="#495057" stroke-width="14"/>
   <path d="M520 300V40H240" stroke="${K.yel}" stroke-width="12" fill="none"/><path d="M520 40L600 40" stroke="${K.yel}" stroke-width="12"/><rect x="590" y="30" width="30" height="40" fill="${K.ink}"/><rect x="500" y="250" width="40" height="50" fill="${K.ink}"/>
   <g class="g-lower"><path d="M320 40V160" stroke="${K.ink}" stroke-width="3"/><rect x="250" y="160" width="140" height="20" fill="#ADB5BD" stroke="${K.ink}" stroke-width="2"/></g>
   ${drive(222,K.red,7,0)}`,
  metroPeople:bg('#E7F5FF',330)+`<rect x="0" y="190" width="640" height="16" fill="#868E96"/><path d="M120 206V330M320 206V330M520 206V330" stroke="#868E96" stroke-width="18"/>
   <g class="g-train"><g transform="translate(40 120)"><rect width="420" height="68" rx="16" fill="${K.grn}"/>${Array.from({length:9},(_,i)=>`<rect x="${16+i*44}" y="12" width="34" height="30" rx="4" fill="#E7F5FF"/>${[0,1].map(k=>`<circle cx="${26+i*44+k*14}" cy="30" r="5" fill="${K.skin}"/>`).join('')}`).join('')}<rect x="0" y="50" width="420" height="8" fill="#fff"/></g></g>
   <rect y="330" width="640" height="70" fill="${K.grey}"/>${Array.from({length:7},(_,i)=>`<g class="a-drive" style="animation-duration:${9+i%3}s;animation-delay:-${i*1.3}s"><g transform="translate(0 ${352+(i%2)*26})">${bike([K.blue,K.ora,K.pur,K.red][i%4])}</g></g>`).join('')}${smoke(40,340,3)}
   <g transform="translate(530 76)"><rect x="-74" y="-28" width="148" height="56" rx="12" fill="#fff" stroke="${K.grn}" stroke-width="4"/><text x="0" y="10" text-anchor="middle" class="st2" style="fill:#18794E">≈ 1.000 người</text></g>`,
  metroCost:bg(K.wall,330)+[0,1,2,3,4,5].map(i=>bag(110+(i%3)*70,330-Math.floor(i/3)*64,1,i===4?'tỷ':'')).join('')+
   `<g transform="translate(460 170)"><rect x="-100" y="-90" width="200" height="180" rx="12" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect x="-100" y="-90" width="200" height="40" rx="12" fill="${K.red}"/><g class="g-years"><text x="0" y="40" text-anchor="middle" class="bigN">2011</text><text x="0" y="40" text-anchor="middle" class="bigN">2015</text><text x="0" y="40" text-anchor="middle" class="bigN">2018</text><text x="0" y="40" text-anchor="middle" class="bigN">2021</text></g></g>${clock(590,330,36,1.4)}`,
  road2:bg('#DFF0FF',220)+lanes(2,220,160)+`<g clip-path="url(#gRd)">${Array.from({length:12},(_,i)=>`<g transform="translate(${-20+i*56} ${i%2?346:268})" class="g-crawl" style="animation-delay:-${i*.3}s">${carS(0,[K.red,K.blue,K.yel,K.pur,'#495057',K.grn][i%6])}</g>`).join('')}</g><defs><clipPath id="gRd"><rect width="640" height="400"/></clipPath></defs>
   ${[0,1,2].map(i=>`<path d="M${180+i*140} 190q8 -18 16 0" stroke="${K.red}" stroke-width="4" fill="none" class="a-blink" style="animation-delay:${i*.4}s"/>`).join('')}${clock(560,110,44,1)}`,
  road4:bg('#DFF0FF',150)+lanes(4,150,230)+[[192,K.red,4,0],[192,K.blue,4,2],[248,K.yel,5,1],[248,K.pur,5,3],[306,K.grn,4.5,.5],[306,'#495057',4.5,2.6],[362,K.ora,5,1.5]].map(a=>`<g class="g-zoom" style="animation-duration:${a[2]}s;animation-delay:-${a[3]}s">${carS(a[0],a[1])}</g>`).join('')+
   `<path d="M80 70h60M100 90h60M80 110h60" stroke="#fff" stroke-width="6" stroke-linecap="round" class="a-blink"/>`,
  roadMore:bg('#DFF0FF',150)+lanes(4,150,230)+`${Array.from({length:20},(_,i)=>`<g transform="translate(${-10+(i%10)*66} ${[192,248,306,362][Math.floor(i/5)%4]})" class="g-crawl" style="animation-delay:-${i*.2}s">${carS(0,[K.red,K.blue,K.yel,K.pur,'#495057',K.grn,K.ora][i%7])}</g>`).join('')}
   ${[0,1,2].map(i=>mv(0,90,2.6,i*.8,`<g transform="translate(${200+i*120} 40)">${carS(0,[K.ora,K.blue,K.red][i])}</g>`)).join('')}`,
  /* ----- 5 · culture & public space ----- */
  parkM2:bg(K.wall)+`<g transform="translate(110 190)"><rect width="110" height="110" fill="#B2F2BB" stroke="${K.grn}" stroke-width="4"/>${P(55,100,K.blue,{s:.6})}</g><text x="165" y="330" text-anchor="middle" class="st1">Hà Nội</text><text x="165" y="366" text-anchor="middle" class="bigN" style="font-size:36px">≈ 2 m²</text>
   <g transform="translate(350 110)"><rect width="220" height="220" fill="#B2F2BB" stroke="${K.grn}" stroke-width="4" class="g-grow2" style="transform-origin:0 270px"/>${treeS(60,110,.6)}${treeS(170,180,.6)}${P(110,200,K.ora,{s:.6})}</g><text x="460" y="366" text-anchor="middle" class="st1">Singapore ≈ 8 m²</text>`,
  freeSquare:bg('#E7F5FF',250)+`<rect y="250" width="640" height="150" fill="#D8CBB4"/><path d="M0 300H640M0 350H640" stroke="#C9B99B" stroke-width="2"/>${treeS(60,250,.9)}${treeS(590,250,.9)}
   ${[0,1,2,3,4].map(i=>`<g class="g-walk" style="animation-duration:${10+i*2}s;animation-delay:-${i*2.3}s">${P(0,300+(i%3)*30,[K.blue,K.ora,K.grn,K.pur,K.yel][i],{s:.55+(i%2)*.1})}</g>`).join('')}
   <g transform="translate(320 160)"><rect x="-60" y="-60" width="120" height="96" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="4"/><text x="0" y="-20" text-anchor="middle" class="st2">Vé</text><path d="M-40 -44L40 20M40 -44L-40 20" stroke="${K.red}" stroke-width="9" stroke-linecap="round" class="a-blink"/></g>`,
  museumLearn:bg(K.wall,330)+`<rect x="250" y="250" width="120" height="80" fill="#fff" stroke="${K.ink}" stroke-width="4"/><path d="M285 250Q270 200 290 170Q300 150 310 170Q330 200 335 250Z" fill="#C25E0C" stroke="${K.ink}" stroke-width="3"/><path d="M282 205h46" stroke="${K.yel}" stroke-width="5"/>
   <path d="M250 120q60 -60 120 0" stroke="${K.yel}" stroke-width="5" fill="none" class="a-blink"/>${[[110,K.blue],[170,K.grn],[460,K.ora]].map(([x,c])=>P(x,330,c,{s:.6})).join('')}${P(540,330,K.pur,{acc:'<rect x="20" y="-60" width="8" height="40" fill="#16213A" transform="rotate(-30 24 -40)"/>'})}
   ${[0,1,2].map(i=>`<text x="${130+i*30}" y="${210-i*26}" class="st2 a-zz" style="animation-delay:${i*.5}s">?</text>`).join('')}`,
  renovate:bg('#E7F5FF',330)+`<g transform="translate(120 110)"><path d="M-10 60L170 0L350 60Z" fill="#F2B84B" stroke="${K.ink}" stroke-width="4"/><rect x="0" y="60" width="340" height="160" fill="#FFF3D6" stroke="${K.ink}" stroke-width="4"/>${[0,1,2,3,4].map(i=>`<rect x="${20+i*64}" y="90" width="36" height="110" rx="18" fill="#fff" stroke="${K.ink}" stroke-width="3"/>`).join('')}
   <rect x="0" y="60" width="340" height="160" fill="#C9B99B" class="g-wipe"/></g>
   <g stroke="#868E96" stroke-width="5"><path d="M100 330V120M480 330V120M100 180H480M100 260H480"/></g>${P(300,180,'#1E4F87',{s:.7,acc:'<path d="M-16 -88Q-16 -104 0 -104Q16 -104 16 -88Z" fill="#FAB005"/>'})}
   <g class="a-ham" style="transform-origin:320px 140px"><path d="M320 140l30 -20" stroke="${K.wood}" stroke-width="6" stroke-linecap="round"/><rect x="346" y="108" width="20" height="24" fill="#fff" stroke="${K.ink}" stroke-width="2"/></g>`,
  newBuild:bg('#E7F5FF',330)+`<path d="M180 20V40" stroke="${K.ink}" stroke-width="3"/><g class="a-swing" style="transform-origin:180px 20px"><path d="M180 20L120 200" stroke="${K.ink}" stroke-width="4"/><circle cx="120" cy="210" r="30" fill="#343A40"/></g>
   <g class="g-crumble"><rect x="160" y="200" width="140" height="130" fill="#FFF3D6" stroke="${K.ink}" stroke-width="4"/>${[0,1,2].map(i=>`<rect x="${172+i*42}" y="220" width="28" height="80" rx="14" fill="#fff" stroke="${K.ink}" stroke-width="2"/>`).join('')}</g>
   ${[0,1,2,3,4].map(i=>mv(-60+i*30,60,1.4,i*.25,`<rect x="230" y="250" width="16" height="12" fill="#C9B99B"/>`)).join('')}
   <g class="a-grow" style="animation-duration:5s"><rect x="390" y="80" width="150" height="250" fill="#A5D8FF" stroke="${K.ink}" stroke-width="4"/>${[0,1,2,3,4,5].map(r=>`<path d="M390 ${110+r*36}H540" stroke="#fff" stroke-width="3"/>`).join('')}</g>
   ${bag(590,330,.8,'')}${[0,1,2].map(i=>mv(-160,-40,2,i*.6,`<g transform="translate(590 290)">${coin(0,0,9)}</g>`)).join('')}`,
  compareRV:bg('#EEF3FB',360)+scaleSc(`<g transform="translate(0 86)">${bag(0,0,.8,'')}</g><text x="0" y="150" text-anchor="middle" class="st5">Xây mới: đắt · rác · mất di sản</text>`,
   `<text x="0" y="150" text-anchor="middle" class="st2">Cải tạo</text><g transform="translate(0 50)">${['giữ di sản','bền vững hơn','rẻ hơn'].map((t,i)=>`<g class="a-pop" style="animation-delay:${i*.5}s"><rect x="-62" y="${-i*30}" width="124" height="26" rx="8" fill="#fff" stroke="${K.grn}" stroke-width="2.5"/><text x="0" y="${18-i*30}" text-anchor="middle" class="st5">${t}</text></g>`).join('')}</g>`,'#FFE3E3','#D3F9D8','g-tiltR')};
  /* ideas per slide: [scene, Vietnamese idea (with .vt vocab), English to note (collocation) or ''] */
  const NB={
   n1a:[['taxflow','Tiền <b>bắt buộc</b> nộp cho nhà nước → <span class="vt" data-en="tax revenue">nguồn thu từ thuế</span> để làm trường, viện, đường',''],
        ['pit','Người đi làm đóng <span class="vt" data-en="personal income tax">thuế thu nhập cá nhân</span>; lương càng cao, bậc càng cao (5% → 35%): <span class="vt" data-en="progressive taxation">thuế lũy tiến</span>',''],
        ['vat','Ai mua hàng cũng đóng <span class="vt" data-en="VAT">thuế giá trị gia tăng</span>: giàu hay nghèo cùng một mức',''],
        ['evasion','Khai 15 tỷ trên 101 tỷ doanh thu (một TikToker ở Ninh Bình, 10/2025) → <span class="vt" data-en="tax evasion">trốn thuế</span>, bị khởi tố','']],
   n1b:[['services','Trả cho <span class="vt" data-en="public services">dịch vụ công</span>. VD: từ 9/2025 học sinh trường công được miễn học phí',''],
        ['redistribute','Chia lại thu nhập: người giàu đóng nhiều hơn, hộ nghèo được thẻ bảo hiểm y tế miễn phí','reduce inequality'],
        ['soda','<span class="vt" data-en="impose a tax on">Đánh thuế lên</span> thứ có hại: nước ngọt có đường đắt lên → người mua uống ít đi','']],
   n2a:[['budgetPie','<span class="vt" data-en="public spending">Chi tiêu công</span> 2025 (dự toán) ≈ 2,55 triệu tỷ đồng; khoảng 31% cho đầu tư phát triển',''],
        ['eduShare','Luật Giáo dục: <span class="vt" data-en="allocate funds to">phân bổ ngân sách cho</span> giáo dục ít nhất 20% tổng chi',''],
        ['oppCost','Tiền xây một công trình (Bảo tàng Hà Nội ≈ 2.300 tỷ) = hàng chục trường học: <span class="vt" data-en="opportunity cost">chi phí cơ hội</span>. Chọn sai là phí <span class="vt" data-en="taxpayers\' money">tiền thuế của dân</span>','']],
   n3a:[['lamp','Ai đi qua cũng được soi sáng, không thu tiền được từng người → tư nhân <b>không muốn làm</b>',''],
        ['goodsTrio','<span class="vt" data-en="public goods">Hàng hóa công</span>: đèn đường, đường làng, quốc phòng → nhà nước thu thuế để làm',''],
        ['market','Còn hàng không, viễn thông: tư nhân cạnh tranh → giá rẻ hơn, phục vụ tốt hơn','competition drives prices down']],
   n3b:[['busSub','Nhà nước <span class="vt" data-en="subsidise">trợ giá</span> xe buýt: vé rẻ, người nghèo, học sinh đi được',''],
        ['noSmoke','<span class="vt" data-en="a ban on">Lệnh cấm</span> hút thuốc nơi công cộng = <span class="vt" data-en="state intervention">sự can thiệp của nhà nước</span>',''],
        ['freedom','Có xâm phạm <span class="vt" data-en="personal freedom">tự do cá nhân</span>? Gây hại cho người khác → <span class="vt" data-en="introduce legislation">ban hành luật</span>','']],
   n4a:[['build','Cầu, đường, metro: <span class="vt" data-en="infrastructure">cơ sở hạ tầng</span> dùng hàng chục năm = <span class="vt" data-en="long-term investment">đầu tư dài hạn</span>',''],
        ['metroPeople','Một đoàn tàu chở ≈ 1.000 người, bằng hàng trăm xe máy, ít khói bụi hơn','carry thousands of passengers'],
        ['metroCost','Đắt, xây lâu: Cát Linh – Hà Đông ≈ 18.000 tỷ (2011 → 2021). Có <span class="vt" data-en="cost-effective">hiệu quả về chi phí</span> không?','']],
   n4b:[['road2','Đường 2 làn giờ cao điểm: <b>tắc</b>',''],
        ['road4','Mở rộng lên 4 làn: thông xe → <span class="vt" data-en="ease traffic congestion">giảm tắc đường</span>',''],
        ['roadMore','Đường rộng hút thêm xe: vài năm sau <b>tắc lại</b>','induced demand']],
   n5a:[['parkM2','Nội thành Hà Nội ≈ 2 m² công viên mỗi người, Singapore ≈ 8 m²: thiếu <span class="vt" data-en="public amenities">tiện ích công cộng</span>',''],
        ['freeSquare','Quảng trường, hồ, phố đi bộ không bán vé: ai cũng vào được. Được gì?','free public spaces'],
        ['museumLearn','Bảo tàng: học sinh học lịch sử tận mắt. Ai trả? → <span class="vt" data-en="government funding">tiền tài trợ của chính phủ</span>','']],
   n5b:[['renovate','<span class="vt" data-en="renovate / restore">Cải tạo / trùng tu</span>: sửa công trình cũ, giữ nguyên dáng',''],
        ['newBuild','Phá đi xây mới: đắt, nhiều rác xây dựng, mất di sản',''],
        ['compareRV','Cải tạo: <b>rẻ hơn</b> · <b>bền vững hơn</b> · <b>giữ di sản</b>','preserve cultural heritage']]};
  const ANC={taxflow:[345,150],pit:[478,70],vat:[160,190],evasion:[460,300],services:[445,240],redistribute:[505,158],soda:[360,150],
   budgetPie:[420,200],eduShare:[220,190],oppCost:[140,300],lamp:[348,140],goodsTrio:[320,240],market:[470,290],busSub:[505,272],noSmoke:[500,120],freedom:[540,70],
   build:[320,170],metroPeople:[250,150],metroCost:[460,200],road2:[320,300],road4:[320,250],roadMore:[320,260],parkM2:[165,240],freeSquare:[320,140],museumLearn:[310,200],
   renovate:[290,240],newBuild:[465,200],compareRV:[500,230]};
  const ZONE={taxflow:'tl',pit:'tl',vat:'tr',evasion:'tl',services:'tl',redistribute:'tl',soda:'tl',budgetPie:'tl',eduShare:'tr',oppCost:'tr',lamp:'tl',goodsTrio:'tc',market:'bl',
   busSub:'tl',noSmoke:'tl',freedom:'tl',build:'tl',metroPeople:'tl',metroCost:'tl',road2:'tl',road4:'tc',roadMore:'tc',parkM2:'tc',freeSquare:'tc',museumLearn:'tr',renovate:'tl',newBuild:'tl',compareRV:'tl'};
  /* full-screen scene (16:9 slice of the 640×400 drawing); on click the idea grows out of a point in the scene along a pointer line, like a caption on a short video */
  const AP=k=>{const [ax,ay]=ANC[k]||[320,200];return [ax/640*100,Math.max(4,Math.min(96,(ay-20)/360*100))]};

  const V=(vn,en)=>`<span class="vt" data-en="${en}">${vn}</span>`;
  /* file names spelled out so the offline export can inline them */
  const PF={clinic:'clinic.jpg',coke:'coke.jpg',ruralroad:'ruralroad.jpg',metro2:'metro2.jpg',metro:'metro.jpg',jamhcm:'jamhcm.jpg',park:'park.jpg',badinh:'badinh.jpg',nguyenhue:'nguyenhue.jpg',hoankiem:'hoankiem.jpg',museum:'museum.jpg',opera:'opera.jpg',mydinh:'mydinh.jpg'};
  const IM={clinic:[1280/928,'Trạm y tế xã Vĩnh Trạch'],coke:[4/3,'Quầy nước ngọt ở sân bay Phú Quốc'],ruralroad:[16/9,'Đường nông thôn ở Tiền Giang'],
   metro2:[4/3,'Tàu tuyến Cát Linh – Hà Đông'],metro:[4/3,'Một ga trên cao tuyến Cát Linh – Hà Đông'],jamhcm:[1280/854,'Giờ cao điểm ở TP. Hồ Chí Minh'],
   park:[4/3,'Công viên Thống Nhất, Hà Nội'],badinh:[1280/853,'Quảng trường Ba Đình, Hà Nội'],nguyenhue:[16/9,'Phố đi bộ Nguyễn Huệ, TP. Hồ Chí Minh'],
   hoankiem:[1280/853,'Hồ Hoàn Kiếm, Hà Nội'],museum:[1280/853,'Bảo tàng Lịch sử Quốc gia, Hà Nội'],opera:[1280/841,'Nhà hát Lớn Hà Nội'],mydinh:[3/2,'Sân vận động Quốc gia Mỹ Đình']};
  /* scene -> [[photo, x%, y% on the photo, heading, explanation, news headline?], ...] shown right after that scene's idea; every photo is used once */
  const RL={
   redistribute:[['clinic',48,58,'Ở mỗi xã','Hộ nghèo được cấp '+V('thẻ bảo hiểm y tế','health insurance')+' miễn phí, khám chữa bệnh ngay ở trạm y tế xã. Tiền đó đến từ thuế.']],
   soda:[['coke',55,40,'Từ 1/1/2027','Luật Thuế tiêu thụ đặc biệt (sửa đổi, 2025): nước giải khát có đường chịu thuế 8% từ 2027, 10% từ 2028, để giảm béo phì, tiểu đường.']],
   goodsTrio:[['ruralroad',50,62,'Đường làng','Không ai bán vé đi đường làng. Tiền làm đường đến từ ngân sách, qua chương trình nông thôn mới.']],
   metroPeople:[['metro2',62,58,'Tuyến metro đầu tiên','Tuyến Cát Linh – Hà Đông chạy từ 11/2021. Mỗi ngày hàng chục nghìn lượt khách đi làm, đi học không cần xe máy.']],
   metroCost:[['metro',50,48,'Tiền ở đâu ra?','Phần lớn vốn là vốn vay nước ngoài (ODA), trả dần bằng ngân sách, tức là tiền thuế. Tuyến Bến Thành – Suối Tiên (TP. HCM): ≈ 43.700 tỷ, 2012 → 2024.']],
   road2:[['jamhcm',45,55,'Mỗi sáng, mỗi chiều','Hàng triệu xe máy và ô tô cùng đổ ra đường. Quãng đường 10 km có thể mất cả tiếng.']],
   parkM2:[['park',50,62,'Công viên Thống Nhất','Năm 2023 công viên bỏ rào, bỏ vé: người dân vào tập thể dục, đi dạo tự do.']],
   freeSquare:[['badinh',50,40,'Bản sắc','Quảng trường Ba Đình: nơi diễn ra những ngày lễ lớn của đất nước, như diễu binh 2/9.'],
               ['nguyenhue',62,62,'Du lịch','Phố đi bộ Nguyễn Huệ không bán vé, nhưng kéo du khách đến; quán xá, khách sạn quanh đó đông khách.'],
               ['hoankiem',75,45,'Thư giãn','Hồ Gươm: người dân đi dạo, ngồi nghỉ, tập thể dục mỗi sáng, không mất đồng nào.']],
   museumLearn:[['museum',45,50,'Bảo tàng Lịch sử Quốc gia','Vé rẻ; tiền bảo quản hiện vật, trả lương phần lớn do ngân sách chi.']],
   renovate:[['opera',60,45,'Nhà hát Lớn Hà Nội','Xây xong năm 1911, trùng tu lớn 1994–1997, đến nay vẫn biểu diễn hằng tuần.']],
   newBuild:[['mydinh',50,40,'Sân Mỹ Đình','Khánh thành 2003; mặt cỏ, khán đài đã xuống cấp. Sửa lại hay xây sân mới?']]};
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

/* ================= Vocab Bank tracker: how many of the 24 terms the class has opened ================= */
const SEEN=new Set();const vbc=document.createElement('button');vbc.className='ebtn vbc';vbc.title='Từ vựng Vocab Bank đã mở';
const paintVB=()=>{vbc.textContent=`Vocab ${SEEN.size}/${Object.keys(VM).length}`;vbc.title=[...SEEN].join(' · ')||'Chưa mở từ nào'};paintVB();
const syncVB=()=>setTimeout(()=>{const n=SEEN.size;$$('.vt.show').forEach(t=>{const k=(t.dataset.en||'').toLowerCase();if(VM[k])SEEN.add(k)});if(SEEN.size>n){paintVB();vbc.classList.remove('bump');void vbc.offsetWidth;vbc.classList.add('bump')}},0);
document.addEventListener('click',syncVB);document.addEventListener('keydown',syncVB);
vbc.onclick=()=>{const all=$$('.vt',slides[cur]).filter(x=>x.offsetParent);all.forEach(x=>{x.classList.add('show');const k=x.dataset.en.toLowerCase();if(VM[k])SEEN.add(k)});paintVB();if(all.length)SFX.whoosh()};

/* ================= Writing: 4 steps per prompt · 1 analyse → 2 brainstorm (house + background knowledge) → 3 outline → 4 write =================
   Every writing slide carries data-ws (1–4); the bar in its header shows where the class is.
   SAMP = sample essays (graded 7.0 with the ielts-writing-grader skill, see sample-grading.md); WR = the guided body paragraph,
   its sentences identical to the same paragraph in SAMP. Both are generated from one source so they cannot drift apart. */
const SAMP={"A": ["Traffic congestion has become a daily problem in many large cities. While some people believe that widening roads is the best way to <span class=\"vb\">ease traffic congestion</span>, others argue that cities should build metro lines instead. In my opinion, although widening roads brings quick relief, metro lines are the better <span class=\"vb\">long-term investment</span>.", "<span class=\"cp\"><b>Admittedly,</b> widening roads has two clear advantages: speed and low cost. Both advantages exist because adding lanes to an existing road takes only a few years and costs far less than building a metro line.</span> <span class=\"rp\"><b>However,</b> this quick and cheap solution rarely lasts, <b>because</b> a wider road also makes driving faster. Faster driving attracts more people to travel by motorbike or car. These extra vehicles soon fill the new lanes, and within a few years the widened road is often as congested as before. Such a quick return of congestion shows that widening roads only delays the problem rather than solving it.</span>", "Metro lines, <b>by contrast,</b> tackle the root cause of congestion, because they move people without using any road space. Such road-free transport is remarkably efficient: a single train can carry around a thousand passengers, as many as several hundred motorbikes. Many of these motorbike riders will switch to the metro, <b>provided that</b> trains run frequently and reliably. This switch leaves fewer vehicles on the road, <b>so</b> journeys become shorter for everyone, including those who still drive. Shorter journeys save millions of working hours and reduce the exhaust fumes that pollute the air, which means that this <span class=\"vb\">infrastructure</span> benefits the whole city for decades.", "<b>In conclusion,</b> although widening roads is quicker and cheaper, its benefits disappear as the new lanes attract more vehicles. Metro lines cost far more, but they reduce the number of vehicles itself, which makes them a <span class=\"vb\">cost-effective</span> choice in the long run. I <b>therefore</b> believe that cities should give priority to metro lines and widen roads only where trains cannot reach."], "B": ["It is sometimes argued that people should be allowed to keep all the money they earn and pay no tax at all. Although I understand why this idea is attractive, I completely disagree with it, because the money people earn depends on <span class=\"vb\">public services</span> that only tax can fund.", "<span class=\"cp\"><b>Admittedly,</b> people who work hard feel that every dong they earn should belong to them. This feeling grows even stronger when they read news about <span class=\"vb\">taxpayers' money</span> being wasted on poorly planned projects.</span> <span class=\"rp\"><b>However,</b> this view ignores one important fact: nobody earns money entirely on their own. A shop owner, <b>for example,</b> needs roads to receive goods, electricity to run the shop and workers who were educated in public schools. All of these are built or paid for by tax. Tax, <b>therefore,</b> is not a punishment for hard work but a payment for the conditions that make earning money possible. <b>As for</b> waste, the solution is to spend taxpayers' money more transparently, not to abolish tax altogether.</span>", "<b>More importantly,</b> tax pays for <span class=\"vb\">public goods</span>, which benefit everyone but which no one would pay for alone. Street lights and flood defences are typical examples of such goods. <b>Since</b> a private company cannot charge every person who walks under a street light or lives behind a dyke, it has no reason to build them, <b>so</b> only <span class=\"vb\">tax revenue</span> can fund them. Tax revenue <b>also</b> funds disease control, as Vietnam showed in 2021 when Covid-19 vaccines were given free of charge to the whole population. <b>If</b> people had paid for their own vaccines, many low-income families would have gone without them. These unvaccinated families would <b>then</b> have spread the virus further, putting everyone at risk, including the wealthy.", "<b>In conclusion,</b> although the wish to keep all of one's income is understandable, I believe that people should pay tax, because the money they earn depends on services and goods that only tax can fund. What governments should do is spend taxpayers' money more transparently, not stop collecting it."], "C": ["It has been suggested that teaching people over 65 to use computers is a good use of government money. Although this money could be spent elsewhere, I agree with this view, because more and more <span class=\"vb\">public services</span> are now delivered online.", "<span class=\"cp\"><b>Critics argue that</b> this money would be better spent on schools or hospitals. Such places, they say, serve far more people, and people over 65 can simply learn computer skills from their children for free.</span> <span class=\"rp\"><b>However,</b> this free help is often unavailable, <b>because</b> many people over 65 in Vietnam live apart from their children, who have moved to big cities for work. Without their children nearby, these people often have no one at home to teach them. Formal classes are <b>therefore</b> the only practical option for them, and these classes are not expensive. A basic course at a local community centre costs far less than a new hospital ward, <b>so</b> the <span class=\"vb\">opportunity cost</span> is small.</span>", "<b>More importantly,</b> many public services in Vietnam have moved online. Residence registration, <b>for instance,</b> is now done through the VNeID app, and many pensions are paid directly into bank accounts. These tools are difficult for many people over 65, who <b>then</b> have to rely on others or wait in long queues at government offices. This dependence could be ended by simple computer classes, which would allow them to complete such tasks on their own. The same skills would <b>also</b> help them recognise online scams, which often target their age group. Protected from scams and able to manage their own affairs, people over 65 would not be left behind as more and more of daily life moves online.", "<b>In conclusion,</b> the cost of computer classes for people over 65 is relatively small, while the benefits are considerable. I <b>therefore</b> agree that this is a good use of government money, especially if the classes are free and held in every local community."]};
const WR={"A": {"tree": "Thân bài 2 · lập luận chính", "mg": "metro", "rebut": false, "S": [["Câu chủ đề", "br", "Metro giải quyết gốc: chở người mà không chiếm mặt đường", "Metro lines, by contrast, tackle …, because they …", "Metro lines, by contrast, tackle the root cause of congestion, because they move people without using any road space."], ["Mắt xích 1", "q1", "Một tàu ≈ 1.000 người ≈ vài trăm xe máy", "Such road-free transport is …: a single train can carry …, as many as …", "Such road-free transport is remarkably efficient: a single train can carry around a thousand passengers, as many as several hundred motorbikes."], ["Mắt xích 2", "q1", "Người đi xe máy chuyển sang tàu, nếu tàu đều và đúng giờ", "Many of these motorbike riders will …, provided that …", "Many of these motorbike riders will switch to the metro, provided that trains run frequently and reliably."], ["Mắt xích 3", "q2", "Bớt xe → ai cũng đi nhanh hơn", "This switch leaves …, so …", "This switch leaves fewer vehicles on the road, so journeys become shorter for everyone, including those who still drive."], ["Hậu quả bao trùm", "q3", "Tiết kiệm giờ làm, bớt khói bụi: cả thành phố hưởng hàng chục năm", "Shorter journeys save … and reduce …, which means that …", "Shorter journeys save millions of working hours and reduce the exhaust fumes that pollute the air, which means that this <span class=\"vb\">infrastructure</span> benefits the whole city for decades."]]}, "B": {"tree": "Thân bài 1 · phản đề → phản bác", "mg": "salary", "rebut": true, "S": [["Phản đề", "ph", "Làm vất vả → thấy tiền là của mình", "Admittedly, people who … feel that …", "Admittedly, people who work hard feel that every dong they earn should belong to them."], ["Phản đề · thêm", "ph", "Càng bực khi tiền thuế bị lãng phí", "This feeling grows even stronger when …", "This feeling grows even stronger when they read news about <span class=\"vb\">taxpayers' money</span> being wasted on poorly planned projects."], ["Phản bác", "rb", "Giả định sai: không ai làm ra tiền một mình", "However, this view ignores one important fact: …", "However, this view ignores one important fact: nobody earns money entirely on their own."], ["Phản bác · ví dụ", "rb", "Chủ cửa hàng cần đường, điện, người lao động", "A shop owner, for example, needs … to …, … to … and …", "A shop owner, for example, needs roads to receive goods, electricity to run the shop and workers who were educated in public schools."], ["Phản bác · gom", "rb", "Tất cả đều từ thuế", "All of these are …", "All of these are built or paid for by tax."], ["Phản bác · chốt", "rb", "Thuế là tiền trả cho điều kiện để kiếm tiền", "Tax, therefore, is not … but …", "Tax, therefore, is not a punishment for hard work but a payment for the conditions that make earning money possible."], ["Câu chốt", "ck", "Lãng phí → chi minh bạch, không bỏ thuế", "As for waste, the solution is to …, not to …", "As for waste, the solution is to spend taxpayers' money more transparently, not to abolish tax altogether."]]}, "C": {"tree": "Thân bài 2 · lập luận chính", "mg": "oldphone", "rebut": false, "S": [["Câu chủ đề", "br", "Dịch vụ công đã lên mạng", "More importantly, many … have moved …", "More importantly, many public services in Vietnam have moved online."], ["Mắt xích 1", "q1", "Ví dụ: VNeID, lương hưu qua tài khoản", "Residence registration, for instance, is now done through …, and many …", "Residence registration, for instance, is now done through the VNeID app, and many pensions are paid directly into bank accounts."], ["Mắt xích 2", "q1", "Khó dùng → phải nhờ người, xếp hàng", "These tools are difficult for …, who then have to …", "These tools are difficult for many people over 65, who then have to rely on others or wait in long queues at government offices."], ["Mắt xích 3", "q2", "Lớp học → tự làm được", "This dependence could be ended by …, which would allow them to …", "This dependence could be ended by simple computer classes, which would allow them to complete such tasks on their own."], ["Mắt xích 4", "q2", "Nhận ra lừa đảo qua mạng", "The same skills would also help them …, which …", "The same skills would also help them recognise online scams, which often target their age group."], ["Hậu quả bao trùm", "q3", "Không bị bỏ lại khi đời sống lên mạng", "Protected from … and able to …, people over 65 would not …", "Protected from scams and able to manage their own affairs, people over 65 would not be left behind as more and more of daily life moves online."]]}};
(()=>{
const WS=[['Phân tích đề','Đối tượng · Phạm vi · Dạng bài','lens'],['Brainstorm','Khung tư duy + kiến thức nền','house'],['Outline','Mái → thân bài → luận điểm → phản đề → tuyến tính','stairs'],['Viết bài','Từng câu theo outline, rồi đọc bài mẫu','receipt']];
/* the process, once, before the first prompt: one step per click */
const P=$('#sProc');if(P){P.innerHTML=`<div class="hdr"><h2>Từ đề đến bài: 4 bước</h2></div>
 <div class="prc">${WS.map((w,i)=>`<div class="prs" data-s="${i+1}"><span class="mg" data-mg="${w[2]}"></span><i>${i+1}</i><b>${w[0]}</b><p>${w[1]}</p></div>`).join('<span class="prar"></span>')}</div>
 <p class="prn" data-s="4">Bài mẫu cuối mỗi đề: liên kết, mạch lạc, đã chấm đạt 7.0 theo 4 tiêu chí</p>`;
 STEP.sProc=(s,n)=>{n?SFX.pop(n+1):SFX.tick()}}

/* step 1 · analyse: each click lights one part of the prompt and its card (subject · scope · question type), each with a trap */
const ANA={
 A:{en:'Some people think <span class="pk pv">cities</span> should build <span class="pk dt">metro lines</span> <span class="pk pv">to reduce traffic</span>, while others prefer <span class="pk dt">widening roads</span>. <span class="pk db">Discuss both views and give your own opinion.</span>',
  c:[['dt','Đối tượng','metro lines · widening roads','Hai giải pháp, phải bàn cả hai. Giữ một cách gọi: metro lines / widening roads đến hết bài.','Chỉ viết về metro là bỏ sót nửa đối tượng; đổi sang "buses", "public transport" là lệch đối tượng.'],
     ['pv','Phạm vi','cities · to reduce traffic','Thành phố lớn; mọi ý phải quay về mục tiêu giảm tắc đường.','Ai bỏ vốn (BOT), đường nông thôn: ngoài phạm vi.'],
     ['db','Dạng bài','Discuss both views · so sánh (bàn cân)','Đặt hai giải pháp lên cân, nói rõ bên nào hơn và vì sao.','Mở bài nghiêng về metro, kết bài lại "cả hai đều tốt": quan điểm đổi giữa mở bài và kết bài.']]},
 B:{en:'<span class="pk dt">People</span> should be allowed to keep <span class="pk pv">all the money they earn</span> and <span class="pk pv">should not have to pay tax</span>. <span class="pk db">Do you agree or disagree?</span>',
  c:[['dt','Đối tượng','people','Mọi người đi làm, kiếm tiền. Giữ một cách gọi: people / they đến hết bài.','Chuyển sang "the rich", "businesses" là chỉ bàn một nhóm: bỏ sót phần lớn đối tượng.'],
     ['pv','Phạm vi','all the money · no tax','Nhận định tuyệt đối: giữ toàn bộ tiền, không đóng đồng thuế nào.','Bàn "thuế nên thấp hơn" là lạc phạm vi: đề không hỏi mức thuế.'],
     ['db','Dạng bài','Agree / Disagree · nhận định tuyệt đối','Đánh vào chữ "all" và "should not": chỉ cần chứng minh xã hội cần thuế.','Mở bài "disagree", thân bài lại khen bỏ thuế: quan điểm lung lay.']]},
 C:{en:'Training <span class="pk dt">65-year-olds</span> to use <span class="pk pv">computers</span> is a good use of <span class="pk pv">government money</span>. <span class="pk db">To what extent do you agree or disagree?</span>',
  c:[['dt','Đối tượng','65-year-olds','Người từ 65 tuổi. Giữ một cách gọi: people over 65 đến hết bài.','Đổi qua lại elderly, old people, citizens: người đọc không chắc vẫn là một nhóm.'],
     ['pv','Phạm vi','computers · government money','Kỹ năng máy tính, và tiền là tiền nhà nước: phải bàn cả lợi ích lẫn chi phí.','Chỉ khen "công nghệ tốt cho người già", quên "tiền nhà nước": sót nửa đề.'],
     ['db','Dạng bài','To what extent · nhiều khía cạnh','Ba thành phần: người 65+, máy tính, tiền nhà nước. Nêu mức đồng ý và giữ đến cuối bài.','Mở bài "agree", kết bài "partly agree": quan điểm đổi giữa mở bài và kết bài.']]}};
$$('.slide.pana').forEach(s=>{const D=ANA[s.dataset.w];s.dataset.steps=3;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="wana"><div class="wapr"><p>${D.en}</p></div>
   <div class="acs">${D.c.map((c,i)=>`<div class="ac ${c[0]}" data-s="${i+1}"><span class="lab">${c[1]}</span><b>${c[2]}</b><p>${c[3]}</p><p class="atr"><em>Bẫy</em>${c[4]}</p></div>`).join('')}</div></div>`;
  STEP[s.id]=(s,n)=>{['dt','pv','db'].forEach((k,i)=>s.classList.toggle('h'+k,n===i+1));n?SFX.pop(n+2):SFX.tick()}});

/* step 3 · outline: roof (opinion) → body roles → topic points → counter-argument → linear order (bricks that do not fit are crossed out) */
const OUT={
 A:{roof:'Ưu tiên metro; chỉ mở rộng đường ở nơi tàu chưa tới',end:'Đường: nhanh, rẻ nhưng hết tác dụng · Metro: đắt nhưng bớt chính số xe → ưu tiên metro',
  b1:{pt:'Mở rộng đường: nhanh, rẻ → nhưng chỉ hoãn tắc',cp:['Xong trong vài năm','Rẻ hơn metro nhiều'],rp:['Đường rộng → lái xe nhanh hơn (*)','Nhiều người đi xe hơn','Xe mới lấp đầy làn mới','Chỉ hoãn tắc, không giải quyết']},
  b2:{pt:'Metro giải quyết gốc: bớt số xe',ch:['Chở người, không chiếm đường','1 tàu ≈ vài trăm xe máy','Người đi xe chuyển sang tàu','Bớt xe → ai cũng nhanh hơn','Cả thành phố hưởng hàng chục năm'],cut:[['Tư nhân bỏ vốn được (BOT)','ngoài phạm vi: đề hỏi giảm tắc, không hỏi ai làm'],['Metro rất đắt, xây lâu','chuyển xuống kết bài']]}},
 B:{roof:'Không đồng ý: cần thuế, nhưng phải chi minh bạch',end:'Tiền ta kiếm được nhờ dịch vụ công → cần thuế; nhà nước chi minh bạch hơn',
  b1:{pt:'Muốn giữ tiền là dễ hiểu, nhưng giả định sai',cp:['Làm vất vả → tiền là của mình','Thuế bị lãng phí'],rp:['Không ai làm ra tiền một mình (*)','Cần đường, điện, người lao động','Tất cả đều từ thuế','Thuế = tiền trả cho điều kiện','Lãng phí → chi minh bạch, không bỏ thuế']},
  b2:{pt:'Thuế trả cho hàng hóa công',ch:['Hàng hóa công: ai cũng hưởng','Tư nhân không thu tiền được','Chỉ thuế trả được','Phòng dịch: vắc-xin miễn phí 2021','Tự trả → hộ nghèo không tiêm','Lây cho mọi người, cả người giàu'],cut:[['Người thu nhập cao giữ được nhiều nhất','chỉ một nhóm, ngoài đối tượng "people"'],['Tự trả trường tư, viện tư','trùng ý "tự trả vắc-xin"']]}},
 C:{roof:'Đồng ý: chi phí nhỏ, giúp người trên 65 không bị bỏ lại',end:'Chi phí nhỏ, lợi lớn → đồng ý; lớp miễn phí ở mọi phường xã',
  b1:{pt:'Hai lý do phản đối đều yếu',cp:['Tiền nên cho trường, viện','Con cháu dạy miễn phí'],rp:['Nhiều người sống xa con','Không có ai ở nhà để dạy','Lớp học là cách duy nhất','Lớp ở nhà văn hóa: chi phí nhỏ']},
  b2:{pt:'Dịch vụ công đã lên mạng',ch:['Dịch vụ công lên mạng','VNeID, lương hưu qua tài khoản','Khó dùng → nhờ người, xếp hàng','Lớp học → tự làm được','Nhận ra lừa đảo','Không bị bỏ lại phía sau'],cut:[['Ít năm dùng hơn người trẻ','phía phản đối yếu, bỏ để thân bài 1 gọn'],['Ngân hàng, nhà mạng dạy','gộp vào ý "con cháu dạy"']]}}};
const OS=['Mái: quan điểm cá nhân','Thân bài: mỗi đoạn một vai','Luận điểm: câu chủ đề','Phản đề → phản bác','Sắp xếp tuyến tính'];
$$('.slide.pout').forEach(s=>{const D=OUT[s.dataset.w];s.dataset.steps=5;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="otl"><ol class="osl">${OS.map((t,i)=>`<li data-k="${i+1}"><i>${i+1}</i>${t}</li>`).join('')}</ol>
   <div class="obp">
    <div class="orow roof" data-s="1"><span class="otag">Mở bài</span><p><span class="mg" data-mg="house"></span>${D.roof}</p></div>
    <div class="orow ob1" data-s="2"><span class="otag">Thân bài 1</span><div class="obd"><b class="orl">Phản đề → phản bác</b><p class="wopt" data-s="3">${D.b1.pt}</p>
      <div class="ocr" data-s="4"><div class="ocp"><em>Phản đề · ngắn</em>${D.b1.cp.map(x=>`<span>${x}</span>`).join('')}</div><span class="oar"></span><div class="orp"><em>Phản bác · dài hơn</em>${D.b1.rp.map(x=>`<span>${x}</span>`).join('')}</div></div></div></div>
    <div class="orow ob2" data-s="2"><span class="otag">Thân bài 2</span><div class="obd"><b class="orl">Lập luận chính · hậu quả lớn nhất đứng cuối</b><p class="wopt" data-s="3">${D.b2.pt}</p>
      <div class="och" data-s="5">${D.b2.ch.map((x,i)=>`${i?'<span class="oar"></span>':''}<span class="ocn">${x}</span>`).join('')}</div>
      <div class="ocut" data-s="5"><b>Ý bị loại</b>${D.b2.cut.map(x=>`<span><s>${x[0]}</s><em>${x[1]}</em></span>`).join('')}</div></div></div>
    <div class="orow roof" data-s="1"><span class="otag">Kết bài</span><p><span class="mg" data-mg="house"></span>${D.end}</p></div>
   </div></div>`;
  STEP[s.id]=(s,n)=>{$$('.osl li',s).forEach(l=>{const k=+l.dataset.k;l.classList.toggle('cur',k===n);l.classList.toggle('dn',k<n)});n===5?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}});

/* step 4 · guided writing: one body paragraph of the sample essay, one sentence per click; last click compares the class's paragraph with it */
$$('.wslide').forEach(s=>{const D=WR[s.dataset.w],S=D.S,N=S.length;s.dataset.steps=N;
  $('.wplan',s).innerHTML=`<div class="wtree"><span class="mg" data-mg="${D.mg}"></span><b>${D.tree}</b></div><ol class="wlist">${S.map(x=>`<li><span class="wsrc ${x[1]}">${x[0]}</span><span class="wleaf">${esc(x[2])}</span></li>`).join('')}</ol>`;
  $('.wmain',s).innerHTML=S.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${N}</span><div class="wfrom"><span class="wsrc ${x[1]}">${x[0]}</span><span class="wleaf">${esc(x[2])}</span></div><p class="hnt">${x[3]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[4]}</p></div>`).join('')+
   `<div class="ws all" data-k="${N}"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${S.map(x=>D.rebut?`<span class="${x[1]==='ph'?'cp':'rp'}">${x[4]}</span>`:x[4]).join(' ')}</p></div></div></div>`;
  STEP[s.id]=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
    s.classList.toggle('full',n===N);if(n===N)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===N?SFX.chime():SFX.pop(Math.min(n+1,6))}});
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});

/* step 4 · the sample essay, one paragraph per click; linking words bold, vocabulary yellow, counter-argument green / rebuttal orange */
const TAG=[['roof','Mở bài · mái'],['e1','Thân bài 1 · phản đề → phản bác'],['e2','Thân bài 2 · lập luận chính'],['roof','Kết bài · mái']];
$$('.slide.psam').forEach(s=>{const E=SAMP[s.dataset.w];s.dataset.steps=4;
  const wc=E.map(p=>p.replace(/<[^>]+>/g,'')).join(' ').split(/\s+/).filter(Boolean).length;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2><span class="wc">${wc} words · band 7.0</span></div>
  <div class="essay">${E.map((p,i)=>`<div class="ep" data-s="${i+1}"><span class="etag ${TAG[i][0]}">${TAG[i][1]}</span><p>${p}</p></div>`).join('')}</div>`;
  STEP[s.id]=(s,n)=>{n===4?SFX.chime():n?SFX.pop(n+1):SFX.tick()}});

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
const EDSEL='.fml b,.fml span,.fmax b,.fmq li,.fbk span,.fmr,.fmend,.tfask p,.tfsrc,.tcore,.cbf span,.stp b,.stp p,.chn p,h1,h2,p,li,.lab,.ax b,.kh,.mc,.mq,.ft b,.rt b,.tcard b,.use b,figcaption,.lt b,.idv,.idk span,.leaf>span,.tpill,.brp,.troot2 b,.troot2 span,.fru b,.mq2,.dv,.dn2,.chot p,.ffl span,.froof b,.bk span,.bq,.ra,.bprompt p,.asrc,.av,.rwhy p,.spk .dv,.mq2,.essay p,.rbx p,.ac b,.ac p,.ocn,.ocp span,.orp span,.wopt,.orow p,.bkn li,.prs b,.prs p';
const SKIP=new Set(['sWrite','sWriteB','sWriteC']);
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
const DRAFT_KEY='wt2gov:draft2';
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
STEP.sLens($('#sLens'),0);STEP.sIdeas($('#sIdeas'),0);$$('.wslide').forEach(w=>STEP[w.id](w,0));
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
