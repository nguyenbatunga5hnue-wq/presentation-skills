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

/* ================= lesson data =================
   Heading markup: [focus keyword] · {common topic words}.
   Paragraph markup: [[key sentence / main-idea clue]] · {{tempting detail (trap)}} · ¶ new paragraph. */
const T={
 gl:{title:'Medical Gloves',
  heads:{i:'A [wrong assumption] regarding the [qualities] of {medical gloves}',
   ii:'[Comparison] of the qualities of [rival brands] of {medical gloves}',
   iii:'Main [reasons] why {medical gloves} are [necessary]',
   iv:'[Health problems] arising from the [wearing] of {medical gloves}',
   v:'[Events] leading to the [development] of {medical gloves}',
   vi:'[Varieties] of {medical gloves} for [specific purposes]',
   vii:'[Evidence] for the [effectiveness] of {medical gloves}',
   viii:'[Resistance] to a [policy] promoting the use of {medical gloves}'},
  groups:[['Lịch sử','History','history',['v'],'năm (1880s), tên người, “first”'],
   ['Lý do & bằng chứng','Why / Proof','reason',['iii','vii'],'protect, help · report, %, results'],
   ['Loại & so sánh','Types / Compare','types',['ii','vi'],'not all … the same, while, more … than'],
   ['Mặt trái','Negatives','problem',['i','iv','viii'],'but, however, ironically, believe']],
  paras:[
   {L:'A',a:'iii',t:'[[Medical gloves are disposable gloves that are worn to help reduce cross-contamination]] between doctors, nurses and other health professionals and patients during surgery, physical examinations and other medical procedures. When health professionals use gloves, [[they protect their patients from infection more {{effectively}}]] than if they simply wash their hands or, in the case of surgical teams, scrub up before operations. Likewise, [[health professionals are protected from being infected by their patients.]]',
    sum:'Găng tay y tế giúp chống lây nhiễm, bảo vệ cả bệnh nhân lẫn nhân viên y tế → <b>LÝ DO</b> cần dùng găng.',
    why:{vii:'“more effectively” chỉ là nhận định; đoạn không đưa ra số liệu hay nghiên cứu nào làm bằng chứng.'}},
   {L:'B',a:'vi',t:'[[Not all medical gloves are the same, however.]] [[Surgical gloves]] {{have more precise sizing than}} [[exam gloves]], for example, as well as greater sensitivity. They are also less prone to ripping or tearing. Exam gloves are available as either sterile or non-sterile, while surgical gloves are always sterile. Both exam and surgical gloves can be made of [[natural materials, such as latex, or synthetic materials]], such as vinyl, neoprene or nitrile rubber. Surgical gloves can be [[unpowdered or powdered]] with cornstarch, which makes them easier to put on the hands. Cornstarch has mostly replaced powders such as talc, which are more likely to cause {{irritation}}, but since even cornstarch can impede healing if it gets into tissues during surgery, unpowdered gloves are now becoming more commonly used during surgery. A manufacturing process called chlorination has made unpowdered surgical gloves somewhat easier to slip on.',
    sum:'Có nhiều <b>LOẠI</b> găng (phẫu thuật / khám, tự nhiên / tổng hợp, có bột / không bột), mỗi loại một mục đích.',
    why:{ii:'Đoạn so sánh các LOẠI găng (phẫu thuật – khám), không phải các THƯƠNG HIỆU cạnh tranh.',iv:'“irritation” chỉ là một chi tiết nhỏ về bột talc, không phải ý của cả đoạn.'}},
   {L:'C',a:'v',t:'[[A significant innovation involving medical gloves occurred at Johns Hopkins Hospital in Baltimore, USA in the 1880s.]] Following the advice of the British physician Joseph Lister, Chief Surgeon W. S. Halsted directed surgeons and surgical nurses to disinfect their hands with carbolic acid to reduce the rate of infection during operations. One of his nurses, Caroline Hampton, was sensitive to the chemical and found {{it was damaging the skin on her hands}}, and considered abandoning her career at the hospital. [[Dr Halsted contacted the Goodyear Tire and Rubber Company, asking if they could make a rubber glove]] that could be dipped in carbolic acid. That short letter has become known as ‘the most important paragraph in the history of surgical literature’. [[The gloves that Goodyear produced proved to be very satisfactory]], and soon all of Dr Halsted’s nurses and assistants were required to routinely use sterilized rubber gloves.',
    sum:'Chuỗi <b>SỰ KIỆN</b> năm 1880s: y tá bị hỏng da tay vì hoá chất → bác sĩ đặt làm găng cao su → găng ra đời.',
    why:{iv:'Da tay bị tổn thương do HOÁ CHẤT (carbolic acid), không phải do đeo găng.',vii:'“very satisfactory” chỉ là nhận xét; bằng chứng có số liệu nằm ở đoạn D.'}},
   {L:'D',a:'vii',t:'Strangely enough, Dr Halsted and his fellow surgeons {{didn’t, at first, wear gloves themselves}}. The wonderfully named Dr Joseph Bloodgood, Halsted’s pupil, began using gloves during surgery in 1896. ‘Why shouldn’t the surgeon use them as well as the nurse?’ he asked. [[In 1899, Bloodgood published a report on over 450 surgeries with a near 100 per cent drop in the infection rate brought about by using gloves.]] Halsted wrote at the time, ‘Why was I so blind not to have perceived the necessity for wearing them all the time?’',
    sum:'Báo cáo 450 ca mổ: nhiễm trùng giảm gần 100% nhờ đeo găng → <b>BẰNG CHỨNG</b> găng hiệu quả.',
    why:{viii:'Các bác sĩ chỉ “chưa đeo” lúc đầu; không có CHÍNH SÁCH nào bị phản đối, Halsted còn tự trách mình.',v:'Có năm 1896, 1899 nhưng trọng tâm là KẾT QUẢ báo cáo, không phải quá trình ra đời găng.'}},
   {L:'E',a:'i',t:'The first disposable medical gloves came onto the market in the 1960s. These gloves have {{a range of clinical uses, as well as non-medical uses}}. Workers in the hospitality industry wear them, as do some janitorial and sanitation workers. [[Criminals have also been known to wear these gloves while committing their crimes, believing that they will conceal their identities.]] [[Ironically, because of the thinness of these gloves, fingerprints may actually pass through the material]] as glove prints, thus transferring the wearer’s prints onto whatever surface is touched or handled.',
    sum:'Tội phạm <b>TIN</b> rằng găng giấu được danh tính – thực ra vân tay vẫn in qua găng → một <b>giả định SAI</b>.',
    why:{vi:'“clinical uses, non-medical uses” chỉ là phần mở đầu; ý được nhấn mạnh nằm sau chữ “Ironically”.'}}]},

 rf:{title:'The world’s biggest flower',
  paras:[
   {L:'1',a:'i',opts:{i:'What is [special] about the Rafflesia?',ii:'Why [scientists] find the Rafflesia [interesting]'},
    t:'[[The Rafflesia is not only the world’s largest flower – it is also one of the most bizarre.]] There are several species of Rafflesia that grow in the rainforests of Southeast Asia. The largest is the Rafflesia arnoldii, which produces [[a flower a metre in width and can weigh up to 11 kilograms]]. This species has been found only on the islands of Sumatra, Borneo and Java in Southeast Asia, in particular in the Malaysian states of Sabah and Sarawak.',
    sum:'Rafflesia: hoa lớn nhất và kỳ lạ nhất thế giới; kích thước, nơi sống → điểm <b>ĐẶC BIỆT</b>.',
    why:{ii:'Đoạn không nhắc tới nhà khoa học hay lý do họ quan tâm.'}},
   {L:'2',a:'i',opts:{i:'Unusual features of the [Rafflesia]',ii:'Unusual features of the [Tetrastigma vine]'},
    t:'[[The Rafflesia lives as a parasite on the Tetrastigma vine]], which grows only in primary (undisturbed) rainforests. [[Rafflesia lacks any observable leaves, branches, or even roots]], yet is still considered a vascular plant. The plant grows as thread-like strands of tissue completely embedded within the vine that hosts it. Unlike most plants, [[the Rafflesia has no leaves and no chlorophyll, so it cannot photosynthesize]] and make its own food. Because it lacks roots, it cannot obtain water and minerals from the ground. All of its water and nutrients come from the {{Tetrastigma vine}}.',
    sum:'Rafflesia sống ký sinh, không lá, không rễ, không diệp lục → những <b>ĐẶC ĐIỂM LẠ</b> của Rafflesia.',
    why:{ii:'Cây Tetrastigma chỉ là vật chủ; mọi đặc điểm lạ đều nói về Rafflesia.'}},
   {L:'3',a:'ii',opts:{i:'How to [identify] the plant',ii:'How the plant [spreads]'},
    t:'{{Rafflesia can only be seen}} when it is ready to reproduce. Then, [[a tiny bud forms]] outside the root or stem of its host and develops over a period of a year. The cabbage-like head that develops eventually unfolds, revealing a massive, fleshy, reddish-brown flower. [[A foul smell of spoiled meat attracts flies and beetles to pollinate the plant.]] To pollinate successfully, the flies or beetles must visit both the male and female plants, in that order. [[The fruit produced contain many thousands of hard seeds that are eaten and spread by ground squirrels and tree shrews.]]',
    sum:'Nụ → hoa → mùi hôi hút côn trùng thụ phấn → hạt được sóc phát tán → cây <b>SINH SẢN / LAN RỘNG</b> thế nào.',
    why:{i:'“can only be seen” nói KHI NÀO thấy được cây, không hướng dẫn cách NHẬN BIẾT cây.'}},
   {L:'4',a:'i',opts:{i:'The [conservation status] of the plant',ii:'How the plant [should be protected]'},
    t:'It is not known how many individual plants exist; they are rare and hard to spot except when they are in bloom, and the blossom only exists for a few days. However, [[all species of Rafflesia are classified as threatened or endangered]]. [[The remaining primary forests where the Rafflesia live are disappearing.]] To make matters worse, the flower of the Rafflesia is collected and used as an ingredient in traditional medicines for women to promote their recovery from childbirth.',
    sum:'Mọi loài đều bị đe doạ / nguy cấp; rừng biến mất, hoa bị hái làm thuốc → <b>TÌNH TRẠNG BẢO TỒN</b>.',
    why:{ii:'Đoạn chỉ nêu các mối đe doạ, không đề xuất cách bảo vệ (“should”).'}},
   {L:'5',a:'ii',opts:{i:'[Threats] to the plant from [tourism]',ii:'How the plant is [regarded]'},
    t:'This strange and smelly parasitic plant has [[attracted eco-tourists eager to see the world’s largest flower]]. Landowners have been urged to preserve the flowers and {{charge tourists a fee}} to see them. [[The flower of Rafflesia arnoldii has become an iconic symbol of the Southeast Asian rainforest]], and is often used on the covers of tourist brochures to symbolize the rich biodiversity of the region’s forests. The flower has also been depicted on Indonesian postage stamps on several occasions.',
    sum:'Hút khách du lịch, thành biểu tượng của rừng nhiệt đới, lên tờ rơi và tem → cách mọi người <b>NHÌN NHẬN</b> cây.',
    why:{i:'Du lịch ở đây có lợi (thu phí để giữ hoa), không phải mối đe doạ.'}},
   {L:'6',a:'i',opts:{i:'[Similarities and differences] with the Titan arum',ii:'Why the Rafflesia’s position is being [challenged] by the Titan arum'},
    t:'There are some plants with flowering organs {{bigger than the flower of the Rafflesia}}. The enormous Titan arum, also found in Indonesia, can reach a height of three metres and can weigh an incredible 75 kilograms. [[Like the Rafflesia, the Titan arum emits an unpleasant, rotting smell]] to attract pollinators. Technically, however, [[the Titan arum is not a single flower]]. It is a cluster of many tiny flowers, called an inflorescence. [[So the Rafflesia holds the record for the largest individual flower.]]',
    sum:'Titan arum giống Rafflesia (mùi hôi) nhưng khác (là cụm hoa) → <b>GIỐNG & KHÁC</b>; Rafflesia vẫn giữ kỷ lục.',
    why:{ii:'Câu cuối khẳng định Rafflesia VẪN giữ kỷ lục; vị trí của nó không bị thách thức.'}}]},

 ice:{title:'Little Ice Age',
  paras:[
   {L:'A',a:'iv',opts:{i:'Where the [name] ‘Little Ice Age’ came from',ii:'Scientists’ ideas about why the Little Ice Age started are [confirmed]',iii:'New evidence may explain why the Little Ice Age [didn’t last]',iv:'Researchers put forward a [new explanation] for the Little Ice Age'},
    t:'For more than a millennium, up to the late Middle Ages, temperate regions of the northern hemisphere enjoyed generally balmy weather. Then it got cooler and a period that climatologists today {{call the Little Ice Age}} set in. [[There has been little scientific consensus about the onset of the Little Ice Age – either its timing or cause.]] Some experts believe an important factor was a slight reduction in the amount of solar energy reaching Earth.¶[[But an international study, led by scientists from the University of Colorado, Boulder, suggests that the cooling started quite rapidly, with a series of four huge volcanic eruptions between 1275 and 1300.]] These eruptions blasted vast amounts of sulphates and dust particles into the upper atmosphere, reflecting solar energy back into space for a few years. This led to an expansion of Arctic ice and a related change in Atlantic Ocean currents, which {{prolonged the cooling for several centuries}}.',
    sum:'Trước đây chưa thống nhất nguyên nhân; nghiên cứu mới cho rằng 4 vụ phun trào núi lửa (1275–1300) gây ra → một <b>GIẢI THÍCH MỚI</b>.',
    why:{i:'Cái tên chỉ được nhắc qua, không giải thích nguồn gốc.',ii:'“little scientific consensus” + “suggests” → chưa có gì được xác nhận.',iii:'Ngược lại: thời kỳ lạnh kéo dài nhiều thế kỷ (“prolonged”).'}},
   {L:'B',a:'ii',opts:{i:'How a theory was [disproved]',ii:'How [evidence] supporting a theory was [gathered]',iii:'The key role of [technology] in developing a theory',iv:'How evidence from the past could help us [predict the future]'},
    t:'‘This is the first time anyone has clearly identified the specific onset of the cold times marking the start of the Little Ice Age,’ says Gifford Miller, lead author of the study published in Geophysical Research Letters. [[The researchers reached their conclusions by analysing ancient samples of dead plants]] collected from beneath the margins of what are today receding ice caps on Canada’s Baffin Island. They found a cluster of ‘kill dates’ between 1275 and 1300, showing that the plants were quickly engulfed by expanding ice. [[Confirmation came from ice cores of Iceland’s Langjokull ice cap]], which suddenly thickened over the same period. [[Then {{computer modelling}} showed how this cold shock could persist for centuries]], even without further volcanic cooling. ‘If the climate system is hit again and again by cold conditions over a relatively short period – in this case from volcanic eruptions – there appears to be a cumulative cooling effect,’ Miller says.',
    sum:'Ba nguồn: xác cây cổ (Baffin), lõi băng (Iceland), mô hình máy tính → cách <b>THU THẬP BẰNG CHỨNG</b> ủng hộ giả thuyết.',
    why:{i:'Giả thuyết được ủng hộ (“Confirmation”), không bị bác bỏ.',iii:'Mô hình máy tính chỉ là 1 trong 3 nguồn bằng chứng, không phải “vai trò then chốt”.',iv:'Đoạn không nói gì về dự đoán tương lai.'}}]},

 fh:{title:'The World’s Oldest Fish Hook',
  heads:{i:'A long-standing [mystery] is now [partially explained]',
   ii:'A [comparison] that [confirms] a theory',
   iii:'[Evidence] suggesting a high level of [skill]',
   iv:'A possible [explanation] why similar finds [haven’t been made elsewhere]',
   v:'A reason to [doubt] the claims made for a new discovery',
   vi:'A [lack of evidence] to show the precise [way] in which the find was used',
   vii:'[Disagreement] about the [age] of some implements',
   viii:'The [age] of a find is [established]'},
  groups:[['Tuổi','Age','age',['vii','viii'],'radiocarbon dating, date back, years ago'],
   ['Bằng chứng','Evidence','evidence',['ii','iii'],'shows, means, suggests, compared with'],
   ['Bí ẩn & giải thích','Mystery / Explanation','mystery',['i','iv'],'puzzle, why, because, may have'],
   ['Nghi ngờ & thiếu','Doubt / Lack','lack',['v','vi'],'however, not clear, only speculate']],
  paras:[
   {L:'A',a:'viii',t:'Digging in the Jerimalai cave on the Southeast Asian island of East Timor, Professor Sue O’Connor of the Australian National University in Canberra and a team of scientists uncovered over 38,000 fish bones from 2,843 fish – dating back 42,000 years. [[More significant, though, was the unearthing of fish hooks made from seashells which date back up to 23,000 years, according to radiocarbon dating]] of the charcoal in the soil surrounding the specimens. {{The oldest previously known fish hooks}} are associated with the beginnings of agriculture, which in Southeast Asia was around 5,500 years ago, says O’Connor.',
    sum:'Lưỡi câu bằng vỏ sò có tuổi tới 23.000 năm, xác định bằng carbon phóng xạ → <b>TUỔI</b> của phát hiện được <b>XÁC LẬP</b>.',
    why:{vii:'Không ai tranh cãi; tuổi được xác định bằng phương pháp khoa học.',ii:'Có nhắc lưỡi câu cổ nhất trước đây nhưng không nhằm xác nhận giả thuyết nào.'}},
   {L:'B',a:'iii',t:'[[The find means early modern humans were sophisticated hunters]], using tools to catch their dinner rather than using their hands or spears. The bones were of both inland and deep sea species. ‘That these types of fish were being routinely caught 40,000 years ago is extraordinary,’ says O’Connor. ‘It requires complex technology and [[shows that early modern humans in Southeast Asia had amazingly advanced maritime skills.]]’ It seems certain that the ancient inhabitants of Jerimalai used sophisticated fishing technology and watercraft to fish in offshore waters. ‘They were expert at catching species of fish that are challenging even today, such as tuna.’ Capturing such fast-moving fish requires a lot of planning and complex maritime technology, suggesting that early humans developed these abilities {{earlier than previously thought}}.',
    sum:'Người xưa săn bắt tinh vi, đi biển giỏi, bắt cả cá ngừ → <b>BẰNG CHỨNG</b> về <b>KỸ NĂNG</b> cao.',
    why:{ii:'“earlier than previously thought” không phải phép so sánh để xác nhận giả thuyết; trọng tâm là kỹ năng.'}},
   {L:'C',a:'vi',t:'Such fish were clearly a primary food source for these people, since there were ‘only rats, bats, snakes, lizards and small birds available on land,’ according to O’Connor. [[However, researchers can only speculate about exactly how these ancestral fishermen managed to catch the deep-sea fish.]] [[‘It’s not clear what method the islanders of Jerimalai used to capture the fish,’]] O’Connor says.',
    sum:'Chỉ có thể phỏng đoán người xưa bắt cá <b>BẰNG CÁCH NÀO</b> → <b>THIẾU BẰNG CHỨNG</b> về cách dùng.',
    why:{v:'Không ai nghi ngờ phát hiện; chỉ là chưa rõ phương pháp bắt cá.'}},
   {L:'D',a:'iv',t:'{{Far older fish bones have been found at sites in southern Africa}} – those at the Blombos Cave in South Africa, for example, date from 140,000–150,000 years ago – but those bones belonged to freshwater inland species; catching such fish would require less complex technology. The oldest known fishing equipment from that vicinity dates from around 12,000 years ago, but it includes only bone gorges (straight hooks less sophisticated than curved hooks), and was probably used exclusively in rivers, lakes and streams. [[O’Connor thinks that African coastal sites might have provided more evidence of early maritime technology in Africa, but that these areas may have disappeared owing to a rise in sea levels over time.]] The Jerimalai site – which was preserved because it perches high up on the edge of an uplifted coastline – provides a ‘window into what early modern humans were capable of,’ she says.',
    sum:'Ở châu Phi chưa có bằng chứng đi biển tương tự – có thể vì vùng ven biển đã bị nước dâng nhấn chìm → <b>LÝ GIẢI</b> vì sao nơi khác <b>chưa có phát hiện</b>.',
    why:{ii:'Có so sánh với châu Phi, nhưng để giải thích vì sao thiếu phát hiện, không để xác nhận giả thuyết.',vii:'Các con số tuổi ở đây không gây tranh cãi.'}},
   {L:'E',a:'i',t:'[[The discovery of these ancient fish hooks has shed new light on one of the great puzzles of human migration]]: the question of how and when Australia was first colonised. Recent research indicates that the ancestors of the aboriginal people migrated from Africa through Asia about 75,000 years ago, and that they arrived in Australia over 50,000 years ago. ‘We have known for a long time that Australians’ ancient ancestors must have been able to travel hundreds of kilometres by sea because they reached Australia at least 50,000 years ago,’ according to O’Connor. ‘When we look at the watercraft that indigenous Australians were using at the time of European contact, however, they are all very simple, like rafts and cones. So how people got here at such an early date has always been puzzling. {{Fishing skills}} would have helped early modern humans to cross the ocean to Australia by allowing them to efficiently exploit coastlines and survive on the open sea,’ says O’Connor. [[‘These new finds from the Jerimalai cave go a long way towards solving that puzzle.’]]',
    sum:'Câu đố lâu đời: con người đến Úc bằng cách nào? Lưỡi câu mới “go a long way towards solving” → <b>BÍ ẨN</b> được giải thích <b>MỘT PHẦN</b>.',
    why:{iii:'Có nhắc kỹ năng câu cá, nhưng chỉ để giải đáp câu đố di cư.'}}]},

 ml:{title:'Shop Till You Drop!',
  heads:{i:'How [one mall] has [promoted itself] over the years',
   ii:'Reasons for [government support] of {malls}',
   iii:'[Ongoing research] into the [psychology of shoppers]',
   iv:'How {malls} have gone [in and out of fashion]',
   v:'How [different countries] [interpret] {malls} in new ways',
   vi:'The [ideas] behind the [original] {malls}',
   vii:'The [influence] [one type of shop] has had on {malls}'},
  groups:[['Lịch sử','History','history',['vi','iv'],'1950s, the first, decades, today'],
   ['Kinh doanh','Business','shop',['i','vii'],'publicity, events, supermarket, customers'],
   ['Nghiên cứu','Research','evidence',['iii'],'studies, cameras, monitor, behaviour'],
   ['Chính phủ & quốc gia','Government / Countries','world',['ii','v'],'government, nation, country names']],
  paras:[
   {L:'A',a:'iv',t:'Today, shopping malls are found in almost every nation, in both the developed and developing world. Visitors to any city, from Auckland to Washington, and Beijing to Jogjakarta, can expect to find shopping malls in the suburban centres, and {{all of them will appear to be broadly similar}}. [[So it’s easy to forget that malls are actually a relatively recent development.]] The first suburban shopping malls as we would recognise them today only started to be built in America in the 1950s, and in most of the rest of the world in the decades after that [[as the craze for mall shopping went global]]. [[But 50 or so years on, while malls are still an important part of the retail economy, mall owners have little to celebrate as increased competition from the Internet means fewer and fewer people walk into their air-conditioned halls.]] In the U.S.A, few if any new malls have opened since 2006, and those already operating are having to work harder and harder to attract customers.',
    sum:'Mall ra đời 1950s, thành cơn sốt toàn cầu, nay bị Internet cạnh tranh, vắng khách → mall lúc <b>THỊNH</b> lúc <b>SUY</b>.',
    why:{v:'Mall ở các nước “broadly similar” – giống nhau, không phải mỗi nước hiểu một kiểu.',vi:'Có nhắc mall đầu tiên (1950s) nhưng không nói ý tưởng đằng sau.'}},
   {L:'B',a:'vi',t:'One of the first indoor ‘shopping centres’ was the {{Cleveland Arcade}}, built in the late nineteenth century. However, this was an inner city shopping venue without parking and cannot really be considered the forebear of today’s malls which didn’t appear until much later and in response to a new feature of urban development. [[Their invention is usually credited to an Austrian-born U.S. immigrant, who hated suburban living, seeing it as essentially ‘empty’ and lacking any focal point.]] [[His solution was to try to recreate in the suburbs the same compact shopping experience as was found in city centres]] – the shopping mall, a town square for the suburbs, but one with plentiful parking for the increasingly car-dominated culture of the 1950s.',
    sum:'Người phát minh muốn tạo một “quảng trường” có chỗ đỗ xe cho vùng ngoại ô → <b>Ý TƯỞNG</b> đằng sau những mall <b>ĐẦU TIÊN</b>.',
    why:{i:'Cleveland Arcade chỉ là ví dụ phụ, không có chuyện quảng bá.'}},
   {L:'C',a:'i',t:'[[It would be a mistake, however, to assume that consumers have always flocked to malls on impulse without any effort being made to entice them.]] In fact, [[if my own local mall is any guide, these institutions have always found it necessary to publicise themselves]] and actively seek customers. [[In the 1960s my local mall ran a variety of publicity events]] such as beauty pageants, fashion parades and even a bed-making competition. More recently these events have focussed on appearances by minor celebrities, aspiring singers, unemployed actors, and discarded contestants from the latest television reality series. So it’s apparent that malls have never taken their customers for granted and have always been prepared to lure them away from alternative shopping venues.',
    sum:'Mall địa phương của tác giả luôn tổ chức sự kiện quảng bá từ 1960s đến nay → <b>MỘT MALL TỰ QUẢNG BÁ</b> qua các năm.',
    why:{iii:'Các sự kiện nhằm thu hút khách, không phải nghiên cứu tâm lý người mua.'}},
   {L:'D',a:'vii',t:'While malls come in a variety of shapes and sizes, [[they nearly always contain at least one supermarket, and it is arguably this store that is the crucial component of any mall]]: the necessity of buying groceries draws customers in, and thereafter they may well be persuaded to purchase nonessential items from some of the other stores on site. [[What’s more, the whole mall enterprise has learned a great deal from supermarkets]], which have always led the field in understanding the shopper’s mind. {{Studies conducted since the 1960s}} have established certain fixed principles to apply to supermarket design: essential items are spread throughout the shop, forcing customers to walk down every aisle, where they might be tempted into an unplanned purchase; chocolate and sweets are placed at child’s eye level at the checkouts, and so on. The potential for all shops to exploit consumers in similar ways is one that mall designers have been quick to recognise.',
    sum:'Siêu thị là thành phần cốt lõi; mall học rất nhiều từ siêu thị → <b>ẢNH HƯỞNG</b> của <b>MỘT LOẠI CỬA HÀNG</b> lên mall.',
    why:{iii:'Có “studies”, nhưng để cho thấy siêu thị ảnh hưởng tới mall; nghiên cứu ĐANG diễn ra nằm ở đoạn E.'}},
   {L:'E',a:'iii',t:'[[These days it’s not an understatement to say that malls extensively spy on their customers in order to better understand their shopping habits.]] This, of course, is justified in terms of ‘better meeting customer needs’, but it also has the fortunate by-product of increasing sales. [[Cameras are commonly used in numerous malls around the world, not just for security purposes but also to monitor shoppers’ behaviour]] so as to learn how to exploit it. [[It’s commonplace today for business schools to conduct these sorts of studies]], to record how long shoppers spend in every store, which goods they inspect, what they try on and whether or not they ask for assistance. This way, according to marketers, real-time shopping in actual stores will always be more popular than {{internet-based alternatives}}.',
    sum:'Ngày nay mall dùng camera, trường kinh doanh nghiên cứu hành vi mua sắm → <b>NGHIÊN CỨU ĐANG DIỄN RA</b> về tâm lý người mua.',
    why:{iv:'“internet-based alternatives” chỉ là câu kết, không nói mall lên xuống theo thời gian.'}}]}};

/* heading markup → clickable words */
function hwords(src){const out=[];src.replace(/\[([^\]]+)\]|\{([^}]+)\}|([^[{]+)/g,(m,k,c,p)=>{const cls=k?'k':c?'c':'';(k||c||p).split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w))out.push(' ');else out.push(`<span class="wd2${cls?' '+cls:''}">${esc(w)}</span>`)})});return out.join('')}
function ptext(src){return src.split('¶').map(p=>'<p>'+esc(p).replace(/\[\[/g,'<mark class="ky">').replace(/\]\]/g,'</mark>').replace(/\{\{/g,'<span class="tw">').replace(/\}\}/g,'</span>')+'</p>').join('')}
const ROM=['i','ii','iii','iv','v','vi','vii','viii','ix','x'];
const GCOL=['#E2622D','#1F5FD6','#18794E','#8E3FB0','#C28A0C'];

/* motion graphics (pics.js → window.MG) */
function fillMG(r){$$('[data-mg]',r).forEach(e=>{if(!e.firstChild)e.innerHTML=(window.MG||{})[e.dataset.mg]||''})}

/* ================= steps 1–2: read headings, keywords ================= */
$$('.slide.kw').forEach(s=>{const D=T[s.dataset.task],common=Object.values(D.heads).some(h=>h.includes('{'));
  s.innerHTML=`<div class="hdr"><h2>Bước 1–2 · Đọc headings & gạch keywords</h2><div class="tools"><div class="timer sm2" data-sec="120" data-label="Đọc & gạch"></div></div></div>
   <div class="kgrid"><div class="klist">${Object.entries(D.heads).map(([r,h])=>`<div class="krow"><span class="rn">${r}</span><span class="ht">${hwords(h)}</span></div>`).join('')}</div>
   <div class="kside"><div class="kst${common?'':' off'}" data-k="1"><span class="lab">${common?'Gạch bỏ':'Không có'}</span><p>${common?'Từ <b>chung</b> – heading nào cũng có → không giúp chọn':'từ chung lặp lại ở mọi heading'}</p></div>
    <div class="kst" data-k="2"><span class="lab">Gạch chân</span><p>Từ <b>trọng tâm</b> – điểm khác nhau giữa các heading</p></div>
    <p class="khint">Bấm vào từ để gạch chân cùng lớp.</p></div></div>`;
  s.dataset.steps=2;
  STEP[s.id]=(s,n)=>{s.classList.toggle('strike',n>=1);s.classList.toggle('kws',n>=2);$$('.kst',s).forEach(k=>k.classList.toggle('on',+k.dataset.k<=n));n?SFX.zip():SFX.tick()}});

/* ================= step 3: group headings into families ================= */
$$('.slide.gr').forEach(s=>{const D=T[s.dataset.task];
  s.innerHTML=`<div class="hdr"><h2>Bước 3 · Nhóm & phân loại headings</h2><div class="tools"><div class="timer sm2" data-sec="120" data-label="Nhóm"></div></div></div>
   <div class="ggrid"><div class="glist">${Object.entries(D.heads).map(([r,h])=>`<div class="grow2" data-h="${r}"><span class="rn">${r}</span><span class="ht">${hwords(h)}</span><span class="gtag"></span></div>`).join('')}</div>
   <div class="gboxes">${D.groups.map((g,k)=>`<div class="gbx" data-g="${k+1}" style="--gc:${GCOL[k]}"><div class="gt"><span class="mg gi" data-mg="${g[2]}"></span><b>${g[0]}</b><i>${g[1]}</i></div>
     <div class="gch">${g[3].map(r=>`<span class="gc2"><b>${r}</b>${esc((D.heads[r].match(/\[[^\]]+\]/g)||[]).map(x=>x.slice(1,-1)).join(' · '))}</span>`).join('')}</div><p class="gsig">Trong đoạn: <em>${g[4]}</em></p></div>`).join('')}</div></div>`;
  s.dataset.steps=D.groups.length;s.classList.add('kws');
  STEP[s.id]=(s,n)=>{$$('.gbx',s).forEach(b=>b.classList.toggle('in',+b.dataset.g<=n));
    $$('.grow2',s).forEach(r=>{const k=D.groups.findIndex(g=>g[3].includes(r.dataset.h));const on=k>=0&&k<n;r.classList.toggle('in',on);r.style.setProperty('--gc',on?GCOL[k]:'transparent');$('.gtag',r).textContent=on?D.groups[k][0]:''});
    n?SFX.pop(Math.min(n,6)):SFX.tick()}});

/* ================= steps 4–6: per paragraph, read → summarise → (choose group) → choose heading =================
   Tasks with a shared heading list keep the step-3 groups on screen: the class first picks the group the
   main idea belongs to (the other groups fade out), then the heading inside it. */
const XS={};
const KX=D=>D.groups?5:4;               /* build steps per paragraph */
const GI=(D,r)=>D.groups?D.groups.findIndex(g=>g[3].includes(r)):-1;
$$('.slide.xs').forEach(s=>{const D=T[s.dataset.task],P=D.paras,shared=!!D.heads,K=KX(D);
  XS[s.id]={done:{},notes:P.map(()=>'')};
  const sec=+s.dataset.sec;
  const flow=D.groups?'<span data-f="1">④ Đọc</span><span data-f="2">⑤ Tóm tắt</span><span data-f="3">⑥ Chọn nhóm</span><span data-f="4">→ Heading</span>':'<span data-f="1">④ Đọc</span><span data-f="2">⑤ Tóm tắt</span><span data-f="3">⑥ Chọn heading</span>';
  s.innerHTML=`<div class="hdr"><h2>${esc(D.title)}</h2><div class="tools">${sec?`<div class="timer sm2" data-sec="${sec}" data-label="Làm bài"></div>`:''}<button class="b sm" data-x="kw">Keywords</button><button class="b sm" data-x="all">Đáp án cả bài</button></div></div>
   <div class="xgrid"><div class="xp"><div class="xtabs">${P.map((p,k)=>`<div class="xt" data-p="${k}"><b>${p.L}</b><span></span></div>`).join('')}</div><div class="ptext"></div></div>
    <div class="xr"><div class="flow">${flow}</div><div class="xsec"><span class="lab">Ý chính của đoạn <b class="pl"></b></span><div class="sbox" contenteditable="true" spellcheck="false"></div><div class="sug2"></div></div>
     <div class="xsec grow"><span class="lab">${D.groups?'Chọn nhóm → chọn heading':'Chọn heading'}</span><div class="hlist"></div><div class="whyn"></div></div></div></div>`;
  s.dataset.steps=P.length*K-1;if(shared)s.classList.add('kws');
  STEP[s.id]=(s,n)=>{paintX(s,n);const sub=n%K;sub===0?SFX.whoosh():sub===K-1?SFX.chime():SFX.pop(sub+1)};
  ENTER[s.id]=s=>paintX(s,stepOf(s));
  $('.sbox',s).addEventListener('input',e=>{XS[s.id].notes[Math.floor(stepOf(s)/K)]=e.target.innerHTML;e.target.classList.toggle('empty',!e.target.textContent.trim())});
  paintX(s,0)});
function hrow(r,h,p,ans,usedBy){return `<div class="hx${ans&&r===p.a?' ok':''}${usedBy[r]?' used':''}${ans&&p.why[r]?' trap':''}" data-h="${r}"><span class="rn">${r}</span><span class="ht">${hwords(h)}</span>${usedBy[r]?`<em class="ub">${usedBy[r]}</em>`:''}${ans&&p.why[r]?`<span class="wy">✗ ${esc(p.why[r])}</span>`:''}</div>`}
function paintX(s,n){const D=T[s.dataset.task],P=D.paras,st=XS[s.id],K=KX(D),pi=Math.floor(n/K),sub=n%K,p=P[pi],opts=p.opts||D.heads,ans=sub===K-1,grp=!!D.groups&&sub>=3;
  if(ans)st.done[pi]=true;
  const pt=$('.ptext',s);if(pt.dataset.pi!=pi){pt.innerHTML=ptext(p.t);pt.dataset.pi=pi;pt.classList.toggle('long',p.t.length>780&&p.t.length<=1000);pt.classList.toggle('xlong',p.t.length>1000);pt.classList.remove('fresh');void pt.offsetWidth;pt.classList.add('fresh');
    const sb=$('.sbox',s);sb.innerHTML=st.notes[pi]||'';}
  s.classList.toggle('read',sub>=1);s.classList.toggle('sumd',sub>=2);s.classList.toggle('ansd',ans);
  $$('.flow span',s).forEach(f=>f.classList.toggle('on',+f.dataset.f<=sub));
  $('.pl',s).textContent=p.L;$('.sug2',s).innerHTML=p.sum;
  $$('.xt',s).forEach((t,k)=>{t.classList.toggle('on',k===pi);t.classList.toggle('done',!!st.done[k]);$('span',t).textContent=st.done[k]?P[k].a:''});
  const usedBy={};if(!p.opts)P.forEach((q,k)=>{if(st.done[k]&&k!==pi)usedBy[q.a]=q.L});
  const hl=$('.hlist',s);
  if(D.groups){const cg=GI(D,p.a);
    hl.innerHTML=D.groups.map((g,k)=>`<div class="hg${grp?(k===cg?' pick':' dim'):''}" data-g="${k}" style="--gc:${GCOL[k]}"><div class="hgh"><span class="mg sm" data-mg="${g[2]}"></span><b>${esc(g[0])}</b><i>${esc(g[1])}</i></div>${g[3].map(r=>hrow(r,D.heads[r],p,ans,usedBy)).join('')}</div>`).join('')}
  else hl.innerHTML=Object.entries(opts).map(([r,h])=>hrow(r,h,p,ans,usedBy)).join('');
  fillMG(hl);
  /* why-notes for traps in groups already ruled out (their rows are collapsed to numerals) */
  const out=D.groups&&grp?Object.keys(p.why).filter(r=>GI(D,r)!==GI(D,p.a)):[];
  $('.whyn',s).innerHTML=ans?out.map(r=>`<p><b>${r}</b> ✗ ${esc(p.why[r])}</p>`).join(''):'';const sb=$('.sbox',s);sb.classList.toggle('empty',!sb.textContent.trim());}
function shake(el){el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad');SFX.buzz()}
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;
  const s=e.target.closest('.slide');if(!s)return;
  if(s.classList.contains('kw')||s.classList.contains('gr')||s.classList.contains('xs')){const w=e.target.closest('.wd2');if(w){w.classList.toggle('u');w.classList.contains('u')?SFX.zip():SFX.tick();return}}
  if(!s.classList.contains('xs'))return;
  const D=T[s.dataset.task],P=D.paras,K=KX(D);
  const t=e.target.closest('.xt');if(t){setStep(s,+t.dataset.p*K);return}
  const x=e.target.closest('[data-x]');if(x){if(x.dataset.x==='kw'){s.classList.toggle('kws');SFX.tick()}
    else{P.forEach((_,k)=>XS[s.id].done[k]=true);setStep(s,Math.floor(stepOf(s)/K)*K+K-1);SFX.cheer()}return}
  const n=stepOf(s),pi=Math.floor(n/K),p=P[pi],sub=n%K,w=$('.whyn',s);
  const h=e.target.closest('.hx');if(h){const r=h.dataset.h;
    if(r===p.a){setStep(s,pi*K+K-1);SFX.ding()}
    else{shake(h);w.innerHTML=`<p class="hint2"><b>${r}</b> ✗ ${esc(p.why[r]||'Heading này không “che” được ý chính của cả đoạn. Đọc lại câu chủ đề.')}</p>`}
    return}
  const g=e.target.closest('.hgh');if(g&&D.groups){const hg=g.parentNode,k=+hg.dataset.g;
    if(k===GI(D,p.a)){if(sub<3)setStep(s,pi*K+3);SFX.ding()}
    else{shake(hg);w.innerHTML=`<p class="hint2">Nhóm <b>${esc(D.groups[k][0])}</b> chưa khớp. Đọc lại phần tóm tắt: trọng tâm của đoạn thuộc nhóm nào?</p>`}
    return}});

/* ================= method slides ================= */
/* umbrella: a heading must cover the whole paragraph */
const UMB=[null,
 {h:'Coffee and diabetes',l:25,w:25,cov:[1],c:'no',v:'Quá hẹp – chỉ che 1 chi tiết'},
 {h:'The history of coffee',l:36,w:28,cov:[],c:'no',up:1,v:'Lạc đề – đoạn không nói về lịch sử'},
 {h:'Coffee: the world’s favourite drink',l:-6,w:112,cov:[0],c:'no',v:'Đúng chủ đề, sai trọng tâm'},
 {h:'Health benefits of drinking coffee',l:0,w:100,cov:[0,1,2,3],c:'ok',v:'✓ Vừa khít – che cả 4 câu'}];
STEP.sUmb=(s,n)=>{const u=UMB[n],b=$('.brolly',s),v=$('.vd',s);
  s.classList.toggle('open',!!u);
  if(u){b.style.left=u.l+'%';b.style.width=u.w+'%';b.classList.toggle('up',!!u.up);b.className='brolly '+u.c+(u.up?' up':'');$('.ht2',s).textContent=u.h;v.className='vd '+u.c;v.textContent=u.v}
  else{v.className='vd';v.textContent=''}
  $$('.sn',s).forEach((x,k)=>{x.classList.toggle('dry',!!u&&u.cov.includes(k));x.classList.toggle('wet',!!u&&!u.cov.includes(k))});
  if(!u)SFX.tick();else if(u.c==='ok')SFX.cheer();else SFX.thud()};
STEP.sWhere=(s,n)=>{$$('.pb',s).forEach((b,k)=>b.classList.toggle('hi',(n===1&&k===0)||(n===2&&(k===1||k===2))||(n===3&&k===3)||(n===4&&k===4)));SFX.pop(n+1)};
document.addEventListener('click',e=>{if(document.body.classList.contains('editing'))return;
  const sf=e.target.closest('.sf');if(sf){$$('.sf',sf.parentNode).forEach(x=>x.classList.toggle('on',x===sf&&!x.classList.contains('on')));SFX.ding();return}});

fillMG(document);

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

/* ================= flip cards ================= */
document.addEventListener('click',e=>{
  if(document.body.classList.contains('editing'))return;
  const b=e.target.closest('[data-act="flip-all"]');
  if(b){const s=b.closest('.slide'),all=$$('.fc',s),on=!all.every(f=>f.classList.contains('on'));all.forEach((f,i)=>setTimeout(()=>f.classList.toggle('on',on),i*45));SFX.whoosh();return}
  const fc=e.target.closest('.fc');if(fc){fc.classList.toggle('on');SFX.tick()}});

/* ================= teacher edit mode ================= */
$$('.fc .bk').forEach(b=>{if(!b.firstElementChild||b.children.length>1||b.firstElementChild.tagName!=='SPAN')b.innerHTML='<span>'+b.innerHTML+'</span>'});
const EDSEL='h1,h2,h3,p,li,.lab,.fc .f b,.fc .f>span:not(.ico),.fc .bk>span,.st6 b,.sn';
const BYK={};let PUB={},PEND={};
slides.forEach(s=>{if(s.id==='sScore'||s.classList.contains('kw')||s.classList.contains('gr')||s.classList.contains('xs'))return;
  const cand=$$(EDSEL,s).filter(e=>!e.closest('button,svg,.timer')&&!(e.parentElement&&e.parentElement.closest(EDSEL)&&s.contains(e.parentElement.closest(EDSEL))));
  cand.forEach((e,i)=>{const k=s.id+':'+i;e.dataset.ek=k;e._orig=e.innerHTML;BYK[k]=e})});
function clean(html){const t=document.createElement('template');t.innerHTML=String(html);
  t.content.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input').forEach(x=>x.remove());
  t.content.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||(/^(href|src|xlink:href)$/i.test(a.name)&&/^\s*javascript:/i.test(a.value))||a.name==='contenteditable')el.removeAttribute(a.name)}));
  return t.innerHTML}
function applyMap(m){Object.entries(m||{}).forEach(([k,v])=>{const el=BYK[k];if(!el)return;el.innerHTML=v==null?el._orig:clean(v)})}
const DRAFT_KEY='rmhdeck:draft';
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
fetch('edits.json',{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(m=>{PUB=(m&&typeof m==='object')?m:{};applyMap(PUB);
  try{const d=JSON.parse(localStorage.getItem(DRAFT_KEY)||'{}');if(d&&typeof d==='object'){PEND=d;applyMap(d);if(Object.keys(d).length)say('Có '+Object.keys(d).length+' chỗ sửa chưa lưu trên trình duyệt này.')}}catch(e){}
  paintSave()});

/* ================= start ================= */
slides.forEach(s=>{if(+s.dataset.steps)generic(s,0)});
SFX.stop();
const m=/^#s(\d+)$/.exec(location.hash);show(m?+m[1]-1:0);
})();
