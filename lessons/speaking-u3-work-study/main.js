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
 MAJ:[['Law','n','/lɔː/','Luật','A lawyer studies law.'],
  ['Linguistics','n','/lɪŋˈɡwɪstɪks/','Ngôn ngữ học','A linguist studies how languages work.'],
  ['Art & Music','n','/ɑːt ən ˈmjuːzɪk/','Nghệ thuật & Âm nhạc','Painters and singers study art and music.'],
  ['Education','n','/ˌedʒuˈkeɪʃn/','Giáo dục, sư phạm','Future teachers study education.'],
  ['Finance','n','/ˈfaɪnæns/','Tài chính','Bankers and accountants study finance.'],
  ['Engineering','n','/ˌendʒɪˈnɪərɪŋ/','Kỹ thuật','Engineers design machines and bridges.'],
  ['Computer Science','n','/kəmˈpjuːtə ˈsaɪəns/','Khoa học máy tính','Programmers study computer science.'],
  ['Medicine','n','/ˈmedsn/','Y khoa','Doctors and nurses study medicine.']],
 W1:[['labor market','n','/ˈleɪbər ˈmɑːrkɪt/','thị trường lao động','The unemployed should seek jobs through the labor market.'],
  ['assignment','n','/əˈsaɪnmənt/','bài tập, nhiệm vụ được giao','I’m drowning in assignments and exams.'],
  ['distraction','n','/dɪˈstrækʃn/','sự xao nhãng','My phone is the biggest distraction when I study.'],
  ['demand','n','/dɪˈmænd/','nhu cầu','There is a huge demand for IT workers.'],
  ['customer complaint','n','/ˈkʌstəmər kəmˈpleɪnt/','lời than phiền của khách','I have my hands full with customer complaints.'],
  ['passion','n','/ˈpæʃn/','niềm đam mê','Linda has a lifelong passion for playing the piano.'],
  ['profession','n','/prəˈfeʃn/','nghề nghiệp (chuyên môn)','Teaching is a respected profession.']],
 W2:[['master','v','/ˈmæstər/','làm chủ, cực kỳ thành thạo','It takes years to master a language.'],
  ['passionate','adj','/ˈpæʃənət/','say mê, nhiệt huyết','My favourite teacher was professional and passionate.'],
  ['bilingual','n','/ˌbaɪˈlɪŋɡwəl/','người nói được 2 ngôn ngữ','As a bilingual, she speaks Thai and English fluently.'],
  ['mother tongue','n','/ˌmʌðər ˈtʌŋ/','tiếng mẹ đẻ','Besides Thai as her mother tongue, Lisa also speaks Korean.'],
  ['multilingual','n','/ˌmʌltiˈlɪŋɡwəl/','người nói được nhiều ngôn ngữ','A multilingual can work almost anywhere in the world.'],
  ['career choice','n','/kəˈrɪr tʃɔɪs/','lựa chọn nghề nghiệp','Teaching is a widespread career choice.'],
  ['professional','adj','/prəˈfeʃənl/','chuyên nghiệp','They want to be professional baseball players.']],
 W3:[['inspire','v','/ɪnˈspaɪər/','truyền cảm hứng','The president hopes to inspire children to study hard.'],
  ['operate','v','/ˈɑːpəreɪt/','vận hành, sử dụng (máy)','She hasn’t figured out how to operate the dishwasher.'],
  ['service','n','/ˈsɜːrvɪs/','dịch vụ','The café offers great services at reasonable prices.'],
  ['enterprise','n','/ˈentərpraɪz/','doanh nghiệp','They run a successful small enterprise.'],
  ['salary','n','/ˈsæləri/','lương','Engineers often earn a high salary.'],
  ['workload','n','/ˈwɜːrkləʊd/','khối lượng công việc','My workload doubles before the holidays.'],
  ['prioritize','v','/praɪˈɔːrətaɪz/','ưu tiên','I always prioritize the most important tasks.']],
 C1:[['a transferable skill set','','/ə trænsˈfɜːrəbl skɪl set/','bộ kỹ năng có thể chuyển đổi','Teamwork is part of a transferable skill set.'],
  ['stay on track','','/steɪ ɑːn træk/','đi đúng hướng','A to-do list helps me stay on track.'],
  ['an intense competition','','/ən ɪnˈtens ˌkɑːmpəˈtɪʃn/','một cuộc cạnh tranh căng thẳng','There is an intense competition for jobs in big cities.'],
  ['a job promotion','','/ə dʒɑːb prəˈməʊʃn/','sự thăng tiến trong công việc','Bill’s manager offered him a job promotion.'],
  ['waste one’s time','','/weɪst wʌnz taɪm/','lãng phí thời gian','Cecilia is wasting her time trying to convince the boss.'],
  ['a heavy workload','','/ə ˈhevi ˈwɜːrkləʊd/','khối lượng công việc nặng','Nurses often have a heavy workload.']],
 C2:[['a competitive salary','','/ə kəmˈpetətɪv ˈsæləri/','mức lương cạnh tranh','Big companies offer a competitive salary.'],
  ['get along well','','/ɡet əˈlɔːŋ wel/','hoà hợp, hợp nhau','I get along well with my co-workers.'],
  ['lend one a helping hand','','/lend wʌn ə ˈhelpɪŋ hænd/','giúp đỡ ai','My classmates always lend me a helping hand.'],
  ['pursue one’s dream','','/pərˈsuː wʌnz driːm/','theo đuổi ước mơ','I chose this job to pursue my dream.'],
  ['a nine-to-five job','','/ə naɪn tə faɪv dʒɑːb/','công việc giờ hành chính','Mindy was tired of working a nine-to-five job.'],
  ['achieve work-life balance','','/əˈtʃiːv wɜːrk laɪf ˈbæləns/','cân bằng công việc và cuộc sống','A small business can help you achieve work-life balance.']]};
V.W=[...V.W1,...V.W2,...V.W3];V.C=[...V.C1,...V.C2];
const MATCH={W:V.W.filter(x=>['distraction','demand','passion','master','bilingual','mother tongue','inspire','enterprise'].includes(x[0])),
 C:V.C.filter(x=>!/competition|nine-to-five|track|competitive/.test(x[0]))};
const PK=w=>w;
const GSET={W:V.W.map(x=>({w:x[0],vi:x[3],p:x[0]})),C:V.C.map(x=>({w:x[0],vi:x[3],p:x[0]}))};

/* Phần 1–2 review every Unit 1 and Unit 2 word. word: [ipa, meaning, example, synonyms] */
const U1={ /* from the Unit 1 deck */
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
const U2={ /* from the Unit 2 deck */
 'bookworm':['/ˈbʊkwɜːrm/','mọt sách','My sister is a real bookworm; she reads every night.','avid reader'],
 'page-turner':['/ˈpeɪdʒ tɜːrnər/','cuốn sách cuốn hút, đọc mãi không dừng','The Beach is a real page-turner once you get going!','gripping book'],
 'me-time':['/ˈmiː taɪm/','thời gian cho riêng mình','The spa is popular with people who want a bit of me-time.'],
 'knack':['/næk/','sở trường, năng khiếu','She has the knack of making people feel comfortable.','talent · gift'],
 'boon':['/buːn/','lợi ích, điều có ích','The new library is a real boon to students.','blessing · benefit'],
 'avid':['/ˈævɪd/','say mê, ham thích','I consider myself an avid reader.','keen · enthusiastic'],
 'nerve-racking':['/ˈnɜːrv rækɪŋ/','căng thẳng','I want to unwind after a nerve-racking semester.','stressful'],
 'time-consuming':['/ˈtaɪm kənsuːmɪŋ/','tốn thời gian','Handwriting is quite time-consuming.','lengthy'],
 'appealing':['/əˈpiːlɪŋ/','hấp dẫn, lôi cuốn','I find watching sports extremely appealing.','attractive'],
 'captivating':['/ˈkæptɪveɪtɪŋ/','thu hút, làm say đắm','The story is a captivating fairy tale.','fascinating · charming'],
 'recreational':['/ˌrekriˈeɪʃənl/','(thuộc về) giải trí','Bird-watching is a popular recreational activity.','leisure'],
 'intrigue':['/ɪnˈtriːɡ/','gợi lên sự thích thú','Books always intrigue me somehow.','fascinate · interest'],
 'nourish':['/ˈnɜːrɪʃ/','nuôi dưỡng','Good books nourish our souls.','feed · nurture'],
 'immerse':['/ɪˈmɜːrs/','đắm chìm (vào)','She immersed herself in Jewish history and culture.','absorb'],
 'recharge':['/ˌriːˈtʃɑːrdʒ/','nạp lại (năng lượng)','Music helps me recharge after a long day.','refresh · revive'],
 'have a knack for':['/hæv ə næk fɔːr/','có sở trường về (việc gì)','I don’t have a knack for playing sports.','be good at'],
 'a boon to':['/ə buːn tuː/','điều hữu ích cho (ai / việc gì)','The internet is a boon to students.','a blessing to'],
 'an avid reader':['/ən ˈævɪd ˈriːdər/','người ham đọc sách','My grandad is an avid reader.','bookworm'],
 'a nerve-racking semester':['/ə ˈnɜːrv rækɪŋ səˈmestər/','một học kỳ căng thẳng','After a nerve-racking semester, I just want to sleep.'],
 'recreational activity':['/ˌrekriˈeɪʃənl ækˈtɪvəti/','hoạt động giải trí','Music is my favourite recreational activity.','leisure activity · hobby'],
 'immerse oneself in':['/ɪˈmɜːrs wʌnˈself ɪn/','đắm chìm bản thân vào','I immerse myself in a ballad after work.','be absorbed in'],
 'recharge one’s battery':['/ˌriːˈtʃɑːrdʒ wʌnz ˈbætəri/','nạp lại năng lượng cho bản thân','Take time to recharge your battery.','rest and relax'],
 'a big fan of':['/ə bɪɡ fæn ɒv/','rất thích, là fan của','I am a big fan of science and technology.','be into'],
 'blow off some steam':['/bləʊ ɒf sʌm stiːm/','giải toả căng thẳng','Children enjoy blowing off some steam playing games.','let off steam · unwind'],
 'have a memory like a sieve':['/ə ˈmeməri laɪk ə sɪv/','hay quên','I have a memory like a sieve – I always lose my keys.','be forgetful']};
const ALL=[...Object.keys(U1).map(w=>({u:1,w,ipa:U1[w][0],vi:U1[w][1],ex:U1[w][2],syn:U1[w][3]||''})),
           ...Object.keys(U2).map(w=>({u:2,w,ipa:U2[w][0],vi:U2[w][1],ex:U2[w][2],syn:U2[w][3]||''}))];
let UNIT=0; /* 0 = both units */
const inUnit=x=>!UNIT||x.u===UNIT;
const QUIZ={
 beg:{lv:'Beginner',sec:5,kind:'guess',max:5,n:5,src:x=>x.w.length<=16},
 int:{lv:'Intermediate',sec:5,kind:'mean',max:7,n:7,src:()=>true},
 adv:{lv:'Advanced',sec:10,kind:'listen',max:10,n:5,src:x=>!!x.syn}};
Object.values(QUIZ).forEach(Q=>{Q.pool=()=>ALL.filter(x=>inUnit(x)&&Q.src(x));Q.items=Q.pool().slice(0,Q.n)});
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
function deal(s){const Q=QUIZ[s.dataset.quiz],st=QS[s.id];stopT(s);Q.items=shuffle(Q.pool()).slice(0,Q.n);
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

/* ================= speaking challenge: 3 must-use words + EPACT bonus ================= */
const CH=[
 ['Work','Do you work or are you a student?',['assignment','a heavy workload','stay on track'],
  'I’m a student, and to be honest I have a hectic schedule. For example, this week I have three assignments due, so it’s a heavy workload. I make a to-do list every morning to stay on track.'],
 ['Study','What subject do you find most difficult?',['master','distraction','prioritize'],
  'I’d say Maths. It takes a lot of time to master it, and my phone is a big distraction. So I prioritize Maths homework every evening, and solving a hard problem gives me a sense of achievement.'],
 ['Work','What is your dream job?',['passion','pursue one’s dream','a competitive salary'],
  'My dream job is to be a game designer. Games are my passion, and the game industry is really popular in my country. I hope I can pursue my dream and earn a competitive salary one day.'],
 ['Work','Would you like to work in a big company?',['enterprise','a job promotion','an intense competition'],
  'Yes, I would. In a big enterprise there is an intense competition, and you are often under pressure. But working hard there can lead to a job promotion, which can do wonders for my career.'],
 ['Study','Do you prefer studying alone or in a group?',['get along well','lend one a helping hand','distraction'],
  'I prefer studying in a group. I get along well with my classmates, and they always lend me a helping hand when I’m stuck. The only problem is that chatting can be a distraction, like when we talk about games instead of homework.'],
 ['Work','Is it important to like your job?',['passionate','waste one’s time','achieve work-life balance'],
  'Definitely. If you’re not passionate about your job, you just waste your time. A job you love can help you achieve work-life balance, because you don’t feel under pressure all the time.'],
 ['Languages','Is English important in your country?',['labor market','demand','bilingual'],
  'Yes, very. English is widespread in Vietnam, and there is a huge demand for English speakers in the labor market. Being bilingual can do wonders for your career.'],
 ['Work','Would you like to have a nine-to-five job?',['a nine-to-five job','workload','salary'],
  'Not really. A nine-to-five job has a fixed workload and a stable salary, but it can be a bit boring. I’d rather have a flexible job, such as freelance writing, so I can let my hair down whenever I want.'],
 ['Teacher','What makes a good teacher?',['inspire','professional','passionate'],
  'I think a good teacher must be professional and passionate. For example, my English teacher was well-known for her funny lessons. She could inspire even the laziest students.'],
 ['Study','What skills do you learn at school?',['a transferable skill set','profession','career choice'],
  'At school, I learn a transferable skill set, like teamwork and time management. These skills are useful in any profession, so they will help me with my career choice later. And school clubs don’t cost a fortune, either!']];
const DMK=[['E',['For example','such as','like']],['P',['popular','widespread','well-known for']],['A',['can do wonders for','a sense of achievement','let my hair down']],['C',['cost a fortune','reasonable price','a real bargain']],['T',['hectic schedule','under pressure','have my hands full']]];
const CS={i:0,w:new Set(),d:new Set(),gi:0,added:false,sug:false};
const reEsc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function markList(h,list,cls){list.forEach(m=>{h=h.replace(new RegExp('(^|[^\\w>])('+reEsc(esc(m))+')(?![\\w<])','gi'),`$1<em class="${cls}">$2</em>`)});return h}
function chMark(text){return markList(esc(text),DMK.flatMap(([,l])=>l),'dmk')}
function chScore(){return CS.w.size+Math.min(3,new Set([...CS.d].map(k=>k.split(':')[0])).size)}
function chPaint(){const s=$('#sChal');if(!s)return;const [top,q,ws,model]=CH[CS.i];
  $('.ctop',s).textContent=`${top} · câu ${CS.i+1}/${CH.length}`;$('.cq',s).textContent=q;
  $('.cwords',s).innerHTML=ws.map((w,k)=>`<span class="cw${CS.w.has(k)?' on':''}" data-cw="${k}">${esc(w)}</span>`).join('');
  $('.cdm',s).innerHTML=DMK.map(([t,l],a)=>`<div class="crow"><b>${t}</b>${l.map((m,k)=>`<span class="cm${CS.d.has(a+':'+k)?' on':''}" data-cm="${a}:${k}">${esc(m)}</span>`).join('')}</div>`).join('');
  const sg=$('.csug',s);sg.innerHTML=chMark(model);sg.classList.toggle('on',CS.sug);$('[data-act="c-sug"]',s).classList.toggle('on',CS.sug);
  $('.cscore',s).innerHTML=`<div><span>Từ bắt buộc</span><b>${CS.w.size}/3</b></div><div><span>Bonus EPACT</span><b>+${chScore()-CS.w.size}</b></div><div class="tot"><span>Tổng</span><b>${chScore()}</b></div>`;
  $('.qgrp',s).innerHTML=groups().map((n,k)=>`<span class="gp${k===CS.gi?' on':''}" data-cg="${k}">${esc(n)}</span>`).join('');
  const add=$('[data-act="c-add"]',s);add.disabled=CS.added;add.textContent=CS.added?'Đã cộng ✓':'Cộng vào bảng điểm';
  $('.cdots',s).innerHTML=CH.map((_,k)=>`<span class="gdot${k===CS.i?' on':''}" data-cd="${k}">${k+1}</span>`).join('')}
function chGo(i){CS.i=(i+CH.length)%CH.length;CS.w=new Set();CS.d=new Set();CS.added=false;CS.sug=false;chPaint();
  const r=$('#sChal [data-t="reset"]');if(r)r.click()}
ENTER.sChal=()=>chPaint();
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('#sChal');if(!s)return;
  const cw=e.target.closest('[data-cw]');if(cw){const k=+cw.dataset.cw;CS.w.has(k)?(CS.w.delete(k),SFX.minus()):(CS.w.add(k),SFX.ding(),CS.w.size===3&&setTimeout(()=>SFX.cheer(),250));chPaint();return}
  const cm=e.target.closest('[data-cm]');if(cm){const k=cm.dataset.cm;CS.d.has(k)?(CS.d.delete(k),SFX.minus()):(CS.d.add(k),SFX.zip());chPaint();return}
  const cg=e.target.closest('[data-cg]');if(cg){CS.gi=+cg.dataset.cg;SFX.tick();chPaint();return}
  const cd=e.target.closest('[data-cd]');if(cd){chGo(+cd.dataset.cd);SFX.whoosh();return}
  const b=e.target.closest('[data-act]');if(!b)return;
  switch(b.dataset.act){
   case 'c-prev':chGo(CS.i-1);SFX.whoosh(false);break;
   case 'c-next':chGo(CS.i+1);SFX.whoosh();break;
   case 'c-rand':{let k=CS.i;if(CH.length>1)while(k===CS.i)k=Math.floor(Math.random()*CH.length);chGo(k);SFX.zip();break}
   case 'c-sug':CS.sug=!CS.sug;chPaint();if(CS.sug)SFX.chime();break;
   case 'c-add':{if(CS.added)break;const t=chScore();if(t>0){const x=document.createElement('button');x.dataset.sc=t;x.dataset.gi=CS.gi;x.hidden=true;document.body.appendChild(x);x.click();x.remove()}CS.added=true;chPaint();break}}});
chPaint();

/* ================= Phần 1 · every Unit 1 / Unit 2 word on one board ================= */
$$('.allg').forEach(g=>{const u=+g.dataset.unit,L=ALL.filter(x=>x.u===u);g.style.setProperty('--n',u===1?6:5);
  g.innerHTML=L.map(x=>`<div class="at"><span class="ae">${esc(x.w)}</span><span class="av">${esc(x.vi)}</span></div>`).join('')});
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('.slide');if(!s||!$('.allg',s))return;
  const at=e.target.closest('.at');if(at){at.classList.toggle('on');if(at.classList.contains('on')){SFX.pop(3);speak($('.ae',at).textContent)}else SFX.tick();return}
  const b=e.target.closest('[data-act]');if(!b)return;const A=$$('.at',s);
  if(b.dataset.act==='all-show'){A.forEach((x,i)=>setTimeout(()=>x.classList.add('on'),i*25));SFX.whoosh()}
  if(b.dataset.act==='all-hide'){A.forEach(x=>x.classList.remove('on'));SFX.whoosh(false)}
  if(b.dataset.act==='all-mode'){const v=s.classList.toggle('vi1');A.forEach(x=>x.classList.remove('on'));b.textContent=v?'Đổi chiều: Anh → Việt':'Đổi chiều: Việt → Anh';SFX.zip()}});

/* unit filter for the packs and the make-a-sentence slide */
document.addEventListener('click',e=>{const us=e.target.closest('.us');if(!us||document.body.classList.contains('editing'))return;
  UNIT=+us.dataset.u;$$('.us').forEach(x=>x.classList.toggle('on',+x.dataset.u===UNIT));$$('.qz').forEach(deal);mkNew();SFX.zip()});

/* ================= Phần 2a · right or wrong use of the word ================= */
const TF=[ /* [unit, word, sentence with {word}, correct?, fixed sentence with {fix}, why] */
 [1,'nutritious','Vegetables are cheap and {nutritious}, so I eat them every day.',1,'','“nutritious” = bổ dưỡng: dùng đúng.'],
 [2,'bookworm','He’s a real {bookworm}; he hasn’t opened a book for years.',0,'He’s a real bookworm; he {reads every night}.','bookworm = mọt sách, người rất thích đọc sách.'],
 [1,'concentrate','I can’t {concentrate at} my homework when it’s noisy.',0,'I can’t {concentrate on} my homework when it’s noisy.','concentrate đi với giới từ “on”.'],
 [2,'avid','My grandad is an {avid} reader; he finishes a book every week.',1,'','avid = say mê: dùng đúng.'],
 [1,'picky eater','My brother is a {picky eater}, so he eats everything Mum cooks.',0,'My brother is a picky eater, so he {refuses to eat many vegetables}.','picky eater = người kén ăn, không ăn mọi thứ.'],
 [2,'nerve-racking','The holiday was so {nerve-racking} that I felt completely relaxed.',0,'The exam was so nerve-racking that {I couldn’t sleep}.','nerve-racking = căng thẳng, trái nghĩa với relaxed.'],
 [1,'an early bird','My dad is {an early bird}; he goes jogging at 5 a.m.',1,'','an early bird = người dậy sớm: dùng đúng.'],
 [2,'have a knack for','I {have a knack in} cooking, so my friends love my food.',0,'I {have a knack for} cooking, so my friends love my food.','have a knack for / of + V-ing, không dùng “in”.'],
 [1,'binge-watch','I {binge-watched} one short video before bed.',0,'I {binge-watched five episodes} of a series before bed.','binge-watch = xem liền nhiều tập, không phải một video.'],
 [2,'immerse oneself in','I {immerse myself on} a good book at weekends.',0,'I {immerse myself in} a good book at weekends.','immerse oneself + giới từ “in”.'],
 [1,'devote','She {devotes} her evenings {to study} English.',0,'She devotes her evenings {to studying} English.','devote … to + V-ing (to là giới từ).'],
 [2,'blow off some steam','I play basketball to {blow off some steam} after exams.',1,'','blow off some steam = giải toả căng thẳng: dùng đúng.'],
 [1,'sweet tooth','I have a {sweet tooth}, so I never eat cakes or sweets.',0,'I have a sweet tooth, so {I can’t resist cakes and sweets}.','have a sweet tooth = hảo ngọt, rất thích đồ ngọt.'],
 [2,'page-turner','The novel was a real {page-turner}, so I stopped after two pages.',0,'The novel was a real page-turner, so {I couldn’t put it down}.','page-turner = sách cuốn hút, đọc mãi không dừng.'],
 [1,'unwind','After a long day at school, I listen to music to {unwind}.',1,'','unwind = thư giãn: dùng đúng.'],
 [2,'time-consuming','Writing by hand is more {time-consuming} than typing.',1,'','time-consuming = tốn thời gian: dùng đúng.'],
 [1,'hectic','I had a {hectic} weekend: I stayed in bed and did nothing.',0,'I had a hectic weekend: {I worked, studied and cleaned the house}.','hectic = bận rộn, hối hả.'],
 [2,'a memory like a sieve','I have {a memory like a sieve}, so I remember every phone number.',0,'I have a memory like a sieve, so {I always forget people’s names}.','a memory like a sieve = rất hay quên.'],
 [1,'mouth-watering','The smell of my grandma’s pho is {mouth-watering}.',1,'','mouth-watering = thơm ngon, thèm chảy nước miếng: dùng đúng.'],
 [2,'recharge one’s battery','A weekend in the countryside helps me {recharge my battery}.',1,'','recharge one’s battery = nạp lại năng lượng: dùng đúng.']];
const TS={i:0,v:null,m:{},gi:0,added:false};
const hl=(t,c)=>esc(t).replace(/\{([^}]*)\}/g,`<span class="${c}">$1</span>`);
const tList=()=>TF.map((x,k)=>k).filter(k=>!UNIT||TF[k][0]===UNIT);
function tfScore(){return (TS.m.v?1:0)+(TS.m.f?1:0)}
function tfPaint(){const s=$('#sTF');if(!s)return;const [u,w,sen,ok,fix,why]=TF[TS.i];
  $('.ttop',s).textContent=`Unit ${u} · ${w}`;$('.tsent',s).innerHTML=hl(sen,'tw');
  $$('.tv',s).forEach(b=>{b.classList.toggle('pick',TS.v!==null&&+b.dataset.tv===TS.v);b.classList.toggle('right',TS.v!==null&&+b.dataset.tv===ok)});
  const r=$('.tres',s);
  if(TS.v===null){r.className='tres';r.innerHTML=''}
  else{r.className='tres on '+(ok?'ok':'no');r.innerHTML=ok?`<p class="vd">✓ Câu đúng</p><p class="why">${esc(why)}</p>`:`<p class="vd">✗ Câu sai · sửa lại</p><p class="fixs">${hl(fix,'tfix')}</p><p class="why">${esc(why)}</p>`}
  $('.tmk',s).innerHTML=`<div class="mk2${TS.m.v?' on':''}" data-tm="v"><span>Đoán đúng Đúng / Sai</span><b>+1</b></div>`+(ok?'':`<div class="mk2${TS.m.f?' on':''}" data-tm="f"><span>Sửa câu đúng</span><b>+1</b></div>`);
  $('.tsc',s).innerHTML=`<div class="tot"><span>Điểm câu này</span><b>${tfScore()}</b></div>`;
  $('.qgrp',s).innerHTML=groups().map((n,k)=>`<span class="gp${k===TS.gi?' on':''}" data-tg="${k}">${esc(n)}</span>`).join('');
  const add=$('[data-act="t-add"]',s);add.disabled=TS.added;add.textContent=TS.added?'Đã cộng ✓':'Cộng vào bảng điểm';
  $('.tdots',s).innerHTML=tList().map(k=>`<span class="gdot${k===TS.i?' on':''}${TF[k][0]===2?' u2':''}" data-td="${k}">${k+1}</span>`).join('')}
function tfGo(i){Object.assign(TS,{i,v:null,m:{},added:false});tfPaint();const r=$('#sTF [data-t="reset"]');if(r)r.click()}
ENTER.sTF=()=>{if(UNIT&&TF[TS.i][0]!==UNIT)tfGo(tList()[0]);else tfPaint()};
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('#sTF');if(!s)return;
  const tv=e.target.closest('[data-tv]');if(tv){TS.v=+tv.dataset.tv;const ok=TF[TS.i][3];TS.m.v=TS.v===ok;TS.v===ok?(SFX.ding(),setTimeout(()=>SFX.chime(),250)):SFX.buzz();tfPaint();return}
  const tm=e.target.closest('[data-tm]');if(tm){const k=tm.dataset.tm;TS.m[k]=!TS.m[k];TS.m[k]?SFX.ding():SFX.minus();tfPaint();return}
  const tg=e.target.closest('[data-tg]');if(tg){TS.gi=+tg.dataset.tg;SFX.tick();tfPaint();return}
  const td=e.target.closest('[data-td]');if(td){tfGo(+td.dataset.td);SFX.whoosh();return}
  const b=e.target.closest('[data-act]');if(!b)return;const L=tList(),p=L.indexOf(TS.i);
  switch(b.dataset.act){
   case 't-prev':tfGo(L[(p-1+L.length)%L.length]);SFX.whoosh(false);break;
   case 't-next':tfGo(L[(p+1)%L.length]);SFX.whoosh();break;
   case 't-rand':{let k=TS.i;if(L.length>1)while(k===TS.i)k=L[Math.floor(Math.random()*L.length)];tfGo(k);SFX.zip();break}
   case 't-add':{if(TS.added)break;const t=tfScore();if(t>0){const x=document.createElement('button');x.dataset.sc=t;x.dataset.gi=TS.gi;x.hidden=true;document.body.appendChild(x);x.click();x.remove()}TS.added=true;tfPaint();break}}});
tfPaint();

/* ================= Phần 2b · make a sentence with the given words ================= */
const MS={ws:[],m:{},gi:0,added:false,sug:false,vi:new Set()};
const MCHK=[['n','Dùng đúng nghĩa'],['f','Đúng dạng từ / giới từ'],['g','Câu đúng ngữ pháp']];
function mkNew(){const L=ALL.filter(inUnit);MS.ws=shuffle(L).slice(0,2);Object.assign(MS,{m:{},added:false,sug:false,vi:new Set()});
  const bx=$('#sMake .mbox');if(bx)bx.innerHTML='';mkPaint()}
function mkPaint(){const s=$('#sMake');if(!s)return;
  $('.mtop',s).textContent=`Dùng ${MS.ws.length} từ dưới đây trong một hoặc hai câu`;
  $('.mwords',s).innerHTML=MS.ws.map((x,k)=>`<div class="mw"><span class="u">Unit ${x.u}</span><b>${esc(x.w)}</b><span class="ipa">${esc(x.ipa)} <span class="say" data-say="${esc(x.w)}" role="button" aria-label="Nghe">${SPK}</span></span><span class="mvi${MS.vi.has(k)?' on':''}" data-mv="${k}">${MS.vi.has(k)?esc(x.vi):'Nghĩa?'}</span></div>`).join('');
  const sg=$('.msug',s);sg.innerHTML=MS.ws.map(x=>`<p>${markList(esc(x.ex),[x.w.replace(/one’s|oneself/,'').trim()],'mkw')}</p>`).join('');sg.classList.toggle('on',MS.sug);
  $('.mchk',s).innerHTML=MCHK.map(([k,t])=>`<div class="mk2${MS.m[k]?' on':''}" data-mm="${k}"><span>${t}</span><b>+1</b></div>`).join('');
  const t=Object.values(MS.m).filter(Boolean).length;$('.msc',s).innerHTML=`<div class="tot"><span>Điểm</span><b>${t} / 3</b></div>`;
  $('.qgrp',s).innerHTML=groups().map((n,k)=>`<span class="gp${k===MS.gi?' on':''}" data-mg2="${k}">${esc(n)}</span>`).join('');
  const add=$('[data-act="mk-add"]',s);add.disabled=MS.added;add.textContent=MS.added?'Đã cộng ✓':'Cộng vào bảng điểm'}
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('#sMake');if(!s)return;
  const mv=e.target.closest('[data-mv]');if(mv){const k=+mv.dataset.mv;MS.vi.has(k)?MS.vi.delete(k):MS.vi.add(k);SFX.pop(2);mkPaint();return}
  const mm=e.target.closest('[data-mm]');if(mm){const k=mm.dataset.mm;MS.m[k]=!MS.m[k];MS.m[k]?SFX.ding():SFX.minus();mkPaint();return}
  const g=e.target.closest('[data-mg2]');if(g){MS.gi=+g.dataset.mg2;SFX.tick();mkPaint();return}
  const b=e.target.closest('[data-act]');if(!b)return;
  switch(b.dataset.act){
   case 'mk-new':mkNew();SFX.zip();{const r=$('#sMake [data-t="reset"]');if(r)r.click()}break;
   case 'mk-sug':MS.sug=!MS.sug;mkPaint();b.classList.toggle('on',MS.sug);if(MS.sug)SFX.chime();break;
   case 'mk-add':{if(MS.added)break;const t=Object.values(MS.m).filter(Boolean).length;if(t>0){const x=document.createElement('button');x.dataset.sc=t;x.dataset.gi=MS.gi;x.hidden=true;document.body.appendChild(x);x.click();x.remove()}MS.added=true;mkPaint();break}}});
ENTER.sMake=()=>mkPaint();
mkNew();



/* ================= Phần 3 · the computer draws a picture stroke by stroke, the class guesses =================
   Every shape of the word's picture is first traced in pencil, then coloured in. The earlier a group
   guesses, the more it scores: ≤ 40% drawn → 3, ≤ 75% → 2, later → 1. Nothing starts until the teacher presses ▶. */
const DSET={W:V.W,C:V.C,M:V.MAJ};
const DS={set:'W',i:0,leaves:[],n:0,iv:null,sp:.65,lv:0,vi:false,shown:false,gi:0,done:false};
const dList=()=>DSET[DS.set];
function dPts(){const f=DS.leaves.length?DS.n/DS.leaves.length:0;return f<=.4?3:f<=.75?2:1}
function dLoad(i){const L=dList();DS.i=(i+L.length)%L.length;dStop();Object.assign(DS,{n:0,lv:0,vi:false,shown:false,done:false});
  const s=$('#gDraw'),box=$('.dpic',s),w=L[DS.i][0];box.innerHTML=(window.PICS||{})[w]||'';
  const sv=$('svg',box);DS.leaves=[];
  if(sv){sv.classList.add('sketch');DS.leaves=[...sv.querySelectorAll('rect,circle,ellipse,path,line,polyline,polygon,text')].filter(e=>!e.closest('defs'));
    DS.leaves.forEach(e=>{e.classList.add('dz')})}
  dPaint()}
function dStroke(){const e=DS.leaves[DS.n];if(!e)return false;DS.n++;
  if(e.tagName.toLowerCase()==='text'){e.classList.add('dfill')}
  else{const t=e.cloneNode(false);t.removeAttribute('class');t.removeAttribute('style');
    t.setAttribute('fill','none');t.setAttribute('stroke','#16213A');t.setAttribute('stroke-width','3');t.setAttribute('stroke-linecap','round');
    t.setAttribute('pathLength','1');t.setAttribute('class','dtrace');e.parentNode.insertBefore(t,e.nextSibling);
    const ms=Math.max(180,DS.sp*700);t.style.transition=`stroke-dashoffset ${ms}ms ease-in-out, opacity .4s`;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{t.style.strokeDashoffset='0'}));
    setTimeout(()=>{e.classList.add('dfill');t.style.opacity='0';setTimeout(()=>{if(t.parentNode)t.parentNode.removeChild(t)},450)},ms)}
  if(DS.n%3===1)SFX.tick();
  if(DS.n>=DS.leaves.length)dFinish();
  return true}
function dFinish(){dStop();DS.done=true;const sv=$('#gDraw .dpic svg');if(sv)setTimeout(()=>sv.classList.remove('sketch'),600);dPaint()}
function dShowAll(){dStop();DS.leaves.forEach(e=>e.classList.add('dfill'));$$('#gDraw .dtrace').forEach(t=>t.parentNode&&t.parentNode.removeChild(t));DS.n=DS.leaves.length;dFinish()}
function dStop(){if(DS.iv){clearInterval(DS.iv);DS.iv=null}}
function dGo(){if(DS.iv){dStop();dPaint();return}if(DS.done)return;SFX.pop(3);dStroke();DS.iv=setInterval(()=>{if(!dStroke())dStop();dPaint()},DS.sp*1000);dPaint()}
function dPaint(){const s=$('#gDraw');if(!s)return;const L=dList(),it=L[DS.i],w=it[0],T=DS.leaves.length||1;
  $$('.ds[data-ds]',s).forEach(x=>x.classList.toggle('on',x.dataset.ds===DS.set));
  $$('.ds[data-sp]',s).forEach(x=>x.classList.toggle('on',+x.dataset.sp===DS.sp));
  $('.dcount',s).textContent=`Từ ${DS.i+1} / ${L.length}`;
  $('.dprog i',s).style.width=(DS.n/T*100)+'%';
  $('.dstat',s).textContent=DS.done?'Đã vẽ xong':(DS.n?`Đã vẽ ${Math.round(DS.n/T*100)}%`:'Bấm ▶ để máy bắt đầu vẽ');
  $('[data-act="d-go"]',s).textContent=DS.iv?'❚❚ Dừng (Space)':(DS.n&&!DS.done?'▶ Vẽ tiếp':'▶ Vẽ (Space)');
  const a=$('.dans',s);
  if(DS.shown)a.innerHTML=`<b>${esc(w)}</b><i>${esc(it[3])}</i>`;
  else a.innerHTML=(DS.lv?`<div class="lts">${w.split('').map((c,i)=>c===' '?'<span class="sp2"></span>':(/[a-z]/i.test(c)?`<span class="lt${i===0&&DS.lv>=2?' on':''}">${i===0&&DS.lv>=2?esc(c.toUpperCase()):''}</span>`:`<span class="pn">${esc(c)}</span>`)).join('')}</div>`:'<span class="dq">? ? ?</span>')+(DS.vi?`<i>${esc(it[3])}</i>`:'');
  $('.dpts',s).innerHTML=DS.shown?'':`Đoán đúng bây giờ: <b>+${dPts()}</b> <span>(≤40% → 3 · ≤75% → 2 · sau đó → 1)</span>`;
  $('.dgrp',s).innerHTML=groups().map((n,k)=>`<span class="gp${k===DS.gi?' on':''}" data-dg="${k}">${esc(n)}</span>`).join('');
  const ok=$('[data-act="d-ok"]',s);ok.disabled=DS.shown;ok.textContent=DS.shown?'Đã có đáp án':`${groups()[DS.gi]||'Nhóm'} đoán đúng · +${dPts()}`}
ENTER.gDraw=()=>dPaint();
LEAVE.push(()=>{if(DS.iv){dStop();dPaint()}});
document.addEventListener('keydown',e=>{if(e.key!==' '||e.target.closest('input,textarea,select,[contenteditable="true"],button'))return;
  const s=slides[cur];if(!s||s.id!=='gDraw')return;e.preventDefault();dGo()});
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('#gDraw');if(!s)return;
  const ds=e.target.closest('[data-ds]');if(ds){DS.set=ds.dataset.ds;dLoad(0);SFX.zip();return}
  const sp=e.target.closest('[data-sp]');if(sp){DS.sp=+sp.dataset.sp;if(DS.iv){dStop();dGo()}SFX.tick();dPaint();return}
  const dg=e.target.closest('[data-dg]');if(dg){DS.gi=+dg.dataset.dg;SFX.tick();dPaint();return}
  const b=e.target.closest('[data-act]');if(!b||!/^d-/.test(b.dataset.act))return;
  switch(b.dataset.act){
   case 'd-go':dGo();break;
   case 'd-step':dStop();if(!DS.done)dStroke();dPaint();break;
   case 'd-len':DS.lv=Math.max(DS.lv,1);SFX.pop(3);dPaint();break;
   case 'd-first':DS.lv=2;SFX.pop(3);dPaint();break;
   case 'd-vi':DS.vi=true;SFX.pop(2);dPaint();break;
   case 'd-ans':DS.shown=true;dShowAll();SFX.chime();speak(dList()[DS.i][0]);dPaint();break;
   case 'd-ok':{if(DS.shown)break;const n=dPts();const x=document.createElement('button');x.dataset.sc=n;x.dataset.gi=DS.gi;x.hidden=true;document.body.appendChild(x);x.click();x.parentNode.removeChild(x);
     DS.shown=true;dShowAll();SFX.cheer();speak(dList()[DS.i][0]);dPaint();break}
   case 'd-prev':dLoad(DS.i-1);SFX.whoosh(false);break;
   case 'd-next':dLoad(DS.i+1);SFX.whoosh();break;
   case 'd-rand':{const L=dList();let k=DS.i;if(L.length>1)while(k===DS.i)k=Math.floor(Math.random()*L.length);dLoad(k);SFX.zip();break}}});
dLoad(0);

/* ================= Phần 5 · the book's practice questions, answered with EPACT ================= */
const PR=[ /* [topic, question, techniques, ideas, model: [[EPACT phrase]] {{Unit 3 word}}] */
 ['Study','Do you like your school?','TA',['Be drowning in assignments and exams','Have a blast','Cement our friendship'],
  'Yes, I do, although I’m sometimes [[drowning in]] {{assignments}} and exams, especially at the end of term. But I still [[have a blast]] there because my classmates are really fun. Group projects have [[cemented our friendship]] over the years.'],
 ['Study','How do you improve your study efficiency?','EA',['Turn off the phone, avoid listening to music','Can do wonders for my concentration'],
  'Well, I try to avoid {{distractions}}. [[For example]], I turn off my phone and avoid listening to music while I study. This [[can do wonders for]] my concentration, so I finish my {{assignments}} much faster.'],
 ['Major – subject','What do you like about your major?','PA',['Trending','Offer a wide range of career options'],
  'I study Computer Science, which is [[pretty popular]] and [[trending]] these days. What I like most is that it offers a wide range of career options, from app developer to data analyst. It also gives me {{a transferable skill set}}.'],
 ['Major – subject','Is that a popular subject in your country?','P',['Widespread','Society’s huge demand'],
  'Yes, absolutely. Computer Science is [[widespread]] in Vietnam, and almost every university offers it. That’s because of [[society’s huge demand for]] IT workers in the {{labor market}}.'],
 ['Work – jobs','What do you dislike about your job?','T',['Heavy workload','Have my hands full with customer complaints'],
  'Honestly, it’s [[the heavy workload]]. I work in customer {{service}}, so I always [[have my hands full]] with {{customer complaints}}. Sometimes I’m [[under]] so much [[pressure]] that I can’t even take a proper lunch break.'],
 ['Work – jobs','Do you get on well with your co-workers?','A',['Let my hair down','Cement our friendship'],
  'Yes, I {{get along well}} with most of them. After work, we often go out for dinner, where I can [[let my hair down]] after a long day. These get-togethers have really [[cemented our friendship]].'],
 ['Work – jobs','Why did you choose to do that type of job?','TA',['Hectic schedule, drowning in deadlines','Pursue my dream'],
  'To be honest, it isn’t easy: I have [[a hectic schedule]] and I’m often [[drowning in]] deadlines. But I chose it to {{pursue my dream}} of becoming a designer, and finishing a project [[gives me a sense of achievement]].'],
 ['Languages','Do you like learning languages?','EA',['Languages such as English, French','Travel abroad with great ease'],
  'Yes, I’m really into it. I’m learning a couple of languages, [[such as]] English and French. Being able to speak them helps me travel abroad with great ease, and it [[can do wonders for]] my career too.'],
 ['Languages','What languages do you speak?','PT',['Mother tongue','English is the most commonly used language','Have a hectic schedule, no time for a new language'],
  'Well, Vietnamese is my {{mother tongue}}, and I can also speak English, which is [[the most commonly used]] language in the world. I’d love to learn a third one, but I have [[a hectic schedule]], so I don’t have time right now.'],
 ['Teacher','Do you want to be a teacher in the future?','PA',['A widespread career choice','Give me a sense of achievement'],
  'Yes, I do. Teaching is [[a widespread]] {{career choice}} in my country, and teachers are well respected. Moreover, helping students learn would [[give me a sense of achievement]].'],
 ['Teacher','Did you have a favourite teacher?','P',['Famous for being professional and passionate'],
  'Yes, my English teacher in high school. She was [[famous for]] being {{professional}} and {{passionate}}, and almost every student wanted to be in her class. She really {{inspired}} me to study languages.'],
 ['Small business','Do you know any small businesses?','EC',['Such as a local bakery or a small café','Great services at reasonable prices'],
  'Sure. There are lots of small businesses near my house, [[such as]] a local bakery and a small café. I love the café because it offers great {{services}} at [[reasonable prices]]. Its coffee is [[a real bargain]].'],
 ['Small business','Do you want to work in a small business?','A',['Achieve work-life balance','A sense of satisfaction'],
  'Yes, I’d love to. In a small business, I could {{achieve work-life balance}}, because the hours are usually more flexible than in a big {{enterprise}}. Helping a small team grow would also [[give me a sense of satisfaction]].'],
 ['Time management','Do you like being busy?','TE',['Being productive & efficient, not hectic and under pressure','Like having a healthy lunch or spending quality time with family'],
  'It depends. I like being productive and efficient, but I don’t like having [[a hectic schedule]] and being [[under pressure]] all the time. I need time for simple things, [[like]] having a healthy lunch or spending quality time with my family.'],
 ['Time management','Is it easy to manage time for you?','TE',['Have a hectic schedule','Tools such as apps, to-do lists and notebooks'],
  'Not really. I have [[a hectic schedule]], so I often [[have a lot on my plate]]. To {{stay on track}}, I use tools [[such as]] apps, to-do lists and notebooks, and I always {{prioritize}} the most important tasks.']];
const TN={E:'Example',P:'Popularity',A:'Advantage',C:'Cost',T:'Time'};
const PS={i:0,ideas:false,sug:false};
const prMark=t=>esc(t).replace(/\[\[(.*?)\]\]/g,'<em class="dmk">$1</em>').replace(/\{\{(.*?)\}\}/g,'<b>$1</b>');
function prPaint(){const s=$('#sPr');if(!s)return;const [top,q,tech,ideas,model]=PR[PS.i];
  $('.prq',s).textContent=q;$('.prtop',s).textContent=`${top} · câu ${PS.i+1}/${PR.length}`;
  $('.prtech',s).innerHTML='EPACT'.split('').map(c=>`<span class="tk t-${c.toLowerCase()}${tech.includes(c)?' on':''}"><b>${c}</b><i>${TN[c]}</i></span>`).join('');
  $('.pridea',s).innerHTML=ideas.map(x=>`<li>${esc(x)}</li>`).join('');$('.pridea',s).classList.toggle('on',PS.ideas);
  $('[data-act="p-ideas"]',s).classList.toggle('on',PS.ideas);
  const sg=$('.prsug',s);sg.innerHTML=prMark(model);sg.classList.toggle('on',PS.sug);$('[data-act="p-sug"]',s).classList.toggle('on',PS.sug);
  $('.prdots',s).innerHTML=PR.map((_,k)=>`<span class="gdot${k===PS.i?' on':''}" data-pd="${k}">${k+1}</span>`).join('')}
function prGo(i){PS.i=(i+PR.length)%PR.length;PS.ideas=false;PS.sug=false;const bx=$('#sPr .prbox');if(bx)bx.innerHTML='';prPaint();const r=$('#sPr [data-t="reset"]');if(r)r.click()}
ENTER.sPr=()=>prPaint();
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('#sPr');if(!s)return;
  const pd=e.target.closest('[data-pd]');if(pd){prGo(+pd.dataset.pd);SFX.whoosh();return}
  const b=e.target.closest('[data-act]');if(!b)return;
  switch(b.dataset.act){
   case 'p-ideas':PS.ideas=!PS.ideas;prPaint();PS.ideas?SFX.pop(3):SFX.tick();break;
   case 'p-sug':PS.sug=!PS.sug;prPaint();if(PS.sug)SFX.chime();break;
   case 'p-prev':prGo(PS.i-1);SFX.whoosh(false);break;
   case 'p-next':prGo(PS.i+1);SFX.whoosh();break}});
prPaint();
if(window.fillMG)fillMG(document);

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
const EDSEL='h1,h2,h3,p,li,td,th,.lab,.fc .f b,.fc .f span,.fc .bk>span,.pl>span,.key,.epc .en,.epc .vn,.pack .lvl';
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(s.id==='sScore')return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer,.chips,.wpara,.zbox,.qwrap,.say,.match,.gwrap,.pic,.ch,.tf,.pr,.allg,.mg,.prq,.dw')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e});
  $$('.wbox',s).forEach((w,i)=>{const k=s.id+':w'+i;w.dataset.ek=k;w._orig='';w.contentEditable='true';w.spellcheck=false;BYK[k]=w})});
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)})}
let DRAFT_KEY='spk3deck:draft';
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
