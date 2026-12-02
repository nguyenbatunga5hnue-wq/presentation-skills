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
const MATCH={W:[...V.W1,...V.W2].filter(x=>['bookworm','knack','avid','nerve-racking','time-consuming','captivating','nourish','recharge'].includes(x[0])),
 C:[...V.C1,...V.C2].filter(x=>!/collector|semester/.test(x[0]))};
/* Phần 1 checks Unit 1 words; the "u2" set practises this unit's words */
const QUIZ={
 beg:{lv:'Beginner',sec:10,kind:'guess',max:5,items:[
  {w:'junk food',vi:'đồ ăn có hại cho sức khoẻ'},{w:'recipe',vi:'công thức nấu ăn'},{w:'beverage',vi:'đồ uống'},
  {w:'daily chores',vi:'việc nhà hằng ngày'},{w:'bad habit',vi:'thói quen xấu'}]},
 int:{lv:'Intermediate',sec:30,kind:'mean',max:7,items:[
  {w:'picky eater',ipa:'/ˈpɪki ˈiːtər/',vi:'người kén ăn',ex:'My little brother is a picky eater.'},
  {w:'appetite',ipa:'/ˈæpɪtaɪt/',vi:'cảm giác thèm ăn',ex:'Swimming gives me a big appetite.'},
  {w:'ingredient',ipa:'/ɪnˈɡriːdiənt/',vi:'nguyên liệu',ex:'Rice is the main ingredient.'},
  {w:'energetic',ipa:'/ˌenərˈdʒetɪk/',vi:'đầy năng lượng',ex:'I feel energetic after a cold shower.'},
  {w:'binge-watch',ipa:'/ˈbɪndʒ wɒtʃ/',vi:'xem liền nhiều tập',ex:'I binge-watched a whole series last weekend.'},
  {w:'a night owl',ipa:'/ə naɪt aʊl/',vi:'người hay thức khuya',ex:'I’m a night owl, so I study at night.'},
  {w:'quality time',ipa:'/ˈkwɒləti taɪm/',vi:'thời gian ý nghĩa bên người thân',ex:'I spend quality time with my family on Sundays.'}]},
 adv:{lv:'Advanced',sec:45,kind:'listen',max:10,items:[
  {w:'nutritious',ipa:'/njuˈtrɪʃəs/',vi:'bổ dưỡng',syn:'healthy · nourishing',ex:'Eggs are cheap and nutritious.'},
  {w:'hectic',ipa:'/ˈhektɪk/',vi:'bận rộn, hối hả',syn:'busy · frantic',ex:'People in big cities have a hectic life.'},
  {w:'accomplish',ipa:'/əˈkʌmplɪʃ/',vi:'hoàn thành',syn:'achieve · complete',ex:'I accomplished all my tasks today.'},
  {w:'concentrate',ipa:'/ˈkɒnsntreɪt/',vi:'tập trung',syn:'focus',ex:'I can’t concentrate when it’s noisy.'},
  {w:'spontaneous',ipa:'/spɒnˈteɪniəs/',vi:'tự phát, ngẫu hứng',syn:'impulsive · unplanned',ex:'We made a spontaneous trip to the beach.'}]},
 u2:{lv:'Unit 2',sec:10,kind:'guess',max:8,items:[
  {w:'bookworm',vi:'mọt sách'},{w:'knack',vi:'sở trường, năng khiếu'},{w:'avid',vi:'say mê, ham thích'},{w:'me-time',vi:'thời gian cho riêng mình'},
  {w:'nerve-racking',vi:'căng thẳng'},{w:'captivating',vi:'thu hút, làm say đắm'},{w:'recharge',vi:'nạp lại'},{w:'page-turner',vi:'cuốn sách cuốn hút'}]}};
const TASKS={guess:[['Đúng từ',1]],mean:[['Nghĩa',.5],['Đặt câu',.5]],listen:[['Nghĩa',.5],['Đồng nghĩa',.5],['Đặt câu',1]]};
const HEAD={guess:'GUESS THE WORD',mean:'MEANING + SENTENCE',listen:'LISTEN & ANSWER'};

/* ================= read aloud (British voice if the browser has one) ================= */
let voice=null;
function pickVoice(){const v=(window.speechSynthesis&&speechSynthesis.getVoices())||[];voice=v.find(x=>/en-GB/i.test(x.lang))||v.find(x=>/^en/i.test(x.lang))||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(t,rate){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';if(voice)u.voice=voice;u.rate=rate||.9;speechSynthesis.speak(u)}
LEAVE.push(()=>{window.speechSynthesis&&speechSynthesis.cancel()});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ================= vocabulary cards ================= */
$$('[data-vset]').forEach(g=>{const set=g.dataset.vset;
  g.innerHTML=V[set].map(it=>{
    if(set==='ACT'){const [w,vi,img]=it;return `<div class="fc vc ph"><div class="in2"><div class="f"><img src="${img}" alt=""><span class="say" data-say="${esc(w)}" role="button" aria-label="Nghe">${SPK}</span></div><div class="bk"><span><b>${esc(w)}</b><i>${esc(vi)}</i></span></div></div></div>`}
    const [w,pos,ipa,vi,ex]=it;
    return `<div class="fc vc"><div class="in2"><div class="f"><b>${esc(w)}</b><span class="ipa">${pos?pos+' · ':''}${esc(ipa)}</span><span class="say" data-say="${esc(w.replace(/ \/ .*/,''))}" role="button" aria-label="Nghe">${SPK}</span></div><div class="bk"><span><b>${esc(vi)}</b><i>${esc(ex)}</i></span></div></div></div>`}).join('')});

/* ================= matching game ================= */
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function buildMatch(m){const set=MATCH[m.dataset.mset];
  const L=shuffle(set.map((x,i)=>[i,x[0]])),R=shuffle(set.map((x,i)=>[i,x[3]]));
  m.innerHTML=`<div class="mcol">${L.map(([i,t])=>`<div class="mi en" data-k="${i}">${esc(t)}</div>`).join('')}</div>
   <div class="mcol">${R.map(([i,t])=>`<div class="mi vi" data-k="${i}">${esc(t)}</div>`).join('')}</div>
   <div class="mcount">Đã nối <b>0</b> / ${set.length}</div>`}
$$('.match').forEach(buildMatch);

/* ================= timed quiz (vocab check packs) ================= */
const QS={};
function letters(w,show){return w.split('').map((c,i)=>c===' '?'<span class="sp2"></span>':(c==='-'||c==='’'||c==='\''?`<span class="pn">${c}</span>`:`<span class="lt${i===0||show?' on':''}">${i===0||show?esc(c.toUpperCase()):''}</span>`)).join('')}
function groups(){try{const v=JSON.parse(localStorage.getItem('c19t3:score'));if(v&&v.groups)return v.groups.map(g=>g.name)}catch(e){}return ['Nhóm 1','Nhóm 2','Nhóm 3','Nhóm 4']}
$$('.qz').forEach(s=>{const key=s.dataset.quiz,Q=QUIZ[key],wrap=$('.qwrap',s);
  const st=QS[s.id]={i:0,shown:false,left:Q.sec,iv:null,marks:Q.items.map(()=>({})),gi:0,added:false};
  s.dataset.steps=Q.items.length-1;
  wrap.innerHTML=`<div class="qcard"><p class="qh"></p><div class="qw"></div><div class="qm"></div><div class="qbar"><i></i></div><p class="qs"></p></div>
   <div class="qpanel"><div class="qbtns"><button class="b pri" data-q="go">▶ Bắt đầu (Space)</button><button class="b" data-q="ans">Đáp án</button></div>
    <div class="qmark"></div><div class="qtot"></div>
    ${key==='u2'?'':`<div class="qgrp"></div><button class="b" data-q="add">Cộng vào bảng điểm</button>`}
    <div class="qnav"><button class="b sm" data-q="prev">‹ Trước</button><button class="b sm" data-q="reset">↺ Làm lại</button><button class="b sm" data-q="next">Sau ›</button></div></div>`;
  STEP[s.id]=(s,n)=>{stopT(s);st.i=n;st.shown=false;st.left=Q.sec;paintQ(s);SFX.whoosh()};
  ENTER[s.id]=s=>paintQ(s);
  LEAVE.push(()=>stopT(s));
  paintQ(s)});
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
  paintT(s);
  const m=st.marks[st.i];
  $('.qmark',s).innerHTML=T.map(([n,p],k)=>`<div class="mk2${m[k]?' on':''}" data-mk="${k}"><span>${n}</span><b>+${fmt(p)}</b></div>`).join('');
  $('.qtot',s).innerHTML=`Điểm: <b>${fmt(total(s))}</b> / ${Q.max}`;
  const g=$('.qgrp',s);if(g)g.innerHTML=groups().map((n,k)=>`<span class="gp${k===st.gi?' on':''}" data-g="${k}">${esc(n)}</span>`).join('');
  const add=$('[data-q="add"]',s);if(add){add.disabled=st.added;add.textContent=st.added?'Đã cộng ✓':'Cộng vào bảng điểm'}}
function paintT(s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz];
  $('.qbar i',s).style.width=(st.left/Q.sec*100)+'%';$('.qcard',s).classList.toggle('low',st.left<=3);
  $('.qs',s).textContent=st.left>0?`You have ${st.left} second${st.left===1?'':'s'}`:'Time’s up!';
  $('[data-q="go"]',s).textContent=st.iv?'❚❚ Dừng':(st.left<Q.sec&&st.left>0?'▶ Tiếp tục':'▶ Bắt đầu (Space)')}
function stopT(s){const st=QS[s.id];if(st&&st.iv){clearInterval(st.iv);st.iv=null;paintT(s)}}
function goT(s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz];if(st.iv){stopT(s);return}
  if(st.left<=0)st.left=Q.sec;
  if(Q.kind==='listen'&&!st.shown&&st.left===Q.sec)speak(Q.items[st.i].w);
  SFX.pop(3);st.iv=setInterval(()=>{st.left--;if(st.left<=3&&st.left>0)SFX.tick();
    if(st.left<=0){st.left=0;clearInterval(st.iv);st.iv=null;SFX.buzz()}paintT(s)},1000);paintT(s)}
function reveal(s){const st=QS[s.id];stopT(s);st.shown=!st.shown;paintQ(s);if(st.shown){SFX.chime();if(QUIZ[s.dataset.quiz].kind!=='mean')speak(QUIZ[s.dataset.quiz].items[st.i].w)}}
document.addEventListener('keydown',e=>{if(e.key!==' '&&e.key!=='a'&&e.key!=='A')return;if(e.target.closest('input,textarea,select,[contenteditable="true"],button'))return;
  const s=slides[cur];if(!s.classList.contains('qz'))return;e.preventDefault();if(e.key===' ')goT(s);else reveal(s)});

/* ================= lesson-specific clicks ================= */
document.addEventListener('click',e=>{
  const sy=e.target.closest('.say');if(sy){e.stopImmediatePropagation();speak(sy.dataset.say,+sy.dataset.rate||0);SFX.tick();return}
  if(document.body.classList.contains('editing'))return;
  const s=e.target.closest('.slide');
  const pk=e.target.closest('.pack');if(pk){SFX.whoosh();show(DECK.indexOf(pk.dataset.go));return}
  const q=e.target.closest('[data-q]');
  if(q&&s){const st=QS[s.id],Q=QUIZ[s.dataset.quiz];
    switch(q.dataset.q){
     case 'go':goT(s);break;case 'ans':reveal(s);break;
     case 'next':if(st.i<Q.items.length-1)setStep(s,st.i+1);break;
     case 'prev':if(st.i>0)setStep(s,st.i-1);break;
     case 'reset':stopT(s);st.marks=Q.items.map(()=>({}));st.added=false;setStep(s,0);break;
     case 'add':{if(st.added)break;const b=document.createElement('button');b.dataset.sc=total(s);b.dataset.gi=st.gi;b.hidden=true;document.body.appendChild(b);b.click();b.remove();st.added=true;paintQ(s);break}}
    return}
  const mk=e.target.closest('[data-mk]');if(mk&&s){const st=QS[s.id],m=st.marks[st.i],k=mk.dataset.mk;m[k]=!m[k];m[k]?SFX.ding():SFX.minus();paintQ(s);return}
  const gp=e.target.closest('[data-g]');if(gp&&s){QS[s.id].gi=+gp.dataset.g;SFX.tick();paintQ(s);return}
  const b=e.target.closest('[data-act]');
  if(b){
    if(b.dataset.act==='to-pack'){show(DECK.indexOf('sPack'));SFX.whoosh(false)}
    if(b.dataset.act==='dm-all'){const d=$$('.dm',s),on=!d.every(x=>x.classList.contains('on'));d.forEach((x,i)=>setTimeout(()=>x.classList.toggle('on',on),i*200));SFX.chime()}
    if(b.dataset.act==='m-reset'){buildMatch($('.match',s));SFX.whoosh()}
    if(b.dataset.act==='vw-all'){const d=$$('.vw',s),on=!d.every(x=>x.classList.contains('on'));d.forEach((x,i)=>setTimeout(()=>x.classList.toggle('on',on),i*150));SFX.chime()}
    if(b.dataset.act==='read-all'){speak($('.model',s).textContent.trim(),.95)}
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
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer,.chips,.wpara,.zbox,.qwrap,.say,.match')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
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
