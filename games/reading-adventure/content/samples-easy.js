/* Sample readings for the difficulty Dễ (band 3.0 to 4.5) and the two that Vừa (5.0 to 6.0) still needed, written by Claude for this game, not taken from any published test, and still to be checked by the teacher.
   SAMPLES_BY[level][boss] is played at that difficulty; a boss without an entry there plays its reading in samples.js, lords.js or packs.js. Same shape as in samples.js; side questions and lessons come from the boss's first reading.
   Rough guide for Dễ: sentences of 6 to 14 words, everyday words, light paraphrase. */
window.SAMPLES_BY = { 4: {
  sau: {
    title: 'A town on the move',
    secs: {
      A: ["Kiruna is a town in the far north of Sweden. It was built around 1900 because there was iron under the ground. Today the mine is very big and very deep. It gives work to many people in the town, and trains carry the iron to ships on the coast."],
      B: ["But the mine also made a problem. The workers took out more and more iron, and cracks appeared in the ground. Every year they came closer to the houses. In 2004 the mining company told the town some bad news. The centre of Kiruna was not safe, and it had to move."],
      C: ["A new centre was built about three kilometres to the east. Many old buildings were pulled down, but some were saved. They were lifted onto trucks and moved. In August 2025 the town moved its big red church in this way. The journey took two days, and thousands of people stood in the streets to watch."]
    },
    groups: [{ t: 'sentence', limit: 'ONE WORD ONLY', questions: [
      { sec: 'A', q: 'People built Kiruna because the ground was full of ______.', a: 'iron', kind: 'Danh từ không đếm được', hl: 'It was built around 1900 because there was iron under the ground', para: [['the ground was full of', 'under the ground']], traps: [['trains', 'trains chở iron ra biển, không nằm dưới đất']] },
      { sec: 'B', q: 'The ______ in the ground got nearer to people’s homes.', a: 'cracks', kind: 'Danh từ số nhiều', hl: 'cracks appeared in the ground. Every year they came closer to the houses', para: [['got nearer', 'came closer'], ['homes', 'houses']], traps: [['crack', 'bài dùng số nhiều: “cracks… they”'], ['workers', 'workers ở trong mỏ, còn “they” là cracks']] },
      { sec: 'B', q: 'The centre of the town had to move because it was not ______.', a: 'safe', kind: 'Tính từ', hl: 'The centre of Kiruna was not safe, and it had to move', para: [['because', 'and']], traps: [['bad', 'bad đi với news, không tả khu trung tâm']] },
      { sec: 'C', q: 'Some old buildings were put on ______ and taken to a new place.', a: 'trucks', kind: 'Danh từ số nhiều', hl: 'They were lifted onto trucks and moved', para: [['put on', 'lifted onto'], ['taken to a new place', 'moved']], traps: [['trains', 'trains ở đoạn A, dùng để chở iron']] },
      { sec: 'C', q: 'In 2025 many people came to see the town’s ______ move.', a: 'church', kind: 'Danh từ số ít', hl: 'In August 2025 the town moved its big red church in this way', para: [['many people', 'thousands of people'], ['see', 'watch']], traps: [['streets', 'streets là chỗ mọi người đứng xem']] }] }],
    focus: { A: ["Kiruna", "far north of Sweden", "built around 1900", "iron", "mine", "work to many people", "trains", "ships on the coast"], B: ["problem", "workers", "cracks", "closer to the houses", "2004", "bad news", "centre", "not safe", "had to move"], C: ["new centre", "three kilometres to the east", "old buildings", "pulled down", "saved", "trucks", "August 2025", "church", "two days", "streets"] }
  },

  nhen: {
    title: 'New paper from old paper',
    secs: {
      A: ["People in many countries put old newspapers and boxes in a special bin. Trucks take them to a factory. There, the paper is sorted, because thick boxes and thin office paper are not used to make the same things. After that, it goes into a big tank of warm water. It soon becomes soft, like thick soup. This soup is called pulp."],
      B: ["The pulp is not clean yet. First it goes through a screen with very small holes. The screen stops pieces of plastic and metal. Then the factory must take away the ink. Air is blown into the tank, and the ink sticks to the bubbles. The bubbles go up to the top, and a machine takes them away."],
      C: ["Now the clean pulp goes onto a long moving belt, and most of the water falls out. Hot rollers dry the paper and make it flat. At last it is ready for the printers. But paper cannot be used again for ever. After five to seven times, its fibres are too short, so the factory must add new wood."]
    },
    groups: [{ t: 'summary', limit: 'ONE WORD ONLY',
      board: { kind: 'flow', title: 'How old paper becomes new', rows: ['Old paper is sorted at the factory.', 'It is mixed with warm {1} and becomes soft.', 'A screen takes out plastic and {2}.', 'Air bubbles take away the {3}.', 'The paper is dried by hot {4}.', 'After 5 to 7 times, some new {5} is needed.'] },
      questions: [
        { sec: 'A', q: 'It is mixed with warm ______ and becomes soft.', a: 'water', kind: 'Danh từ không đếm được', hl: 'it goes into a big tank of warm water', para: [['is mixed with', 'goes into']], traps: [['soup', 'bài chỉ so sánh “like thick soup”, giấy không được trộn với súp']] },
        { sec: 'B', q: 'A screen takes out plastic and ______.', a: 'metal', kind: 'Danh từ không đếm được', hl: 'The screen stops pieces of plastic and metal', para: [['takes out', 'stops']], traps: [['ink', 'mực được lấy ra ở bước sau, bằng bọt khí']] },
        { sec: 'B', q: 'Air bubbles take away the ______.', a: 'ink', kind: 'Danh từ không đếm được', hl: 'Air is blown into the tank, and the ink sticks to the bubbles', para: [['take away', 'sticks to']], traps: [['machine', 'machine lấy bọt khí đi, không phải thứ bị lấy đi']] },
        { sec: 'C', q: 'The paper is dried by hot ______.', a: 'rollers', kind: 'Danh từ số nhiều', hl: 'Hot rollers dry the paper and make it flat', para: [['is dried by', 'dry']], traps: [['belt', 'belt chỉ đưa pulp đi, và không được tả là hot']] },
        { sec: 'C', q: 'After 5 to 7 times, some new ______ is needed.', a: 'wood', kind: 'Danh từ không đếm được', hl: 'its fibres are too short, so the factory must add new wood', para: [['is needed', 'must add']], traps: [['fibres', 'fibres là thứ đã ngắn, và là số nhiều nên không đi với “is”']] }] }]
  },

  cu: {
    title: 'A house of snow',
    secs: {
      A: ["In the past, Inuit hunters in the north of Canada built houses of snow when they travelled. A snow house is called an igloo. The builder cut blocks of hard snow with a long knife and put them in a circle. Each row leaned in a little more, so the walls became a round roof. At the top there was a small hole. It let old air go out."],
      B: ["The way in was a low tunnel. It was deeper than the floor of the house. Cold air is heavy, so it went down and stayed in the tunnel. Some igloos also had a window in the wall. It was a flat piece of clear ice, and it let the light come in."],
      C: ["People did not sleep on the floor. They made a high bed of snow at the back and put animal skins on it. Warm air goes up, so this was the warmest place. A small lamp stood near the bed. It burned oil from seals and gave light and heat. The snow outside was very cold, but the family inside was warm enough to sleep."]
    },
    groups: [{ t: 'diagram', limit: 'ONE WORD ONLY',
      board: { kind: 'parts', title: 'Inside an igloo', rows: [['Top of the roof', 'a small {1} for old air'], ['In the wall', 'a {2} made of clear ice'], ['The way in', 'a low {3} where cold air stays'], ['At the back', 'a high {4} covered with skins'], ['Near the bed', 'a {5} that burns oil']] },
      questions: [
        { sec: 'A', q: 'Top of the roof: a small ______ for old air', a: 'hole', kind: 'Danh từ số ít', hl: 'At the top there was a small hole', para: [['for old air', 'let old air go out']], traps: [['row', 'mỗi row là một hàng khối tuyết, không ở trên đỉnh']], spots: ['in a circle', 'Each row', 'the walls', 'a round roof', 'At the top', 'a small hole'] },
        { sec: 'B', q: 'In the wall: a ______ made of clear ice', a: 'window', kind: 'Danh từ số ít', hl: 'Some igloos also had a window in the wall. It was a flat piece of clear ice', para: [['made of', 'a flat piece of']], traps: [['light', 'light đi qua cửa sổ, không phải một bộ phận']], spots: ['The way in', 'a low tunnel', 'the floor', 'a window', 'in the wall'] },
        { sec: 'B', q: 'The way in: a low ______ where cold air stays', a: 'tunnel', kind: 'Danh từ số ít', hl: 'The way in was a low tunnel', para: [['stays', 'stayed in the tunnel']], traps: [['floor', 'tunnel sâu hơn floor, và khí lạnh nằm trong tunnel']], spots: ['The way in', 'a low tunnel', 'the floor', 'a window', 'in the wall'] },
        { sec: 'C', q: 'At the back: a high ______ covered with skins', a: 'bed', kind: 'Danh từ số ít', hl: 'They made a high bed of snow at the back and put animal skins on it', para: [['covered with', 'put… on it']], traps: [['floor', 'bài nói họ không ngủ trên sàn']], spots: ['the floor', 'a high bed', 'at the back', 'A small lamp', 'near the bed'] },
        { sec: 'C', q: 'Near the bed: a ______ that burns oil', a: 'lamp', kind: 'Danh từ số ít', hl: 'A small lamp stood near the bed. It burned oil from seals', para: [['burns', 'burned']], traps: [['seals', 'seals là con vật cho dầu']], spots: ['the floor', 'a high bed', 'at the back', 'A small lamp', 'near the bed'] }] }]
  },

  qua: {
    title: 'The water seller who won',
    secs: {
      A: ["The first modern Olympic Games were in Greece in 1896. The most exciting race was the marathon. It began in the small town of Marathon and finished in the big stadium in Athens, about 40 kilometres away. Most of the runners were Greek, but there were also men from other countries, such as Hungary and Australia."],
      B: ["At first a runner from France was far in front. But the road went up and down hills, and after some time he was too tired and had to stop. Then a Greek man called Spyridon Louis moved to the front. He was not a famous sportsman. His job was to carry water from his village to the people of Athens."],
      C: ["Louis came into the stadium after almost three hours. The crowd shouted, and two princes ran beside him to the finish. He won by more than seven minutes. The king wanted to give him a present. People say that Louis asked only for a cart and a donkey, because they could help him in his work. Then he went home and never raced again."]
    },
    groups: [{ t: 'short', limit: 'NO MORE THAN TWO WORDS AND/OR A NUMBER', questions: [
      { sec: 'A', q: 'In which city did the race end?', a: 'Athens', want: 'tên một thành phố', hl: 'finished in the big stadium in Athens', para: [['end', 'finished']], traps: [['Marathon', 'Marathon là nơi bắt đầu: “It began in…”']], spots: ['Greece', 'Marathon', 'Athens', 'Hungary', 'Australia'] },
      { sec: 'A', q: 'How far did the runners have to run?', a: '40 kilometres', also: ['40 km', 'about 40 kilometres', '40'], want: 'một con số và đơn vị đo', hl: 'in Athens, about 40 kilometres away', para: [['how far', 'away']], traps: [['1896', 'đó là năm tổ chức']], spots: ['1896', '40 kilometres'] },
      { sec: 'B', q: 'Which country did the first leader come from?', a: 'France', want: 'tên một nước', hl: 'At first a runner from France was far in front', para: [['leader', 'far in front']], traps: [['Greece', 'người Hy Lạp vượt lên sau đó']], spots: ['France', 'Greek', 'Athens'] },
      { sec: 'B', q: 'What did Louis carry in his job?', a: 'water', want: 'một thứ mang đi được', hl: 'His job was to carry water from his village to the people of Athens', para: [], traps: [['village', 'village là nơi đi, không phải thứ được mang']], spots: ['the road', 'water', 'his village'] },
      { sec: 'C', q: 'Which animal did Louis want?', a: 'donkey', also: ['a donkey'], want: 'tên một con vật', hl: 'Louis asked only for a cart and a donkey', para: [['want', 'asked… for']], traps: [['cart', 'cart là cái xe, câu hỏi cần con vật']], spots: ['two princes', 'a present', 'a cart', 'a donkey'] }] }]
  },

  coc: {
    title: 'A library on four legs',
    secs: {
      A: ["In the north-east of Kenya, many families move from place to place with their animals. There are few good roads, and cars often stop in the soft sand. So in 1996 the national library found another way to bring books to the children there. It used camels."],
      B: ["The library began with only three camels. A camel can walk for many days without water, and it can carry about 200 books. One camel in the group carries the books, and another carries a tent. When they arrive at a village, the workers put up the tent and open the boxes."],
      C: ["The children sit on mats and look at the books. Each child can choose one and take it home. After two weeks the camels come back, and the children give back their books and choose new ones. Many of the books are in English, because the children use it at school. There are also stories in Swahili."]
    },
    groups: [{ t: 'tfng', yn: false, questions: [
      { sec: 'A', q: 'It is easy to drive a car in this part of Kenya.', a: 'FALSE', why: 'Đường tốt rất ít và xe hay bị kẹt trong cát, nên lái xe không dễ.', hl: 'There are few good roads, and cars often stop in the soft sand', para: [['it is easy to drive', 'cars often stop']], traps: [['NOT GIVEN', 'bài có nói về xe và đường, và nói ngược lại']] },
      { sec: 'B', q: 'The camels are more than ten years old.', a: 'NOT GIVEN', why: 'Bài nói có ba con lạc đà và chúng chở được gì, không nói tuổi.', hl: 'The library began with only three camels', para: [], traps: [['FALSE', 'muốn chọn FALSE thì bài phải nói một tuổi khác']] },
      { sec: 'B', q: 'The books and the tent are carried by the same camel.', a: 'FALSE', why: 'Một con chở sách, con khác chở lều.', hl: 'One camel in the group carries the books, and another carries a tent', para: [['the same camel', 'One camel… another']], traps: [['TRUE', 'đúng là lạc đà chở cả hai thứ, nhưng là hai con khác nhau']] },
      { sec: 'C', q: 'Children can keep a book at home for two weeks.', a: 'TRUE', why: 'Trẻ đem sách về, hai tuần sau lạc đà trở lại thì trả.', hl: 'After two weeks the camels come back, and the children give back their books', para: [['keep a book at home', 'take it home']], traps: [['NOT GIVEN', 'phải ghép hai câu liền nhau, nhưng bài có đủ thông tin']] },
      { sec: 'C', q: 'The library has books in more than one language.', a: 'TRUE', why: 'Có sách tiếng Anh và có cả truyện tiếng Swahili.', hl: 'There are also stories in Swahili', para: [['more than one language', 'English… also… Swahili']], traps: [['FALSE', '“Many” không phải “All”: vẫn có sách tiếng khác']] }] }]
  },

  muc: {
    title: 'The chocolate in his pocket',
    secs: {
      A: ["In 1945 Percy Spencer was an engineer in the United States. He worked with machines that send out microwaves. These machines helped ships and planes to find things in the dark. One day he stood next to one of them, and something strange happened. The chocolate in his pocket became hot and soft."],
      B: ["Spencer was not angry. He wanted to know more. He put some popcorn near the machine, and it began to jump. Next he tried an egg. It became hot so fast that it broke, and one of the workers got egg on his face. Now Spencer understood that microwaves could cook food very quickly."],
      C: ["His company sold its first microwave oven in 1947. It was as tall as a man, and it was heavier than three men. It also cost a lot of money, so only places like restaurants and ships bought one. Twenty years later, in 1967, the company sold a small oven for the kitchen. After that, many families began to buy one."]
    },
    groups: [{ t: 'mcq', questions: [
      { sec: 'A', q: 'What were the machines used for?', o: { A: 'cooking food for engineers', B: 'helping ships and planes', C: 'making chocolate', D: 'giving light at night' }, a: 'B', cut: ['A', 'C'], hl: 'These machines helped ships and planes to find things in the dark', para: [['used for', 'helped']], traps: [['D', 'có chữ “dark”, nhưng máy giúp tìm đồ vật, không phát ra ánh sáng'], ['A', 'nấu ăn là ý tưởng đến sau']] },
      { sec: 'A', q: 'What happened to the chocolate?', o: { A: 'Somebody ate it.', B: 'It broke into pieces.', C: 'Spencer lost it.', D: 'It got hot.' }, a: 'D', cut: ['A', 'C'], hl: 'The chocolate in his pocket became hot and soft', para: [['got', 'became']], traps: [['B', 'thứ bị vỡ là quả trứng ở đoạn B']] },
      { sec: 'B', q: 'How did Spencer feel about it?', o: { A: 'He was interested.', B: 'He was angry.', C: 'He was afraid.', D: 'He was tired.' }, a: 'A', cut: ['C', 'D'], hl: 'He wanted to know more', para: [['interested', 'wanted to know more']], traps: [['B', 'bài nói “was not angry”']] },
      { sec: 'B', q: 'What did the test with the egg show?', o: { A: 'Eggs taste better than popcorn.', B: 'The machine was broken.', C: 'Microwaves make food hot fast.', D: 'Workers should not stand near food.' }, a: 'C', cut: ['A', 'D'], hl: 'Now Spencer understood that microwaves could cook food very quickly', para: [['make food hot', 'cook food'], ['fast', 'quickly']], traps: [['B', 'quả trứng bị vỡ, không phải cái máy']] },
      { sec: 'C', q: 'Why did families not buy the first oven?', o: { A: 'It was too slow.', B: 'It was big and expensive.', C: 'It was only sold in 1967.', D: 'It could not cook eggs.' }, a: 'B', cut: ['A', 'D'], hl: 'It was as tall as a man, and it was heavier than three men. It also cost a lot of money', para: [['big', 'as tall as a man'], ['expensive', 'cost a lot of money']], traps: [['C', '1967 là năm của chiếc lò nhỏ, chiếc đầu tiên bán năm 1947']] }] }]
  },

  rung: {
    title: 'A home for bees',
    secs: {
      A: ["Bees make honey because they need food in winter. When it is cold, there are no flowers, so the bees stay at home and eat. A big family of bees makes more honey than it needs, and people have taken some of it for thousands of years. In the past they often broke the bees’ home to get it, and many bees died."],
      B: ["In 1851 an American teacher called Lorenzo Langstroth had a better idea. He saw that bees always leave a small space, about one centimetre wide, to walk through. If a space is the right size, they do not fill it. So he made a wooden box with this space around every part. Now people could open the box and take the honey without killing the bees."],
      C: ["Many people still use a box like this. It has a flat roof to keep out the rain. Under the roof there is a small box for honey. A metal net lies below it. The queen is too big to go through the net, so she cannot leave eggs in the honey. The big box under the net is her home. At the bottom there is a narrow door, where the bees fly in and out."],
      D: ["A person who keeps bees wears a white suit and gloves. Before they open the box, they blow a little smoke into it. This makes the bees quiet. Next, they take out the honey and cut off the wax that covers it. The honey goes into a machine that turns round very fast. At last it runs down into jars."]
    },
    groups: [
      { t: 'sentence', limit: 'ONE WORD ONLY', questions: [
        { sec: 'A', q: 'Bees eat their honey in ______, when there are no flowers.', a: 'winter', kind: 'Danh từ', hl: 'Bees make honey because they need food in winter', para: [['eat their honey', 'need food']], traps: [['home', 'chúng ở “at home”, nhưng sau “in” ở đây cần một mùa']] },
        { sec: 'A', q: 'In the past, many bees ______ when people took the honey.', a: 'died', kind: 'Động từ quá khứ', hl: 'they often broke the bees’ home to get it, and many bees died', para: [['took the honey', 'to get it']], traps: [['broke', 'người làm vỡ tổ ong, không phải con ong']] }] },
      { t: 'short', limit: 'NO MORE THAN TWO WORDS', questions: [
        { sec: 'B', q: 'What was Langstroth’s job?', a: 'teacher', also: ['a teacher', 'American teacher'], want: 'một nghề', hl: 'an American teacher called Lorenzo Langstroth had a better idea', para: [], traps: [['American', 'đó là quốc tịch, không phải nghề']], spots: ['American', 'teacher', 'Lorenzo Langstroth'] },
        { sec: 'B', q: 'How wide is the space that bees leave?', a: 'one centimetre', also: ['1 centimetre', '1 cm', 'one cm'], want: 'một con số và đơn vị đo', hl: 'a small space, about one centimetre wide, to walk through', para: [['how wide', 'wide']], traps: [['1851', 'đó là một năm']], spots: ['1851', 'one centimetre'] }] },
      { t: 'diagram', limit: 'ONE WORD ONLY', board: { kind: 'parts', title: 'A box for bees', rows: [['Top', 'a flat {1} against the rain'], ['Under the honey', 'a metal {2} that stops the queen'], ['Bottom', 'a narrow door for the bees']] }, questions: [
        { sec: 'C', q: 'Top: a flat ______ against the rain', a: 'roof', kind: 'Danh từ số ít', hl: 'It has a flat roof to keep out the rain', para: [['against', 'to keep out']], traps: [['box', 'box nằm dưới roof']], spots: ['a flat roof', 'Under the roof', 'below it', 'under the net', 'At the bottom', 'a narrow door'] },
        { sec: 'C', q: 'Under the honey: a metal ______ that stops the queen', a: 'net', kind: 'Danh từ số ít', hl: 'A metal net lies below it. The queen is too big to go through the net', para: [['stops', 'too big to go through']], traps: [['door', 'door ở dưới cùng, và ong bay ra vào được']], spots: ['a flat roof', 'Under the roof', 'below it', 'under the net', 'At the bottom', 'a narrow door'] }] },
      { t: 'summary', limit: 'ONE WORD ONLY', board: { kind: 'flow', title: 'Taking the honey', rows: ['Put on a suit and gloves.', 'Use {1} to make the bees quiet.', 'Take out the honey and cut off the {2}.', 'A machine turns, and the honey runs into jars.'] }, questions: [
        { sec: 'D', q: 'Use ______ to make the bees quiet.', a: 'smoke', kind: 'Danh từ không đếm được', hl: 'they blow a little smoke into it. This makes the bees quiet', para: [['use', 'blow']], traps: [['gloves', 'găng tay chỉ bảo vệ người']] },
        { sec: 'D', q: 'Take out the honey and cut off the ______.', a: 'wax', kind: 'Danh từ không đếm được', hl: 'they take out the honey and cut off the wax that covers it', para: [], traps: [['box', 'cái hộp được mở ra, không bị cắt']] }] }],
    focus: { A: ["honey", "winter", "no flowers", "stay at home", "big family of bees", "more honey than it needs", "thousands of years", "broke the bees’ home", "died"] }
  }
}, 5: {
  sau: {
    title: 'How the Dutch got back on their bikes',
    secs: {
      A: ["Visitors to the Netherlands often assume that the Dutch have always cycled everywhere. In fact, the bicycle nearly lost. In the 1950s and 1960s, as incomes rose, more and more families bought cars, and city planners welcomed them. Old buildings were pulled down to make way for wide roads, and squares were turned into car parks. By 1970 the share of journeys made by bicycle had fallen sharply."],
      B: ["The change had a cost. In 1971 more than three thousand people were killed by motor vehicles, over four hundred of them children. Angry parents blocked dangerous streets and demanded safe routes to school. Then, in 1973, a crisis in the Middle East made petrol scarce. For some weeks people were not allowed to drive on Sundays, and families walked and skated on the empty motorways."],
      C: ["Cities began to experiment. Tilburg and The Hague were the first to build separate cycle paths through their centres. Planners soon learned that one good path is not enough: people will leave the car at home only if the paths form a network that takes them all the way to their destination. Today more than a quarter of all trips in the country are made by bicycle, and at some stations there is more parking space for bicycles than for cars."]
    },
    groups: [{ t: 'sentence', limit: 'ONE WORD ONLY', questions: [
      { sec: 'A', q: 'More people could afford a car because their ______ had gone up.', a: 'incomes', kind: 'Danh từ số nhiều', hl: 'as incomes rose, more and more families bought cars', para: [['had gone up', 'rose'], ['more people', 'more and more families']], traps: [['journeys', 'số chuyến đi bằng xe đạp thì giảm']] },
      { sec: 'A', q: 'In many towns, ______ became places to leave cars.', a: 'squares', kind: 'Danh từ số nhiều', hl: 'squares were turned into car parks', para: [['became', 'were turned into'], ['places to leave cars', 'car parks']], traps: [['buildings', 'nhà cũ bị phá để làm đường, không thành chỗ đỗ xe']] },
      { sec: 'B', q: 'Parents wanted children to have less dangerous ______ to school.', a: 'routes', kind: 'Danh từ số nhiều', hl: 'Angry parents blocked dangerous streets and demanded safe routes to school', para: [['less dangerous', 'safe'], ['wanted', 'demanded']], traps: [['streets', 'streets là thứ họ chặn lại, không đi với “to school” trong bài']] },
      { sec: 'B', q: 'In 1973 driving was limited because ______ was in short supply.', a: 'petrol', kind: 'Danh từ không đếm được', hl: 'a crisis in the Middle East made petrol scarce', para: [['in short supply', 'scarce'], ['was limited', 'were not allowed to drive on Sundays']], traps: [['crisis', 'crisis là nguyên nhân, không phải thứ bị thiếu']] },
      { sec: 'C', q: 'People will leave their cars at home only if cycle paths form a ______ that reaches their destination.', a: 'network', kind: 'Danh từ số ít', hl: 'people will leave the car at home only if the paths form a network', para: [['reaches their destination', 'takes them all the way to their destination']], traps: [['destination', 'destination là nơi mạng lưới đưa người ta tới']] }] }],
    focus: { A: ["bicycle nearly lost", "1950s and 1960s", "incomes rose", "families bought cars", "city planners", "Old buildings", "pulled down", "wide roads", "squares", "car parks", "share of journeys", "fallen sharply"], B: ["1971", "killed by motor vehicles", "children", "Angry parents", "blocked dangerous streets", "safe routes to school", "1973", "crisis", "petrol", "not allowed to drive on Sundays", "empty motorways"], C: ["experiment", "Tilburg and The Hague", "separate cycle paths", "one good path is not enough", "leave the car at home", "network", "destination", "more than a quarter of all trips", "parking space"] }
  },

  kynhong: {
    title: 'Going up: a short history of the lift',
    secs: {
      A: ["In the early nineteenth century machines for lifting goods were common, but few people were willing to ride in one. Everybody knew what happened when a rope broke. In 1854 Elisha Otis found a dramatic answer to this fear. At an exhibition in New York he stood on a platform high above the crowd and had the only rope cut. The platform dropped a few centimetres and stopped, held by a safety brake that he had designed."],
      B: ["Until then, the best rooms in a building had been close to the street. Servants and poor students climbed to the top, where rents were low. The passenger lift turned this order upside down. Once nobody had to climb, guests began to ask for light, quiet and a view, and hotel owners discovered that they could charge more for the highest rooms than for any others."],
      C: ["The lift also changed the look of cities. Few people will climb more than five or six floors every day, so streets had long been lined with buildings of about the same height. With steel frames to hold them up and lifts to serve them, offices in Chicago and New York could rise to ten, then twenty, then fifty floors. Thousands of workers now fitted on a piece of land that had once held a few shops."],
      D: ["In tall buildings, people had to wait, and they complained. Faster motors were expensive and helped only a little. According to a well-known story, one manager simply had mirrors fixed beside the lift doors. The waiting time stayed the same, but the complaints almost stopped, because people were busy looking at themselves and at one another. What had annoyed them was boredom, not the minutes."],
      E: ["The next step may be to get rid of the rope altogether. In the highest towers the steel ropes become so heavy that they can hardly lift their own weight, and a single ride cannot be much longer than five hundred metres. A German company has tested cabins that are moved by magnets instead. They can travel sideways as well as up and down, and several of them can share the same shaft."]
    },
    groups: [{ t: 'headings', options: { i: 'A cheap answer to impatience', ii: 'The high cost of the first lifts', iii: 'Showing the public that it was safe', iv: 'Why some people still prefer the stairs', v: 'Removing a limit on height and direction', vi: 'How the top floor became the best floor', vii: 'More people on the same ground', viii: 'Complaints about life in tall buildings' }, questions: [
      { sec: 'A', a: 'iii', sum: 'Otis cho cắt dây trước đám đông để chứng minh thang máy an toàn.', hl: 'Elisha Otis found a dramatic answer to this fear', para: [['the public', 'the crowd'], ['safe', 'a safety brake']], traps: [['ii', 'đoạn nói về nỗi sợ, không nói về giá tiền']] },
      { sec: 'B', a: 'vi', sum: 'Nhờ thang máy, tầng cao từ chỗ rẻ nhất thành chỗ đắt nhất.', hl: 'The passenger lift turned this order upside down', para: [['the top floor', 'the highest rooms'], ['became', 'turned… upside down']], traps: [['iv', 'có nhắc tới việc leo cầu thang, nhưng không ai thích leo']] },
      { sec: 'C', a: 'vii', sum: 'Nhà cao hơn nên cùng một miếng đất chứa được nhiều người hơn.', hl: 'Thousands of workers now fitted on a piece of land that had once held a few shops', para: [['more people', 'thousands of workers'], ['the same ground', 'a piece of land']], traps: [['v', 'đoạn này cũng nói về độ cao, nhưng là khi mới có thang máy; hướng đi chỉ có ở đoạn E']] },
      { sec: 'D', a: 'i', sum: 'Gắn gương cạnh cửa làm người chờ hết chán, dù thời gian chờ không đổi.', hl: 'The waiting time stayed the same, but the complaints almost stopped', para: [['impatience', 'boredom'], ['cheap', 'simply had mirrors fixed']], traps: [['viii', 'lời phàn nàn chỉ mở đầu đoạn, ý chính là cách giải quyết']] },
      { sec: 'E', a: 'v', sum: 'Bỏ dây cáp thì thang lên cao hơn và đi ngang được.', hl: 'The next step may be to get rid of the rope altogether', para: [['removing', 'get rid of'], ['direction', 'sideways as well as up and down']], traps: [['iii', 'dây cáp cũng có ở đoạn A, nhưng ở đây vấn đề là sức nặng, không phải an toàn']] }] }],
    focus: { A: ["few people were willing to ride in one", "Elisha Otis found a dramatic answer to this fear"], B: ["the best rooms in a building had been close to the street", "The passenger lift turned this order upside down"], C: ["The lift also changed the look of cities", "Thousands of workers now fitted on a piece of land that had once held a few shops"], D: ["The waiting time stayed the same, but the complaints almost stopped", "What had annoyed them was boredom, not the minutes"], E: ["The next step may be to get rid of the rope altogether", "They can travel sideways as well as up and down"] }
  }
} };
