/* World data: map, weapons, hall rooms. No passage content here.
   `pack` on a boss names its built-in reading: a key of content/packs.js or of content/samples.js and lords.js. */
window.WORLD = {
  /* x, y: places on the 1672 x 941 map grid; tag: short name shown on the map */
  zones: [
    { id: 'rung', name: 'Rừng Rậm', scene: 'forest', fog: [0, 20, 670, 608] },
    { id: 'dao', name: 'Đảo Sương Mù', scene: 'swamp', fog: [498, 169, 518, 712] },
    { id: 'hang', name: 'Hang Đá', scene: 'cave', fog: [904, 221, 471, 593] },
    { id: 'vuc', name: 'Vực Sâu', scene: 'abyss', fog: [1018, 380, 654, 561] },
    { id: 'final', name: 'Đại Sảnh Giám Khảo', scene: 'cathedral', fog: [1219, 0, 453, 504] }
  ],
  /* bends of the glowing path on the way to each boss, from the boss before it */
  route: { nhen: [[235, 352]], cu: [[340, 370]], qua: [[450, 376]], coc: [[560, 372], [595, 398], [622, 425], [640, 450], [662, 468], [700, 490]], cao: [[775, 512], [817, 516], [855, 527]], ran: [[925, 548], [955, 552], [990, 546]], kynhong: [[1062, 543], [1105, 548], [1145, 538]], bachtuoc: [[1383, 768], [1450, 767]] },
  bosses: [
    { id: 'sau', zone: 'rung', x: 185, y: 336, tag: 'Sentence', w: 'chimsau', name: 'Sâu Gặm Chữ', type: 'Sentence completion', pack: 'sentence' },
    { id: 'nhen', zone: 'rung', x: 293, y: 354, tag: 'Summary', label: 'up', w: 'kim', name: 'Nhện Thủng Lưới', type: 'Summary, note, table, flow-chart', pack: 'nhen' },
    { id: 'cu', zone: 'rung', x: 397, y: 378, tag: 'Diagram', label: 'under', w: 'daibang', name: 'Cú Mất Bản Đồ', type: 'Diagram label completion', pack: 'cu' },
    { id: 'qua', zone: 'rung', x: 510, y: 368, tag: 'Short answer', w: 'vuot', name: 'Quạ Hỏi Cộc', type: 'Short-answer questions', pack: 'qua' },
    { id: 'coc', zone: 'dao', x: 738, y: 500, tag: 'T/F/NG, Y/N/NG', w: 'nanhran', name: 'Cóc Nói Dối', type: 'True/False và Yes/No/Not Given', pack: 'coc' },
    { id: 'cao', zone: 'dao', x: 893, y: 533, tag: 'Features, info', w: 'muicho', name: 'Cáo Đổi Tên', type: 'Matching features, information', pack: 'cao' },
    { id: 'ran', zone: 'hang', x: 1020, y: 537, tag: 'Endings', w: 'mangut', name: 'Rắn Đứt Đuôi', type: 'Matching sentence endings', pack: 'ran' },
    { id: 'kynhong', zone: 'hang', x: 1178, y: 526, tag: 'Headings', w: 'dieuhau', name: 'Kỳ Nhông Lửa', type: 'Matching headings', pack: 'headings' },
    { id: 'muc', zone: 'vuc', x: 1300, y: 760, tag: 'MCQ 1 đáp án', w: 'caheo', name: 'Mực Bốn Vòi', type: 'Multiple choice, một đáp án', pack: 'muc' },
    { id: 'bachtuoc', zone: 'vuc', x: 1518, y: 764, tag: 'MCQ nhiều đáp án', w: 'cavoi', name: 'Bạch Tuộc Nhiều Mặt', type: 'Multiple choice, nhiều đáp án', pack: 'bachtuoc' }
  ],
  lords: [
    { id: 'rung', zone: 'rung', x: 466, y: 262, w: 'dao', pack: 'rung', name: 'Chúa Rừng', type: 'Cả một bài đọc, trộn các dạng của Rừng Rậm' },
    { id: 'dao', zone: 'dao', x: 802, y: 350, w: 'guong', pack: 'dao', name: 'Chúa Đảo', type: 'Cả một bài đọc, trộn các dạng của Đảo Sương Mù' },
    { id: 'hang', zone: 'hang', x: 1150, y: 416, w: 'song', pack: 'hang', name: 'Chúa Hang', type: 'Cả một bài đọc, trộn các dạng của Hang Đá' },
    { id: 'vuc', zone: 'vuc', x: 1450, y: 650, w: 'kinh', pack: 'vuc', name: 'Chúa Vực', type: 'Cả một bài đọc, trộn các dạng của Vực Sâu' },
    { id: 'final', zone: 'final', x: 1494, y: 326, w: 'khien', pack: 'final', name: 'Giám Khảo Bóng Tối', type: 'Ba bài đọc, trộn mọi dạng câu hỏi' }
  ],
  /* effect sheet (art/vfx) for each weapon, and for each boss when it strikes */
  fx: { dao: 'slash', keo: 'metal', kinh: 'impact', duoc: 'fire', guong: 'impact', song: 'water', khien: 'shield', chimsau: 'metal', kim: 'metal', daibang: 'impact', vuot: 'feral-claw', nanhran: 'slash', muicho: 'impact', mangut: 'mongoose-claw', dieuhau: 'feral-claw', caheo: 'water', cavoi: 'water' },
  bossFx: { sau: 'earth', nhen: 'curse', cu: 'feral-claw', qua: 'feral-claw', coc: 'water', cao: 'slash', ran: 'slash', kynhong: 'fire', muc: 'water', bachtuoc: 'water', rung: 'wood', dao: 'curse', hang: 'earth', vuc: 'water', final: 'curse' },
  /* places for the map made of separate islands; the numbers above are for the one-piece painting. map: 'isles' or 'painting' */
  map: 'isles',
  isles: {
    at: { sau: [105, 545], nhen: [230, 530], cu: [355, 545], qua: [492, 530], coc: [690, 770], cao: [885, 765], ran: [975, 432], kynhong: [1220, 432], muc: [1165, 775], bachtuoc: [1520, 780] },
    lords: { rung: [300, 385], dao: [785, 625], hang: [1100, 335], vuc: [1340, 705], final: [1478, 285] },
    plaque: { rung: [255, 185], dao: [672, 425], hang: [1050, 494], vuc: [1430, 565] }, hall: [186, 775], home: [186, 868],
    route: { nhen: [[165, 548]], cu: [[290, 552]], qua: [[425, 556]], coc: [[565, 585], [600, 650], [625, 730]], cao: [[785, 795]], ran: [[975, 720], [1010, 620], [985, 520]], kynhong: [[1100, 455]], muc: [[1320, 480], [1290, 570], [1170, 620], [1130, 700]], bachtuoc: [[1250, 812], [1340, 825], [1430, 812]] }
  },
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
    recharge: { name: 'Nạp chiêu', t: 'Dùng lại chiêu của vũ khí', use: 'Giữ tới khi cần', all: 1 },
    hint: { name: 'Mắt thần', t: 'Câu sau có gợi ý', use: 'Câu sau', all: 1 },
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
