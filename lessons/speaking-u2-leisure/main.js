(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const slides=$$('.slide');let cur=0;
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
  $$('[data-o]',s).forEach(e=>{const o=+e.dataset.o;e.classList.toggle('in',o===n);e.classList.toggle('gone',o<n)});
  $$('.flyin',s).forEach(f=>f.classList.toggle('in',n>=+f.dataset.fly))}
function setStep(s,n){s.dataset.step=n;generic(s,n);if(STEP[s.id])STEP[s.id](s,n);else if(n)SFX.pop(Math.min(n,6))}
function next(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)<m){setStep(s,stepOf(s)+1);return}show(cur+1)}
function prev(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)>0){setStep(s,stepOf(s)-1);return}show(cur-1)}
$('#prev').onclick=prev;$('#next').onclick=next;
$('#fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen().catch(()=>{})}else if(el.requestFullscreen){el.requestFullscreen().catch(()=>{})}};
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){next();e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){prev();e.preventDefault()}
  else if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.metaKey){toggleEdit();e.preventDefault()}});

/* ================= lesson data ================= */
const SPK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const V={
 ACT:[['watching movies','xem phim','ex1-1.jpg'],['taking photos','chụp ảnh','ex1-2.jpg'],['listening to music','nghe nhạc','ex1-3.jpg'],['writing','viết','ex1-4.jpg'],['singing','hát','ex1-5.jpg'],['watching sports','xem thể thao','ex1-6.jpg'],['reading books','đọc sách','ex1-7.jpg'],['painting','vẽ tranh','ex1-8.jpg'],['having a barbecue','tổ chức tiệc nướng','ex1-9.jpg']],
 W1:[['bookworm','n','/ˈbʊkwɜːrm/','mọt sách','My sister is a real bookworm; she reads every night.'],
  ['page-turner','n','/ˈpeɪdʒ tɜːrnər/','cuốn sách cuốn hút, đọc mãi không dừng','The Beach is a real page-turner once you get going!'],
  ['me-time','n','/ˈmiː taɪm/','thời gian cho riêng mình','The spa is popular with people who want a bit of me-time.'],
  ['knack','n','/næk/','sở trường, năng khiếu','She has the knack of making people feel comfortable.'],
  ['boon','n','/buːn/','lợi ích, điều có ích','The new library is a real boon to students.'],
  ['avid','adj','/ˈævɪd/','say mê, ham thích','I consider myself an avid reader.'],
  ['nerve-racking','adj','/ˈnɜːrv rækɪŋ/','căng thẳng','I want to unwind after a nerve-racking semester.'],
  ['time-consuming','adj','/ˈtaɪm kənsuːmɪŋ/','tốn thời gian','Handwriting is quite time-consuming.']],
 W2:[['appealing','adj','/əˈpiːlɪŋ/','hấp dẫn, lôi cuốn','I find watching sports extremely appealing.'],
  ['captivating','adj','/ˈkæptɪveɪtɪŋ/','thu hút, làm say đắm','The story is a captivating fairy tale.'],
  ['recreational','adj','/ˌrekriˈeɪʃənl/','(thuộc về) giải trí','Bird-watching is a popular recreational activity.'],
  ['intrigue','v','/ɪnˈtriːɡ/','gợi lên sự thích thú','Books always intrigue me somehow.'],
  ['nourish','v','/ˈnɜːrɪʃ/','nuôi dưỡng','Good books nourish our souls.'],
  ['immerse','v','/ɪˈmɜːrs/','đắm chìm (vào)','She immersed herself in Jewish history and culture.'],
  ['recharge','v','/ˌriːˈtʃɑːrdʒ/','nạp lại (năng lượng)','Music helps me recharge after a long day.']],
 C1:[['have a knack for / of','','/hæv ə næk fɔːr/','có sở trường về (việc gì)','I don’t have a knack for playing sports.'],
  ['a boon to','','/ə buːn tuː/','điều hữu ích cho (ai / việc gì)','The internet is a boon to students.'],
  ['an avid reader / collector','','/ən ˈævɪd ˈriːdər/','người ham đọc sách / mê sưu tầm','My grandad is an avid stamp collector.'],
  ['a nerve-racking semester','','/ə ˈnɜːrv rækɪŋ səˈmestər/','một học kỳ căng thẳng','After a nerve-racking semester, I just want to sleep.'],
  ['recreational activity','','/ˌrekriˈeɪʃənl ækˈtɪvəti/','hoạt động giải trí','Music is my favourite recreational activity.']],
 C2:[['immerse oneself in something','','/ɪˈmɜːrs wʌnˈself ɪn/','đắm chìm bản thân vào cái gì','I immerse myself in a ballad after work.'],
  ['recharge one’s battery','','/ˌriːˈtʃɑːrdʒ wʌnz ˈbætəri/','nạp lại năng lượng cho bản thân','Take time to recharge your mind and body.'],
  ['a big fan of','','/ə bɪɡ fæn ɒv/','rất thích, là fan của','I am a big fan of science and technology.'],
  ['blow off some steam','','/bləʊ ɒf sʌm stiːm/','giải toả căng thẳng','Children enjoy blowing off some steam playing games.'],
  ['have a memory like a sieve','','/ə ˈmeməri laɪk ə sɪv/','hay quên','I have a memory like a sieve – I always lose my keys.']]};
V.C=[...V.C1,...V.C2];
const MATCH={W:[...V.W1,...V.W2].filter(x=>['bookworm','knack','avid','nerve-racking','time-consuming','captivating','nourish','recharge'].includes(x[0])),
 C:V.C.filter(x=>!/collector|semester/.test(x[0]))};
/* picture key for a card word */
const PK=w=>({'have a knack for / of':'have a knack for','an avid reader / collector':'an avid reader','immerse oneself in something':'immerse oneself in','have a memory like a sieve':'a memory like a sieve'})[w]||w;
/* guessing games (tiles = topic words, torch = collocations) */
const GSET={W:[...V.W1,...V.W2].map(x=>({w:x[0],vi:x[3],p:x[0]})),
 C:V.C.map(x=>({w:x[0].replace(/ \/ .*/,'').replace(' something',''),vi:x[3],p:PK(x[0])}))};
/* Phần 1 checks Unit 1 words. Each time a pack is chosen, n words are drawn at random from its pool. */
const U1={ /* word: [ipa, meaning, example, synonyms] — from the Unit 1 deck */
 'mouth-watering':['/ˈmaʊθ wɔːtərɪŋ/','trông rất ngon, thèm chảy nước miếng','The smell of grilled pork is mouth-watering.','delicious · appetising'],
 'nutritious':['/njuˈtrɪʃəs/','bổ dưỡng','Eggs are cheap and nutritious.','healthy · nourishing'],
 'adore':['/əˈdɔːr/','rất thích, yêu','I adore my mum’s cooking.','love · be crazy about'],
 'sweet tooth':['/swiːt tuːθ/','người hảo ngọt','My sister is a real sweet tooth.'],
 'texture':['/ˈtekstʃər/','kết cấu (độ giòn, mềm…)','I love the crunchy texture of fried chicken.'],
 'ready meal':['/ˈredi miːl/','đồ ăn chế biến sẵn','I buy a ready meal when I’m busy.'],
 'junk food':['/ˈdʒʌŋk fuːd/','đồ ăn có hại cho sức khoẻ','Try not to eat too much junk food.'],
 'beverage':['/ˈbevərɪdʒ/','đồ uống','Tea is the most popular beverage in my family.','drink'],
 'appetite':['/ˈæpɪtaɪt/','cảm giác thèm ăn','Swimming gives me a big appetite.'],
 'picky eater':['/ˈpɪki ˈiːtər/','người kén ăn','My little brother is a picky eater.','fussy eater'],
 'traditional cuisine':['/trəˈdɪʃənəl kwɪˈziːn/','ẩm thực truyền thống','Pho is part of Vietnam’s traditional cuisine.'],
 'diet':['/ˈdaɪət/','chế độ ăn uống','A good diet keeps you healthy.'],
 'recipe':['/ˈresəpi/','công thức nấu ăn','This is my grandma’s recipe.'],
 'ingredient':['/ɪnˈɡriːdiənt/','nguyên liệu','Rice is the main ingredient.','component'],
 'productive':['/prəˈdʌktɪv/','làm việc hiệu quả, năng suất','I’m most productive in the morning.','efficient'],
 'spontaneous':['/spɒnˈteɪniəs/','tự phát, ngẫu hứng','We made a spontaneous trip to the beach.','impulsive · unplanned'],
 'energetic':['/ˌenəˈdʒetɪk/','đầy năng lượng','I feel energetic after a cold shower.','lively · active'],
 'unwind':['/ˌʌnˈwaɪnd/','thư giãn','I listen to music to unwind.','relax · chill out'],
 'rush':['/rʌʃ/','vội vã, gấp gáp','Don’t rush your breakfast.','hurry'],
 'carry out':['/ˈkæri aʊt/','thực hiện','We carried out a survey at school.','conduct · perform'],
 'devote':['/dɪˈvəʊt/','dành (thời gian, công sức) cho','She devotes her evenings to studying.','dedicate'],
 'binge-watch':['/ˈbɪndʒ wɒtʃ/','xem liền nhiều tập','I binge-watched a whole series last weekend.'],
 'accomplish':['/əˈkʌmplɪʃ/','hoàn thành','I accomplished all my tasks today.','achieve · complete'],
 'concentrate':['/ˈkɒnsntreɪt/','tập trung','I can’t concentrate when it’s noisy.','focus'],
 'kick-start':['/ˈkɪk stɑːt/','khởi động, bắt đầu','A cup of coffee kick-starts my day.','launch · get going'],
 'quality time':['/ˈkwɒləti taɪm/','thời gian ý nghĩa bên người thân','I spend quality time with my family on Sundays.'],
 'daily chores':['/ˈdeɪli tʃɔːz/','việc nhà hằng ngày','I do the daily chores after dinner.','housework'],
 'hectic':['/ˈhektɪk/','bận rộn, hối hả','People in big cities have a hectic life.','busy · frantic'],
 'bad habit':['/bæd ˈhæbɪt/','thói quen xấu','Staying up late is a bad habit.'],
 'an early bird':['/ən ˈɜːli bɜːd/','người dậy sớm','My dad is an early bird; he gets up at 5.','early riser'],
 'a night owl':['/ə naɪt aʊl/','người hay thức khuya','I’m a night owl, so I study at night.'],
 'let off steam':['/let ɒf stiːm/','xả hơi, giải toả','I play football to let off steam.','unwind · relax'],
 'in a good mood':['/ɪn ə ɡʊd muːd/','tâm trạng tốt','Sunny days put me in a good mood.','cheerful'],
 'get the munchies':['/ɡet ðə ˈmʌntʃiz/','thèm ăn vặt','I always get the munchies at night.'],
 'follow a recipe':['/ˈfɒləʊ ə ˈresəpi/','nấu ăn theo công thức','I follow a recipe when I make cakes.']};
const qi=w=>({w,ipa:U1[w][0],vi:U1[w][1],ex:U1[w][2],syn:U1[w][3]||''});
const QUIZ={
 beg:{lv:'Beginner',sec:10,kind:'guess',max:5,n:5,pool:['junk food','recipe','beverage','daily chores','bad habit','diet','ingredient','ready meal','sweet tooth','picky eater','an early bird','a night owl','quality time','rush','unwind','appetite','adore','texture'].map(qi)},
 int:{lv:'Intermediate',sec:30,kind:'mean',max:7,n:7,pool:['mouth-watering','nutritious','adore','texture','appetite','picky eater','traditional cuisine','ingredient','productive','energetic','unwind','rush','binge-watch','quality time','daily chores','a night owl','an early bird','get the munchies','follow a recipe','in a good mood','let off steam','bad habit'].map(qi)},
 adv:{lv:'Advanced',sec:45,kind:'listen',max:10,n:5,pool:Object.keys(U1).filter(w=>U1[w][3]).map(qi)}};
Object.values(QUIZ).forEach(Q=>Q.items=Q.pool.slice(0,Q.n));
const TASKS={guess:[['Đúng từ',1]],mean:[['Nghĩa',.5],['Đặt câu',.5]],listen:[['Nghĩa',.5],['Đồng nghĩa',.5],['Đặt câu',1]]};
const HEAD={guess:'GUESS THE WORD',mean:'MEANING + SENTENCE',listen:'LISTEN & ANSWER'};

/* ================= read aloud (British voice if the browser has one) ================= */
let voice=null;
function pickVoice(){const v=(window.speechSynthesis&&speechSynthesis.getVoices())||[];voice=v.find(x=>/en-GB/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(t,rate){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';if(voice)u.voice=voice;u.rate=rate||.9;speechSynthesis.speak(u)}
LEAVE.push(()=>{window.speechSynthesis&&speechSynthesis.cancel()});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

/* ================= vocabulary cards (picture + word + IPA + audio / meaning + example) ================= */
$$('[data-vset]').forEach(g=>{const set=g.dataset.vset;
  g.innerHTML=V[set].map(x=>{
    if(set==='ACT'){const [w,vi,img]=x;return `<div class="fc vc ph"><div class="in2"><div class="f"><img src="${img}" alt=""><span class="say" data-say="${esc(w)}" role="button" aria-label="Nghe">${SPK}</span></div><div class="bk"><span><b>${esc(w)}</b><i>${esc(vi)}</i></span></div></div></div>`}
    const [w,pos,ipa,vi,ex]=x;
    return `<div class="fc vc"><div class="in2"><div class="f"><span class="pic">${(window.PICS||{})[PK(w)]||''}</span><b>${esc(w)}</b><span class="ipa">${pos?pos+' · ':''}${esc(ipa)}</span><span class="say" data-say="${esc(w.replace(/ \/ .*/,''))}" role="button" aria-label="Nghe">${SPK}</span></div><div class="bk"><span><b>${esc(vi)}</b><i>${esc(ex)}</i></span></div></div></div>`}).join('')});

/* ================= guess the word from a picture (tiles / torch), as in Unit 1 ================= */
function gData(s){return GSET[s.dataset.gset]}
function gShow(s,i){const D=gData(s);i=(i+D.length)%D.length;s.dataset.gi=i;const d=D[i];
  $('.gimg',s).innerHTML=(window.PICS||{})[d.p]||'';$$('.tile',s).forEach(t=>t.classList.remove('off'));s.classList.remove('lit','ans');
  $('.gword',s).innerHTML=d.w.split(' ').map(w=>`<span class="wd">${[...w].map(c=>/[a-z]/i.test(c)?`<span class="lt" data-c="${esc(c)}"></span>`:`<span class="pc">${esc(c)}</span>`).join('')}</span>`).join('');
  $('.gvi',s).textContent=d.vi;$('.gvi',s).classList.remove('in');
  $$('.gdot',s).forEach((b,k)=>b.classList.toggle('on',k===i))}
$$('.gslide').forEach(s=>{$('.gdots',s).innerHTML=gData(s).map((_,k)=>`<span class="gdot" data-gd="${k}">${k+1}</span>`).join('');gShow(s,0)});
$$('.g-spot .gpic').forEach(g=>{g.addEventListener('pointermove',e=>{const r=g.getBoundingClientRect(),sp=$('.spot',g);g.classList.add('manual');
  sp.style.setProperty('--sx',((e.clientX-r.left)/r.width*100)+'%');sp.style.setProperty('--sy',((e.clientY-r.top)/r.height*100)+'%')});
  g.addEventListener('pointerleave',()=>g.classList.remove('manual'))});

/* ================= matching game ================= */
function buildMatch(m){const set=MATCH[m.dataset.mset];
  const L=shuffle(set.map((x,i)=>[i,x[0]])),R=shuffle(set.map((x,i)=>[i,x[3]]));
  m.innerHTML=`<div class="mcol">${L.map(([i,t])=>`<div class="mi en" data-k="${i}">${esc(t)}</div>`).join('')}</div>
   <div class="mcol">${R.map(([i,t])=>`<div class="mi vi" data-k="${i}">${esc(t)}</div>`).join('')}</div>
   <div class="mcount">Đã nối <b>0</b> / ${set.length}</div>`}
$$('.match').forEach(buildMatch);

/* ================= timed quiz (vocab check packs) =================
   Choosing a pack draws n random words from its pool. ▶ starts the run: the bar runs down,
   at 0 the answer shows by itself, and every next word starts its own countdown. */
const QS={};
function letters(w,show){return w.split('').map((c,i)=>c===' '?'<span class="sp2"></span>':(/[a-z]/i.test(c)?`<span class="lt${i===0||show?' on':''}">${i===0||show?esc(c.toUpperCase()):''}</span>`:`<span class="pn">${esc(c)}</span>`)).join('')}
function groups(){try{const v=JSON.parse(localStorage.getItem('c19t3:score'));if(v&&v.groups)return v.groups.map(g=>g.name)}catch(e){}return ['Nhóm 1','Nhóm 2','Nhóm 3','Nhóm 4']}
function deal(s){const Q=QUIZ[s.dataset.quiz],st=QS[s.id];stopT(s);Q.items=shuffle(Q.pool).slice(0,Q.n);
  Object.assign(st,{i:0,shown:false,left:Q.sec,auto:false,marks:Q.items.map(()=>({})),added:false});s.dataset.step=0;paintQ(s)}
$$('.qz').forEach(s=>{const key=s.dataset.quiz,Q=QUIZ[key],wrap=$('.qwrap',s);
  QS[s.id]={i:0,shown:false,left:Q.sec,iv:null,auto:false,marks:[],gi:0,added:false};
  s.dataset.steps=Q.n-1;
  wrap.innerHTML=`<div class="qcard"><p class="qh"></p><div class="qw"></div><div class="qm"></div><div class="qbar"><i></i></div><p class="qs"></p></div>
   <div class="qpanel"><div class="qbtns"><button class="b pri" data-q="go">▶ Bắt đầu (Space)</button><button class="b" data-q="ans">Đáp án</button></div>
    <div class="qmark"></div><div class="qtot"></div>
    <div class="qgrp"></div><button class="b" data-q="add">Cộng vào bảng điểm</button>
    <div class="qnav"><button class="b sm" data-q="prev">‹ Trước</button><button class="b sm" data-q="reset">🔀 Bộ từ mới</button><button class="b sm" data-q="next">Sau ›</button></div></div>`;
  STEP[s.id]=(s,n)=>{const st=QS[s.id];stopT(s);st.i=n;st.shown=false;st.left=Q.sec;paintQ(s);SFX.whoosh();
    if(st.auto)setTimeout(()=>{if(slides[cur]===s&&st.i===n&&!st.iv)goT(s)},450)};
  ENTER[s.id]=s=>paintQ(s);
  LEAVE.push(()=>{stopT(s);QS[s.id].auto=false});
  deal(s)});
function total(s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz],T=TASKS[Q.kind];return st.marks.reduce((a,m)=>a+T.reduce((b,[,p],k)=>b+(m[k]?p:0),0),0)}
function fmt(x){return String(x).replace('.',',')}
function paintQ(s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz],it=Q.items[st.i],T=TASKS[Q.kind];
  $('.qh',s).textContent=`WORD ${st.i+1} OF ${Q.items.length} · ${HEAD[Q.kind]}`;
  const qw=$('.qw',s),qm=$('.qm',s);
  if(Q.kind==='guess'){qw.innerHTML=`<div class="lts">${letters(it.w,st.shown)}</div>`;qm.innerHTML=`<p class="vi">${esc(it.vi)}</p>`}
  else if(Q.kind==='mean'){qw.innerHTML=`<div class="bigw">${esc(it.w)}</div><div class="ipa2">${esc(it.ipa)} <span class="say" data-say="${esc(it.w)}" role="button" aria-label="Nghe">${SPK}</span></div>`;
    qm.innerHTML=st.shown?`<p class="vi">${esc(it.vi)}</p><p class="exs">${esc(it.ex)}</p>`:`<p class="task">① Nghĩa là gì? &nbsp; ② Đặt một câu với từ này</p>`}
  else{qw.innerHTML=st.shown?`<div class="bigw">${esc(it.w)}</div><div class="ipa2">${esc(it.ipa)}</div>`:`<div class="listen"><span class="say big2" data-say="${esc(it.w)}" role="button" aria-label="Nghe">${SPK}</span><span class="say slow" data-say="${esc(it.w)}" data-rate=".6" role="button" aria-label="Nghe chậm">0.6×</span></div>`;
    qm.innerHTML=st.shown?`<p class="vi">${esc(it.vi)}</p><p class="syn">≈ ${esc(it.syn)}</p><p class="exs">${esc(it.ex)}</p>`:`<p class="task">① Nghĩa &nbsp; ② Từ đồng nghĩa &nbsp; ③ Đặt câu</p>`}
  const bar=$('.qbar i',s);if(!st.iv){bar.style.transition='none';bar.style.width=(st.left/Q.sec*100)+'%'}
  paintT(s);
  const m=st.marks[st.i]||{};
  $('.qmark',s).innerHTML=T.map(([n,p],k)=>`<div class="mk2${m[k]?' on':''}" data-mk="${k}"><span>${n}</span><b>+${fmt(p)}</b></div>`).join('');
  $('.qtot',s).innerHTML=`Điểm: <b>${fmt(total(s))}</b> / ${Q.max}`;
  $('.qgrp',s).innerHTML=groups().map((n,k)=>`<span class="gp${k===st.gi?' on':''}" data-g="${k}">${esc(n)}</span>`).join('');
  const add=$('[data-q="add"]',s);add.disabled=st.added;add.textContent=st.added?'Đã cộng ✓':'Cộng vào bảng điểm'}
function paintT(s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz];
  $('.qcard',s).classList.toggle('low',st.left<=3);
  $('.qs',s).textContent=st.left>0?`You have ${st.left} second${st.left===1?'':'s'}`:'Time’s up!';
  $('[data-q="go"]',s).textContent=st.iv?'❚❚ Dừng (Space)':(st.left<Q.sec&&st.left>0?'▶ Tiếp tục':'▶ Bắt đầu (Space)')}
function stopT(s){const st=QS[s.id];if(!st||!st.iv)return;clearInterval(st.iv);st.iv=null;
  const bar=$('.qbar i',s),w=bar.getBoundingClientRect().width/bar.parentNode.getBoundingClientRect().width*100;bar.style.transition='none';bar.style.width=w+'%';paintT(s)}
function goT(s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz];if(st.iv){stopT(s);st.auto=false;return}
  if(st.left<=0||st.shown){st.left=Q.sec;st.shown=false;paintQ(s)}
  st.auto=true;
  if(Q.kind==='listen'&&st.left===Q.sec)speak(Q.items[st.i].w);
  const bar=$('.qbar i',s);bar.style.transition='none';bar.style.width=(st.left/Q.sec*100)+'%';void bar.offsetWidth;
  bar.style.transition=`width ${st.left}s linear`;bar.style.width='0%';
  SFX.pop(3);st.iv=setInterval(()=>{st.left--;if(st.left<=3&&st.left>0)SFX.tick();
    if(st.left<=0){st.left=0;clearInterval(st.iv);st.iv=null;SFX.buzz();setTimeout(()=>{if(!st.shown)reveal(s)},400)}paintT(s)},1000);paintT(s)}
function reveal(s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz];if(st.iv)stopT(s);st.shown=!st.shown;paintQ(s);if(st.shown){SFX.chime();if(Q.kind!=='mean')speak(Q.items[st.i].w)}}
document.addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='a'&&e.key!=='A')return;if(e.target.closest('input,textarea,select,[contenteditable="true"],button'))return;
  const s=slides[cur];if(!s.classList.contains('qz'))return;e.preventDefault();if(e.key===' ')goT(s);else reveal(s)});

/* ================= lesson-specific clicks ================= */
document.addEventListener('click',e=>{
  const sy=e.target.closest('.say');if(sy){e.stopImmediatePropagation();speak(sy.dataset.say,+sy.dataset.rate||0);SFX.tick();return}
  if(document.body.classList.contains('editing'))return;
  const s=e.target.closest('.slide');
  const pk=e.target.closest('.pack');if(pk){const q=$('#'+pk.dataset.go);deal(q);SFX.whoosh();show(DECK.indexOf(pk.dataset.go));return}
  const q=e.target.closest('[data-q]');
  if(q&&s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz];
    switch(q.dataset.q){
     case 'go':goT(s);break;case 'ans':reveal(s);break;
     case 'next':if(st.i<Q.items.length-1)setStep(s,st.i+1);break;
     case 'prev':if(st.i>0)setStep(s,st.i-1);break;
     case 'reset':deal(s);SFX.zip();break;
     case 'add':{if(st.added)break;const b=document.createElement('button');b.dataset.sc=total(s);b.dataset.gi=st.gi;b.hidden=true;document.body.appendChild(b);b.click();b.remove();st.added=true;paintQ(s);break}}
    return}
  const mk=e.target.closest('[data-mk]');if(mk&&s){const st=QS[s.id],m=st.marks[st.i],k=mk.dataset.mk;m[k]=!m[k];m[k]?SFX.ding():SFX.minus();paintQ(s);return}
  const gp=e.target.closest('[data-g]');if(gp&&s){QS[s.id].gi=+gp.dataset.g;SFX.tick();paintQ(s);return}
  const tile=e.target.closest('.tile');if(tile){tile.classList.add('off');SFX.pop(4);return}
  const gd=e.target.closest('[data-gd]');if(gd){gShow(s,+gd.dataset.gd);SFX.whoosh();return}
  const b=e.target.closest('[data-act]');
  if(b){const a=b.dataset.act;
    if(a==='to-pack'){show(DECK.indexOf('sPack'));SFX.whoosh(false)}
    if(a==='dm-all'){const d=$$('.dm',s),on=!d.every(x=>x.classList.contains('on'));d.forEach((x,i)=>setTimeout(()=>x.classList.toggle('on',on),i*200));SFX.chime()}
    if(a==='m-reset'){buildMatch($('.match',s));SFX.whoosh()}
    if(a==='vw-all'){const d=$$('.vw',s),on=!d.every(x=>x.classList.contains('on'));d.forEach((x,i)=>setTimeout(()=>x.classList.toggle('on',on),i*150));SFX.chime()}
    if(a==='read-all'){speak($('.model',s).textContent.trim(),.95)}
    if(a==='g-open'){$$('.tile',s).forEach((t,i)=>setTimeout(()=>t.classList.add('off'),i*40));s.classList.add('lit');SFX.whoosh()}
    if(a==='g-first'){$$('.wd',s).forEach(w=>{const l=$('.lt',w);if(l){l.textContent=l.dataset.c;l.classList.add('in')}});SFX.pop(3)}
    if(a==='g-vi'){$('.gvi',s).classList.add('in');SFX.pop(2)}
    if(a==='g-ans'){$$('.lt',s).forEach((l,i)=>setTimeout(()=>{l.textContent=l.dataset.c;l.classList.add('in')},i*45));$$('.tile',s).forEach(t=>t.classList.add('off'));
      s.classList.add('lit','ans');$('.gvi',s).classList.add('in');SFX.chime();speak(gData(s)[+s.dataset.gi].w)}
    if(a==='g-prev'){gShow(s,+s.dataset.gi-1);SFX.whoosh(false)}
    if(a==='g-next'){gShow(s,+s.dataset.gi+1);SFX.whoosh()}
    return}
  const vw=e.target.closest('.vw');if(vw){vw.classList.toggle('on');vw.classList.contains('on')?(SFX.ding(),speak(vw.textContent)):SFX.tick();return}
  const mi=e.target.closest('.mi');if(mi&&!mi.classList.contains('done')){const m=mi.closest('.match'),side=mi.classList.contains('en')?'en':'vi';
    const other=$(`.mi.sel:not(.${side})`,m);
    if(!other){$$('.mi.sel',m).forEach(x=>x.classList.remove('sel'));mi.classList.add('sel');SFX.tick();if(side==='en')speak(mi.textContent);return}
    if(other.dataset.k===mi.dataset.k){[mi,other].forEach(x=>{x.classList.remove('sel');x.classList.add('done')});SFX.ding();
      const n=$$('.mi.en.done',m).length,t=$$('.mi.en',m).length;$('.mcount b',m).textContent=n;if(n===t)setTimeout(()=>SFX.cheer(),300)}
    else{[mi,other].forEach(x=>{x.classList.remove('sel');x.classList.add('bad');setTimeout(()=>x.classList.remove('bad'),500)});SFX.buzz()}
    return}
  const dm=e.target.closest('.dm');if(dm){dm.classList.toggle('on');dm.classList.contains('on')?SFX.zip():SFX.tick();return}});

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

/* ================= clicks ================= */
function syncBank(s){const used=$$('.blank.on',s).map(g=>g.textContent.trim());$$('.bank span',s).forEach(sp=>sp.classList.toggle('used',used.includes(sp.textContent.trim())))}
document.addEventListener('click',e=>{
  const editing=document.body.classList.contains('editing');
  const b=e.target.closest('[data-act]');
  if(!b){if(editing)return;
    const fc=e.target.closest('.fc');if(fc){fc.classList.toggle('on');SFX.tick();return}
    const op=e.target.closest('.choice');if(op){$$('.choice',op.parentNode).forEach(x=>x.classList.toggle('pick',x===op&&!x.classList.contains('pick')));SFX.tick();return}
    const fx=e.target.closest('.fix');if(fx){fx.classList.toggle('on');fx.classList.contains('on')?SFX.ding():SFX.tick();return}
    const gp=e.target.closest('.blank');if(gp){gp.classList.toggle('on');syncBank(gp.closest('.slide'));gp.classList.contains('on')?SFX.ding():SFX.tick();return}
    return}
  const s=b.closest('.slide');
  switch(b.dataset.act){
    case 'step':next();break;
    case 'flip-all':{const all=$$('.fc',s),on=!all.every(f=>f.classList.contains('on'));all.forEach((f,i)=>setTimeout(()=>f.classList.toggle('on',on),i*45));SFX.whoosh();break}
    case 'fix-all':{const all=$$('.fix',s),on=!all.every(f=>f.classList.contains('on'));all.forEach((f,i)=>setTimeout(()=>f.classList.toggle('on',on),i*120));SFX.chime();break}
    case 'gaps-all':{const g=$$('.blank',s),on=!g.every(x=>x.classList.contains('on'));g.forEach((x,i)=>setTimeout(()=>{x.classList.toggle('on',on);syncBank(s)},i*120));SFX.chime();break}
    case 'sug':{const box=b.closest('.wcard');const sg=$$('.sug',box);const on=!sg[0].classList.contains('on');sg.forEach(x=>x.classList.toggle('on',on));b.classList.toggle('on',on);if(on)SFX.chime();break}}});

/* ================= teacher edit mode ================= */
$$('.fc .bk').forEach(b=>{if(!b.firstElementChild||b.children.length>1||b.firstElementChild.tagName!=='SPAN')b.innerHTML='<span>'+b.innerHTML+'</span>'});
const EDSEL='h1,h2,h3,p,li,td,th,.lab,.fc .f b,.fc .f span,.fc .bk>span,.fix>span,.choice>span,.bank span,.pg2>span,.chain>span,.dmr,.vn';
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(s.id==='sScore')return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer,.chips,.wpara,.zbox,.qwrap,.say,.match,.gwrap,.pic')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e});
  $$('.wbox',s).forEach((w,i)=>{const k=s.id+':w'+i;w.dataset.ek=k;w._orig='';w.contentEditable='true';w.spellcheck=false;BYK[k]=w})});
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)})}
let DRAFT_KEY='spk2deck:draft';
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(PEND))}catch(e){}}
document.addEventListener('input',e=>{const el=e.target.closest('[data-ek]');if(!el)return;PEND[el.dataset.ek]=el.innerHTML;saveDraft();paintSave()});
/* bar controls */
const bar=$('#bar');
const bEdit=document.createElement('button');bEdit.className='ebtn';bEdit.textContent='✎ Sửa (E)';bEdit.title='Bật chế độ chỉnh sửa nội dung';
const bSave=document.createElement('button');bSave.className='ebtn';bSave.textContent='Lưu';
const bReset=document.createElement('button');bReset.className='ebtn';bReset.textContent='↺ Gốc slide này';
const msg=document.createElement('span');msg.id='edmsg';
[bEdit,bSave,bReset,msg].forEach(x=>bar.insertBefore(x,$('#help')));
bSave.hidden=bReset.hidden=true;
function paintSave(){const n=Object.keys(PEND).length;bSave.textContent=n?`Lưu (${n})`:'Lưu';bSave.classList.toggle('on',!!n)}
function say(t){msg.textContent=t;clearTimeout(say._t);say._t=setTimeout(()=>msg.textContent='',6000)}
function toggleEdit(){const on=document.body.classList.toggle('editing');bEdit.classList.toggle('on',on);bSave.hidden=bReset.hidden=!on;
  Object.values(BYK).forEach(el=>{if(!el.classList.contains('wbox'))el.contentEditable=on?'true':'false'});
  say(on?'Bấm vào chữ để sửa. Bấm ra ngoài rồi dùng ← → để chuyển bước.':'')}
bEdit.onclick=toggleEdit;
bReset.onclick=()=>{const s=slides[cur];Object.values(BYK).forEach(el=>{if(s.contains(el)){el.innerHTML=el._orig;PEND[el.dataset.ek]=null}});saveDraft();paintSave();say('Đã trả slide này về bản gốc. Bấm Lưu để giữ.')};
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
/* load: published edits first, then this browser's unsaved draft */
fetch('edits.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{PUB=(m&&typeof m==='object')?m:{};applyMap(PUB);
  try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}');if(d&&typeof d==='object'){PEND=d;applyMap(d);if(Object.keys(d).length)say('Có '+Object.keys(d).length+' chỗ sửa chưa lưu trên trình duyệt này.')}}catch(e){}
  paintSave()});

/* ================= start ================= */
slides.forEach(s=>{if(+s.dataset.steps)generic(s,0)});
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
