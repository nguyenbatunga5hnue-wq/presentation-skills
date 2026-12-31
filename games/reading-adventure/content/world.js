/* World data: map, weapons, hall rooms. No passage content here.
   `pack` on a boss names its built-in reading: a key of content/packs.js or of content/samples.js and lords.js. */
window.WORLD = {
  /* tag: short name for tables; en: the English name of the kind of question, the large sign on the map */
  zones: [
    { id: 'rung', name: 'Rừng Rậm', scene: 'forest' },
    { id: 'dao', name: 'Đảo Sương Mù', scene: 'swamp' },
    { id: 'hang', name: 'Hang Đá', scene: 'cave' },
    { id: 'vuc', name: 'Vực Sâu', scene: 'abyss' },
    { id: 'final', name: 'Đại Sảnh Giám Khảo', scene: 'cathedral' }
  ],
  bosses: [
    { id: 'sau', zone: 'rung', tag: 'Sentence', en: 'Sentence Completion', w: 'chimsau', name: 'Sâu Gặm Chữ', type: 'Sentence completion', pack: 'sentence' },
    { id: 'nhen', zone: 'rung', tag: 'Summary', en: 'Summary & Table Completion', w: 'kim', name: 'Nhện Thủng Lưới', type: 'Summary, note, table, flow-chart', pack: 'nhen' },
    { id: 'cu', zone: 'rung', tag: 'Diagram', en: 'Diagram Completion', w: 'daibang', name: 'Cú Mất Bản Đồ', type: 'Diagram label completion', pack: 'cu' },
    { id: 'qua', zone: 'rung', tag: 'Short answer', en: 'Short Answer', w: 'vuot', name: 'Quạ Hỏi Cộc', type: 'Short-answer questions', pack: 'qua' },
    { id: 'coc', zone: 'dao', tag: 'T/F/NG, Y/N/NG', en: 'True / False / Not Given', w: 'nanhran', name: 'Cóc Nói Dối', type: 'True/False và Yes/No/Not Given', pack: 'coc' },
    { id: 'cao', zone: 'dao', tag: 'Features, info', en: 'Matching Features & Information', w: 'muicho', name: 'Cáo Đổi Tên', type: 'Matching features, information', pack: 'cao' },
    { id: 'ran', zone: 'hang', tag: 'Endings', en: 'Sentence Endings', w: 'mangut', name: 'Rắn Đứt Đuôi', type: 'Matching sentence endings', pack: 'ran' },
    { id: 'kynhong', zone: 'hang', tag: 'Headings', en: 'Matching Headings', w: 'dieuhau', name: 'Kỳ Nhông Lửa', type: 'Matching headings', pack: 'headings' },
    { id: 'muc', zone: 'vuc', tag: 'MCQ 1 đáp án', en: 'Multiple Choice: one answer', w: 'caheo', name: 'Mực Bốn Vòi', type: 'Multiple choice, một đáp án', pack: 'muc' },
    { id: 'bachtuoc', zone: 'vuc', tag: 'MCQ nhiều đáp án', en: 'Multiple Choice: many answers', w: 'cavoi', name: 'Bạch Tuộc Nhiều Mặt', type: 'Multiple choice, nhiều đáp án', pack: 'bachtuoc' }
  ],
  lords: [
    { id: 'rung', zone: 'rung', en: 'Full Passage 1', w: 'dao', pack: 'rung', name: 'Chúa Rừng', type: 'Cả một bài đọc, trộn các dạng của Rừng Rậm' },
    { id: 'dao', zone: 'dao', en: 'Full Passage 2', w: 'guong', pack: 'dao', name: 'Chúa Đảo', type: 'Cả một bài đọc, trộn các dạng của Đảo Sương Mù' },
    { id: 'hang', zone: 'hang', en: 'Full Passage 3', w: 'song', pack: 'hang', name: 'Chúa Hang', type: 'Cả một bài đọc, trộn các dạng của Hang Đá' },
    { id: 'vuc', zone: 'vuc', en: 'Full Passage 4', w: 'kinh', pack: 'vuc', name: 'Chúa Vực', type: 'Cả một bài đọc, trộn các dạng của Vực Sâu' },
    { id: 'final', zone: 'final', en: 'Full Reading Test', w: 'khien', pack: 'final', name: 'Giám Khảo Bóng Tối', type: 'Ba bài đọc, trộn mọi dạng câu hỏi' }
  ],
  /* effect sheet (art/vfx) for each weapon, and for each boss when it strikes */
  fx: { dao: 'slash', keo: 'metal', kinh: 'impact', duoc: 'fire', guong: 'impact', song: 'water', khien: 'shield', chimsau: 'metal', kim: 'metal', daibang: 'impact', vuot: 'feral-claw', nanhran: 'slash', muicho: 'impact', mangut: 'mongoose-claw', dieuhau: 'feral-claw', caheo: 'water', cavoi: 'water' },
  bossFx: { sau: 'earth', nhen: 'curse', cu: 'feral-claw', qua: 'feral-claw', coc: 'water', cao: 'slash', ran: 'slash', kynhong: 'fire', muc: 'water', bachtuoc: 'water', rung: 'wood', dao: 'curse', hang: 'earth', vuc: 'water', final: 'curse' },
  /* The world map: a wide place that is moved and zoomed (screens/map.js). The way winds from the front (below) to the cathedral far behind (above); what is farther away is smaller.
     at: middle of a stage, its size, and which way the class walks through it (1 to the right, -1 to the left). island: how wide the island of a lord is, foot: how far down its ground lies, stone: the same for a stepping stone, isle: how wide the island of a stage is */
  land: { w: 5400, h: 3090, hall: [330, 2700, 560], home: [420, 2690],
    at: { sau: [1230, 2620, 1.08, 1], nhen: [2660, 2680, 1.08, 1], cu: [4090, 2560, 1.08, 1], qua: [4690, 1850, .98, -1], rung: [3500, 1930, .98, -1], coc: [2290, 1830, .98, -1], cao: [960, 1850, .98, -1],
      dao: [600, 1260, .9, 1], ran: [1760, 1190, .9, 1], kynhong: [2990, 1270, .9, 1], hang: [4160, 1190, .9, 1], muc: [4830, 600, .8, -1], bachtuoc: [3620, 640, .8, -1], vuc: [2540, 570, .8, -1], final: [1240, 640, .95, -1] },
    stone: { rung: .24, dao: .2, hang: .24, vuc: .26 }, isle: 640,
    island: { rung: 900, dao: 880, hang: 960, vuc: 900, final: 1120 }, foot: { hall: .8, rung: .83, dao: .8, hang: .76, vuc: .6, final: .84 },
    /* banks of cloud between the rows: x, y, width, which picture, mirrored */
    clouds: [[700, 430, 1500, 'a', 1], [2100, 380, 1300, 'b', 0], [3500, 360, 1500, 'a', 0], [4700, 330, 1400, 'b', 1], [300, 960, 1500, 'b', 0], [1900, 900, 1500, 'a', 0], [3300, 930, 1500, 'a', 1], [4900, 980, 1500, 'b', 1], [500, 1600, 1700, 'a', 1], [2000, 1560, 1500, 'b', 0], [3500, 1600, 1700, 'a', 0], [5000, 1520, 1500, 'b', 1], [250, 2330, 1700, 'b', 0], [1800, 2300, 1700, 'a', 1], [3300, 2330, 1700, 'b', 1], [4900, 2290, 1800, 'a', 0], [500, 3030, 2000, 'a', 1], [2300, 3060, 2000, 'b', 1], [4100, 3030, 2100, 'a', 0], [5200, 2900, 1600, 'b', 1]] },
  weapons: {
    dao: { name: 'Dao Từ Loại', skill: 'Đoán loại từ cần điền', power: 'Mượn chiêu hợp với dạng câu đang hỏi', lore: ['Chúa Rừng gọi về mọi con thú đã gặm, đã xé, đã xoá chữ trong rừng.', 'Lưỡi dao từ loại chặt đứt từng cái bẫy, từ câu cụt tới hình vẽ.'], good: ['sau', 'nhen', 'cu', 'rung'] },
    keo: { name: 'Kéo Mệnh Đề', skill: 'Cắt mệnh đề phụ, giữ mệnh đề chính', good: ['ran', 'kynhong'] },
    kinh: { name: 'Kính lúp', skill: 'Gạch keywords trong câu hỏi', power: 'Mượn chiêu hợp với dạng câu đang hỏi', lore: ['Dưới đáy Vực Sâu, Chúa Vực giấu đáp án sau hàng chục vòi mực.', 'Chiếc kính lúp soi từng từ khoá cho tới khi chỉ còn lại sự thật.'], good: ['qua', 'coc', 'cao', 'muc', 'vuc'] },
    duoc: { name: 'Đuốc Scanning', skill: 'Tìm tên, số, năm, thuật ngữ', good: ['sau', 'cu', 'coc', 'cao', 'bachtuoc'] },
    guong: { name: 'Gương chiếu yêu', skill: 'Nhận ra paraphrase', power: 'Mượn chiêu hợp với dạng câu đang hỏi', lore: ['Chúa Đảo phủ sương lên từng câu, thật giả lẫn lộn.', 'Tấm gương chiếu yêu soi ra ý thật nằm sau mỗi cách nói khác.'], good: ['nhen', 'qua', 'coc', 'cao', 'ran', 'muc', 'bachtuoc', 'dao'] },
    song: { name: 'Sóng Skimming', skill: 'Đọc lướt nắm nội dung cả đoạn', power: 'Mượn chiêu hợp với dạng câu đang hỏi', lore: ['Chúa Hang làm sập lối đi, chôn ý chính dưới đá.', 'Con sóng skimming tràn qua cả hang và cuốn trôi mọi chi tiết thừa.'], good: ['kynhong', 'hang'] },
    khien: { name: 'Khiên Dẫn Chứng', skill: 'Chỉ đúng câu dẫn chứng để đỡ đòn', shield: true, power: 'Mượn chiêu hợp với dạng câu đang hỏi', lore: ['Giám Khảo Bóng Tối nắm giữ mọi dạng câu hỏi của vương quốc.', 'Chỉ ai đưa ra được dẫn chứng mới đứng vững trước ngai vàng.'], good: ['final'] },
    chimsau: { name: 'Mỏ Chim Sâu', skill: 'Gắp đúng từ cần điền', power: 'Xoá chữ thừa, chỉ giữ từ khoá của đoạn đọc', lore: ['Sâu Gặm Chữ đã gặm mất những từ quan trọng nhất trong bài đọc.', 'Chỉ chiếc mỏ của chim sâu mới gắp trúng từng từ còn thiếu.'], predator: true, good: ['sau'] },
    kim: { name: 'Kim thêu', skill: 'Vá từng lỗ hổng bằng cách dò tiêu đề và vùng thông tin', power: 'Khoanh đúng vùng trong bài chứa thông tin của bảng', lore: ['Nhện Thủng Lưới giăng tơ khắp bài đọc, chỗ nào cũng đầy lỗ hổng.', 'Chỉ cây kim thêu mới vá được từng lỗ, đúng nơi, đúng từ.'], predator: true, good: ['nhen'] },
    daibang: { name: 'Mắt Đại Bàng', skill: 'Nhìn toàn hình rồi sà xuống từng bộ phận', power: 'Tô sáng các từ chỉ vị trí và bộ phận', lore: ['Cú Mất Bản Đồ đã xoá hết tên các bộ phận trên hình vẽ.', 'Chỉ mắt đại bàng mới nhìn trọn cả hình rồi sà đúng từng chỗ.'], predator: true, good: ['cu'] },
    vuot: { name: 'Vuốt hung tàn', skill: 'Lao thẳng vào mục tiêu theo từ hỏi', power: 'Cho biết loại thông tin cần tìm và tô sáng các chỗ thuộc loại đó', lore: ['Quạ Hỏi Cộc ném ra từng câu hỏi cụt lủn rồi bay mất.', 'Chỉ bộ vuốt hung tàn mới vồ trúng câu trả lời trong một nhát.'], predator: true, good: ['qua'] },
    nanhran: { name: 'Nanh Rắn', skill: 'Siết từng ý: khớp, ngược lại, hay không nói tới', power: 'Đặt câu hỏi cạnh câu trong bài để so từng ý', lore: ['Cóc Nói Dối trộn lẫn điều đúng, điều sai và điều chưa ai nói.', 'Chỉ nanh rắn mới siết được từng ý cho lời nói dối lộ ra.'], predator: true, good: ['coc'] },
    muicho: { name: 'Mũi Chó Săn', skill: 'Đánh hơi một tên hoặc một ý khắp bài', power: 'Tô sáng mọi chỗ nhắc tới một cái tên hoặc một ý', lore: ['Cáo Đổi Tên tráo hết tên người và ý kiến trong bài.', 'Chỉ chiếc mũi chó săn mới lần ra dấu vết của từng người.'], predator: true, good: ['cao'] },
    mangut: { name: 'Móng Cầy Mangut', skill: 'Giữ đầu câu, thử từng đuôi, bỏ đuôi sai ngữ pháp', power: 'Gạch bỏ các đuôi câu không hợp', lore: ['Rắn Đứt Đuôi cắt rời mọi câu, để lại những chiếc đuôi lẫn lộn.', 'Chỉ móng cầy mangut mới giữ chặt đầu câu và tìm đúng chiếc đuôi.'], predator: true, good: ['ran'] },
    dieuhau: { name: 'Mắt diều hâu', skill: 'Nhìn cả đoạn, rút ra một ý chính', power: 'Xoá ví dụ và chi tiết, chỉ giữ câu mang ý chính', lore: ['Kỳ Nhông Lửa phun khói che kín ý chính của mọi đoạn văn.', 'Chỉ đôi mắt diều hâu mới nhìn thấu cả đoạn từ trên cao.'], predator: true, good: ['kynhong'] },
    caheo: { name: 'Sóng Âm Cá Heo', skill: 'Dò từng lựa chọn để tách đáp án nhiễu', power: 'Loại hai đáp án nhiễu', lore: ['Mực Bốn Vòi phun mực đen lên bốn lựa chọn giống hệt nhau.', 'Chỉ sóng âm cá heo mới dò ra đâu là đáp án nhiễu.'], predator: true, good: ['muc'] },
    cavoi: { name: 'Hàm Cá voi', skill: 'Xét mỗi lựa chọn như một câu đúng sai', power: 'Tách mỗi lựa chọn thành một câu đúng sai', lore: ['Bạch Tuộc Nhiều Mặt giấu nhiều đáp án đúng sau những khuôn mặt giả.', 'Chỉ hàm cá voi mới nghiền từng lựa chọn cho tới khi lộ sự thật.'], predator: true, good: ['bachtuoc'] }
  },
  /* teach: steps shown one at a time. In `eg`, [word]{n} is lit from step n on. */
  rooms: [
    { id: 'r1', w: 'dao', name: 'Từ loại',
      teach: [
        { h: 'Danh từ', t: 'Chỉ người, vật, khái niệm. Hay đứng sau a, the, this, his và sau tính từ.', eg: 'She gave a clear [explanation].' },
        { h: 'Động từ', t: 'Chỉ hành động. Đứng sau chủ ngữ, sau can, will, must.', eg: 'You must [explain] the rule.' },
        { h: 'Tính từ', t: 'Đứng trước danh từ, hoặc sau be, feel, become, seem.', eg: 'The text is [explanatory].' },
        { h: 'Trạng từ', t: 'Bổ nghĩa cho động từ hoặc tính từ, thường có đuôi -ly.', eg: 'He spoke [clearly] to the class.' }],
      quiz: [
        { q: 'The new library is very ______.', o: ['quiet', 'quietly', 'quietness'], a: 0, why: 'Sau “is very” cần tính từ.' },
        { q: 'There was a sudden ______ in the price of rice.', o: ['increasingly', 'increase', 'increased'], a: 1, why: 'Sau “a sudden” cần danh từ.' },
        { q: 'Students should ______ their work twice.', o: ['checking', 'checker', 'check'], a: 2, why: 'Sau “should” là động từ nguyên thể.' }] },
    { id: 'r2', w: 'keo', name: 'Mệnh đề chính',
      teach: [
        { h: 'Câu đơn', t: 'Một chủ ngữ, một động từ chính, một ý.', eg: '[Trees cool the streets.]' },
        { h: 'Câu ghép', t: 'Hai mệnh đề ngang hàng, nối bằng and, but, so. Cả hai đều quan trọng.', eg: '[Trees cool the streets,] and [they clean the air.]' },
        { h: 'Câu phức', t: 'Một mệnh đề phụ (although, because, when…) và một mệnh đề chính.', eg: 'Although trees cost money, [they cool the streets.]' },
        { h: 'Cắt', t: 'Bỏ mệnh đề phụ, phần còn lại là ý tác giả muốn nói.', eg: '~Although trees cost money,~ [they cool the streets.]' }],
      quiz: [
        { q: 'Although the hotel is small, its rooms are very comfortable. Đâu là ý chính?', o: ['The hotel is small', 'The rooms are comfortable'], a: 1, why: '“Although…” là mệnh đề phụ, cắt đi.' },
        { q: 'Because it rained all week, the match was cancelled. Đâu là ý chính?', o: ['The match was cancelled', 'It rained all week'], a: 0, why: '“Because…” chỉ nêu lý do.' },
        { q: 'When people sleep badly, they make more mistakes at work. Đâu là ý chính?', o: ['People sleep badly', 'People make more mistakes'], a: 1, why: '“When…” là hoàn cảnh, mệnh đề sau mới là ý chính.' }] },
    { id: 'r3', w: 'kinh', name: 'Keywords',
      teach: [
        { h: 'Từ mang nghĩa', t: 'Gạch danh từ, động từ chính và tính từ. Bỏ qua a, the, is, of.', eg: 'What did the [farmers] [build] near the [river]?' },
        { h: 'Từ khó đổi', t: 'Tên riêng, số, năm gần như giữ nguyên trong bài. Dùng chúng để tìm chỗ.', eg: 'Why did [Marie Curie] move to [Paris] in [1891]?' },
        { h: 'Từ sẽ bị đổi', t: 'Động từ và tính từ hay bị thay bằng từ khác. Đoán trước cách nói khác.', eg: 'The museum is [expensive] to [run].   costly, operate' },
        { h: 'Từ giới hạn', t: 'only, all, most, never, first làm đổi cả nghĩa của câu.', eg: '[Only] a few visitors stay for [more than] an hour.' }],
      quiz: [
        { q: 'When did Captain Cook reach New Zealand? Từ khoá nào giúp tìm chỗ nhanh nhất?', o: ['reach', 'Captain Cook', 'when'], a: 1, why: 'Tên riêng giữ nguyên trong bài.' },
        { q: 'The bridge was built entirely by volunteers. Từ nào làm câu này dễ sai nhất?', o: ['entirely', 'bridge', 'built'], a: 0, why: '“entirely” nghĩa là chỉ có tình nguyện viên, không có ai khác.' },
        { q: 'What do young bats eat in winter? Bộ từ khoá nào đủ ý?', o: ['what, do, in', 'bats, eat', 'young bats, eat, winter'], a: 2, why: 'Thiếu “young” hoặc “winter” thì dễ tìm nhầm chỗ.' }] },
    { id: 'r4', w: 'duoc', name: 'Scanning',
      teach: [
        { h: 'Chọn mồi', t: 'Chọn từ khó bị thay thế: tên riêng, số, năm, thuật ngữ.', eg: 'The bridge was opened in [1932] by [Jack Lang].' },
        { h: 'Rọi đuốc', t: 'Đưa mắt thật nhanh, chỉ tìm mồi, chưa đọc hiểu.', eg: '~The city grew fast. Many workers came.~ In [1932] ~a new bridge…~' },
        { h: 'Dừng và đọc kỹ', t: 'Thấy mồi thì dừng, đọc cả câu chứa nó, câu trước và câu sau.', eg: '[In 1932 a new bridge joined the two halves of the city.]' }],
      quiz: [
        { q: 'In 1998, Dr Amara Singh found a new species of frog in Laos. Từ nào scan nhanh nhất?', o: ['found', 'new', 'Laos'], a: 2, why: 'Tên riêng viết hoa, khó bị paraphrase.' },
        { q: 'The tower is 84 metres high and attracts many visitors. Từ nào scan nhanh nhất?', o: ['84', 'high', 'many'], a: 0, why: 'Con số nổi bật giữa chữ.' },
        { q: 'Thấy từ khoá rồi thì làm gì tiếp?', o: ['Điền ngay từ đứng cạnh nó', 'Đọc kỹ cả câu chứa nó', 'Tìm từ khoá khác'], a: 1, why: 'Từ khoá chỉ báo vị trí, chưa phải đáp án.' }] },
    { id: 'r5', w: 'guong', name: 'Paraphrase',
      teach: [
        { h: 'Đồng nghĩa', t: 'Thay một từ bằng từ cùng nghĩa.', eg: 'The work was [hard].   The task was [difficult].' },
        { h: 'Đổi từ loại', t: 'Cùng một gốc từ nhưng động từ thành danh từ, tính từ thành trạng từ.', eg: 'The town [grew] quickly.   the rapid [growth] of the town' },
        { h: 'Đảo chiều', t: 'Nói ngược lại bằng not, hoặc đổi chủ động thành bị động.', eg: 'The test was [not easy].   The test was [difficult].' },
        { h: 'Khái quát', t: 'Thay ví dụ cụ thể bằng tên gọi của cả nhóm.', eg: 'They sold [apples and pears].   They sold [fruit].' }],
      quiz: [
        { q: 'Bài viết: “The shop shut in 2010.” Câu nào cùng nghĩa?', o: ['The shop closed in 2010.', 'The shop opened in 2010.'], a: 0, why: '“shut” và “closed” đồng nghĩa.' },
        { q: 'Bài viết: “Cars and buses are banned from the old town.” Câu nào cùng nghĩa?', o: ['Traffic is slow in the old town', 'Vehicles are not allowed in the old town'], a: 1, why: '“cars and buses” gộp thành “vehicles”, “banned” là “not allowed”.' },
        { q: 'Bài viết: “Few people survived without help.” Câu nào cùng nghĩa?', o: ['Most people needed help to survive', 'Nobody received any help'], a: 0, why: '“Few… without help” nghĩa là phần lớn phải có người giúp.' }] },
    { id: 'r6', w: 'song', name: 'Skimming',
      teach: [
        { h: 'Câu đầu', t: 'Đọc kỹ câu đầu: thường giới thiệu chủ đề của đoạn.', eg: '[Honey has been used as medicine for centuries.]' },
        { h: 'Lướt giữa', t: 'Lướt qua ví dụ, tên và số liệu. Chúng chỉ minh hoạ.', eg: '~In Egypt, for example, doctors put it on burns.~' },
        { h: 'Từ chuyển ý', t: 'Dừng lại ở However, But, In fact: ý chính hay nằm sau đó.', eg: '[However,] [scientists have only recently shown why it works.]' },
        { h: 'Câu cuối', t: 'Câu cuối thường chốt lại ý của cả đoạn.', eg: '[Its sugar and acid stop bacteria from growing.]' }],
      quiz: [
        { q: 'Khi skimming, phần nào nên lướt qua?', o: ['Câu đầu đoạn', 'Ví dụ sau “for example”', 'Câu sau “However”'], a: 1, why: 'Ví dụ chỉ minh hoạ cho ý chính.' },
        { q: 'Most people think cats are lazy. In fact, they save energy for hunting at night. Ý chính là gì?', o: ['Cats are lazy', 'Cats rest for a reason'], a: 1, why: 'Ý chính nằm sau “In fact”.' },
        { q: 'Skimming dùng để làm gì?', o: ['Nắm ý chung của đoạn', 'Tìm một con số'], a: 0, why: 'Tìm con số là việc của scanning.' }] },
    { id: 'r7', w: 'khien', name: 'Câu dẫn chứng',
      teach: [
        { h: 'Đáp án phải có chỗ dựa', t: 'Câu dẫn chứng là câu trong bài chứng minh đáp án đúng.', eg: '[Coffee sales doubled last year.]' },
        { h: 'Đọc thành tiếng', t: 'Đọc to đúng câu đó, đừng nói “em nghĩ là…”.', eg: 'Đáp án là “rose sharply” vì bài viết [“sales doubled”].' },
        { h: 'Loại đáp án sai', t: 'Nói thêm vì sao lựa chọn khác không có dẫn chứng.', eg: '~“Prices doubled”~ sai, vì bài chỉ nói về [sales].' }],
      quiz: [
        { q: 'Bài viết: “The park closes at six in winter.” Câu nào có dẫn chứng?', o: ['The park is busy in winter', 'In winter the park shuts at 6 p.m.'], a: 1, why: '“closes at six” = “shuts at 6 p.m.”' },
        { q: 'Bài viết: “Few students cycle to school.” Câu nào có dẫn chứng?', o: ['Not many students go to school by bike', 'Students dislike cycling'], a: 0, why: '“Few” = “not many”. Bài không nói thích hay ghét.' },
        { q: 'Cách giải thích nào thuyết phục?', o: ['Em thấy câu này nghe hợp lý', 'Câu thứ hai của đoạn B nói điều này'], a: 1, why: 'Chỉ được vị trí thì cả lớp kiểm tra được.' }] }
  ],
  /* a bonus belongs to the student or team that earned it. all: it helps the whole class in an individual fight; use: when it works */
  bonuses: {
    crit: { name: 'Chí mạng', t: 'Sát thương câu này x2, boss không né và không phản được', use: 'Ngay câu này' },
    power: { name: 'Tăng sát thương', t: 'Hai câu tới gây sát thương x1,5', use: 'Hai câu tới' },
    combo: { name: 'Liên hoàn', t: 'Câu sau gây sát thương x1,5', use: 'Câu sau' },
    treasure: { name: 'Rương báu', t: 'Thêm ngay 20 sát thương', use: 'Ngay câu này' },
    armor: { name: 'Giáp hồi sinh', t: 'Hết tim thì tự đứng dậy với 2 tim, một lần', use: 'Giữ tới khi cần' },
    heal: { name: 'Hồi máu', t: 'Hồi 1 tim', use: 'Ngay câu này' },
    guard: { name: 'Khiên thần', t: 'Chặn một đòn của boss, kể cả phản đòn', use: 'Giữ tới khi cần' },
    stun: { name: 'Choáng', t: 'Boss mất một lượt: đánh hụt, hoặc không né, không phản được', use: 'Giữ tới khi cần' },
    mirror: { name: 'Gương phản đòn', t: 'Chặn một đòn, trả boss 20 sát thương', use: 'Giữ tới khi cần' },
    recharge: { name: 'Nạp vũ khí', t: 'Thêm một lần dùng vũ khí', use: 'Giữ tới khi cần', all: 1 },
    hint: { name: 'Mắt thần', t: 'Câu sau, khi các đội đã khoá đáp án, riêng đội này được xem gợi ý và đổi đáp án', use: 'Câu sau' },
    time: { name: 'Đồng hồ cát', t: 'Câu sau thêm 30 giây', use: 'Câu sau', all: 1 }
  },
  outfits: ['Áo choàng vải thô', 'Khăn quàng và băng đô đỏ', 'Áo choàng xanh, mũ lông vũ, cung', 'Mũ sừng và gậy đèn lồng', 'Giáp sắt, vương miện bạc, kiếm và khiên', 'Gạc pha lê và gậy phép', 'Đôi cánh, hào quang, vương miện vàng'],
  /* each animal's own attack, in the order of ART.SPECIES. fx: effect sheet until art/skill/ has a picture; fly: the effect travels from the hero to the boss; how it moves is in anim.js */
  skills: [
    { name: 'Vuốt Bóng Đêm', fx: 'feral-claw', glow: '#c9566b' }, { name: 'Cú Dậm Trăng Rằm', fx: 'impact', glow: '#f3e3b8' },
    { name: 'Địa Chấn', fx: 'earth', glow: '#d9a441' }, { name: 'Gạc Rừng Thiêng', fx: 'wood', glow: '#8fb04a' },
    { name: 'Lưỡi Gió Đêm', fx: 'slash', glow: '#7f9be0', fly: 1 }, { name: 'Cuồng Phong Nanh', fx: 'mongoose-claw', glow: '#d8d8e0' },
    { name: 'Sóng Đầm Lầy', fx: 'water', glow: '#4fc0b0', fly: 1 }, { name: 'Tia Chớp Nhỏ', fx: 'critical', glow: '#ffd34d' }
  ],
  /* experience: what a boss is worth when every answer is right. By zone; a lord is worth `lord` more; a harder reading multiplies it (S.level). A team divides it, and `captain` is how many shares the captain takes */
  xp: { rung: 100, dao: 150, hang: 200, vuc: 250, final: 600, lord: 200, captain: 1.5, level: { 4: 1, 5: 1.2, 7: 1.5 } },
  /* experience needed for each rank */
  ranks: [['C', 0], ['C+', 150], ['B', 450], ['B+', 900], ['A', 1500], ['A+', 2200], ['S', 3000]],
  sample: { name: 'Lớp mẫu', students: ['An', 'Bảo', 'Chi', 'Dũng', 'Giang', 'Hà', 'Huy', 'Khánh', 'Lan', 'Linh', 'Long', 'Mai', 'Minh', 'Nam', 'Ngọc', 'Phúc', 'Quân', 'Thảo', 'Trang', 'Vy'] }
};
