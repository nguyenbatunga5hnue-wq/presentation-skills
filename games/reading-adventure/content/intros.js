/* What a class sees before it fights a small monster: every trap this monster lays on this island, each with one short example (the teacher, 2027-01-01).
   INTROS[monster] = [[traps of content/traps.js and more.js, name, in the passage, in the question, what is wrong or right]]. Only traps that are really asked on the island at this difficulty are shown (trapsOf). Drafts by Claude. */
window.INTROS = {
  M02: [
    [['M02', 'D02', 'D06'], 'Khác từ, cùng nghĩa', 'The shop is closed on Mondays.', 'You cannot buy anything there on Mondays.', 'Không chung từ chính nào nhưng cùng một ý. Đây là chỗ cần tìm.'],
    [['M01', 'D01', 'D11'], 'Lặp từ trong bài, sai ý', 'The red bus goes to the zoo. The blue bus goes to the park.', 'The red bus goes to the park.', 'Red bus và park đều có trong bài, nhưng xe đỏ không tới park.']
  ],
  M03: [
    [['M03', 'T08'], 'Phủ định không có not', 'Tom hardly ever drinks coffee.', 'Tom often drinks coffee.', 'Hardly ever là gần như không bao giờ, trái với often.'],
    [['T07'], 'Not all khác none', 'Not all the shops are closed.', 'All the shops are closed.', 'Not all là một số đóng, một số vẫn mở.']
  ],
  M04: [
    [['M04'], 'It, they thay cho ai', 'Anna has a dog and a bird. The dog is old. It sleeps all day.', 'The dog sleeps all day.', 'It thay cho the dog, danh từ của câu ngay trước.'],
    [['D03'], 'This + danh từ', 'The children clean the beach on Fridays. This job takes an hour.', 'Cleaning the beach takes an hour.', 'This job gom lại cả việc vừa kể ở câu trước.'],
    [['D04'], 'Those of, the former, the latter', 'We saw a lake and a cave. The latter was dark.', 'The cave was dark.', 'The latter là cái nhắc sau, the former là cái nhắc trước.']
  ],
  M05: [
    [['M05'], 'Some thành all', 'Some students walk to school.', 'All students walk to school.', 'Some chỉ là một phần, không phải tất cả.'],
    [['T04'], 'Đổi tần suất', 'She sometimes cooks.', 'She always cooks.', 'Sometimes và always khác nhau về mức độ.'],
    [['T03'], 'Thêm hoặc bỏ only', 'The cafe sells tea.', 'The cafe sells only tea.', 'Only loại hết mọi thứ khác, bài không nói vậy.'],
    [['T02'], 'Khuyến khích thành bắt buộc', 'Visitors are encouraged to book.', 'Visitors must book.', 'Encouraged là nên, must là bắt buộc.'],
    [['T01'], 'Phần trăm của ai', '60% of the winners were girls.', '60% of the girls won.', 'Một bên tính trên người thắng, một bên tính trên số bạn nữ.'],
    [['T05'], 'Tỉ lệ khác số lượng', 'The share of readers rose from 10% to 20%.', 'The number of readers doubled.', 'Tỉ lệ tăng gấp đôi chưa chắc số người tăng gấp đôi.'],
    [['T06'], 'Một nhóm thành tất cả', 'We asked 50 farmers. Most had a dog.', 'Most farmers have a dog.', 'Bài chỉ hỏi 50 người, không phải mọi nông dân.']
  ],
  M06: [
    [['M06'], 'Có thể thành chắc chắn', 'It may rain tonight.', 'It will rain tonight.', 'May là có thể, will là chắc chắn.'],
    [['T21'], 'Nên thành đang', 'Schools should teach cooking.', 'Schools teach cooking.', 'Should là điều tác giả mong, chưa phải điều đang có.']
  ],
  M07: [
    [['M07'], 'Trước đây khác bây giờ', 'The house was once a school.', 'The house is a school.', 'Was once là ngày trước, nay không còn.'],
    [['T09'], 'Muốn làm khác đã làm', 'They planned to build a bridge.', 'They built a bridge.', 'Planned to là dự định, chưa biết có làm không.'],
    [['T10'], 'Lần đầu ghi lại khác lần đầu có', 'Tea was first recorded there in 1610.', 'People first drank tea there in 1610.', 'Có thể họ đã uống từ trước mà chưa ai ghi lại.'],
    [['T11'], 'Tăng chậm lại khác giảm', 'Sales grew more slowly last year.', 'Sales fell last year.', 'Tăng chậm vẫn là tăng.'],
    [['M23'], 'Kể trước chưa chắc xảy ra trước', 'Paint the wall. Before that, wash it.', 'Wash the wall, then paint it.', 'Nhìn before, after, until để xếp lại thứ tự.'],
    [['D08'], 'Hai bước cùng lúc', 'While the rice cooks, cut the fish.', 'Cook the rice and cut the fish at the same time.', 'While cho biết hai việc diễn ra cùng lúc.']
  ],
  M09: [
    [['M09'], 'Đâu là nguyên nhân', 'The road closed because of the snow.', 'Snow closed the road.', 'Because of, so, led to cho biết cái nào gây ra cái nào.'],
    [['T15'], 'Xảy ra sau thành xảy ra vì', 'The bell rang. Then a dog barked.', 'The dog barked because the bell rang.', 'Then chỉ nói thứ tự, không nói lý do.'],
    [['T16'], 'Đảo nguyên nhân và kết quả', 'He was tired, so he lost.', 'He was tired because he lost.', 'Mệt là nguyên nhân, không phải kết quả.'],
    [['T17'], 'Một lý do thành lý do chính', 'Price was one reason for the change.', 'Price was the main reason for the change.', 'One reason chưa phải the main reason.']
  ],
  M10: [
    [['M10'], 'Đảo vai', 'The dog chased the cat.', 'The cat chased the dog.', 'Cùng các từ, nhưng người làm và người nhận đã đổi chỗ.'],
    [['D09'], 'Cái nào thay cái nào', 'Steel replaced wood in the frame.', 'The frame is now made of steel.', 'Steel replaced wood: steel là cái mới.'],
    [['D10'], 'Từ chỉ vị trí', 'The lamp hangs above the table.', 'The table is below the lamp.', 'Above và below nhìn từ hai phía khác nhau.'],
    [['M08'], 'So sánh ngược', 'Trains are faster than buses, but buses are cheaper.', 'Cheaper: buses. Faster: trains.', 'Mỗi bên hơn ở một mặt khác nhau.'],
    [['D05'], 'Đơn vị của cột', 'The trip is 90 km and takes 2 hours.', 'Time (hours): 2', 'Đọc tên cột và đơn vị trước khi chọn số.']
  ],
  M11: [
    [['M11', 'T14'], 'Bài không nhắc tới', 'Mai has a new bike.', 'Mai has a new red bike.', 'Bài có xe mới nhưng không nói màu gì.'],
    [['T13'], 'Chưa tìm thấy khác không có', 'Nobody has found proof that the story is true.', 'The story is false.', 'Chưa có bằng chứng không có nghĩa là đã sai.'],
    [['T12'], 'So sánh mà bài không so', 'More girls play football now.', 'More girls than boys play football.', 'Bài so bây giờ với trước đây, không so với boys.'],
    [['M12'], 'Tự suy ra thêm', 'Nam is holding an umbrella.', 'It is raining.', 'Nghe hợp lý, nhưng bài không nói trời mưa.']
  ],
  M13: [
    [['M13'], 'Chi tiết che ý chính', 'Bees help farms. They help fruit, nuts and even coffee.', 'How coffee grows', 'Coffee chỉ là một ví dụ, ý chính là bees help farms.'],
    [['M16'], 'Heading quá hẹp', 'The town has new roads, a new school and a new park.', 'A new school', 'Heading chỉ nói một trong ba thay đổi.'],
    [['M15'], 'Heading quá rộng', 'This lake is home to three rare birds.', 'The animals of the world', 'Đoạn chỉ nói một hồ và ba loài chim.'],
    [['N05'], 'Đúng chủ đề, sai quan hệ', 'Cars changed the town.', 'How the town changed cars', 'Cùng nói về cars và town, nhưng ngược chiều.'],
    [['N06'], 'Hai heading gần giống nhau', 'Nobody knows why the birds left.', 'Why the birds left / A mystery about the birds', 'Bài không trả lời why, nên chọn a mystery.']
  ],
  M14: [
    [['M14'], 'Đổi hướng giữa đoạn', 'People thought the plan was good. However, it failed.', 'A plan that failed', 'Ý chính nằm sau however.'],
    [['M24'], 'Chốt khi chưa đọc hết', 'They wanted a red door. In the end they chose blue.', 'The door is blue.', 'Red đến trước nhưng đã bị đổi ở cuối câu.'],
    [['N02'], 'Một chữ cái dùng hai lần', 'NB: You may use any letter more than once.', 'B, C, B', 'Có NB thì đừng gạch bỏ đoạn đã chọn.']
  ],
  M17: [
    [['M17'], 'Đúng một nửa', 'The hotel is old but very clean.', 'The hotel is old and dirty.', 'Old đúng, dirty sai, nên cả câu sai.'],
    [['L04'], 'Hai ý đúng, ghép sai', 'Ann came by bus. Ben came by car.', 'Ann came by car.', 'Ann và car đều có, nhưng không đi với nhau.'],
    [['M20'], 'Mất điều kiện', 'You can swim here if a teacher is with you.', 'You can swim here at any time.', 'Câu hỏi đã bỏ mất phần if.'],
    [['N03'], 'If khác only if', 'You get a prize if you finish.', 'You get a prize only if you finish.', 'Only if nghĩa là không còn cách nào khác.'],
    [['N04'], 'Whether or not, regardless of', 'We will go whether or not it rains.', 'Rain will not stop us.', 'Whether or not: có hay không cũng vậy.']
  ],
  M18: [
    [['M18'], 'Nhầm người nói', 'Kim likes the film. Leo does not.', 'Leo likes the film.', 'Ý thích phim là của Kim.'],
    [['N01'], 'Người này kể ý người kia', 'Leo says Kim found the key first.', 'Kim found the key. Leo only reports it.', 'Người kể lại khác với người làm hay người nghĩ ra.'],
    [['T18'], 'Mọi người nghĩ khác tác giả nghĩ', 'Many people believe cats are lazy.', 'The writer thinks cats are lazy.', 'Many people believe chưa phải ý của tác giả.'],
    [['T19'], 'Nhường một ý rồi mới nói ý mình', 'The phone is cheap, but I would not buy it.', 'The writer recommends the phone.', 'Ý thật của tác giả nằm sau but.'],
    [['T20'], 'Từ để lộ thái độ', 'Sadly, the old cinema has closed.', 'The writer is sorry that the cinema closed.', 'Sadly cho biết tác giả thấy tiếc.']
  ],
  M19: [
    [['M19'], 'Đúng nhưng không trả lời câu hỏi', 'Lan bought a hat in Hue in May.', 'When did she buy it? In Hue.', 'Hue đúng theo bài, nhưng câu hỏi là when.'],
    [['L01'], 'Nhắc chi tiết để làm gì', 'Small things can be strong. An ant lifts a big leaf.', 'Why does the writer mention the ant? To give an example.', 'Hỏi lý do nhắc tới, không hỏi con kiến làm gì.'],
    [['L02'], 'Tên của cả bài', 'The text tells of a park: its trees, its lake, its birds.', 'Best title: The Lake / Life in a Park', 'The Lake đúng nhưng chỉ là một phần của bài.'],
    [['L03'], 'Thái độ của tác giả', 'The plan is clever, and I hope it works.', 'The writer feels hopeful.', 'Tìm từ khen, chê, mong, lo của chính tác giả.']
  ],
  M22: [
    [['M22'], 'Sai dạng từ', 'The boys swim every day.', 'Every day the boys go ______.', 'Sau go cần swimming, không phải swim.'],
    [['D07'], 'Chỗ trống cần tính từ', 'The water is cold and it has a strong taste.', 'The water feels ______.', 'Sau feels cần tính từ: cold.'],
    [['M21'], 'Quá số từ cho phép', 'She has a small red car.', 'ONE WORD ONLY: She drives a small red ______.', 'Small red đã có sẵn, chỉ điền car.']
  ]
};
/* the traps of a monster on one road at one difficulty: those its questions there really train */
window.trapsOf = (m, r, lv) => { const has = new Set((((FORMS[lv] || {})[r] || {})[m] || []).map(q => q[6])), l = (INTROS[m] || []).filter(t => t[0].some(k => has.has(k))); return l.length ? l : INTROS[m] || []; };
