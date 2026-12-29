/* Sample readings for the ten question types, written by Claude for this game (not taken from any published test) and still to be checked by the teacher.
   Same shape as the raw packs described in readings.js, plus `secs` (the passage) and `tent` (the optional lesson before the side questions).
   Researchers and planners in "cao" are invented. */
window.SAMPLES = {
  nhen: {
    title: 'From bean to bar',
    secs: {
      A: ["Chocolate begins with a fruit that looks nothing like it. Cacao pods grow straight out of the trunk of the tree, and because they do not all ripen at the same time, they are still harvested by hand. Workers split each pod open to reach the seeds, which lie in a sweet white pulp."],
      B: ["The seeds are bitter at this stage, so flavour has to be developed. They are piled up in wooden boxes, covered with banana leaves and left for five to seven days. During this fermentation the pulp turns to liquid and drains away, the pile heats up, and the seeds become brown. They are then spread out in the sun until most of their moisture has gone, since damp beans would grow mould on the long journey to the factory."],
      C: ["At the factory the beans are roasted, and their thin shells crack and are blown away by fans. What remains is ground between heavy rollers into a thick paste. Early eating chocolate was rough on the tongue, until in 1879 a Swiss maker, Rodolphe Lindt, left a mixing machine running for far longer than usual. The slow stirring, now called conching, gave the chocolate a smooth texture, and it is still the step that separates expensive bars from cheap ones."]
    },
    groups: [{
      t: 'summary', limit: 'ONE WORD ONLY',
      board: { kind: 'flow', title: 'How chocolate is made', rows: ['Pods are picked by {1} because they ripen at different times.', 'Seeds are put in boxes under banana {2} for about a week.', 'Seeds are dried in the sun so that {3} does not form on the way.', 'Beans are roasted and {4} remove the shells.', 'Beans are ground, then stirred for a long time to make the chocolate {5}.'] },
      questions: [
        { sec: 'A', q: 'Pods are picked by ______ because they ripen at different times.', a: 'hand', kind: 'Danh từ', hl: 'they are still harvested by hand', para: [['picked', 'harvested'], ['ripen at different times', 'do not all ripen at the same time']], traps: [['workers', 'nghe hợp nghĩa, nhưng bài viết “Workers split each pod open”, là việc sau khi hái']] },
        { sec: 'B', q: 'Seeds are put in boxes under banana ______ for about a week.', a: 'leaves', kind: 'Danh từ số nhiều', hl: 'covered with banana leaves and left for five to seven days', para: [['under', 'covered with'], ['about a week', 'five to seven days']], traps: [['leaf', 'phải chép đúng dạng số nhiều trong bài']] },
        { sec: 'B', q: 'Seeds are dried in the sun so that ______ does not form on the way.', a: 'mould', kind: 'Danh từ không đếm được', hl: 'since damp beans would grow mould on the long journey to the factory', para: [['form', 'grow'], ['on the way', 'on the long journey']], traps: [['moisture', 'moisture là thứ cần làm bay đi, còn thứ mọc lên là mould']] },
        { sec: 'C', q: 'Beans are roasted and ______ remove the shells.', a: 'fans', kind: 'Danh từ số nhiều', hl: 'their thin shells crack and are blown away by fans', para: [['remove', 'blown away']], traps: [['rollers', 'rollers dùng để nghiền ở bước sau']] },
        { sec: 'C', q: 'Beans are ground, then stirred for a long time to make the chocolate ______.', a: 'smooth', kind: 'Tính từ', hl: 'The slow stirring, now called conching, gave the chocolate a smooth texture', para: [['stirred for a long time', 'the slow stirring']], traps: [['rough', 'rough là chocolate trước khi có bước này'], ['texture', 'là danh từ, sau “make the chocolate” cần tính từ']] }]
    }],
    quests: [
      { src: 'First the clay is mixed with water. Next it is shaped, and finally it is baked.', q: 'Clay + water → shaping → ______. Bước cuối là gì?', o: ['mixing', 'baking', 'drying'], a: 1, why: '“finally it is baked”: bước cuối là nung.' },
      { src: 'Olives are washed before they are crushed.', q: 'Bước nào xảy ra trước?', o: ['crushing', 'washing'], a: 1, why: '“before they are crushed”: rửa xong mới ép.' },
      { src: 'Rice needs far more water than wheat does.', q: 'Trong bảng “Crop | Water needed”, ô của rice nên ghi gì?', o: ['more', 'less'], a: 0, why: '“far more water than wheat”: lúa cần nhiều nước hơn.' },
      { src: 'The letters are sorted by machine and then loaded onto trains.', q: 'Letters are sorted → put on ______.', o: ['machine', 'trains', 'loaded'], a: 1, why: '“loaded onto” là “put on”, vật được đưa lên là trains.' },
      { src: 'Once the milk has cooled, salt is added.', q: 'Milk cools → ______ is added.', o: ['salt', 'milk', 'cooled'], a: 0, why: '“Once… has cooled” là bước trước, rồi mới thêm salt.' },
      { src: 'The hotel has forty rooms, two pools and a small library.', q: 'Notes: “Hotel: 40 rooms, 2 ______, 1 library”. Điền từ nào?', o: ['pool', 'pools', 'rooms'], a: 1, why: 'Sau “2” cần danh từ số nhiều, và chép đúng dạng trong bài.' },
      { src: 'Wool keeps people warm even when it is wet, whereas cotton does not.', q: 'Bảng “Material | Warm when wet?”: cột của cotton ghi gì?', o: ['yes', 'no'], a: 1, why: '“whereas cotton does not”: cotton thì ngược lại.' },
      { src: 'After the paint dries, a second layer is applied to protect the wood.', q: 'Paint dries → second ______ → wood is protected.', o: ['layer', 'wood', 'paint'], a: 0, why: 'Bài nói “a second layer is applied”.' }],
    tent: {
      eg: '[Tea]{1}: leaves picked → [dried for 12 hours]{3} → [______]{2} → packed',
      src: 'The leaves are [dried for about twelve hours]{3} [and then rolled]{4} before they are [packed]{3}.',
      steps: [{ h: 'Đọc tiêu đề', t: 'Tiêu đề cho biết đoạn cần tìm: ở đây là các bước làm trà.' }, { h: 'Đoán chỗ trống', t: 'Các bước khác đều là hành động, nên chỗ trống cũng là một hành động.' }, { h: 'Tìm hai bên chỗ trống', t: '“dried” và “packed” khoanh lại vùng cần đọc.' }, { h: 'Đọc trong vùng đó', t: '“and then rolled”: rolled nằm đúng giữa hai bước.' }]
    }
  },

  cu: {
    title: 'The house that catches the wind',
    secs: {
      A: ["In the desert city of Yazd, in Iran, summer afternoons often pass forty degrees. For centuries, long before electric cooling, people there built houses that cooled themselves. The most striking part rises above the roof: a tall square tower with narrow openings near the top, which face the wind and let it in. Inside, a thin brick wall divides the tower into two, so that fresh air sinks down one side while hot air escapes up the other."],
      B: ["The moving air first enters the main living room on the ground floor. Many of these rooms have a curved dome instead of a flat ceiling, with a small hole at its highest point where the warmest air can leave. Below the living room lies the basement, the coolest place in the house, where families kept food in large clay jars and slept on the hottest days."],
      C: ["The cleverest part cannot be seen from the street. Deep under the basement runs a channel that carries water from the distant mountains. Air that passes over this water loses its heat before it rises into the rooms, so that the lowest part of the system quietly cools everything above it. No motor is needed, and the only thing that has to be repaired from time to time is the brickwork."]
    },
    groups: [{
      t: 'diagram', limit: 'ONE WORD ONLY',
      board: { kind: 'parts', pic: 'diagram/windcatcher', title: 'A house with a wind tower', rows: [['Top of the tower', 'narrow {1} that face the wind'], ['Inside the tower', 'a brick {2} keeps fresh and hot air apart'], ['Roof of the living room', 'a {3} with a small hole'], ['Below the living room', 'the {4}, where food was stored'], ['Deepest level', 'a {5} that brings water from the mountains']] },
      questions: [
        { sec: 'A', pin: [150, 190, 325, 200], q: 'Top of the tower: narrow ______ that face the wind', a: 'openings', kind: 'Danh từ số nhiều', hl: 'a tall square tower with narrow openings near the top, which face the wind and let it in', para: [['top of the tower', 'near the top']], traps: [['opening', 'bài dùng số nhiều, và không có “a” phía trước']], spots: ['above the roof', 'near the top', 'Inside', 'tall square tower', 'narrow openings', 'thin brick wall', 'one side', 'the other'] },
        { sec: 'A', pin: [150, 500, 398, 520], q: 'Inside the tower: a brick ______ keeps fresh and hot air apart', a: 'wall', kind: 'Danh từ số ít', hl: 'Inside, a thin brick wall divides the tower into two', para: [['keeps… apart', 'divides… into two']], traps: [['tower', 'tower là vật bị chia, không phải vật dùng để chia']], spots: ['above the roof', 'near the top', 'Inside', 'tall square tower', 'narrow openings', 'thin brick wall', 'one side', 'the other'] },
        { sec: 'B', pin: [1360, 180, 985, 256], q: 'Roof of the living room: a ______ with a small hole', a: 'dome', kind: 'Danh từ số ít', hl: 'Many of these rooms have a curved dome instead of a flat ceiling, with a small hole at its highest point', para: [['roof', 'instead of a flat ceiling']], traps: [['ceiling', '“instead of a flat ceiling”: các phòng này không có trần phẳng']], spots: ['on the ground floor', 'main living room', 'curved dome', 'flat ceiling', 'small hole', 'at its highest point', 'Below the living room', 'basement', 'large clay jars'] },
        { sec: 'B', pin: [1375, 560, 1085, 715], q: 'Below the living room: the ______, where food was stored', a: 'basement', kind: 'Danh từ số ít', hl: 'Below the living room lies the basement, the coolest place in the house, where families kept food in large clay jars', para: [['stored', 'kept']], traps: [['jars', 'jars đựng thức ăn, nhưng chỗ trống là một nơi trong nhà']], spots: ['on the ground floor', 'main living room', 'curved dome', 'flat ceiling', 'small hole', 'at its highest point', 'Below the living room', 'basement', 'large clay jars'] },
        { sec: 'C', pin: [1420, 928, 1290, 928], q: 'Deepest level: a ______ that brings water from the mountains', a: 'channel', kind: 'Danh từ số ít', hl: 'Deep under the basement runs a channel that carries water from the distant mountains', para: [['deepest level', 'deep under the basement'], ['brings', 'carries']], traps: [['motor', 'bài nói không cần motor']], spots: ['Deep under the basement', 'channel', 'over this water', 'the lowest part of the system', 'above it'] }]
    }],
    quests: [
      { src: 'A ladder leans against the outer wall.', q: 'Cái thang ở đâu?', o: ['bên trong tường', 'bên ngoài tường'], a: 1, why: '“outer” là phía ngoài.' },
      { src: 'Above the engine sits a small fuel tank.', q: 'Trong hình, bộ phận nào nằm trên?', o: ['engine', 'fuel tank'], a: 1, why: '“Above the engine sits…”: fuel tank nằm phía trên.' },
      { src: 'Two wheels are attached to either end of the bar.', q: 'Bánh xe nằm ở đâu?', o: ['giữa thanh', 'hai đầu thanh'], a: 1, why: '“either end” là cả hai đầu.' },
      { src: 'The seed is surrounded by a hard shell.', q: 'Phần nào ở ngoài cùng?', o: ['shell', 'seed'], a: 0, why: '“surrounded by”: vỏ bọc quanh hạt.' },
      { src: 'Beneath the floor, a pipe carries hot water to the kitchen.', q: 'Label: ______ under the floor.', o: ['kitchen', 'pipe', 'water'], a: 1, why: '“Beneath the floor” là “under the floor”, vật nằm ở đó là pipe.' },
      { src: 'The handle is fixed to the left-hand side of the box.', q: 'Label ở bên trái chiếc hộp là gì?', o: ['handle', 'box', 'side'], a: 0, why: '“fixed to the left-hand side”: tay cầm gắn bên trái.' },
      { src: 'Water flows down the slope and into a round pool at the bottom.', q: 'Vật nằm thấp nhất là gì?', o: ['slope', 'pool'], a: 1, why: '“at the bottom” đi với pool.' },
      { src: 'Between the two towers hangs a narrow bridge.', q: 'Label ở giữa hình là gì?', o: ['towers', 'bridge'], a: 1, why: '“Between the two towers”: cây cầu nằm giữa.' }],
    tent: {
      eg: 'Old lamp: glass cover at the [top]{1}, [______]{2} [in the base]{1}',
      src: 'The lamp has a glass cover [above]{3} the flame, while the [oil]{4} [is kept in the base]{3}.',
      steps: [{ h: 'Nhìn toàn hình', t: 'Xem hình vẽ cái gì và chỗ trống nằm ở phần nào: ở đây là phần đế.' }, { h: 'Đoán loại từ', t: 'Nhãn trong hình gần như luôn là danh từ.' }, { h: 'Tìm từ chỉ vị trí', t: 'above, below, inside, at the base: những từ này dẫn tới đúng bộ phận.' }, { h: 'Gắp tên bộ phận', t: 'Thứ nằm ở “the base” là oil.' }]
    }
  },

  qua: {
    title: 'A bank for seeds',
    secs: {
      A: ["On a Norwegian island about 1,300 kilometres from the North Pole, a narrow concrete door stands out of the snow. Behind it, a tunnel leads more than 100 metres into the mountain, to three cold rooms full of seeds. This is the Svalbard Global Seed Vault, which opened in 2008. Its job is to keep copies of the seeds that are stored in other collections around the world, in case those collections are lost."],
      B: ["The seeds are kept at minus 18 degrees Celsius. Machines provide this temperature, but the frozen ground around the rooms would keep the seeds cold for a long time even if the electricity failed. The seeds arrive dried and sealed in foil packets, which are placed in boxes. Norway owns the building, but it does not own what is inside: only the organisation that sent a box may open it."],
      C: ["The first request to take seeds back came sooner than anyone had hoped. In 2015, researchers whose own collection was in Syria could no longer work there because of the war. They asked for some of their boxes, planted the seeds in Lebanon and Morocco, and two years later were able to send fresh ones back to the vault."]
    },
    groups: [{
      t: 'short', limit: 'NO MORE THAN TWO WORDS AND/OR A NUMBER',
      questions: [
        { sec: 'A', q: 'In which year did the vault open?', a: '2008', want: 'một năm', spots: ['2008'], hl: 'This is the Svalbard Global Seed Vault, which opened in 2008', para: [['in which year', 'in 2008']], traps: [['2015', 'là năm có người xin rút hạt lần đầu, ở đoạn C']] },
        { sec: 'B', q: 'What would keep the seeds cold if there was no power?', a: 'frozen ground', want: 'một vật', spots: ['Machines', 'frozen ground', 'foil packets', 'boxes'], hl: 'the frozen ground around the rooms would keep the seeds cold for a long time even if the electricity failed', para: [['there was no power', 'the electricity failed']], traps: [['machines', 'máy cần điện, nên không phải đáp án']] },
        { sec: 'B', q: 'What are the seeds sealed in before they are put in boxes?', a: 'foil packets', want: 'một vật', spots: ['Machines', 'frozen ground', 'foil packets', 'boxes'], hl: 'The seeds arrive dried and sealed in foil packets, which are placed in boxes', para: [['put', 'placed']], traps: [['foil', 'thiếu ý chính: hạt nằm trong packets']] },
        { sec: 'B', q: 'Which country owns the building?', a: 'Norway', want: 'tên một nước', spots: ['Norway'], hl: 'Norway owns the building, but it does not own what is inside', para: [['which country', 'Norway']], traps: [['Svalbard', 'là tên quần đảo, không phải tên nước']] },
        { sec: 'C', q: 'What stopped the researchers from working in Syria?', a: 'war', also: ['the war'], want: 'một nguyên nhân', spots: ['because of the war'], hl: 'could no longer work there because of the war', para: [['stopped… from working', 'could no longer work']], traps: [['Lebanon', 'là nơi họ trồng lại hạt']] }]
    }],
    quests: [
      { src: 'How far is the station from the school?', q: 'Cần tìm loại thông tin nào?', o: ['một nơi', 'một khoảng cách', 'một người'], a: 1, why: '“How far” hỏi khoảng cách.' },
      { src: 'Who paid for the new roof?', q: 'Cần tìm loại thông tin nào?', o: ['một người hoặc tổ chức', 'một số tiền', 'một ngày'], a: 0, why: '“Who” hỏi người, không hỏi số tiền.' },
      { src: 'Dr Lane planted 40 trees in March and watered them every evening.', q: 'How many trees were planted?', o: ['March', '40', 'every evening'], a: 1, why: '“How many” cần một con số.' },
      { src: 'The seeds were carried across the sea by birds.', q: 'What carried the seeds?', o: ['the sea', 'birds'], a: 1, why: '“carried… by birds”: chim mang hạt đi.' },
      { src: 'The path was closed because a bridge had fallen.', q: 'Why was the path closed?', o: ['a fallen bridge', 'the path', 'a long winter'], a: 0, why: '“Why” cần lý do, nằm sau “because”.' },
      { src: 'Farmers store the grain in tall stone towers.', q: 'Where is the grain kept? (NO MORE THAN THREE WORDS)', o: ['in tall stone towers', 'tall stone towers', 'by farmers'], a: 1, why: '“in tall stone towers” là bốn từ, vượt giới hạn.' },
      { src: 'The market opens at six and is busiest around nine.', q: 'When is the market most crowded?', o: ['six', 'nine'], a: 1, why: '“busiest” là “most crowded”.' },
      { src: 'What material is the door made of?', q: 'Cần tìm loại thông tin nào?', o: ['một màu', 'một chất liệu', 'một kích thước'], a: 1, why: '“material” là chất liệu.' }],
    tent: {
      eg: '[Where]{1} did the [climbers]{2} [sleep]{2} on the first night?',
      src: 'After a slow start, the climbers [spent their first night]{3} [in a stone hut]{4} below the glacier.',
      steps: [{ h: 'Đọc từ hỏi', t: 'Where: đáp án phải là một nơi.' }, { h: 'Gạch từ khoá', t: 'climbers và sleep, on the first night.' }, { h: 'Tìm chỗ nói cùng ý', t: '“sleep on the first night” trong bài là “spent their first night”.' }, { h: 'Chép vừa đủ', t: 'a stone hut. Chỉ chép phần trả lời, đúng giới hạn từ.' }]
    }
  },

  coc: {
    title: 'Sleeping on the move',
    secs: {
      A: ["For humans, sleep means lying still with both eyes closed. Many animals cannot afford that. A dolphin has to swim up to the surface to breathe, so only one half of its brain sleeps at a time. The other half stays awake to control breathing and to watch for danger, and the eye connected to it remains open."],
      B: ["Ducks use a similar trick when they rest in a line. Scientists filmed groups of sleeping mallards and found that birds in the middle usually closed both eyes. Birds at the ends of the line often kept one eye open, and it was generally the eye facing away from the group, the direction from which an enemy was likely to come."],
      C: ["The frigatebird, which can stay in the air over the ocean for weeks, was long suspected of sleeping in flight. In 2016 researchers proved it by fixing small recorders to the heads of fifteen birds. The birds did sleep while flying, mostly after dark, but for only about 42 minutes a day. Back on land, the same birds slept for more than twelve hours a day. How they manage with so little rest at sea is still not understood."]
    },
    groups: [{
      t: 'tfng', yn: false,
      questions: [
        { sec: 'A', q: 'A sleeping dolphin has one eye open.', a: 'TRUE', why: '“the eye connected to it remains open”: một mắt vẫn mở. Hai câu cùng ý.', hl: 'the eye connected to it remains open', para: [['has one eye open', 'the eye… remains open']], traps: [['NOT GIVEN', 'bài có nói rõ ở cuối đoạn']] },
        { sec: 'A', q: 'Dolphins sleep for longer than humans do.', a: 'NOT GIVEN', why: 'Bài so sánh cách ngủ của người và cá heo, không nói ai ngủ lâu hơn.', hl: 'only one half of its brain sleeps at a time', para: [['sleep', 'sleeps']], traps: [['FALSE', 'không có câu nào nói ngược lại, chỉ là không nhắc tới thời gian ngủ']] },
        { sec: 'B', q: 'Ducks in the middle of a line were more likely to keep an eye open.', a: 'FALSE', why: 'Bài nói ngược lại: con ở giữa thường nhắm cả hai mắt, con ở hai đầu mới mở một mắt.', hl: 'birds in the middle usually closed both eyes', para: [['ducks', 'mallards']], traps: [['TRUE', 'từ khoá giống hệt, nhưng “closed both eyes” trái với “keep an eye open”']] },
        { sec: 'C', q: 'Frigatebirds sleep mainly at night when they are over the sea.', a: 'TRUE', why: '“mostly after dark” là “mainly at night”.', hl: 'The birds did sleep while flying, mostly after dark', para: [['mainly', 'mostly'], ['at night', 'after dark']], traps: [['NOT GIVEN', '“night” không xuất hiện, nhưng “after dark” cùng nghĩa']] },
        { sec: 'C', q: 'Scientists now know how frigatebirds manage to live on little sleep.', a: 'FALSE', why: '“still not understood”: đến giờ vẫn chưa hiểu, trái với “now know”.', hl: 'How they manage with so little rest at sea is still not understood', para: [['little sleep', 'so little rest']], traps: [['TRUE', 'chỉ đọc “researchers proved it” là chưa đủ: họ chứng minh chim có ngủ khi bay, chưa biết vì sao chịu được']] }]
    }],
    quests: [
      { src: 'The shop is open every day except Monday.', q: 'You can shop there on Monday.', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 1, why: '“except Monday”: thứ Hai đóng cửa.' },
      { src: 'Mia plays the piano and the violin.', q: 'Mia prefers the piano to the violin.', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 2, why: 'Bài nói Mia chơi cả hai, không nói thích cái nào hơn.' },
      { src: 'Most of the lake freezes in January.', q: 'The whole lake freezes in January.', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 1, why: '“Most” không phải “the whole”.' },
      { src: 'The new bus is cheaper than the train.', q: 'The train costs more than the new bus.', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 0, why: 'Hai câu cùng một so sánh, chỉ đổi chiều.' },
      { src: 'Some of the paintings may have been stolen.', q: 'It is certain that paintings were stolen.', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 1, why: '“may have been” chỉ là khả năng, trái với “certain”.' },
      { src: 'The school built a garden in 2019.', q: 'The garden was expensive to build.', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 2, why: 'Bài không nói gì về giá tiền.' },
      { src: 'Few people knew about the beach until the film was made.', q: 'The film made the beach better known.', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 0, why: 'Trước phim ít người biết, sau phim nhiều người biết hơn.' },
      { src: 'All visitors must leave their bags at the door.', q: 'Visitors can choose to keep their bags with them.', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 1, why: '“must” là bắt buộc, trái với “can choose”.' }],
    tent: {
      eg: '[All]{1} the students [walk]{1} to school.',
      src: '[Most]{3} of the students [walk]{2} to school, although it is more than two kilometres away.',
      steps: [{ h: 'Tách từng ý của câu hỏi', t: 'Có hai ý: tất cả học sinh, và đi bộ.' }, { h: 'Tìm câu cùng chủ đề', t: '“walk to school” có trong bài, đọc kỹ cả câu.' }, { h: 'So từng ý', t: 'walk thì khớp. “All” và “Most” thì không.' }, { h: 'Kết luận', t: 'Một ý bị nói ngược là FALSE. Nếu một ý không hề được nhắc tới thì là NOT GIVEN.' }]
    }
  },

  cao: {
    title: 'Three ideas for a quieter city',
    secs: {
      A: ["City noise is more than a small annoyance: people who live beside busy roads sleep worse and find it harder to concentrate. When the port town of Marlow Bay asked for advice, three planners gave very different answers. Ines Duarte began with the roads. She argued that most traffic noise comes from tyres, not engines, so electric cars alone would change little. Her advice was to lay a softer road surface and to lower the speed limit at night."],
      B: ["Tomas Lindqvist paid more attention to what people hear than to how loud it is. In his view, a fountain or a row of trees full of birds can hide the sound of cars, even though it adds sound of its own. He pointed to a small square in his home town, where visitors described the place as peaceful after a waterfall was built, although the measured noise had gone up."],
      C: ["Grace Okoro thought that both plans forgot the people who were already suffering. New roads and squares take years, she said, while better windows can be fitted in a week. She wanted the town to pay for them, starting with homes near the port, where rents are lowest. The council has since combined the three ideas, but it has spent most of its first budget on windows."]
    },
    groups: [
      { t: 'features', options: { A: 'Ines Duarte', B: 'Tomas Lindqvist', C: 'Grace Okoro' },
        questions: [
          { sec: 'A', q: 'Changing to electric vehicles will not solve the problem.', a: 'A', spots: ['Ines Duarte', 'She argued', 'Her advice'], hl: 'most traffic noise comes from tyres, not engines, so electric cars alone would change little', para: [['will not solve', 'would change little'], ['vehicles', 'cars']], traps: [['B', 'Lindqvist có nhắc tới tiếng xe, nhưng không nói về xe điện']] },
          { sec: 'B', q: 'Adding a pleasant sound can make a place feel calmer.', a: 'B', spots: ['Tomas Lindqvist', 'In his view', 'He pointed to', 'his home town'], hl: 'a fountain or a row of trees full of birds can hide the sound of cars, even though it adds sound of its own', para: [['pleasant sound', 'a fountain or… birds'], ['calmer', 'peaceful']], traps: [['A', 'Duarte muốn giảm tiếng ồn, không thêm âm thanh']] },
          { sec: 'C', q: 'Help should reach people quickly.', a: 'C', spots: ['Grace Okoro', 'she said', 'She wanted'], hl: 'New roads and squares take years, she said, while better windows can be fitted in a week', para: [['quickly', 'in a week']], traps: [['A', 'đường mới mất nhiều năm, đúng điều Okoro phản đối']] },
          { sec: 'C', q: 'Poorer areas should be dealt with first.', a: 'C', spots: ['Grace Okoro', 'she said', 'She wanted'], hl: 'starting with homes near the port, where rents are lowest', para: [['poorer areas', 'where rents are lowest'], ['first', 'starting with']], traps: [['B', 'Lindqvist không nói nơi nào cần làm trước']] }] },
      { t: 'features', info: true,
        questions: [
          { sec: 'A', q: 'Which paragraph mentions the effects of noise on people’s health and work?', a: 'A', hl: 'people who live beside busy roads sleep worse and find it harder to concentrate', para: [['effects on health', 'sleep worse'], ['work', 'harder to concentrate']], traps: [['C', 'đoạn C có “people who were already suffering”, nhưng không nói ảnh hưởng gì']] },
          { sec: 'B', q: 'Which paragraph gives an example of a place that became louder but seemed quieter?', a: 'B', hl: 'visitors described the place as peaceful after a waterfall was built, although the measured noise had gone up', para: [['became louder', 'the measured noise had gone up'], ['seemed quieter', 'described the place as peaceful']], traps: [['A', 'đoạn A chỉ nêu lời khuyên, không có ví dụ về một nơi']] }] }],
    quests: [
      { src: 'Lee thinks homework is useful. Park believes it only tires children.', q: 'Ai phản đối bài tập về nhà?', o: ['Lee', 'Park'], a: 1, why: '“only tires children” là ý chê.' },
      { src: 'According to Novak, whales sing to find each other in dark water.', q: 'Whales use sound to locate other whales. Ý này của ai?', o: ['Novak', 'không rõ'], a: 0, why: '“According to Novak”, và “find each other” là “locate other whales”.' },
      { src: 'Rossi built the first model, but it was Chen who made it fly.', q: 'Ai làm cho mô hình bay được?', o: ['Rossi', 'Chen'], a: 1, why: '“it was Chen who made it fly”.' },
      { src: 'Unlike Adams, Bell doubts that the map is real.', q: 'Ai tin tấm bản đồ là thật?', o: ['Adams', 'Bell'], a: 0, why: '“Unlike Adams, Bell doubts”: Bell nghi ngờ, Adams thì tin.' },
      { src: 'Khan studied the bones. She later wrote that the animal had been ill.', q: 'Từ “She” chỉ ai?', o: ['the animal', 'Khan'], a: 1, why: 'Đại từ thay cho tên: phải theo cả she, he, her, his.' },
      { src: 'A: Prices rose. B: For example, one baker in Hanoi doubled her prices in a month.', q: 'Đoạn nào có “an example of a price increase”?', o: ['A', 'B'], a: 1, why: 'Đoạn B nêu một trường hợp cụ thể.' },
      { src: 'Both Silva and Moor praise the design, though Moor finds it too expensive.', q: 'Ai lo về giá?', o: ['Silva', 'Moor', 'cả hai'], a: 1, why: '“though Moor finds it too expensive”.' },
      { src: 'Dr Hale’s team warned that the river could dry up by 2050.', q: 'A prediction about the future. Ý này của ai?', o: ['Dr Hale’s team', 'không ai'], a: 0, why: '“could dry up by 2050” là một dự đoán.' }],
    tent: {
      eg: 'Rain is [good for sales]{1}.   [A Ortiz   B Webb]{2}',
      src: '[Ortiz]{2} says shoppers stay at home in the rain. [Webb]{2} disagrees: [wet days bring people into the shops]{4}.',
      steps: [{ h: 'Đọc ý trước', t: 'Gạch phần chính của ý: mưa có lợi cho bán hàng.' }, { h: 'Tìm các tên trong bài', t: 'Tên viết hoa nên rất dễ thấy. Khoanh cả he, she, his, her.' }, { h: 'Đọc quanh từng tên', t: 'Đọc hết phần nói về Ortiz, rồi tới Webb.' }, { h: 'Khớp ý, không khớp từ', t: '“bring people into the shops” là “good for sales”: chọn B.' }]
    }
  },

  ran: {
    title: 'The ship that sank on its first day',
    secs: {
      A: ["On 10 August 1628 crowds gathered in Stockholm to watch the Vasa, the most powerful warship in Sweden, leave on its first voyage. It had sailed little more than a kilometre when a gust of wind pushed it onto its side. Water rushed in through the open gun ports, and the ship went down in full view of the city."],
      B: ["The Vasa carried two decks of heavy guns, and there was too much weight high up and too little below. The danger had been noticed. Shortly before the voyage, thirty men ran from side to side across the deck as a test, and it was stopped because the ship rocked so badly that people feared it would turn over. However, the king was impatient and abroad, and nobody dared to tell him."],
      C: ["The ship lay on the sea bed for 333 years. The water of the Baltic contains little salt, so the shipworm that eats wood in other seas cannot live there, and the Vasa was still almost complete when it was raised in 1961. To stop the wood from cracking as it dried, workers sprayed it with a kind of wax for seventeen years. The ship that failed on its first day is now one of the most visited museum pieces in Scandinavia."]
    },
    groups: [{
      t: 'endings',
      options: { A: 'because it had been built with too much weight at the top.', B: 'to be sprayed for many years.', C: 'because the water was not very salty.', D: 'when strong wind made it lean over.', E: 'that the ship was dangerous.', F: 'because the guns had been stolen.', G: 'to sail as far as Germany.' },
      questions: [
        { sec: 'A', q: 'The Vasa began to take in water', a: 'D', cut: ['B', 'E', 'G'], hl: 'a gust of wind pushed it onto its side. Water rushed in through the open gun ports', para: [['take in water', 'water rushed in'], ['lean over', 'pushed it onto its side']], traps: [['A', 'đúng ngữ pháp, nhưng nước tràn vào lúc gió đẩy tàu nghiêng; thừa trọng lượng ở trên là nguyên nhân của câu sau'], ['C', 'nước ít muối giúp giữ gỗ, không làm tàu chìm']] },
        { sec: 'B', q: 'The ship was unstable', a: 'A', cut: ['B', 'E', 'G'], hl: 'there was too much weight high up and too little below', para: [['at the top', 'high up'], ['unstable', 'rocked so badly']], traps: [['F', 'bài nói súng quá nặng, không nói súng bị lấy cắp']] },
        { sec: 'B', q: 'Nobody was brave enough to tell the king', a: 'E', cut: ['B', 'G'], hl: 'the king was impatient and abroad, and nobody dared to tell him', para: [['was brave enough', 'dared']], traps: [['A', 'đúng ngữ pháp nhưng sai nghĩa: đó là lý do tàu mất thăng bằng, không phải lý do không ai dám nói']] },
        { sec: 'C', q: 'The wood survived so well on the sea bed', a: 'C', cut: ['E', 'G'], hl: 'The water of the Baltic contains little salt, so the shipworm that eats wood in other seas cannot live there', para: [['not very salty', 'contains little salt']], traps: [['B', 'việc phun chỉ bắt đầu sau khi tàu được kéo lên']] },
        { sec: 'C', q: 'After it was raised, the ship had', a: 'B', cut: ['A', 'C', 'D', 'E', 'F'], hl: 'workers sprayed it with a kind of wax for seventeen years', para: [['many years', 'seventeen years']], traps: [['G', 'đúng ngữ pháp, nhưng bài không nói tàu đi Đức']] }]
    }],
    quests: [
      { src: 'She decided ______', q: 'Đuôi nào đúng ngữ pháp?', o: ['to leave early.', 'leaving early.'], a: 0, why: '“decide” đi với “to”.' },
      { src: 'The reason for the delay was ______', q: 'Đuôi nào đúng ngữ pháp?', o: ['because heavily snow.', 'heavy snow on the road.'], a: 1, why: 'Sau “was” cần một cụm danh từ.' },
      { src: 'Plants need light. Without it, they cannot make food.', q: 'Plants die in the dark ______', o: ['because they cannot make food.', 'so that they grow.'], a: 0, why: 'Bài nói không có ánh sáng thì cây không tạo được thức ăn.' },
      { src: 'The team was praised for ______', q: 'Đuôi nào đúng ngữ pháp?', o: ['finish on time.', 'finishing on time.'], a: 1, why: 'Sau giới từ “for” dùng V-ing.' },
      { src: 'The road was closed, so visitors arrived by boat.', q: 'Visitors came by boat ______', o: ['since the road was shut.', 'although the road was shut.'], a: 0, why: 'Đường đóng là lý do, nên dùng “since”.' },
      { src: 'Cats sleep a lot, which saves energy for hunting.', q: 'By sleeping a lot, cats ______', o: ['save energy to hunt.', 'to save energy.'], a: 0, why: 'Sau chủ ngữ “cats” cần động từ chia thì.' },
      { src: 'The bridge is safe, but it looks old.', q: 'The bridge looks old ______', o: ['because it is unsafe.', 'even though it is safe.'], a: 1, why: '“but” là ý trái nhau, giống “even though”.' },
      { src: 'Engineers were surprised ______', q: 'Đuôi nào đúng ngữ pháp?', o: ['that the wall had survived.', 'of survive the wall.'], a: 0, why: '“surprised that” + một mệnh đề đầy đủ.' }],
    tent: {
      eg: '[The farmers stopped]{1} …   A [using the well.]{4}   B ~to the well was dry.~{2}   C [growing rice.]{2}',
      src: 'When the [well turned salty]{3}, [the farmers no longer took water from it]{4}, but they went on growing rice.',
      steps: [{ h: 'Đọc đầu câu', t: 'Xem ai làm gì, rồi tự đoán phần còn lại.' }, { h: 'Bỏ đuôi sai ngữ pháp', t: 'Sau “stopped” cần V-ing, nên bỏ B.' }, { h: 'Tìm chỗ trong bài', t: 'farmers và well dẫn tới câu này.' }, { h: 'So nghĩa', t: 'Họ vẫn trồng lúa nên C sai. “no longer took water” là “stopped using”: chọn A.' }]
    }
  },

  muc: {
    title: 'The jam problem',
    secs: {
      A: ["In 2000 two psychologists, Sheena Iyengar and Mark Lepper, set up a tasting table in a Californian food shop. On some days it offered 24 kinds of jam and on others only six. The large table drew more people: 60 per cent of passing customers stopped, compared with 40 per cent at the small one. But the picture changed at the till. Of those who had stopped at the small table, 30 per cent went on to buy a jar. At the large table it was just 3 per cent."],
      B: ["The study became famous because it seemed to explain a feeling that many people know. Comparing two dozen options is tiring, and whatever we pick, we can easily imagine that another would have been better. Some companies took the lesson to heart and cut the number of products on their shelves."],
      C: ["Later work has made the story less simple. When a group of researchers put together fifty similar experiments in 2010, they found that, on average, a larger choice made almost no difference: in some studies people bought less, in others more. What matters, it seems, is whether shoppers already know what they like. Someone who wants strawberry jam is not troubled by the other 23 jars. Choice is hard mainly for those who arrive without a preference."]
    },
    groups: [{
      t: 'mcq',
      questions: [
        { sec: 'A', q: 'What happened when the table offered more kinds of jam?', o: { A: 'Fewer people came to look.', B: 'More people stopped, but fewer bought.', C: 'People bought several jars.', D: 'Customers complained about the prices.' }, a: 'B', cut: ['C', 'D'], hl: ['The large table drew more people', 'At the large table it was just 3 per cent'], para: [['more people stopped', 'drew more people'], ['fewer bought', 'just 3 per cent']], traps: [['A', 'ngược lại: 60% dừng ở bàn lớn, bàn nhỏ chỉ 40%']] },
        { sec: 'B', q: 'According to the writer, why did the study become well known?', o: { A: 'Its results matched people’s own experience.', B: 'It was carried out in a famous shop.', C: 'It helped companies to sell more jam.', D: 'It was the first study of shopping.' }, a: 'A', cut: ['B', 'D'], hl: 'it seemed to explain a feeling that many people know', para: [['well known', 'famous'], ['people’s own experience', 'a feeling that many people know']], traps: [['C', 'công ty có làm theo, nhưng bài không nói họ bán được nhiều hơn']] },
        { sec: 'B', q: 'How did some companies react to the study?', o: { A: 'They repeated it in their own shops.', B: 'They lowered their prices.', C: 'They added new products.', D: 'They offered fewer products.' }, a: 'D', cut: ['A', 'B'], hl: 'cut the number of products on their shelves', para: [['offered fewer', 'cut the number of']], traps: [['C', 'ngược lại với “cut the number”']] },
        { sec: 'C', q: 'What did the researchers find in 2010?', o: { A: 'The first study contained false numbers.', B: 'More choice always leads to more sales.', C: 'The effect of more choice was close to zero on average.', D: 'People prefer shops with fewer products.' }, a: 'C', cut: ['A', 'D'], hl: 'on average, a larger choice made almost no difference', para: [['close to zero', 'almost no difference']], traps: [['B', '“always” quá mạnh: có nghiên cứu mua nhiều hơn, có nghiên cứu mua ít hơn']] },
        { sec: 'C', q: 'Who is most likely to find a large choice difficult?', o: { A: 'People who dislike jam', B: 'People who shop every day', C: 'People who always buy the same thing', D: 'People who have not decided what they want' }, a: 'D', cut: ['A', 'B'], hl: 'Choice is hard mainly for those who arrive without a preference', para: [['difficult', 'hard'], ['have not decided what they want', 'without a preference']], traps: [['C', 'người đã biết mình thích gì thì “not troubled”']] }]
    }],
    quests: [
      { src: 'The hotel is far from the beach, but its rooms are the cheapest in town.', q: 'Why might people choose the hotel?', o: ['It is near the beach.', 'It costs less.', 'It is new.'], a: 1, why: '“cheapest” là lý do. “near the beach” trái với bài.' },
      { src: 'Tom passed the test, although he had hardly studied.', q: 'What is surprising about Tom?', o: ['He passed without much work.', 'He failed the test.', 'He studied all night.'], a: 0, why: '“although he had hardly studied”: học rất ít mà vẫn đỗ.' },
      { src: 'Some doctors recommend the diet, but there is little proof that it works.', q: 'The writer thinks the diet is', o: ['proved to work.', 'not yet proved.', 'dangerous.'], a: 1, why: '“little proof”: chưa đủ bằng chứng. Bài không nói nguy hiểm.' },
      { src: 'Sales of paper books fell for years before rising again in 2015.', q: 'What happened in 2015?', o: ['Sales went up.', 'Sales stopped.', 'Books became cheaper.'], a: 0, why: '“rising again” là tăng trở lại.' },
      { src: 'The park was built to protect birds. Today most visitors come to run.', q: 'What was the park’s first purpose?', o: ['running', 'protecting wildlife', 'attracting visitors'], a: 1, why: '“was built to protect birds”. Chạy bộ là chuyện bây giờ.' },
      { src: 'Every student in the class owns a phone, yet only two use it for study.', q: 'Câu nào đúng với bài?', o: ['Most students study on their phones.', 'Few students study on their phones.'], a: 1, why: '“only two” là rất ít.' },
      { src: 'The film was praised abroad but ignored at home.', q: 'Where was the film a success?', o: ['in its own country', 'in other countries', 'everywhere'], a: 1, why: '“praised abroad”: thành công ở nước ngoài.' },
      { src: 'Ants may look busy, but in one study nearly half of them did nothing at all.', q: 'What did the study show?', o: ['All ants work hard.', 'Ants never rest.', 'Many ants were inactive.'], a: 2, why: '“did nothing at all” là “inactive”.' }],
    tent: {
      eg: '[Why]{1} did the café move?   A ~It was too small.~{4}   B [The rent went up.]{3}   C ~The owner was ill.~{4}',
      src: 'The café was small, but customers liked that. It moved [when the owner could no longer pay the higher rent]{2}.',
      steps: [{ h: 'Đọc câu hỏi, che lựa chọn', t: 'Hỏi lý do quán chuyển đi. Khoan đọc A, B, C.' }, { h: 'Tự tìm câu trả lời', t: 'Tìm “moved” trong bài rồi đọc lý do.' }, { h: 'Mở lựa chọn, tìm ý giống', t: '“higher rent” là “the rent went up”.' }, { h: 'Loại những câu còn lại', t: 'A có từ giống bài nhưng không phải lý do. C không được nhắc tới.' }]
    }
  },

  bachtuoc: {
    title: 'Four days at work, three at home',
    secs: {
      A: ["In 2022, sixty-one British organisations took part in the largest test so far of a four-day week. Their 2,900 workers kept their full salary but worked about 20 per cent fewer hours. Each organisation could choose its own system: some closed every Friday, while others let teams take different days off so that customers could still reach someone."],
      B: ["The results surprised many managers. During the six months the companies’ income stayed about the same. Workers took far fewer days of sick leave, and the number who left their jobs fell by more than half. Parents, in particular, reported that it was easier to combine work with looking after children. When the test ended, fifty-six of the sixty-one organisations decided to carry on."],
      C: ["The idea is not free of problems. In some companies the same work was simply pressed into fewer hours, and staff described their days as more intense. It is also hard to copy in places such as hospitals, where someone must be present day and night and extra staff would have to be paid. Critics add that the companies had volunteered, so they were probably the ones most likely to succeed."]
    },
    groups: [{
      t: 'multi',
      questions: [
        { sec: ['A'], q: 'Which TWO statements about the test are correct?', o: { A: 'Workers were paid the same as before.', B: 'Every company closed on Fridays.', C: 'Companies could organise the free day in their own way.', D: 'It lasted for a full year.', E: 'It was the first test of its kind.' }, a: 'A,C', each: { A: 'Pay did not change.', B: 'All companies closed on Friday.', C: 'Each company chose its own system.', D: 'The test took twelve months.', E: 'Nobody had tested this before.' }, hl: ['kept their full salary', 'Each organisation could choose its own system'], para: [['were paid the same', 'kept their full salary'], ['in their own way', 'its own system']], traps: [['B', '“some closed every Friday”: chỉ một số'], ['E', 'bài nói “the largest”, không nói “the first”']] },
        { sec: ['B'], q: 'Which TWO results of the test are mentioned?', o: { A: 'Companies earned much more money.', B: 'Fewer people gave up their jobs.', C: 'Managers worked longer hours.', D: 'Workers were ill less often.', E: 'More parents applied for jobs.' }, a: 'B,D', each: { A: 'Income rose a lot.', B: 'The number of people leaving fell.', C: 'Managers’ hours went up.', D: 'Workers took less sick leave.', E: 'The number of parents applying rose.' }, hl: ['Workers took far fewer days of sick leave', 'the number who left their jobs fell by more than half'], para: [['gave up their jobs', 'left their jobs'], ['ill less often', 'fewer days of sick leave']], traps: [['A', 'thu nhập “stayed about the same”'], ['E', 'bài có nhắc tới parents, nhưng không nói về xin việc']] },
        { sec: ['B'], q: 'Which TWO facts show that people were happy with the test?', o: { A: 'Most organisations continued with it.', B: 'Customers asked for longer hours.', C: 'Family life became easier for parents.', D: 'Workers were given a bonus.', E: 'More companies joined during the test.' }, a: 'A,C', each: { A: 'More than half of the organisations went on.', B: 'Customers wanted longer opening hours.', C: 'Parents found it easier to care for children.', D: 'Workers received extra money.', E: 'The number of companies grew.' }, hl: ['it was easier to combine work with looking after children', 'fifty-six of the sixty-one organisations decided to carry on'], para: [['continued', 'decided to carry on'], ['family life', 'looking after children']], traps: [['D', 'bài chỉ nói giữ nguyên lương, không nói có thưởng']] },
        { sec: ['C'], q: 'Which TWO problems does the writer mention?', o: { A: 'Workers became bored on their free day.', B: 'Some working days became more stressful.', C: 'Customers were unable to reach anyone.', D: 'Some workplaces would need more staff.', E: 'Salaries had to be cut.' }, a: 'B,D', each: { A: 'Workers were bored at home.', B: 'Days at work became harder.', C: 'Nobody answered customers.', D: 'Places like hospitals must pay extra staff.', E: 'Pay went down.' }, hl: ['staff described their days as more intense', 'extra staff would have to be paid'], para: [['more stressful', 'more intense'], ['need more staff', 'extra staff would have to be paid']], traps: [['C', 'đoạn A nói ngược lại: các đội nghỉ lệch ngày để khách vẫn gặp được người']] }]
    }],
    quests: [
      { src: 'The flat is bright and quiet, but it is a long way from the shops.', q: 'Câu nào ĐÚNG với bài?', o: ['The flat is noisy.', 'The flat gets a lot of light.', 'The shops are close.'], a: 1, why: '“bright” là nhiều ánh sáng.' },
      { src: 'Chọn TWO. Đã chắc chắn B đúng.', q: 'Làm gì tiếp?', o: ['Dừng lại', 'Xét A, C, D, E như từng câu đúng sai'], a: 1, why: 'Còn một đáp án nữa, và mỗi lựa chọn phải được kiểm tra riêng.' },
      { src: 'The course is free. Students only pay for their books.', q: 'Câu nào SAI?', o: ['Students pay nothing at all.', 'Books are not included.'], a: 0, why: 'Vẫn phải trả tiền sách.' },
      { src: 'Some farmers sold their land; others turned it into campsites.', q: 'Câu nào ĐÚNG với bài?', o: ['All the farmers sold their land.', 'Some land is now used for camping.'], a: 1, why: '“turned it into campsites”. “All” sai vì bài nói “Some”.' },
      { src: 'The bridge took nine years to build and cost twice as much as planned.', q: 'Câu nào ĐÚNG với bài?', o: ['It was more expensive than expected.', 'It was finished early.'], a: 0, why: '“twice as much as planned” là đắt hơn dự tính.' },
      { src: 'Swimming is good for the heart, and it puts little weight on the knees.', q: 'Bài nêu mấy lợi ích của bơi lội?', o: ['một', 'hai', 'ba'], a: 1, why: 'Tốt cho tim, và nhẹ cho đầu gối.' },
      { src: 'The museum lost money last year, although it had more visitors than ever.', q: 'Câu nào SAI?', o: ['Visitor numbers were high.', 'The museum made a profit.'], a: 1, why: '“lost money” trái với “made a profit”.' },
      { src: 'Tea was brought to the island by sailors, not by traders as is often said.', q: 'Câu nào ĐÚNG với bài?', o: ['Traders introduced tea.', 'A common belief about tea is wrong.'], a: 1, why: '“not… as is often said”: điều hay được kể là sai.' }],
    tent: {
      eg: 'Which TWO are true of the hall?   A [It is old.]{3}   B ~It is large.~{4}   C [It is used for music.]{3}',
      src: 'The [little]{4} hall was built [three hundred years ago]{3}, and [concerts are held there]{3} every week.',
      steps: [{ h: 'Đọc số đáp án cần chọn', t: 'TWO: phải tìm đủ hai, không dừng ở câu đúng đầu tiên.' }, { h: 'Biến mỗi lựa chọn thành câu đúng sai', t: 'The hall is old. The hall is large. The hall is used for music.' }, { h: 'Kiểm tra từng câu', t: '“three hundred years ago” là old, “concerts” là music.' }, { h: 'Loại bằng dẫn chứng', t: '“little” trái với “large”. Đáp án là A và C.' }]
    }
  }
};
