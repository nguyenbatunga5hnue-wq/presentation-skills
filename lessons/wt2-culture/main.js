(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slides=$$('.slide');let cur=0;
const editing=()=>document.body.classList.contains('editing');

/* ================= lesson data ================= */
/* Vocab Bank (Chuyên đề 6 · Văn hóa & toàn cầu hóa): "Từ vựng trọng tâm" of the five areas (document 2.1–2.5) */
const VG={m1:['Toàn cầu hóa & bản sắc','#0F766E'],m2:['Truyền thống & ngôn ngữ','#B4232A'],m3:['Du lịch','#A16207'],m4:['Đô thị hóa & di cư','#6D28D9'],m5:['Hợp tác & viện trợ','#1D4ED8']};
const V=[
 ['m1','globalisation','toàn cầu hóa','the effects of globalisation'],
 ['m1','cultural identity','bản sắc văn hóa','lose / preserve cultural identity'],
 ['m1','cultural homogenisation','sự đồng nhất văn hóa','lead to cultural homogenisation'],
 ['m1','cultural exchange','giao lưu văn hóa','promote cultural exchange'],
 ['m1','cultural diversity','sự đa dạng văn hóa','reduce cultural diversity'],
 ['m1','multinational corporations','tập đoàn đa quốc gia','the spread of multinational corporations'],
 ['m1','uniform architecture','kiến trúc rập khuôn','cities with uniform architecture'],
 ['m2','heritage','di sản','preserve cultural heritage'],
 ['m2','traditional customs','phong tục truyền thống','traditional customs are dying out'],
 ['m2','die out','mai một, biến mất','traditional crafts may die out'],
 ['m2','coexist','cùng tồn tại','modern and traditional culture can coexist'],
 ['m2','minority languages','ngôn ngữ thiểu số','protect minority languages'],
 ['m2','pass down','truyền lại','pass traditions down to the next generation'],
 ['m3','mass tourism','du lịch đại trà','the negative effects of mass tourism'],
 ['m3','commercialise','thương mại hóa','commercialise local festivals'],
 ['m3','tourist revenue','doanh thu từ du lịch','rely heavily on tourist revenue'],
 ['m3','sustainable tourism','du lịch bền vững','promote sustainable tourism'],
 ['m3','heritage site','khu di sản','protect heritage sites from overcrowding'],
 ['m4','urbanisation','đô thị hóa','rapid urbanisation'],
 ['m4','rural-urban migration','di cư từ nông thôn ra thành thị','large-scale rural-urban migration'],
 ['m4','brain drain','chảy máu chất xám','a brain drain from rural areas'],
 ['m4','job opportunities','cơ hội việc làm','better job opportunities in cities'],
 ['m4','rural areas','vùng nông thôn','develop rural areas'],
 ['m5','international cooperation','hợp tác quốc tế','require international cooperation'],
 ['m5','global issues','vấn đề toàn cầu','tackle global issues'],
 ['m5','pandemic','đại dịch','respond to a pandemic'],
 ['m5','foreign aid','viện trợ nước ngoài','provide foreign aid'],
 ['m5','humanitarian aid','viện trợ nhân đạo','send humanitarian aid'],
 ['m5','developing countries','các nước đang phát triển','support developing countries']];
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
/* (no six-lens slide in this lesson) */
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
const STOPS=[['Bản vẽ','Móng · tầng · gạch · mái'],['Đổ móng','Kiến thức trục 6 + từ vựng'],['Làm gạch','Phiên họp → ý'],['Xây nhà & viết','Đề 1 · 2 · 3 → bài mẫu']];
const SUBS=['Bản sắc','Truyền thống','Du lịch','Đô thị hóa','Hợp tác'];
const rmap=(at,sub,reveal)=>`<div class="rmap">${STOPS.map((s,i)=>`<div class="rst${i+1<at?' dn':''}${i+1===at?' cur':''}"${reveal?` data-s="${i+1}"`:''}>
  <span class="rmh">${miniHouse(i+1)}</span><b><i>${i+1}</i>${s[0]}</b><span class="rds">${s[1]}</span>
  ${i===1?`<span class="rsub">${SUBS.map((x,j)=>`<em class="${sub===j+1?'on':''}">${x}</em>`).join('')}</span>`:''}</div>`).join('<span class="rarr"></span>')}</div>`;
/* ================= P1 · the essay as a house: foundation = 6 axes, frame = thinking frame, bricks = lenses, roof = opinion ================= */
(()=>{const svg=$('#houseSvg');
  svg.innerHTML=`<g class="hfound" data-s="1">${['Bản sắc','Truyền thống','Du lịch','Đô thị hóa','Hợp tác'].map((t,i)=>`<rect x="${66+i*95}" y="352" width="92" height="46" rx="6" fill="${AXC[5]}" opacity="${1-i*.08}"/><text x="${112+i*95}" y="381" text-anchor="middle" class="fdt sm">${t}</text>`).join('')}<path d="M40 400h520" stroke="#10222B" stroke-width="5"/></g>
  <g class="hframe" data-s="2"><path d="M90 350V130M510 350V130M300 350V130M90 350H510M90 277H510M90 204H510M90 131H510" stroke="#8A5A34" stroke-width="9" stroke-linecap="round" fill="none"/></g>
  <g class="hbricks" data-s="4">${[0,1,2].map(f=>[0,1].map(h=>[0,1].map(r=>[0,1,2].map(k=>{const x=98+h*210+k*66+(r?16:0),y=139+f*73+r*31;return `<rect class="hb" style="animation-delay:${(f*12+h*6+r*3+k)*.03}s" x="${x}" y="${y}" width="${r&&k===2?44:60}" height="26" rx="3" fill="${AXC[(f+h+r+k)%6]}" opacity=".6"/>`}).join('')).join('')).join('')).join('')}</g>
  <g class="hroof" data-s="5"><path d="M60 132L300 22L540 132z" fill="#E2622D" stroke="#16213A" stroke-width="5" stroke-linejoin="round"/><text x="300" y="104" text-anchor="middle" class="st1 w">Quan điểm cá nhân</text></g>
  <g class="hfl" data-s="3">${['① Kinh tế: được, mất?','② Bản sắc: được, mất?','③ Đời sống cá nhân?'].map((t,i)=>`<g><rect x="160" y="${300-i*73-14}" width="280" height="34" rx="17" fill="#fff" stroke="#16213A" stroke-width="3"/><text x="300" y="${300-i*73+9}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}</g>`})();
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
const SEATS=[['ct','Nhà đầu tư nước ngoài'],['an','Tiểu thương trong chợ'],['cd','Sở Du lịch'],['cc','Người trẻ từ quê lên'],['ng','Nhà nghiên cứu văn hóa']];
const SEATN=Object.fromEntries(SEATS);
/* Ideas Bank: the document's English ideas (2.1–2.3), verbatim */
const IB={
 kt:['Kinh tế','Business links with other countries bring investment, technology and export markets, which help <span class="vb">developing countries</span> grow.'],
 giong:['Thành phố giống nhau','When the same brands, chains and building styles appear everywhere, cities lose their unique character and travel becomes less interesting.'],
 tre:['Giới trẻ và truyền thống','Young people are exposed to global pop culture online, so traditional games, festivals and crafts may <span class="vb">die out</span> unless families and schools keep them alive.'],
 dl:['Du lịch','Tourism brings money to preserve heritage sites, but festivals turned into shows for tourists lose their original meaning.'],
 gp:['Giải pháp','Entrance fees and visitor limits can protect fragile sites while still allowing tourism to fund their conservation.'],
 ctt:['Cùng tồn tại','Traditions survive best not by rejecting modern life but by adapting to it.']};
/* motion: proposal, proposer [seat, view, must-use words], persuasion turns (if the chair objects), critiques (once the chair agrees),
   the right decision, the settled text, why each wrong pick is wrong, Ideas Bank keys. Ideas from the document's 2.6, in the chair format. */
const MOT=[
 {mg:'mall',k:'A',q:'Phá khu chợ truyền thống hơn 100 năm tuổi ở trung tâm để xây trung tâm thương mại quốc tế',
  pro:['ct','Mang vốn lớn, tạo hàng nghìn việc làm; chợ cũ đã xuống cấp và mất vệ sinh.',['multinational corporations','globalisation','job opportunities']],
  per:[['cc','Người trẻ cần việc làm ổn định và môi trường hiện đại như các thành phố lớn khác.',['rural-urban migration','urbanisation']],
       ['ct','Dành một khu trong trung tâm thương mại cho các tiểu thương cũ với giá thuê ưu đãi.',['job opportunities']]],
  crit:[['an','Việc làm mới chủ yếu là bán hàng lương thấp, còn chúng tôi mất sinh kế. Nhiều gia đình bán ở chợ ba, bốn đời: mất chợ là mất nghề và mất cách buôn bán truyền thống.',['traditional customs','die out','pass down']],
        ['ng','Trung tâm thương mại ở đâu cũng giống nhau; chợ trăm năm là thứ chỉ thành phố này có. Di sản đã phá thì không lấy lại được; trung tâm thương mại có thể xây ở khu đất khác.',['cultural identity','heritage','cultural homogenisation']],
        ['cd','Du khách tìm trải nghiệm địa phương, không đi xa để vào một trung tâm thương mại giống ở nước họ.',['mass tourism','tourist revenue']]],
  ans:'N',fin:'Không phá chợ: di sản phá rồi không lấy lại được · trung tâm thương mại xây ở khu đất khác · tiểu thương giữ sinh kế',
  why:{Y:'Thông qua thì thành phố mất vĩnh viễn thứ chỉ nơi này có, đổi lấy việc làm chủ yếu lương thấp',C:'Thêm điều kiện vẫn là phá chợ: dành gian cho tiểu thương không cứu được di sản'},src:['kt','giong','tre']},
 {mg:'lantern',k:'B',q:'Giữ chợ và cải tạo thành điểm du lịch văn hóa',
  pro:['cd','Du khách tìm trải nghiệm địa phương; cải tạo chợ sạch đẹp sẽ hút khách và mang doanh thu bền vững.',['mass tourism','sustainable tourism','tourist revenue']],
  per:[['an','Vấn đề là chợ xuống cấp chứ không phải chợ lỗi thời; cải tạo sạch đẹp thì người trẻ cũng sẽ đến.',['traditional customs','pass down']],
       ['cd','Điểm du lịch văn hóa cũng tạo việc làm: hướng dẫn viên, dịch vụ, nhà hàng.',['job opportunities','tourist revenue']]],
  crit:[['ng','Biến chợ thành điểm du lịch thì chợ chỉ còn bán đồ lưu niệm, mất hồn.',['commercialise','cultural identity']],
        ['cc','Đồng ý nếu thu nhập tương đương; điều mong muốn là cái cũ và cái mới cùng tồn tại, không phải chọn một.',['coexist','urbanisation']],
        ['ct','Không thể giữ mọi thứ cũ; thành phố cần phát triển.',['globalisation']]],
  ans:'C',fin:'Giữ và cải tạo chợ · giới hạn số gian lưu niệm, phần lớn gian hàng vẫn phục vụ người dân · trung tâm thương mại xây ở khu khác: cũ và mới cùng tồn tại',
  why:{Y:'Thông qua không điều kiện thì chợ dễ thành dãy hàng lưu niệm cho khách, mất hồn',N:'Bác bỏ thì chợ tiếp tục xuống cấp, tiểu thương mất khách dần'},src:['dl','gp','ctt']}];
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
     
     ${id==='ng'?`<path d="M-14 -124q4 3 8 0M6 -124q4 3 8 0" stroke="#B08968" stroke-width="1.6" fill="none"/>`:''}
     <path d="M${-15+dx} -150l10 -2M${5+dx} -152l10 2" stroke="#3B2A20" stroke-width="2.4" stroke-linecap="round"/>
     <circle cx="${-9+dx}" cy="-139" r="2.8" fill="#1D1D1D"/><circle cx="${9+dx}" cy="-139" r="2.8" fill="#1D1D1D"/>
     <path class="mc" d="M${-7+dx} -124Q${dx} -119 ${7+dx} -124" stroke="#7A3B2E" stroke-width="2.6" stroke-linecap="round" fill="none"/><ellipse class="mo" cx="${dx}" cy="-122" rx="6" ry="4.5" fill="#7A3B2E"/>
     <g class="bdg"><circle cx="-40" cy="-182" r="16"/><text x="-40" y="-175" text-anchor="middle"></text></g>
    </g></g>`};
  /* what lies on the table in front of each seat: a microphone (its light shows who has the floor) and a prop of their role */
  const prop=id=>{const P=at(id),s=P.s,px=P.x+46*s,py=P.y+6;
    const extra={ct:`<g transform="translate(18 -2)"><rect x="-16" y="-24" width="32" height="24" rx="2" fill="#fff" stroke="#ADB5BD" stroke-width="2"/><path d="M-10 -16h20M-10 -10h14" stroke="#C92A2A" stroke-width="2"/></g>`,
     cd:`<g transform="translate(18 -2)"><rect x="-18" y="-22" width="36" height="22" rx="2" fill="#FFF3BF" stroke="#ADB5BD" stroke-width="2"/><path d="M-12 -8l8 -8 8 6 8 -8" stroke="#0F766E" stroke-width="2.5" fill="none"/><circle cx="4" cy="-14" r="3" fill="#C92A2A"/></g>`,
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
 A:{h:'Đề 1 · Đồ ăn nhanh thay món truyền thống',type:'Positive / Negative',en:'In many countries, <b>traditional foods and customs</b> are being <b>replaced</b> by international fast food and global culture. Is this a <b>positive or negative</b> development?',
  ax:[6,5],side:['Tích cực','Tiêu cực'],kn:['Được và mất',['Ai được, ai mất?','Cái mất có lấy lại được không?','Cái mới thay thế hay cùng tồn tại với cái cũ?','Bên nào lớn hơn, lâu dài hơn?']],q:['Kinh tế được, mất gì?','Bản sắc được, mất gì?','Đời sống cá nhân thì sao?'],
  b:[[1,0,2,'Việc làm ở chuỗi quốc tế'],[1,1,1,'Quán truyền thống mất khách'],
   [2,0,6,'Giao lưu, hiểu văn hóa khác'],[2,1,6,'Phong tục mai một, phố nào cũng giống'],[2,1,5,'Ít bữa cơm gia đình: đứt mối nối thế hệ'],
   [3,0,6,'Nhiều lựa chọn, tiện cho người bận'],[3,1,5,'Đồ ăn nhanh kém lành mạnh']],
  roof:'Nhìn chung tiêu cực: thay thế, không cùng tồn tại'},
 B:{h:'Đề 2 · Cảnh quan khắp nơi giống nhau',type:'Two-part: Causes + Outweigh',en:'In the past, people used to travel abroad to see many differences from their home country. Nowadays, the <b>scenery</b> in places all over the world is more and more <b>similar</b>. What are the <b>causes</b> of the similarities? Do you think the <b>advantages</b> of this similarity <b>outweigh</b> the disadvantages?',
  ax:[6,1],side:['Nguyên nhân · Lợi','Hại'],kn:['Vì sao, rồi cân lợi – hại',['Vì sao mọi thứ dồn về một kiểu?','Ai được, ai mất?','Cái mất có lấy lại được không?','Lợi nhỏ mà lâu dài hay hại lớn mà vĩnh viễn?']],q:['Vì sao giống nhau?','Kinh tế được, mất gì?','Bản sắc, du lịch được, mất gì?'],
  b:[[1,0,6,'Chuỗi đa quốc gia mở khắp nơi'],[1,0,2,'Vật liệu hiện đại giống nhau'],[1,0,1,'Quy hoạch sao chép mô hình'],
   [2,0,1,'Xây nhanh, rẻ, tiện'],[2,1,6,'Du lịch kém hấp dẫn → mất doanh thu'],
   [3,0,6,'Du khách thấy quen, dễ sống'],[3,1,6,'Mất nét riêng: không lấy lại được']],
  roof:'Hại nặng hơn lợi: nét riêng mất rồi khó lấy lại'},
 C:{h:'Đề 3 (dự phòng) · Người trẻ rời quê lên phố',type:'Advantages / Disadvantages · Outweigh',en:'In many countries, <b>young people</b> are leaving their homes in the <b>countryside</b> to live in <b>large cities</b>. Do the <b>advantages outweigh</b> the disadvantages?',
  ax:[6,5],side:['Lợi','Hại'],kn:['Ai được, ai mất?',['Người trẻ được, mất gì?','Thành phố, làng quê được, mất gì?','Hại nào sửa được, hại nào không?','Bên nào lớn hơn, lâu dài hơn?']],q:['Người trẻ được, mất gì?','Thành phố được, mất gì?','Làng quê được, mất gì?'],
  b:[[1,0,2,'Việc làm, thu nhập tốt hơn'],[1,0,4,'Trường, bệnh viện tốt hơn'],[1,1,5,'Xa gia đình, chi phí sống cao'],
   [2,0,6,'Tập trung → năng suất, đổi mới'],[2,1,5,'Quá tải, tắc đường, giá nhà'],
   [3,0,2,'Tiền gửi về quê'],[3,1,5,'Còn người già, ruộng bỏ hoang']],
  roof:'Lợi nặng hơn hại, nếu quê cũng được phát triển'}};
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
(()=>{const T=['Toàn cầu hóa & bản sắc','Truyền thống & ngôn ngữ','Du lịch','Đô thị hóa & di cư','Hợp tác & viện trợ'];
  $('#sRoad .road6').innerHTML=`<div class="r6">${AXN.map((a,i)=>`<div class="r6s${i<5?' dn':i===5?' cur':''}" style="--ac:${AXC[i]}"><span class="mg" data-mg="ax${i+1}"></span><i>${i+1}</i><b>${a}</b>${i===5?'<em>Hôm nay</em>':''}</div>`).join('<span class="r6l"></span>')}</div>
   <div class="r6t" data-s="2">${T.map((t,i)=>`<span><i>${i+1}</i>${t}</span>`).join('')}</div>`})();
STEP.sRoad=(s,n)=>{s.classList.toggle('z',n>=1);n?SFX.pop(n+2):SFX.tick()};

/* ================= vocabulary taught alongside each topic: Vietnamese first, click → English + collocation + sound ================= */
$$('.vgrid').forEach(g=>{const ks=g.dataset.terms?g.dataset.terms.split(','):V.filter(v=>v[0]==='m'+g.dataset.m).map(v=>v[1]);g.style.setProperty('--n',ks.length>4?3:ks.length);
  g.innerHTML=ks.map(k=>{const v=VM[k];return v?`<div class="vcard" style="--gc:${VG[v[0]][1]}"><span class="vt" data-en="${v[1]}">${v[2]}</span><em>${esc(v[3])}</em></div>`:''}).join('')});

/* ================= topic dividers: a short motion-graphics clip plays when the slide opens; click to replay ================= */

/* ================= Background knowledge: one animated scene per idea, then the idea goes into the class notebook.
   Step 2k-1 → note k is written; step 2k → scene k+1 plays. Scene 1 plays on arrival. No headings: the teacher talks. ================= */
(()=>{const K={ink:'#16213A',blue:'#0F766E',ora:'#E2622D',yel:'#F2B84B',grn:'#18794E',pur:'#8E3FB0',line:'#C9D3E3',red:'#B42318',sky:'#E3ECFC',wall:'#F6EFE3',skin:'#F3CDA8',wood:'#8D6234',grey:'#868E96',night:'#1B2A44'};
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
  /* ----- Chuyên đề 6 helpers ----- */
  const bowl=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 -10H46Q42 30 0 34Q-42 30 -46 -10Z" fill="#fff" stroke="${K.ink}" stroke-width="4"/><path d="M-40 -10q20 -10 40 0t40 0" stroke="#F4D7A1" stroke-width="7" fill="none"/><path d="M-34 4h68" stroke="${K.red}" stroke-width="3" stroke-dasharray="6 6"/>${[-18,0,18].map((d,i)=>`<path class="a-steam" style="animation-delay:${i*.5}s" d="M${d} -18q-6 -10 0 -20q6 -10 0 -20" stroke="#ADB5BD" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
  const bread=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-50 0Q-48 -24 0 -26Q48 -24 50 0Q40 12 0 12Q-40 12 -50 0Z" fill="#E9A23B" stroke="${K.ink}" stroke-width="4"/><path d="M-30 -14l10 -6M-6 -16l10 -6M18 -14l10 -6" stroke="#B9741F" stroke-width="4" stroke-linecap="round"/><path d="M-40 0h80" stroke="#2F9E44" stroke-width="5"/></g>`;
  const burger=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-40 -8Q-40 -40 0 -40Q40 -40 40 -8Z" fill="#E9A23B" stroke="${K.ink}" stroke-width="4"/><rect x="-44" y="-8" width="88" height="8" rx="4" fill="#2F9E44"/><rect x="-42" y="0" width="84" height="12" rx="5" fill="#7A3B2E"/><path d="M-40 12h80v6q0 10 -10 10h-60q-10 0 -10 -10z" fill="#E9A23B" stroke="${K.ink}" stroke-width="4"/></g>`;
  const globe=(x,y,r)=>`<g><circle cx="${x}" cy="${y}" r="${r}" fill="#74C0FC" stroke="${K.ink}" stroke-width="5"/><path d="M${x-r*.6} ${y-r*.5}q${r*.3} ${r*.2} ${r*.5} 0t${r*.3} ${r*.4}q-${r*.2} ${r*.4} -${r*.6} ${r*.3}z" fill="#8CE99A"/><path d="M${x+r*.2} ${y+r*.1}q${r*.3} -${r*.3} ${r*.5} 0q0 ${r*.4} -${r*.3} ${r*.6}z" fill="#8CE99A"/><ellipse class="m-globe" cx="${x}" cy="${y}" rx="${r*.45}" ry="${r}" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><path d="M${x-r} ${y}h${2*r}" stroke="#fff" stroke-width="3" opacity=".7"/></g>`;
  const tower=(x,y,w,h,c='#A5D8FF')=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${K.ink}" stroke-width="4"/>${Array.from({length:Math.floor(h/26)},(_,r)=>Array.from({length:Math.max(1,Math.floor(w/22))},(_,k)=>`<rect x="${x+6+k*22}" y="${y+8+r*26}" width="14" height="16" fill="#fff" opacity=".55"/>`).join('')).join('')}</g>`;
  const sign=(x,y,t,c=K.red)=>`<g><rect x="${x}" y="${y}" width="${t.length*10+24}" height="30" rx="6" fill="${c}" stroke="${K.ink}" stroke-width="3"/><text x="${x+12}" y="${y+21}" class="st5 w" style="fill:#fff">${t}</text></g>`;
  const lantern=(x,y,c=K.red,s=1,cl='')=>`<g transform="translate(${x} ${y}) scale(${s})"${cl?` class="${cl}"`:''}><path d="M0 -40V-24" stroke="${K.ink}" stroke-width="3"/><ellipse cx="0" cy="0" rx="20" ry="26" fill="${c}" stroke="${K.ink}" stroke-width="3"/><path d="M-12 -22Q-20 0 -12 22M12 -22Q20 0 12 22M0 -26V26" stroke="#00000033" stroke-width="2" fill="none"/><rect x="-10" y="-30" width="20" height="6" fill="${K.yel}"/><rect x="-10" y="24" width="20" height="6" fill="${K.yel}"/><path d="M-6 30v14M0 30v16M6 30v14" stroke="${K.yel}" stroke-width="2"/></g>`;
  const plane=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 0Q-60 -10 -40 -10H50Q66 -10 70 0Q66 10 50 10H-40Q-60 10 -60 0Z" fill="#fff" stroke="${K.ink}" stroke-width="4"/><path d="M-6 -8L-30 -40H-14L20 -8M-6 8L-30 40H-14L20 8M-50 -8L-60 -30H-50L-36 -8" fill="#ADB5BD" stroke="${K.ink}" stroke-width="3"/>${[0,1,2,3].map(i=>`<circle cx="${30-i*16}" cy="-2" r="3" fill="${K.ink}"/>`).join('')}</g>`;
  const box=(x,y,c=K.blue,mark='+')=>`<g transform="translate(${x} ${y})"><rect x="-26" y="-24" width="52" height="44" rx="4" fill="#D9A066" stroke="${K.ink}" stroke-width="3"/><path d="M-26 -10h52" stroke="${K.ink}" stroke-width="2"/><circle cx="0" cy="6" r="11" fill="#fff"/><text x="0" y="12" text-anchor="middle" class="st2" style="fill:${c}">${mark}</text></g>`;
  const bus=(x,y,c=K.blue)=>`<g transform="translate(${x} ${y})"><rect x="0" y="-60" width="170" height="56" rx="12" fill="${c}" stroke="${K.ink}" stroke-width="4"/>${[0,1,2,3,4].map(i=>`<rect x="${12+i*30}" y="-50" width="22" height="20" rx="3" fill="#E7F5FF"/>`).join('')}<circle cx="36" cy="-2" r="12" fill="${K.ink}"/><circle cx="134" cy="-2" r="12" fill="${K.ink}"/><rect x="40" y="-80" width="90" height="16" rx="4" fill="${K.yel}" stroke="${K.ink}" stroke-width="2"/><path d="M50 -80v-8h70v8" stroke="${K.ink}" stroke-width="2" fill="none"/></g>`;
  const field=(y)=>`<rect y="${y}" width="640" height="${400-y}" fill="#8CB369"/>${Array.from({length:6},(_,i)=>`<path d="M0 ${y+12+i*14}H640" stroke="#6A994E" stroke-width="3"/>`).join('')}`;
  const virus=(x,y,r=16,c=K.red)=>`<g transform="translate(${x} ${y})"><circle r="${r}" fill="${c}" opacity=".85"/>${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<path d="M${(r*Math.cos(a)).toFixed(1)} ${(r*Math.sin(a)).toFixed(1)}L${(r*1.5*Math.cos(a)).toFixed(1)} ${(r*1.5*Math.sin(a)).toFixed(1)}" stroke="${c}" stroke-width="3"/><circle cx="${(r*1.55*Math.cos(a)).toFixed(1)}" cy="${(r*1.55*Math.sin(a)).toFixed(1)}" r="3.5" fill="${c}"/>`}).join('')}</g>`;
  const fence=(x)=>`<g>${[0,1,2,3,4,5,6].map(i=>`<rect x="${x-4}" y="${150+i*32}" width="8" height="24" fill="${K.grey}"/>`).join('')}<path d="M${x} 140v250" stroke="${K.grey}" stroke-width="2" stroke-dasharray="4 6"/></g>`;
  const stall=(x,y,c=K.red,t='')=>`<g transform="translate(${x} ${y})"><rect x="-60" y="-60" width="120" height="60" fill="#fff" stroke="${K.ink}" stroke-width="4"/><path d="M-70 -60L-56 -88H56L70 -60Z" fill="${c}" stroke="${K.ink}" stroke-width="4"/>${[-40,-14,12,38].map(d=>`<path d="M${d} -88L${d-6} -60" stroke="#fff" stroke-width="5" opacity=".6"/>`).join('')}${t?`<text x="0" y="-24" text-anchor="middle" class="st5">${t}</text>`:''}</g>`;
  const S={
  /* ---------- 2.1 Toàn cầu hóa và bản sắc ---------- */
  twoWay:bg('#DDF2EE')+globe(320,200,110)+
   [0,1,2].map(i=>mv(150,40,3.4,i*1.1,`<g transform="translate(40 ${110+i*70})">${[burger(0,0,.55),`<rect x="-26" y="-18" width="52" height="36" rx="4" fill="${K.ink}"/><path d="M-8 -10l18 10-18 10z" fill="#fff"/>`,`<circle r="18" fill="${K.pur}"/><path d="M-4 8V-12l12 -4v18" stroke="#fff" stroke-width="3" fill="none"/>`][i]}</g>`)).join('')+
   [0,1,2].map(i=>mv(170,-30,3.4,.5+i*1.1,`<g transform="translate(420 ${150+i*70})">${[bowl(0,0,.5),bread(0,0,.6),`<rect x="-16" y="-20" width="32" height="36" rx="4" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M-12 -20h24v10h-24z" fill="#7A3B2E"/><path d="M16 -8q10 0 10 8t-10 8" stroke="${K.ink}" stroke-width="3" fill="none"/>`][i]}</g>`)).join('')+
   `<text x="90" y="370" text-anchor="middle" class="st2" style="fill:${K.blue}">vào Việt Nam</text><text x="560" y="370" text-anchor="middle" class="st2" style="fill:${K.red}">ra thế giới</text>`,
  localise:bg(K.wall,320)+`<rect x="120" y="70" width="400" height="250" fill="#fff" stroke="${K.ink}" stroke-width="5"/><rect x="120" y="70" width="400" height="50" fill="${K.red}"/><text x="320" y="104" text-anchor="middle" class="st1 w">FAST FOOD</text>
   <rect x="150" y="140" width="340" height="110" rx="8" fill="#212529"/><text x="180" y="172" class="st5" style="fill:#FFE27A">Burger ........ 59k</text><text x="180" y="202" class="st5" style="fill:#FFE27A">Gà rán ........ 39k</text>
   <g class="a-blink"><rect x="168" y="214" width="250" height="30" rx="6" fill="${K.blue}"/><text x="180" y="235" class="st5" style="fill:#fff">MỚI · Cơm gà ..... 45k</text></g><rect x="150" y="262" width="340" height="16" fill="${K.wood}"/>`+
   P(250,330,K.ora,{s:.8})+P(400,330,K.blue,{s:.8,hair:'#5C3A20'})+`<g class="a-pop" style="animation-delay:1s">${bowl(560,300,.55)}</g>`,
  invest:bg('#E3ECFC',320)+`<rect y="320" width="640" height="80" fill="#CDBFA6"/>`+office(380,120,180,200)+`<path d="M60 320V230l60 -30v30l60 -30v30l60 -30V320Z" fill="#ADB5BD" stroke="${K.ink}" stroke-width="4"/><rect x="200" y="150" width="20" height="60" fill="${K.grey}"/>`+
   [0,1,2,3].map(i=>mv(-170,40,2.6,i*.65,coin(560,120,12))).join('')+
   [0,1,2].map(i=>`<g class="a-walk2" style="animation-duration:${7+i}s;animation-delay:-${i*2.4}s">${P(0,330,[K.blue,K.grn,K.ora][i],{s:.5})}</g>`).join('')+
   [['Vốn',420,70,0],['Công nghệ',500,250,.8],['Việc làm',70,140,1.6]].map(([t,x,y,d])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,K.blue)}</g>`).join(''),
  sameCity:bg('#E3ECFC',330)+[0,1,2].map(i=>`<g transform="translate(${30+i*205} 0)">${tower(10,130,50,200)}${tower(70,90,60,240,'#D0EBFF')}${tower(140,160,40,170)}${sign(40,300,'Coffee ★',K.grn)}<text x="95" y="370" text-anchor="middle" class="st5">${['Hà Nội','Bangkok','Dubai'][i]}</text></g>`).join('')+
   `<g class="a-blink"><text x="320" y="60" text-anchor="middle" class="st1" style="fill:${K.red}">= = =</text></g>`,
  whySame:bg(K.wall,330)+tower(250,110,140,220)+
   [['Chuỗi đa quốc gia',30,90,0,K.red],['Kính, thép, bê tông',420,140,1.1,K.blue],['Sao chép mô hình',30,220,2.2,K.pur]].map(([t,x,y,d,c])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,c)}</g>`).join('')+
   `<g class="a-dash"><path d="M200 108Q236 120 250 150M420 157Q404 170 390 190M190 237Q226 240 250 250" stroke="${K.ink}" stroke-width="4" fill="none" pathLength="1"/></g>`,
  exchange:bg('#DDF2EE',330)+P(200,330,K.blue,{s:1.1})+P(440,330,K.ora,{s:1.1,hair:'#E0B05C'})+
   `<g class="a-pop"><path d="M90 120h140v50h-90l-16 18v-18h-34z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="160" y="152" text-anchor="middle" class="st2">Hello!</text></g>
   <g class="a-pop" style="animation-delay:1.2s"><path d="M410 120h140v50h-34l-16 18v-18h-90z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="480" y="152" text-anchor="middle" class="st2">Xin chào!</text></g>`+
   `<g class="a-mv" style="--dx:180px;--dy:0px;--t:3.2s">${bowl(230,250,.45)}</g><g class="a-mv" style="--dx:-180px;--dy:0px;--t:3.2s;--d:1.6s">${burger(410,250,.45)}</g>`+
   `<g class="a-pop" style="animation-delay:2.2s">${heart(320,210,2.4)}</g>`,
  /* ---------- 2.2 Truyền thống, ngôn ngữ và trò chơi dân gian ---------- */
  grandpa:bg(K.wall,330)+P(170,330,K.wood,{s:1.15,hair:'#E9ECEF'})+P(440,330,K.blue,{s:.85})+
   `<g class="a-fade">${lantern(130,110,K.red,.9)}${bowl(230,170,.5)}</g><g transform="translate(470 250)">${phone(-20,-50,40,70)}</g>`+
   notif(430,90,'K-pop mới!',0,K.pur)+notif(450,140,'Phim Mỹ',1,K.blue)+
   `<g class="a-pop" style="animation-delay:1.6s"><path d="M80 60h200v46h-150l-16 16v-16h-34z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="180" y="90" text-anchor="middle" class="st5">“Hồi ông bé, Tết là…”</text></g>`,
  language:bg('#DDF2EE',330)+[0,1,2].map(i=>P(110+i*90,330,['#1C1C3A','#3B5BDB','#C92A2A'][i],{s:.85,acc:`<rect x="-24" y="-14" width="48" height="8" fill="${['#E64980','#FAB005','#12B886'][i]}"/>`})).join('')+
   `<g class="a-fade"><path d="M60 110h230v50h-160l-16 18v-18h-54z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="175" y="142" text-anchor="middle" class="st5">Tiếng mẹ đẻ của làng</text></g>`+
   P(500,330,K.ora,{s:.9})+`<g class="a-pop" style="animation-delay:1s">${tag(420,120,'Tiếng Việt',K.blue)}</g><g class="a-pop" style="animation-delay:1.8s">${tag(440,170,'English',K.red)}</g>`+
   `<g class="a-pop" style="animation-delay:2.6s"><text x="175" y="210" text-anchor="middle" class="st2" style="fill:${K.red}">bài hát · tri thức · cách nhìn</text></g>`,
  games:bg('#E3ECFC',320)+field(320)+`<rect x="316" y="40" width="8" height="320" fill="#fff"/>
   <g class="a-nod" style="transform-origin:160px 300px"><path d="M40 270H280" stroke="#B08968" stroke-width="7"/>${[0,1].map(i=>P(70+i*50,330,[K.red,K.blue][i],{s:.7})).join('')}${[0,1].map(i=>P(210+i*50,330,[K.grn,K.ora][i],{s:.7})).join('')}<rect x="155" y="262" width="10" height="16" fill="${K.red}"/></g>
   <text x="160" y="80" text-anchor="middle" class="st2">Kéo co · ô ăn quan</text>`+desk(420,300,170)+P(505,300,K.pur,{s:.9})+`<rect x="440" y="200" width="130" height="80" rx="6" fill="${K.ink}"/><rect x="448" y="208" width="114" height="64" fill="#5C7CFA" class="a-blink"/>
   <text x="505" y="80" text-anchor="middle" class="st2">Game điện tử</text>`+
   `<g class="a-pop" style="animation-delay:1s">${tag(40,110,'vận động · làm nhóm',K.grn)}</g><g class="a-pop" style="animation-delay:2s">${tag(380,110,'phản xạ · ít vận động',K.ora)}</g>`,
  coexist:bg('#FBE7E2',330)+`<g transform="translate(230 330)"><path d="M-30 0L-20 -100Q0 -110 20 -100L30 0Z" fill="#C2255C" stroke="${K.ink}" stroke-width="3"/><path d="M-20 -100L-40 0H-28L-16 -80" fill="#E64980"/><rect x="-6" y="-120" width="12" height="16" fill="${K.skin}"/><ellipse cx="0" cy="-134" rx="15" ry="17" fill="${K.skin}"/><path d="M-16 -134Q-17 -154 0 -153Q17 -154 16 -134Q12 -146 0 -144Q-12 -146 -16 -134Z" fill="#212529"/><path d="M-12 -104q12 8 24 0" stroke="#FFD43B" stroke-width="3" fill="none"/></g>`+
   `<g transform="translate(430 230)"><rect x="-60" y="-40" width="120" height="80" rx="10" fill="${K.ink}"/><circle cx="-26" cy="0" r="22" fill="#495057"/><circle cx="26" cy="0" r="22" fill="#495057"/><circle cx="-26" cy="0" r="8" fill="#ADB5BD" class="a-blink"/><circle cx="26" cy="0" r="8" fill="#ADB5BD" class="a-blink"/></g>`+
   [0,1,2].map(i=>mv(-140,-60,2.6,i*.8,`<text x="440" y="160" class="st1" style="fill:${[K.red,K.blue,K.pur][i]}">♪</text>`)).join('')+
   `<g class="a-pop" style="animation-delay:1s">${tag(360,320,'Dân ca phối mới',K.pur)}</g><g class="a-pop" style="animation-delay:.2s">${tag(110,70,'Áo dài ngày lễ',K.red)}</g>`,
  passDown:bg(K.wall,330)+[['Gia đình',K.red],['Trường học',K.blue],['Truyền thông',K.pur]].map(([t,c],i)=>`<g transform="translate(${60+i*190} 0)">${home(20,220,120,100,c)}<text x="80" y="290" text-anchor="middle" class="st5">${t}</text></g>`).join('')+
   `<g class="a-mv" style="--dx:380px;--dy:0px;--t:4.2s">${lantern(130,160,K.yel,.9)}</g>`+P(600,380,K.ora,{s:.55})+
   `<text x="320" y="370" text-anchor="middle" class="st2" style="fill:${K.red}">truyền lại cho thế hệ sau</text>`,
  /* ---------- 2.3 Du lịch ---------- */
  revenue:bg('#FFF4E0',320)+`<rect y="320" width="640" height="80" fill="#E9C46A" opacity=".5"/>`+
   `<g transform="translate(320 320)"><path d="M-150 0V-120H150V0Z" fill="#FFE066" stroke="${K.ink}" stroke-width="4"/><path d="M-170 -120L0 -190L170 -120Z" fill="#8D6234" stroke="${K.ink}" stroke-width="4"/>${[-100,-40,20,80].map(x=>`<rect x="${x}" y="-96" width="40" height="70" fill="#fff" stroke="${K.ink}" stroke-width="3"/>`).join('')}</g>`+
   [0,1,2].map(i=>lantern(150+i*170,110,[K.red,K.yel,K.pur][i],.7,'a-bob')).join('')+
   [0,1,2].map(i=>`<g class="a-walk2" style="animation-duration:${8+i}s;animation-delay:-${i*2.6}s">${P(0,380,[K.blue,K.grn,K.ora][i],{s:.5})}</g>`).join('')+
   [0,1,2,3].map(i=>mv(0,-110,2.4,i*.6,coin(560,300,11))).join('')+`<g class="a-pop" style="animation-delay:1s">${tag(470,140,'tiền bảo tồn',K.grn)}</g>`,
  crowd:bg('#FFF4E0',320)+`<rect y="320" width="640" height="80" fill="#CDBFA6"/>`+[0,1,2,3].map(i=>`<rect x="${20+i*160}" y="${130+(i%2)*20}" width="140" height="${190-(i%2)*20}" fill="${['#FFE066','#FFD8A8','#FCC2D7','#D3F9D8'][i]}" stroke="${K.ink}" stroke-width="3"/>`).join('')+
   Array.from({length:14},(_,i)=>`<g class="a-drive" style="animation-duration:${10+(i%4)}s;animation-delay:-${i*.75}s">${P(0,350+(i%3)*14,[K.blue,K.grn,K.ora,K.pur,K.red][i%5],{s:.45})}</g>`).join('')+
   `<g class="a-pop" style="animation-delay:.6s">${tag(40,60,'Giá thuê nhà ↑',K.red)}</g><g class="a-pop" style="animation-delay:1.6s">${tag(250,60,'Rác ↑',K.red)}</g><g class="a-pop" style="animation-delay:2.6s">${tag(400,60,'Kẹt người',K.red)}</g>`,
  show:bg('#1B2A44',320)+`<rect y="320" width="640" height="80" fill="#343A40"/><rect x="140" y="170" width="360" height="40" fill="${K.red}"/><path d="M120 170Q320 110 520 170" fill="none" stroke="${K.yel}" stroke-width="6"/>`+
   [0,1,2].map(i=>`<g class="a-nod" style="transform-origin:${230+i*90}px 300px;animation-delay:${i*.4}s">${P(230+i*90,310,[K.yel,K.red,K.pur][i],{s:.8})}</g>`).join('')+
   `<g transform="translate(560 300)"><rect x="-40" y="-70" width="80" height="70" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="0" y="-38" text-anchor="middle" class="st2">VÉ</text><text x="0" y="-14" text-anchor="middle" class="st5">200k</text></g>`+
   [0,1,2].map(i=>mv(-60,-40,2.2,i*.7,coin(540,230,10))).join('')+
   `<g class="a-pop" style="animation-delay:1.4s"><text x="320" y="90" text-anchor="middle" class="st2" style="fill:#FFE27A">diễn cho khách · mất ý nghĩa gốc?</text></g>`,
  limit:bg('#E3ECFC',320)+field(320)+`<g transform="translate(420 320)"><path d="M-110 0V-150H110V0" fill="none" stroke="${K.wood}" stroke-width="14"/><path d="M-130 -150H130L110 -180H-110Z" fill="${K.red}" stroke="${K.ink}" stroke-width="3"/><rect x="-80" y="-130" width="160" height="40" rx="6" fill="#212529"/><text x="0" y="-102" text-anchor="middle" class="st5" style="fill:#69DB7C">Hôm nay: 2.999 / 3.000</text></g>`+
   [0,1,2].map(i=>`<g class="a-walk2" style="animation-duration:${7+i}s;animation-delay:-${i*2.2}s">${P(0,380,[K.blue,K.grn,K.ora][i],{s:.5})}</g>`).join('')+
   [0,1,2].map(i=>mv(0,-80,2.4,i*.8,coin(140,300,11))).join('')+`<g class="a-pop">${tag(60,150,'Phí tham quan → bảo tồn',K.grn)}</g><g class="a-pop" style="animation-delay:1.4s">${tag(60,200,'Homestay của dân bản',K.blue)}</g>`,
  sameTrip:bg('#E3ECFC',330)+plane(170,90,.9)+`<g transform="translate(330 0)">${tower(20,150,50,180)}${tower(80,110,60,220,'#D0EBFF')}${tower(150,170,40,160)}${sign(60,300,'Coffee ★',K.grn)}</g>`+
   P(160,330,K.ora,{s:1,sad:1})+`<g class="a-pop" style="animation-delay:1s"><path d="M40 180h190v50h-150l-16 18v-18h-24z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="135" y="212" text-anchor="middle" class="st5">“Giống hệt nhà mình…”</text></g>`,
  /* ---------- 2.4 Đô thị hóa và di cư ---------- */
  pullPush:bg('#E3ECFC',300)+`<rect y="300" width="640" height="100" fill="#ADB5BD"/><rect x="0" y="300" width="250" height="100" fill="#8CB369"/>`+home(40,240,90,60,K.wood)+home(150,250,70,50,K.wood)+
   tower(430,110,60,190)+tower(500,80,70,220,'#D0EBFF')+`<g transform="translate(380 260)">${office(-10,-40,50,40)}</g>`+
   [0,1,2].map(i=>`<g class="a-walk2" style="animation-duration:${6+i*1.2}s;animation-delay:-${i*2}s">${P(80,370,[K.blue,K.grn,K.pur][i],{s:.5})}</g>`).join('')+
   `<g class="a-pop">${tag(20,90,'Lực đẩy: thu nhập nông nghiệp thấp',K.red)}</g><g class="a-pop" style="animation-delay:1.2s">${tag(380,30,'Lực kéo: việc làm, trường, viện',K.grn)}</g>`,
  pct:bg(K.wall,340)+`<path d="M120 330H560M120 330V70" stroke="${K.ink}" stroke-width="5"/>`+
   [['1999',24],['2009',30],['2019',34],['2025',38]].map(([y,p],i)=>`<rect class="a-grow" style="animation-delay:${i*.3}s" x="${160+i*100}" y="${330-p*6}" width="60" height="${p*6}" fill="${i===3?K.red:'#B197FC'}"/><text x="${190+i*100}" y="${320-p*6}" text-anchor="middle" class="st2">${p}%</text><text x="${190+i*100}" y="362" text-anchor="middle" class="st5">${y}</text>`).join('')+
   `<text x="130" y="60" class="st5">dân số sống ở thành thị</text>`,
  cityOver:bg('#E3ECFC',300)+[0,1,2,3,4].map(i=>tower(20+i*125,90+(i%2)*40,100,210-(i%2)*40,i%2?'#FFD8A8':'#D0EBFF')).join('')+`<rect y="300" width="640" height="100" fill="#495057"/>`+
   [0,1,2,3,4,5].map(i=>drive(330+(i%2)*30,[K.red,K.blue,K.yel,K.grn,K.pur,K.ora][i],12+i,i*1.6)).join('')+
   `<g class="a-pop">${tag(30,30,'Giá thuê nhà ↑',K.red)}</g><g class="a-pop" style="animation-delay:1s">${tag(240,30,'Tắc đường',K.red)}</g><g class="a-pop" style="animation-delay:2s">${tag(420,30,'Ô nhiễm',K.grey)}</g>`,
  emptyVillage:bg('#E3ECFC',300)+field(300)+home(70,230,130,70,K.wood)+P(110,330,K.grey,{s:.75,hair:'#E9ECEF'})+P(170,330,K.yel,{s:.45})+
   `<g transform="translate(300 330)">${[0,1,2,3].map(i=>`<path d="M${i*40} 0l10 -26M${i*40+12} 0l-6 -20" stroke="#C9A227" stroke-width="3"/>`).join('')}</g><text x="360" y="362" text-anchor="middle" class="st5">ruộng bỏ hoang</text>`+
   `<g class="a-leave" style="animation-duration:7s">${bus(0,300,K.blue)}</g>`+P(470,300,K.pur,{s:.6,acc:cap(0,-92,.6)})+
   `<g class="a-pop" style="animation-delay:1.4s">${tag(380,90,'Học xong không về',K.red)}</g>`,
  balance:bg('#E3ECFC',300)+field(300)+`<rect x="0" y="300" width="640" height="24" fill="#ADB5BD"/>`+home(40,240,90,60,K.wood)+office(250,150,130,150)+`<text x="315" y="140" text-anchor="middle" class="st5">Thị trấn</text>`+tower(500,90,70,210,'#D0EBFF')+
   `<g class="a-drive" style="animation-duration:8s"><g transform="translate(0 316) scale(.6)">${bus(0,0,K.grn)}</g></g>`+
   [['Việc làm ở tỉnh',40,60,0,K.grn],['Đường nối làng – phố',230,60,1,K.blue],['Khởi nghiệp ở quê',430,30,2,K.ora]].map(([t,x,y,d,c])=>`<g class="a-pop" style="animation-delay:${d}s">${tag(x,y,t,c)}</g>`).join(''),
  /* ---------- 2.5 Hợp tác quốc tế, viện trợ và từ thiện ---------- */
  noBorder:bg('#DDF2EE',330)+[160,480].map(x=>fence(x)).join('')+[0,1,2].map(i=>home(30+i*210,260,110,70,[K.red,K.blue,K.grn][i])).join('')+
   [0,1,2].map(i=>mv(500,0,4,i*1.3,virus(40,170+i*30,12))).join('')+
   `<g class="a-mv" style="--dx:460px;--dy:0px;--t:5s"><path d="M40 100a26 26 0 0 1 50 -8a20 20 0 0 1 8 38H44a18 18 0 0 1 -4 -30z" fill="#868E96"/></g>`+
   `<g class="a-pop" style="animation-delay:1.6s">${tag(220,40,'không dừng ở biên giới',K.red)}</g>`,
  vaccine:bg('#E3ECFC',320)+`<rect y="320" width="640" height="80" fill="#CDBFA6"/>`+`<g class="a-drive" style="animation-duration:7s">${plane(80,90,.8)}</g>`+
   [0,1,2].map(i=>mv(0,180,3,i*.9,`<g transform="translate(${180+i*140} 110)">${box(0,0,K.blue,'+')}</g>`)).join('')+
   [0,1,2].map(i=>`<g transform="translate(${130+i*180} 0)">${home(0,260,90,60,[K.red,K.yel,K.grn][i])}</g>`).join(''),
  supplyChain:bg(K.wall,320)+`<rect y="320" width="640" height="80" fill="#CDBFA6"/>`+`<path d="M380 320V200l60 -30v30l60 -30v30l60 -30V320Z" fill="#ADB5BD" stroke="${K.ink}" stroke-width="4"/>`+
   `<path d="M20 340H360" stroke="${K.ink}" stroke-width="4" stroke-dasharray="20 14"/><g transform="translate(120 330)"><rect x="0" y="-50" width="110" height="46" fill="${K.blue}" stroke="${K.ink}" stroke-width="3"/><rect x="110" y="-36" width="40" height="32" fill="${K.blue}" stroke="${K.ink}" stroke-width="3"/><circle cx="24" cy="0" r="10" fill="${K.ink}"/><circle cx="120" cy="0" r="10" fill="${K.ink}"/></g>`+
   `<g class="a-pop">${cross(260,300)}${tag(110,230,'Linh kiện nhập khẩu',K.red)}</g>`+P(470,320,K.ora,{s:.8,sad:1})+`<g class="a-blink">${tag(400,90,'Dây chuyền dừng',K.red)}</g>`+virus(560,250,14),
  aidTwo:bg(K.wall,330)+`<rect x="316" y="40" width="8" height="320" fill="${K.line}"/>`+
   `<rect y="290" width="316" height="110" fill="#74C0FC" opacity=".6"/><path d="M60 290L110 230L160 290Z" fill="#fff" stroke="${K.ink}" stroke-width="3"/>`+[0,1].map(i=>mv(0,120,2.6,i*1.2,box(220+i*40,120,K.red,'+'))).join('')+
   `<text x="160" y="80" text-anchor="middle" class="st2" style="fill:${K.red}">Nhân đạo · cứu trợ</text>`+
   home(370,240,110,80,K.blue)+`<text x="425" y="290" text-anchor="middle" class="st5">Trường</text><g transform="translate(560 300)"><path d="M0 0V-60H30" stroke="${K.grey}" stroke-width="8" fill="none"/>${[0,1,2].map(i=>`<circle class="a-ball" style="animation-delay:${i*.3}s" cx="30" cy="${-40+i*14}" r="5" fill="#74C0FC"/>`).join('')}</g>`+
   `<text x="480" y="80" text-anchor="middle" class="st2" style="fill:${K.blue}">Phát triển dài hạn</text>`,
  dependency:bg('#DDF2EE',330)+P(180,330,K.ora,{s:1,sad:1})+`<g class="a-swing" style="transform-origin:220px 330px"><path d="M220 330V230" stroke="${K.wood}" stroke-width="8"/><path d="M206 230h28" stroke="${K.wood}" stroke-width="8"/></g>`+cross(260,170)+
   P(460,330,K.grn,{s:1})+`<g class="a-nod" style="transform-origin:500px 300px"><path d="M500 300l40 -40" stroke="${K.wood}" stroke-width="7"/><path d="M530 250l24 -10 6 24z" fill="${K.grey}"/></g>`+tick(560,170)+
   `<g class="a-pop" style="animation-delay:.8s">${tag(100,60,'Phụ thuộc mãi',K.red)}</g><g class="a-pop" style="animation-delay:1.8s">${tag(380,60,'Tự xây năng lực',K.grn)}</g>`,
  charity:bg(K.wall,330)+`<g transform="translate(320 190)">${coin(0,0,34)}</g>`+
   `<path d="M290 220Q200 260 150 300" stroke="${K.ink}" stroke-width="5" fill="none" stroke-dasharray="10 8" class="a-dash" pathLength="1"/><path d="M350 220Q440 260 490 300" stroke="${K.ink}" stroke-width="5" fill="none" stroke-dasharray="10 8" class="a-dash" pathLength="1"/>`+
   home(90,280,120,56,K.red)+`<text x="150" y="362" text-anchor="middle" class="st5">Cộng đồng mình · dễ kiểm tra</text>`+globe(490,296,40)+`<text x="490" y="362" text-anchor="middle" class="st5">Nơi khó khăn nhất</text>`+
   `<g class="a-pop" style="animation-delay:1.2s">${tag(330,40,'Cùng số tiền, cứu nhiều người hơn',K.blue)}</g>`
  };
  /* ideas per slide: [scene, Vietnamese idea (with .vt vocab), English collocation or ''] — the document's areas 2.1–2.5, in its order */
  const NB={
   n1a:[['twoWay','<span class="vt" data-en="globalisation">Toàn cầu hóa</span>: hàng hóa, vốn, con người, văn hóa đi lại tự do hơn. Đường hai chiều: đồ ăn nhanh, phim, nhạc vào; phở, bánh mì, cà phê ra thế giới','the effects of globalisation'],
        ['localise','Thương hiệu ngoại phải đổi theo khẩu vị địa phương (chuỗi đồ ăn nhanh bán thêm cơm): văn hóa địa phương tác động ngược lại','adapt to local tastes'],
        ['invest','Lợi ích kinh tế: đầu tư nước ngoài, công nghệ, thị trường xuất khẩu, việc làm: con đường phát triển của nhiều nước, có Việt Nam','bring investment and technology']],
   n1b:[['sameCity','<span class="vt" data-en="cultural homogenisation">Đồng nhất văn hóa</span>: cùng thương hiệu, cùng kiểu nhà cao tầng, mọi nơi giống nhau → mất <span class="vt" data-en="cultural identity">bản sắc văn hóa</span>',''],
        ['whySame','Vì sao? <span class="vt" data-en="multinational corporations">Tập đoàn đa quốc gia</span>, vật liệu giống nhau, quy hoạch sao chép → <span class="vt" data-en="uniform architecture">kiến trúc rập khuôn</span>, du lịch kém thú vị',''],
        ['exchange','<span class="vt" data-en="cultural exchange">Giao lưu văn hóa</span>: học hỏi, kết hợp, hiểu nhau, bớt định kiến; giữ được <span class="vt" data-en="cultural diversity">sự đa dạng văn hóa</span>','reduce prejudice']],
   n2a:[['grandpa','<span class="vt" data-en="traditional customs">Phong tục truyền thống</span>, nghề thủ công, lễ hội dễ <span class="vt" data-en="die out">mai một</span>: giới trẻ theo văn hóa đại chúng toàn cầu, gia đình ít còn nhiều thế hệ sống chung',''],
        ['language','<span class="vt" data-en="minority languages">Ngôn ngữ thiểu số</span> có nguy cơ biến mất khi người trẻ chỉ dùng tiếng phổ thông, tiếng Anh: mất ngôn ngữ là mất tri thức, bài hát, cách nhìn thế giới','protect minority languages']],
   n2b:[['games','Trò chơi dân gian: vận động, kỹ năng xã hội, sáng tạo với đồ đơn giản. Game hiện đại: phản xạ, chiến thuật, làm quen công nghệ, nhưng ít vận động','play face to face'],
        ['coexist','Truyền thống và hiện đại có thể <span class="vt" data-en="coexist">cùng tồn tại</span>: áo dài mặc dịp lễ, dân ca phối theo phong cách mới',''],
        ['passDown','Gia đình, trường học, truyền thông: ba nơi <span class="vt" data-en="pass down">truyền lại</span> truyền thống, giữ <span class="vt" data-en="heritage">di sản</span> sống','keep traditions alive']],
   n3a:[['revenue','Du lịch mang <span class="vt" data-en="tourist revenue">doanh thu</span>, việc làm, tiền bảo tồn di sản; người dân tự hào, giữ gìn văn hóa của mình',''],
        ['crowd','<span class="vt" data-en="mass tourism">Du lịch đại trà</span>: quá tải, rác thải, giá cả tăng với người dân địa phương','overwhelm small towns']],
   n3b:[['show','Lễ hội bị <span class="vt" data-en="commercialise">thương mại hóa</span> thành màn trình diễn bán vé: mất ý nghĩa gốc',''],
        ['limit','<span class="vt" data-en="sustainable tourism">Du lịch bền vững</span>: giới hạn khách ở <span class="vt" data-en="heritage site">khu di sản</span> nhạy cảm, thu phí để bảo tồn, du lịch cộng đồng','visitor limits and entrance fees'],
        ['sameTrip','Khi mọi nơi giống nhau, lý do để đi xa giảm đi (nối mảng 2.1)','']],
   n4a:[['pullPush','<span class="vt" data-en="urbanisation">Đô thị hóa</span>: dân từ nông thôn ra thành thị. Lực kéo: việc làm, thu nhập, trường, bệnh viện; lực đẩy: thu nhập nông nghiệp thấp','<span class="vt" data-en="rural-urban migration">di cư nông thôn – thành thị</span>'],
        ['pct','Năm 2025, khoảng 38% dân số Việt Nam sống ở thành thị, và tỷ lệ này tiếp tục tăng: thành phố có nhiều <span class="vt" data-en="job opportunities">cơ hội việc làm</span> hơn','rapid urbanisation']],
   n4b:[['cityOver','Ở thành phố: quá tải, tắc đường, giá nhà cao, ô nhiễm (nối Chuyên đề 5)','overcrowded cities'],
        ['emptyVillage','Ở <span class="vt" data-en="rural areas">nông thôn</span>: thiếu lao động trẻ, ruộng bỏ hoang, còn người già, trẻ nhỏ; <span class="vt" data-en="brain drain">chảy máu chất xám</span> khi người có học không về',''],
        ['balance','Cân bằng: việc làm, dịch vụ ở thị trấn, tỉnh lẻ; giao thông nối nông thôn với thành phố; hỗ trợ người trẻ khởi nghiệp ở quê','keep rural communities alive']],
   n5a:[['noBorder','Biến đổi khí hậu, <span class="vt" data-en="pandemic">đại dịch</span>, khủng hoảng, buôn lậu không dừng ở biên giới: <span class="vt" data-en="global issues">vấn đề toàn cầu</span> cần <span class="vt" data-en="international cooperation">hợp tác quốc tế</span>',''],
        ['vaccine','Chương trình chia sẻ vắc xin COVID-19 giúp nhiều nước nghèo, trong đó có Việt Nam, có vắc xin sớm','a necessity, not a choice'],
        ['supplyChain','COVID-19 làm đứt chuỗi cung ứng: nhà máy thiếu linh kiện nhập khẩu. Gắn bó thì cùng có lợi, nhưng cũng cùng chịu rủi ro','']],
   n5b:[['aidTwo','<span class="vt" data-en="foreign aid">Viện trợ nước ngoài</span>: <span class="vt" data-en="humanitarian aid">viện trợ nhân đạo</span> khi thiên tai, chiến tranh; viện trợ phát triển dài hạn: trường học, nước sạch, y tế',''],
        ['dependency','Hiệu quả nhất khi giúp nước nhận tự xây năng lực, không tạo phụ thuộc. Rủi ro: tham nhũng, tiền không đến người cần','build long-term capacity'],
        ['charity','Từ thiện: giúp <span class="vt" data-en="developing countries">nước đang phát triển</span> cứu được nhiều người hơn với cùng số tiền; nhưng người góp muốn giúp cộng đồng mình trước, dễ kiểm tra','saves more lives per dollar']]};
  /* where each caption grows from (scene point, 640×400) and which corner it sits in */
  const ANC={twoWay:[320,200],localise:[290,228],invest:[470,200],sameCity:[320,220],whySame:[320,220],exchange:[320,200],
   grandpa:[170,250],language:[175,150],games:[320,200],coexist:[230,250],passDown:[320,250],
   revenue:[320,240],crowd:[320,340],show:[320,260],limit:[420,230],sameTrip:[160,270],
   pullPush:[320,330],pct:[490,150],cityOver:[320,250],emptyVillage:[110,270],balance:[315,220],
   noBorder:[320,230],vaccine:[320,200],supplyChain:[260,300],aidTwo:[320,200],dependency:[320,250],charity:[320,190]};
  const ZONE={twoWay:'tc',localise:'tc',invest:'tl',sameCity:'tc',whySame:'tr',exchange:'tc',
   grandpa:'tc',language:'tr',games:'tc',coexist:'tr',passDown:'tc',
   revenue:'tc',crowd:'tc',show:'tc',limit:'tl',sameTrip:'tr',
   pullPush:'tc',pct:'tr',cityOver:'tc',emptyVillage:'tr',balance:'tc',
   noBorder:'tc',vaccine:'tc',supplyChain:'tr',aidTwo:'tc',dependency:'tc',charity:'tl'};
  /* full-screen scene (16:9 slice of the 640×400 drawing); on click the idea grows out of a point in the scene along a pointer line, like a caption on a short video */
  const AP=k=>{const [ax,ay]=ANC[k]||[320,200];return [ax/640*100,Math.max(4,Math.min(96,(ay-20)/360*100))]};

  const V=(vn,en)=>`<span class="vt" data-en="${en}">${vn}</span>`;
/*PHOTOS*/
  /* file names spelled out so the offline export can inline them */
  const PF={aodai:'aodai.jpg',banhmi:'banhmi.jpg',city:'city.jpg',covax:'covax.jpg',flood:'flood.jpg',halong:'halong.jpg',hmong:'hmong.jpg',hoian:'hoian.jpg',lanterns:'lanterns.jpg',oanquan:'oanquan.jpg',rural:'rural.jpg',sapa:'sapa.jpg'};
  const IM={aodai:[1.5026,"Áo dài"],
   banhmi:[1.2500,"Một xe bánh mì"],
   city:[1.3333,"Thành phố đông đúc"],
   covax:[1.5000,"Lô vắc xin COVAX"],
   flood:[1.5056,"Cứu trợ sau lũ"],
   halong:[1.3333,"Tàu du lịch"],
   hmong:[1.5098,"Chợ phiên vùng cao"],
   hoian:[1.5545,"Phố cổ Hội An"],
   lanterns:[1.5056,"Đèn lồng, hàng lưu niệm"],
   oanquan:[1.3333,"Trẻ em chơi trò chơi dân gian"],
   rural:[1.5056,"Làng quê"],
   sapa:[1.6124,"Ruộng bậc thang Sa Pa"]};
  /* scene -> [[photo, x%, y% on the photo, heading, explanation], ...] shown right after that scene's idea; every photo is used once */
  const RL={
   twoWay:[["banhmi",50,50,"Bánh mì đi ra thế giới","Bánh mì, phở, cà phê Việt có mặt ở nhiều thành phố lớn trên thế giới. Toàn cầu hóa không chỉ mang đồ ngoại vào: nó còn đưa món Việt ra ngoài."]],
   language:[["hmong",50,40,"Phiên chợ vùng cao","Ở chợ phiên vùng cao, nhiều người vẫn nói tiếng dân tộc mình. Khi người trẻ chỉ học, làm việc bằng tiếng phổ thông hay tiếng Anh, tiếng mẹ đẻ của làng có thể mai một dần."]],
   games:[["oanquan",50,55,"Trò chơi dân gian","Kéo co, ô ăn quan, nhảy dây: chơi bằng đồ đơn giản, chơi cùng nhau, mặt đối mặt."]],
   coexist:[["aodai",50,40,"Áo dài ngày lễ","Áo dài vẫn được mặc trong lễ tốt nghiệp, ngày Tết, đám cưới: truyền thống sống cùng đời sống hiện đại."]],
   revenue:[["hoian",50,50,"Phố cổ Hội An","Khách đến Hội An mang doanh thu, việc làm, và tiền để tu bổ nhà cổ."]],
   crowd:[["halong",50,55,"Tàu du lịch trên vịnh Hạ Long","Mỗi ngày hàng trăm tàu đưa khách ra vịnh. Ở những điểm nổi tiếng, tàu xe, khách và rác đều dồn về một chỗ: đó là mặt trái của du lịch đại trà."]],
   show:[["lanterns",50,50,"Phố đèn lồng, hàng lưu niệm","Cửa hàng cũ dần thành quầy lưu niệm giống nhau: bán được cho khách, nhưng mất dần nét riêng của phố."]],
   limit:[["sapa",50,55,"Ruộng bậc thang Sa Pa","Du lịch cộng đồng: khách ở homestay của người dân bản, tiền đi thẳng vào túi người địa phương."]],
   cityOver:[["city",50,50,"Thành phố chật chội","Nhà ống, hẻm nhỏ, xe kín đường: dân đổ về nhanh hơn tốc độ xây đường, xây nhà."]],
   /*RURAL emptyVillage:[["rural",50,50,"Làng quê còn người già","Thanh niên đi làm ở thành phố, ở nhà còn ông bà và trẻ nhỏ; nhiều ruộng thiếu người làm."]], */
   vaccine:[["covax",50,50,"Vắc xin chia sẻ đến Việt Nam","Năm 2021, những lô vắc xin COVID-19 đầu tiên từ chương trình chia sẻ quốc tế COVAX đến Việt Nam."]],
   aidTwo:[["flood",50,50,"Cứu trợ sau lũ","Sau thiên tai, viện trợ nhân đạo đến trước; xây lại trường, đường, nước sạch là viện trợ dài hạn."]]};
/*END PHOTOS*/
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
const ASP=[['ax6','Toàn cầu hóa & bản sắc','Đường hai chiều','t1','#0F766E'],['lantern','Truyền thống & ngôn ngữ','Giữ, truyền lại','t2','#B4232A'],
  ['tour','Du lịch','Doanh thu hay quá tải','t3','#A16207'],['urban','Đô thị hóa & di cư','Quê và phố','t4','#6D28D9'],
  ['aid','Hợp tác & viện trợ','Không nước nào tự giải','t5','#1D4ED8']];
const MORE=[['ax2','Việc làm'],['ax5','Gia đình, đô thị'],['ax3','Môi trường']];
/* --- overview hub: six areas, three a side --- */
const ov=$('#sOver');
if(ov){const P=[[17,15],[17,45],[17,75],[83,25],[83,62]];
  ov.innerHTML=`<div class="hdr"><h2>Văn hóa & toàn cầu hóa chạm tới những mảng nào?</h2></div><div class="hub h6">
   <svg class="hubln" viewBox="0 0 100 100" preserveAspectRatio="none">${P.map((p,i)=>`<line pathLength="1" data-s="${i+1}" x1="50" y1="46" x2="${p[0]}" y2="${p[1]}" style="--c:${ASP[i][4]}"/>`).join('')}
<line class="faint" data-s="6" x1="50" y1="56" x2="50" y2="86"/></svg>
   <div class="hubc"><span class="mg" data-mg="ax6"></span><b>Được & mất</b></div>
   ${ASP.map((a,i)=>`<div class="hubn" data-s="${i+1}" data-go="${a[3]}" style="left:${P[i][0]}%;top:${P[i][1]}%;--c:${a[4]}"><span class="mg" data-mg="${a[0]}"></span><div><i>${i+1}</i><b>${a[1]}</b><span>${a[2]}</span></div></div>`).join('')}
   <div class="hubmore" data-s="6"><em>và còn nữa…</em>${MORE.map(m=>`<span><span class="mg" data-mg="${m[0]}"></span>${m[1]}</span>`).join('')}</div>
  </div>`;
  ov.dataset.steps=6;
  ov.addEventListener('click',e=>{const n=e.target.closest('.hubn[data-go]');if(!n||editing())return;e.stopPropagation();DECK.show(DECK.indexOf(n.dataset.go))});
  STEP.sOver=(s,n)=>{n===6?SFX.chime():n?SFX.pop(n):SFX.tick()}}
/* --- dividers show where we are among the six areas --- */
ASP.forEach((a,i)=>{const d=$('#'+a[3]);if(!d)return;d.insertAdjacentHTML('beforeend',`<div class="aspbar">${ASP.map((b,j)=>`<span class="${j<i?'dn':j===i?'cur':''}" style="--c:${b[4]}"><span class="mg" data-mg="${b[0]}"></span>${b[1]}</span>`).join('')}</div>`)});


/* --- summary of all background knowledge: six areas in a 3 × 2 grid --- */
const SUM=[
 [['Đường hai chiều: phở, bánh mì ra thế giới','Đầu tư, công nghệ, việc làm'],['Đồng nhất văn hóa: phố nào cũng giống','Kiến trúc rập khuôn, mất nét riêng'],'Chuỗi đồ ăn nhanh bán thêm cơm ở Việt Nam',['globalisation','cultural homogenisation','cultural exchange','cultural identity']],
 [['Cùng tồn tại: áo dài ngày lễ, dân ca phối mới','Trò chơi dân gian: vận động, làm nhóm'],['Phong tục, nghề, lễ hội mai một','Ngôn ngữ thiểu số có nguy cơ biến mất'],'Gia đình, trường học, truyền thông giữ truyền thống sống',['traditional customs','die out','coexist','minority languages']],
 [['Doanh thu, việc làm, tiền bảo tồn','Người dân tự hào về văn hóa'],['Du lịch đại trà: quá tải, rác, giá tăng','Lễ hội bị thương mại hóa'],'Hội An, Sa Pa · giới hạn khách, thu phí, du lịch cộng đồng',['mass tourism','commercialise','tourist revenue','sustainable tourism']],
 [['Việc làm, thu nhập, trường, viện tốt hơn','Tiền gửi về quê'],['Thành phố quá tải, giá nhà cao','Làng còn người già; chảy máu chất xám'],'Khoảng 38% dân số sống ở thành thị (2025)',['urbanisation','rural-urban migration','brain drain','job opportunities']],
 [['Cùng giải vấn đề toàn cầu','Viện trợ phát triển: trường, nước sạch, y tế'],['Phụ thuộc lẫn nhau: cùng chịu rủi ro','Viện trợ tạo phụ thuộc, tham nhũng'],'Chia sẻ vắc xin COVID-19 giúp Việt Nam có vắc xin sớm',['international cooperation','pandemic','foreign aid','humanitarian aid']]];
const sm=$('#sSum');
if(sm){sm.dataset.steps=5;
  sm.innerHTML=`<div class="hdr"><h2>Tổng hợp kiến thức nền</h2></div><div class="sumg s6">${SUM.map((c,i)=>`<div class="sumc" data-s="${i+1}" style="--c:${ASP[i][4]}">
   <div class="sumh"><span class="mg" data-mg="${ASP[i][0]}"></span><b>${ASP[i][1]}</b></div>
   <div class="sumr g"><em>Mặt tốt</em><ul>${c[0].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr r"><em>Vấn đề</em><ul>${c[1].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr v"><em>Ví dụ thật</em><p>${c[2]}</p></div>
   <div class="sumv">${c[3].map(k=>{const v=VM[k];return v?`<span class="vt" data-en="${v[1]}">${v[2]}</span>`:''}).join('')}</div></div>`).join('')}</div>`;
  STEP.sSum=(s,n)=>{n===5?SFX.chime():n?SFX.pop(n):SFX.tick()}}
})();

/* ================= the topic's own frame: "được và mất" (document section 1): every cultural change has gains and losses, in 3 layers; ask: replace or coexist? ================= */
(()=>{const f=$('#sFrame');if(!f)return;
 const Q=[['Kinh tế','Thương mại, việc làm, đầu tư, du lịch, giá cả.',['Ai được, ai mất trong thay đổi này?','Vì sao mọi thứ lại dồn về một chỗ?']],
  ['Bản sắc','Ngôn ngữ, ẩm thực, lễ hội, kiến trúc, mối nối giữa các thế hệ.',['Cái mất có lấy lại được không?','Cái mới thay thế hay cùng tồn tại với cái cũ?']],
  ['Đời sống cá nhân','Nhiều lựa chọn, tiện lợi, hiểu biết rộng hơn; nhưng có thể kém lành mạnh hơn.',['Một biến động ở nước khác ảnh hưởng đến đây thế nào?']]];
 const L=[['Kinh tế','#0F766E'],['Bản sắc','#B4232A'],['Đời sống','#A16207']];
 f.dataset.steps=5;
 f.innerHTML=`<div class="hdr"><h2>Khung tư duy trục 6 · Được và mất</h2></div>
 <div class="grw">
  <div class="grt" data-s="1"><svg viewBox="0 0 600 420" aria-hidden="true">
    <path d="M300 90V370M220 380h160" stroke="#2B1B17" stroke-width="10" stroke-linecap="round"/>
    <g class="a-nod" style="transform-origin:300px 90px"><path d="M90 90H510" stroke="#2B1B17" stroke-width="9" stroke-linecap="round"/>
     <path d="M90 90l-60 120M90 90l60 120M510 90l-60 120M510 90l60 120" stroke="#5E4A43" stroke-width="3"/>
     <path d="M20 210h140a70 20 0 0 1 -140 0z" fill="#0F766E"/><path d="M440 210h140a70 20 0 0 1 -140 0z" fill="#B4232A"/>
     ${L.map((l,i)=>`<rect x="${40}" y="${176-i*26}" width="100" height="24" rx="4" fill="${l[1]}" opacity=".85"/><text x="90" y="${193-i*26}" text-anchor="middle" class="st5 w" style="fill:#fff">${l[0]}</text><rect x="${460}" y="${176-i*26}" width="100" height="24" rx="4" fill="${l[1]}" opacity=".85"/><text x="510" y="${193-i*26}" text-anchor="middle" class="st5 w" style="fill:#fff">${l[0]}</text>`).join('')}
     <text x="90" y="260" text-anchor="middle" class="st2" style="fill:#0F766E">Được</text><text x="510" y="260" text-anchor="middle" class="st2" style="fill:#B4232A">Mất</text></g>
    <circle cx="300" cy="88" r="10" fill="#2B1B17"/></svg>
   <p class="grcap">Mọi thay đổi văn hóa đều có cái <b>được</b> và cái <b>mất</b>, xét qua 3 lớp.</p></div>
  <div class="grq">${Q.map((q,i)=>`<div class="grc" data-s="${i+2}"><span class="grn">${i+1}</span><div><b>${q[0]}</b><p>${q[1]}</p><div class="grf"><i>Hỏi tiếp</i>${q[2].map(x=>`<span>${x}</span>`).join('')}</div></div></div>`).join('')}
   <p class="grend" data-s="5">Kết luận hay thường là: vấn đề không nằm ở toàn cầu hóa, mà ở chỗ cái mới <b>thay thế</b> hay <b>cùng tồn tại</b> với cái cũ.</p></div>
 </div>`;
 STEP.sFrame=(s,n)=>{n===5?SFX.chime():n===1?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}})();

/* worked example (document section 1): each layer, one follow-up, ending in the Super Idea it leads to */
(()=>{const f=$('#sFrameEx');if(!f)return;
 const C=[['Kinh tế · được','Doanh thu du lịch','Vì sao khách dồn về một chỗ?','Nhà hàng, khách sạn, dịch vụ tập trung; càng đông càng hút thêm','27','Agglomeration Economies'],
          ['Bản sắc · được','Du khách tìm hiểu văn hóa Việt','Ai được?','Người dân học ngoại ngữ, hai bên hiểu nhau hơn','25','Cultural Exchange'],
          ['Bản sắc · mất','Cửa hàng truyền thống thành quán lưu niệm','Thay thế hay cùng tồn tại?','Thay thế: phố cổ giống mọi nơi','26','Cultural Homogenisation'],
          ['Đời sống · mất','Giá thuê nhà tăng','Ai mất?','Người dân gốc dọn đi, đường phố quá tải','28','Infrastructure Overload · trục 5'],
          ['Hỏi tiếp','Khu phố sống nhờ khách quốc tế','Biến động ở nước khác thì sao?','Đại dịch, khủng hoảng nơi khác: khách biến mất, phố đình trệ','30','Global Interdependence']];
 f.dataset.steps=11;
 f.innerHTML=`<div class="hdr"><h2>Được và mất · ví dụ có đường đi</h2></div>
 <div class="fx2"><div class="fxp"><span class="mg" data-mg="lantern"></span><p><span class="lab">Đề</span>Một khu phố cổ trở thành điểm du lịch quốc tế: được gì, mất gì?</p></div>
  <div class="fxg g6">${C.map((c,i)=>`<div class="fxc" data-s="${i*2+1}"><em>${c[0]}</em><b class="fxraw">${c[1]}</b>
    <p class="fxq"><i>Hỏi tiếp</i>${c[2]}</p><div class="fxa" data-s="${i*2+2}"><span>→ ${c[3]}</span><span class="si"><i>${c[4]}</i>${c[5]}</span></div></div>`).join('')}</div>
  <p class="fxend" data-s="11"><b>Kết luận:</b> du lịch nên phát triển, nhưng giữ cửa hàng, nhà ở của người dân để cái mới <b>cùng tồn tại</b> với cái cũ, thay vì thay thế nó.</p></div>`;
 STEP.sFrameEx=(s,n)=>{n===11?SFX.chime():n%2===0&&n?SFX.ding():n?SFX.pop(3):SFX.tick()}})();

/* ================= Tự chốt Super Ideas (document 2.7): example → why (A → B → C) → still true elsewhere? → name; one example per step, click a box to reveal ================= */
(()=>{const s=$('#sSuper');if(!s)return;
 const R=[['Du học sinh hiểu rằng chuẩn mực khác nhau không phải là đúng hay sai','Toàn cầu hóa & bản sắc',['Tiếp xúc đa dạng văn hóa','Góc nhìn rộng hơn','Bớt định kiến','Xã hội bao dung hơn'],'25','Cultural Exchange and Mutual Understanding','Giao lưu văn hóa và hiểu biết lẫn nhau','du lịch quốc tế, nhập cư, du học, ngoại ngữ, xã hội đa văn hóa'],
  ['Giới trẻ chuộng nhạc, phim quốc tế; ngôn ngữ thiểu số mai một','Truyền thống & ngôn ngữ',['Tiếp xúc văn hóa toàn cầu','Theo lối sống thống trị','Tập quán địa phương suy giảm','Mất bản sắc'],'26','Cultural Homogenisation','Đồng nhất hóa văn hóa','toàn cầu hóa, truyền thông quốc tế, trang phục truyền thống, ngôn ngữ biến mất, di sản văn hóa'],
  ['Người trẻ rời quê lên thành phố vì có nhiều việc làm và trường tốt','Đô thị hóa & di cư',['Doanh nghiệp, lao động giỏi tập trung','Trao đổi kiến thức nhiều hơn','Đổi mới','Năng suất kinh tế cao hơn'],'27','Agglomeration Economies','Lợi ích của sự tập trung kinh tế','đô thị hóa, di cư nông thôn – thành thị, phát triển kinh tế, cơ hội việc làm'],
  ['COVID-19 làm đứt chuỗi cung ứng, nhà máy thiếu linh kiện nhập khẩu','Hợp tác & viện trợ',['Hội nhập quốc tế','Trao đổi tài nguyên, chuyên môn qua biên giới','Cùng có lợi','Cùng chịu rủi ro'],'30','Global Interdependence','Sự phụ thuộc lẫn nhau trên toàn cầu','thương mại quốc tế, viện trợ, toàn cầu hóa, đại dịch, biến đổi khí hậu, tập đoàn đa quốc gia']];
 s.dataset.steps=R.length+1;
 s.innerHTML=`<div class="hdr"><h2>Tự chốt Super Ideas</h2><ol class="sp3"><li><i>1</i>Chọn ví dụ</li><li><i>2</i>Hỏi vì sao: A → B → C</li><li><i>3</i>Còn đúng ở đâu? Đặt tên</li></ol></div>
 <div class="one spw">${R.map((r,i)=>`<div class="spr" data-o="${i+1}">
   <div class="spx"><span class="lab">Kiến thức nền · ${r[1]}</span><p>${r[0]}</p></div>
   <div class="spcol"><div class="spb" tabindex="0"><span class="lab">Vì sao? Cơ chế</span><div class="spa spch">${r[2].map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('')}</div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Super Idea</span><div class="spa"><b class="spn"><i>${r[3]}</i>${r[4]}</b><span class="spvn">${r[5]}</span></div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Dùng cho đề nào khác?</span><div class="spa"><p>${r[6]}</p></div><p class="spph">?</p></div></div></div>`).join('')}
  <div class="spr" data-o="${R.length+1}"><div class="spsum">${R.map(r=>`<span class="spn"><i>${r[3]}</i>${r[4]}</span>`).join('')}</div>
   <p class="spre"><b>Dùng lại từ chuyên đề khác:</b> 2 Economic Multiplier Effect (Chuyên đề 1) cho đề du lịch, lễ hội · 16 Short-term Gains (Chuyên đề 3) cho đề du lịch đại trà · 28 Infrastructure Overload và 29 Social Fragmentation (Chuyên đề 5) cho đề đô thị hóa, di cư.</p>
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
  <div class="rbs" data-s="2"><span class="lab">Câu mẫu · Tiểu thương đáp Nhà đầu tư nước ngoài</span><p><span class="cp"><b>While it is true that</b> a modern shopping centre would create many jobs,</span> <span class="rp"><b>this argument overlooks the fact that</b> most of these positions would be low-paid sales roles, whereas traders who have worked in the market for generations would lose their livelihoods entirely.</span></p></div>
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
 A:{look:[['Globalisation',[2,8,25,26,30]],['Arts & Culture',[1,2,21,25,26]],['Family & Children',[7,11,12,21,24,29]]],pick:[25,26,24],
  r:[{n:25,name:'Cultural Exchange and Mutual Understanding',vn:'Giao lưu văn hóa và hiểu biết lẫn nhau',from:'Chuyên đề 6',use:'Thân bài 1 · mặt tích cực',side:'cp',
      gen:['Tiếp xúc đa dạng văn hóa','Góc nhìn rộng hơn','Bớt định kiến','Bao dung hơn'],
      de:['Đồ ăn nhanh vào; phở, bánh mì ra','Ăn món nước khác, tò mò về văn hóa','Hiểu cách sống khác','Bớt định kiến'],
      kn:'Mảng 2.1: toàn cầu hóa là con đường hai chiều; thương mại và tiếp xúc văn hóa cho nhiều lựa chọn hơn, giúp hiểu văn hóa khác, bớt định kiến.',v:['globalisation','cultural exchange']},
     {n:26,name:'Cultural Homogenisation',vn:'Đồng nhất hóa văn hóa',from:'Chuyên đề 6',use:'Thân bài 2 · mặt tiêu cực (nặng hơn)',side:'rp',
      gen:['Tiếp xúc văn hóa toàn cầu','Theo lối sống thống trị','Tập quán địa phương suy giảm','Mất bản sắc'],
      de:['Chuỗi đồ ăn nhanh khắp phố','Giới trẻ ăn ngoài thay bữa cơm nhà','Món, phong tục truyền thống mai một','Phố nào cũng giống, mất đa dạng'],
      kn:'Mảng 2.1–2.2: tập đoàn đa quốc gia dẫn đến đồng nhất văn hóa; giới trẻ theo văn hóa đại chúng, gia đình ít còn nhiều thế hệ sống chung nên phong tục mai một.',v:['multinational corporations','cultural homogenisation','traditional customs','die out']},
     {n:24,name:'Early Intervention and Habit Formation',vn:'Can thiệp sớm và hình thành thói quen',from:'Chuyên đề 4',use:'Kết bài · đề xuất',side:'rp',
      gen:['Tiếp xúc sớm','Lặp lại nhiều lần','Giá trị thành của mình','Thay đổi hành vi lâu dài'],
      de:['Bữa cơm gia đình, nấu món ngày Tết','Trẻ quen món, quen lễ','Thấy truyền thống là của mình','Tự giữ, tự truyền lại'],
      kn:'Mảng 2.2: gia đình, trường học và truyền thông là ba nơi giữ truyền thống sống; truyền thống sống tốt nhất khi thích nghi với đời sống hiện đại.',v:['pass down','coexist','heritage']}]},
 B:{look:[['Globalisation',[2,8,25,26,30]],['Tourism',[2,13,16,25,26,28]],['Urbanisation',[15,27,28,29]]],pick:[26,16,25],
  r:[{n:26,name:'Cultural Homogenisation',vn:'Đồng nhất hóa văn hóa',from:'Chuyên đề 6',use:'Thân bài 1 · nguyên nhân',side:'cp',
      gen:['Tiếp xúc văn hóa toàn cầu','Theo lối sống thống trị','Tập quán địa phương suy giảm','Mất bản sắc'],
      de:['Chuỗi đa quốc gia, vật liệu hiện đại','Quy hoạch sao chép mô hình thành công','Nhà kính thép thay phố cũ','Thành phố nào cũng giống nhau'],
      kn:'Mảng 2.1: cảnh quan giống nhau vì chuỗi đa quốc gia, vật liệu xây dựng hiện đại giống nhau và nhà quy hoạch sao chép mô hình thành công → kiến trúc rập khuôn.',v:['multinational corporations','uniform architecture']},
     {n:16,name:'Short-term Gains versus Long-term Sustainability',vn:'Lợi ích trước mắt và phát triển bền vững',from:'Chuyên đề 3',use:'Thân bài 2 · hại nặng hơn lợi',side:'rp',
      gen:['Khai thác lợi trước mắt','Cạn tài nguyên','Suy thoái','Mất mát lâu dài'],
      de:['Xây nhanh, rẻ theo mẫu chung','Phá phố cổ, nhà truyền thống','Mất nét riêng, không lấy lại được','Du khách ít đến, mất doanh thu'],
      kn:'Mảng 2.3: du lịch mang doanh thu và tiền bảo tồn di sản; khi mọi nơi giống nhau thì lý do để đi xa giảm đi.',v:['tourist revenue','cultural identity']},
     {n:25,name:'Cultural Exchange and Mutual Understanding',vn:'Giao lưu văn hóa và hiểu biết lẫn nhau',from:'Chuyên đề 6',use:'Kết bài · vì sao nét riêng đáng giữ',side:'rp',
      gen:['Tiếp xúc đa dạng văn hóa','Góc nhìn rộng hơn','Bớt định kiến'],
      de:['Đi xa để thấy khác biệt','Học cách sống khác','Mất khác biệt → mất lý do đi'],
      kn:'Mảng 2.1: giao lưu văn hóa chỉ có giá trị khi mỗi nơi giữ được nét riêng; đa dạng văn hóa làm du lịch thú vị.',v:['cultural exchange','cultural diversity']}]},
 C:{look:[['Urbanisation',[15,27,28,29]],['Employment',[7,8,10,12,19,23]],['Family & Children',[7,11,12,21,24,29]]],pick:[28,29,27],
  r:[{n:28,name:'Infrastructure Overload',vn:'Quá tải hạ tầng',from:'Chuyên đề 5',use:'Thân bài 1 · phản đề (thành phố)',side:'cp',
      gen:['Dân đổ về nhanh','Nhu cầu vượt hạ tầng','Tắc đường, ô nhiễm, thiếu nhà','Chất lượng sống giảm'],
      de:['Thanh niên đổ về Hà Nội, TP.HCM','Đường, nhà, trường quá tải','Tắc đường, giá thuê nhà cao','Cuộc sống chật vật'],
      kn:'Mảng 2.4: ở thành phố: quá tải, tắc đường, giá nhà cao, ô nhiễm.',v:['urbanisation','rural-urban migration']},
     {n:29,name:'Social Fragmentation',vn:'Phân mảnh xã hội',from:'Chuyên đề 5',use:'Thân bài 1 · phản đề (làng quê)',side:'cp',
      gen:['Sống tách xa','Gắn kết gia đình, cộng đồng yếu','Cô lập','Mất chỗ dựa'],
      de:['Người trẻ rời làng','Làng còn người già, trẻ nhỏ','Ruộng bỏ hoang','Chảy máu chất xám'],
      kn:'Mảng 2.4: nông thôn thiếu lao động trẻ, ruộng bỏ hoang, chủ yếu còn người già và trẻ nhỏ; người có học không quay về.',v:['rural areas','brain drain']},
     {n:27,name:'Agglomeration Economies',vn:'Lợi ích của sự tập trung kinh tế',from:'Chuyên đề 6',use:'Thân bài 2 · lập luận chính',side:'rp',
      gen:['Doanh nghiệp, lao động giỏi tập trung','Trao đổi kiến thức','Đổi mới','Năng suất cao hơn'],
      de:['Công ty, trường, viện ở thành phố','Việc tốt, thu nhập cao, học thêm','Chia sẻ ý tưởng, làm ra sản phẩm mới','Cả nền kinh tế lớn lên'],
      kn:'Mảng 2.4: lực kéo của thành phố là việc làm, thu nhập, trường học, bệnh viện tốt hơn; khoảng 38% dân số Việt Nam sống ở thành thị (2025) và còn tăng.',v:['job opportunities','urbanisation']}]}};
$$('.slide.psi').forEach(s=>{const D=SI[s.dataset.w],R=D.r;s.dataset.steps=1+R.length*2;
  const ch=a=>a.map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('');
  const borrowed=D.pick.filter(p=>!D.look.some(l=>l[1].includes(p)));
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="siw">
   <div class="silook" data-s="1"><span class="lab">Tra ma trận chủ đề × Super Ideas · chọn 2–3</span>${D.look.map(l=>`<span class="sirow"><b>${l[0]}</b>${l[1].map(n=>`<i class="${D.pick.includes(n)?'pk':''}">${n}</i>`).join('')}</span>`).join('')}</div>
   <div class="sihd"><span>Super Idea · dùng ở đâu</span><span>③ Cơ chế A → B → C, rồi kể lại bằng ví dụ của đề</span><span>④ Kiến thức nền làm ý cụ thể</span></div>
   ${R.map((r,i)=>`<div class="sir" data-s="${2+i*2}">
     <div class="sic ${r.side}"><span class="si"><i>${r.n}</i>${r.name}</span><em>${r.vn}${r.from!=='Chuyên đề 6'?' · mượn '+r.from:''}</em><b class="siuse">${r.use}</b></div>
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
 A:{tree:'Thân bài 2 · mặt tiêu cực (đoạn mẫu của tài liệu)',mg:'lantern',S:[
  ['P · Luận điểm','br','Nhìn chung tiêu cực vì đe dọa bản sắc văn hóa','Nevertheless, I believe this trend is largely negative because it threatens …','<b>Nevertheless,</b> I believe this trend is largely negative because it threatens <span class="vb">cultural identity</span>.'],
  ['E · Giải thích','q1','Món ăn, phong tục mang lịch sử, giá trị, nối các thế hệ','Traditional dishes and customs are not just …; they carry … and connect …','Traditional dishes and customs are not just food or habits; they carry the history and values of a community and connect different generations.',26],
  ['E · Hệ quả','q2','Giới trẻ ăn ngoài thay bữa cơm nhà → phong tục mai một','When young people spend more time in … than at …, these … may gradually …','When young people spend more time in fast food restaurants than at family meals, these <span class="vb">traditional customs</span> may gradually <span class="vb">die out</span>.',26],
  ['E · Nhánh 2','q3','Tập đoàn đa quốc gia → phố các nước giống hệt nhau','Moreover, the spread of … leads to …, as high streets …','<b>Moreover,</b> the spread of <span class="vb">multinational corporations</span> leads to <span class="vb">cultural homogenisation</span>, as high streets in different countries begin to look exactly the same.',26],
  ['R · Hệ quả','ck','Mất đa dạng văn hóa: thứ làm du lịch, giao lưu có giá trị','If this continues, the world will lose much of its …, which is what makes …','If this continues, the world will lose much of its <span class="vb">cultural diversity</span>, which is what makes travel and <span class="vb">cultural exchange</span> valuable in the first place.',25]]},
 B:{tree:'Thân bài 2 · thừa nhận lợi → hại nặng hơn',mg:'tour',rebut:1,S:[
  ['Thừa nhận lợi','ph','Lợi: xây nhanh, rẻ; khách quốc tế thấy quen','Admittedly, this similarity has some advantages: modern buildings …','<b>Admittedly,</b> this similarity has some advantages: modern buildings are quick and cheap to build, and visitors feel at home in a familiar environment.'],
  ['P · Luận điểm','br','Nhưng lợi nhỏ so với mất bản sắc','However, these benefits are small compared with …','<b>However,</b> these benefits are small compared with the loss of each place\'s <span class="vb">cultural identity</span>.',26],
  ['E · Giải thích','q1','Phá phố cổ → mất nét riêng hình thành qua nhiều thế kỷ, không lấy lại được','When old streets and … are replaced by …, a city loses …, and this loss …','When old streets and traditional houses are replaced by standard towers, a city loses a character that took centuries to develop, and this loss cannot be reversed.',16],
  ['R · Hệ quả','ck','Khách ít lý do để đến → mất doanh thu nhiều hơn số tiền tiết kiệm','As a result, tourists have …, so cities that depend on … eventually …','<b>As a result,</b> tourists have less reason to visit, so cities that depend on <span class="vb">tourist revenue</span> eventually lose more than they saved on cheap construction.',16]]}};
const SAMP={
 A:["In many countries, traditional dishes and customs are giving way to international fast food and global culture. Although this trend brings more choice and closer contact between cultures, I believe it is largely negative, because the new culture is replacing the old one rather than existing alongside it.",
  "On the positive side, <span class=\"vb\">globalisation</span> works both ways and gives people far more choice. Fast food chains have arrived in Vietnam, but at the same time phở and bánh mì have become popular around the world. When people try food from other countries, they often become curious about the culture behind it, so this kind of <span class=\"vb\">cultural exchange</span> helps them understand other ways of life and reduces prejudice. <b>In addition,</b> international chains create many jobs for young people in cities.",
  "<b>Nevertheless,</b> I believe this trend is largely negative because it threatens <span class=\"vb\">cultural identity</span>. Traditional dishes and customs are not just food or habits; they carry the history and values of a community and connect different generations. When young people spend more time in fast food restaurants than at family meals, these <span class=\"vb\">traditional customs</span> may gradually <span class=\"vb\">die out</span>. <b>Moreover,</b> the spread of <span class=\"vb\">multinational corporations</span> leads to <span class=\"vb\">cultural homogenisation</span>, as high streets in different countries begin to look exactly the same. If this continues, the world will lose much of its <span class=\"vb\">cultural diversity</span>, which is what makes travel and <span class=\"vb\">cultural exchange</span> valuable in the first place.",
  "<b>In conclusion,</b> global food and culture offer more choice and help people understand one another, but when they replace local traditions instead of sitting beside them, the loss of identity is far greater than the gain. Families and schools should therefore keep traditions alive, for example by sharing regular family meals and teaching children to cook traditional dishes for festivals such as Tết, so that the old and the new can <span class=\"vb\">coexist</span>."],
 B:["Many places around the world now look increasingly alike, with the same glass towers, shopping malls and coffee chains. This essay will argue that this similarity is mainly caused by globalisation and modern construction methods, and that its disadvantages clearly outweigh its advantages.",
  "The main cause of this trend is the spread of <span class=\"vb\">multinational corporations</span>. When the same brands open identical shops in every major city, the high streets of Hanoi, Bangkok and London begin to look alike. These shops are usually housed in modern buildings of steel, glass and concrete, materials that are cheaper and faster to build with than traditional ones. Because such buildings have proved profitable in one city, planners copy them in the next, which is why skylines around the world now share the same <span class=\"vb\">uniform architecture</span>.",
  "<span class=\"cp\"><b>Admittedly,</b> this similarity has some advantages: modern buildings are quick and cheap to build, and visitors feel at home in a familiar environment.</span> <span class=\"rp\"><b>However,</b> these benefits are small compared with the loss of each place's <span class=\"vb\">cultural identity</span>. When old streets and traditional houses are replaced by standard towers, a city loses a character that took centuries to develop, and this loss cannot be reversed. <b>As a result,</b> tourists have less reason to visit, so cities that depend on <span class=\"vb\">tourist revenue</span> eventually lose more than they saved on cheap construction.</span>",
  "<b>In conclusion,</b> places look increasingly alike because global brands, modern materials and copied city plans have spread everywhere. Although this brings speed and convenience, the loss of local character is greater and permanent, so governments should protect historic districts and require new buildings to reflect local styles, keeping the <span class=\"vb\">cultural diversity</span> that makes travel worthwhile."],
 C:["In many countries, more and more young people are leaving the countryside to live and work in large cities. Although this trend puts pressure on both cities and villages, I believe its advantages outweigh its disadvantages, provided that governments also invest in rural areas.",
  "<span class=\"cp\"><b>Admittedly,</b> <span class=\"vb\">rural-urban migration</span> creates serious problems. Big cities become overcrowded, with traffic jams and rising rents, while villages are left mainly with elderly people and young children.</span> <span class=\"rp\"><b>However,</b> most of these problems can be managed. Cities can build more public transport and affordable housing, and many young migrants send part of their wages home, which pays for their parents' healthcare and their younger siblings' education. In this way, the money earned in the city supports the village rather than abandoning it.</span>",
  "The main advantage is that cities offer young people opportunities that the countryside cannot. Because companies, universities and hospitals are concentrated in urban areas, young people can find better <span class=\"vb\">job opportunities</span>, higher incomes and further training there. When so many skilled workers and businesses gather in one place, they share ideas and develop new products more quickly, so productivity rises. This is why Hanoi and Ho Chi Minh City produce a large share of Vietnam's economic output, which benefits the whole nation.",
  "<b>In conclusion,</b> although moving to cities can overload urban areas and weaken rural communities, the jobs, education and higher productivity that cities offer outweigh these costs. To reduce the disadvantages, governments should create jobs and services in smaller towns, so that young people who wish to stay in the countryside have a real choice."]};
$$('.wslide').forEach(s=>{const D=WR[s.dataset.w],S=D.S,E=S.length;s.dataset.steps=E;
  $('.wplan',s).innerHTML=`<div class="wtree"><span class="mg" data-mg="${D.mg}"></span><b>${D.tree}</b></div><ol class="wlist">${S.map(x=>`<li><span class="wsrc ${x[1]}">${x[0]}${x[5]?`<i class="sin" title="${SIN[x[5]]}">${x[5]}</i>`:''}</span><span class="wleaf">${esc(x[2])}</span></li>`).join('')}</ol>`;
  $('.wmain',s).innerHTML=S.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${S.length}</span><div class="wfrom"><span class="wsrc ${x[1]}">${x[0]}</span>${x[5]?sic(x[5]):''}<span class="wleaf">${esc(x[2])}</span></div><p class="hnt">${x[3]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[4]}</p></div>`).join('')+
   `<div class="ws all" data-k="${S.length}"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${S.map((x,i)=>D.rebut?`<span class="${x[1]==='ph'?'cp':'rp'}">${x[4]}</span>`:x[4]).join(' ')}</p></div></div></div>`;
  STEP[s.id]=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
    s.classList.toggle('full',n===E);if(n===E)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===E?SFX.chime():SFX.pop(n+1)}});
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});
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
 A:{en:'In <span class="pk dt">many countries</span>, <span class="pk pv">traditional foods and customs</span> are being <span class="pk pv">replaced by international fast food and global culture</span>. <span class="pk db">Is this a positive or negative development?</span>',
  c:[['dt','Đối tượng','people and communities in many countries','Cả xã hội: người trẻ, gia đình, người bán món truyền thống.','Viết như thể đề chỉ hỏi về Việt Nam; dùng Việt Nam làm ví dụ thì được.'],
     ['pv','Phạm vi','traditional food & customs being replaced','Đồ ăn và phong tục; chữ quan trọng là "replaced": bị thay thế, không phải được thêm vào.','Bàn chung "toàn cầu hóa tốt hay xấu" là lệch phạm vi.'],
     ['db','Dạng bài','Positive / Negative development','Chọn một phía hoặc cân bằng có lý do; nói rõ ngay ở mở bài.','Liệt kê lợi, hại mà không nói phía nào nặng hơn.']]},
 B:{en:'<span style="font-size:.8em">In the past, people used to travel abroad to see many differences from their home country. Nowadays, <span class="pk pv">the scenery</span> in <span class="pk dt">places all over the world</span> is more and more <span class="pk pv">similar</span>. <span class="pk db">What are the causes of the similarities? Do you think the advantages of this similarity outweigh the disadvantages?</span></span>',
  c:[['dt','Đối tượng','places (cities) and the people who live in or visit them','Các nơi trên thế giới; người dân và du khách là bên chịu tác động.','Chỉ viết về du khách, quên người dân địa phương.'],
     ['pv','Phạm vi','similar scenery: buildings, streets, shops','Cảnh quan: kiến trúc, đường phố, cửa hàng giống nhau.','Viết sang đồ ăn, âm nhạc; chỉ dùng nếu nối về cảnh quan.'],
     ['db','Dạng bài','Two-part: causes + do the advantages outweigh?','Trả lời đủ hai câu: thân bài 1 nguyên nhân, thân bài 2 cân lợi – hại và nói rõ bên nào nặng hơn.','Quên câu hỏi nguyên nhân, hoặc không nói bên nào nặng hơn.']]},
 C:{en:'In many countries, <span class="pk dt">young people</span> are <span class="pk pv">leaving their homes in the countryside to live in large cities</span>. <span class="pk db">Do the advantages outweigh the disadvantages?</span>',
  c:[['dt','Đối tượng','young people (and the places they leave and move to)','Người trẻ; thêm thành phố và làng quê chịu tác động.','Viết về người già chuyển nhà là lệch đối tượng.'],
     ['pv','Phạm vi','countryside → large cities, within a country','Di cư từ nông thôn ra thành phố lớn.','Du học, đi làm ở nước ngoài: ngoài phạm vi.'],
     ['db','Dạng bài','Advantages / Disadvantages · outweigh','Nói rõ bên nào nặng hơn và vì sao: rộng hơn, lâu hơn, sửa được hay không.','Liệt kê lợi, hại ngang nhau rồi không cân.']]}};
const TRUC={
 A:['Trục 6 · toàn cầu hóa và bản sắc','Vấn đề thật: cái mới thay thế hay cùng tồn tại với cái cũ. Mượn thêm trục 2 (việc làm ở chuỗi quốc tế) và trục 5 (bữa cơm gia đình, sức khỏe).','Thấy "fast food" mà viết toàn về béo phì.'],
 B:['Trục 6 · đồng nhất văn hóa','Vấn đề thật: vì sao các nơi mất nét riêng, và mất như thế có đáng không. Mượn thêm trục 1 (quy hoạch, chi phí xây dựng) và trục 3 (du lịch bền vững).','Thấy "travel abroad" mà viết về lợi ích của đi du lịch.'],
 C:['Trục 6 · đô thị hóa và di cư','Vấn đề thật: ai được, ai mất khi người trẻ dồn về thành phố. Mượn thêm trục 2 (việc làm) và trục 5 (quá tải, gia đình xa nhau).','Thấy "cities" mà chỉ viết về tắc đường, ô nhiễm.']};
$$('.slide.pana').forEach(s=>{const D=ANA[s.dataset.w],T=TRUC[s.dataset.w];s.dataset.steps=4;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="wana"><div class="wapr"><p>${D.en}</p></div>
   <div class="acs a4"><div class="ac tr" data-s="1"><span class="lab">Trục</span><b>${T[0]}</b><p>${T[1]}</p><p class="atr"><em>Bẫy</em>${T[2]}</p></div>${D.c.map((c,i)=>`<div class="ac ${c[0]}" data-s="${i+2}"><span class="lab">${c[1]}</span><b>${c[2]}</b><p>${c[3]}</p><p class="atr"><em>Bẫy</em>${c[4]}</p></div>`).join('')}</div></div>`;
  STEP[s.id]=(s,n)=>{['dt','pv','db'].forEach((k,i)=>s.classList.toggle('h'+k,n===i+2));n?SFX.pop(n+2):SFX.tick()}});

/* step 5 · outline: roof (opinion) → body roles → topic points → chains or counter-argument → linear order (out-of-scope bricks dropped) */
const OUT={
 A:{roof:'Có mặt tốt, nhưng nhìn chung tiêu cực: cái mới thay thế, không cùng tồn tại',end:'Nhắc quan điểm; giữ truyền thống qua gia đình và trường học',esi:[24],s4:'Thân bài 1: chuỗi ý',
  b1:{lab:'Mặt tích cực',si:[25],pt:'Nhiều lựa chọn, giao lưu văn hóa',ch:['Đồ ăn nhanh vào; phở, bánh mì ra','Ăn món nước khác, tò mò về văn hóa','Hiểu cách sống khác, bớt định kiến','(thêm) Việc làm ở chuỗi quốc tế'],cut:[['Đồ ăn nhanh gây béo phì','ý sức khỏe kéo bài sang trục 5; đề hỏi văn hóa']]},
  b2:{lab:'Mặt tiêu cực · nặng hơn',si:[26],pt:'Đe dọa bản sắc văn hóa',ch:['Món ăn, phong tục mang lịch sử, nối các thế hệ','Giới trẻ ăn ngoài thay bữa cơm nhà','Phong tục mai một','Tập đoàn đa quốc gia → phố nào cũng giống','Mất đa dạng văn hóa'],cut:[]}},
 B:{roof:'Hại nặng hơn lợi: nét riêng mất rồi khó lấy lại',end:'Nhắc nguyên nhân, quan điểm; bảo vệ phố cổ, nhà mới mang nét địa phương',esi:[25],s4:'Thân bài 1: chuỗi nguyên nhân',
  b1:{lab:'Câu hỏi 1 · nguyên nhân',si:[26],pt:'Toàn cầu hóa và cách xây dựng hiện đại',ch:['Chuỗi đa quốc gia mở cửa hàng giống hệt nhau','Cửa hàng nằm trong nhà kính, thép, bê tông: rẻ, nhanh','Lời ở thành phố này → thành phố sau sao chép','Kiến trúc rập khuôn'],cut:[]},
  b2:{lab:'Câu hỏi 2 · lợi < hại',si:[16],pt:'Lợi có thật nhưng hại lớn và vĩnh viễn',ch:['(thừa nhận) Xây nhanh, rẻ; khách thấy quen','Mất bản sắc','Phá phố cổ: không lấy lại được','Du lịch kém hấp dẫn → mất doanh thu'],cut:[['Ô nhiễm do xây dựng','ngoài câu hỏi: đề hỏi về sự giống nhau']]}},
 C:{roof:'Lợi nặng hơn hại, nếu quê cũng được đầu tư',end:'Lợi nặng hơn; tạo việc làm ở tỉnh lẻ để giảm hại',esi:[27],
  b1:{lab:'Phản đề → phản bác',si:[28,29],pt:'Thành phố quá tải, làng quê vắng người',cp:['Thành phố tắc đường, giá thuê nhà cao','Làng chủ yếu còn người già, trẻ nhỏ'],rp:['Phần lớn là chuyện quản lý: sửa được','Tiền gửi về quê lo viện phí, học phí','Tiền thành phố nuôi làng, không bỏ làng']},
  b2:{lab:'Lập luận chính · ý mạnh nhất để sau',si:[27],pt:'Thành phố cho người trẻ cơ hội mà quê không có',ch:['Công ty, trường, viện tập trung ở thành phố','Việc tốt, thu nhập cao, học thêm','Chia sẻ ý tưởng → năng suất tăng','Cả nước được lợi'],cut:[['Thành phố nhiều chỗ vui chơi','ý nhỏ, không đủ nặng để cân với hại']]}}};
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
const TAGS={A:['Mở bài · mái','Thân bài 1 · mặt tích cực','Thân bài 2 · mặt tiêu cực','Kết bài · mái'],B:['Mở bài · mái','Thân bài 1 · nguyên nhân','Thân bài 2 · lợi < hại','Kết bài · mái'],C:['Mở bài · mái','Thân bài 1 · phản đề → phản bác','Thân bài 2 · lập luận chính','Kết bài · mái']};
const TAG=['roof','e1','e2','roof'];
const SIT={A:[[],[25],[26],[24]],B:[[],[26],[16],[25]],C:[[],[28,29],[27],[27]]};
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
