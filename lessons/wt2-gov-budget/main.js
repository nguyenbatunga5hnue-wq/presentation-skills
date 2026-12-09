(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slides=$$('.slide');let cur=0;
const editing=()=>document.body.classList.contains('editing');

/* ================= lesson data ================= */
/* Vocab Bank (Chuyên đề 1) + two extra terms the lesson uses (personal income tax, VAT) */
const VG={ns:['Ngân sách','#1F5FD6'],tx:['Thuế & luật','#C25E0C'],ht:['Hạ tầng & dịch vụ công','#18794E'],nn:['Nhà nước & cá nhân','#5B3EA6'],vh:['Văn hóa & không gian công cộng','#B42318']};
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
 ['tx','VAT','thuế giá trị gia tăng','VAT is included in the price'],
 ['ns','state budget','ngân sách nhà nước','the state budget comes mainly from taxes'],
 ['tx','direct tax','thuế trực thu','income tax is a direct tax'],
 ['tx','indirect tax','thuế gián thu','VAT is an indirect tax added to prices'],
 ['tx','redistribute income','phân phối lại thu nhập','taxes help to redistribute income / wealth'],
 ['ns','prestige project','công trình mang tính biểu tượng','spend millions on prestige projects'],
 ['ns','bridge the digital divide','thu hẹp khoảng cách số','computer classes help bridge the digital divide'],
 ['nn','market failure','thất bại thị trường','correct market failure'],
 ['nn','regulate','điều tiết, quản lý','the government should regulate, not run, these services'],
 ['nn','nanny state','nhà nước bảo mẫu','criticised as a nanny state'],
 ['nn','law enforcement','thực thi pháp luật','the cost of law enforcement'],
 ['ht','public transport','giao thông công cộng','an efficient public transport system'],
 ['ht','induced demand','nhu cầu cảm sinh','wider roads create induced demand'],
 ['ht','commuters','người đi làm, đi học hằng ngày','thousands of commuters use the line every day'],
 ['ht','user fees','phí sử dụng','fund roads through user fees such as tolls'],
 ['vh','green spaces','không gian xanh','a lack of green spaces in big cities'],
 ['vh','heritage','di sản',"preserve a city's architectural heritage"],
 ['vh','national identity','bản sắc dân tộc','strengthen national identity'],
 ['vh','private sponsors','nhà tài trợ tư nhân','rely on private sponsors']];
const VM={};V.forEach(v=>VM[v[1].toLowerCase()]=v);
/* ================= Thinking frame (opportunity cost, 3 questions) + Super Ideas: they run through every part of the lesson ================= */
/* the six Super Ideas of this topic: English name, short Vietnamese name, chain, other topics, colour */
const SI=[
 ['Opportunity Cost','Chi phí cơ hội',['Limited public resources','Competing priorities','Reduced funding for essential services','Opportunity cost'],'space exploration · arts funding · sports · healthcare · government spending','#1F5FD6'],
 ['Economic Multiplier Effect','Lan tỏa kinh tế',['Public investment','Job creation','Increased household income','Higher consumer spending','Economic growth'],'infrastructure · tourism · festivals · public transport · international sporting events','#18794E'],
 ['Economic Incentives','Động lực & hành vi',['Financial incentives or penalties','Changes in costs and benefits','Behavioural change'],'taxation · obesity · pollution · recycling · transport · consumer behaviour','#C25E0C'],
 ['Equality of Opportunity','Bình đẳng cơ hội',['Unequal starting conditions','Unequal access to opportunities','Persistent social inequality','Intergenerational poverty'],'free education · universal healthcare · taxation · gender equality · poverty · digital divide','#8E3FB0'],
 ['Prevention over Remediation','Phòng ngừa > khắc phục',['Early intervention','Reduced future risks','Lower remedial expenditure','Long-term public savings'],'crime · healthcare · obesity · environmental protection · road safety · education','#0E7490'],
 ['Market Failure & Government Intervention','Thất bại thị trường',['Profit-driven decisions','Neglect of wider social interests','Market failure','Government regulation'],'advertising · social media · private healthcare · food industry · environmental regulation · consumer protection','#B42318']];
const sic=(k,full)=>`<span class="sic" style="--sc:${SI[k-1][4]}"><i>${k}</i>${full?SI[k-1][0]+' · ':''}${SI[k-1][1]}</span>`;
const FQ=[['who','Ai hưởng lợi, bao nhiêu người, trong bao lâu?','Cả xã hội hay một nhóm nhỏ? Ngắn hạn hay hàng chục năm?','Ngoài người dùng trực tiếp, còn ai hưởng lợi? Nếu nhà nước không làm, ai còn được hưởng?'],
 ['pay','Ai trả tiền?','Người nộp thuế nói chung, hay người dùng trực tiếp (vé, phí)?','Tiền có hạn thì khoản này lấy mất của việc gì? Thu phí người dùng thì ai bị loại ra?'],
 ['private','Tư nhân có tự làm được không?','Có: nhà nước chỉ nên điều tiết. Không: nhà nước phải chi.','Vì sao tư nhân không làm: không có lãi, hay lợi ích quá xa?']];
const fqn=['①','②','③'];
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
  <g class="hfl" data-s="3">${['① Ai hưởng lợi, bao lâu?','② Ai trả tiền?','③ Tư nhân tự làm được?'].map((t,i)=>`<g><rect x="145" y="${300-i*73-14}" width="310" height="34" rx="17" fill="#fff" stroke="#16213A" stroke-width="3"/><text x="300" y="${300-i*73+9}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}</g>`})();
STEP.sHouse=(s,n)=>{n===5?SFX.chime():n===4?SFX.zip():n?SFX.thud():SFX.tick()};

/* ================= Council session: one proposition (500 tỷ: A metro · B hospital · C statue + square), five roles.
   Each role: argument (with 3 must-use phrases) → criticised by another role → replies. Then a class vote (no single right answer),
   then the arguments are gathered into Super Ideas. The minutes keep 3 columns: argument · criticism · reply. ================= */
const OPT={A:['metro','Xây thêm một đoạn metro'],B:['hospital','Nâng cấp bệnh viện quận'],C:['statue','Tượng đài + quảng trường trung tâm']};
const SEATS=[['dn','Doanh nghiệp'],['ld','Người lao động'],['nt','Kiến trúc sư & nghệ sĩ'],['bs','Giám đốc bệnh viện'],['ph','Sở Tài chính'],['nd','Người dân']];
const SEATN=Object.fromEntries(SEATS);
const CR=[
 {id:'ph',name:'Sở Tài chính',pick:'A',side:'ủng hộ A',w:["taxpayers' money",'opportunity cost','cost-effective'],
  arg:'Ngân sách có hạn; metro chở hàng nghìn người mỗi giờ và phục vụ hàng chục năm, nên mỗi đồng tiền thuế tạo ra nhiều lợi ích nhất.',
  by:'bs',crit:'Metro mất nhiều năm mới chạy, còn người bệnh cần được chữa ngay bây giờ.',
  rep:'Chính vì metro lâu mới xong nên phải bắt đầu sớm; bệnh viện có thể nâng cấp dần bằng ngân sách hằng năm.',
  m:['Mỗi đồng thuế: nhiều người nhất','Metro lâu mới chạy','Phải bắt đầu sớm'],si:[1]},
 {id:'bs',name:'Giám đốc bệnh viện',pick:'B',side:'ủng hộ B',w:['allocate funds to','public goods','market failure'],
  arg:'Y tế là dịch vụ thiết yếu; bệnh viện quá tải thì người dân, nhất là người nghèo, không được chữa kịp.',
  by:'dn',crit:'Bệnh viện tư có thể làm việc này, nhà nước không cần bỏ tiền.',
  rep:'Bệnh viện tư chỉ phục vụ người trả được tiền; nhà nước phải lo phần thị trường bỏ trống.',
  m:['Y tế thiết yếu, người nghèo','Để bệnh viện tư làm','Tư nhân bỏ trống người nghèo'],si:[6,4]},
 {id:'dn',name:'Hiệp hội doanh nghiệp',pick:'A',side:'ủng hộ A',w:['infrastructure','long-term investment','ease traffic congestion'],
  arg:'Metro giảm tắc đường, người lao động đi làm xa hơn, cửa hàng quanh ga đông khách, nên cả nền kinh tế được lợi.',
  by:'ld',crit:'Vé metro đắt thì người nghèo vẫn đi xe máy, còn giá nhà quanh ga tăng đẩy họ ra xa.',
  rep:'Trợ giá vé cho học sinh và người thu nhập thấp; dành một phần đất quanh ga cho nhà ở xã hội.',
  m:['Bớt tắc, cửa hàng quanh ga','Vé đắt, nhà quanh ga tăng giá','Trợ giá vé, nhà ở xã hội'],si:[2,3]},
 {id:'ld',name:'Hội người lao động thu nhập thấp',pick:'B',side:'ủng hộ B · phản đối C',w:['public spending','redistribute wealth','prestige project'],
  arg:'Tượng đài là công trình biểu tượng, không giúp ai khỏe hơn hay đi lại rẻ hơn; tiền thuế phải dành cho người cần nhất.',
  by:'nt',crit:'Không gian công cộng cũng là phúc lợi; người nghèo không có tiền vào khu vui chơi tư nhân càng cần quảng trường miễn phí.',
  rep:'Đồng ý cần không gian chung, nhưng một công viên nhỏ rẻ hơn nhiều so với tượng đài lớn mà vẫn mang lại cùng lợi ích.',
  m:['Tượng đài: không ai khỏe hơn','Quảng trường miễn phí cũng là phúc lợi','Công viên nhỏ: rẻ hơn, cùng lợi ích'],si:[1,4]},
 {id:'nt',name:'Hội kiến trúc sư và nghệ sĩ',pick:'C',side:'ủng hộ C',w:['public amenities','heritage','national identity'],
  arg:'Quảng trường và tượng đài tạo bản sắc cho thành phố, thu hút du khách, là nơi người dân gặp gỡ miễn phí.',
  by:'ph',crit:'Lợi ích du lịch rất khó đo, trong khi chi phí thì rõ ràng.',
  rep:'Có thể kêu gọi doanh nghiệp tài trợ để giảm phần ngân sách nhà nước; nhiều thành phố thu hút du khách chính nhờ biểu tượng của mình.',
  m:['Bản sắc, du khách, chỗ gặp gỡ','Lợi ích khó đo, chi phí rõ','Doanh nghiệp tài trợ'],si:[2]}];
const PH=[['arg','Lập luận'],['crit','Phản biện'],['rep','Đáp lại']];
let TL=[];CR.forEach((r,i)=>PH.forEach((p,j)=>TL.push({i,t:p[0]})));TL.push({t:'vote'});TL.push({t:'si'});
const VOTES={A:0,B:0,C:0};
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
(()=>{const s=$('#sIdeas');s.dataset.steps=TL.length;
  s.innerHTML=`<div class="hdr"><h2>Phiên họp: thành phố có 500 tỷ đồng</h2><div class="timer sm2" data-sec="480" data-label="Vòng 1"></div><div class="idots">${CR.map((r,i)=>`<i data-i="${i}"></i>`).join('')}</div></div>
  <div class="croom">
   <div class="crscreen"><div class="scr in kn"><span class="lab">Kiến nghị · chọn một</span><div class="kopt">${Object.entries(OPT).map(([k,o])=>`<span class="ko" data-k="${k}"><span class="mg" data-mg="${o[0]}"></span><i>${k}</i><b>${o[1]}</b></span>`).join('')}</div></div></div>
   <div class="crcam">${ROOM.svg}${ROOM.tags}</div>
   <div class="crbub"></div>
   <div class="dans"><div class="ans in" data-i="1"><span class="lab">Gom lập luận thành Super Ideas</span>${CR.map(r=>`<p class="sim"><b>${r.name}</b><span>${r.m[0]}</span><span class="simc">${r.si.map(k=>sic(k)).join('')}</span></p>`).join('')}</div></div>
  </div>
  <div class="desk"><span class="mg" data-mg="chair"></span>
   <div class="dask"><span class="lab">Cả lớp</span><p class="dq"></p><div class="vbtn">${['A','B','C'].map(k=>`<button class="vote" data-v="${k}">${k} · <b>0</b></button>`).join('')}</div></div>
   <div class="crmin"><span class="lab">Biên bản</span><div class="mtab"><div class="mth"><span></span><span>Lập luận</span><span>Phản biện</span><span>Đáp lại</span></div><div class="mtb"></div></div></div>
  </div>`;
  /* vote: each click adds one hand for that option; shift-click takes one away */
  s.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('.vote[data-v]');if(!b||!s.classList.contains('kvote'))return;
    const k=b.dataset.v;VOTES[k]=Math.max(0,VOTES[k]+(e.shiftKey?-1:1));$('b',b).textContent=VOTES[k];SFX.pop(3);STEP.sIdeas(s,stepOf(s),true)})})();
STEP.sIdeas=(s,n,quiet)=>{const P=n?TL[n-1]:{t:'idle'},R=P.i!=null?CR[P.i]:null;
  const vote=P.t==='vote',si=P.t==='si';
  /* who has the floor */
  const sp=R?(P.t==='crit'?R.by:R.id):'';
  const tb=$('.crbub',s),key=String(n);
  if(tb.dataset.key!==key){tb.dataset.key=key;const kB=P.t==='crit';tb.className='crbub'+(R?' k'+(kB?'B':'A')+(ROOM.px(sp)>.5?' L':' R'):'');
    tb.innerHTML=R?`<span class="sptag">${P.t==='arg'?'Lập luận · '+R.name+' · '+R.side:P.t==='crit'?'Phản biện · '+SEATN[R.by]+' → '+SEATN[R.id]:'Đáp lại · '+R.name}</span><p class="dv">${P.t==='arg'?R.arg:P.t==='crit'?'"'+R.crit+'"':R.rep}</p>${P.t==='arg'?`<div class="idk">${R.w.map(w=>`<span>${w}</span>`).join('')}</div>`:''}`:''}
  {const cam=$('.crcam',s);if(sp){const z=1.75,px=ROOM.px(sp)*100,py=ROOM.py*100,cl=v=>Math.max((1-z)*100,Math.min(0,v));
    cam.style.transform=`translate(${cl(50-z*px)}%,${cl(50-z*py)}%) scale(${z})`}else cam.style.transform=''}
  /* seats: roles that have argued hold up their option letter */
  const done=TL.slice(0,n).filter(q=>q.t==='arg').map(q=>CR[q.i]);const pick={};done.forEach(r=>pick[r.id]=r.pick);
  $$('[data-seat]',s).forEach(x=>{const id=x.dataset.seat;x.classList.toggle('upA',!!pick[id]&&!(P.t==='crit'&&id===sp));x.classList.toggle('upB',P.t==='crit'&&id===sp);x.classList.toggle('talk',sp===id)});
  $$('.dl .bdg text',s).forEach(t=>{t.textContent=pick[t.closest('.dl').dataset.seat]||''});
  $$('.ko',s).forEach(o=>o.classList.toggle('on',!!R&&P.t==='arg'&&R.pick===o.dataset.k||(R&&P.t==='arg'&&R.id==='ld'&&o.dataset.k==='C')));
  /* minutes: one row per role, columns filled as the turns go; last 3 rows */
  const rows=CR.map((r,i)=>{const k=TL.slice(0,n).filter(q=>q.i===i).length;return k?`<div class="mtr${P.i===i?' cur':''}"><b>${SEATN[r.id]}</b>${[0,1,2].map(j=>`<span class="m${j}">${j<k?r.m[j]:''}</span>`).join('')}</div>`:''}).filter(Boolean);
  $('.mtb',s).innerHTML=rows.slice(-2).join('');
  s.classList.toggle('kvote',vote);s.classList.toggle('kreveal',si);s.classList.toggle('kchair',false);
  $('.dq',s).textContent=vote?'Biểu quyết · không có đáp án duy nhất':si?'Lập luận nào dùng được cho nhiều đề?':R?`Lượt ${P.i+1}/5 · ${PH.find(p=>p[0]===P.t)[1]}`:'Lập luận → bị phản biện → đáp lại';
  const tot=VOTES.A+VOTES.B+VOTES.C,mx=Math.max(VOTES.A,VOTES.B,VOTES.C);$$('.vote[data-v]',s).forEach(x=>x.classList.toggle('right',(vote||si)&&tot>0&&VOTES[x.dataset.v]===mx));
  $$('.idots i',s).forEach(d=>{const j=+d.dataset.i;d.classList.toggle('dn',R?j<P.i:(vote||si));d.classList.toggle('cur',!!R&&j===P.i)});
  if(quiet)return;si?SFX.chime():vote?SFX.ding():P.t==='arg'?SFX.thud():P.t==='crit'?SFX.whoosh():n?SFX.pop(4):SFX.tick()};

/* ================= P4 · build each prompt's house: pick 1–2 axes as the foundation, raise the frame, lay idea bricks, roof = opinion ================= */
const HQ=['Ai hưởng lợi? Bao nhiêu người, bao lâu?','Ai trả tiền? Lấy mất của việc gì?','Tư nhân có tự làm được không?'];
const HOUSE={
 A:{type:'Discuss both views',en:'Some people believe the government should spend money on building <b>train and subway lines</b> to reduce traffic congestion. Others think that building <b>more and wider roads</b> is the better way. Discuss both views and give your opinion.',
  ax:[1],side:['Mở rộng đường','Đường sắt'],q:HQ,kn:['Hạ tầng & giao thông',['Cát Linh – Hà Đông: 13 km, 12 ga; 2025 ≈ 37.000 lượt/ngày','Khoảng 60% khách đã bỏ xe máy để đi tàu','Đường rộng → thêm xe → vài năm tắc lại (induced demand)','Đường bộ vẫn cần ở nông thôn, chở hàng chặng ngắn']],
  b:[[1,0,1,'Giảm tắc ngay, xong trong vài năm',0],[1,1,1,'1 tàu ≈ 1.000 người, dùng hàng chục năm',1],[1,1,2,'Đi làm xa hơn, cửa hàng quanh ga đông khách',2],
   [2,0,1,'Rẻ hơn, tốn ít tiền thuế hơn',1],[2,0,5,'Vài năm sau tắc lại: tiền chỉ mua cái tạm thời',3],[2,1,1,'Đắt lúc đầu, nhưng mỗi đồng chở nhiều người hơn',1],
   [3,0,1,'Tư nhân làm đường, thu phí người đi',3],[3,1,1,'Tư nhân không tự bỏ vốn xây đường sắt',6]],
  roof:'Ưu tiên đường sắt; đường bộ cho vùng tàu chưa tới'},
 B:{type:'To what extent',en:'People believe that they should be able to <b>keep all the money they earn</b> and should not pay tax to the state. To what extent do you agree or disagree?',
  ax:[1],side:['Không đóng thuế','Đóng thuế'],q:HQ,kn:['Thuế · Hàng hóa công',['Thuế lũy tiến: từ 2026, 5 bậc, 5% → 35%','Học sinh trường công miễn học phí từ 9/2025','Hàng hóa công: đèn đường, đê; tư nhân không thu tiền được','Phản biện: thuế quá cao → nản làm, chuyển tiền đi']],
  b:[[1,0,1,'Người làm vất vả giữ hết tiền công',0],[1,1,4,'Trẻ nhà nghèo học miễn phí → thoát nghèo',4],[1,1,5,'Ai cũng dùng đèn đường, đê điều',6],
   [2,0,1,'Thuế quá cao → nản làm, chuyển tiền ra nước ngoài',3],[2,1,1,'Thu nhập cao đóng nhiều hơn (lũy tiến)',4],
   [3,0,5,'Tự trả trường tư, viện tư',0],[3,1,1,'Tư nhân không làm đèn đường, đê: không có lãi',6],[3,1,5,'Không thuế: chỉ người có tiền mới được học',4]],
  roof:'Không đồng ý: cần thuế; câu hỏi là đóng bao nhiêu, chi ra sao'},
 C:{type:'To what extent',en:'Training <b>65-year-olds</b> to use computers would be a good use of <b>government money</b>. To what extent do you agree or disagree?',
  ax:[1],side:['Không đáng chi','Đáng chi'],q:HQ,kn:['Ngân sách · Dịch vụ công',['Chi phí cơ hội: chi chỗ này thì bớt chỗ kia','Thủ tục trên VNeID, lương hưu qua tài khoản','Lớp ở nhà văn hóa rẻ hơn nhiều một phòng học mới','Bridge the digital divide: thu hẹp khoảng cách số']],
  b:[[1,0,4,'Người trẻ dùng kỹ năng nhiều năm hơn',1],[1,1,2,'Tự làm thủ tục trên VNeID',4],[1,1,5,'Nhận ra lừa đảo, bớt cô đơn',5],
   [2,0,1,'Tiền đó cho trường, viện thì hơn',1],[2,1,1,'Lớp ở nhà văn hóa: chi phí nhỏ',1],
   [3,0,5,'Con cháu dạy miễn phí',0],[3,1,5,'Nhiều người sống xa con cháu',4],[3,1,2,'Ngân hàng, nhà mạng chỉ dạy ứng dụng của họ',6]],
  roof:'Đồng ý: chi phí nhỏ, lợi ngay, đỡ chi sau này'}};
const BSTEPS=['Móng: 1 trục gần đề nhất','Tầng: 3 câu hỏi để brainstorm','Gạch: ý, ghi rõ lăng kính','Mái: quan điểm cá nhân'];
$$('.slide.bhouse').forEach(s=>{const D=HOUSE[s.dataset.task],N=D.b.length,roofS=4+N;s.dataset.steps=roofS;
  const cell=(f,side)=>D.b.map((x,k)=>[x,k]).filter(([x])=>x[0]===f&&x[1]===side).map(([x,k])=>`<span class="bk" data-s="${4+k}" style="--ac:${AXC[x[2]-1]}"><i>${x[2]}</i><span>${esc(x[3])}</span>${x[4]?`<em class="bsi" style="--sc:${SI[x[4]-1][4]}">SI ${x[4]}</em>`:''}</span>`).join('');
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
  /* ----- added for the new background knowledge (no photo: motion only) ----- */
  highTax:bg(K.wall,340)+P(120,340,K.blue,{sad:1})+laptop(150,250,90)+
   `<rect x="300" y="80" width="90" height="260" fill="${K.red}" class="a-grow"/><text x="345" y="70" text-anchor="middle" class="bigN">60%</text><text x="345" y="370" text-anchor="middle" class="st2">thuế quá cao</text>`+
   [0,1,2].map(i=>mv(330,-150,2.6,i*.8,`<g transform="translate(200 230)">${coin(0,0,11)}</g>`)).join('')+
   `<g transform="translate(540 90)"><g class="a-bob"><path d="M-60 0h100l26 -12q10 -4 10 6l-10 18h-126z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M-10 0l-26 -30h16l30 30z M-10 12l-22 26h16l26 -26z" fill="${K.blue}"/></g></g><text x="540" y="160" text-anchor="middle" class="st5">chuyển tiền ra nước ngoài</text>`,
  prestige:bg('#EEF3FB',330)+`<rect x="150" y="280" width="140" height="50" fill="#ADB5BD" stroke="${K.ink}" stroke-width="4"/><g class="a-grow"><rect x="200" y="110" width="40" height="170" fill="${K.yel}" stroke="${K.ink}" stroke-width="4"/><circle cx="220" cy="90" r="28" fill="${K.yel}" stroke="${K.ink}" stroke-width="4"/></g>
   <text x="220" y="365" text-anchor="middle" class="st2">tượng đài lớn</text>`+P(150,330,K.pur,{s:.5})+P(290,330,K.blue,{s:.5})+
   hosp(440,250,130,80)+[0,1,2].map(i=>P(420+i*48,390,[K.grn,K.ora,K.blue][i],{s:.55,sad:1})).join('')+`<text x="522" y="212" class="st5 red">trạm y tế chật</text>`+
   [0,1].map(i=>mv(-230,-60,2.6,i*1.3,`<g transform="translate(470 200)">${coin(0,0,12)}</g>`)).join(''),
  longTerm:bg('#EEF3FB',320)+schoolB(60,200,140,120,'TRƯỜNG')+
   `<rect x="230" y="236" width="170" height="10" fill="#868E96"/><g class="g-train" style="animation-duration:9s"><g transform="translate(0 196)"><rect width="150" height="40" rx="10" fill="${K.grn}"/>${[0,1,2,3].map(i=>`<rect x="${12+i*34}" y="8" width="24" height="18" rx="3" fill="#E7F5FF"/>`).join('')}</g></g>
   <circle cx="520" cy="160" r="54" fill="#4DABF7" stroke="${K.ink}" stroke-width="4"/><path d="M490 140q20 -14 36 0q-6 22 -30 18zM530 180q20 -6 28 10q-14 14 -30 4z" fill="#40A05A"/>
   <g class="a-spin" style="transform-origin:520px 160px;animation-duration:6s"><g transform="translate(520 72)"><rect x="-12" y="-8" width="24" height="16" fill="${K.ink}"/><rect x="-40" y="-5" width="24" height="10" fill="${K.blue}"/><rect x="16" y="-5" width="24" height="10" fill="${K.blue}"/></g></g>
   <path d="M40 350H600" stroke="${K.ink}" stroke-width="5" marker-end="url(#ltAr)"/><defs><marker id="ltAr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${K.ink}"/></marker></defs>
   <g class="g-years">${['2025','2035','2045','2055'].map(y=>`<text x="560" y="336" text-anchor="middle" class="st2">${y}</text>`).join('')}</g>`,
  elderPC:bg(K.wall,340)+`<rect x="20" y="150" width="170" height="90" rx="8" fill="#2B8A3E" stroke="${K.wood}" stroke-width="7"/><text x="105" y="188" text-anchor="middle" class="st2 w">Lớp tin học</text><text x="105" y="218" text-anchor="middle" class="st5 w" style="fill:#fff">nhà văn hóa phường</text>`+
   P(150,340,K.pur,{hair:'#DEE2E6'})+laptop(200,240,110,`<rect x="214" y="254" width="82" height="12" rx="3" fill="${K.blue}"/><path d="M230 290l10 10 22 -22" stroke="${K.grn}" stroke-width="7" fill="none" stroke-linecap="round" class="a-pop"/>`)+
   phone(450,110,110,190,`<circle cx="505" cy="170" r="26" fill="${K.skin}"/><path d="M481 170q24 -40 48 0" fill="#3B2418"/>`)+heart(505,250,2.2)+
   `<text x="505" y="335" text-anchor="middle" class="st5">gọi video cho con cháu</text>`,
  mktFail:bg('#EEF3FB',300)+`<rect x="60" y="170" width="170" height="130" fill="#ADB5BD" stroke="${K.ink}" stroke-width="4"/><rect x="180" y="90" width="30" height="80" fill="#868E96" stroke="${K.ink}" stroke-width="4"/>${smoke(195,80,4)}
   <text x="145" y="240" text-anchor="middle" class="st2">NHÀ MÁY</text>`+[0,1].map(i=>mv(-20,-120,2.4,i*1.2,`<g transform="translate(110 170)">${coin(0,0,11)}</g>`)).join('')+
   `<path d="M0 330Q160 300 320 330T640 330V400H0Z" fill="#4DABF7"/><path d="M230 300Q300 320 320 340" stroke="#5C4033" stroke-width="16" fill="none" class="a-dash"/>
   <path d="M420 350q20 -14 40 0q-20 14 -40 0zM460 350l12 -8v16z" fill="#868E96" class="a-bob"/>`+home(470,230,90,70,K.ora)+P(600,300,K.grn,{s:.6,sad:1})+
   `<text x="515" y="160" text-anchor="middle" class="st5 red">dân chịu ô nhiễm</text>`,
  toolLadder:bg('#EEF3FB',330)+[['Thông tin',K.grn],['Trợ giá',K.blue],['Thuế',K.ora],['Luật',K.red]].map((t,i)=>`<rect x="${160+i*80}" y="${330-44*(i+1)}" width="80" height="${44*(i+1)}" fill="${t[1]}" stroke="#fff" stroke-width="3"/><text x="${200+i*80}" y="${330-44*(i+1)+28}" text-anchor="middle" class="st5 w" style="fill:#fff">${t[0]}</text>`).join('')+
   `<g class="a-climb">${P(120,330,K.pur,{s:.7})}</g><text x="200" y="372" text-anchor="middle" class="st2">nhẹ</text><text x="440" y="372" text-anchor="middle" class="st2">mạnh</text><path d="M240 366H400" stroke="${K.ink}" stroke-width="4" marker-end="url(#tlAr)"/><defs><marker id="tlAr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0L8 4L0 8z" fill="${K.ink}"/></marker></defs>`,
  nanny:bg(K.wall,340)+P(200,340,K.red,{s:1.6,acc:''})+P(360,340,K.blue,{s:.85,sad:1})+`<path d="M232 270Q300 250 336 290" stroke="${K.skin}" stroke-width="12" fill="none" stroke-linecap="round"/>
   <rect x="420" y="70" width="180" height="170" rx="8" fill="#fff" stroke="${K.ink}" stroke-width="4"/><text x="510" y="100" text-anchor="middle" class="st2">LỆNH CẤM</text>${['Đồ ngọt','Thức khuya','Trà sữa'].map((t,i)=>`<g class="a-pop" style="animation-delay:${i*.5}s"><text x="440" y="${140+i*34}" class="st5">✗ ${t}</text></g>`).join('')}
   <rect x="330" y="80" width="80" height="34" rx="17" fill="#fff" stroke="${K.ink}" stroke-width="2"/><text x="370" y="103" text-anchor="middle" class="st5">30 tuổi!</text>`+
   [0,1].map(i=>mv(120,0,2.6,i*1.3,`<g transform="translate(440 300)">${coin(0,0,11)}</g>`)).join('')+`<text x="530" y="335" text-anchor="middle" class="st5">tiền thực thi luật</text>`,
  metroJobs:bg('#E7F5FF',330)+`<rect x="0" y="150" width="640" height="14" fill="#868E96"/><path d="M160 164V330M480 164V330" stroke="#868E96" stroke-width="18"/><rect x="250" y="164" width="140" height="70" fill="#fff" stroke="${K.ink}" stroke-width="4"/><text x="320" y="206" text-anchor="middle" class="st2">GA</text>
   <g class="g-train" style="animation-duration:8s"><g transform="translate(0 92)"><rect width="300" height="56" rx="14" fill="${K.grn}"/>${Array.from({length:6},(_,i)=>`<rect x="${16+i*46}" y="10" width="34" height="24" rx="4" fill="#E7F5FF"/>`).join('')}</g></g>`+
   [[30,K.ora,'CÀ PHÊ'],[510,K.pur,'CỬA HÀNG']].map(([x,c,t])=>`<rect x="${x}" y="250" width="100" height="80" fill="#fff" stroke="${K.ink}" stroke-width="4"/><path d="M${x-6} 250h112l-10 -24h-92z" fill="${c}"/><text x="${x+50}" y="296" text-anchor="middle" class="st5">${t}</text><g class="a-pop" style="animation-delay:${x/300}s">${coin(x+50,214,13)}</g>`).join('')+
   `<g class="a-walk2" style="animation-duration:7s">${P(250,330,K.blue,{s:.55})}</g><g class="a-walk2" style="animation-duration:9s;animation-delay:-3s">${P(220,330,K.red,{s:.55})}</g>`,
  rural:bg('#E7F5FF',220)+`<rect y="220" width="640" height="180" fill="#8CC26B"/><path d="M-20 400Q200 330 300 290T660 240" stroke="#C9A36B" stroke-width="46" fill="none"/>`+treeS(80,250,.8)+treeS(560,230,.7)+home(500,210,70,50,K.ora)+
   `<g class="a-drive" style="animation-duration:7s"><g transform="translate(0 300)">${carS(40,K.blue)}</g></g>
   <path d="M40 160H300" stroke="#868E96" stroke-width="10"/><path d="M40 170H300" stroke="#868E96" stroke-width="4" stroke-dasharray="6 10"/><path d="M300 140l28 40M328 140l-28 40" stroke="${K.red}" stroke-width="8" stroke-linecap="round"/><text x="170" y="140" text-anchor="middle" class="st5">đường sắt chưa tới</text>`,
  toll:bg('#EEF3FB',300)+lanes(2,300,100)+`<rect x="300" y="190" width="70" height="110" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect x="268" y="170" width="134" height="26" fill="${K.ora}"/><text x="335" y="189" text-anchor="middle" class="st5 w" style="fill:#fff">TRẠM THU PHÍ</text>
   <g class="a-toll"><g transform="translate(0 340)">${carS(0,K.red)}</g></g>`+mv(0,-60,2.2,0,`<g transform="translate(335 280)">${coin(0,0,12)}</g>`)+
   `<text x="140" y="120" class="st2">Người đi đường trả</text><text x="140" y="150" class="st5">thay vì mọi người nộp thuế</text>`,
  artsFund:bg('#2B1B3A',330)+`<path d="M40 330V120H600V330" fill="#4A2C5E"/><path d="M40 120Q320 170 600 120V100H40Z" fill="${K.red}"/><ellipse cx="320" cy="330" rx="200" ry="24" fill="#6B4A2B"/>`+
   `<g class="a-bob">${P(320,320,K.yel,{s:.9,hair:'#111'})}</g><path d="M356 270l40 -30" stroke="${K.wood}" stroke-width="6"/>`+[0,1].map(i=>P(120+i*400,395,'#495057',{s:.6})).join('')+
   `<rect x="60" y="40" width="120" height="44" rx="8" fill="#fff"/><text x="120" y="68" text-anchor="middle" class="st5">vé: không đủ</text>`+
   [0,1].map(i=>mv(-140,120,2.6,i*1.3,`<g transform="translate(560 60)">${coin(0,0,12)}</g>`)).join('')+`<text x="560" y="40" text-anchor="middle" class="st5 w">nhà tài trợ</text>`,
  stadium:bg('#EEF3FB',320)+`<path d="M20 320V170Q170 110 320 170V320Z" fill="#ADB5BD" stroke="${K.ink}" stroke-width="4"/>${Array.from({length:5},(_,r)=>`<path d="M${40+r*6} ${200+r*22}H${300-r*6}" stroke="#868E96" stroke-width="10" stroke-dasharray="14 6"/>`).join('')}
   <text x="170" y="360" text-anchor="middle" class="st5 red">sau giải: bỏ trống</text>
   <rect x="380" y="240" width="230" height="80" fill="#69DB7C" stroke="${K.ink}" stroke-width="4"/><path d="M495 240V320" stroke="#fff" stroke-width="3"/>`+[0,1,2,3].map(i=>P(400+i*58,316,[K.blue,K.red,K.ora,K.pur][i],{s:.5})).join('')+
   `<circle cx="495" cy="230" r="10" fill="#fff" stroke="${K.ink}" stroke-width="3" class="a-ball"/><text x="495" y="360" text-anchor="middle" class="st5">sân nhỏ: dùng mỗi ngày</text>`,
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
   n1a:[['taxflow','Phần lớn <span class="vt" data-en="state budget">ngân sách nhà nước</span> đến từ <span class="vt" data-en="tax revenue">nguồn thu từ thuế</span>: tiền đó làm trường, viện, đường',''],
        ['pit','<span class="vt" data-en="direct tax">Thuế trực thu</span> đánh vào thu nhập. Từ 2026: 5 bậc, 5% → 35%, sau khi trừ 15,5 triệu/tháng = <span class="vt" data-en="progressive taxation">thuế lũy tiến</span>',''],
        ['vat','<span class="vt" data-en="indirect tax">Thuế gián thu</span> cộng vào giá, như <span class="vt" data-en="VAT">thuế giá trị gia tăng</span>: mua hộp sữa là đã nộp thuế',''],
        ['evasion','Khai 15 tỷ trên 101 tỷ doanh thu (một TikToker ở Ninh Bình, 10/2025) → <span class="vt" data-en="tax evasion">trốn thuế</span>, bị khởi tố; người trung thực gánh thêm','']],
   n1b:[['services','Chức năng 1 · trả cho <span class="vt" data-en="public services">dịch vụ công</span>. VD: từ 9/2025 học sinh trường công được miễn học phí',''],
        ['redistribute','Chức năng 2 · <span class="vt" data-en="redistribute income">phân phối lại thu nhập</span>: người giàu đóng nhiều hơn, hộ nghèo được thẻ bảo hiểm y tế miễn phí','reduce inequality'],
        ['soda','Chức năng 3 · đổi hành vi: <span class="vt" data-en="impose a tax on">đánh thuế lên</span> nước ngọt có đường. Anh áp từ 2018, nhiều hãng giảm lượng đường',''],
        ['highTax','Phản biện: thuế quá cao → nản làm, chuyển tiền ra nước ngoài. Câu hỏi đúng: <b>đóng bao nhiêu</b>, tiền có được chi hiệu quả?','discourage people from working harder']],
   n2a:[['budgetPie','<span class="vt" data-en="public spending">Chi tiêu công</span> 2025 (dự toán) ≈ 2,55 triệu tỷ đồng; khoảng 31% cho đầu tư phát triển',''],
        ['eduShare','Luật Giáo dục: <span class="vt" data-en="allocate funds to">phân bổ ngân sách cho</span> giáo dục ít nhất 20% tổng chi',''],
        ['oppCost','Tiền xây một công trình (Bảo tàng Hà Nội ≈ 2.300 tỷ) = hàng chục trường học: <span class="vt" data-en="opportunity cost">chi phí cơ hội</span>. Chọn sai là phí <span class="vt" data-en="taxpayers\' money">tiền thuế của dân</span>',''],
        ['prestige','Nhu cầu thiết yếu (y tế, giáo dục) đi trước <span class="vt" data-en="prestige project">công trình mang tính biểu tượng</span>. Hỏi: bao nhiêu người, bao lâu, có cách rẻ hơn?','']],
   n2b:[['lamp','Ai đi qua cũng được soi sáng, không thu tiền được từng người → tư nhân <b>không muốn làm</b>','have no incentive to provide'],
        ['goodsTrio','<span class="vt" data-en="public goods">Hàng hóa công</span>: đèn đường, đường làng, đê điều, quốc phòng → nhà nước thu thuế để làm',''],
        ['longTerm','<span class="vt" data-en="long-term investment">Đầu tư dài hạn</span>: tốn lúc đầu, lợi hàng chục năm. Khoa học vũ trụ → vệ tinh thời tiết, GPS, theo dõi bão',''],
        ['elderPC','Dạy người 65 tuổi dùng máy tính: chi phí nhỏ, tự làm thủ tục, gọi con cháu → <span class="vt" data-en="bridge the digital divide">thu hẹp khoảng cách số</span>','a cost-effective way']],
   n3a:[['market','Tư nhân cạnh tranh → rẻ hơn, phục vụ tốt hơn, nhưng <b>chỉ làm việc có lời</b>','competition drives prices down'],
        ['mktFail','Bỏ rơi người nghèo, vùng xa, gây ô nhiễm = <span class="vt" data-en="market failure">thất bại thị trường</span> → cần <span class="vt" data-en="state intervention">sự can thiệp của nhà nước</span>',''],
        ['toolLadder','Từ nhẹ đến mạnh: thông tin → <span class="vt" data-en="subsidise">trợ giá</span> → thuế → <span class="vt" data-en="introduce legislation">ban hành luật</span>. Chọn công cụ nhẹ nhất mà vẫn hiệu quả',''],
        ['busSub','Nhà nước trợ giá xe buýt: vé rẻ hơn đi xe riêng → nhiều người đổi thói quen','subsidise public transport']],
   n3b:[['noSmoke','Hút thuốc nơi công cộng hại người xung quanh → <span class="vt" data-en="a ban on">lệnh cấm</span> là hợp lý',''],
        ['freedom','Nguyên tắc gây hại: chỉ hạn chế <span class="vt" data-en="personal freedom">tự do cá nhân</span> khi hại người khác. Đồ ngọt hại bản thân → thuế, giáo dục',''],
        ['nanny','Can thiệp quá mức = <span class="vt" data-en="nanny state">nhà nước bảo mẫu</span>, lại tốn tiền <span class="vt" data-en="law enforcement">thực thi pháp luật</span>. Luật không thực thi thì vô tác dụng','']],
   n4a:[['build','<span class="vt" data-en="infrastructure">Cơ sở hạ tầng</span>: đường, cầu, điện, nước, internet. Vốn lớn, thu hồi chậm → nhà nước đầu tư',''],
        ['metroPeople','<span class="vt" data-en="public transport">Giao thông công cộng</span>: Cát Linh – Hà Đông 13 km, 12 ga; năm 2025 ≈ 37.000 lượt mỗi ngày','carry thousands of passengers'],
        ['metroCost','Đắt, xây lâu: Cát Linh – Hà Đông ≈ 18.000 tỷ (2011 → 2021), giá vé còn được trợ giá. Có <span class="vt" data-en="cost-effective">hiệu quả về chi phí</span> không?',''],
        ['metroJobs','Xây metro tạo việc làm; tàu chạy, <span class="vt" data-en="commuters">người đi làm hằng ngày</span> đi xa hơn, cửa hàng quanh ga đông khách','']],
   n4b:[['road2','Đường 2 làn giờ cao điểm: <b>tắc</b>',''],
        ['road4','Mở rộng lên 4 làn: thông xe → <span class="vt" data-en="ease traffic congestion">giảm tắc đường</span>',''],
        ['roadMore','Đường rộng, đi dễ → thêm người mua xe: vài năm sau <b>tắc lại</b> = <span class="vt" data-en="induced demand">nhu cầu cảm sinh</span>',''],
        ['rural','Đường bộ vẫn cần ở ngoại ô, nông thôn, chở hàng chặng ngắn → kết hợp: metro ở đô thị, đường bộ ở vùng xa',''],
        ['toll','Ai trả? Thuế (cả xã hội) hay <span class="vt" data-en="user fees">phí sử dụng</span>: vé tàu, phí cao tốc (người dùng trả)','']],
   n5a:[['parkM2','Nội thành Hà Nội ≈ 2 m² công viên mỗi người, Singapore ≈ 8 m²: thiếu <span class="vt" data-en="green spaces">không gian xanh</span>',''],
        ['freeSquare','Không bán vé nhưng giữ <span class="vt" data-en="national identity">bản sắc dân tộc</span>, hút du khách, cho người dân chỗ gặp gỡ','a sense of community'],
        ['museumLearn','Bảo tàng, công viên: <span class="vt" data-en="public amenities">tiện ích công cộng</span>, quý nhất với người nhà chật. Ai trả? → <span class="vt" data-en="government funding">tiền tài trợ của chính phủ</span>',''],
        ['artsFund','Nghệ thuật truyền thống không sống nổi bằng vé. Phía phản đối: dựa vào <span class="vt" data-en="private sponsors">nhà tài trợ tư nhân</span>, nhu cầu thiết yếu đi trước','']],
   n5b:[['renovate','<span class="vt" data-en="renovate / restore">Cải tạo / trùng tu</span>: sửa công trình cũ, giữ <span class="vt" data-en="heritage">di sản</span>',''],
        ['newBuild','Phá đi xây mới: đắt, nhiều rác xây dựng. Hợp lý khi công trình cũ không còn an toàn',''],
        ['compareRV','Cải tạo: <b>rẻ hơn</b> · <b>bền vững hơn</b> · <b>giữ di sản</b>','preserve cultural heritage'],
        ['stadium','Sân vận động lớn thường bỏ phí sau giải; sân nhỏ trong khu dân cư phục vụ nhiều người hơn với cùng số tiền','']]};
  const ANC={taxflow:[345,150],pit:[478,70],vat:[160,190],evasion:[460,300],services:[445,240],redistribute:[505,158],soda:[360,150],
   budgetPie:[420,200],eduShare:[220,190],oppCost:[140,300],lamp:[348,140],goodsTrio:[320,240],market:[470,290],busSub:[505,272],noSmoke:[500,120],freedom:[540,70],
   build:[320,170],metroPeople:[250,150],metroCost:[460,200],road2:[320,300],road4:[320,250],roadMore:[320,260],parkM2:[165,240],freeSquare:[320,140],museumLearn:[310,200],
   renovate:[290,240],newBuild:[465,200],compareRV:[500,230],
   highTax:[345,200],prestige:[220,150],longTerm:[520,110],elderPC:[250,280],mktFail:[260,320],toolLadder:[320,240],nanny:[300,260],metroJobs:[320,200],rural:[314,160],toll:[335,240],artsFund:[320,240],stadium:[170,240]};
  const ZONE={taxflow:'tl',pit:'tl',vat:'tr',evasion:'tl',services:'tl',redistribute:'tl',soda:'tl',budgetPie:'tl',eduShare:'tr',oppCost:'tr',lamp:'tl',goodsTrio:'tc',market:'bl',
   busSub:'tl',noSmoke:'tl',freedom:'tl',build:'tl',metroPeople:'tl',metroCost:'tl',road2:'tl',road4:'tc',roadMore:'tc',parkM2:'tc',freeSquare:'tc',museumLearn:'tr',renovate:'tl',newBuild:'tl',compareRV:'tl',
   highTax:'tl',prestige:'tr',longTerm:'tl',elderPC:'tc',mktFail:'tr',toolLadder:'tl',nanny:'tl',metroJobs:'tl',rural:'tr',toll:'tr',artsFund:'tc',stadium:'tr'};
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
   metroPeople:[['metro2',62,58,'Tuyến metro đầu tiên','Tuyến Cát Linh – Hà Đông chạy từ 11/2021. Năm 2025 chở hơn 13,6 triệu lượt khách; khảo sát cho thấy khoảng 60% đã bỏ xe máy để đi tàu.']],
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
const SAMP={"A": ["Traffic congestion has become a daily problem in many large cities. Some people believe that governments should spend money on rail lines, such as train and subway networks, while others argue that building more and wider roads is a better way to <span class=\"vb\">ease traffic congestion</span>. In my opinion, although wider roads bring quick relief, rail lines are the better <span class=\"vb\">long-term investment</span>.", "<span class=\"cp\"><b>Admittedly,</b> wider roads can be built quickly and cheaply. This speed and low cost allow governments to reduce congestion within a few years without spending as much <span class=\"vb\">taxpayers' money</span> as a rail line requires.</span> <span class=\"rp\"><b>However,</b> this relief rarely lasts, <b>because</b> wider roads also make driving faster and more convenient. Faster, more convenient driving encourages more people to buy motorbikes and cars and to use them more often. These extra vehicles soon fill the new lanes, <b>so</b> within a few years the wider roads are as congested as before. Such a quick return of congestion means that the money spent on wider roads buys only temporary relief, a pattern known as <span class=\"vb\">induced demand</span>.</span>", "Rail lines, <b>by contrast,</b> reduce congestion at its source, <b>because</b> they move large numbers of people without using road space. Such efficiency makes rail lines highly <span class=\"vb\">cost-effective</span>: a single train carries around a thousand passengers, <b>so</b> every dong of public money moves far more people than it would on a new road. Many of these passengers are <span class=\"vb\">commuters</span> who used to ride motorbikes: on Hanoi's Cat Linh – Ha Dong line, <b>for example,</b> around 60% of passengers say they have given up their motorbikes to take the train. Fewer motorbikes on the roads mean faster journeys and cleaner air for everyone, including those who still drive. Faster journeys <b>also</b> widen the area in which people can work and shop, <b>so</b> businesses around each station gain more customers and hire more staff. <b>As a result,</b> the money spent on a rail line keeps generating income and jobs for the whole city for decades.", "<b>In conclusion,</b> wider roads can reduce congestion quickly and cheaply, but their benefits soon disappear as the new lanes attract more vehicles. Rail lines cost more at first, yet they carry far more people for every dong spent and support jobs around their stations for decades. I <b>therefore</b> believe that governments should give priority to rail lines in large cities and build wider roads mainly in rural areas, where trains are too expensive to build."], "B": ["It is sometimes argued that people should be able to keep all the money they earn and should not have to pay any tax to the state. Although I understand why this idea appeals to many workers, I completely disagree with it, <b>because</b> tax pays for services that no individual could provide alone and gives every child a fair start in life.", "<span class=\"cp\"><b>Admittedly,</b> people who work hard often feel that every dong they earn should belong to them. This feeling is understandable, <b>since</b> very high taxes can discourage people from working harder and can push wealthy individuals to move their money abroad.</span> <span class=\"rp\"><b>However,</b> this argument is about how much tax people should pay, not about whether they should pay any at all. Paying no tax at all would leave no money for <span class=\"vb\">public goods</span> such as street lights, flood defences and rural roads. Such goods benefit everyone, but <b>because</b> a private company cannot charge each person who uses them, it has no incentive to provide them. Only <span class=\"vb\">tax revenue</span> can fill this gap, <b>so</b> even people who earn a great deal depend on the taxes they pay.</span>", "<b>More importantly,</b> tax helps to give every child a fair start in life. This fair start is funded through <span class=\"vb\">progressive taxation</span>: people with high incomes contribute more, and the money pays for free public schooling and health insurance for low-income families. Free schooling of this kind already exists in Vietnam, where students at public schools have paid no tuition fees since September 2025. Without these fees, children from poor households can stay in school longer instead of leaving early to work. A longer education gives them the skills to find better-paid jobs, <b>so</b> they are less likely to remain in poverty as adults. <b>In this way,</b> tax prevents poverty from passing from one generation to the next, which benefits the whole of society, including the people who pay the most.", "<b>In conclusion,</b> I completely disagree that people should keep all their income and pay no tax. Tax pays for public goods that private companies will not provide, and it gives children from poor families the education they need to escape poverty. The real question, <b>therefore,</b> is not whether people should pay tax but how much they should pay and how well the government spends it."], "C": ["As more and more everyday services move online, some people believe that teaching people over 65 to use computers would be a good use of government money. I agree with this view, <b>because</b> such classes cost little and help people over 65 manage their own affairs and stay safe in a digital world.", "<span class=\"cp\">Critics argue that this money would be better spent on young people, who will use new skills for far more years. Young people, they add, can teach people over 65 in their own families for free.</span> <span class=\"rp\"><b>However,</b> this free help is often unavailable, <b>because</b> many people over 65 in Vietnam live apart from their children and grandchildren, who have moved to big cities for work. Without family members nearby, these people have no one at home to teach them, <b>so</b> a public class is their only realistic option. Such classes are not expensive: a basic course at a local community centre costs far less than a new classroom or hospital ward. The <span class=\"vb\">opportunity cost</span> for young people is <b>therefore</b> small, <b>while</b> the benefit for people over 65 is immediate.</span>", "<b>More importantly,</b> many public services in Vietnam have moved online. Residence registration, <b>for instance,</b> is now done through the VNeID app, and many pensions are paid directly into bank accounts. These tools are difficult for many people over 65, who then have to rely on others or wait in long queues at government offices. This dependence could be ended by simple computer classes, which would help to <span class=\"vb\">bridge the digital divide</span> and let them manage such tasks on their own. The same skills would <b>also</b> help them keep in touch with their families and recognise online scams, which often target their age group. Fewer lonely or cheated people over 65 would mean lower spending on healthcare and on dealing with fraud later, <b>so</b> a small amount of money spent now would save the state much more in the future.", "<b>In conclusion,</b> I agree that training people over 65 to use computers is a good use of government money. The classes are cheap, they help people over 65 who live far from their families, and they allow them to use online public services safely. Such training would bring the greatest benefit if it were offered free of charge in every local community."]};
const WR={"A": {"tree": "Thân bài 2 · lập luận chính", "mg": "metro", "rebut": false, "S": [["Câu chủ đề · Tầng 1", "br", "Đường sắt giảm tắc tận gốc: chở người mà không chiếm mặt đường", "Rail lines, by contrast, reduce congestion …, because they …", "Rail lines, by contrast, reduce congestion at its source, because they move large numbers of people without using road space."], ["Tầng 2 · cơ chế", "q2", "1 tàu ≈ 1.000 người: mỗi đồng tiền công chở nhiều người hơn", "Such efficiency makes rail lines highly …: a single train …, so every dong of public money …", "Such efficiency makes rail lines highly <span class=\"vb\">cost-effective</span>: a single train carries around a thousand passengers, so every dong of public money moves far more people than it would on a new road."], ["Tầng 2 · ví dụ", "q2", "Cát Linh – Hà Đông: khoảng 60% khách đã bỏ xe máy", "Many of these passengers are … who …: on Hanoi's … line, for example, …", "Many of these passengers are <span class=\"vb\">commuters</span> who used to ride motorbikes: on Hanoi's Cat Linh – Ha Dong line, for example, around 60% of passengers say they have given up their motorbikes to take the train."], ["Tầng 3 · hệ quả", "q3", "Bớt xe máy → nhanh hơn, sạch hơn cho mọi người", "Fewer motorbikes on the roads mean … for everyone, including …", "Fewer motorbikes on the roads mean faster journeys and cleaner air for everyone, including those who still drive."], ["Tầng 3 · lan tỏa", "q3", "Đi làm xa hơn → cửa hàng quanh ga đông khách, thuê thêm người", "Faster journeys also widen …, so businesses around each station …", "Faster journeys also widen the area in which people can work and shop, so businesses around each station gain more customers and hire more staff."], ["Hệ quả bao trùm", "q3", "Tiền đầu tư sinh thu nhập, việc làm hàng chục năm", "As a result, the money spent on a rail line keeps …", "As a result, the money spent on a rail line keeps generating income and jobs for the whole city for decades."]]}, "B": {"tree": "Thân bài 1 · phản đề → phản bác", "mg": "salary", "rebut": true, "S": [["Phản đề", "ph", "Làm vất vả → thấy tiền là của mình", "Admittedly, people who … often feel that …", "Admittedly, people who work hard often feel that every dong they earn should belong to them."], ["Phản đề · lý do", "ph", "Thuế quá cao → nản làm, chuyển tiền ra nước ngoài", "This feeling is understandable, since very high taxes can … and can …", "This feeling is understandable, since very high taxes can discourage people from working harder and can push wealthy individuals to move their money abroad."], ["Phản bác · Tầng 1", "rb", "Đề hỏi \"không đóng đồng nào\", không hỏi mức thuế", "However, this argument is about …, not about …", "However, this argument is about how much tax people should pay, not about whether they should pay any at all."], ["Phản bác · Tầng 2", "rb", "Không thuế → không có tiền cho hàng hóa công", "Paying no tax at all would leave no money for … such as …", "Paying no tax at all would leave no money for <span class=\"vb\">public goods</span> such as street lights, flood defences and rural roads."], ["Phản bác · cơ chế", "rb", "Tư nhân không thu tiền từng người được → không làm", "Such goods benefit everyone, but because a private company cannot …, it has no …", "Such goods benefit everyone, but because a private company cannot charge each person who uses them, it has no incentive to provide them."], ["Phản bác · Tầng 3", "rb", "Chỉ thuế lấp được chỗ trống, cả người giàu cũng cần", "Only … can fill this gap, so even people who … depend on …", "Only <span class=\"vb\">tax revenue</span> can fill this gap, so even people who earn a great deal depend on the taxes they pay."]]}, "C": {"tree": "Thân bài 2 · lập luận chính", "mg": "oldphone", "rebut": false, "S": [["Câu chủ đề · Tầng 1", "br", "Dịch vụ công đã lên mạng", "More importantly, many … in Vietnam have moved …", "More importantly, many public services in Vietnam have moved online."], ["Tầng 2 · ví dụ", "q2", "VNeID, lương hưu qua tài khoản ngân hàng", "Residence registration, for instance, is now done through …, and many pensions …", "Residence registration, for instance, is now done through the VNeID app, and many pensions are paid directly into bank accounts."], ["Tầng 2 · cơ chế", "q2", "Khó dùng → phải nhờ người, xếp hàng", "These tools are difficult for …, who then have to …", "These tools are difficult for many people over 65, who then have to rely on others or wait in long queues at government offices."], ["Tầng 2 · giải pháp", "q2", "Lớp học ngắn → tự làm, thu hẹp khoảng cách số", "This dependence could be ended by …, which would help to … and let them …", "This dependence could be ended by simple computer classes, which would help to <span class=\"vb\">bridge the digital divide</span> and let them manage such tasks on their own."], ["Tầng 3 · hệ quả", "q3", "Giữ liên lạc với con cháu, nhận ra lừa đảo", "The same skills would also help them … and …, which …", "The same skills would also help them keep in touch with their families and recognise online scams, which often target their age group."], ["Tầng 3 · tiết kiệm", "q3", "Tốn ít bây giờ, đỡ chi y tế và xử lý lừa đảo sau này", "Fewer lonely or cheated people over 65 would mean …, so a small amount of money spent now …", "Fewer lonely or cheated people over 65 would mean lower spending on healthcare and on dealing with fraud later, so a small amount of money spent now would save the state much more in the future."]]}};
(()=>{
const WS=[['Phân tích đề','Đối tượng · Phạm vi · Dạng bài','lens'],['Brainstorm','Khung tư duy + kiến thức nền + Super Ideas','house'],['Outline','3 tầng → mái → thân bài → phản đề → tuyến tính','stairs'],['Viết bài','Từng câu theo outline, rồi đọc bài mẫu','receipt']];
/* the process, once, before the first prompt: one step per click */
const P=$('#sProc');if(P){P.innerHTML=`<div class="hdr"><h2>Từ đề đến bài: 4 bước</h2></div>
 <div class="prc">${WS.map((w,i)=>`<div class="prs" data-s="${i+1}"><span class="mg" data-mg="${w[2]}"></span><i>${i+1}</i><b>${w[0]}</b><p>${w[1]}</p></div>`).join('<span class="prar"></span>')}</div>
 <p class="prn" data-s="4">Bài mẫu cuối mỗi đề: liên kết, mạch lạc, đã chấm đạt 7.0 theo 4 tiêu chí</p>`;
 STEP.sProc=(s,n)=>{n?SFX.pop(n+1):SFX.tick()}}

/* step 1 · analyse: each click lights one part of the prompt and its card (subject · scope · question type), each with a trap */
const ANA={
 A:{en:'Some people believe <span class="pk pv">the government should spend money</span> on building <span class="pk dt">train and subway lines</span> <span class="pk pv">to reduce traffic congestion</span>. Others think that building <span class="pk dt">more and wider roads</span> is the better way to reduce traffic congestion. <span class="pk db">Discuss both views and give your opinion.</span>',
  c:[['dt','Đối tượng','train and subway lines · more and wider roads','Hai giải pháp, phải bàn cả hai. Giữ một cách gọi: rail lines / wider roads đến hết bài.','Lúc "metro", lúc "public transport", lúc "buses": lệch đối tượng, xe buýt không có trong đề.'],
     ['pv','Phạm vi','government money · reduce traffic congestion','Tiền nhà nước; mọi ý phải quay về mục tiêu giảm tắc đường.','Bàn du lịch, ô nhiễm mà không nối về tắc đường: lạc phạm vi.'],
     ['db','Dạng bài','Discuss both views · so sánh (Comparative)','Đặt hai giải pháp lên cân, nói rõ bên nào hơn và vì sao.','Mở bài nghiêng về đường sắt, kết bài lại "cả hai đều tốt": quan điểm đổi giữa mở bài và kết bài.']]},
 B:{en:'<span class="pk dt">People</span> believe that they should be able to keep <span class="pk pv">all the money they earn</span> and <span class="pk pv">should not pay tax to the state</span>. <span class="pk db">To what extent do you agree or disagree?</span>',
  c:[['dt','Đối tượng','people','Mọi người đi làm, kiếm tiền. Giữ một cách gọi: people / they đến hết bài.','Chuyển sang "the rich", "businesses" là chỉ bàn một nhóm: bỏ sót phần lớn đối tượng.'],
     ['pv','Phạm vi','all the money · not pay tax','Nhận định tuyệt đối: giữ toàn bộ tiền, không đóng đồng thuế nào.','Bàn "thuế nên thấp hơn" là lạc phạm vi: đề không hỏi mức thuế.'],
     ['db','Dạng bài','To what extent · tuyệt đối (Extreme)','Đánh vào chữ "all" và "not pay": chỉ cần chứng minh xã hội cần thuế.','Mở bài "disagree", thân bài lại khen bỏ thuế: quan điểm lung lay.']]},
 C:{en:'Training <span class="pk dt">65-year-olds</span> to use <span class="pk pv">computers</span> would be a good use of <span class="pk pv">government money</span>. <span class="pk db">To what extent do you agree or disagree?</span>',
  c:[['dt','Đối tượng','65-year-olds','Người từ 65 tuổi. Giữ một cách gọi: people over 65 đến hết bài.','Đổi qua lại elderly, old people, citizens: người đọc không chắc vẫn là một nhóm.'],
     ['pv','Phạm vi','computers · government money','Kỹ năng máy tính, và tiền là tiền nhà nước: phải bàn cả lợi ích lẫn chi phí.','Chỉ khen "công nghệ tốt cho người già", quên "tiền nhà nước": sót nửa đề.'],
     ['db','Dạng bài','To what extent · nhiều khía cạnh (Multifaceted)','Ba thành phần: người 65+, máy tính, tiền nhà nước. Nêu mức đồng ý và giữ đến cuối bài.','Mở bài "agree", kết bài "partly agree": quan điểm đổi giữa mở bài và kết bài.']]}};
$$('.slide.pana').forEach(s=>{const D=ANA[s.dataset.w];s.dataset.steps=3;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="wana"><div class="wapr"><p>${D.en}</p></div>
   <div class="acs">${D.c.map((c,i)=>`<div class="ac ${c[0]}" data-s="${i+1}"><span class="lab">${c[1]}</span><b>${c[2]}</b><p>${c[3]}</p><p class="atr"><em>Bẫy</em>${c[4]}</p></div>`).join('')}</div></div>`;
  STEP[s.id]=(s,n)=>{['dt','pv','db'].forEach((k,i)=>s.classList.toggle('h'+k,n===i+1));n?SFX.pop(n+2):SFX.tick()}});

/* step 3 · outline: roof (opinion) → body roles → topic points → counter-argument → linear order (bricks that do not fit are crossed out) */
const OUT={
 A:{roof:'Ưu tiên đường sắt; đường bộ cho vùng tàu chưa tới',end:'Đường rộng: nhanh, rẻ nhưng tạm thời · Đường sắt: đắt nhưng chở nhiều, sinh việc làm → ưu tiên đường sắt; đường bộ cho nông thôn',
  b1:{pt:'Đường rộng: nhanh, rẻ → nhưng chỉ giảm tắc tạm thời',cp:['Xây nhanh, rẻ','Tốn ít tiền thuế hơn'],rp:['Đường rộng → lái xe tiện hơn','Thêm người mua xe, đi nhiều hơn','Xe mới lấp đầy làn mới','Tiền chỉ mua được cái tạm thời']},
  b2:{pt:'Đường sắt giảm tắc tận gốc',ch:['Chở người, không chiếm đường','1 tàu ≈ 1.000 người','≈ 60% khách bỏ xe máy','Nhanh hơn, sạch hơn cho mọi người','Cửa hàng quanh ga đông khách','Thu nhập, việc làm hàng chục năm'],cut:[['Tư nhân làm đường, thu phí','ngoài trọng tâm: đề hỏi cách giảm tắc'],['Đường bộ cần ở nông thôn','chuyển xuống kết bài']]}},
 B:{roof:'Không đồng ý: cần thuế; câu hỏi là đóng bao nhiêu, chi ra sao',end:'Thuế trả cho hàng hóa công, cho trẻ nghèo cơ hội học → không đồng ý; câu hỏi đúng: đóng bao nhiêu, chi ra sao',
  b1:{pt:'Muốn giữ tiền là dễ hiểu, nhưng đề hỏi "không đóng đồng nào"',cp:['Làm vất vả → tiền là của mình','Thuế quá cao → nản làm'],rp:['Đó là chuyện mức thuế, không phải bỏ thuế','Không thuế → không có hàng hóa công','Tư nhân không thu tiền từng người được','Chỉ thuế lấp được chỗ trống']},
  b2:{pt:'Thuế cho mọi trẻ em một khởi đầu công bằng',ch:['Thuế lũy tiến: thu nhập cao đóng nhiều','Miễn học phí từ 9/2025','Trẻ nhà nghèo học lâu hơn','Có kỹ năng → việc lương cao','Nghèo không truyền sang đời sau'],cut:[['Tự trả trường tư, viện tư','trùng ý "không thuế thì không có dịch vụ"'],['Người giàu giữ được nhiều nhất','chỉ một nhóm, ngoài đối tượng "people"']]}},
 C:{roof:'Đồng ý: chi phí nhỏ, lợi ngay, đỡ chi sau này',end:'Chi phí nhỏ, giúp người sống xa con cháu, dùng dịch vụ công an toàn → đồng ý; lớp miễn phí ở mọi địa phương',
  b1:{pt:'Hai lý do phản đối đều yếu',cp:['Tiền nên cho người trẻ','Con cháu dạy miễn phí'],rp:['Nhiều người sống xa con cháu','Không có ai ở nhà để dạy','Lớp ở nhà văn hóa: rẻ','Chi phí cơ hội nhỏ, lợi ngay']},
  b2:{pt:'Dịch vụ công đã lên mạng',ch:['Dịch vụ công lên mạng','VNeID, lương hưu qua tài khoản','Khó dùng → nhờ người, xếp hàng','Lớp học → tự làm được','Giữ liên lạc, nhận ra lừa đảo','Đỡ chi y tế, xử lý lừa đảo sau này'],cut:[['Ngân hàng, nhà mạng dạy','chỉ dạy ứng dụng của họ'],['Người trẻ dùng kỹ năng lâu hơn','đã nằm trong phản đề']]}}};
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

/* step 3 · dig each point three tiers deep: claim → mechanism (a Super Idea's chain, in the prompt's own example) → consequence */
const TIER={
 A:{b1:[['Đường rộng: lái xe dễ hơn → chỉ giảm tắc tạm thời',0,'WHY?'],['Lái xe tiện → thêm người mua xe → xe mới lấp đầy làn mới',3,'HOW?'],['Tiền thuế chỉ mua được vài năm thông xe (induced demand)',1,'AT WHAT COST?']],
    b2:[['Đường sắt giảm tắc tận gốc: chở người, không chiếm đường',0,'WHY?'],['1 tàu ≈ 1.000 người → mỗi đồng chở nhiều người hơn; ≈ 60% khách Cát Linh bỏ xe máy',1,'HOW?'],['Đi nhanh hơn → cửa hàng quanh ga đông khách, thuê thêm người → thu nhập, việc làm hàng chục năm',2,'SO WHAT?']]},
 B:{b1:[['Đề hỏi bỏ hẳn thuế, không hỏi mức thuế',0,'UNDER WHAT CONDITIONS?'],['Không thuế → không có hàng hóa công; tư nhân không thu tiền từng người được nên không làm',6,'HOW?'],['Chỉ thuế lấp được chỗ trống: cả người thu nhập cao cũng cần',6,'FOR WHOM?']],
    b2:[['Thuế cho mọi trẻ em một khởi đầu công bằng',0,'WHY?'],['Thuế lũy tiến → miễn học phí, bảo hiểm y tế cho hộ nghèo → trẻ học lâu hơn',4,'HOW?'],['Có kỹ năng → việc lương cao → nghèo không truyền sang đời sau',4,'SO WHAT?']]},
 C:{b1:[['Con cháu thường không ở gần để dạy',0,'UNDER WHAT CONDITIONS?'],['Không ai ở nhà dạy → lớp công là cách duy nhất; lớp ở nhà văn hóa rẻ',1,'AT WHAT COST?'],['Chi phí cơ hội cho người trẻ nhỏ, lợi cho người trên 65 đến ngay',1,'FOR WHOM?']],
    b2:[['Dịch vụ công đã lên mạng',0,'WHY?'],['VNeID khó dùng → nhờ người, xếp hàng → lớp học giúp tự làm, thu hẹp khoảng cách số',4,'HOW?'],['Giữ liên lạc, nhận ra lừa đảo → đỡ chi y tế, xử lý lừa đảo sau này',5,'SO WHAT?']]}};
const TN=[['Tầng 1','Nhận định'],['Tầng 2','Cơ chế'],['Tầng 3','Hệ quả']];
$$('.slide.ptier').forEach(s=>{const D=TIER[s.dataset.w];s.dataset.steps=7;
  const cell=(c,k)=>`<div class="ptc" data-s="${k}"><p>${c[0]}</p><div class="ptm">${c[1]?sic(c[1]):'<span class="ptn">chưa có cơ chế</span>'}<span class="ptq">${c[2]}</span></div></div>`;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="ptg"><span></span><b class="ptgh">Thân bài 1 · phản bác</b><b class="ptgh">Thân bài 2 · lập luận chính</b>
   ${TN.map((t,i)=>`<span class="ptl t${i+1}"><i>${t[0]}</i>${t[1]}</span>${cell(D.b1[i],i+1)}${cell(D.b2[i],i+4)}`).join('')}</div>
  <p class="frs" data-s="7">Khi viết: tầng 2 là <b>chuỗi của Super Idea</b>, kể bằng ví dụ của đề; không gọi tên nguyên lý</p>`;
  STEP[s.id]=(s,n)=>{n===7?SFX.chime():n?SFX.pop((n-1)%3+2):SFX.tick()}});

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
const SSI={A:[[],[3,1],[1,2],[]],B:[[],[3,6],[4],[]],C:[[],[1],[4,5],[]]};
$$('.slide.psam').forEach(s=>{const E=SAMP[s.dataset.w];s.dataset.steps=4;
  const wc=E.map(p=>p.replace(/<[^>]+>/g,'')).join(' ').split(/\s+/).filter(Boolean).length;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2><span class="wc">${wc} words · band 7.0</span></div>
  <div class="essay">${E.map((p,i)=>`<div class="ep" data-s="${i+1}"><span class="etag ${TAG[i][0]}">${TAG[i][1]}</span>${SSI[s.dataset.w][i].map(k=>sic(k)).join('')}<p>${p}</p></div>`).join('')}</div>`;
  STEP[s.id]=(s,n)=>{n===4?SFX.chime():n?SFX.pop(n+1):SFX.tick()}});

/* step bar last: the builders above rewrite each slide's header */
$$('[data-ws]').forEach(s=>{const k=+s.dataset.ws,h=$('.hdr',s);if(!h)return;
  h.insertAdjacentHTML('beforeend',`<div class="wsb">${WS.map((w,i)=>`<span class="${i+1===k?'cur':i+1<k?'dn':''}"><i>${i+1}</i>${w[0]}</span>`).join('')}</div>`)});
['w1','w2','w3'].forEach(id=>{const d=$('#'+id);if(d)d.insertAdjacentHTML('beforeend',`<div class="wsb dk">${WS.map((w,i)=>`<span><i>${i+1}</i>${w[0]}</span>`).join('')}</div>`)});
})();

(()=>{const F=$('#sFrame');if(F){F.innerHTML=`<div class="hdr"><h2>Ngân sách có hạn: chi cho A là bớt cho B</h2></div>
 <div class="frw">${FQ.map((q,i)=>`<div class="frc" data-s="${i+1}"><span class="mg" data-mg="${q[0]}"></span><i>${fqn[i]}</i><b>${q[1]}</b><p>${q[2]}</p><p class="frf"><em>Hỏi tiếp</em>${q[3]}</p></div>`).join('')}</div>
 <div class="frn" data-s="4"><span><i>1</i>Trả lời cho từng phía của đề</span><span><i>2</i>Hỏi tiếp ít nhất một lần</span><span><i>3</i>Gọi tên nguyên lý cho mỗi ý thô</span></div>`;
 STEP.sFrame=(s,n)=>{n===4?SFX.chime():n?SFX.pop(n+1):SFX.tick()}}
 /* worked example with its path: question → answer → follow-up → raw idea → Super Idea */
 const PATH=[['①','Ai hưởng lợi từ bảo tàng?','Người xem','Còn ai nữa?','Du khách đến; nhà hàng, khách sạn quanh đó có khách',2],
  ['①','Nếu nhà nước không xây, ai còn được xem?','Chỉ người có tiền','Bảo tàng tư thì sao?','Chỉ người mua được vé bảo tàng tư nhân',4],
  ['②','Ai trả tiền?','Người nộp thuế','Tiền có hạn thì sao?','Mỗi đồng cho bảo tàng là bớt một đồng cho bệnh viện',1],
  ['③','Tư nhân có làm được không?','Nghệ thuật: có nhà tài trợ','Còn bệnh viện cho người nghèo?','Không ai làm vì không có lãi',6]];
 const P=$('#sPath');if(P){P.innerHTML=`<div class="hdr"><h2>Ví dụ: chi tiền cho bảo tàng hay cho y tế?</h2></div>
 <div class="pth"><div class="pthh"><span>Khung</span><span>Câu hỏi</span><span>Trả lời</span><span>Hỏi tiếp</span><span>Ý thô</span><span>Super Idea</span></div>
 ${PATH.map((r,i)=>`<div class="pthr" data-s="${i+1}"><i>${r[0]}</i><b>${r[1]}</b><span class="pa">${r[2]}</span><span class="pf">${r[3]}</span><span class="pi">${r[4]}</span>${sic(r[5])}</div>`).join('')}</div>
 <p class="frs" data-s="5">3 câu hỏi → <b>4 Super Ideas</b>, có ý cho cả hai phía</p>`;
 STEP.sPath=(s,n)=>{n===5?SFX.chime():n?SFX.pop(n+1):SFX.tick()}}
 /* what a Super Idea is: a chain that explains many prompts; in the essay we write the mechanism, not its name */
 const Q=$('#sSI');if(Q){const c=SI[0];Q.innerHTML=`<div class="hdr"><h2>Super Idea: một chuỗi lập luận dùng cho nhiều đề</h2></div>
 <div class="one sio">
  <div data-o="1"><span class="lab">Super Idea 1 · ${c[0]}</span><div class="sich">${c[2].map((x,i)=>`${i?'<span class="sar"></span>':''}<span class="sib" style="animation-delay:${i*.25}s">${x}</span>`).join('')}</div>
   <p class="mid">Mỗi mũi tên là một câu "vì sao". Chuỗi này giải thích được rất nhiều đề, không chỉ đề bảo tàng.</p></div>
  <div data-o="2"><span class="lab">Dùng cho những đề nào?</span><div class="sitp">${c[3].split(' · ').map(t=>`<span>${t}</span>`).join('')}</div>
   <div class="si6">${SI.map((x,i)=>sic(i+1,1)).join('')}</div><p class="mid">6 Super Ideas của chuyên đề này. Một ý dùng được cho cả <b>hai phía</b>: ủng hộ chi, hay phản đối chi.</p></div>
  <div data-o="3"><span class="lab">Khi viết: không gọi tên nguyên lý, viết cơ chế bằng ví dụ của đề</span>
   <p class="sibad">✗ This is an opportunity cost.</p><p class="sigood">✓ Every dong spent on a museum is a dong not spent on a hospital.</p></div>
 </div>`;
 STEP.sSI=(s,n)=>{n?SFX.pop(n+2):SFX.tick()}}})();

/* ================= each knowledge area: opening questions first (the class answers from everyday life), then teaching, vocabulary, summary table ================= */
const QM={
 1:[['Trên đường từ nhà đến trường, em thấy công trình nào do nhà nước xây? Ai đã trả tiền cho chúng?','taxflow'],['Xem một hóa đơn mua hàng: dòng VAT là gì? Vậy em đã từng nộp thuế chưa?','receipt'],['Vì sao thuốc lá bị đánh thuế cao mà rau thì không?','nosmoke'],['Không có thuế thì người nghèo đi học, khám bệnh bằng tiền nào?','school']],
 2:[['Số tiền xây một tượng đài lớn có thể dùng làm gì khác?','statue'],['Nếu đèn đường do một công ty tư nhân làm, họ sẽ thu tiền của ai?','lamp'],['Nhà nước nên chi tiền dạy người 65 tuổi dùng máy tính, hay dồn tiền đó cho học sinh?','oldphone']],
 3:[['Cấm hút thuốc nơi công cộng có xâm phạm tự do cá nhân không? Cấm ăn đồ ngọt thì sao?','nosmoke'],['Vì sao xe buýt được trợ giá mà taxi thì không?','bus'],['Việc gì tư nhân làm tốt hơn nhà nước, việc gì thì ngược lại?','private']],
 4:[['Hà Nội đã mở rộng nhiều tuyến đường (Lĩnh Nam, La Thành). Sau vài năm, những tuyến đó có hết tắc không?','road'],['Đường rộng hơn thì có thêm xe hay bớt xe?','who'],['Nếu em là thị trưởng, em chọn xây metro hay mở rộng đường? Ai được lợi, ai chịu thiệt?','metro']],
 5:[['Một bức tượng, quảng trường hay bảo tàng không bán vé thì mang lại lợi ích gì?','museum'],['Tìm một công trình cũ được trùng tu và một công trình bị phá để xây mới. Cách nào đúng hơn?','statue'],['Một sân vận động lớn xây cho một giải đấu quốc tế sẽ được dùng thế nào sau giải?','balance']]};
$$('.slide.qslide').forEach(s=>{const L=QM[s.dataset.m];s.dataset.steps=L.length;
  s.innerHTML=`<div class="hdr"><h2>Câu hỏi mở đầu</h2><div class="timer sm2" data-sec="120" data-label="Cả lớp"></div></div>
  <div class="qgr q${L.length}">${L.map((q,i)=>`<div class="qc" data-s="${i+1}"><span class="mg" data-mg="${q[1]}"></span><i>${i+1}</i><p>${q[0]}</p></div>`).join('')}</div>`;
  STEP[s.id]=(s,n)=>{n?SFX.pop(n+1):SFX.tick()}});

/* summary after each area: knowledge → which frame question finds it → Super Idea → the English idea to use in writing */
const SUM={
 1:[['Thuế trả cho dịch vụ công: trường, viện, đường',2,[6],'Taxes pay for public services such as schools, hospitals and roads, which every citizen relies on.'],
    ['Thuế lũy tiến: thu nhập cao đóng thuế suất cao hơn',1,[4],'Progressive taxation means the rich contribute more, so that poorer families can still access free education and healthcare.'],
    ['Thuế đổi hành vi: thuốc lá, nước ngọt (Anh, 2018)',1,[3,5],'A tax on cigarettes or sugary drinks discourages unhealthy habits and raises money for the health system at the same time.'],
    ['Nếu không có thuế',1,[4],'Without taxes, only people who could afford them would have access to basic services, which would widen the gap between rich and poor.'],
    ['Phản biện: thuế quá cao',2,[3],'Very high taxes may discourage people from working harder and push wealthy individuals and companies to move their money abroad.']],
 2:[['Chi phí cơ hội: tượng đài hay bệnh viện',2,[1],'Every budget is limited, so money spent on prestige projects such as statues or stadiums is money not spent on hospitals or schools.'],
    ['Hàng hóa công: đèn đường, đê, đường nông thôn',3,[6],'Taxes pay for public goods that private companies have no incentive to provide, such as street lighting, rural roads and national defence.'],
    ['Đầu tư dài hạn: giáo dục, metro, khoa học',1,[2],'Spending on education and research is a long-term investment, because its benefits last for decades.'],
    ['Người 65 tuổi học máy tính',1,[4,5],'Teaching older people basic computer skills is a cost-effective way to help them use online services and stay in touch with their families.']],
 3:[['Phản biện: tự do cá nhân',1,[],'Too much state intervention restricts personal freedom; adults should make their own choices as long as they do not harm others.'],
    ['Khi nào cần luật: hành vi hại người khác',1,[6],'When one person\'s behaviour harms others, as with smoking in public places, a legal ban is justified.'],
    ['Vai trò của tư nhân: cạnh tranh, nhà nước điều tiết',3,[6],'Private companies may run some services more efficiently because competition pushes them to cut costs; the government\'s role is to regulate, not to run everything.'],
    ['Trợ giá xe buýt, tàu',2,[3],'Subsidising buses and trains makes public transport cheaper than private vehicles, which encourages people to change their habits.'],
    ['Giáo dục trước, cấm sau',2,[5],'Educating people about health costs far less than treating the diseases caused by unhealthy lifestyles.']],
 4:[['Metro là đầu tư dài hạn',1,[1],'A metro line is expensive to build, but it serves millions of passengers for decades and reduces congestion and air pollution.'],
    ['Quanh ga: việc làm, cửa hàng đông khách',1,[2],'Building a metro line creates jobs, and once trains run, shops and services around each station gain more customers.'],
    ['Đường rộng kéo thêm xe (nhu cầu cảm sinh)',1,[3],'Building wider roads often encourages more people to buy private vehicles, so congestion soon returns.'],
    ['Đường bộ vẫn cần ở vùng xa',3,[1],'Roads remain essential in rural areas and for transporting goods, where railways are too expensive to build.'],
    ['Người dùng trả: phí cao tốc, vé tàu',2,[3],'Charging tolls makes the people who use a road pay for it, rather than every taxpayer.']],
 5:[['Bảo tàng, công viên: bản sắc, du lịch, chỗ gặp gỡ',1,[2,4],'Museums, public art and parks strengthen national identity, attract tourists and give residents free places to relax and meet.'],
    ['Cải tạo thay vì xây mới',2,[1],'Renovating existing buildings is usually cheaper and more sustainable than building new ones, and it preserves a city\'s heritage.'],
    ['Thể thao cộng đồng thay vì sân lớn',1,[1,5],'Small local sports facilities serve far more people every day than a huge stadium used only for a few events a year.'],
    ['Phản biện về nghệ thuật',2,[1],'Public art may be valuable, but when hospitals are overcrowded, spending millions on a sculpture is hard to justify.'],
    ['Nghệ thuật truyền thống không sống nổi bằng vé',3,[6],'Many traditional art forms cannot survive on ticket sales alone, so without government funding they may disappear.']]};
$$('.slide.sumt').forEach(s=>{const L=SUM[s.dataset.m];s.dataset.steps=L.length;
  s.innerHTML=`<div class="hdr"><h2>Bảng tổng hợp</h2></div>
  <div class="smt"><div class="smh"><span>Kiến thức nền</span><span>Khung</span><span>Super Idea</span><span>Ý dùng trong bài viết</span></div>
  ${L.map((r,i)=>`<div class="smr" data-s="${i+1}"><b>${r[0]}</b><i title="${esc(FQ[r[1]-1][1])}">${fqn[r[1]-1]}</i><span class="smsi">${r[2].length?r[2].map(k=>sic(k)).join(''):'<em>phản biện</em>'}</span><p>${r[3]}</p></div>`).join('')}</div>`;
  STEP[s.id]=(s,n)=>{n===L.length?SFX.chime():n?SFX.pop(n+1):SFX.tick()}});

/* ================= from the council to the essay: one counter-argument turn → 2–3 sentences ================= */
(()=>{const D=$('#sDeb');if(!D)return;
 D.innerHTML=`<div class="hdr"><h2>Từ phiên họp sang bài viết</h2></div>
 <div class="dbst">${['Nêu lập luận','Thừa nhận ý ngược lại','Đáp lại'].map((t,i)=>`<span data-k="${i+1}"><i>${i+1}</i>${t}</span>`).join('<b class="dbar"></b>')}</div>
 <div class="one dbo">
  <div data-o="1"><span class="lab">Một lượt trong phiên họp</span>
   <div class="dbt"><p class="dba"><em>Sở Tài chính · lập luận</em>Ngân sách có hạn; metro chở hàng nghìn người mỗi giờ, phục vụ hàng chục năm.</p>
   <p class="dbb"><em>Giám đốc bệnh viện · phản biện</em>Metro mất nhiều năm mới chạy, còn người bệnh cần được chữa ngay bây giờ.</p>
   <p class="dbc"><em>Sở Tài chính · đáp lại</em>Chính vì metro lâu mới xong nên phải bắt đầu sớm; bệnh viện có thể nâng cấp dần bằng ngân sách hằng năm.</p></div></div>
  <div data-o="2"><span class="lab">4 mẫu câu phản biện</span><div class="dbm">
   <p><b>Critics may argue that</b> … ; <b>however,</b> …</p><p><b>Admittedly,</b> … . <b>Nevertheless,</b> …</p>
   <p><b>While it is true that</b> …, <b>this overlooks the fact that</b> …</p><p><b>This argument only holds if</b> …</p></div></div>
  <div data-o="3"><span class="lab">Câu mẫu</span><p class="dbx"><span class="dbb2"><b>Critics may argue that</b> a metro line takes years to build while patients need treatment now.</span> <span class="dbc2"><b>However,</b> this is precisely why construction should begin as early as possible: hospitals can be upgraded gradually through annual budgets, whereas a transport network cannot be built overnight.</span></p></div>
  <div data-o="4"><span class="lab">Đến lượt em · 2–3 câu</span><p class="mid">Chọn một lượt <b>Bị phản biện → Đáp lại</b> khác trong biên bản phiên họp, viết bằng một trong 4 mẫu câu.</p><div class="wbox dbw" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div></div>
 </div>`;
 STEP.sDeb=(s,n)=>{$$('.dbst span',s).forEach(x=>{const k=+x.dataset.k;x.classList.toggle('on',n===1||n===3)});n===3?SFX.chime():n?SFX.pop(n+1):SFX.tick()}})();

/* ================= the class derives the Super Ideas: example given → why (A → B → C) → name → other prompts ================= */
(()=>{const S2=$('#sSuper');if(!S2)return;
 const R=[['Tiền xây một tượng đài lớn có thể xây trạm y tế (mảng 2)',1],['Xây metro tạo việc làm; khi tàu chạy, cửa hàng quanh ga đông khách (mảng 4)',2],['Anh đánh thuế đồ uống có đường, các hãng giảm lượng đường (mảng 1)',3],
  ['Miễn học phí giúp học sinh nghèo học tiếp và thoát nghèo (mảng 1)',4],['Giáo dục sức khỏe tốn ít tiền hơn chữa bệnh do lối sống (mảng 3)',5],['Doanh nghiệp xả thải để giảm chi phí khi không có luật môi trường (mảng 3)',6]];
 S2.dataset.steps=R.length*3;
 S2.innerHTML=`<div class="hdr"><h2>Tự chốt Super Ideas</h2><div class="timer sm2" data-sec="300" data-label="Nhóm"></div></div>
 <div class="spst"><span><i>1</i>Chọn ví dụ</span><span><i>2</i>Hỏi vì sao: A → B → C</span><span><i>3</i>Còn đúng ở đâu? ≥ 2 chủ đề → đặt tên</span></div>
 <div class="sut"><div class="suh"><span>Kiến thức nền (ví dụ)</span><span>Vì sao? (A → B → C)</span><span>Super Idea</span><span>Dùng cho đề nào khác?</span></div>
 ${R.map((r,i)=>{const c=SI[r[1]-1];return `<div class="sur"><b>${r[0]}</b><span class="suc" data-s="${i*3+1}">${c[2].join(' → ')}</span><span data-s="${i*3+2}">${sic(r[1],1)}</span><span class="sut2" data-s="${i*3+3}">${c[3]}</span></div>`}).join('')}</div>`;
 STEP.sSuper=(s,n)=>{n&&n%3===0?SFX.ding():n?SFX.pop(n%3+2):SFX.tick()}})();

/* ================= three tiers: claim → mechanism (the Super Idea's chain) → consequence ================= */
(()=>{const T=$('#sTier');if(!T)return;
 const TI=[['Tầng 1','Nhận diện lợi ích','Education helps people find better jobs.','Mới nêu nhận định, chưa giải thích cơ chế.'],
  ['Tầng 2','Giải thích cơ chế','Education equips individuals with specialised knowledge and practical skills, making them more competitive in the labour market.','Cơ chế = chuỗi lập luận của Super Idea.'],
  ['Tầng 3','Mở rộng hệ quả','Improved employability enables individuals to achieve financial independence and upward social mobility, while a more highly skilled workforce contributes to national productivity and economic competitiveness.','Hệ quả sâu xa: cho cá nhân, rồi cho cả xã hội.']];
 const Q6=[['WHY?','Tại sao điều này xảy ra?'],['HOW?','Nó diễn ra qua cơ chế nào?'],['SO WHAT?','Nó dẫn tới hệ quả sâu xa gì?'],['FOR WHOM?','Ai hưởng lợi, ai chịu bất lợi?'],['UNDER WHAT CONDITIONS?','Điều này đúng trong điều kiện nào?'],['AT WHAT COST?','Để có lợi ích đó, xã hội phải đánh đổi gì?']];
 T.innerHTML=`<div class="hdr"><h2>Tư duy ba tầng: đào sâu một ý</h2></div>
 <div class="tir"><div class="tist">${TI.map((t,i)=>`<div class="tis t${i+1}" data-s="${i+1}"><span class="tin">${t[0]}</span><div><b>${t[1]}</b><p class="tie">${t[2]}</p><p class="tiv">${t[3]}</p></div></div>`).join('')}</div>
  <div class="tiq" data-s="4"><span class="lab">6 câu hỏi để tự đào sâu</span>${Q6.map(q=>`<p><b>${q[0]}</b>${q[1]}</p>`).join('')}</div></div>
 <p class="frs" data-s="5">Mỗi luận điểm đi đủ <b>3 tầng</b> · tầng 2 = <b>chuỗi của Super Idea</b>, kể bằng ví dụ của đề</p>`;
 STEP.sTier=(s,n)=>{n===5?SFX.chime():n?SFX.pop(n+1):SFX.tick()}})();

/* ================= practice prompts and homework ================= */
(()=>{const P=$('#sPrac');if(P){const L=[['People believe that they should be able to keep all the money they earn and should not pay tax to the state. To what extent do you agree or disagree?','Extreme',[4,6,3]],
  ['Money should be spent on creating new public buildings such as museums or town halls rather than renovating the existing ones. To what extent do you agree or disagree?','Comparative',[1,5]],
  ['Many people think that it is important for the government to pay for large pieces of art such as sculptures to be displayed in public. To what extent do you agree or disagree?','Multifaceted',[1,2,6]],
  ['It is important for all towns and cities to have large public outdoor places like squares and parks. To what extent do you agree or disagree?','Multifaceted',[4,5,2]],
  ['Training 65-year-olds to use computers would be a good use of government money. To what extent do you agree or disagree?','Multifaceted',[4,5,1]]];
 P.innerHTML=`<div class="hdr"><h2>Đề luyện tập</h2></div><div class="prl">${L.map((x,i)=>`<div class="prq" data-s="${i+1}"><i>${i+1}</i><p>${x[0]}</p><div class="prm"><span class="prt">${x[1]}</span>${x[2].map(k=>sic(k)).join('')}</div></div>`).join('')}</div>`;
 STEP.sPrac=(s,n)=>{n?SFX.pop(n+1):SFX.tick()}}
 const H=$('#sHW');if(H){H.innerHTML=`<div class="hdr"><h2>Bài tập sau buổi học</h2></div>
 <div class="hwg"><div class="hwl">
  <div class="hwi" data-s="1"><span class="mg" data-mg="balance"></span><div><b>Hội đồng thành phố: chia 100 tỷ đồng</b><p>4 hạng mục: metro, bệnh viện, tượng đài, công viên. Viết 3–4 câu giải thích, có dùng <i>opportunity cost</i>.</p></div></div>
  <div class="hwi" data-s="2"><span class="mg" data-mg="salary"></span><div><b>Tranh luận ngắn</b><p>"Người dân nên được giữ toàn bộ số tiền mình kiếm được." Mỗi phe ít nhất 2 lý do.</p></div></div>
  <div class="hwi" data-s="4"><span class="mg" data-mg="receipt"></span><div><b>Một đoạn thân bài</b><p>Đề luyện tập 1 hoặc 2, dùng ít nhất 5 cụm trong phần từ vựng, đi đủ 3 tầng.</p></div></div></div>
  <div class="hwp" data-s="3"><span class="lab">Phiếu thu hoạch</span>
   <div class="hwr"><b>Dữ kiện</b><p>3 thông tin hoặc số liệu, mỗi thông tin ghi rõ nguồn</p></div>
   <div class="hwr"><b>Ý tưởng</b><p>2 ý viết bằng tiếng Anh, mỗi ý có lý do và ví dụ</p></div>
   <div class="hwr"><b>Từ vựng</b><p>5 cụm từ mới kèm collocation, đặt câu với ít nhất 2 cụm</p></div>
   <div class="hwr"><b>Câu hỏi mở</b><p>1 câu hỏi em vẫn chưa trả lời được, để thảo luận trên lớp</p></div></div></div>`;
 STEP.sHW=(s,n)=>{n?SFX.pop(n+1):SFX.tick()}}})();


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
const EDSEL='.fml b,.fml span,.fmax b,.fmq li,.fbk span,.fmr,.fmend,.tfask p,.tfsrc,.tcore,.cbf span,.stp b,.stp p,.chn p,h1,h2,p,li,.lab,.ax b,.kh,.mc,.mq,.ft b,.rt b,.tcard b,.use b,figcaption,.lt b,.idv,.idk span,.leaf>span,.tpill,.brp,.troot2 b,.troot2 span,.fru b,.mq2,.dv,.dn2,.chot p,.ffl span,.froof b,.bk span,.bq,.ra,.bprompt p,.asrc,.av,.rwhy p,.spk .dv,.mq2,.essay p,.rbx p,.ac b,.ac p,.ocn,.ocp span,.orp span,.wopt,.orow p,.bkn li,.prs b,.prs p,.frc b,.frc p,.frn span,.pthr b,.pthr .pa,.pthr .pf,.pthr .pi,.qc p,.smr b,.smr p,.dbt p,.dbm p,.dbx,.sur b,.tis b,.tis p,.tiq p,.prq p,.hwi b,.hwi p,.hwr p,.ptc p,.frs,.sibad,.sigood';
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
