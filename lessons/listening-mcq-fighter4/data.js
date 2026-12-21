/* Content of the lesson: the four recordings of IELTS Fighter 4 · Task type 3 (Multiple Choice).
   Times are seconds in each mp3. Marks: K() answer evidence, T() trap, P() paraphrase / signal.
   Speakers: R radio presenter, T tutor, F Fiona, J Jack, L Lisa, G Graeme (inferred from content). */
(function(){
const K=s=>`<mark class="k">${s}</mark>`,T=s=>`<mark class="t">${s}</mark>`,P=s=>`<mark class="p">${s}</mark>`;
const TR={};

TR.t12={file:'track12.mp3',qs:[
 {stem:'What research [finding] [surprised] the speaker?',
  opts:['The majority of phone owners fail to use simple security measures.','A large number of lost phones end up in the hands of criminals.','Most people who find lost phones look at the data on them.'],ans:0,clip:[36,72],
  ment:[[1,39.8,'“if they fall into the wrong hands…”','Chỉ là rủi ro chung, không phải kết quả nghiên cứu.'],
        [0,48.4,'“an incredible 70% of people never bothered to lock the screen”','incredible = surprised · never lock the screen = fail to use simple security.'],
        [2,60.1,'“Less of a surprise is the finding that… they’re likely to go through it”','“Less of a surprise” = KHÔNG bất ngờ.']],
  lines:[[36.3,'R','We generally keep a lot of sensitive information on our phones.'],[39.8,'R','So if they '+T('fall into the wrong hands')+', it can lead to all sorts of problems.'],[45.1,'R','So what should you be doing to protect your phone?'],[48.4,'R','According to '+P('recent research')+', an '+P('incredible')+' '+K('70% of people never bothered to lock the screen with a passcode')+'.'],[55.7,'R','So this is the first thing you should do, and it’s really easy.'],[60.1,'R',T('Less of a surprise')+' is the finding that if someone comes across a lost phone, they’re highly likely to '+T('go through it, looking for personal information')+' to identify the owner,'],[69.9,'R','even if they don’t have criminal intent.']],
  gv:'<p><b>Từ khoá:</b> surprised → chờ từ chỉ cảm xúc: <i>incredible</i>.</p><p><b>Bẫy:</b> C được nhắc ngay sau đáp án nhưng mở đầu bằng “Less of a surprise”.</p><p><b>Hỏi lớp:</b> “never bothered to lock the screen” nói lại ý nào trong A?</p>'},
 {stem:'With regard to [shopping apps], the speaker [suggests] that her listeners',
  opts:['remove all sensitive information from them.','log out of them when they’re not in use.','choose those which are most secure.'],ans:1,clip:[73,105],
  ment:[[1,87.9,'“when it comes to shopping apps, it’s really foolish to stay logged in”','foolish to stay logged in = nên log out.'],
        [2,93,'“no matter how secure the site claims to be”','Độ an toàn của trang không quan trọng → không khuyên chọn trang an toàn.'],
        [0,98.2,'“Browse through your apps later and… consider the impact”','Chỉ bảo xem lại, cân nhắc; không bảo xoá thông tin.']],
  lines:[[73,'R','What’s more, leaving an unlocked phone somewhere silly opens up your personal life to whoever wants to take a look,'],[79.6,'R','even if you don’t actually lose it.'],[82.3,'R','Bad enough allowing easy access to emails, notes, contact lists and personal photos.'],[87.9,'R','But '+P('when it comes to shopping apps')+', it’s '+P('really foolish')+' to '+K('stay logged in')+' on your handset.'],[93,'R','You really shouldn’t do that, '+T('no matter how secure the site claims to be')+'.'],[98.2,'R',T('Browse through your apps')+' later and take a moment to consider the impact of a dishonest person getting hold of all that information.']],
  gv:'<p><b>Tín hiệu:</b> “when it comes to shopping apps” = từ khoá stem → đáp án đến ngay sau.</p><p><b>Paraphrase ngược:</b> foolish to stay logged in ⇒ log out.</p><p><b>Bẫy:</b> “secure” (C) và “apps… information” (A) đều có mặt.</p>'},
 {stem:'The device known as a ‘[scream]’ is [most useful] when',
  opts:['a phone has been left in a public place.','a phone has been temporarily mislaid.','a phone has been stolen.'],ans:1,clip:[105.9,134.5],
  ment:[[1,126.2,'“might help if you’ve simply forgotten where you put it in your room”','forgotten where you put it = temporarily mislaid.'],
        [2,129.7,'“less so in the case of theft…”','“less so” = ít hữu ích hơn.'],
        [0,131.5,'“…or if you’ve left it behind on a bus”','Bus = public place, nhưng cũng nằm sau “less so”.']],
  lines:[[105.9,'R','So, what if you do lose your phone?'],[109.2,'R','When you first realise it’s not in your pocket, do check that you haven’t just dropped it, like under the seat in the car or whatever.'],[117,'R','Missing phones can also be located by sending what’s called a '+P('‘scream’')+' instruction to your device, so that it makes a loud noise wherever it is.'],[126.2,'R','This '+P('might help')+' if you’ve '+K('simply forgotten where you put it in your room')+','],[129.7,'R',T('less so')+' in the case of '+T('theft')+' or if you’ve '+T('left it behind on a bus')+'.']],
  gv:'<p><b>Một câu loại 2 phương án:</b> “less so in the case of theft or … on a bus”.</p><p><b>Hỏi lớp:</b> “mislaid” nghĩa là gì? (để nhầm chỗ, không nhớ để đâu).</p>'},
 {stem:'What does the speaker think of the ‘[complete data-wipe feature]’ offered by some apps?',
  opts:['It may not offer value for money.','It shouldn’t really be necessary.','It’s useful as a last resort.'],ans:2,clip:[134.8,173.5],
  ment:[[2,151.7,'“for use in the worst case scenario where you don’t get your phone back”','worst case scenario = last resort.'],
        [0,159.6,'“you have to pay extra for this. Probably worth it”','Có tốn thêm tiền nhưng “worth it” → vẫn đáng tiền.'],
        [1,164.3,'“even though you’ll probably never use it”','Có thể không dùng tới ≠ không cần thiết.']],
  lines:[[134.9,'R','If you still can’t find it, there are apps available to help you locate a missing phone via GPS.'],[140.9,'R','Just search the relevant app store for something like ‘Find my phone’,'],[145.2,'R','but whichever option you go for, make sure you enable the app and register before you leave home.'],[151.7,'R','Some of these apps also have a lock and '+P('complete data wipe feature')+' for use in the '+K('worst case scenario where you don’t get your phone back')+','],[159.6,'R','although '+T('you have to pay extra')+' for this.'],[161.9,'R',P('Probably worth it')+' to give you peace of mind,'],[164.3,'R',T('even though you’ll probably never use it')+'.'],[167.2,'R','But of course, it goes without saying that you need to have your data backed up somewhere else if you go for this option.']],
  gv:'<p><b>Bẫy “nửa câu”:</b> “pay extra” kéo về A nhưng câu sau “probably worth it” lật lại.</p><p><b>Nhắc:</b> nghe hết ý, đừng chốt khi mới nghe nửa câu.</p>'},
 {stem:'What [problem] with passcodes does the speaker regard as [most serious]?',
  opts:['They make it harder to recover missing phones.','People find it difficult to remember them.','They can also be lost or stolen.'],ans:0,clip:[174,200],
  ment:[[1,176.7,'“People have been known to forget them”','Có nhắc, nhưng chưa phải vấn đề nghiêm trọng nhất.'],
        [2,179.5,'“keep a written record of them… compromises the security”','Ghi ra giấy làm giảm bảo mật; không nói passcode bị mất hay bị trộm.'],
        [0,187,'“But more significantly… how is the kind person… able to return it?”','more significantly = most serious · khó trả lại máy = harder to recover.']],
  lines:[[174.1,'R',P('Passcodes')+', however, can be a pain.'],[176.7,'R','People have been known to '+T('forget them')+', especially new ones, or need to keep a '+T('written record')+' of them somewhere for fear of forgetting them,'],[183.5,'R','which also compromises the security of the phone.'],[187,'R','But '+P('more significantly')+', not every lost phone falls into criminal hands,'],[191.8,'R','and if you’ve sensibly locked yours with a passcode,'],[194.7,'R',K('how is the kind person who comes across it by chance and wants to return it to you able to do that?')]],
  gv:'<p><b>Tín hiệu chốt:</b> “But more significantly” = most serious → mọi thứ trước đó chỉ là phụ.</p><p><b>Hỏi lớp:</b> câu hỏi tu từ ở cuối nói lại ý nào?</p>'},
 {stem:'What service does the ‘[global lost-and-found]’ service offer?',
  opts:['It arranges the return of lost phones to their original owners.','It provides financial rewards for people returning lost phones.','It enables people who find lost phones to get in touch with owners.'],ans:2,clip:[200.8,235.6],
  ment:[[0,208.3,'“log onto a website and arrange how to get it back to you”','Người nhặt tự sắp xếp, dịch vụ không trực tiếp trả máy.'],
        [1,218.2,'“can even offer a reward if you like”','Chủ máy tự chọn thưởng; dịch vụ không trả tiền.'],
        [2,224.1,'“Finders and losers are linked up… so they can organise the return directly”','linked up = get in touch.']],
  lines:[[200.8,'R','One great solution is to stick on a tag from a '+P('global Lost and Found service')+' that uses QR code stickers to mark an item.'],[208.3,'R','This allows anyone finding your phone to log onto a website and '+T('arrange how to get it back to you')+'.'],[214.3,'R','When you register a tagged item, you provide contact details'],[218.2,'R','and '+T('can even offer a reward if you like')+', using a credit card or PayPal account to fund it.'],[224.1,'R',K('Finders and losers are linked up')+' anonymously so they can organise the return of the item directly.'],[229.7,'R','What a great use of the QR code, and one that gives essential peace of mind for every smart traveller.']],
  gv:'<p><b>Bẫy ai làm:</b> A đúng việc (return) nhưng sai người làm: dịch vụ chỉ kết nối, người dùng tự trả.</p><p><b>Bẫy:</b> B có “reward” nhưng là tuỳ chọn của chủ máy.</p>'}
]};

TR.t13={file:'track13.mp3',qs:[
 {stem:'The tutor’s [main point] about [proposals] is',opts:['submit them by the deadline.','think them through carefully.'],ans:1,clip:[3,37.7],
  ment:[[0,8.8,'“you have to submit your proposals by the end of the month”','Thông tin nền, không phải ý chính.'],
        [1,13.3,'“getting off on the right track… a hastily chosen focus might be regretted”','hastily chosen = vội vàng ⇒ cần think carefully.']],
  lines:[[3,'T','OK. Today I’m going to be talking about your research projects,'],[8.8,'T','because you have to '+T('submit your proposals by the end of the month')+'.'],[13.3,'T','One of the '+P('key aspects')+' of the proposal is '+K('getting off on the right track')+'.'],[18.3,'T','A '+K('hastily chosen focus')+' might be regretted halfway through if you discover it’s too thin to support your research or too complex for you to complete in the time available.'],[31.1,'T','To avoid these sorts of issues, I’ll be going through some practical ideas and tips to help you on your way.']],
  gv:'<p><b>Main point:</b> nghe từ “key aspects”. Deadline xuất hiện đầu tiên nhưng chỉ là bối cảnh.</p><p><b>Paraphrase ngược:</b> hastily ⇄ carefully.</p>'},
 {stem:'He suggests [starting with]',opts:['a broad area of research.','a specific area you’re familiar with.'],ans:0,clip:[38.8,68],
  ment:[[0,45.7,'“The topic you start with should be quite wide”','wide = broad.'],
        [1,63.9,'“It may or may not be something you’ve already looked at closely”','Không bắt buộc quen thuộc → B sai.']],
  lines:[[38.8,'T','The first thing to think about is the topic.'],[41.8,'T','Obviously your ideas should relate to your field of study.'],[45.7,'T','The '+P('topic you start with')+' should be '+K('quite wide')+','],[48.9,'T','so that you can narrow it down as you get more ideas.'],[53,'T','Topics for science students, for example, might include looking at a new bacteria, researching the history of electricity or looking at space exploration.'],[63.9,'T','It '+T('may or may not be something you’ve already looked at closely')+'.']],
  gv:'<p><b>Paraphrase:</b> start with ⇄ the topic you start with; wide ⇄ broad.</p><p><b>Bẫy:</b> “may or may not” = không chắc → loại B.</p>'},
 {stem:'He says the [best procedure]',opts:['draws on the experience of other researchers.','supports your intended conclusion.'],ans:1,clip:[68.7,101.7],
  ment:[[1,74.8,'“This should ultimately lead to your conclusion… evidence you need to back up any claims”','back up claims = supports your conclusion.'],
        [0,97.2,'“It shouldn’t just copy the way other people do things”','Phủ định: không nên chỉ bắt chước người khác.']],
  lines:[[68.8,'T','After you have a topic, you’ll want to focus on the '+P('procedure')+' that you’ll follow to do the research.'],[74.8,'T','This should ultimately '+K('lead to your conclusion')+'.'],[78.4,'T','For example, you might be researching the history of a new experimental procedure, or you might be researching all of an author’s work.'],[87.9,'T','The key thing is that the procedure is providing you with the '+K('evidence you need to back up any claims')+' you’re going to make in the final analysis.'],[97.2,'T','It '+T('shouldn’t just copy the way other people do things')+' and hope for the best.']],
  gv:'<p><b>Paraphrase:</b> back up any claims ⇄ supports your intended conclusion.</p><p><b>Bẫy:</b> A nghe giống “other people” nhưng đi với “shouldn’t”.</p>'},
 {stem:'The [outcome] of the research project',opts:['will become evident once it’s underway.','should be clear to you from before you begin.'],ans:1,clip:[102.9,141.9],
  ment:[[1,106.5,'“you need to have a possible outcome for your research in your head”','in order to complete your proposal = trước khi bắt đầu.'],
        [0,136.5,'“Once you have an outcome in your sights, you’ll be able to come up with…”','Bẫy trùng từ “once”: outcome có trước, không phải xuất hiện sau.']],
  lines:[[102.9,'T','In order to complete your proposal for research,'],[106.5,'T','you need to have a '+K('possible outcome')+' for your research '+K('in your head')+'.'],[110.3,'T','For instance, if you’re researching vaccinations, your outcome could be to answer whether, in your opinion and from your research, they work.'],[120.3,'T','Whereas if you’re researching an author, you might strive to find out what his motivation was, or what her enduring influence will be.'],[130.2,'T','Space exploration? Your outcome might revolve on whether the space programme is moving forward.'],[136.5,'T',T('Once')+' you have an outcome in your sights, you’ll be able to come up with the right research ideas.']],
  gv:'<p><b>Bẫy trùng từ:</b> “once” ở A và ở câu cuối, nhưng nghĩa ngược.</p><p><b>Hỏi lớp:</b> proposal được viết trước hay sau khi làm nghiên cứu?</p>'}
]};

TR.t15={file:'track15.mp3',qs:[
 {stem:'The [original aim] of Fiona and Jack’s research was to find out',
  opts:['whether the migration patterns of robins changed over time.','how robins knew which direction to fly in at different times of year.','if the findings of previous studies of robin migration were accurate.'],ans:1,clip:[18.3,55],
  ment:[[1,26,'“we were originally doing some simple experiments to see how birds know which way to fly”','originally = original aim.'],
        [0,39.8,'“with the aim of identifying any variations in long-term patterns”','Bẫy trùng từ “aim”: đó là mục tiêu của cả dự án dài hạn.']],
  none:{2:'Không nhắc tới nghiên cứu trước.'},
  lines:[[18.3,'T','So, Fiona, Jack, tell me about your research with robins. How did it start, Fiona?'],[26,'F','Well, we were '+P('originally')+' doing some simple experiments to see '+K('how birds know which way to fly')+' when they migrate.'],[33.6,'F','It’s a study involving small European birds called robins, and it’s been going on for years,'],[39.8,'F','with '+T('the aim of identifying any variations in long-term patterns')+' of behaviour.'],[44.5,'F','When it’s time for the birds to migrate, they start to feel what’s called migratory restlessness,'],[50.1,'F','and they fly off north-west in spring and fly back south-east in autumn.']],
  gv:'<p><b>Từ khoá:</b> original ⇄ originally.</p><p><b>Bẫy:</b> “aim” trong bài lại thuộc về ý A. Đây là bẫy trùng từ điển hình.</p>'},
 {stem:'They [agree] that the [most surprising] aspect of the birds’ behaviour was',
  opts:['how much it changed.','how quickly it changed.','how regularly it changed.'],ans:1,clip:[55.4,82],
  ment:[[0,55.4,'“the birds we were studying stopped doing it”','“strange”, nhưng chưa phải điều bất ngờ nhất.'],
        [2,61.2,'“one direction one day and the opposite direction the next”','Đổi hướng thất thường, không phải “đều đặn”.'],
        [1,68,'“what made it all the more incredible was that it happened all of a sudden… overnight”','all the more incredible = most surprising · all of a sudden = quickly. Jack: “That’s right” = agree.']],
  lines:[[55.4,'F','The strange thing was that, for some reason, the birds we were studying '+T('stopped doing it')+'.'],[61.2,'F','They’d become disorientated, going '+T('in one direction one day and in the opposite direction the next')+'.'],[68,'F','And what made it '+P('all the more incredible')+' was that it happened '+K('all of a sudden')+', didn’t it, Jack?'],[73.4,'J',P('That’s right')+'. This wasn’t a gradual thing. It was '+K('overnight')+'.'],[78,'J','Something was interfering with the birds’ navigation system. We didn’t know what.']],
  gv:'<p><b>So sánh nhất:</b> “all the more incredible” vượt hơn “strange”.</p><p><b>Agree:</b> phải có người thứ hai đồng ý: “That’s right”.</p>'},
 {stem:'Fiona’s [first theory] was that the birds had been affected by',
  opts:['something they had eaten.','something they had heard.','something they had breathed in.'],ans:0,clip:[82,106.1],
  ment:[[0,83.8,'“I was convinced that it was going to be something like diet”','diet / food = something they had eaten.'],
        [2,93.2,'“Then I wondered if air pollution was the cause”','“Then” = giả thuyết thứ hai, không phải đầu tiên.']],
  none:{1:'Radio waves là ý của Jack, đến sau (câu 4).'},
  lines:[[83.8,'F','I was '+P('convinced')+' that it was going to be something like '+K('diet')+', so we changed the '+K('food')+' we gave our captive birds.'],[91.2,'F','Made no difference.'],[93.2,'F',T('Then')+' I wondered if '+T('air pollution')+' was the cause, so we put some birds in a protected environment.'],[100.4,'F','Made no difference either. Then we did the same with light pollution at night. All to no avail.']],
  gv:'<p><b>Thứ tự:</b> first ⇄ “I was convinced…” rồi mới “Then…”.</p><p><b>Bẫy sai người:</b> radio waves (heard) là ý của Jack.</p>'},
 {stem:'How did Fiona [react initially] to Jack’s suggestion about [radio waves]?',
  opts:['She realised that the birds must be sensitive to them.','She thought it was an unlikely explanation.','She refused to take it seriously.'],ans:1,clip:[106.8,140.3],
  ment:[[1,114.6,'“Honestly, I didn’t think that this could make much difference”','= unlikely explanation.'],
        [2,118.5,'“…but we were willing to try almost anything”','Vẫn thử → không phải từ chối.'],
        [0,136.1,'“Birds started to orient…”','Kết quả đến sau, không phải phản ứng ban đầu.']],
  lines:[[106.8,'F','Then Jack came up with the idea that it might be electromagnetic noise.'],[112.6,'J',P('Radio waves')+'.'],[114.6,'F','Honestly, '+K('I didn’t think that this could make much difference')+', but by that time '+T('we were willing to try almost anything')+' to get these birds to show their natural behaviour.'],[124.6,'T','And so you started screening out the electromagnetic fields using a piece of equipment called a Faraday cage. What did you start to see, Jack?'],[136.1,'J',T('Birds started to orient')+', just like they were supposed to do. Back to normal.']],
  gv:'<p><b>Initially:</b> chỉ lấy phản ứng đầu tiên, trước khi có kết quả.</p><p><b>Bẫy:</b> C quá mạnh (“refused”) so với “didn’t think… much difference”.</p>'},
 {stem:'How did [Jack] feel [immediately after] the experiment with the Faraday Cage?',
  opts:['relieved to be able to get back to his normal task','sure that they had uncovered something significant','doubtful whether they had drawn the correct conclusion'],ans:0,clip:[140.9,163],
  ment:[[2,141,'“I was like, really? That was very unexpected”','Ngạc nhiên ≠ nghi ngờ kết luận.'],
        [0,146.2,'“I was happy because we could resume our normal experiments”','resume normal experiments = get back to normal task.'],
        [1,151.5,'“it also became clear to me… a very important finding”','Đó là cảm nghĩ của Fiona, không phải Jack.']],
  lines:[[141,'J',T('I was like, really?')+' That was very unexpected. But anyway,'],[146.2,'J','I was '+K('happy because we could resume our normal experiments')+', and that’s just what we did.'],[151.5,'F','But it also became clear '+T('to me')+' that if the improved orientation was really due to the screening out of the electromagnetic noise,'],[160.3,'F','it was '+T('a very important finding')+' in its own right.']],
  gv:'<p><b>Bẫy sai người:</b> B là ý của Fiona (“clear to me”).</p><p><b>Hỏi lớp:</b> relieved và happy khác nhau thế nào ở đây?</p>'},
 {stem:'What [implications] have Jack and Fiona drawn from their [further research]?',
  opts:['Other forms of communication could have the same effect.','It is only a matter of time before all birds are at risk.','Birds in cities are more likely to be affected.'],ans:2,clip:[163.6,219.5],
  ment:[[0,171,'“medium wave radio as the source, rather than… mobile phone communication”','“rather than” loại các dạng liên lạc khác.'],
        [2,199.1,'“robins in urban areas are at greater risk”','urban areas = cities · greater risk = more likely to be affected.'],
        [1,203.5,'“not all robins in general”','Phủ định trực tiếp B.']],
  lines:[[163.7,'F','So I convinced Jack that we should start to investigate which particular frequencies were interfering with the birds.'],[171,'F','It was this that allowed us to identify medium wave radio as the source, '+T('rather than')+', say, electricity power lines or '+T('mobile phone communication')+'.'],[181.3,'T','So what do you think the '+P('implications')+' of this are?'],[184.9,'J','Well, the birds needed to be quite near to the source, in this case the radio receiver, for the effect to be present,'],[192.8,'J','which suggests a correlation with density of human population and activity.'],[199.1,'J','Therefore, '+K('robins in urban areas are at greater risk')+','],[203.5,'J','which also goes a long way to explaining why this seemed to affect our birds and '+T('not all robins in general')+','],[210.3,'J','and why it happened suddenly. Somebody must have started listening to the radio nearby who hadn’t been doing so before.']],
  gv:'<p><b>Tín hiệu:</b> câu hỏi của tutor “implications” báo đáp án đến ngay sau.</p><p><b>Paraphrase:</b> urban areas ⇄ cities; at greater risk ⇄ more likely to be affected.</p>'}
]};

/* Track 14: relay. Turns 1–2 are custom clips (relay14.mp3) written so that each one rules out ONE wrong option;
   turn 3 confirms with the original recording (track14.mp3). */
const R14={file:'relay14.mp3',orig:'track14.mp3',qs:[
 {stem:'When should the research projects be submitted?',opts:['Tuesday','Wednesday','Thursday'],ans:1,
  t:[{c:[0,9.32],out:2,scr:[['G','I thought the deadline was '+T('Thursday')+', actually.'],['L','No, Thursday’s when the tutor gives us '+T('feedback')+' on our drafts. The projects have to be in '+K('before that')+'.']],why:'Thứ Năm là ngày nhận nhận xét, phải nộp trước đó.'},
     {c:[10.37,19.37],out:0,scr:[['L','I was sure it was next '+T('Tuesday')+'.'],['G','It '+K('can’t be Tuesday')+'. The department office is closed all day on Tuesday, so nobody can hand anything in.']],why:'Thứ Ba văn phòng khoa đóng cửa, không nộp được.'}],
  o:[2.5,21.3],scr:[['L','Hi, Graeme. How’s your research project going? It’s the deadline '+T('next Tuesday')+', isn’t it? 21st of May?'],['G','I thought it was '+T('Thursday')+', actually, Lisa.'],['L','Let me have a look… No, we’re both wrong. The deadline is the 21st of May, but that’s '+K('Wednesday, not Tuesday')+'.']],
  ex:'Cả hai bạn đều nói sai trước, rồi mới sửa lại: “…but that’s Wednesday, not Tuesday.” Bẫy đổi ý.',
  gv:'<p><b>Bẫy sửa lại:</b> nghe đến câu cuối của lượt nói; “we’re both wrong” báo đáp án sắp đến.</p>'},
 {stem:'How does Graeme organise the notes he takes during background research?',opts:['on his reading list','on his outline plan','in a separate file he sets up'],ans:1,
  t:[{c:[20.42,28.94],out:2,scr:[['L','Do you keep all your notes in a '+T('separate file')+'?'],['G','No, I '+K('can’t see the point of setting up a separate file')+'. It’s just one more thing to lose.']],why:'Graeme không lập file riêng.'},
     {c:[29.99,39.15],out:0,scr:[['L','What about your '+T('reading list')+'? Do you write your notes on that?'],['G','No, my reading list is '+K('just titles and authors')+'. I only use it to find the books.']],why:'Reading list chỉ dùng để tìm sách.'}],
  o:[20.2,57.6],scr:[['L','Well, Graeme, I’m struggling a bit with note-taking strategies… when I’m doing my '+T('background reading')+'.'],['G','When I research an item on the '+K('outline plan')+' I’ve made for my research project, I list the points I’d like to include '+K('on the plan itself')+'…'],['G','I '+T('can’t see the point of setting up a separate file')+'.']],
  ex:'“on the plan itself” = on his outline plan. “background reading” chỉ là bẫy trùng từ với reading list.',
  gv:'<p><b>Bẫy trùng từ:</b> “reading” xuất hiện nhiều lần nhưng không phải reading list.</p>'},
 {stem:'What problem does Lisa have with detailed references?',opts:['keeping accurate records','deciding what information to include','finding her notes when she needs them'],ans:2,
  t:[{c:[40.2,47.39],out:0,scr:[['L',K('Keeping accurate records isn’t my problem')+'. I always write down the exact dates, names and page numbers.']],why:'Lisa ghi chép chính xác, không gặp vấn đề này.'},
     {c:[48.44,54.43],out:1,scr:[['L','And '+K('choosing which details to include is the easy part')+'. I know straight away what matters.']],why:'Chọn chi tiết là phần dễ với Lisa.'}],
  o:[58,89],scr:[['L','I make a note of '+P('detailed references')+' like dates, people’s names and theories… and I '+T('write down any source and page numbers')+'…'],['L','I mean, that is important, but it’s only worth doing '+K('if you can find those notes again')+'. I '+K('spend half my life searching for stuff')+'.']],
  ex:'“spend half my life searching for stuff” = khó tìm lại ghi chú khi cần.',
  gv:'<p><b>Tín hiệu:</b> “I mean, that is important, but…” – ý sau “but” mới là vấn đề.</p>'},
 {stem:'Graeme agrees with Lisa that mind maps',opts:['aren’t as useful as some people suggest.','help keep you focussed on the main topic.','can create a false impression of what’s important.'],ans:0,
  t:[{c:[55.48,66.32],out:2,scr:[['G','Some people say mind maps make minor points look '+T('more important than they really are')+'.'],['L','Really? '+K('I’ve never found that')+'. They don’t give you a false picture of what’s important.']],why:'Lisa không thấy mind map gây hiểu sai về điều quan trọng.'},
     {c:[67.37,75.89],out:1,scr:[['L','Mind maps are supposed to '+T('stop you wandering off your main topic')+'.'],['G','Well, mine '+K('didn’t keep me focussed at all')+'. I still went off track.']],why:'Mind map không giúp Graeme tập trung.'}],
  o:[89.3,127.2],scr:[['L','Somebody '+P('suggested')+' doing a mind map… '+T('If you can’t, then you’ve wandered off track')+'.'],['L',K('It’s a nice idea, but it didn’t work for me')+' when I tried it.'],['G',K('Oh, good, because I found the same thing')+'.']],
  ex:'“nice idea, but it didn’t work for me” + “I found the same thing” = cả hai thấy không hữu ích như người ta nói.',
  gv:'<p><b>Agree:</b> phải có câu đồng ý của người thứ hai: “I found the same thing”.</p>'},
 {stem:'Graeme and Lisa agree that when using another writer’s ideas',opts:['it’s always best to reword the information.','it’s important to keep a clear record in your notes.','direct quotes can be an effective way of making a point.'],ans:1,
  t:[{c:[76.94,86.42],out:0,scr:[['G','Is it '+T('always')+' best to put another writer’s ideas into your own words?'],['L',K('Not always')+'. Sometimes the writer’s own words are the best way to say it.']],why:'“Not always” phủ định “always”.'},
     {c:[87.47,97.99],out:2,scr:[['L','I think '+T('direct quotes can be a really effective way of making a point')+'.'],['G','Hmm, '+K('I’m not so sure about that')+'. I’d only use one if there was really no other way.']],why:'Graeme không đồng ý → không phải ý cả hai cùng thống nhất.'}],
  o:[127.6,162],scr:[['G','Well, '+T('you can use a direct quote')+' in your research paper if you believe it’s the best way to say it.'],['G','But '+K('you have to make it clear in your notes what’s a direct quote and what isn’t')+'.'],['L',K('That’s right.')]],
  ex:'Graeme nêu ý “make it clear in your notes”, Lisa đáp “That’s right” → cả hai đồng ý.',
  gv:'<p><b>Bẫy một người nói:</b> C chỉ một bạn nói; câu hỏi cần ý cả hai cùng đồng ý.</p>'},
 {stem:'What point does Graeme make about oral presentations?',opts:['You need to make a new set of notes.','It’s better to work from your written report.','Your original notes can be a good source of reference.'],ans:2,
  t:[{c:[99.04,103.59],out:0,scr:[['G','For a presentation, you '+K('don’t need to start again')+' and write a '+T('whole new set of notes')+'.']],why:'Không cần viết bộ ghi chú mới.'},
     {c:[104.64,112.04],out:1,scr:[['L','Couldn’t I just work from my '+T('written report')+'?'],['G',K('I wouldn’t')+'. Reading out a report never works well in front of an audience.']],why:'Graeme khuyên không đọc từ bài viết.'}],
  o:[162.2,200.6],scr:[['G','And if you have to do any kind of '+P('oral presentation')+' about your research project, '+K('the same notes come in handy then too')+'.'],['L','Right. I hadn’t thought of that.'],['G','When you have to present the stuff in '+T('a new form')+', '+K('you go back to your notes')+'.']],
  ex:'“the same notes come in handy” = original notes are a good source of reference. “new form” là bẫy trùng từ với A.',
  gv:'<p><b>Bẫy trùng từ:</b> “new” trong “a new form” kéo về A.</p>'}
]};

const SUM=[
 ['ĐÁP ÁN','nghe ý, không nghe từ',[
  ['Đáp án nói lại ý bằng từ khác','incredible → surprised · worst case scenario → last resort'],
  ['Từ khoá của câu hỏi báo đáp án sắp đến','“when it comes to shopping apps…” · “So what do you think the implications…”'],
  ['Câu hỏi theo thứ tự bài; A–B–C thì không','Track 12 câu 1: nhắc B → A → C'],
  ['Nghe đúng người, đúng thời điểm được hỏi','Jack “happy… resume” · Fiona “important finding”']]],
 ['BẪY','phương án sai cũng được nhắc',[
  ['Trùng từ nhưng sai ý','“the aim of identifying…” · “background reading” · “once”'],
  ['Phủ định / giảm nhẹ','less of a surprise · less so · not always · may or may not'],
  ['Đổi ý, sửa lại','“I thought it was Thursday… No, we’re both wrong… Wednesday”'],
  ['Sai người / “agree” thiếu người thứ hai','“clear to me” (Fiona) · “I’m not so sure about that”']]],
 ['LOẠI TRỪ','gạch đến đâu chắc đến đó',[
  ['Nghe tới đâu đánh dấu tới đó: ✗ / ✓ / ?','Một câu có thể loại 2 phương án: “less so… theft or… on a bus”'],
  ['Đừng chốt phương án nghe thấy đầu tiên','Chờ tín hiệu chốt: but · actually · more significantly · all the more incredible'],
  ['Nghe hết câu rồi mới gạch','“pay extra” → “probably worth it”'],
  ['Không chắc: chọn phương án còn lại, không bỏ trống','Bài nghe chỉ phát MỘT lần']]]
];

/* Track 15 (Fiona & Jack): same relay, custom clips in relay15.mp3, turn 3 = the original recording */
const C15=[[0,5.11],[6.16,13.43],[14.48,20.87],[21.92,27.27],[28.32,34.55],[35.6,40.79],[41.84,46.07],[47.12,54.95],[56.0,61.19],[62.24,67.99],[69.04,75.11],[76.16,79.91]];
const T15=[
 [[2,'J','We weren’t trying to check whether '+T('earlier studies')+' of robins were right. '+K('That was never our plan')+'.','Không hề định kiểm tra nghiên cứu trước.'],
  [0,'F','Looking for '+T('long-term changes in migration patterns')+' was the '+K('wider project’s goal')+'. It wasn’t what Jack and I set out to do.','Đó là mục tiêu của cả dự án dài hạn, không phải của Fiona và Jack.']],
 [[2,'F','Their behaviour '+K('wasn’t regular at all')+'. They flew one way one day and the opposite way the next.','Hành vi thất thường, không đều đặn.'],
  [0,'J','The '+T('size of the change')+' '+K('wasn’t what amazed us')+'. Lots of things can make birds stop migrating.','Mức độ thay đổi không phải điều gây ngạc nhiên.']],
 [[1,'J','The idea that the birds were reacting to something they could '+T('hear')+' '+K('came from me')+', and that was much later on.','Ý “nghe thấy” là của Jack, đến sau.'],
  [2,'F',T('Air pollution')+' was only my '+K('second guess')+', after my first idea didn’t work out.','Không khí ô nhiễm là giả thuyết thứ hai.']],
 [[2,'F','I '+K('didn’t refuse')+' to try it. We set up the test straight away.','Fiona không từ chối, vẫn làm thí nghiệm.'],
  [0,'F','At that point I certainly '+K('hadn’t realised')+' the birds were '+T('sensitive to radio waves')+'. That only became clear after the experiment.','Lúc đầu chưa nhận ra; chỉ biết sau thí nghiệm.']],
 [[2,'J','I '+K('didn’t doubt')+' the result for a second. The birds were clearly flying the right way again.','Jack không nghi ngờ kết quả.'],
  [1,'J','It was '+K('Fiona')+' who felt we’d found something '+T('really important')+'. I didn’t think about that at the time.','“Phát hiện quan trọng” là cảm nghĩ của Fiona.']],
 [[0,'F','We tested '+T('mobile phone signals and power lines')+' too, and they had '+K('no effect')+' on the birds at all.','Các dạng tín hiệu khác không ảnh hưởng.'],
  [1,'J','There’s '+K('no reason to think')+' that '+T('every bird')+' will be affected in the end.','Không cho rằng mọi loài chim rồi sẽ bị ảnh hưởng.']]];
const R15={file:'relay15.mp3',orig:'track15.mp3',names:{F:'Fiona',J:'Jack',T:'Tutor'},qs:TR.t15.qs.map((q,i)=>{const a=q.ment.find(m=>m[0]===q.ans);
  return {stem:q.stem.replace(/[\[\]]/g,''),opts:q.opts,ans:q.ans,
   t:T15[i].map(([out,sp,h,why],k)=>({c:C15[i*2+k],out,scr:[[sp,h]],why})),
   o:q.clip,scr:q.lines.map(([t,sp,h])=>[sp,h]),ex:a[2]+' → '+a[3],gv:q.gv}})};
R14.names={L:'Lisa',G:'Graeme'};
window.LESSON={TR,R14,R15,SUM};
})();
