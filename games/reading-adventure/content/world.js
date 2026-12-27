/* World data: map, weapons, hall rooms. No passage content here.
   To add a boss: set `pack` on its map entry to the key of a file in content/pack-*.js. */
window.WORLD = {
  zones: [
    { id: 'rung', name: 'Rừng Rậm', lord: 'Chúa Rừng' },
    { id: 'dao', name: 'Đảo Sương Mù', lord: 'Chúa Đảo' },
    { id: 'hang', name: 'Hang Đá', lord: 'Chúa Hang' },
    { id: 'vuc', name: 'Vực Sâu', lord: 'Chúa Vực' }
  ],
  bosses: [
    { id: 'sau', zone: 'rung', name: 'Sâu Gặm Chữ', type: 'Sentence completion', pack: 'sentence', art: 'worm' },
    { id: 'nhen', zone: 'rung', name: 'Nhện Thủng Lưới', type: 'Summary, note, table, flow-chart' },
    { id: 'cu', zone: 'rung', name: 'Cú Mất Bản Đồ', type: 'Diagram label completion' },
    { id: 'qua', zone: 'rung', name: 'Quạ Hỏi Cộc', type: 'Short-answer questions' },
    { id: 'coc', zone: 'dao', name: 'Cóc Nói Dối', type: 'True/False và Yes/No/Not Given' },
    { id: 'cao', zone: 'dao', name: 'Cáo Đổi Tên', type: 'Matching features, information' },
    { id: 'ran', zone: 'hang', name: 'Rắn Đứt Đuôi', type: 'Matching sentence endings' },
    { id: 'kynhong', zone: 'hang', name: 'Kỳ Nhông Lửa', type: 'Matching headings', pack: 'headings', art: 'salamander' },
    { id: 'muc', zone: 'vuc', name: 'Mực Bốn Vòi', type: 'Multiple choice, một đáp án' },
    { id: 'bachtuoc', zone: 'vuc', name: 'Bạch Tuộc Nhiều Mặt', type: 'Multiple choice, nhiều đáp án' }
  ],
  weapons: {
    dao: { name: 'Dao Từ Loại', skill: 'Đoán loại từ cần điền' },
    keo: { name: 'Kéo Mệnh Đề', skill: 'Cắt mệnh đề phụ, giữ mệnh đề chính' },
    kinh: { name: 'Kính lúp', skill: 'Gạch keywords trong câu hỏi' },
    duoc: { name: 'Đuốc Scanning', skill: 'Tìm tên, số, năm, thuật ngữ' },
    guong: { name: 'Gương chiếu yêu', skill: 'Nhận ra paraphrase' },
    song: { name: 'Sóng Skimming', skill: 'Đọc lướt nắm nội dung cả đoạn' },
    khien: { name: 'Khiên Dẫn Chứng', skill: 'Chỉ đúng câu dẫn chứng', shield: true },
    chimsau: { name: 'Mỏ Chim Sâu', skill: 'Gắp đúng từ cần điền', predator: true },
    dieuhau: { name: 'Mắt diều hâu', skill: 'Nhìn cả đoạn, rút ra một ý chính', predator: true }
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
    { id: 'r4', w: 'duoc', name: 'Scanning',
      teach: [
        { h: 'Chọn mồi', t: 'Chọn từ khó bị thay thế: tên riêng, số, năm, thuật ngữ.', eg: 'The bridge was opened in [1932] by [Jack Lang].' },
        { h: 'Rọi đuốc', t: 'Đưa mắt thật nhanh, chỉ tìm mồi, chưa đọc hiểu.', eg: '~The city grew fast. Many workers came.~ In [1932] ~a new bridge…~' },
        { h: 'Dừng và đọc kỹ', t: 'Thấy mồi thì dừng, đọc cả câu chứa nó, câu trước và câu sau.', eg: '[In 1932 a new bridge joined the two halves of the city.]' }],
      quiz: [
        { q: 'In 1998, Dr Amara Singh found a new species of frog in Laos. Từ nào scan nhanh nhất?', o: ['found', 'new', 'Laos'], a: 2, why: 'Tên riêng viết hoa, khó bị paraphrase.' },
        { q: 'The tower is 84 metres high and attracts many visitors. Từ nào scan nhanh nhất?', o: ['84', 'high', 'many'], a: 0, why: 'Con số nổi bật giữa chữ.' },
        { q: 'Thấy từ khoá rồi thì làm gì tiếp?', o: ['Điền ngay từ đứng cạnh nó', 'Đọc kỹ cả câu chứa nó', 'Tìm từ khoá khác'], a: 1, why: 'Từ khoá chỉ báo vị trí, chưa phải đáp án.' }] },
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
  lockedRooms: ['Keywords', 'Paraphrase'],
  bonuses: {
    crit: { name: 'Chí mạng', t: 'Sát thương câu này nhân đôi' },
    heal: { name: 'Hồi máu', t: 'Hồi 1 tim' },
    guard: { name: 'Khiên thần', t: 'Chặn đòn phản công kế tiếp' },
    stun: { name: 'Choáng', t: 'Boss mất lượt phản công kế tiếp' },
    recharge: { name: 'Nạp chiêu', t: 'Dùng lại chiêu đặc biệt' }
  },
  ranks: [['C', 0], ['C+', 5], ['B', 10], ['B+', 15], ['A', 20], ['A+', 24], ['S', 25]],
  sample: { name: 'Lớp mẫu', students: ['An', 'Bảo', 'Chi', 'Dũng', 'Giang', 'Hà', 'Huy', 'Khánh', 'Lan', 'Linh', 'Long', 'Mai', 'Minh', 'Nam', 'Ngọc', 'Phúc', 'Quân', 'Thảo', 'Trang', 'Vy'] }
};
