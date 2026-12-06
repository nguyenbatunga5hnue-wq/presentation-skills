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
  $$('[data-o]',s).forEach(e=>{const o=+e.dataset.o;e.classList.toggle('in',o===n);e.classList.toggle('gone',o<n)})}
function setStep(s,n){s.dataset.step=n;generic(s,n);if(STEP[s.id])STEP[s.id](s,n);else if(n)SFX.pop(Math.min(n,6))}
function next(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)<m){setStep(s,stepOf(s)+1);return}show(cur+1)}
function prev(){const s=slides[cur],m=+(s.dataset.steps||0);if(m&&stepOf(s)>0){setStep(s,stepOf(s)-1);return}show(cur-1)}
$('#prev').onclick=prev;$('#next').onclick=next;
$('#fs').onclick=()=>{const el=document.documentElement;if(document.fullscreenElement){document.exitFullscreen&&document.exitFullscreen().catch(()=>{})}else if(el.requestFullscreen){el.requestFullscreen().catch(()=>{})}};
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown'){next();e.preventDefault()}else if(e.key==='ArrowLeft'||e.key==='PageUp'){prev();e.preventDefault()}
  else if((e.key==='e'||e.key==='E')&&!e.ctrlKey&&!e.metaKey){toggleEdit();e.preventDefault()}});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ================= read aloud (en-GB) ================= */
let voice=null;
function pickVoice(){if(!window.speechSynthesis)return;const vs=speechSynthesis.getVoices();voice=vs.find(v=>/en[-_]GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}
if(window.speechSynthesis){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function speak(t,rate){if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='en-GB';if(voice)u.voice=voice;u.rate=rate||.9;speechSynthesis.speak(u)}
LEAVE.push(()=>{window.speechSynthesis&&speechSynthesis.cancel()});
const plain=t=>String(t).replace(/\[\[|\]\]|\{\{|\}\}|\*/g,'').replace(/<\/?\d>/g,'');
const SPK=()=>(window.MG||{}).spk||'';
const sayBtn=t=>`<span class="say" data-say="${esc(plain(t))}" role="button" aria-label="Nghe">${SPK()}</span>`;
function groups(){try{const v=JSON.parse(localStorage.getItem('c19t3:score'));if(v&&v.groups)return v.groups.map(g=>g.name)}catch(e){}return ['Nhóm 1','Nhóm 2','Nhóm 3','Nhóm 4']}
function addScore(s,gi,pts){if(!pts)return;let b=$('.hidsc',s);if(!b){b=document.createElement('button');b.className='hidsc';b.hidden=true;s.appendChild(b)}b.dataset.sc=pts;b.dataset.gi=gi;b.click()}
function shake(el){el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad');SFX.buzz()}

/* ================= lesson data (from the teacher's file "Speaking Part 2 – Place") =================
   v: [phrase, meaning, example (*phrase*), scene features, night?]
   g: {n name, use, f formula [[text, colour]], b plain sentence, a upgraded (<k>…</k> = formula part k), tq / ta: the class's turn}
   t: [part 0–4, idea (vi), keywords, model sentence ([[vocab]] {{grammar}}), scene features, vocab idx, grammar (idx or name), night?]
   c: [cue card, what to stress, scene features, extra language, night?] */
const PARTS=['Mở bài','Thân bài 1','Thân bài 2','Thân bài 3','Kết bài'],TIMES=[15,30,45,30,10];
const PL={
dn:{name:'Đà Nẵng',sc:'dn',q:'Đà Nẵng có gì?',pn:['Mở bài','Giới thiệu chung','Trải nghiệm','Điểm nổi bật','Kết bài'],tb:['Where it is and when I went','What I did there','Why it stands out'],
 v:[['a coastal city','thành phố ven biển','Nha Trang is another *coastal city* with long sandy beaches.',['sea','city']],
  ['be nestled between','nằm nép mình giữa','The town *is nestled between* green hills and a quiet bay.',['mountains','sea']],
  ['a laid-back pace of life','nhịp sống thư thái','People there enjoy *a laid-back pace of life*, sipping coffee by the sea.',['hammock']],
  ['pristine beaches','bãi biển hoang sơ, sạch đẹp','Mỹ Khê is famous for its *pristine beaches* and clear water.',['beach']],
  ['well-planned and liveable','quy hoạch tốt, đáng sống','With wide roads and lots of parks, the city is *well-planned and liveable*.',['city']],
  ['hospitable locals','người dân hiếu khách','The *hospitable locals* always smile and help you with directions.',['locals']],
  ['mouth-watering seafood','hải sản ngon chảy nước miếng','The night market sells *mouth-watering seafood* straight from the boats.',['seafood']],
  ['a must-visit destination','điểm đến nhất định phải ghé','Bà Nà Hills is *a must-visit destination* in central Vietnam.',['pin','hills']],
  ['off the beaten track','ít người biết, ngoài tuyến du lịch quen','We found a tiny café *off the beaten track*, up in the mountains.',['path']],
  ['in a heartbeat','ngay lập tức, không do dự','If I had the chance, I’d go back *in a heartbeat*.',['heart']]],
 g:[{n:'Mệnh đề phân từ quá khứ (V3) đầu câu',use:'Rút gọn câu bị động thành cụm V3 đứng đầu → nối 2 câu ngắn thành 1 câu gọn.',f:[['V3 + cụm từ',1],[',',0],['S + V',3]],
   b:'Đà Nẵng is located between the mountains and the sea. It has stunning scenery.',a:'<1>Located between the mountains and the sea</1>, <3>Đà Nẵng has stunning scenery</3>.',
   tq:'Hội An is known for its lanterns. It attracts millions of tourists.',ta:'<1>Known for its lanterns</1>, <3>Hội An attracts millions of tourists</3>.'},
  {n:'Whether … or …',use:'“Dù … hay …” → cho thấy nơi này hợp với mọi người.',f:[['Whether + S + V',1],['or + …',2],[',',0],['S + V',3]],
   b:'You may love beaches. You may love mountains. You will find something to enjoy.',a:'<1>Whether you love beaches</1> <2>or mountains</2>, <3>you’ll find something to enjoy</3>.',
   tq:'You may travel alone. You may travel with your family. Đà Nẵng is a great choice.',ta:'<1>Whether you travel alone</1> <2>or with your family</2>, <3>Đà Nẵng is a great choice</3>.'},
  {n:'So sánh hơn có nhấn mạnh',use:'Thêm far / much / considerably trước so sánh hơn → so sánh mạnh và tự nhiên hơn.',f:[['far / much / considerably',2],['+ so sánh hơn',1],['than …',3]],
   b:'It is less congested than Hà Nội.',a:'It is <2>far</2> <1>less congested</1> <3>than Hà Nội</3>.',
   tq:'The seafood is cheaper than in Hà Nội.',ta:'The seafood is <2>much</2> <1>cheaper</1> <3>than in Hà Nội</3>.'},
  {n:'If you ever …, make sure …',use:'Câu điều kiện + mệnh lệnh → đưa lời khuyên (hợp với đề “recommend”).',f:[['If you ever + V',1],[',',0],['make sure (you) + V',2]],
   b:'You should watch the Dragon Bridge breathe fire when you go there.',a:'<1>If you ever go there</1>, <2>make sure you watch the Dragon Bridge breathe fire</2>.',
   tq:'You should try mì Quảng when you visit Đà Nẵng.',ta:'<1>If you ever visit Đà Nẵng</1>, <2>make sure you try mì Quảng</2>.'}],
 t:[[0,'Giới thiệu: tên + điểm nhấn',['Đà Nẵng','coastal','fell in love'],'The city I’d like to talk about is Đà Nẵng, [[a coastal city]] in central Vietnam {{that I fell in love with}} last summer.',['sea','city'],[0],['Mệnh đề quan hệ: N + that + S + V']],
  [1,'Nằm ở đâu?',['halfway down','mountains','sea'],'{{Located halfway down the country}}, it [[is nestled between]] the mountains and the sea.',['mountains','sea'],[1],[0]],
  [1,'Đi khi nào, với ai?',['five days','family','last summer'],'I spent five days there with my family last summer.',['family'],[],[]],
  [2,'Làm gì? · Biển Mỹ Khê',['swim','Mỹ Khê','clean water'],'We swam at Mỹ Khê, {{one of the most}} [[pristine beaches]] {{I’ve ever seen}}.',['beach','sea'],[3],['So sánh nhất + hiện tại hoàn thành']],
  [2,'Làm gì? · Bà Nà Hills',['cable car','Golden Bridge','stone hands'],'We took the cable car up Bà Nà Hills to the Golden Bridge, {{which is held up by}} two giant stone hands.',['hills'],[],['Mệnh đề quan hệ + bị động']],
  [2,'Làm gì? · Cầu Rồng',['weekend night','breathe fire'],'On a weekend night, we {{watched the Dragon Bridge breathe fire}} – an unforgettable sight.',['dragon'],[],['watch + O + V nguyên mẫu']],
  [2,'Ăn gì?',['seafood','mì Quảng','cheap'],'And of course, we had [[mouth-watering seafood]] and mì Quảng at very reasonable prices.',['seafood'],[6],[]],
  [3,'Vì sao nổi bật?',['clean, green','less traffic','friendly people'],'{{What makes it stand out is that}} it’s [[well-planned and liveable]]: it’s {{far less congested than}} Hà Nội, with [[a laid-back pace of life]] and [[hospitable locals]].',['city','hammock','locals'],[4,2,5],[2,'What makes it … is that …']],
  [3,'Có gì cho mọi người?',['beaches','mountains','Hội An'],'{{Whether you love beaches or mountains}}, there’s something for everyone, and Hội An ancient town is less than an hour away.',['beach','hills','hoian'],[],[1]],
  [3,'Lời khuyên',['hidden spots'],'{{If you ever go there, make sure}} you explore a few spots [[off the beaten track]] too.',['path'],[8],[3]],
  [4,'Câu kết',['must-visit','go back'],'All in all, it’s [[a must-visit destination]], and I’d go back [[in a heartbeat]].',['pin','heart'],[7,9],[]]],
 c:[['a place (city/town) that is good for people to live in','Nhấn mạnh quy hoạch, không khí trong lành, ít kẹt xe, nhịp sống thư thái.',['city','hammock','locals'],[]],
  ['a city that you have been to and would like to visit again','Toàn bộ bố cục, kể theo trình tự chuyến đi.',[],[]],
  ['a city you enjoyed visiting','Toàn bộ bố cục, kể theo trình tự chuyến đi.',[],[]],
  ['a place you have travelled to that you would like to recommend to others','Thêm lời khuyên: đi mùa nào, nên làm gì.',['pin','path','dragon'],['recommend + V-ing','If you ever …, make sure …']],
  ['a place you would like to visit in your free time','Biển Mỹ Khê: lần sau muốn nghỉ ngơi cả ngày và học lướt sóng.',['beach','sea','hammock'],['would + V']]]},

hk:{name:'Hồ Hoàn Kiếm',sc:'hk',q:'Quanh Hồ Gươm có gì?',pn:['Mở bài','Vị trí & truyền thuyết','Hai mặt của hồ','Góc yêu thích','Kết bài'],tb:['Where it is and why it is important','Two sides of the lake','My favourite spot nearby'],
 v:[['in the heart of','ngay trung tâm','My school is right *in the heart of* the city.',['heart','oldquarter']],
  ['legend has it that','truyền thuyết kể rằng','*Legend has it that* a golden turtle took back the magic sword.',['legend']],
  ['symbolise / embody','tượng trưng / hiện thân cho','The white dove *symbolises* peace.',['dove','tower']],
  ['of great historical significance','có ý nghĩa lịch sử lớn','Ngọc Sơn Temple is *of great historical significance*.',['bridge','history']],
  ['a pedestrian zone','khu phố đi bộ','At weekends, the streets become *a pedestrian zone* with no cars or motorbikes.',['pedsign'],1],
  ['bustling with life','nhộn nhịp, tràn đầy sức sống','In the evening, the square is *bustling with life*.',['vendors','noise'],1],
  ['teeming with tourists','đông nghịt du khách','In summer, the old town is *teeming with tourists*.',['crowd'],1],
  ['a stone’s throw from','cách rất gần','The bookshop is just *a stone’s throw from* the lake.',['near','books']],
  ['browse for hours','lướt xem hàng giờ liền','I can *browse for hours* without buying anything.',['books']],
  ['capture the spirit of','thể hiện được tinh thần của','This photo really *captures the spirit of* Hà Nội.',['spirit']]],
 g:[{n:'Đảo ngữ với trạng từ nơi chốn',use:'Đưa cụm nơi chốn lên đầu, động từ đứng trước chủ ngữ → câu tả cảnh sinh động.',f:[['In the middle of … / At …',1],['stands / lies / sits',2],['S',3]],
   b:'Turtle Tower stands in the middle of the lake.',a:'<1>In the middle of the lake</1> <2>stands</2> <3>Turtle Tower</3>.',
   tq:'A small temple sits at the end of the bridge.',ta:'<1>At the end of the bridge</1> <2>sits</2> <3>a small temple</3>.'},
  {n:'Bị động tường thuật',use:'Thay “People believe / say that …” → khách quan, trang trọng hơn.',f:[['It is believed / said',1],['that + S + V',3]],
   b:'People believe that the lake got its name from this legend.',a:'<1>It is believed</1> <3>that the lake got its name from this legend</3>.',
   tq:'People say that the turtle took the sword back to the Dragon King.',ta:'<1>It is said</1> <3>that the turtle took the sword back to the Dragon King</3>.'},
  {n:'Mệnh đề quan hệ với where',use:'the place / the street where + S + V → nối nơi chốn với việc mình làm ở đó.',f:[['the place / the street',1],['where',2],['S + V',3]],
   b:'I go there whenever I need to clear my head.',a:'It’s <1>the place</1> <2>where</2> <3>I go whenever I need to clear my head</3>.',
   tq:'I buy most of my books on Đinh Lễ street.',ta:'Đinh Lễ is <1>the street</1> <2>where</2> <3>I buy most of my books</3>.'},
  {n:'get + so sánh kép',use:'get + so sánh hơn and so sánh hơn → sự thay đổi tăng dần.',f:[['get',2],['busier',1],['and',0],['busier',1]],
   b:'As night falls, the streets become very busy.',a:'As night falls, the streets <2>get</2> <1>busier</1> and <1>busier</1>.',
   tq:'Later in the evening, the music becomes very loud.',ta:'Later in the evening, the music <2>gets</2> <1>louder</1> and <1>louder</1>.'}],
 t:[[0,'Giới thiệu',['Hoàn Kiếm','centre','soul of the city'],'I’d like to describe Hoàn Kiếm Lake, {{which lies}} right [[in the heart of]] Hà Nội and is often called the soul of the city.',['heart'],[0],['Mệnh đề quan hệ: which + V']],
  [1,'Ở đâu? Có gì?',['Old Quarter','Turtle Tower'],'It sits at the edge of the Old Quarter, and {{in the middle of the lake stands}} Turtle Tower.',['oldquarter','tower'],[],[0]],
  [1,'Cầu Thê Húc – đền Ngọc Sơn',['red bridge','temple','history'],'The red Thê Húc Bridge leads to Ngọc Sơn Temple, a site [[of great historical significance]].',['bridge','history'],[3],[]],
  [1,'Truyền thuyết',['King Lê Lợi','magic sword','golden turtle'],'[[Legend has it that]] King Lê Lợi returned a magic sword to a golden turtle here after defeating foreign invaders.',['legend'],[1],[]],
  [1,'Ý nghĩa',['the name','peace'],'{{It is believed that}} the lake got its name from this story, so it [[symbolises]] peace.',['legend','dove'],[2],[1]],
  [2,'Buổi sáng',['peaceful','jog','tai chi'],'Early in the morning, it’s peaceful: people jog and practise tai chi under the old trees.',['trees','taichi'],[],[]],
  [2,'Tối cuối tuần',['no vehicles','crowded'],'But on weekend evenings, the surrounding streets become [[a pedestrian zone]], [[teeming with tourists]] and families.',['pedsign','crowd'],[4,6],[],1],
  [2,'Càng về đêm',['busier','performers','loud'],'{{As night falls, the streets get busier and busier}}, [[bustling with life]], with street performers and vendors – lively but deafening.',['vendors','noise','crowd'],[5],[3],1],
  [3,'Chỗ yêu thích gần đó',['bookshop','Đinh Lễ','very near'],'My favourite spot is a bookshop on Đinh Lễ book street, just [[a stone’s throw from]] the lake.',['books','near'],[7],[]],
  [3,'Làm gì ở đó?',['browse','take a stroll'],'{{It’s the place where}} I can [[browse for hours]], and then I take a stroll around the lake.',['books'],[8],[2]],
  [4,'Câu kết',['spirit of Hà Nội'],'For me, it’s the place that best [[captures the spirit of]] Hà Nội.',['spirit'],[9],[]]],
 c:[['a natural place in your city that you enjoy visiting','Tập trung vào cây xanh, mặt hồ, buổi sáng yên bình.',['trees','taichi'],[]],
  ['an important river/lake in your country','Đi sâu vào truyền thuyết trả gươm và ý nghĩa lịch sử.',['legend','dove','history','bridge'],[]],
  ['a crowded place you went to','Phố đi bộ buổi tối cuối tuần: đám đông, cảm giác.',['crowd','pedsign','vendors'],[],1],
  ['a noisy place you have been to','Phố đi bộ buổi tối cuối tuần: âm thanh, cảm giác.',['noise','vendors','crowd'],[],1],
  ['a shop/store you enjoy visiting','Hiệu sách ở phố sách Đinh Lễ: không gian, việc mình làm ở đó.',['books','near'],[]]]},

vil:{name:'Nhà ông bà ở quê',sc:'vil',q:'Ở quê có gì?',pn:['Mở bài','Giới thiệu chung','Vì sao thích về','Vì sao không ở lâu','Kết bài'],tb:['Where it is and what it looks like','Why I love visiting','Why I wouldn’t live there'],
 v:[['in the middle of nowhere','ở nơi hẻo lánh','The farm is *in the middle of nowhere*, 20 km from the nearest shop.',['nowhere']],
  ['as far as the eye can see','trải dài tới tận chân trời','Rice fields stretch *as far as the eye can see*.',['fields']],
  ['peace and quiet','sự yên bình, tĩnh lặng','I go to the countryside for some *peace and quiet*.',['quiet','sounds']],
  ['get away from it all','thoát khỏi sự ồn ào','At weekends, we drive to the village to *get away from it all*.',['road']],
  ['the hustle and bustle of city life','sự xô bồ của cuộc sống thành thị','I’m tired of *the hustle and bustle of city life*.',['citybuzz']],
  ['rustic charm','nét mộc mạc','The old house with its haystack has a *rustic charm*.',['house','rustic']],
  ['lack basic amenities','thiếu tiện nghi cơ bản','The village *lacks basic amenities* like a supermarket.',['nomall','wifi']],
  ['bored stiff','chán cực kỳ','With nothing to do, I was *bored stiff* by 8 p.m.',['bored']],
  ['time seems to stand still','thời gian như ngừng trôi','By the river, *time seems to stand still*.',['clock','river']],
  ['recharge my batteries','nạp lại năng lượng','A weekend in the countryside helps me *recharge my batteries*.',['battery']]],
 g:[{n:'Much as … (nhượng bộ)',use:'Much as + S + V = “Dù rất … nhưng …” → nói 2 mặt trái ngược, hay hơn Although.',f:[['Much as + S + V',1],[',',0],['S + V (ý trái ngược)',2]],
   b:'Although I love visiting, I couldn’t live there.',a:'<1>Much as I love visiting</1>, <2>I couldn’t live there</2>.',
   tq:'Although I enjoy the fresh air, I miss my friends in the city.',ta:'<1>Much as I enjoy the fresh air</1>, <2>I miss my friends in the city</2>.'},
  {n:'would rather + V than + V',use:'Nói điều mình thích hơn.',f:[['I’d rather + V',1],['than + V',2]],
   b:'I prefer visiting for a weekend to staying for good.',a:'<1>I’d rather visit for a weekend</1> <2>than stay for good</2>.',
   tq:'I prefer having a picnic by the river to staying indoors.',ta:'<1>I’d rather have a picnic by the river</1> <2>than stay indoors</2>.'},
  {n:'Câu điều kiện loại 2',use:'Giả định điều không có thật ở hiện tại.',f:[['If + S + V2/ed',1],[',',0],['S + would + V',2]],
   b:'Maybe I will live there. Then I will get bored within a week.',a:'<1>If I lived there</1>, <2>I would get bored within a week</2>.',
   tq:'There is no cinema, so young people don’t stay.',ta:'<1>If there were a cinema</1>, <2>more young people would stay</2>.'},
  {n:'too … to / not … enough to',use:'“Quá … đến nỗi không thể” / “không đủ … để”.',f:[['too + adj  /  not + adj + enough',1],['to + V',2]],
   b:'The Wi-Fi is very slow. I can’t stream anything.',a:'The Wi-Fi is <1>too slow</1> <2>to stream anything</2>.',
   tq:'The village is not very lively. It can’t keep teenagers there.',ta:'The village is <1>not lively enough</1> <2>to keep teenagers there</2>.'}],
 t:[[0,'Giới thiệu',['grandparents','countryside','visit ≠ live'],'I’d like to talk about my grandparents’ house in the countryside, a place I adore visiting but could never imagine living in.',['house'],[],[]],
  [1,'Ở đâu?',['small village','two hours'],'It’s in a small village [[in the middle of nowhere]], about two hours from my city.',['nowhere','road'],[0],[]],
  [1,'Ngôi nhà trông thế nào?',['one-storey','tiled roof','yard','garden'],'It’s an old one-storey house with a tiled roof, a spacious front yard and a vegetable garden at the back, full of [[rustic charm]].',['house','garden','rustic'],[5],[]],
  [1,'Xung quanh là gì?',['rice fields'],'The house {{is surrounded by}} rice fields [[as far as the eye can see]].',['fields'],[1],['Bị động: be surrounded by']],
  [2,'Vì sao thích đến?',['escape','the city'],'It’s the perfect place to [[get away from it all]], far from [[the hustle and bustle of city life]].',['road','citybuzz'],[3,4],[]],
  [2,'Không khí, âm thanh',['fresh air','home-grown','frogs, crickets'],'The air is fresh, the food is home-grown, and in the evening there’s nothing but [[peace and quiet]] – just frogs, crickets and the wind.',['quiet','sounds','garden'],[2],[]],
  [2,'Hoạt động',['picnic','river'],'We often have picnics by the river nearby, {{where}} [[time seems to stand still]].',['river','clock'],[8],['Mệnh đề quan hệ: where + S + V']],
  [3,'Vì sao không muốn sống ở đó?',['no malls','no cinemas'],'{{Much as I love visiting, I couldn’t live there}}: the village [[lacks basic amenities]] like malls or cinemas.',['nomall'],[6],[0]],
  [3,'Wi-Fi & buồn chán',['slow Wi-Fi','after two days'],'{{The Wi-Fi is too slow to stream}} anything, so after two days I’m [[bored stiff]].',['wifi','bored'],[7],[3]],
  [3,'Giả định',['if I lived there','a weekend'],'{{If I lived there, I would}} get bored within a week, so {{I’d rather visit}} for a weekend {{than stay}} for good.',['bored','house'],[],[2,1]],
  [4,'Câu kết',['recharge','a few days'],'So it’s the perfect place to [[recharge my batteries]], but only for a few days at a time.',['battery'],[9],[]]],
 c:[['a home that you like to visit but do not want to live in','Toàn bộ bố cục, cân bằng phần thích và không thích.',[],[]],
  ['a quiet place you like to go','Mở rộng phần âm thanh và cảm giác yên bình.',['quiet','sounds','fields'],[]],
  ['somewhere near a natural place that you have been to','Tập trung vào cánh đồng và con sông, buổi dã ngoại.',['fields','river'],[]],
  ['a boring place','Chuyển trọng tâm sang phần nhàm chán: không có gì làm, đi ngủ lúc 9 giờ tối.',['bored','nomall','wifi','clock'],[]]]},

au:{name:'Úc · sống ngắn hạn',sc:'au',q:'Ở Úc mình sẽ làm gì?',pn:['Mở bài','Kế hoạch','Sẽ làm gì','Lý do & băn khoăn','Kết bài'],tb:['Where and for how long','What I would do there','Why Australia – and why not for long'],
 v:[['a working holiday','kỳ nghỉ vừa làm vừa du lịch','Many students go on *a working holiday* after graduating.',['flight','cafe']],
  ['immerse myself in the culture','đắm mình vào văn hoá','I want to *immerse myself in the culture* and talk to the locals.',['culture']],
  ['multicultural and diverse','đa văn hoá và đa dạng','Sydney is *multicultural and diverse*, with people from all over the world.',['culture','opera']],
  ['the cost of living','chi phí sinh hoạt','*The cost of living* in Sydney is much higher than in Hà Nội.',['coins']],
  ['stand on my own two feet','tự lập','Living abroad would teach me to *stand on my own two feet*.',['me']],
  ['feel homesick','nhớ nhà','I’d *feel homesick* without my mum’s cooking.',['homesick','me']],
  ['gain hands-on experience','tích luỹ kinh nghiệm thực tế','Working on a farm, I’d *gain hands-on experience*.',['farm','cafe']],
  ['a once-in-a-lifetime opportunity','cơ hội có một không hai','Diving at the Great Barrier Reef is *a once-in-a-lifetime opportunity*.',['comet','reef']]],
 g:[{n:'Câu điều kiện loại 2 – dạng bị động',use:'If + S + were given / offered + N → “nếu được trao …”.',f:[['If + S + were given + N',1],[',',0],['S + would + V',2]],
   b:'If someone gave me the chance, I would spend a year in Australia.',a:'<1>If I were given the chance</1>, <2>I would spend a year in Australia</2>.',
   tq:'If someone offered me a job there, I would accept it immediately.',ta:'<1>If I were offered a job there</1>, <2>I would accept it immediately</2>.'},
  {n:'Provided that / As long as',use:'“Với điều kiện là” → thêm điều kiện cho mong muốn của mình.',f:[['S + would + V',2],[',',0],['provided that / as long as',1],['S + V',3]],
   b:'I’d love to stay there, but only if I could find a part-time job.',a:'<2>I’d love to stay there</2>, <1>provided that</1> <3>I could find a part-time job</3>.',
   tq:'I’d be happy there if I could fly home once a year.',ta:'<2>I’d be happy there</2> <1>as long as</1> <3>I could fly home once a year</3>.'},
  {n:'Danh động từ (V-ing) làm chủ ngữ',use:'Bắt đầu câu bằng V-ing → nói kết quả của một trải nghiệm.',f:[['V-ing + …',1],['would + V',2]],
   b:'If I lived there, I would become far more independent.',a:'<1>Living there</1> <2>would make me far more independent</2>.',
   tq:'If I worked on a farm, I would gain hands-on experience.',ta:'<1>Working on a farm</1> <2>would give me hands-on experience</2>.'}],
 t:[[0,'Giới thiệu',['live abroad','Australia'],'{{If I were given the chance}} to live abroad for a while, I {{would}} choose Australia.',['flight'],[],[0]],
  [1,'Khi nào, bao lâu?',['after university','6–12 months'],'Ideally, I’d go there on [[a working holiday]] for six months to a year after university.',['flight','cafe'],[0],[]],
  [2,'Làm gì?',['barista','farm'],'I’d work part-time as a barista or on a farm to [[gain hands-on experience]].',['cafe','farm'],[6],[]],
  [2,'Đi đâu?',['Sydney','Melbourne','the reef'],'At weekends, I’d travel to Sydney, Melbourne and the Great Barrier Reef.',['opera','reef'],[],[]],
  [2,'Trải nghiệm văn hoá',['culture','friends'],'I’d also [[immerse myself in the culture]] and make friends from all over the world.',['culture'],[1],[]],
  [3,'Vì sao chọn Úc?',['English-speaking','safe','nature'],'It’s English-speaking, [[multicultural and diverse]] and safe, with stunning nature.',['culture','kangaroo','reef'],[2],[]],
  [3,'Mình sẽ thay đổi ra sao?',['independent'],'{{Living there would}} teach me to [[stand on my own two feet]].',['me'],[4],[2]],
  [3,'Vì sao chỉ ngắn hạn?',['family','Vietnamese food','expensive'],'But I’d [[feel homesick]] for my family and Vietnamese food, and [[the cost of living]] is very high.',['homesick','coins'],[5,3],[]],
  [3,'Điều kiện',['part-time job'],'So I’d stay, {{provided that}} I could find a part-time job.',['coins','cafe'],[],[1]],
  [4,'Câu kết',['once in a lifetime','grow'],'It would be [[a once-in-a-lifetime opportunity]] that would help me grow as a person.',['comet'],[7],[]]],
 c:[['a country in which you would like to work or live for a short period of time','Toàn bộ bố cục; giữ would + V xuyên suốt vì đây là giả định. Dùng chung ý với đề “a short-term job you want to have in a foreign country”.',[],['would + V']]]}
};
const KEYS=Object.keys(PL);
const SCN=k=>`<div class="scn" data-scn="${k}">${(window.SCENE||{})[k]||''}</div>`;
const markS=t=>esc(t).replace(/\[\[/g,'<span class="vh">').replace(/\]\]/g,'</span>').replace(/\{\{/g,'<span class="gh">').replace(/\}\}/g,'</span>');
const markEx=t=>esc(t).replace(/\*([^*]+)\*/g,'<b>$1</b>');
const segs=t=>{let o='',k=0;String(t).replace(/<(\d)>(.*?)<\/\1>|([^<]+)/g,(m,c,x,p)=>{o+=c?`<span class="sg q${c}" style="animation-delay:${(k++)*.35}s">${esc(x)}</span>`:esc(p||'');return ''});return o};

/* ================= scene control: reveal · focus · night · label ================= */
function paintScene(box,o){if(!box)return;
  box.classList.toggle('rv',!!o.shown);box.classList.toggle('fo',!!(o.on&&o.on.length));box.classList.toggle('night',!!o.night);
  $$('.ft',box).forEach(g=>{const k=g.dataset.f;g.classList.toggle('sh',!o.shown||o.shown.has(k));g.classList.toggle('on',!!(o.on&&o.on.includes(k)))});
  let lab=$('.flab',box);if(!lab){lab=document.createElement('div');lab.className='flab';box.appendChild(lab)}
  lab.classList.remove('in');
  if(!o.label)return;
  const g=$(`.ft[data-f="${o.label.f}"]`,box);if(!g)return;
  requestAnimationFrame(()=>{let b;try{b=g.getBBox()}catch(e){return}if(!b||!b.width)return;
    let x=(b.x+b.width/2)/8,y=b.y/5,below=false;if(y<16){y=(b.y+b.height)/5;below=true}
    lab.style.left=Math.max(14,Math.min(86,x))+'%';lab.style.top=y+'%';lab.classList.toggle('below',below);lab.textContent=o.label.text;
    void lab.offsetWidth;lab.classList.add('in')})}

/* ================= 4 clusters · 15 cue cards ================= */
(function(){const s=$('#sClusters');if(!s)return;
  $('.clugrid',s).innerHTML=KEYS.map((k,i)=>`<div class="clc"><div class="clh" data-go="m${i+1}">${SCN(k)}<b>${esc(PL[k].name)}</b></div><div class="clist">${PL[k].c.map(c=>`<div class="clq" data-s="${i+1}">${esc(c[0])}</div>`).join('')}</div></div>`).join('');
  s.addEventListener('click',e=>{const h=e.target.closest('[data-go]');if(h&&!document.body.classList.contains('editing')){show(window.DECK.indexOf(h.dataset.go));SFX.whoosh()}})})();

/* ================= vocabulary on the picture ================= */
$$('.vs').forEach(s=>{const P=PL[s.dataset.p],N=P.v.length;s.dataset.steps=N+1;
  s.innerHTML=`<div class="hdr"><h2>Từ vựng · ${esc(P.name)}</h2></div><div class="vsw">${SCN(P.sc)}<div class="vpan"><div class="vc2"></div><div class="vlist"></div></div></div>`;
  STEP[s.id]=(s,n)=>{paintV(s,n);n?(n<=N?SFX.pop(n%6+1):SFX.chime()):SFX.whoosh(false)};ENTER[s.id]=s=>paintV(s,stepOf(s))});
function paintV(s,n){const P=PL[s.dataset.p],N=P.v.length,all=n>N,cv=n>=1&&n<=N?P.v[n-1]:null;
  const shown=new Set();P.v.slice(0,Math.min(n,N)).forEach(v=>v[3].forEach(f=>shown.add(f)));
  paintScene($('.scn',s),{shown:all?null:shown,on:cv?cv[3]:[],night:cv?!!cv[4]:false,label:cv?{f:cv[3][0],text:cv[0]}:null});
  const c=$('.vc2',s);
  c.innerHTML=!n?`<span class="lab">${esc(P.name)}</span><p class="vq">${esc(P.q)}</p>`
    :cv?`<span class="lab">Từ ${n} / ${N}</span><div class="vw2"><b>${esc(cv[0])}</b>${sayBtn(cv[0])}</div><p class="vvi">${esc(cv[1])}</p><p class="vex">${markEx(cv[2])} ${sayBtn(cv[2])}</p>`
    :`<span class="lab">Toàn cảnh · ${N} cụm từ</span><p class="vq sm">Chỉ vào tranh → nói cụm từ.</p>`;
  c.classList.remove('enter');void c.offsetWidth;c.classList.add('enter');
  $('.vlist',s).innerHTML=P.v.map((v,i)=>`<span class="vch${i<n?' on':''}${i===n-1?' cur':''}" data-vi="${i}">${i<n?esc(v[0]):i+1}</span>`).join('');
  s.classList.toggle('vall',all)}
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('.vs');if(!s)return;
  const ch=e.target.closest('[data-vi]');if(ch){setStep(s,+ch.dataset.vi+1);return}
  const ft=e.target.closest('.ft');if(ft&&!e.target.closest('.say')){const P=PL[s.dataset.p],i=P.v.findIndex(v=>v[3].includes(ft.dataset.f));if(i>=0)setStep(s,i+1)}});

/* ================= grammar: formula → transform → your turn ================= */
const GW={};
$$('.gs').forEach(s=>{const P=PL[s.dataset.p],G=P.g.length;s.dataset.steps=G*3;
  s.innerHTML=`<div class="hdr"><h2>Ngữ pháp · ${esc(P.name)}</h2></div><div class="gsw"><div class="gtabs">${P.g.map((g,i)=>`<div class="gtab" data-gt="${i}"><i>${i+1}</i><span>${esc(g.n)}</span></div>`).join('')}</div><div class="gpan"></div></div>`;
  STEP[s.id]=(s,n)=>{paintG(s,n);const sub=(n-1)%3;n?(sub===0?SFX.whoosh():sub===1?SFX.zip():SFX.pop(3)):SFX.whoosh(false)};ENTER[s.id]=s=>paintG(s,stepOf(s))});
function paintG(s,n){const P=PL[s.dataset.p],pan=$('.gpan',s);
  const gi=n?Math.floor((n-1)/3):-1,sub=n?(n-1)%3:-1;
  $$('.gtab',s).forEach((t,i)=>{t.classList.toggle('on',i===gi);t.classList.toggle('done',i<gi)});
  if(!n){pan.innerHTML=`<p class="vq">${P.g.length} cấu trúc band 6.5+</p><div class="gst big"><span>① Công thức</span><span>② Biến đổi câu</span><span>③ Đến lượt em</span></div>`;return}
  const g=P.g[gi],key=s.id+':'+gi;
  let h=`<div class="gst">${['① Công thức','② Biến đổi câu','③ Đến lượt em'].map((t,k)=>`<span class="${k===sub?'on':k<sub?'done':''}">${t}</span>`).join('')}</div>
   <div class="gname">${esc(g.n)}</div><div class="fml${sub?' sm':''}">${g.f.map(([t,c],k)=>`<span class="fb q${c}" style="animation-delay:${sub?0:k*.3}s">${esc(t)}</span>`).join('')}</div>`;
  if(sub===0)h+=`<p class="guse">${esc(g.use)}</p>`;
  if(sub===1)h+=`<div class="bfa"><div class="bef"><span class="lab">Câu thường</span><p>${esc(g.b)}</p></div><div class="arrw"><span class="mg" data-mg="combo"></span></div><div class="aft"><span class="lab">Câu band 6.5+</span><p>${segs(g.a)} ${sayBtn(g.a)}</p></div></div>`;
  if(sub===2)h+=`<div class="bfa"><div class="bef"><span class="lab">Viết lại câu</span><p>${esc(g.tq)}</p></div><div class="wbx" contenteditable="true" data-gw="${key}" data-ph="Câu của lớp…">${GW[key]||''}</div>
    <div class="gsg"><button class="b" data-act="g-sug">Gợi ý</button><div class="aft hid"><p>${segs(g.ta)} ${sayBtn(g.ta)}</p></div></div></div>`;
  pan.innerHTML=h;fillMG(pan)}
document.addEventListener('input',e=>{const w=e.target.closest('[data-gw]');if(w)GW[w.dataset.gw]=w.innerHTML});
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('.gs');if(!s)return;
  if(e.target.closest('[data-act="g-sug"]')){const a=$('.gsg .aft',s);if(a){a.classList.toggle('hid');if(!a.classList.contains('hid'))SFX.chime()}return}
  const t=e.target.closest('[data-gt]');if(t){setStep(s,+t.dataset.gt*3+1)}});

/* ================= building the talk, idea by idea ================= */
$$('.ts').forEach(s=>{const P=PL[s.dataset.p],N=P.t.length;s.dataset.steps=N*2+1;
  s.innerHTML=`<div class="hdr"><h2>Xây bài nói · ${esc(P.name)}</h2><div class="tools"><div class="timer sm2" data-sec="120" data-label="Nói cả bài"></div></div></div>
   <div class="tbar">${PARTS.map((p,i)=>`<div class="tseg p${i}" style="flex:${TIMES[i]}" data-pt="${i}"><b>${esc(P.pn[i])}</b><i>${i>=1&&i<=3?esc(P.tb[i-1]):'~'+TIMES[i]+'″'}</i></div>`).join('')}</div>
   <div class="tsw">${SCN(P.sc)}<div class="tcard"></div></div><div class="tfull"></div>`;
  STEP[s.id]=(s,n)=>{paintT(s,n);n>N*2?SFX.cheer():n%2?SFX.pop(2):SFX.chime()};ENTER[s.id]=s=>paintT(s,stepOf(s))});
function useChips(P,it){return it[5].map(i=>`<span class="uv"><b>${esc(P.v[i][0])}</b>${esc(P.v[i][1])}</span>`).join('')+
  it[6].map(g=>typeof g==='number'?`<span class="ug"><b>${esc(P.g[g].n)}</b></span>`:`<span class="ug">${esc(g)}</span>`).join('')}
function paintT(s,n){const P=PL[s.dataset.p],T=P.t,N=T.length,full=n>N*2;
  s.classList.toggle('full',full);
  const i=n&&!full?Math.floor((n-1)/2):-1,sub=n?(n-1)%2:-1,it=i>=0?T[i]:null,pt=it?it[0]:full?5:-1;
  $$('.tseg',s).forEach((g,k)=>{g.classList.toggle('cur',k===pt);g.classList.toggle('done',k<pt)});
  paintScene($('.scn',s),{on:it?it[4]:[],night:it?!!it[7]:false});
  const c=$('.tcard',s);
  if(!it&&!full){c.innerHTML=`<span class="lab">${esc(P.name)} · ${N} ý</span><p class="vq">1 bài nói → ${P.c.length} đề</p><div class="tlg"><span class="vh">từ vựng</span><span class="gh">ngữ pháp</span></div>`}
  else if(it){const same=T.filter(x=>x[0]===it[0]),k=same.indexOf(it)+1;
    c.innerHTML=`<span class="lab pc${it[0]}">${esc(P.pn[it[0]])} · ~${TIMES[it[0]]}″ · ý ${k}/${same.length}</span>
     <p class="tq">${esc(it[1])}</p><div class="kws">${it[2].map(w=>`<span class="kw">${esc(w)}</span>`).join('')}</div>
     ${sub?`<div class="tsent${plain(it[3]).length>150?' long':''}${useChips(P,it).split('<span').length>4?' many':''}">${markS(it[3])} ${sayBtn(it[3])}</div><div class="uses">${useChips(P,it)}</div>`:`<div class="ttry"><span class="mg" data-mg="intro"></span><span>Lớp thử nói ý này</span></div>`}`;
    fillMG(c)}
  c.classList.remove('enter');void c.offsetWidth;c.classList.add('enter');
  if(full){$('.tfull',s).innerHTML=`<div class="tfh">${sayBtn(T.map(x=>x[3]).join(' '))}<span>${T.map(x=>plain(x[3])).join(' ').split(/\s+/).length} từ</span></div>`+
    PARTS.map((p,k)=>`<div class="tfr"><span class="lab pc${k}">${esc(P.pn[k])}</span><p>${T.filter(x=>x[0]===k).map(x=>markS(x[3])).join(' ')}</p></div>`).join('')}}

/* ================= practice: pick a cue card of the cluster ================= */
const PS={};
$$('.ps').forEach(s=>{const P=PL[s.dataset.p];PS[s.id]={i:0,v:new Set(),g:new Set(),gi:0,added:false};
  s.innerHTML=`<div class="hdr"><h2>Luyện nói · ${esc(P.name)}</h2><div class="tools"><div class="timer sm2" data-sec="60" data-label="Chuẩn bị"></div><div class="timer sm2" data-sec="120" data-label="Nói"></div></div></div>
   <div class="psw"><div class="pcl">${P.c.map((c,i)=>`<div class="pci" data-pc="${i}"><i>${i+1}</i><span>${esc(c[0])}</span></div>`).join('')}<div class="pscore"></div></div>
    <div class="pmain"><div class="ptop"><div class="pcard"></div>${SCN(P.sc)}</div>
     <div class="prow"><span class="plb vlb">Từ vựng</span><div class="pchips pv"></div></div>
     <div class="prow"><span class="plb glb">Ngữ pháp</span><div class="pchips pg"></div></div></div></div>`;
  ENTER[s.id]=s=>paintP(s)});
function paintP(s){const P=PL[s.dataset.p],st=PS[s.id],c=P.c[st.i];
  $$('.pci',s).forEach((x,k)=>x.classList.toggle('on',k===st.i));
  $('.pcard',s).innerHTML=`<span class="lab">Đề ${st.i+1} / ${P.c.length}</span><p class="pq">Describe ${esc(c[0])}</p><p class="pem"><b>Điểm nhấn:</b> ${esc(c[1])}</p>${c[3].length?`<div class="pex">${c[3].map(x=>`<span class="ug">${esc(x)}</span>`).join('')}</div>`:''}`;
  paintScene($('.scn',s),{on:c[2],night:!!c[4]});
  $('.pv',s).innerHTML=P.v.map((v,k)=>`<span class="pch v${st.v.has(k)?' on':''}" data-pv="${k}">${esc(v[0])}</span>`).join('');
  $('.pg',s).innerHTML=P.g.map((g,k)=>`<span class="pch g${st.g.has(k)?' on':''}" data-pg="${k}">${esc(g.n)}</span>`).join('');
  const tot=st.v.size+st.g.size;
  $('.pscore',s).innerHTML=`<div class="ptot"><span>Từ vựng <b>${st.v.size}</b></span><span>Ngữ pháp <b>${st.g.size}</b></span><span class="tt2">Tổng <b>${tot}</b></span></div>
   <div class="qgrp">${groups().map((g,k)=>`<span class="gp${k===st.gi?' on':''}" data-pgi="${k}">${esc(g)}</span>`).join('')}</div>
   <button class="b pri" data-act="p-add"${st.added||!tot?' disabled':''}>${st.added?'Đã cộng ✓':'Cộng vào bảng điểm'}</button>`}
function pGo(s,i){const st=PS[s.id];st.i=i;st.v=new Set();st.g=new Set();st.added=false;paintP(s);$$('.timer [data-t="reset"]',s).forEach(b=>b.click())}
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('.ps');if(!s)return;const st=PS[s.id];
  const pc=e.target.closest('[data-pc]');if(pc){pGo(s,+pc.dataset.pc);SFX.whoosh();return}
  const pv=e.target.closest('[data-pv]');if(pv){const k=+pv.dataset.pv;st.v.has(k)?(st.v.delete(k),SFX.minus()):(st.v.add(k),SFX.ding());st.added=false;paintP(s);return}
  const pg=e.target.closest('[data-pg]');if(pg){const k=+pg.dataset.pg;st.g.has(k)?(st.g.delete(k),SFX.minus()):(st.g.add(k),SFX.zip());st.added=false;paintP(s);return}
  const gp=e.target.closest('[data-pgi]');if(gp){st.gi=+gp.dataset.pgi;SFX.tick();paintP(s);return}
  if(e.target.closest('[data-act="p-add"]')&&!st.added){addScore(s,st.gi,st.v.size+st.g.size);st.added=true;paintP(s)}});

/* ================= mixed draw: which talk fits this cue card? ================= */
const ALL=[];KEYS.forEach(k=>PL[k].c.forEach((c,i)=>ALL.push({k,i})));
const MX={n:-1,ok:false,tried:new Set(),bag:[]};
(function(){const s=$('#sMix');if(!s)return;
  s.innerHTML=`<div class="hdr"><h2>Đề này dùng bài nói nào?</h2><div class="tools"><button class="b pri" data-act="mx-rand">Bốc đề</button><div class="timer sm2" data-sec="60" data-label="Chuẩn bị"></div><div class="timer sm2" data-sec="120" data-label="Nói"></div></div></div>
   <div class="mxcard"></div><div class="mxgrid">${KEYS.map(k=>`<div class="mxt" data-mx="${k}">${SCN(PL[k].sc)}<b>${esc(PL[k].name)}</b></div>`).join('')}</div><div class="mxinfo"></div>`;
  ENTER.sMix=paintM})();
function paintM(){const s=$('#sMix'),q=MX.n>=0?ALL[MX.n]:null;
  $('.mxcard',s).innerHTML=q?`<span class="lab">Cue card</span><p class="pq">Describe ${esc(PL[q.k].c[q.i][0])}</p>`:`<p class="pq dim">Bấm “Bốc đề”</p>`;
  $$('.mxt',s).forEach(t=>{const k=t.dataset.mx;t.classList.toggle('ok',MX.ok&&q&&q.k===k);t.classList.toggle('no',MX.tried.has(k)&&!(MX.ok&&q&&q.k===k));t.classList.toggle('fade',MX.ok&&q&&q.k!==k)});
  const inf=$('.mxinfo',s);
  if(MX.ok&&q){const c=PL[q.k].c[q.i];inf.innerHTML=`<p><b>Điểm nhấn:</b> ${esc(c[1])}</p><button class="b" data-act="mx-go">Mở slide luyện nói →</button>`;inf.classList.add('in')}else{inf.innerHTML='';inf.classList.remove('in')}}
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;const s=e.target.closest('#sMix');if(!s)return;
  if(e.target.closest('[data-act="mx-rand"]')){if(!MX.bag.length)MX.bag=ALL.map((_,i)=>i).sort(()=>Math.random()-.5);MX.n=MX.bag.pop();MX.ok=false;MX.tried=new Set();paintM();SFX.zip();$$('.timer [data-t="reset"]',s).forEach(b=>b.click());return}
  if(e.target.closest('[data-act="mx-go"]')){const q=ALL[MX.n],ps=$$('.ps').find(x=>x.dataset.p===q.k);if(ps){pGo(ps,q.i);show(slides.indexOf(ps));SFX.whoosh()}return}
  const t=e.target.closest('[data-mx]');if(!t||MX.n<0||MX.ok)return;
  if(ALL[MX.n].k===t.dataset.mx){MX.ok=true;SFX.ding();setTimeout(()=>SFX.cheer(),200)}else{MX.tried.add(t.dataset.mx);shake(t)}
  paintM()});

/* ================= read-aloud buttons ================= */
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(!b||document.body.classList.contains('editing'))return;e.stopPropagation();speak(b.dataset.say)},true);

/* motion graphics (pics.js → window.MG) */
function fillMG(r){$$('[data-mg]',r).forEach(e=>{if(!e.firstChild)e.innerHTML=(window.MG||{})[e.dataset.mg]||''})}
fillMG(document);

/* ================= timers ================= */
$$('.timer').forEach(t=>{const total=+t.dataset.sec;let left=total,iv=null;const C=2*Math.PI*44;
  t.innerHTML=`<div class="ring"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" stroke-dasharray="${C}" stroke-dashoffset="0"/></svg><span class="tt"></span></div>
   <div><div class="tl">${t.dataset.label} · ${total/60}′</div><div class="tb"><button class="b pri sm" data-t="go">▶</button><button class="b sm" data-t="reset">↺</button></div></div>`;
  const fg=$('.fg',t),tt=$('.tt',t),go=$('[data-t="go"]',t);
  const paint=()=>{tt.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');fg.style.strokeDashoffset=C*(1-left/total);t.classList.toggle('low',left<=10&&left>0);t.classList.toggle('end',left===0)};
  const stop=()=>{clearInterval(iv);iv=null;go.textContent='▶'};
  t.addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;
    if(b.dataset.t==='go'){if(iv){stop();return}if(left===0)left=total;go.textContent='❚❚';SFX.pop(3);
      iv=setInterval(()=>{left=Math.max(0,left-1);if(left<=5&&left>0)SFX.tick();paint();if(left===0){stop();SFX.cheer();setTimeout(()=>SFX.ding(),300)}},1000)}
    else{stop();left=total;paint()}});paint()});

/* ================= teacher edit mode ================= */
const EDSEL='h1,h2,h3,p,li,.lab,.tseg b,.tseg i';
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(s.id==='sScore'||/\b(vs|gs|ts|ps|mx|clu)\b/.test(s.className))return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e})});
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)})}
const DRAFT_KEY='sp2place:draft';
function saveDraft(){try{localStorage.setItem(DRAFT_KEY,JSON.stringify(PEND))}catch(e){}}
document.addEventListener('input',e=>{const el=e.target.closest('[data-ek]');if(!el)return;PEND[el.dataset.ek]=el.innerHTML;saveDraft();paintSave()});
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
  Object.values(BYK).forEach(el=>{el.contentEditable=on?'true':'false'});
  say(on?'Bấm vào chữ để sửa (các slide tiêu đề và khung bài nói). Bấm ra ngoài rồi dùng ← → để chuyển bước.':'')}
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
fetch('edits.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{PUB=(m&&typeof m==='object')?m:{};applyMap(PUB);
  try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}');if(d&&typeof d==='object'){PEND=d;applyMap(d);if(Object.keys(d).length)say('Có '+Object.keys(d).length+' chỗ sửa chưa lưu trên trình duyệt này.')}}catch(e){}
  paintSave()});

/* ================= start ================= */
slides.forEach(s=>{if(+s.dataset.steps)generic(s,0)});
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
