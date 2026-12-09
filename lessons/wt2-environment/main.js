(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const slides=$$('.slide');let cur=0;
const editing=()=>document.body.classList.contains('editing');

/* ================= lesson data ================= */
/* Vocab Bank (Chuyên đề 3 · Môi trường & trách nhiệm): "Từ vựng trọng tâm" of the six areas */
const VG={m1:['Khí hậu & ô nhiễm','#2B8A3E'],m2:['Rác & nhựa','#C25E0C'],m3:['Năng lượng','#1F5FD6'],m4:['Trách nhiệm','#8E3FB0'],m5:['Động vật','#0E7490'],m6:['Cộng đồng','#B42318']};
const V=[
 ['m1','climate change','biến đổi khí hậu','tackle climate change'],
 ['m1','carbon emissions','khí thải carbon','cut carbon emissions'],
 ['m1','fossil fuels','nhiên liệu hóa thạch','reduce our dependence on fossil fuels'],
 ['m1','air pollution','ô nhiễm không khí','severe air pollution in big cities'],
 ['m1','extreme weather','thời tiết cực đoan','more frequent extreme weather events'],
 ['m1','deplete natural resources','làm cạn kiệt tài nguyên','deplete natural resources rapidly'],
 ['m2','single-use plastics','nhựa dùng một lần','reduce single-use plastics'],
 ['m2','excessive packaging','bao bì quá mức','goods with excessive packaging'],
 ['m2','recycling scheme','chương trình tái chế','introduce a recycling scheme'],
 ['m2','sort waste at source','phân loại rác tại nguồn','households must sort waste at source'],
 ['m2','landfill','bãi chôn lấp rác','most rubbish still ends up in landfill'],
 ['m2','reduce, reuse, recycle','giảm, tái sử dụng, tái chế','follow the principle of reduce, reuse, recycle'],
 ['m3','renewable energy','năng lượng tái tạo','switch to renewable energy'],
 ['m3','carbon tax','thuế carbon','impose a carbon tax on polluters'],
 ['m3','polluter pays principle','nguyên tắc ai gây ô nhiễm người đó trả','apply the polluter pays principle'],
 ['m3','green infrastructure','hạ tầng xanh','invest in green infrastructure'],
 ['m3','energy efficiency','sử dụng năng lượng hiệu quả','improve energy efficiency'],
 ['m3','sustainable','bền vững','sustainable development'],
 ['m4','collective action','hành động tập thể','require collective action'],
 ['m4','individual responsibility','trách nhiệm cá nhân','take individual responsibility'],
 ['m4','corporate social responsibility','trách nhiệm xã hội của doanh nghiệp','CSR programmes'],
 ['m4','consumer pressure','áp lực từ người tiêu dùng','respond to consumer pressure'],
 ['m4','greenwashing','tẩy xanh','accuse a brand of greenwashing'],
 ['m4','make a tangible difference','tạo khác biệt thực sự','individuals can make a tangible difference'],
 ['m4','eco-friendly','thân thiện môi trường','eco-friendly products'],
 ['m5','endangered species','loài có nguy cơ tuyệt chủng','protect endangered species'],
 ['m5','habitat loss','mất môi trường sống','suffer from habitat loss'],
 ['m5','biodiversity','đa dạng sinh học','a serious loss of biodiversity'],
 ['m5','animal welfare','phúc lợi động vật','concerns about animal welfare'],
 ['m5','animal testing','thử nghiệm trên động vật','ban animal testing for cosmetics'],
 ['m5','conservation','bảo tồn','wildlife conservation programmes'],
 ['m6','road safety','an toàn giao thông','improve road safety'],
 ['m6','law enforcement','thực thi pháp luật','stricter law enforcement'],
 ['m6','public awareness campaign','chiến dịch nâng cao nhận thức','launch a public awareness campaign'],
 ['m6','drink-driving','lái xe khi đã uống rượu bia','zero tolerance for drink-driving'],
 ['m6','shared responsibility','trách nhiệm chung']];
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
/* ================= P1 · the essay as a house: foundation = 6 axes, frame = thinking frame, bricks = lenses, roof = opinion ================= */
(()=>{const svg=$('#houseSvg');
  svg.innerHTML=`<g class="hfound" data-s="1">${['Khí hậu','Rác, nhựa','Năng lượng','Trách nhiệm','Động vật','Giao thông'].map((t,i)=>`<rect x="${66+i*79}" y="352" width="76" height="46" rx="6" fill="${AXC[2]}" opacity="${1-i*.08}"/><text x="${104+i*79}" y="381" text-anchor="middle" class="fdt sm">${t}</text>`).join('')}<path d="M40 400h520" stroke="#10222B" stroke-width="5"/></g>
  <g class="hframe" data-s="2"><path d="M90 350V130M510 350V130M300 350V130M90 350H510M90 277H510M90 204H510M90 131H510" stroke="#8A5A34" stroke-width="9" stroke-linecap="round" fill="none"/></g>
  <g class="hbricks" data-s="4">${[0,1,2].map(f=>[0,1].map(h=>[0,1].map(r=>[0,1,2].map(k=>{const x=98+h*210+k*66+(r?16:0),y=139+f*73+r*31;return `<rect class="hb" style="animation-delay:${(f*12+h*6+r*3+k)*.03}s" x="${x}" y="${y}" width="${r&&k===2?44:60}" height="26" rx="3" fill="${AXC[(f+h+r+k)%6]}" opacity=".6"/>`}).join('')).join('')).join('')).join('')}</g>
  <g class="hroof" data-s="5"><path d="M60 132L300 22L540 132z" fill="#E2622D" stroke="#16213A" stroke-width="5" stroke-linejoin="round"/><text x="300" y="104" text-anchor="middle" class="st1 w">Quan điểm cá nhân</text></g>
  <g class="hfl" data-s="3">${['① Cá nhân làm được gì?','② Doanh nghiệp làm được gì?','③ Chính phủ làm được gì?'].map((t,i)=>`<g><rect x="160" y="${300-i*73-14}" width="280" height="34" rx="17" fill="#fff" stroke="#16213A" stroke-width="3"/><text x="300" y="${300-i*73+9}" text-anchor="middle" class="st2">${t}</text></g>`).join('')}</g>`})();
STEP.sHouse=(s,n)=>{n===5?SFX.chime():n===4?SFX.zip():n?SFX.thud():SFX.tick()};

/* ================= P3 · Ideas Bank: the city council (document 2.7), run as the chair sees it.
   Each part of the proposal is read → the chair (the class) agrees or objects → object: the proposer and allies persuade,
   the chair is asked again after each turn, until the chair agrees → then the other departments critique →
   finally the chair settles: pass / pass with conditions / reject. A wrong pick shows why; the right one shows
   the settled text and the Ideas Bank sentences (verbatim from the document). Minutes keep the chain. ================= */
const SEATS=[['ct','Sở Tài nguyên và Môi trường'],['cd','Công ty xe buýt điện'],['ng','Người bán hàng rong & xe ôm'],['an','Chủ chuỗi siêu thị'],['cc','Thanh niên tình nguyện']];
const SEATN=Object.fromEntries(SEATS);
/* Ideas Bank: the document's English "Ý dùng trong bài viết" for each motion (2.2, 2.3, 2.4, 2.1) */
const IB={
 source:['Bao bì từ gốc','Manufacturers decide how products are packaged, so cutting packaging <span class="vb">at the source</span> is more effective than relying on each customer\'s choice.'],
 rules:['Luật tạo luật chơi','Laws such as plastic bag charges make the green choice the cheapest and easiest one for everyone.'],
 many:['Sức mạnh số đông','One person\'s action seems small, but millions of people recycling or refusing plastic bags add up to a real impact.'],
 consumer:['Áp lực người tiêu dùng','When consumers stop buying from polluting brands, companies change quickly because their profits are at risk.'],
 infra:['Hạ tầng xanh','When governments build metro lines and cycle lanes, people are more willing to leave their cars and motorbikes at home.'],
 tax:['Ai gây ô nhiễm người đó trả','A <span class="vb">carbon tax</span> forces polluting companies to pay for the damage they cause and pushes them to invest in cleaner technology.'],
 subsidy:['Phản biện','Green energy and electric vehicles are still expensive, so poorer households need subsidies to make the switch.'],
 health:['Hậu quả sức khỏe','<span class="vb">Air pollution</span> is not only an environmental problem but also a health crisis, causing breathing and heart diseases.']};
/* motion: proposal, proposer [seat, view, must-use words], persuasion turns (if the chair objects), critiques (once the chair agrees),
   the right decision, the settled text, why each wrong pick is wrong, Ideas Bank keys. Arguments, critiques and replies are the document's 2.7. */
const MOT=[
 {mg:'bag',k:'A',q:'Thu phí 2.000 đồng cho mỗi túi nilon ở siêu thị và chợ',
  pro:['ct','Ai gây ô nhiễm thì người đó phải trả. Phí túi nilon giảm rác ngay tại nguồn.',['polluter pays principle','single-use plastics','landfill']],
  per:[['cc','Luật chỉ hiệu quả khi người dân đổi thói quen; mỗi người mang túi vải, phân loại rác đều tạo ra khác biệt.',['single-use plastics','sort waste at source','make a tangible difference']],
       ['cc','Ở nhiều nước, thu phí túi nilon đã làm lượng túi dùng giảm mạnh: Ireland thu phí từ 2002, lượng túi giảm ngay sau một thời gian ngắn.',['consumer pressure']],
       ['ct','Tiền phí dùng cho thu gom, phân loại rác; người mua chỉ cần mang túi của mình là không mất đồng nào.',['recycling scheme']]],
  crit:[['an','Thu phí làm khách chuyển sang các chợ không thu phí; siêu thị mất khách mà lượng rác không giảm.',['excessive packaging','consumer pressure','corporate social responsibility']],
        ['an','Vài người mang túi vải chẳng đáng là bao so với rác của các nhà máy.',['collective action']]],
  ans:'C',fin:'Thu phí ở cả siêu thị, chợ và cửa hàng để không bên nào bị thiệt · siêu thị giảm bao bì như một phần trách nhiệm xã hội · người dân được khuyến khích mang túi vải',
  why:{Y:'Thông qua ngay, chỉ siêu thị thu phí thì khách chạy sang chợ và lượng rác không giảm',N:'Bác bỏ thì bỏ mất một công cụ đã giảm mạnh lượng túi nilon ở nhiều nước'},src:['rules','many','consumer','source']},
 {mg:'bus',k:'B',q:'Cấm xe máy chạy xăng vào khu trung tâm từ năm 2030',
  pro:['cd','Có lệnh cấm thì người dân mới chuyển sang xe buýt, công ty mới đủ khách để mở thêm tuyến.',['renewable energy','carbon tax','eco-friendly']],
  per:[['ct','Không cấm thì ô nhiễm còn nặng thêm, và chính người làm việc ngoài đường hít khói nhiều nhất.',['carbon emissions','air pollution']],
       ['ct','Kèm chính sách hỗ trợ đổi xe cho người thu nhập thấp; lộ trình đến năm 2030 cho đủ thời gian chuẩn bị.',['polluter pays principle']],
       ['cd','Chạy xe buýt nhỏ vào khu dân cư, dùng tiền thu từ thuế carbon để trợ giá vé.',['carbon tax','green infrastructure']]],
  crit:[['ng','Xe máy là sinh kế; chưa có xe buýt và trạm sạc thuận tiện mà cấm xe là cắt thu nhập.',['fossil fuels','green infrastructure','shared responsibility']],
        ['ng','Người nghèo chịu thiệt nhất vì không đủ tiền đổi sang xe điện.',['shared responsibility']],
        ['ng','Xe buýt không vào được ngõ nhỏ và không chở được hàng.',['green infrastructure']]],
  ans:'C',fin:'Làm hạ tầng trước rồi mới cấm: xe buýt nhỏ vào khu dân cư, trạm sạc · hỗ trợ người thu nhập thấp đổi xe · tiền thuế carbon trợ giá vé · trách nhiệm chia đều, không đổ hết lên người nghèo',
  why:{Y:'Thông qua ngay khi chưa có xe buýt, trạm sạc thì người bán hàng rong, xe ôm mất sinh kế',N:'Bác bỏ thì khói bụi nặng thêm, và người làm việc ngoài đường hít nhiều nhất'},src:['infra','tax','subsidy','health']}];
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
   cd:`<path d="M-10 -100L0 -84L10 -100" stroke="#1E4F87" stroke-width="3" fill="none"/><rect x="-32" y="-62" width="26" height="14" rx="3" fill="#69DB7C"/><path d="M-28 -55h18" stroke="#fff" stroke-width="2.5"/>`,
   ng:`<path d="M-16 -100L0 -60L16 -100" stroke="#6E513C" stroke-width="5" fill="none"/>${[0,1,2].map(i=>`<circle cx="0" cy="${-50+i*16}" r="3" fill="#E9DFCF"/>`).join('')}`,
   an:`<path d="M-16 -100L0 -60L16 -100Z" fill="#fff"/><path d="M-3 -96H3L4 -62L0 -56L-4 -62Z" fill="#E8590C"/><rect x="12" y="-72" width="16" height="12" rx="2" fill="#FAB005"/><path d="M15 -68h10" stroke="#fff" stroke-width="2"/>`,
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
     cd:`<g transform="translate(18 -2)"><rect x="-22" y="-26" width="44" height="22" rx="5" fill="#2B8A3E"/><rect x="-18" y="-22" width="10" height="8" fill="#D3F9D8"/><rect x="-5" y="-22" width="10" height="8" fill="#D3F9D8"/><rect x="8" y="-22" width="10" height="8" fill="#D3F9D8"/><circle cx="-12" cy="-3" r="4" fill="#212529"/><circle cx="12" cy="-3" r="4" fill="#212529"/></g>`,
     ng:`<g transform="translate(18 -2)"><path d="M-24 0L0 -20L24 0Z" fill="#F4E3B5" stroke="#B08968" stroke-width="2"/><path d="M-12 -10h24M-6 -15h12" stroke="#B08968" stroke-width="1.5"/></g>`,
     an:`<g transform="translate(18 -2)"><path d="M-22 -26H-14L-8 -8H16L20 -20H-12" fill="none" stroke="#495057" stroke-width="3" stroke-linejoin="round"/><rect x="-6" y="-24" width="20" height="12" rx="2" fill="#FAB005"/><circle cx="-6" cy="-2" r="3" fill="#495057"/><circle cx="14" cy="-2" r="3" fill="#495057"/></g>`,
     cc:`<g transform="translate(18 -2)"><path d="M-12 0V-22H12V0Z" fill="#E9DFCF" stroke="#8D6234" stroke-width="2"/><path d="M-6 -22Q0 -34 6 -22" fill="none" stroke="#8D6234" stroke-width="2.5"/><path d="M-6 -12q6 -6 12 0" stroke="#2B8A3E" stroke-width="2.5" fill="none"/></g>`}[id];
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
const Q3=['Cá nhân làm được gì?','Doanh nghiệp làm được gì?','Chính phủ làm được gì?'];
const HOUSE={
 A:{h:'Đề 1 · Cá nhân hay chính phủ, doanh nghiệp',type:'Agree / Disagree',en:'Environmental problems are too big for <b>individuals</b> to solve, so only <b>governments and large companies</b> can make a real difference. To what extent do you agree or disagree?',
  ax:[3],side:['Làm được','Giới hạn · rào cản'],kn:['Hỏi tiếp ở mỗi tầng',['Vì sao tầng này chưa làm?','Một người làm thì sao? Hàng triệu người thì sao?','Ai đang trả giá mà không gây ra?']],q:Q3,
  b:[[1,0,3,'Mang túi vải, phân loại rác'],[1,0,1,'Là cử tri: ủng hộ luật xanh'],[1,1,3,'Một người thì nhỏ; đồ xanh đắt'],
   [2,0,3,'Giảm bao bì, sản xuất sạch'],[2,1,3,'Chỉ đổi khi luật, khách hàng ép'],
   [3,0,1,'Luật, thuế, hạ tầng xanh'],[3,1,5,'Luật dễ bị lách nếu dân không ủng hộ']],
  roof:'Đồng ý một phần: cả ba tầng đều cần'},
 B:{h:'Đề 2 · Bao bì: nhà sản xuất hay khách hàng',type:'Discuss both views',en:'Some people feel that <b>manufacturers and supermarkets</b> have the responsibility to reduce the amount of <b>packaging</b> of goods. Others argue that <b>customers</b> should avoid buying goods with a lot of packaging. Discuss both views and give your opinion.',
  ax:[3],side:['Làm được','Giới hạn · rào cản'],kn:['Hỏi tiếp ở mỗi tầng',['Vì sao khách chưa chọn hàng ít bao bì?','Một hãng đổi bao bì thì bớt bao nhiêu rác?','Ai trả tiền xử lý rác bao bì?']],q:Q3,
  b:[[1,0,3,'Chọn hàng ít bao bì'],[1,1,3,'Chọn theo giá, trong vài giây'],[1,1,1,'Không có hàng không bao bì'],
   [2,0,3,'Đổi bao bì từ gốc: hàng triệu sản phẩm'],[2,1,2,'Bao bì đẹp bán chạy'],
   [3,0,1,'Luật EPR: thu hồi, tái chế bao bì'],[3,1,1,'Ngân sách xử lý rác: dân trả']],
  roof:'Nhà sản xuất, siêu thị chịu chính'},
 C:{h:'Đề 3 (dự phòng) · Doanh nghiệp trả tiền ô nhiễm',type:'Agree / Disagree',en:'<b>Large companies</b> should be made to <b>pay</b> for the <b>environmental damage</b> they cause. To what extent do you agree or disagree?',
  ax:[3],side:['Được gì','Lo ngại'],kn:['Hỏi tiếp ở mỗi tầng',['Ai đang trả giá cho ô nhiễm mà không gây ra?','Vì sao doanh nghiệp chưa tự làm sạch?','Chi phí có bị đẩy sang người mua?']],q:Q3,
  b:[[1,0,3,'Dân ven sông hết phải gánh thiệt'],[1,1,1,'Giá bán có thể tăng'],
   [2,0,2,'Có lý do đầu tư công nghệ sạch'],[2,1,2,'Chi phí tăng, có thể cắt việc'],
   [3,0,1,'Tiền thuế, phạt: hỗ trợ người nghèo'],[3,1,1,'Cần thực thi nghiêm, tránh lách luật']],
  roof:'Đồng ý: ai gây ô nhiễm người đó trả'}};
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
(()=>{const T=['Khí hậu','Rác, nhựa','Năng lượng','Trách nhiệm','Động vật','Giao thông'];
  $('#sRoad .road6').innerHTML=`<div class="r6">${AXN.map((a,i)=>`<div class="r6s${i<2?' dn':i===2?' cur':''}" style="--ac:${AXC[i]}"><span class="mg" data-mg="ax${i+1}"></span><i>${i+1}</i><b>${a}</b>${i===2?'<em>Hôm nay</em>':''}</div>`).join('<span class="r6l"></span>')}</div>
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
  /* ---------- environment kit ---------- */
  const tree=(x,y,s=1,c=K.grn)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-30" width="10" height="30" fill="${K.wood}"/><circle cx="0" cy="-48" r="24" fill="${c}"/><circle cx="-14" cy="-36" r="14" fill="${c}"/><circle cx="14" cy="-36" r="14" fill="${c}"/></g>`;
  const factory=(x,y,c='#ADB5BD',smoke=1)=>`<g><path d="M${x} ${y}V${y-80}l40 -28v28l40 -28v28l40 -28V${y}Z" fill="${c}" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="${x+124}" y="${y-170}" width="24" height="64" fill="#868E96" stroke="${K.ink}" stroke-width="3"/>${[0,1,2].map(i=>`<rect x="${x+14+i*48}" y="${y-56}" width="26" height="20" fill="${K.sky}"/>`).join('')}${smoke?[0,1,2,3].map(i=>mv(40,-90,3,i*.75,`<circle cx="${x+136}" cy="${y-180}" r="${16+i%2*6}" fill="#868E96" opacity=".75"/>`)).join(''):''}</g>`;
  const cloud=(x,y,s=1,c='#fff')=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="46" ry="24" fill="${c}"/><circle cx="-24" cy="-10" r="22" fill="${c}"/><circle cx="16" cy="-18" r="26" fill="${c}"/></g>`;
  const sun=(x,y,r=30)=>`<g><g class="a-spin" style="transform-origin:${x}px ${y}px;animation-duration:14s">${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4;return `<path d="M${(x+Math.cos(a)*(r+8)).toFixed(0)} ${(y+Math.sin(a)*(r+8)).toFixed(0)}L${(x+Math.cos(a)*(r+20)).toFixed(0)} ${(y+Math.sin(a)*(r+20)).toFixed(0)}" stroke="${K.yel}" stroke-width="6" stroke-linecap="round"/>`}).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/></g>`;
  const bagS=(x,y,c='#F783AC',s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 -40H22L26 0H-26Z" fill="${c}" opacity=".9" stroke="${K.ink}" stroke-width="2.5"/><path d="M-14 -40Q-14 -56 -4 -56M14 -40Q14 -56 4 -56" stroke="${K.ink}" stroke-width="3" fill="none"/></g>`;
  const bottle=(x,y,s=1,c='#A5D8FF')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 -46h12v8q10 6 10 18v20h-32v-20q0-12 10-18z" fill="${c}" stroke="${K.ink}" stroke-width="2.5"/><rect x="-7" y="-52" width="14" height="7" rx="2" fill="${K.blue}"/></g>`;
  const bin=(x,y,c,lab)=>`<g><path d="M${x-36} ${y-86}H${x+36}L${x+30} ${y}H${x-30}Z" fill="${c}" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="${x-42}" y="${y-98}" width="84" height="14" rx="4" fill="${c}" stroke="${K.ink}" stroke-width="4"/><text x="${x}" y="${y-38}" text-anchor="middle" class="st5 w">${lab}</text></g>`;
  const fish=(x,y,s=1,c=K.ora)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="14" fill="${c}"/><path d="M22 0l18 -12v24z" fill="${c}"/><circle cx="-14" cy="-3" r="3" fill="${K.ink}"/></g>`;
  const bus=(x,y,c=K.grn,w=170)=>`<g transform="translate(${x} ${y})"><rect x="0" y="-70" width="${w}" height="62" rx="10" fill="${c}" stroke="${K.ink}" stroke-width="3"/>${Array.from({length:Math.floor((w-20)/34)},(_,i)=>`<rect x="${12+i*34}" y="-60" width="26" height="22" rx="3" fill="#E7F5FF"/>`).join('')}<circle cx="34" cy="-6" r="12" fill="${K.ink}"/><circle cx="${w-34}" cy="-6" r="12" fill="${K.ink}"/></g>`;
  const turbine=(x,y,h,sp=3)=>`<g><path d="M${x} ${y}L${x-5} ${y}L${x-2} ${y-h}H${x+2}L${x+5} ${y}Z" fill="#F1F3F5" stroke="${K.ink}" stroke-width="2.5"/><g class="a-spin" style="transform-origin:${x}px ${y-h}px;animation-duration:${sp}s">${[0,120,240].map(a=>`<path d="M${x} ${y-h}l-6 -${h*.55}q6 -8 12 0z" fill="#fff" stroke="${K.ink}" stroke-width="2.5" transform="rotate(${a} ${x} ${y-h})"/>`).join('')}</g><circle cx="${x}" cy="${y-h}" r="6" fill="${K.ink}"/></g>`;
  const panel=(x,y)=>`<g><path d="M${x} ${y}l20 -46h80l-20 46z" fill="${K.blue}" stroke="${K.ink}" stroke-width="3"/><path d="M${x+27} ${y}l20 -46M${x+54} ${y}l20 -46M${x+10} ${y-23}h80" stroke="#A5D8FF" stroke-width="2"/><path d="M${x+40} ${y}v22" stroke="${K.ink}" stroke-width="4"/></g>`;
  const animal=(x,y,s=1,c='#A0522D')=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-34" rx="34" ry="18" fill="${c}"/><path d="M-22 -22v26M-10 -22v26M12 -22v26M24 -22v26" stroke="${c}" stroke-width="7" stroke-linecap="round"/><ellipse cx="38" cy="-52" rx="14" ry="11" fill="${c}"/><path d="M34 -62l-8 -26M42 -62l2 -26" stroke="${K.ink}" stroke-width="3" stroke-linecap="round"/><circle cx="44" cy="-54" r="2.5" fill="${K.ink}"/><path d="M-32 -38q-12 4 -10 16" stroke="${c}" stroke-width="5" fill="none"/></g>`;
  const gov=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 -90L0 -130L70 -90Z" fill="${K.red}" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/><rect x="-62" y="-90" width="124" height="90" fill="#fff" stroke="${K.ink}" stroke-width="4"/>${[0,1,2,3].map(i=>`<rect x="${-50+i*30}" y="-80" width="12" height="70" fill="${K.line}"/>`).join('')}<path d="M0 -130V-158" stroke="${K.ink}" stroke-width="3"/><path d="M1 -158h22l-5 6 5 6H1z" fill="${K.red}"/></g>`;
  const gear=(x,y,r,c,rev,lab)=>`<g><g class="a-spin" style="transform-origin:${x}px ${y}px;animation-duration:6s${rev?';animation-direction:reverse':''}"><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="22" stroke-dasharray="14 12"/><circle cx="${x}" cy="${y}" r="${r-8}" fill="${c}"/></g><circle cx="${x}" cy="${y}" r="${r-26}" fill="#fff"/><text x="${x}" y="${y+6}" text-anchor="middle" class="st5">${lab}</text></g>`;
  const label=(x,y,t,c=K.ink,tc='w')=>`<g><rect x="${x-t.length*5-14}" y="${y-22}" width="${t.length*10+28}" height="32" rx="10" fill="${c}"/><text x="${x}" y="${y}" text-anchor="middle" class="st5 ${tc}">${t}</text></g>`;
  const S={
  /* ----- 2.1 climate change and pollution ----- */
  greenhouse:bg('#DDEFE3',330)+`<rect x="0" y="34" width="640" height="52" fill="#868E96" opacity=".35" class="a-blink"/>`+factory(40,330)+
   [0,1,2,3,4].map(i=>mv(20-i*6,-170,3.4,i*.6,`<g transform="translate(${190+i*26} 230)"><circle r="17" fill="#ADB5BD" stroke="${K.ink}" stroke-width="2"/><text y="5" text-anchor="middle" class="st5">CO₂</text></g>`)).join('')+
   `<g class="a-drive" style="animation-duration:7s">${carS(352,K.red)}</g>`+sun(420,140,28)+
   `<path d="M420 176L460 318L500 80L540 300" fill="none" stroke="${K.ora}" stroke-width="5" stroke-dasharray="1" pathLength="1" class="a-dash"/>`+
   `<rect x="560" y="120" width="30" height="170" rx="15" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect x="567" y="150" width="16" height="132" rx="8" fill="${K.red}" class="a-fill"/><circle cx="575" cy="298" r="24" fill="${K.red}" stroke="${K.ink}" stroke-width="4"/>`,
  extreme:bg('#B8C4D0',300)+cloud(170,80,1.5,'#495057')+cloud(420,70,1.7,'#343A40')+
   `<path d="M300 110l-26 60h22l-18 56 52-76h-24l20-40z" fill="${K.yel}" class="a-blink" style="animation-duration:1s"/>`+
   Array.from({length:14},(_,i)=>mv(-20,130,1.1,(i%7)*.16,`<path d="M${80+i*36} 120l-6 18" stroke="#1F5FD6" stroke-width="4" stroke-linecap="round"/>`)).join('')+
   home(80,300,110,70,K.ora)+home(420,300,110,70,K.blue)+
   `<rect x="0" y="290" width="640" height="110" fill="#1F5FD6" opacity=".55" class="a-fill"/>`+tree(300,300,.9)+
   `<g class="a-swing" style="transform-origin:300px 300px">${tree(300,300,.9,'#2B8A3E')}</g>`,
  mekong:bg('#E3F4E6')+`<rect x="0" y="0" width="150" height="400" fill="#1F5FD6"/><text x="75" y="60" text-anchor="middle" class="st2 w">Biển</text>`+
   `<path d="M150 160H640V240H150Z" fill="#74C0FC"/>`+mv(250,0,4.4,0,`<path d="M150 168h70l26 32-26 32h-70z" fill="#1F5FD6" opacity=".75"/><text x="190" y="206" text-anchor="middle" class="st5 w">mặn</text>`)+
   [0,1,2,3,4,5,6,7,8,9].map(i=>`<g transform="translate(${190+i*44} 320)"><path d="M0 0l-8 -26M0 0l0 -30M0 0l8 -26" stroke="${K.grn}" stroke-width="4" stroke-linecap="round"/><path d="M0 0l-8 -26M0 0l0 -30M0 0l8 -26" stroke="${K.yel}" stroke-width="4" stroke-linecap="round" class="a-blink" style="animation-delay:${i*.2}s"/></g>`).join('')+
   `<path d="M190 340H630" stroke="${K.wood}" stroke-width="6"/>`+home(420,130,90,40,K.ora)+
   `<path d="M380 360l14 12-10 10 16 14" stroke="${K.ink}" stroke-width="4" fill="none" pathLength="1" stroke-dasharray="1" class="a-dash"/>`,
  smog:bg('#E9ECEF',320)+office(30,110,110,210)+office(500,90,120,230)+
   `<path d="M180 320V120H330" stroke="${K.yel}" stroke-width="8" fill="none"/><path d="M300 120v60" stroke="${K.ink}" stroke-width="3"/><rect x="286" y="180" width="28" height="20" fill="${K.grey}"/>`+
   [0,1,2].map(i=>`<circle cx="${200+i*30}" cy="300" r="${14+i*4}" fill="#CED4DA" class="a-steam" style="animation-delay:${i*.5}s"/>`).join('')+
   [0,1,2].map(i=>`<path d="M${370+i*26} 318q8 -26 0 -40q14 14 10 40z" fill="${i%2?K.yel:K.ora}" class="a-blink" style="animation-delay:${i*.3}s"/>`).join('')+
   [0,1,2].map(i=>mv(30,-160,3,i*.9,`<circle cx="400" cy="270" r="20" fill="#868E96" opacity=".7"/>`)).join('')+
   `<rect y="320" width="640" height="80" fill="${K.grey}"/>`+[0,1,2].map(i=>`<g class="a-drive" style="animation-duration:6s;animation-delay:-${i*2}s"><g transform="translate(0 370)">${scooter([K.blue,K.red,K.pur][i],K.ora)}</g><circle cx="-14" cy="362" r="8" fill="#868E96" class="a-steam"/></g>`).join('')+
   `<rect width="640" height="320" fill="#868E96" opacity=".28" class="a-fade"/>`,
  lungs:bg('#FFF5F5')+`<path d="M320 110V170" stroke="${K.ink}" stroke-width="10" stroke-linecap="round"/><path d="M320 170q-30 0 -40 30M320 170q30 0 40 30" stroke="${K.ink}" stroke-width="8" fill="none"/>`+
   `<path d="M280 150q-110 20 -110 140q0 50 50 50q70 0 70 -60z" fill="#FFA8A8" stroke="${K.ink}" stroke-width="4"/><path d="M360 150q110 20 110 140q0 50 -50 50q-70 0 -70 -60z" fill="#FFA8A8" stroke="${K.ink}" stroke-width="4"/>`+
   Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return mv(-Math.cos(a)*150,-Math.sin(a)*110,2.6,(i%8)*.3,`<circle cx="${(320+Math.cos(a)*270).toFixed(0)}" cy="${(230+Math.sin(a)*170).toFixed(0)}" r="6" fill="#495057"/>`)}).join('')+
   `<g class="a-tap" style="animation-duration:1.1s">${heart(320,300,3.2)}</g>${heart(320,300,3)}`,
  deplete:bg('#EAF3EC',300)+`<rect x="0" y="300" width="640" height="100" fill="#D8CBB4"/>`+
   [0,1,2,3].map(i=>`<g class="a-fade" style="animation-delay:${i*.6}s">${tree(40+i*46,300,.8)}</g>`).join('')+
   `<path d="M250 300h150v40h-150z" fill="#74C0FC"/><g class="a-shrink">${'<path d="M260 300l50 -60l50 60z" fill="#E9C46A" stroke="#8D6234" stroke-width="3"/>'}</g><path d="M372 240h40v40h-40z" fill="${K.grey}" stroke="${K.ink}" stroke-width="3"/><path d="M372 250l-40 30" stroke="${K.ink}" stroke-width="4"/>`+
   `<rect x="440" y="170" width="180" height="170" rx="10" fill="#A5D8FF"/>`+[0,1,2,3].map(i=>`<g class="a-fade" style="animation-delay:${i*.7}s">${fish(490+(i%2)*80,210+Math.floor(i/2)*70,.9)}</g>`).join('')+
   [0,1,2].map(i=>mv(0,-120,2.4,i*.8,coin([130,330,530][i],250,14))).join(''),
  border:bg('#E3ECFC')+`<rect x="0" y="250" width="320" height="150" fill="#B2F2BB"/><rect x="320" y="250" width="320" height="150" fill="#FFE8CC"/><path d="M320 40V400" stroke="${K.red}" stroke-width="5" stroke-dasharray="16 12"/>`+
   label(160,300,'Nước A',K.grn)+label(480,300,'Nước B',K.ora)+factory(60,250)+
   [0,1,2].map(i=>mv(380,40,4.5,i*1.4,`<g transform="translate(200 100)">${cloud(0,0,.9,'#868E96')}<text x="0" y="6" text-anchor="middle" class="st5 w">CO₂</text></g>`)).join('')+
   `<g transform="translate(480 230)">${P(0,0,K.blue,{s:.8,sad:1})}</g>`,
  /* ----- 2.2 waste, plastic and packaging ----- */
  singleUse:bg(K.wall,330)+[[110,300,'bag'],[200,310,'bottle'],[290,310,'box'],[380,300,'bag2'],[470,310,'cup'],[250,250,'bag3'],[350,250,'bottle2'],[300,200,'box2']].map(([x,y,k],i)=>`<g class="a-pop" style="animation-delay:${i*.35}s">${k.startsWith('bag')?bagS(x,y,['#F783AC','#74C0FC','#FFD43B'][i%3]):k.startsWith('bottle')?bottle(x,y,1.1):k.startsWith('box')?`<rect x="${x-34}" y="${y-36}" width="68" height="36" rx="4" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M${x-34} ${y-24}h68" stroke="${K.line}" stroke-width="3"/>`:`<path d="M${x-18} ${y-52}h36l-6 52h-24z" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M${x+4} ${y-52}l12 -26" stroke="${K.red}" stroke-width="5"/>`}</g>`).join('')+
   `<g transform="translate(560 220)">${clock(0,0,40,1.4)}</g>`,
  micro:`<rect width="640" height="400" fill="#E3F4FF"/><rect y="120" width="640" height="280" fill="#74C0FC"/><path d="M0 120q40 -12 80 0t80 0t80 0t80 0t80 0t80 0t80 0t80 0" fill="none" stroke="#fff" stroke-width="5"/>`+
   `<g class="a-bob">${bottle(150,130,1.4)}</g>`+Array.from({length:14},(_,i)=>mv(160+i*14,120+i*6,3.6,i*.22,`<circle cx="160" cy="150" r="${3+i%3}" fill="${['#F783AC','#FFD43B','#fff'][i%3]}" stroke="${K.ink}" stroke-width="1"/>`)).join('')+
   `<g class="a-swing" style="transform-origin:420px 280px">${fish(420,280,1.3)}</g>`+
   `<ellipse cx="560" cy="360" rx="64" ry="16" fill="#fff" stroke="${K.ink}" stroke-width="3"/>${fish(560,346,1,K.ora)}<path d="M500 320l-30 -20" stroke="${K.ink}" stroke-width="3"/>`,
  packaging:bg(K.wall,340)+factory(20,340,'#ADB5BD',0)+`<path d="M200 220h50" stroke="${K.ink}" stroke-width="6"/><path d="M250 208l18 12-18 12z" fill="${K.ink}"/>`+
   [[320,170,'#E9C46A'],[290,140,'#fff'],[260,110,'#A5D8FF'],[230,80,'#FFD8A8']].map(([w,h,c],i)=>`<g class="a-pop" style="animation-delay:${i*.5}s"><rect x="${410-w/2}" y="${215-h/2}" width="${w}" height="${h}" rx="8" fill="${c}" stroke="${K.ink}" stroke-width="3" opacity="${i?'.85':'1'}"/></g>`).join('')+
   `<circle cx="410" cy="215" r="16" fill="${K.red}" stroke="${K.ink}" stroke-width="3"/>`+P(590,340,K.blue,{s:.8,sad:1}),
  landfill:bg('#E9ECEF',300)+`<path d="M300 300L470 60L640 300Z" fill="#8D6234" class="a-grow"/>`+[0,1,2,3,4,5,6].map(i=>`<rect x="${370+i*30}" y="${190+(i%3)*30}" width="18" height="14" fill="${['#F783AC','#74C0FC','#FFD43B','#fff'][i%4]}" class="a-blink" style="animation-delay:${i*.3}s"/>`).join('')+
   `<g class="a-spin" style="transform-origin:470px 60px;animation-duration:7s">${[0,1].map(i=>`<path d="M${430+i*80} 40q8 -8 16 0q8 -8 16 0" stroke="${K.ink}" stroke-width="3" fill="none"/>`).join('')}</g>`+
   [0,1].map(i=>`<g class="a-drive" style="animation-duration:6s;animation-delay:-${i*3}s"><g transform="translate(0 350)"><rect x="0" y="-50" width="80" height="44" rx="4" fill="${K.grn}" stroke="${K.ink}" stroke-width="3"/><rect x="80" y="-36" width="34" height="30" rx="4" fill="${K.ora}" stroke="${K.ink}" stroke-width="3"/><circle cx="20" cy="0" r="10" fill="${K.ink}"/><circle cx="96" cy="0" r="10" fill="${K.ink}"/></g></g>`).join('')+`<rect y="356" width="640" height="44" fill="${K.grey}"/>`,
  hierarchy:bg(K.wall)+[['Giảm',520,K.grn,'reduce'],['Tái sử dụng',400,'#40C057','reuse'],['Tái chế',280,K.yel,'recycle'],['Chôn lấp',160,K.red,'landfill']].map(([t,w,c],i)=>`<g class="a-pop" style="animation-delay:${i*.6}s"><path d="M${320-w/2} ${60+i*76}H${320+w/2}L${320+w/2-60} ${130+i*76}H${320-w/2+60}Z" fill="${c}" stroke="${K.ink}" stroke-width="3"/><text x="320" y="${103+i*76}" text-anchor="middle" class="st2${i===2?'':' w'}">${t}</text></g>`).join('')+
   `<path d="M40 70V350" stroke="${K.ink}" stroke-width="5"/><path d="M28 340l12 18 12-18" fill="${K.ink}"/><text x="60" y="80" class="st5">ưu tiên</text>`,
  levy:bg(K.wall,340)+`<g class="a-swing" style="transform-origin:170px 120px">${bagS(170,250,'#F783AC',2.2)}<rect x="196" y="140" width="96" height="40" rx="8" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/><text x="244" y="167" text-anchor="middle" class="st2">2.000đ</text></g>`+
   `<path d="M380 80V330H610" stroke="${K.ink}" stroke-width="4" fill="none"/>`+[240,220,90,60,50].map((h,i)=>`<rect x="${400+i*42}" y="${330-h}" width="30" height="${h}" rx="4" fill="${i<2?K.red:K.grn}" class="a-grow" style="animation-delay:${i*.3}s"/>`).join('')+
   `<path d="M480 70V330" stroke="${K.ink}" stroke-width="3" stroke-dasharray="8 6"/><text x="488" y="90" class="st5">thu phí</text>`,
  sortSource:bg(K.wall,340)+home(30,250,130,90,K.ora)+P(95,340,K.blue,{s:.8})+bin(300,340,K.grn,'Hữu cơ')+bin(420,340,K.blue,'Tái chế')+bin(540,340,K.grey,'Khác')+
   [[300,K.grn,'<circle r="12" fill="#8CE99A" stroke="#16213A" stroke-width="2"/>'],[420,K.blue,bottle(0,10,.7)],[540,K.grey,'<rect x="-12" y="-10" width="24" height="20" fill="#DEE2E6" stroke="#16213A" stroke-width="2"/>']].map(([x,c,ic],i)=>mv(x-160,40,2.6,i*.85,`<g transform="translate(160 200)">${ic}</g>`)).join(''),
  epr:bg('#EAF3EC')+`<circle cx="250" cy="205" r="130" fill="none" stroke="${K.line}" stroke-width="14"/><path d="M120 205a130 130 0 0 1 260 0a130 130 0 0 1 -260 0" fill="none" stroke="${K.grn}" stroke-width="6" stroke-dasharray="1" pathLength="1" class="a-dash"/>`+
   `<g class="a-spin" style="transform-origin:250px 205px;animation-duration:6s">${bottle(250,90,.9)}</g>`+
   `<g transform="translate(250 75)">${label(0,0,'Nhà sản xuất',K.ink)}</g><g transform="translate(400 210)">${label(0,0,'Cửa hàng',K.ora)}</g><g transform="translate(250 345)">${label(0,0,'Người dùng',K.blue)}</g><g transform="translate(100 210)">${label(0,0,'Thu hồi, tái chế',K.grn)}</g>`,
  /* ----- 2.3 energy and green transport ----- */
  renewable:bg('#E3F4FF',300)+sun(110,90,32)+panel(60,320)+panel(170,320)+panel(280,320)+turbine(430,300,170,2.6)+turbine(550,300,140,3.4)+
   `<path d="M400 300H640" stroke="${K.grn}" stroke-width="4"/>`+[0,1,2].map(i=>mv(0,0,2,i*.6,`<circle cx="${130+i*110}" cy="250" r="6" fill="${K.yel}" class="a-blink"/>`)).join(''),
  renewLimit:bg('#E3F4FF',300)+sun(170,110,34)+mv(140,0,4,0,cloud(60,110,1.4,'#868E96'),'')+panel(100,320)+
   `<g transform="translate(380 140)"><rect x="0" y="0" width="70" height="140" rx="10" fill="#fff" stroke="${K.ink}" stroke-width="5"/><rect x="22" y="-12" width="26" height="12" fill="${K.ink}"/><rect x="10" y="10" width="50" height="120" rx="4" fill="${K.grn}" class="a-drain"/></g>`+
   `<g transform="translate(540 300)">${[0,1,2,3,4,5].map(i=>coin(0,-i*18,22)).join('')}</g>`+label(540,350,'Vốn lớn',K.ink),
  carbonTax:bg('#EAF3EC',330)+factory(40,330)+gov(500,330,1)+
   [0,1,2,3].map(i=>mv(200,-20,2.4,i*.6,coin(250,250,13))).join('')+
   `<g class="a-pop" style="animation-delay:1.2s"><rect x="170" y="110" width="40" height="30" rx="4" fill="${K.grn}"/><text x="190" y="131" text-anchor="middle" class="st5 w">lọc</text></g>`+label(150,90,'Thuế carbon',K.red),
  metro:bg('#E3F4FF',330)+`<rect x="0" y="180" width="640" height="16" fill="#ADB5BD"/>`+[60,200,340,480,620].map(x=>`<rect x="${x-8}" y="196" width="16" height="134" fill="#ADB5BD"/>`).join('')+
   `<g class="a-drive" style="animation-duration:6s"><rect x="0" y="134" width="240" height="46" rx="12" fill="${K.grn}" stroke="${K.ink}" stroke-width="3"/>${[0,1,2,3,4,5].map(i=>`<rect x="${14+i*36}" y="144" width="26" height="18" rx="3" fill="#E7F5FF"/>`).join('')}</g>`+
   `<path d="M0 370H640" stroke="${K.grn}" stroke-width="8" stroke-dasharray="20 14"/><g class="a-drive" style="animation-duration:9s;animation-delay:-3s"><g transform="translate(0 360)"><circle r="14" fill="none" stroke="${K.ink}" stroke-width="4"/><circle cx="50" r="14" fill="none" stroke="${K.ink}" stroke-width="4"/><path d="M0 0l20 -26h22l8 26M20 -26l-6 -12" stroke="${K.blue}" stroke-width="5" fill="none"/></g></g>`+
   `<g transform="translate(560 330)"><rect x="-18" y="-70" width="36" height="70" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="3"/><path d="M-6 -50l10 -2-6 14 10-2" stroke="${K.grn}" stroke-width="4" fill="none" class="a-blink"/></g>`,
  noChoice:bg(K.wall,330)+`<rect y="330" width="640" height="70" fill="${K.grey}"/><path d="M420 330V150" stroke="${K.ink}" stroke-width="6"/><rect x="380" y="110" width="80" height="50" rx="8" fill="${K.blue}"/><text x="420" y="142" text-anchor="middle" class="st5 w">BUS</text>`+
   `<g transform="translate(520 190)">${clock(0,0,44,.8)}</g>`+P(380,330,K.pur,{s:.8,sad:1})+
   [0,1].map(i=>`<g class="a-pop" style="animation-delay:${i*.7}s"><circle cx="${330+i*26}" cy="${190-i*30}" r="${12+i*4}" fill="#fff" stroke="${K.ink}" stroke-width="3"/><text x="${330+i*26}" y="${196-i*30}" text-anchor="middle" class="st5">?</text></g>`).join('')+
   `<g class="a-drive" style="animation-duration:5s"><g transform="translate(0 380)">${scooter(K.red,K.yel)}</g></g>`,
  efficiency:bg('#E3F4FF',340)+`<path d="M170 170L320 60L470 170" fill="none" stroke="${K.ink}" stroke-width="6" stroke-linejoin="round"/><rect x="180" y="170" width="280" height="170" fill="#fff" stroke="#FFA8A8" stroke-width="16"/><rect x="180" y="170" width="280" height="170" fill="none" stroke="${K.ink}" stroke-width="4"/>`+
   `<path d="M320 196v26" stroke="${K.ink}" stroke-width="3"/><circle cx="320" cy="238" r="18" fill="${K.yel}" class="a-blink"/>`+
   [0,1,2].map(i=>`<g class="a-mv" style="--dx:60px;--dy:0px;--t:2s;--d:${i*.6}s"><path d="M30 ${200+i*40}q14 -10 28 0t28 0" stroke="${K.red}" stroke-width="5" fill="none"/></g>`).join('')+
   `<rect x="390" y="270" width="44" height="60" rx="6" fill="${K.ink}"/><text x="412" y="306" text-anchor="middle" class="st5 w a-blink">kWh</text><rect x="230" y="280" width="20" height="34" rx="4" fill="#fff" stroke="${K.ink}" stroke-width="3"/><rect x="234" y="284" width="12" height="12" fill="${K.grn}" class="a-blink"/>`,
  /* ----- 2.4 who is responsible ----- */
  govTools:bg('#EAF3EC',330)+`<rect x="30" y="60" width="300" height="190" rx="16" fill="${K.ink}"/>`+['Luật, cấm','Thuế, phí','Trợ giá','Hạ tầng'].map((t,i)=>`<g><g class="a-swing" style="transform-origin:${80+i*70}px 200px;animation-delay:${i*.3}s"><path d="M${80+i*70} 200V110" stroke="${K.yel}" stroke-width="8" stroke-linecap="round"/><circle cx="${80+i*70}" cy="106" r="12" fill="${K.red}"/></g><text x="${80+i*70}" y="236" text-anchor="middle" class="st5 w" style="font-size:12px">${t}</text></g>`).join('')+
   `<g class="a-mv" style="--dx:80px;--dy:0px;--t:3s">${Array.from({length:8},(_,i)=>P(370+(i%4)*52,300+Math.floor(i/4)*40,[K.blue,K.grn,K.ora,K.pur][i%4],{s:.45})).join('')}</g>`,
  csr:bg(K.wall,330)+factory(230,330,'#ADB5BD',0)+
   mv(90,0,2,0,`<g transform="translate(70 230) rotate(-30)"><rect x="-30" y="-14" width="60" height="28" rx="6" fill="${K.wood}" stroke="${K.ink}" stroke-width="3"/><path d="M0 14v50" stroke="${K.wood}" stroke-width="10"/></g>`)+label(80,140,'Luật',K.red)+
   mv(-90,0,2,1,`<g transform="translate(560 250)"><path d="M-30 -30h12l10 30h30l8 -22h-44" fill="none" stroke="${K.ink}" stroke-width="5"/><circle cx="-4" cy="8" r="6" fill="${K.ink}"/><circle cx="20" cy="8" r="6" fill="${K.ink}"/></g>`)+label(560,140,'Người mua',K.blue)+
   `<g class="a-pop" style="animation-delay:1.6s"><circle cx="370" cy="150" r="30" fill="${K.grn}"/><path d="M370 166c-14-4-16-20-4-30c6 8 14 18 4 30z" fill="#fff"/></g>`,
  greenwash:bg(K.wall,340)+`<rect x="70" y="50" width="300" height="190" rx="8" fill="#D3F9D8" stroke="${K.ink}" stroke-width="5"/><path d="M110 210V120l40 -28v28l40 -28v28l40 -28v88z" fill="${K.grn}"/>`+tree(300,210,.9)+`<text x="220" y="84" text-anchor="middle" class="st2">100% XANH</text><path d="M220 240V340" stroke="${K.ink}" stroke-width="8"/>`+
   `<g class="a-mv" style="--dx:240px;--dy:0px;--t:3s"><rect x="60" y="120" width="30" height="40" rx="4" fill="${K.grn}" stroke="${K.ink}" stroke-width="3"/><path d="M75 160v60" stroke="${K.ink}" stroke-width="5"/></g>`+factory(420,340,'#868E96'),
  passOn:bg(K.wall,330)+gov(90,330,.8)+factory(240,330,'#ADB5BD',0)+mv(130,0,2,0,coin(150,230,14))+
   `<g transform="translate(500 200)"><path d="M-50 -30h80l20 30-20 30h-80z" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/><text x="-10" y="8" text-anchor="middle" class="st1 a-fade">20k</text><text x="-10" y="8" text-anchor="middle" class="st1 a-fade" style="animation-delay:-1.5s;fill:#B42318">25k</text></g>`+mv(120,0,2,1,coin(420,280,12))+P(580,330,K.blue,{s:.8,sad:1}),
  paths3:bg('#EAF3EC',330)+P(320,330,K.grn,{acc:'<path d="M18 -30h20l4 34h-28z" fill="#E9DFCF" stroke="#8D6234" stroke-width="2"/>'})+
   `<path d="M280 240L130 140M320 230V120M360 240L510 140" stroke="${K.ink}" stroke-width="4" stroke-dasharray="1" pathLength="1" class="a-dash"/>`+
   `<g transform="translate(110 120)"><path d="M-30 -30h12l10 30h30l8 -22h-44" fill="none" stroke="${K.ink}" stroke-width="5"/></g>`+label(110,170,'Tiêu dùng',K.ora)+
   [0,1,2].map(i=>`<g class="a-pop" style="animation-delay:${i*.5}s">${P(280+i*40,110,[K.blue,K.pur,K.ora][i],{s:.4})}</g>`).join('')+label(320,40,'Chuẩn mực',K.blue)+
   `<g transform="translate(520 120)"><rect x="-30" y="-20" width="60" height="44" rx="4" fill="#fff" stroke="${K.ink}" stroke-width="4"/><rect x="-14" y="-24" width="28" height="6" fill="${K.ink}"/></g>`+mv(0,30,1.6,0,`<rect x="510" y="70" width="20" height="26" fill="#fff" stroke="${K.ink}" stroke-width="2"/>`)+label(520,170,'Ủng hộ luật',K.pur),
  millions:bg(K.wall)+`<circle cx="90" cy="200" r="12" fill="${K.grn}" class="a-blink"/><text x="90" y="250" text-anchor="middle" class="st2">×1</text>`+
   Array.from({length:120},(_,i)=>`<circle cx="${240+(i%15)*26}" cy="${70+Math.floor(i/15)*34}" r="9" fill="${K.grn}" class="a-pop" style="animation-delay:${(i%15)*.08+Math.floor(i/15)*.12}s"/>`).join('')+`<text x="420" y="370" text-anchor="middle" class="st2">× hàng triệu</text>`,
  limitInd:bg(K.wall,330)+`<rect x="120" y="90" width="400" height="20" fill="${K.wood}"/><rect x="120" y="230" width="400" height="20" fill="${K.wood}"/>`+
   [0,1,2].map(i=>`<rect x="${150+i*60}" y="40" width="44" height="50" rx="4" fill="#74C0FC" stroke="${K.ink}" stroke-width="2"/>`).join('')+label(210,140,'15k',K.ink)+
   `<g class="a-fade"><rect x="400" y="40" width="44" height="50" rx="4" fill="#D3F9D8" stroke="${K.grn}" stroke-width="3"/><path d="M422 80c-10-3-12-14-3-21c4 6 10 13 3 21z" fill="${K.grn}"/></g>`+label(430,140,'45k',K.grn)+
   [0,1].map(i=>`<rect x="${380+i*60}" y="180" width="44" height="50" rx="4" fill="none" stroke="${K.line}" stroke-width="3" stroke-dasharray="6 5"/>`).join('')+`<g class="a-eyes">${P(320,360,K.pur,{s:.9})}</g>`,
  gears:bg('#EAF3EC')+gear(190,250,90,K.red,0,'Chính phủ')+gear(365,170,80,K.ora,1,'Doanh nghiệp')+gear(520,270,70,K.blue,0,'Cá nhân'),
  /* ----- 2.5 animals and biodiversity ----- */
  habitat:bg('#E3F4E6',320)+[0,1,2,3,4,5,6].map(i=>`<g class="a-fade" style="animation-delay:${i*.4}s">${tree(80+i*70,320,.9)}</g>`).join('')+office(30,190,90,130)+
   `<g class="a-drive" style="animation-duration:8s"><g transform="translate(0 345)"><rect x="0" y="-40" width="70" height="34" rx="4" fill="${K.yel}" stroke="${K.ink}" stroke-width="3"/><path d="M70 -20l26 10v14" stroke="${K.ink}" stroke-width="5" fill="none"/><circle cx="16" cy="0" r="10" fill="${K.ink}"/><circle cx="54" cy="0" r="10" fill="${K.ink}"/></g></g>`+
   mv(60,0,3,0,animal(530,330,.9)),
  ecosystem:bg('#E3F4E6')+(()=>{const N=[[320,70,'Chim'],[160,170,'Rắn'],[480,170,'Ếch'],[230,300,'Côn trùng'],[420,300,'Cây cỏ']],E=[[0,1],[0,2],[1,2],[2,3],[1,3],[3,4],[2,4]];
    return E.map(([a,b])=>`<path d="M${N[a][0]} ${N[a][1]}L${N[b][0]} ${N[b][1]}" stroke="${a===2||b===2?K.red:K.grn}" stroke-width="5"${a===2||b===2?' class="a-blink"':''}/>`).join('')+N.map(([x,y,t],i)=>`<g${i===2?' class="a-fade"':''}><circle cx="${x}" cy="${y}" r="46" fill="#fff" stroke="${i===2?K.red:K.grn}" stroke-width="5"/><text x="${x}" y="${y+6}" text-anchor="middle" class="st5">${t}</text></g>`).join('')})(),
  zoo:bg('#E3F4E6',330)+`<rect x="60" y="120" width="380" height="210" fill="#D3F9D8"/>`+Array.from({length:20},(_,i)=>`<path d="M${60+i*20} 330V200" stroke="${K.ink}" stroke-width="4"/>`).join('')+`<path d="M60 200H440" stroke="${K.ink}" stroke-width="5"/>`+
   animal(200,300,1.1)+`<g class="a-pop">${animal(320,310,.55,'#C08457')}</g>`+heart(270,150,2,K.red)+
   [0,1,2].map(i=>P(500+i*44,360,[K.blue,K.ora,K.pur][i],{s:.55})).join('')+label(540,180,'Bảo tồn',K.grn),
  cage:bg('#2B3346',330)+`<g opacity=".35">${[0,1,2].map(i=>tree(470+i*60,330,.9)).join('')}</g>`+`<rect x="80" y="170" width="300" height="160" fill="#495057"/>`+
   `<g class="a-pace">${animal(130,322,.8)}</g>`+Array.from({length:16},(_,i)=>`<path d="M${80+i*20} 330V170" stroke="#ADB5BD" stroke-width="5"/>`).join('')+`<rect x="80" y="166" width="300" height="10" fill="#ADB5BD"/>`,
  testing:bg('#F1F3F5',330)+`<path d="M140 130h40v70l40 90h-120l40 -90z" fill="#A5D8FF" stroke="${K.ink}" stroke-width="4" stroke-linejoin="round"/>`+[0,1,2].map(i=>`<circle cx="${150+i*14}" cy="${250-i*20}" r="6" fill="#fff" class="a-steam" style="animation-delay:${i*.5}s"/>`).join('')+
   `<rect x="250" y="250" width="120" height="80" rx="6" fill="#fff" stroke="${K.ink}" stroke-width="4"/><g class="a-pace" style="animation-duration:1.6s"><ellipse cx="280" cy="310" rx="20" ry="12" fill="#DEE2E6" stroke="${K.ink}" stroke-width="2"/><circle cx="296" cy="302" r="5" fill="#FFC9C9"/></g>`+
   `<g transform="translate(500 230)"><rect x="-14" y="-10" width="28" height="70" rx="5" fill="${K.ink}"/><path d="M-10 -10v-34q10 -14 20 0v34z" fill="${K.red}"/><path d="M-50 -60L50 70M50 -60L-50 70" stroke="${K.red}" stroke-width="9" stroke-linecap="round" class="a-blink"/></g>`+label(500,330,'EU · 2013',K.ink),
  /* ----- 2.6 road safety and school runs ----- */
  road3:bg('#E3F4E6',230)+`<path d="M0 260H640V380H0Z" fill="${K.grey}"/><path d="M0 320H640" stroke="#fff" stroke-width="5" stroke-dasharray="26 18"/>`+[0,1,2,3,4,5].map(i=>`<rect x="${380+i*18}" y="262" width="10" height="116" fill="#fff"/>`).join('')+
   `<g class="a-drive" style="animation-duration:7s">${carS(310,K.red)}</g><g transform="translate(560 260)"><path d="M0 0V-150" stroke="${K.ink}" stroke-width="6"/><rect x="-18" y="-220" width="36" height="80" rx="8" fill="${K.ink}"/><circle cx="0" cy="-200" r="10" fill="${K.red}" class="a-blink"/><circle cx="0" cy="-160" r="10" fill="#51CF66" class="a-blink" style="animation-delay:1.1s"/></g>`+
   `<g transform="translate(100 230)"><path d="M0 0V-110" stroke="${K.ink}" stroke-width="5"/><circle cx="0" cy="-130" r="30" fill="#fff" stroke="${K.red}" stroke-width="8"/><text x="0" y="-122" text-anchor="middle" class="st2">40</text></g>`,
  enforce:bg('#1B2A44',330)+`<rect y="330" width="640" height="70" fill="#495057"/>`+P(300,330,'#2F9E44',{acc:'<rect x="24" y="-56" width="16" height="28" rx="4" fill="#FAB005"/>'})+`<rect x="282" y="236" width="36" height="12" fill="${K.yel}"/>`+
   `<g transform="translate(120 330)">${scooter(K.blue,K.ora)}</g>`+`<g transform="translate(420 160)"><rect x="0" y="0" width="120" height="60" rx="10" fill="#fff" stroke="${K.ink}" stroke-width="4"/><text x="60" y="40" text-anchor="middle" class="st1">0,00</text></g>`+
   `<g class="a-pop" style="animation-delay:.8s"><rect x="440" y="250" width="110" height="60" rx="6" fill="#FFE3E3" stroke="${K.red}" stroke-width="4"/><text x="495" y="288" text-anchor="middle" class="st2">PHẠT</text></g>`+
   `<g transform="translate(560 90)"><path d="M-14 -30h28l-4 40h-20z" fill="${K.yel}"/><path d="M-26 -40L26 20" stroke="${K.red}" stroke-width="7"/></g>`,
  campaign:bg('#E3F4FF',330)+`<path d="M140 330V120" stroke="${K.ink}" stroke-width="8"/><path d="M140 140l60 -40v100z" fill="${K.grey}" stroke="${K.ink}" stroke-width="4"/>`+[0,1,2].map(i=>`<path d="M${216+i*22} ${110-i*8}q${14+i*6} ${40+i*8} 0 ${80+i*16}" stroke="${K.ora}" stroke-width="6" fill="none" class="a-blink" style="animation-delay:${i*.3}s"/>`).join('')+
   `<g class="a-pop"><rect x="320" y="80" width="280" height="160" rx="10" fill="#fff" stroke="${K.ink}" stroke-width="5"/><text x="460" y="140" text-anchor="middle" class="st2">Đã uống rượu bia</text><text x="460" y="180" text-anchor="middle" class="st2" style="fill:#B42318">Không lái xe</text></g><path d="M460 240V330" stroke="${K.ink}" stroke-width="7"/>`,
  schoolBus:bg('#E3F4E6',330)+`<rect y="330" width="640" height="70" fill="${K.grey}"/>`+home(470,250,130,80,K.ora)+P(540,330,K.pur,{s:.85,acc:'<path d="M20 -50l16 -30" stroke="#8E3FB0" stroke-width="9" stroke-linecap="round" class="a-blink"/>'})+
   `<g class="a-drive" style="animation-duration:8s">${bus(0,380,K.yel,190).replace('#E7F5FF','#FFF9DB')}</g>`+[0,1,2].map(i=>P(330+i*30,330,[K.blue,K.red,K.grn][i],{s:.5})).join('')+gov(110,330,.6)+mv(120,-40,2.4,0,coin(150,250,12))};
  /* ideas per slide: [scene, Vietnamese idea (with .vt vocab), English to note (collocation) or ''] */
  /* scene order follows the 3-tier frame without showing it: the problem and its cause → who pays → individuals → businesses → government */
  const NB={
   n1a:[['greenhouse','Đốt than, dầu, khí đốt (<span class="vt" data-en="fossil fuels">nhiên liệu hóa thạch</span>) thải CO2 giữ nhiệt lại: nguyên nhân chính của <span class="vt" data-en="climate change">biến đổi khí hậu</span>','greenhouse gases'],
        ['extreme','Hậu quả: bão, lũ, hạn hán, nắng nóng: <span class="vt" data-en="extreme weather">thời tiết cực đoan</span>; nước biển dâng',''],
        ['mekong','Đồng bằng sông Cửu Long: xâm nhập mặn, sụt lún; Việt Nam thuộc nhóm chịu ảnh hưởng nặng','saltwater intrusion']],
   n1b:[['smog','Đô thị: xe máy, công trường, nhà máy, đốt rơm rạ cùng lúc → <span class="vt" data-en="air pollution">ô nhiễm không khí</span>',''],
        ['lungs','Hậu quả trực tiếp: bệnh hô hấp, tim mạch. Không chỉ là vấn đề môi trường mà là khủng hoảng sức khỏe','a health crisis'],
        ['deplete','Phá rừng, hút nước ngầm, khai thác cát, đánh bắt cá: tiền nhanh nhưng <span class="vt" data-en="deplete natural resources">làm cạn kiệt tài nguyên</span>',''],
        ['border','<span class="vt" data-en="carbon emissions">Khí thải carbon</span> không dừng ở biên giới → cần hợp tác quốc tế','international cooperation']],
   n2a:[['singleUse','Túi nilon, ống hút, hộp xốp, chai nước: <span class="vt" data-en="single-use plastics">nhựa dùng một lần</span>, dùng vài phút rồi bỏ',''],
        ['micro','Hàng trăm năm mới phân hủy; vỡ thành vi nhựa → ra biển → vào chuỗi thức ăn','microplastics'],
        ['packaging','<span class="vt" data-en="excessive packaging">Bao bì quá mức</span> do nhà sản xuất, nhà bán lẻ quyết định, không phải người mua',''],
        ['landfill','Phần lớn rác vẫn chở ra <span class="vt" data-en="landfill">bãi chôn lấp</span>; ngân sách xử lý rác do cả cộng đồng trả','']],
   n2b:[['hierarchy','Thứ tự ưu tiên: <span class="vt" data-en="reduce, reuse, recycle">giảm, tái sử dụng, tái chế</span>. Tái chế đứng cuối: vẫn tốn năng lượng, nhiều loại nhựa không tái chế được',''],
        ['levy','Luật đổi hành vi nhanh: Ireland thu phí túi nilon từ 2002, lượng túi dùng giảm mạnh chỉ sau thời gian ngắn','a plastic bag charge'],
        ['sortSource','Luật Bảo vệ môi trường 2020: hộ gia đình <span class="vt" data-en="sort waste at source">phân loại rác tại nguồn</span> từ 1/1/2025',''],
        ['epr','EPR: nhà sản xuất thu hồi, tái chế bao bì → giảm rác <b>từ gốc</b>','<span class="vt" data-en="recycling scheme">chương trình tái chế</span>']],
   n3a:[['renewable','Điện mặt trời, gió, thủy điện thải rất ít khí nhà kính: <span class="vt" data-en="renewable energy">năng lượng tái tạo</span>',''],
        ['renewLimit','Hạn chế: phụ thuộc thời tiết, cần lưu trữ, vốn đầu tư ban đầu lớn','high upfront costs'],
        ['carbonTax','<span class="vt" data-en="carbon tax">Thuế carbon</span>: <span class="vt" data-en="polluter pays principle">ai gây ô nhiễm người đó trả</span> → doanh nghiệp đầu tư công nghệ sạch','']],
   n3b:[['metro','Metro, xe buýt, làn xe đạp, trạm sạc: <span class="vt" data-en="green infrastructure">hạ tầng xanh</span> quyết định người dân có sống xanh được hay không',''],
        ['noChoice','Chưa có lựa chọn thay thế tiện lợi → kêu gọi bỏ xe máy rất khó thành công','convenient alternatives'],
        ['efficiency','Cách rẻ nhất: thiết bị tiết kiệm điện, nhà cách nhiệt, tắt thiết bị không dùng: <span class="vt" data-en="energy efficiency">sử dụng năng lượng hiệu quả</span>, phát triển <span class="vt" data-en="sustainable">bền vững</span>','']],
   n4a:[['govTools','Chính phủ: luật và lệnh cấm, thuế phí, trợ giá, hạ tầng xanh → đổi hành vi cả xã hội cùng lúc: quy mô lớn nhất','on a large scale'],
        ['csr','Doanh nghiệp đổi khi bị luật hoặc <span class="vt" data-en="consumer pressure">áp lực người tiêu dùng</span> ép: <span class="vt" data-en="corporate social responsibility">trách nhiệm xã hội của doanh nghiệp</span>',''],
        ['greenwash','<span class="vt" data-en="greenwashing">Tẩy xanh</span>: quảng cáo thân thiện môi trường, thực chất đổi rất ít',''],
        ['passOn','Bị phạt, bị đánh thuế → một phần chi phí đẩy sang người mua qua giá bán','pass costs on to consumers']],
   n4b:[['paths3','Cá nhân tác động qua 3 đường: tiêu dùng, tạo chuẩn mực, ủng hộ chính sách: <span class="vt" data-en="individual responsibility">trách nhiệm cá nhân</span>',''],
        ['millions','Một người thì nhỏ, hàng triệu người cùng làm → <span class="vt" data-en="make a tangible difference">tạo khác biệt thực sự</span>: <span class="vt" data-en="collective action">hành động tập thể</span>',''],
        ['limitInd','Giới hạn: hàng <span class="vt" data-en="eco-friendly">thân thiện môi trường</span> thường đắt hơn hoặc không có sẵn',''],
        ['gears','Các tầng phụ thuộc nhau: luật cần dân ủng hộ; dân cần hạ tầng; doanh nghiệp đổi khi luật và khách cùng ép','shared responsibility']],
   n5a:[['habitat','Phá rừng, đô thị hóa, nông nghiệp → <span class="vt" data-en="habitat loss">mất môi trường sống</span>; thêm săn bắt, buôn bán → <span class="vt" data-en="endangered species">loài có nguy cơ tuyệt chủng</span>',''],
        ['ecosystem','Mất một loài có thể làm đứt gãy cả hệ sinh thái: mất <span class="vt" data-en="biodiversity">đa dạng sinh học</span>','']],
   n5b:[['zoo','Sở thú hiện đại: nhân giống, nghiên cứu, giáo dục: <span class="vt" data-en="conservation">bảo tồn</span>','breeding programmes'],
        ['cage','Nuôi nhốt gây căng thẳng, nhất là loài cần không gian rộng: <span class="vt" data-en="animal welfare">phúc lợi động vật</span>. Bảo vệ môi trường sống tự nhiên là giải pháp lâu dài',''],
        ['testing','<span class="vt" data-en="animal testing">Thử nghiệm trên động vật</span>: giúp làm ra thuốc cứu người nhưng gây đau đớn. EU cấm thử mỹ phẩm từ 2013 → chỉ chấp nhận khi phục vụ y học, chưa có cách thay thế','']],
   n6a:[['road3','Khung 3 tầng cho mọi đề "ai chịu trách nhiệm": <span class="vt" data-en="road safety">an toàn giao thông</span> = người lái cẩn thận + xe đạt chuẩn + luật, thiết kế đường an toàn',''],
        ['enforce','Luật chỉ hiệu quả khi có <span class="vt" data-en="law enforcement">thực thi pháp luật</span> nghiêm: nồng độ cồn bằng 0, mức phạt tăng mạnh từ 2025','<span class="vt" data-en="drink-driving">lái xe khi đã uống rượu bia</span>'],
        ['campaign','Đi kèm <span class="vt" data-en="public awareness campaign">chiến dịch nâng cao nhận thức</span>: đổi thói quen, không chỉ phạt',''],
        ['schoolBus','Xe buýt trường học miễn phí: bớt tắc đường, giúp nhà thu nhập thấp nhưng tốn ngân sách; cha mẹ vẫn lo an toàn hằng ngày: <span class="vt" data-en="shared responsibility">trách nhiệm chung</span>','']]};
const ANC={greenhouse:[230,200],extreme:[300,170],mekong:[250,200],smog:[400,250],lungs:[320,230],deplete:[330,270],border:[320,140],singleUse:[300,230],micro:[200,190],packaging:[410,215],landfill:[470,180],hierarchy:[320,100],levy:[244,160],sortSource:[420,300],epr:[250,205],renewable:[430,130],renewLimit:[415,210],carbonTax:[300,240],metro:[120,157],noChoice:[380,250],efficiency:[320,238],govTools:[180,150],csr:[300,250],greenwash:[220,84],passOn:[490,200],paths3:[320,250],millions:[420,170],limitInd:[430,140],gears:[290,215],habitat:[530,290],ecosystem:[480,170],zoo:[320,290],cage:[230,290],testing:[500,230],road3:[320,300],enforce:[480,190],campaign:[460,160],schoolBus:[330,300]};
const ZONE={greenhouse:'tc',extreme:'bl',mekong:'tr',smog:'tc',lungs:'tl',deplete:'tc',border:'bl',singleUse:'tc',micro:'tr',packaging:'tl',landfill:'tl',hierarchy:'br',levy:'tr',sortSource:'tl',epr:'br',renewable:'tc',renewLimit:'tr',carbonTax:'tr',metro:'tc',noChoice:'tl',efficiency:'tl',govTools:'tr',csr:'tl',greenwash:'tr',passOn:'tl',paths3:'bl',millions:'tl',limitInd:'tl',gears:'tl',habitat:'tl',ecosystem:'tl',zoo:'tl',cage:'tr',testing:'tl',road3:'tc',enforce:'tl',campaign:'bl',schoolBus:'tl'};
  /* full-screen scene (16:9 slice of the 640×400 drawing); on click the idea grows out of a point in the scene along a pointer line, like a caption on a short video */
  const AP=k=>{const [ax,ay]=ANC[k]||[320,200];return [ax/640*100,Math.max(4,Math.min(96,(ay-20)/360*100))]};

  const V=(vn,en)=>`<span class="vt" data-en="${en}">${vn}</span>`;
  /* file names spelled out so the offline export can inline them */
  const PF={jamhcm:'jamhcm.jpg',fruitvendor:'fruitvendor.jpg',emptymarket:'emptymarket.jpg',dongxuan:'dongxuan.jpg',assembly:'assembly.jpg',metro2:'metro2.jpg',metrohcm:'metro-hcm.jpg',xeom:'xeom.jpg',factoryvn:'factoryvn.jpg'};
  const IM={jamhcm:[1280/854,'Giờ cao điểm ở TP. Hồ Chí Minh'],fruitvendor:[1280/853,'Gánh hàng rong ở Hà Nội'],emptymarket:[16/9,'Một khu chợ hàng khô'],
   dongxuan:[4/3,'Chợ Đồng Xuân, Hà Nội'],assembly:[1280/858,'Nhà Quốc hội, Hà Nội'],metro2:[4/3,'Tuyến metro Cát Linh – Hà Đông'],
   metrohcm:[16/9,'Nhìn từ tuyến metro số 1, TP. Hồ Chí Minh'],xeom:[1280/852,'Xe máy trên phố']};
  /* scene -> [[photo, x%, y% on the photo, heading, explanation], ...] shown right after that scene's idea; every photo is used once */
  const RL={
   smog:[['jamhcm',55,45,'Mỗi sáng, mỗi chiều','Hàng triệu xe máy, ô tô cùng nổ máy trên những con đường ngắn. Giao thông là một trong những nguồn chính gây '+V('ô nhiễm không khí','air pollution')+' ở các thành phố lớn.']],
   singleUse:[['fruitvendor',53,72,'Mua vài quả cũng được một túi','Túi nilon rẻ, tiện, dùng vài phút rồi bỏ. Cả ngày, mỗi gánh hàng phát đi hàng chục chiếc.']],
   packaging:[['emptymarket',30,45,'Gói trong gói','Hàng khô được chia nhỏ vào từng túi nhựa, rồi lại cho vào túi to. Người mua gần như không được chọn cách đóng gói.']],
   levy:[['dongxuan',50,62,'Ở chợ thì sao?','Ở chợ truyền thống, túi nilon vẫn thường được cho không. Thu phí chỉ ở siêu thị thì khách dễ chuyển sang chợ.']],
   sortSource:[['assembly',50,50,'Luật Bảo vệ môi trường 2020','Quốc hội thông qua ngày 17/11/2020. Luật bắt buộc phân loại rác tại nguồn và giao cho nhà sản xuất trách nhiệm thu hồi, tái chế bao bì (EPR). Thực tế còn chậm vì thiếu xe, điểm thu gom riêng.']],
   metro:[['metro2',62,55,'Tuyến metro đầu tiên','Cát Linh – Hà Đông chạy từ 6/11/2021.'],
          ['metrohcm',50,62,'Metro số 1, TP. Hồ Chí Minh','Bến Thành – Suối Tiên chạy từ 22/12/2024. Có metro, người dân mới có lựa chọn thay cho xe máy.']],
   noChoice:[['xeom',55,55,'Xe máy: đến tận cửa','Đi vào mọi ngõ nhỏ, chở người, chở hàng. Hà Nội đặt lộ trình hạn chế xe máy chạy xăng trong Vành đai 1 từ 1/7/2026 (Chỉ thị 20/CT-TTg, 7/2025): hạ tầng thay thế phải đi trước.']]};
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
const ASP=[['smog','Khí hậu & ô nhiễm','Nguồn thải, hậu quả','t1','#2B8A3E'],['bag','Rác, nhựa & bao bì','Từ gốc, phân loại, tái chế','t2','#C25E0C'],
  ['solar','Năng lượng xanh','Tái tạo, thuế carbon, metro','t3','#1F5FD6'],['tiers','Ai chịu trách nhiệm','Chính phủ · doanh nghiệp · cá nhân','t4','#8E3FB0'],
  ['animal','Động vật','Đa dạng sinh học, sở thú','t5','#0E7490'],['road','Trách nhiệm cộng đồng','Giao thông, đưa đón','t6','#B42318']];
const MORE=[['ax1','Ngân sách'],['hospital','Sức khỏe'],['ax6','Du lịch']];
/* --- overview hub: six areas, three a side --- */
const ov=$('#sOver');
if(ov){const P=[[17,15],[17,45],[17,75],[83,15],[83,45],[83,75]];
  ov.innerHTML=`<div class="hdr"><h2>Môi trường & trách nhiệm: 6 mảng</h2></div><div class="hub h6">
   <svg class="hubln" viewBox="0 0 100 100" preserveAspectRatio="none">${P.map((p,i)=>`<line pathLength="1" data-s="${i+1}" x1="50" y1="46" x2="${p[0]}" y2="${p[1]}" style="--c:${ASP[i][4]}"/>`).join('')}
<line class="faint" data-s="7" x1="50" y1="56" x2="50" y2="86"/></svg>
   <div class="hubc"><span class="mg" data-mg="ax3"></span><b>Môi trường</b></div>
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
 [['Đốt nhiên liệu hóa thạch → khí nhà kính','Xe, công trường, đốt rơm rạ → bụi mịn'],['Chính sách, công nghiệp: quy mô lớn nhất','Khí thải vượt biên giới → hợp tác quốc tế'],'ĐBSCL: xâm nhập mặn, sụt lún',['climate change','carbon emissions','fossil fuels']],
 [['Nhựa dùng một lần, vi nhựa','Bao bì quá mức: nhà sản xuất quyết định'],['Giảm từ gốc; giảm → tái sử dụng → tái chế','Phí túi nilon; EPR'],'Luật BVMT 2020: phân loại rác từ 1/1/2025',['single-use plastics','excessive packaging','sort waste at source']],
 [['Năng lượng tái tạo phụ thuộc thời tiết, vốn lớn','Chưa có lựa chọn thay thế → khó bỏ xe máy'],['Thuế carbon: ai gây ô nhiễm người đó trả','Hạ tầng xanh, tiết kiệm năng lượng'],'Metro Cát Linh 2021 · Bến Thành – Suối Tiên 2024',['renewable energy','carbon tax','polluter pays principle']],
 [['Doanh nghiệp chỉ đổi khi bị ép; tẩy xanh','Đồ xanh đắt, không có sẵn'],['Chính phủ: luật, thuế, trợ giá, hạ tầng','Cá nhân: tiêu dùng, chuẩn mực, lá phiếu'],'Các tầng phụ thuộc nhau',['collective action','consumer pressure','greenwashing']],
 [['Mất môi trường sống, săn bắt','Nuôi nhốt gây căng thẳng; thử nghiệm gây đau'],['Bảo tồn, nhân giống; giữ rừng','Thử nghiệm chỉ khi phục vụ y học'],'EU cấm thử mỹ phẩm trên động vật từ 2013',['endangered species','habitat loss','animal welfare']],
 [['Tai nạn: người lái, xe, đường, luật','Đưa đón con: tắc đường, chi phí'],['Luật + thực thi nghiêm + nhận thức','Xe buýt trường học; cha mẹ vẫn chịu trách nhiệm'],'Nồng độ cồn bằng 0 · mức phạt tăng từ 2025',['road safety','law enforcement','drink-driving']]];
const sm=$('#sSum');
if(sm){sm.dataset.steps=6;
  sm.innerHTML=`<div class="hdr"><h2>Tổng hợp kiến thức nền</h2></div><div class="sumg s6">${SUM.map((c,i)=>`<div class="sumc" data-s="${i+1}" style="--c:${ASP[i][4]}">
   <div class="sumh"><span class="mg" data-mg="${ASP[i][0]}"></span><b>${ASP[i][1]}</b></div>
   <div class="sumr r"><em>Vấn đề</em><ul>${c[0].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr g"><em>Giải pháp</em><ul>${c[1].map(x=>`<li>${x}</li>`).join('')}</ul></div>
   <div class="sumr v"><em>Việt Nam</em><p>${c[2]}</p></div>
   <div class="sumv">${c[3].map(k=>{const v=VM[k];return v?`<span class="vt" data-en="${v[1]}">${v[2]}</span>`:''}).join('')}</div></div>`).join('')}</div>`;
  STEP.sSum=(s,n)=>{n===6?SFX.chime():n?SFX.pop(n):SFX.tick()}}
})();

/* ================= the topic's own frame: responsibility in 3 tiers, bottom up; then the 4 follow-up questions ================= */
(()=>{const f=$('#sFrame');if(!f)return;
 const T=[['tiers','Cá nhân','Thói quen, lựa chọn tiêu dùng, ý thức','Nhỏ từng người, cộng dồn thì lớn','#1F5FD6'],
          ['bag','Doanh nghiệp','Quy trình sản xuất, bao bì, chuỗi cung ứng','Lớn, nhưng thường chỉ đổi khi luật hoặc khách hàng ép','#C25E0C'],
          ['ax1','Chính phủ, hệ thống','Luật, thuế, trợ giá, hạ tầng','Tạo "luật chơi" cho hai tầng dưới','#B42318']];
 const Q=[['Rào cản','Vì sao tầng này chưa làm?'],['Quy mô','Một người, một công ty làm thì được bao nhiêu? Hàng triệu người thì sao?'],['Ai chịu thiệt','Ai đang trả giá mà không phải người gây ra?'],['Nối các tầng','Nếu chỉ tầng này làm, tầng khác không làm thì sao?']];
 f.dataset.steps=6;
 f.innerHTML=`<div class="hdr"><h2>Khung tư duy trục 3 · Trách nhiệm 3 tầng</h2></div>
 <div class="t3w"><div class="t3st">${T.map((t,i)=>`<div class="t3t" data-s="${i+1}" style="--c:${t[4]}"><span class="mg" data-mg="${t[0]}"></span><div><b><i>${i+1}</i>${t[1]}</b><p>${t[2]}</p><em>${t[3]}</em></div></div>`).reverse().join('')}
   <p class="t3dep" data-s="4">Các tầng phụ thuộc nhau: <b>tầng trên quyết định quy mô</b>, tầng dưới tạo áp lực và ủng hộ.</p></div>
  <div class="t3q" data-s="5"><span class="lab">Mỗi tầng: làm được gì cụ thể? Rồi hỏi tiếp</span>${Q.map(q=>`<div class="t3qq"><b>${q[0]}</b><p>${q[1]}</p></div>`).join('')}
   <p class="fmend" data-s="6">Dùng được cả cho đề ngoài môi trường: an toàn giao thông, đưa đón học sinh, béo phì, sức khỏe cộng đồng.</p></div></div>`;
 STEP.sFrame=(s,n)=>{n===6?SFX.chime():n===4?SFX.whoosh():n?SFX.pop(n+1):SFX.tick()}})();

/* worked example (document section 1): each raw idea, the follow-up question, the answer and the Super Idea it leads to */
(()=>{const f=$('#sFrameEx');if(!f)return;
 const C=[['Cá nhân','Mang túi vải','Một người thì thay đổi được gì?','Một túi không đáng kể; hàng triệu túi mỗi ngày thành núi rác','14','Collective Action Problem'],
          ['Cá nhân','Mang túi vải','Vì sao chưa làm?','Chợ không có lựa chọn khác; túi vải đắt hơn','15','Structural Barriers'],
          ['Doanh nghiệp','Giảm bao bì','Vì sao chưa làm?','Bao bì đẹp bán chạy, khách thích','17','Consumer-driven Production'],
          ['Doanh nghiệp','Rác bao bì','Ai trả cái giá của rác?','Người sống gần bãi rác; ngân sách xử lý rác','13','Negative Externalities'],
          ['Cá nhân + doanh nghiệp','Túi nilon rẻ, tiện ngay','Còn lâu dài thì sao?','Mất hàng trăm năm mới phân hủy','16','Short-term Gains versus Long-term Sustainability'],
          ['Chính phủ','Thu phí túi nilon','Nếu chỉ nhà nước làm?','Không có ý thức người dân thì luật dễ bị lách','18','Shared Responsibility']];
 f.dataset.steps=13;
 f.innerHTML=`<div class="hdr"><h2>Trách nhiệm 3 tầng · ví dụ có đường đi</h2></div>
 <div class="fx2"><div class="fxp"><span class="mg" data-mg="bag"></span><p><span class="lab">Đề</span>Ai chịu trách nhiệm giảm rác thải nhựa?</p></div>
  <div class="fxg g6">${C.map((c,i)=>`<div class="fxc" data-s="${i*2+1}"><em>${c[0]}</em><b class="fxraw">${c[1]}</b>
    <p class="fxq"><i>Hỏi tiếp</i>${c[2]}</p><div class="fxa" data-s="${i*2+2}"><span>→ ${c[3]}</span><span class="si"><i>${c[4]}</i>${c[5]}</span></div></div>`).join('')}</div>
  <p class="fxend" data-s="13"><b>Kết luận mạnh nhất:</b> ba tầng phụ thuộc nhau. Nhà nước đặt luật, doanh nghiệp đổi cách sản xuất, người dân đổi thói quen.</p></div>`;
 STEP.sFrameEx=(s,n)=>{n===13?SFX.chime():n%2===0&&n?SFX.ding():n?SFX.pop(3):SFX.tick()}})();

/* ================= Tự chốt Super Ideas: example → why (A → B → C) → still true elsewhere? → name; one example per step, click a box to reveal ================= */
(()=>{const s=$('#sSuper');if(!s)return;
 const R=[['Người đi ô tô hưởng tiện lợi, cả thành phố chịu khói bụi','Khí hậu & ô nhiễm',['Lợi ích riêng','Chi phí ẩn cho xã hội (ô nhiễm, tắc đường)','Cộng đồng gánh','Cần thuế hoặc quy định'],'13','Negative Externalities','Ngoại tác tiêu cực','xe cá nhân, ô nhiễm công nghiệp, thời trang nhanh, du lịch, thuế carbon'],
  ['Một túi nilon không đáng kể, hàng triệu túi mỗi ngày thành núi rác','Rác, nhựa & bao bì',['Từng người không làm','Hành vi có hại cộng dồn','Thiệt hại môi trường quy mô lớn'],'14','Collective Action Problem','Vấn đề hành động tập thể','tái chế, tiết kiệm nước, rác nhựa, biến đổi khí hậu, tiêu thụ năng lượng'],
  ['Chưa có metro thuận tiện thì người dân khó bỏ xe máy','Năng lượng & giao thông xanh',['Hạ tầng thiếu','Ít lựa chọn bền vững','Phụ thuộc cách làm có hại'],'15','Structural Barriers','Rào cản mang tính hệ thống','giao thông công cộng, tái chế, ăn uống lành mạnh, tập thể dục, năng lượng tái tạo, trách nhiệm của chính phủ'],
  ['Khai thác cát, phá rừng mang lại tiền nhanh nhưng làm cạn tài nguyên','Khí hậu & ô nhiễm',['Khai thác kinh tế trước mắt','Cạn kiệt tài nguyên','Suy thoái sinh thái','Thiệt hại kinh tế, xã hội lâu dài'],'16','Short-term Gains versus Long-term Sustainability','Lợi ích trước mắt và phát triển bền vững','du lịch, phát triển kinh tế, phá rừng, công nghiệp hóa, tài nguyên thiên nhiên'],
  ['Khách hàng chọn sản phẩm ít bao bì, siêu thị đổi cách đóng gói','Ai chịu trách nhiệm',['Sở thích người mua đổi','Nhu cầu thị trường đổi','Doanh nghiệp thích nghi','Sản xuất bền vững hơn'],'17','Consumer-driven Production','Sản xuất do nhu cầu tiêu dùng chi phối','chủ nghĩa tiêu dùng, quảng cáo, thời trang nhanh, bao bì, trách nhiệm doanh nghiệp'],
  ['Nhà nước bắt phân loại rác, doanh nghiệp thu hồi bao bì, người dân phân loại tại nhà','Rác, nhựa & bao bì',['Chính phủ đặt luật','Doanh nghiệp đổi sản xuất','Cá nhân đổi thói quen','Giải pháp lâu dài'],'18','Shared Responsibility','Trách nhiệm đa chủ thể','biến đổi khí hậu, béo phì, tội phạm, sức khỏe cộng đồng, tắc đường, an ninh mạng']];
 s.dataset.steps=R.length+1;
 s.innerHTML=`<div class="hdr"><h2>Tự chốt Super Ideas</h2><ol class="sp3"><li><i>1</i>Chọn ví dụ</li><li><i>2</i>Hỏi vì sao: A → B → C</li><li><i>3</i>Còn đúng ở đâu? Đặt tên</li></ol></div>
 <div class="one spw">${R.map((r,i)=>`<div class="spr" data-o="${i+1}">
   <div class="spx"><span class="lab">Kiến thức nền · ${r[1]}</span><p>${r[0]}</p></div>
   <div class="spcol"><div class="spb" tabindex="0"><span class="lab">Vì sao? Cơ chế</span><div class="spa spch">${r[2].map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('')}</div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Super Idea</span><div class="spa"><b class="spn"><i>${r[3]}</i>${r[4]}</b><span class="spvn">${r[5]}</span></div><p class="spph">?</p></div>
    <div class="spb" tabindex="0"><span class="lab">Dùng cho đề nào khác?</span><div class="spa"><p>${r[6]}</p></div><p class="spph">?</p></div></div></div>`).join('')}
  <div class="spr" data-o="${R.length+1}"><div class="spsum">${R.map(r=>`<span class="spn"><i>${r[3]}</i>${r[4]}</span>`).join('')}</div>
   <p class="spre"><b>Dùng lại từ chuyên đề khác:</b> 3 Economic Incentives và 6 Market Failure (Chuyên đề 1) cho đề thuế môi trường, quy định với doanh nghiệp · 24 Early Intervention (Chuyên đề 4) cho đề giáo dục môi trường cho trẻ.</p>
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
  <div class="rbs" data-s="2"><span class="lab">Câu mẫu · Thanh niên tình nguyện đáp lại Chủ chuỗi siêu thị</span><p><span class="cp"><b>While it is true that</b> one person refusing plastic bags makes little difference,</span> <span class="rp">this overlooks the combined effect of millions of consumers. When customers consistently choose products with less packaging, retailers are forced to change their practices in order to protect their sales.</span></p></div>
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
 A:{look:[['Environment',[3,6,13,14,15,16,17,18]],['Consumerism',[3,9,13,16,17]]],pick:[14,17,18],
  r:[{n:14,name:'Collective Action Problem',vn:'Vấn đề hành động tập thể',from:'Chuyên đề 3',use:'Thân bài 2 · câu 2',side:'rp',
      gen:['Từng người thấy việc mình nhỏ','Hành vi cộng dồn','Tác động quy mô lớn'],
      de:['Một người bỏ túi nilon: nhỏ','Hàng triệu người cùng bỏ, cùng phân loại rác','Tác động đáng kể'],
      kn:'Mảng 2.4: sức mạnh số đông; cá nhân tác động qua tiêu dùng, chuẩn mực, lá phiếu. Mảng 2.2: phân loại rác tại nguồn.',v:['make a tangible difference','sort waste at source']},
     {n:17,name:'Consumer-driven Production',vn:'Sản xuất do nhu cầu tiêu dùng chi phối',from:'Chuyên đề 3',use:'Thân bài 2 · câu 3',side:'rp',
      gen:['Sở thích người mua đổi','Nhu cầu thị trường đổi','Doanh nghiệp thích nghi','Sản xuất bền vững hơn'],
      de:['Khách ngừng mua hàng nhiều bao bì','Doanh số giảm','Nhà sản xuất giảm bao bì để giữ lợi nhuận'],
      kn:'Mảng 2.4: doanh nghiệp thường chỉ đổi khi có luật hoặc áp lực người tiêu dùng; cảnh giác với tẩy xanh.',v:['consumer pressure','excessive packaging']},
     {n:18,name:'Shared Responsibility',vn:'Trách nhiệm đa chủ thể',from:'Chuyên đề 3',use:'Thân bài 1 · câu 4–5 thân bài 2 · kết bài',side:'rp',
      gen:['Chính phủ đặt luật','Doanh nghiệp đổi sản xuất','Cá nhân đổi thói quen','Giải pháp lâu dài'],
      de:['Luật, hạ tầng cần dân chấp nhận','Cử tri ủng hộ → luật chặt hơn','Trách nhiệm cá nhân là nền của hành động tập thể'],
      kn:'Mảng 2.4: luật cần người dân ủng hộ mới thực thi được; người dân cần hạ tầng mới sống xanh được; doanh nghiệp đổi khi luật và khách cùng ép.',v:['individual responsibility','collective action']}]},
 B:{look:[['Environment',[3,6,13,14,15,16,17,18]],['Consumerism',[3,9,13,16,17]],['Advertising',[3,6,17,20]]],pick:[15,13,18],
  r:[{n:15,name:'Structural Barriers',vn:'Rào cản mang tính hệ thống',from:'Chuyên đề 3',use:'Thân bài 1 · phản bác',side:'cp',
      gen:['Hạ tầng, lựa chọn thiếu','Ít lựa chọn bền vững','Phụ thuộc cách làm có hại'],
      de:['Cửa hàng chỉ bán hàng đóng gói','Khách không có lựa chọn','Muốn tránh bao bì cũng không được'],
      kn:'Mảng 2.4: lựa chọn xanh thường đắt hơn hoặc không có sẵn; người mua chọn theo giá, trong vài giây.',v:['excessive packaging','eco-friendly']},
     {n:13,name:'Negative Externalities',vn:'Ngoại tác tiêu cực',from:'Chuyên đề 3',use:'Thân bài 2 · chuỗi chính',side:'rp',
      gen:['Lợi ích riêng','Chi phí ẩn cho xã hội','Cộng đồng gánh','Cần thuế, quy định'],
      de:['Nhà sản xuất quyết định cách đóng gói','Rác bao bì','Dân trả tiền thu gom, sống cạnh bãi rác'],
      kn:'Mảng 2.2: bao bì quá mức do nhà sản xuất quyết định; giảm từ gốc hiệu quả hơn trông chờ từng khách; phần lớn rác vẫn ra bãi chôn lấp.',v:['landfill','single-use plastics']},
     {n:18,name:'Shared Responsibility',vn:'Trách nhiệm đa chủ thể',from:'Chuyên đề 3',use:'Câu kết thân bài 2 · kết bài',side:'rp',
      gen:['Chính phủ đặt luật','Doanh nghiệp đổi sản xuất','Cá nhân đổi thói quen','Giải pháp lâu dài'],
      de:['Luật bắt thu hồi, tái chế (EPR)','Nhà sản xuất giảm bao bì','Khách hàng hỗ trợ'],
      kn:'Mảng 2.2: Luật Bảo vệ môi trường 2020 quy định trách nhiệm mở rộng của nhà sản xuất (EPR) và phân loại rác tại nguồn.',v:['recycling scheme','sort waste at source']}]},
 C:{look:[['Environment',[3,6,13,14,15,16,17,18]],['Taxation',[1,3,4,6,13]]],pick:[16,13,3],
  r:[{n:16,name:'Short-term Gains versus Long-term Sustainability',vn:'Lợi ích trước mắt và phát triển bền vững',from:'Chuyên đề 3',use:'Thân bài 1 · phản bác',side:'cp',
      gen:['Lợi ích trước mắt','Cạn kiệt, ô nhiễm','Suy thoái sinh thái','Thiệt hại lâu dài'],
      de:['Không bắt trả để giữ giá, giữ việc','Ô nhiễm tiếp diễn','Sông, đất, sức khỏe hỏng nhiều năm','Hóa đơn làm sạch còn lớn hơn'],
      kn:'Mảng 2.1: ô nhiễm gây bệnh hô hấp, tim mạch; khai thác quá mức làm cạn tài nguyên. Mảng 2.4: chi phí có thể bị đẩy sang giá bán.',v:['air pollution','deplete natural resources']},
     {n:13,name:'Negative Externalities',vn:'Ngoại tác tiêu cực',from:'Chuyên đề 3',use:'Thân bài 2 · chuỗi chính',side:'rp',
      gen:['Lợi ích riêng','Chi phí ẩn cho xã hội','Cộng đồng gánh','Cần thuế, quy định'],
      de:['Nhà máy xả thải, đỡ chi phí xử lý','Ngư dân, nông dân chịu thiệt','Bắt nhà máy trả: chi phí về lại doanh nghiệp'],
      kn:'Mảng 2.3: nguyên tắc ai gây ô nhiễm người đó trả. Việt Nam 2016: chất thải của Formosa làm cá chết dọc bờ biển bốn tỉnh miền Trung; công ty bồi thường 500 triệu USD.',v:['polluter pays principle','carbon emissions']},
     {n:3,name:'Economic Incentives',vn:'Khuyến khích kinh tế',from:'Chuyên đề 1',use:'Câu kết thân bài 2',side:'rp',
      gen:['Đổi giá, chi phí','Đổi lựa chọn có lợi nhất','Hành vi thay đổi'],
      de:['Ô nhiễm bị tính tiền','Sản xuất sạch thành rẻ hơn','Doanh nghiệp đầu tư lọc khí, công nghệ xanh'],
      kn:'Mảng 2.3: thuế carbon đẩy doanh nghiệp đầu tư công nghệ sạch; tiền thuế có thể trợ giá, hỗ trợ người thu nhập thấp.',v:['carbon tax','renewable energy']}]}};
$$('.slide.psi').forEach(s=>{const D=SI[s.dataset.w],R=D.r;s.dataset.steps=1+R.length*2;
  const ch=a=>a.map((x,k)=>`${k?'<span class="oar"></span>':''}<span>${x}</span>`).join('');
  const borrowed=D.pick.filter(p=>!D.look.some(l=>l[1].includes(p)));
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="siw">
   <div class="silook" data-s="1"><span class="lab">Tra ma trận chủ đề × Super Ideas · chọn 2–3</span>${D.look.map(l=>`<span class="sirow"><b>${l[0]}</b>${l[1].map(n=>`<i class="${D.pick.includes(n)?'pk':''}">${n}</i>`).join('')}</span>`).join('')}</div>
   <div class="sihd"><span>Super Idea · dùng ở đâu</span><span>③ Cơ chế A → B → C, rồi kể lại bằng ví dụ của đề</span><span>④ Kiến thức nền làm ý cụ thể</span></div>
   ${R.map((r,i)=>`<div class="sir" data-s="${2+i*2}">
     <div class="sic ${r.side}"><span class="si"><i>${r.n}</i>${r.name}</span><em>${r.vn}${r.from!=='Chuyên đề 3'?' · mượn '+r.from:''}</em><b class="siuse">${r.use}</b></div>
     <div class="sim"><div class="sigen"><em>Cơ chế</em>${ch(r.gen)}</div><div class="sde"><em>Vào đề</em>${ch(r.de)}</div></div>
     <div class="sikn" data-s="${3+i*2}"><p>${r.kn}</p><div class="sivb">${r.v.map(w=>`<span class="vb">${w}</span>`).join('')}</div></div></div>`).join('')}
  </div>`;
  STEP[s.id]=(s,n)=>{const kn=n>=3&&n%2===1;$$('.wsb span',s).forEach((x,i)=>{x.classList.toggle('cur',i===(kn?3:2));x.classList.toggle('dn',i<(kn?3:2))});
    n===+s.dataset.steps?SFX.chime():kn?SFX.ding():n?SFX.pop(n+1):SFX.tick()}});

/* a small Super Idea chip used in the outline, guided writing and sample essay */
const SIN={3:'Economic Incentives',13:'Negative Externalities',14:'Collective Action Problem',15:'Structural Barriers',16:'Short-term Gains versus Long-term Sustainability',17:'Consumer-driven Production',18:'Shared Responsibility'};Object.values(SI).forEach(d=>d.r.forEach(r=>SIN[r.n]=r.name));
const sic=n=>`<span class="si sm" title="${SIN[n]||''}"><i>${n}</i>${SIN[n]||''}</span>`;

/* guided writing: body paragraph 1 = counter-argument (Admittedly…) → rebuttal (However…), rebuttal longer */
/* guided writing = the body paragraph of the sample essay, one sentence per click (prompt 1: main chain · prompt 2: counter-argument → rebuttal) */
const WR={
 A:{tree:'Thân bài 2 · vì sao cá nhân vẫn quan trọng',mg:'tiers',S:[
  ['P · Luận điểm','br','Cá nhân vẫn tạo khác biệt thực sự','However, it would be wrong to say that individuals cannot …','<b>However,</b> it would be wrong to say that individuals cannot <span class="vb">make a tangible difference</span>.'],
  ['E · Số đông','q1','Một người nhỏ; hàng triệu người → tác động lớn','One person\'s actions may seem small, but when millions of people …, the overall impact …','One person\'s actions may seem small, but when millions of people refuse plastic bags or sort their rubbish, the overall impact is significant.',14],
  ['E · Doanh nghiệp','q2','Khách ngừng mua → nhà sản xuất giảm bao bì để giữ lợi nhuận','More importantly, consumer pressure forces companies to change: if customers stop …, manufacturers will …','<b>More importantly,</b> <span class="vb">consumer pressure</span> forces companies to change: if customers stop buying products with <span class="vb">excessive packaging</span>, manufacturers will reduce it to protect their profits.',17],
  ['E · Chính phủ','q3','Người dân là cử tri → nhà nước ban hành luật chặt hơn','Ordinary citizens are also voters, and their support is what allows …','Ordinary citizens are also voters, and their support is what allows governments to introduce stricter environmental laws.',18],
  ['R · Hệ quả','ck','Trách nhiệm cá nhân là nền của hành động tập thể','In other words, … is the foundation on which … is built.','<b>In other words,</b> <span class="vb">individual responsibility</span> is the foundation on which <span class="vb">collective action</span> is built.',18]]},
 B:{tree:'Thân bài 2 · nhà sản xuất và siêu thị (quan điểm của em)',mg:'bag',S:[
  ['P · Luận điểm','br','Nhà sản xuất, siêu thị ở vị trí mạnh hơn: họ quyết định cách đóng gói','On the other hand, manufacturers and supermarkets are in a far stronger position to …, because they …','<b>On the other hand,</b> manufacturers and supermarkets are in a far stronger position to solve the problem, because they decide how products are packaged in the first place.'],
  ['E · Từ gốc','q1','Một quyết định → bớt hàng triệu món rác','A single decision by one large company, such as …, removes …','A single decision by one large company, such as selling fruit loose or replacing plastic trays with paper, removes millions of pieces of waste before they ever reach a customer.'],
  ['E · Ai trả','q2','Chi phí rác không do họ trả','This matters because the cost of packaging waste is not paid by …','This matters because the cost of packaging waste is not paid by manufacturers and supermarkets themselves.',13],
  ['E · Ví dụ','q3','Cộng đồng trả: thuế thu gom rác, sống cạnh bãi rác','Instead, it is paid by local communities, whose taxes … and who …','<b>Instead,</b> it is paid by local communities, whose taxes fund rubbish collection and who live beside overflowing <span class="vb">landfill</span> sites.',13],
  ['R · Hệ quả','ck','Bắt thu hồi, tái chế → chi phí về đúng chỗ','Making manufacturers responsible for …, as …, therefore places the cost on …','Making manufacturers and supermarkets responsible for collecting and recycling their packaging, as Vietnam\'s environmental law now requires, <b>therefore</b> places the cost on those who can most easily reduce it.',18]]}};
$$('.wslide').forEach(s=>{const D=WR[s.dataset.w],S=D.S,E=S.length;s.dataset.steps=E;
  $('.wplan',s).innerHTML=`<div class="wtree"><span class="mg" data-mg="${D.mg}"></span><b>${D.tree}</b></div><ol class="wlist">${S.map(x=>`<li><span class="wsrc ${x[1]}">${x[0]}${x[5]?`<i class="sin" title="${SIN[x[5]]}">${x[5]}</i>`:''}</span><span class="wleaf">${esc(x[2])}</span></li>`).join('')}</ol>`;
  $('.wmain',s).innerHTML=S.map((x,i)=>`<div class="ws" data-k="${i}"><span class="lab">Câu ${i+1} / ${S.length}</span><div class="wfrom"><span class="wsrc ${x[1]}">${x[0]}</span>${x[5]?sic(x[5]):''}<span class="wleaf">${esc(x[2])}</span></div><p class="hnt">${x[3]}</p><div class="wbox" contenteditable="true" spellcheck="false" data-ph="Câu của lớp…"></div><div class="row2"><div class="b2" data-act="sug">Gợi ý</div></div><p class="sug">${x[4]}</p></div>`).join('')+
   `<div class="ws all" data-k="${S.length}"><span class="lab">Cả đoạn</span><div class="two2"><div><b>Đoạn của lớp</b><p class="mine"></p></div><div><b>Đoạn gợi ý</b> <span class="b2" data-act="sugall">Hiện</span><p class="sug">${S.map((x,i)=>D.rebut?`<span class="${x[1]==='ph'?'cp':'rp'}">${x[4]}</span>`:x[4]).join(' ')}</p></div></div></div>`;
  STEP[s.id]=(s,n)=>{$$('.ws',s).forEach(w=>w.classList.toggle('on',+w.dataset.k===n));$$('.wlist li',s).forEach((l,i)=>{l.classList.toggle('cur',i===n);l.classList.toggle('dn',i<n)});
    s.classList.toggle('full',n===E);if(n===E)$('.mine',s).textContent=$$('.wbox',s).map(b=>b.textContent.trim()).filter(Boolean).join(' ')||'(chưa có câu nào)';n===E?SFX.chime():SFX.pop(n+1)}});
document.addEventListener('click',e=>{if(editing())return;const b=e.target.closest('[data-act="sug"],[data-act="sugall"]');if(!b)return;const w=b.closest('.ws');w.classList.toggle('sg');SFX.ding()});

const SAMP={"A": ["It is often argued that environmental problems such as <span class=\"vb\">climate change</span> and plastic waste are far too large for ordinary people to tackle, so only governments and large companies can make a real difference. While I agree that these two groups decide the scale of any solution, I believe that individuals still play an essential role, so I only partly agree with this view.", "<span class=\"cp\"><b>Admittedly,</b> governments and large companies control the largest sources of pollution. Factories and power stations produce most <span class=\"vb\">carbon emissions</span>, and only laws, taxes and <span class=\"vb\">green infrastructure</span> such as metro lines can change the behaviour of a whole society at once.</span> <span class=\"rp\"><b>Even so,</b> these measures only succeed when ordinary people accept them. A plastic bag charge is easily ignored if shoppers see no reason for it, and a new metro line stays half-empty if residents keep riding their motorbikes. <b>Thus,</b> even the strongest policy depends on the people it is aimed at.</span>", "<b>However,</b> it would be wrong to say that individuals cannot <span class=\"vb\">make a tangible difference</span>. One person's actions may seem small, but when millions of people refuse plastic bags or sort their rubbish, the overall impact is significant. <b>More importantly,</b> <span class=\"vb\">consumer pressure</span> forces companies to change: if customers stop buying products with <span class=\"vb\">excessive packaging</span>, manufacturers will reduce it to protect their profits. Ordinary citizens are also voters, and their support is what allows governments to introduce stricter environmental laws. <b>In other words,</b> <span class=\"vb\">individual responsibility</span> is the foundation on which <span class=\"vb\">collective action</span> is built.", "<b>In conclusion,</b> although governments and large companies decide how far environmental action can go, individuals are far from powerless. Their daily choices, their pressure on businesses and their votes make the work of the other two groups possible, so real progress requires action at all three levels."], "B": ["In many shops today, even a few pieces of fruit come wrapped in plastic trays and film that are thrown away within minutes. Some people believe that manufacturers and supermarkets should cut this packaging, while others think that customers should simply avoid such goods. In my view, both groups have a part to play, but the main responsibility lies with manufacturers and supermarkets.", "<span class=\"cp\"><b>On the one hand,</b> customers can influence what shops sell. If shoppers consistently choose products with less packaging, supermarkets notice the change in their sales and ask their suppliers to follow.</span> <span class=\"rp\"><b>However,</b> relying on customers alone has clear limits. Most people decide what to buy in a few seconds, usually on the basis of price and convenience rather than packaging. <b>More importantly,</b> many shops simply offer no unwrapped alternative, so even environmentally conscious customers cannot avoid <span class=\"vb\">excessive packaging</span>.</span>", "<b>On the other hand,</b> manufacturers and supermarkets are in a far stronger position to solve the problem, because they decide how products are packaged in the first place. A single decision by one large company, such as selling fruit loose or replacing plastic trays with paper, removes millions of pieces of waste before they ever reach a customer. This matters because the cost of packaging waste is not paid by manufacturers and supermarkets themselves. <b>Instead,</b> it is paid by local communities, whose taxes fund rubbish collection and who live beside overflowing <span class=\"vb\">landfill</span> sites. Making manufacturers and supermarkets responsible for collecting and recycling their packaging, as Vietnam's environmental law now requires, <b>therefore</b> places the cost on those who can most easily reduce it.", "<b>In conclusion,</b> customers can send a message through what they buy, but their choices are limited by what shops offer. Since manufacturers and supermarkets decide how goods are packaged and currently avoid the cost of the waste, they should take the main responsibility for reducing it, while customers support their efforts."], "C": ["Many large companies damage the environment through toxic waste, <span class=\"vb\">air pollution</span> and <span class=\"vb\">carbon emissions</span>, yet the cost of cleaning up is usually paid by the public. I strongly agree that these companies should be made to pay for the harm they cause, because this is both the fairest and the most effective way to reduce pollution.", "<span class=\"cp\"><b>Admittedly,</b> forcing companies to pay may raise prices and threaten some jobs. A factory facing heavy fines or a <span class=\"vb\">carbon tax</span> may pass part of the cost on to consumers or cut its workforce to protect its profits.</span> <span class=\"rp\"><b>However,</b> these short-term costs are far smaller than the long-term price of doing nothing. If polluting companies continue unchecked, rivers, farmland and public health will suffer for decades, and the eventual bill for treatment and clean-up will be even higher. <b>Moreover,</b> governments can use the money collected to support low-income households and workers who need to retrain.</span>", "The main reason for my view is that companies currently push the cost of pollution onto other people. When a factory releases waste into the sea or a river, it saves money on treatment, while fishermen and farmers nearby pay through lost catches, lost crops and illness. <b>For example,</b> in 2016 toxic waste from the Formosa steel plant killed fish along the coast of four central Vietnamese provinces and left thousands of fishermen without income, until the company agreed to pay 500 million US dollars in compensation. Applying the <span class=\"vb\">polluter pays principle</span> moves this cost back to the company that created it. <b>As a result,</b> cleaner production becomes the cheaper choice, and companies gain a strong financial reason to invest in filters and greener technology.", "<b>In conclusion,</b> although making polluters pay may raise some prices in the short term, it is the fairest way to share the cost of environmental damage and the most effective way to change how companies behave. Governments should therefore apply this principle firmly and use the money to protect the people who are most affected."]};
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
 A:{en:'<span class="pk pv">Environmental problems</span> are too big for <span class="pk dt">individuals</span> to solve, so only <span class="pk dt">governments and large companies</span> can <span class="pk pv">make a real difference</span>. <span class="pk db">To what extent do you agree or disagree?</span>',
  c:[['dt','Đối tượng','individuals vs governments and large companies','So vai trò của cá nhân với chính phủ và doanh nghiệp: phải nói cả hai phía.','Chỉ viết về chính phủ là bỏ nửa đề.'],
     ['pv','Phạm vi','environmental problems · a real difference','Mọi vấn đề môi trường; tiêu chí là "tạo khác biệt thực sự".','An toàn giao thông, béo phì: ngoài phạm vi.'],
     ['db','Dạng bài','Agree / Disagree · to what extent','Nêu rõ mức đồng ý (partly agree) và giữ nguyên đến kết bài.','Chữ "only" là chỗ để phản bác; đồng ý hoàn toàn là bỏ qua vai trò cá nhân.']]},
 B:{en:'Some people feel that <span class="pk dt">manufacturers and supermarkets</span> have the responsibility to <span class="pk pv">reduce the amount of packaging of goods</span>. Others argue that <span class="pk dt">customers</span> should avoid buying goods with a lot of <span class="pk pv">packaging</span>. <span class="pk db">Discuss both views and give your opinion.</span>',
  c:[['dt','Đối tượng','manufacturers and supermarkets vs customers','Hai bên được giao trách nhiệm; mỗi thân bài một bên. Giữ một cách gọi đến hết bài.','Lấy "the government" làm chủ ngữ chính là lệch đối tượng.'],
     ['pv','Phạm vi','packaging of goods','Chỉ bao bì hàng hóa và rác từ bao bì.','Khí thải nhà máy, xe máy: ngoài phạm vi.'],
     ['db','Dạng bài','Discuss both views + opinion','Mỗi thân bài một quan điểm; ý kiến riêng ở mở bài và kết bài.','Chỉ bàn một phía, hoặc quên nói mình nghiêng về bên nào.']]},
 C:{en:'<span class="pk dt">Large companies</span> should be made to <span class="pk pv">pay for the environmental damage they cause</span>. <span class="pk db">To what extent do you agree or disagree?</span>',
  c:[['dt','Đối tượng','large companies','Doanh nghiệp lớn gây ô nhiễm; người dân và nhà nước là bên chịu tác động.','Viết sang cá nhân xả rác là lệch đối tượng.'],
     ['pv','Phạm vi','pay for environmental damage','Bắt trả tiền: phạt, thuế, bồi thường, chi phí làm sạch.','Bàn chung "doanh nghiệp nên bảo vệ môi trường" là chưa đúng trọng tâm "pay".'],
     ['db','Dạng bài','Agree / Disagree','Nêu rõ mức đồng ý; phản đề (giá tăng, mất việc) phải được phản bác.','Kết bài lại nói "it depends" là quan điểm không nhất quán.']]}};
const TRUC={
 A:['Trục 3 · môi trường & trách nhiệm','Vấn đề thật: ai chịu trách nhiệm giải quyết. Mượn thêm trục 1 (luật, thuế, hạ tầng).','Thấy "governments" mà viết về ngân sách, chi tiêu công.'],
 B:['Trục 3 · rác thải & bao bì','Vấn đề thật: ai chịu trách nhiệm giảm rác bao bì. Mượn thêm trục 1 (luật EPR).','Thấy "supermarkets" mà viết về giá cả, cạnh tranh.'],
 C:['Trục 3 · ai gây ô nhiễm người đó trả','Vấn đề thật: ai trả chi phí ô nhiễm. Mượn thêm trục 1 (thuế, khuyến khích kinh tế).','Thấy "pay" mà bàn thuế doanh nghiệp nói chung.']};
$$('.slide.pana').forEach(s=>{const D=ANA[s.dataset.w],T=TRUC[s.dataset.w];s.dataset.steps=4;
  s.innerHTML=`<div class="hdr"><h2>${s.dataset.title}</h2></div>
  <div class="wana"><div class="wapr"><p>${D.en}</p></div>
   <div class="acs a4"><div class="ac tr" data-s="1"><span class="lab">Trục</span><b>${T[0]}</b><p>${T[1]}</p><p class="atr"><em>Bẫy</em>${T[2]}</p></div>${D.c.map((c,i)=>`<div class="ac ${c[0]}" data-s="${i+2}"><span class="lab">${c[1]}</span><b>${c[2]}</b><p>${c[3]}</p><p class="atr"><em>Bẫy</em>${c[4]}</p></div>`).join('')}</div></div>`;
  STEP[s.id]=(s,n)=>{['dt','pv','db'].forEach((k,i)=>s.classList.toggle('h'+k,n===i+2));n?SFX.pop(n+2):SFX.tick()}});

/* step 3 · outline: roof (opinion) → body roles → topic points → counter-argument → linear order (out-of-scope bricks dropped) */
const OUT={
 A:{roof:'Đồng ý một phần: chính phủ, doanh nghiệp quyết định quy mô; cá nhân vẫn thiết yếu',end:'Ba tầng phụ thuộc nhau; cần hành động ở cả ba',esi:[18],
  b1:{si:[18],pt:'Chính phủ, doanh nghiệp quan trọng hơn, nhưng cần dân chấp nhận',cp:['Kiểm soát nguồn thải lớn','Luật, thuế, hạ tầng đổi hành vi cả xã hội'],rp:['Phí túi bị lờ đi nếu dân không hiểu','Metro vắng nếu dân vẫn đi xe máy','Chính sách mạnh nhất cũng dựa vào người dân']},
  b2:{si:[14,17,18],pt:'Cá nhân vẫn tạo khác biệt thực sự',ch:['Hàng triệu người cùng làm → tác động lớn','Khách ngừng mua → doanh nghiệp giảm bao bì','Cử tri ủng hộ → luật chặt hơn','Trách nhiệm cá nhân là nền của hành động tập thể'],cut:[['Mang túi vải đỡ tốn tiền','không trả lời "make a real difference"'],['Giáo dục môi trường cho trẻ','ý hay nhưng làm đứt chuỗi; dùng nếu còn chỗ']]}},
 B:{roof:'Cả hai có vai trò; nhà sản xuất và siêu thị chịu trách nhiệm chính',end:'Nhà sản xuất, siêu thị chịu chính; khách hàng hỗ trợ',esi:[18],
  b1:{si:[17,15],pt:'Khách hàng: có ảnh hưởng nhưng có giới hạn',cp:['Khách chọn ít bao bì → siêu thị đổi theo'],rp:['Mua trong vài giây, chọn theo giá','Nhiều nơi không có hàng không bao bì','Khách có ý thức cũng không tránh được']},
  b2:{si:[13,18],pt:'Nhà sản xuất, siêu thị quyết định từ gốc',ch:['Quyết định cách đóng gói','Một quyết định → bớt hàng triệu món rác','Chi phí rác không do họ trả','Cộng đồng trả: thuế, sống cạnh bãi rác','Bắt thu hồi, tái chế → chi phí về đúng chỗ'],cut:[['Tái chế tạo việc làm','đúng chủ đề nhưng không trả lời "ai chịu trách nhiệm"']]}},
 C:{roof:'Đồng ý: ai gây ô nhiễm người đó trả',end:'Áp dụng nghiêm; dùng tiền bảo vệ người bị ảnh hưởng',esi:[],
  b1:{si:[16],pt:'Lo ngại: giá tăng, mất việc',cp:['Phạt, thuế → giá tăng','Cắt giảm nhân công'],rp:['Chi phí ngắn hạn nhỏ hơn thiệt hại lâu dài','Không làm gì thì hóa đơn làm sạch còn lớn hơn','Tiền thu được hỗ trợ người nghèo, đào tạo lại']},
  b2:{si:[13,3],pt:'Doanh nghiệp đang đẩy chi phí ô nhiễm sang người khác',ch:['Xả thải để đỡ chi phí','Ngư dân, nông dân chịu thiệt','VD: Formosa 2016, bồi thường 500 triệu USD','Bắt trả → chi phí về lại doanh nghiệp','Sản xuất sạch rẻ hơn → đầu tư công nghệ xanh'],cut:[['Doanh nghiệp làm từ thiện môi trường','không phải "pay for damage"']]}}};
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
const SIT={A:[[],[18],[14,17,18],[18]],B:[[],[17,15],[13,18],[18]],C:[[],[16],[13,3],[]]};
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
const DRAFT_KEY='wt2env:draft1';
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
STEP.sIdeas($('#sIdeas'),0);$$('.wslide').forEach(w=>STEP[w.id](w,0));
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
