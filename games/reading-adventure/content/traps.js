/* The 42 kinds of trap the teacher approved on 2027-01-01, folded into the 24 monsters: no new monster to remember, each keeps one idea (its `counter` in curriculum.js) and asks about all its kinds.
   KINDS[code] = [monster, road, what it is]. TRAPS[difficulty][road][monster] = [[code, passage, question, answer, why, proof]], put before the older questions of forms.js, so a class meets them first.
   The answer: T F N or Y N G on those islands, a word for a gap, [options, right one] to choose from. A code is kept as the 7th part of a question; content.test.js fails when a kind has no question at a difficulty. Drafts by Claude. */
(() => {
  window.KINDS = {
    T01: ['M05', 'TFNG', 'Đảo nhóm gốc của phần trăm'], T02: ['M05', 'TFNG', 'Khuyến khích thành bắt buộc'], T03: ['M05', 'TFNG', 'Thêm hoặc bỏ only'], T04: ['M05', 'TFNG', 'Đổi tần suất'], T05: ['M05', 'TFNG', 'Nhầm tỉ lệ với số lượng'], T06: ['M05', 'TFNG', 'Từ mẫu khảo sát ra tất cả'],
    T07: ['M03', 'TFNG', 'Not all khác none'], T08: ['M03', 'TFNG', 'Phủ định không có not'],
    T09: ['M07', 'TFNG', 'Muốn làm thành đã làm'], T10: ['M07', 'TFNG', 'Lần đầu ghi nhận thành lần đầu xảy ra'], T11: ['M07', 'TFNG', 'Tăng chậm lại thành giảm'],
    T12: ['M11', 'TFNG', 'Xu hướng thành so sánh với nhóm khác'], T13: ['M11', 'TFNG', 'Chưa có bằng chứng thành đã chứng minh là sai'], T14: ['M11', 'TFNG', 'Câu hai vế, một vế không có căn cứ'],
    T15: ['M09', 'TFNG', 'Xảy ra sau thành xảy ra vì'], T16: ['M09', 'TFNG', 'Đảo nguyên nhân và kết quả'], T17: ['M09', 'TFNG', 'Một nguyên nhân thành nguyên nhân chính'],
    T18: ['M18', 'YNNG', 'Niềm tin chung, không phải ý tác giả'], T19: ['M18', 'YNNG', 'Nhượng bộ rồi mới nêu ý mình'], T20: ['M18', 'YNNG', 'Từ bộc lộ thái độ'], T21: ['M06', 'YNNG', 'Nên như vậy thành đang như vậy'],
    D01: ['M02', 'SC', 'Từ trông giống nhưng khác nghĩa'], D02: ['M02', 'SC', 'Con số viết theo cách khác'], D03: ['M04', 'SUM', 'This cộng danh từ'], D04: ['M04', 'SUM', 'Those of, that of, the former'], D05: ['M08', 'NOTE', 'Đơn vị của cột'], D06: ['M02', 'SUM', 'Summary có hộp từ'],
    D07: ['M22', 'SC', 'Chỗ trống cần tính từ'], D08: ['M23', 'FLOW', 'Hai bước cùng lúc'], D09: ['M10', 'DIA', 'Cái nào thay cái nào'], D10: ['M10', 'DIA', 'Từ chỉ vị trí'], D11: ['M01', 'SA', 'Một từ nhiều nghĩa'],
    N01: ['M18', 'MF', 'Ý người này do người kia kể lại'], N02: ['M24', 'MI', 'Một chữ cái dùng hai lần'], N03: ['M20', 'MSE', 'If thành only if'], N04: ['M20', 'MSE', 'Whether or not, regardless of'], N05: ['M15', 'MH', 'Heading đúng chủ đề, sai quan hệ'], N06: ['M16', 'MH', 'Hai heading gần giống nhau'],
    L01: ['M19', 'MC1', 'Tác giả nhắc chi tiết để làm gì'], L02: ['M19', 'MC1', 'Tên của cả bài'], L03: ['M12', 'MC1', 'Thái độ của tác giả'], L04: ['M17', 'MC1', 'Ý đúng nhưng ghép sai']
  };
  const TRAPS = {
    4: {
      TFNG: {
        M05: [
          ['T01', 'Most of the children in the pool are girls.', 'Most of the girls in the town are in the pool.', 'N', 'Most tính trên trẻ em trong hồ bơi, không tính trên các bạn gái trong thị trấn.', 'Most of the children in the pool'],
          ['T02', 'You can wear a hat at school if you want.', 'Students must wear a hat at school.', 'F', 'Can và if you want là được chọn, trái với must.', 'if you want'],
          ['T03', 'Only teachers use the blue door.', 'Students use the blue door too.', 'F', 'Only teachers nghĩa là học sinh không dùng.', 'Only teachers'],
          ['T04', 'Mai usually has rice for lunch.', 'Mai has rice for lunch on most days.', 'T', 'Usually nghĩa là hầu hết các ngày.', 'usually has rice'],
          ['T05', 'Class A has 10 boys and 10 girls. Class B has 12 boys and 30 girls.', 'Class B has more boys than Class A.', 'T', '12 nhiều hơn 10, dù lớp B có nhiều bạn gái hơn.', 'Class B has 12 boys'],
          ['T06', 'We asked ten students in one class. They all like music.', 'All the students in the school like music.', 'N', 'Chỉ hỏi mười bạn, không biết cả trường.', 'ten students in one class']],
        M03: [
          ['T07', 'Not all the shops are closed. The bakery is open.', 'All the shops are closed.', 'F', 'Not all nghĩa là vẫn có cửa hàng mở.', 'The bakery is open'],
          ['T08', 'My grandfather hardly ever watches TV.', 'My grandfather watches very little TV.', 'T', 'Hardly ever nghĩa là gần như không bao giờ.', 'hardly ever']],
        M07: [
          ['T09', 'Last summer Lan wanted to buy a bike.', 'Lan bought a bike last summer.', 'N', 'Wanted to chỉ là muốn, không biết đã mua chưa.', 'wanted to buy a bike'],
          ['T10', 'People first wrote about the lake in 1900.', 'Nobody knew about the lake before 1900.', 'N', 'First wrote là lần đầu viết lại, không phải lần đầu biết.', 'first wrote about the lake'],
          ['T11', 'The baby grew 5 centimetres in May and 2 centimetres in June.', 'The baby was taller at the end of June than at the end of May.', 'T', 'Lớn chậm hơn nhưng vẫn lớn thêm 2 cm.', '2 centimetres in June']],
        M11: [
          ['T12', 'More and more people in our town ride bikes.', 'In our town, more people ride bikes than drive cars.', 'N', 'Bài so với trước đây, không so với số người lái xe.', 'More and more people'],
          ['', 'The cafe is closed on Sunday and Monday.', 'You cannot have lunch at the cafe on Sunday.', 'T', 'Đóng cửa Chủ nhật thì không ăn trưa ở đó được.', 'closed on Sunday'],
          ['T13', 'We looked for fish in the river but did not see any.', 'There are no fish in the river.', 'N', 'Không thấy không có nghĩa là không có.', 'did not see any'],
          ['T14', 'Tom is from London. He likes the piano.', 'Tom is from London and teaches the piano.', 'N', 'Vế đầu đúng, vế teaches không có trong bài.', 'He likes the piano']],
        M09: [
          ['T15', 'Ben ate some cake. Then he went to bed.', 'Ben went to bed because he ate some cake.', 'N', 'Then chỉ nói thứ tự, không nói lý do.', 'Then he went to bed'],
          ['T16', 'The dog barked because the bell rang.', 'The bell rang because the dog barked.', 'F', 'Chuông reo trước và là nguyên nhân.', 'because the bell rang'],
          ['T17', 'Ann is happy for two reasons: her friends are here and the sun is out.', 'The sun is one reason why Ann is happy.', 'T', 'Two reasons: nắng là một trong hai lý do.', 'for two reasons'],
          ['T17', 'Leo is late. One reason is the rain.', 'The rain is the main reason why Leo is late.', 'N', 'One reason không nói đó là lý do chính.', 'One reason is the rain']] },
      YNNG: {
        M18: [
          ['T18', 'Many people say that cats are lazy. I have two cats.', 'Cats are lazy.', 'G', 'Many people say là ý của người khác, người viết chưa nói mình nghĩ gì.', 'Many people say'],
          ['T19', 'Yes, the new school is small. But it is the best school in town.', 'The new school is a good one.', 'Y', 'Ý chính của người viết đứng sau But.', 'it is the best school in town'],
          ['T20', 'Sadly, the old tree in the garden has gone.', 'It is good that the old tree has gone.', 'N', 'Sadly cho biết người viết tiếc cái cây.', 'Sadly']],
        M06: [['T21', 'Every child should have a pet.', 'Every child has a pet.', 'G', 'Should là nên, không phải đang có.', 'should have a pet']] },
      SC: {
        M02: [
          ['D01', 'The kitchen is quite big. The garden is quiet.', 'There is no noise in the ______.', 'garden', 'Quiet là yên tĩnh, quite là khá.', 'The garden is quiet'],
          ['D02', 'Half of the twenty eggs are brown. The cups are blue.', 'Ten ______ are brown.', 'eggs', 'Half of twenty là ten.', 'Half of the twenty eggs']],
        M22: [['D07', 'The soup is hot, so wait before you eat it.', 'Do not eat the soup when it is very ______.', 'hot', 'Sau is very cần tính từ.', 'The soup is hot']] },
      SUM: {
        M04: [
          ['D03', 'Every Friday the children clean the beach. This job takes one hour.', 'The children need one hour to clean the ______.', 'beach', 'This job là việc clean the beach.', 'clean the beach. This job'],
          ['D04', 'The windows of the school are bigger than those of the house.', 'The house has smaller ______ than the school.', 'windows', 'Those thay cho the windows.', 'those of the house']],
        M02: [['D06', 'The old car was very cheap, so Sam bought it.', 'Sam bought the car because of its low ______.', [['price', 'colour', 'speed', 'age'], 0], 'Cheap nghĩa là low price. Từ trong hộp không có trong bài.', 'very cheap']] },
      NOTE: { M08: [['D05', 'The boat trip takes 30 minutes. It costs 2 dollars for a child and 5 dollars for an adult.', '# Ticket | Price (dollars) | Time (minutes) // Child | 2 | 30 // Adult | ______ | 30', '#5', 'Cột hỏi dollars, không hỏi minutes.', '5 dollars for an adult']] },
      FLOW: { M23: [['D08', 'While the rice cooks, cut the fish. Then put them together.', 'Cook the rice and cut the ______ >> Put them together', 'fish', 'While nghĩa là hai việc cùng lúc.', 'While the rice cooks, cut the fish']] },
      DIA: {
        M10: [
          ['D09', 'We took the picture off the wall and put a clock in its place. The books are on the table.', 'On the wall now | a ______ // On the table | books', 'clock', 'In its place: clock thay cho picture.', 'put a clock in its place'],
          ['D10', 'The bed is between the door and the window. A box is under the bed.', 'Between the door and the window | a bed // Under the bed | a ______', 'box', 'Between là ở giữa, under là bên dưới.', 'A box is under the bed']] },
      SA: { M01: [['D11', 'Tom left his watch at home. He likes to watch birds.', 'What does Tom like to look at?', 'birds', 'Watch ở câu sau là động từ, nghĩa là look at.', 'likes to watch birds']] },
      MC1: {
        M19: [
          ['L01', 'Small animals can be very strong. An ant can carry a big leaf.', 'Why does the writer talk about the ant?', [['To show that small animals can be strong', 'To say that ants like to eat leaves', 'To tell us where ants live', 'To say that leaves are heavy'], 0], 'Con kiến là ví dụ cho câu đứng trước.', 'Small animals can be very strong'],
          ['L02', 'My town has a big park. It also has a good library and a new pool. I love my life here.', 'What is the best title for the text?', [['A good place to live', 'The new pool in my town', 'Books in the library', 'How to make a park'], 0], 'Park, library và pool đều cho thấy nơi này đáng sống.', 'I love my life here']],
        M12: [['L03', 'At the restaurant we waited two hours for our food, and then it was cold.', 'How does the writer feel about the restaurant?', [['Very pleased', 'Not happy', 'Surprised by the prices', 'Excited to go back'], 1], 'Chờ lâu và đồ ăn nguội cho thấy không hài lòng.', 'and then it was cold']],
        M17: [['L04', 'Anna has a black cat and a white dog.', 'What is true about Anna’s animals?', [['The cat is white', 'The dog is black', 'The dog is white', 'The cat and the dog are black'], 2], 'Phải ghép đúng màu với đúng con vật.', 'a white dog']] }
    },
    5: {
      TFNG: {
        M05: [
          ['T01', 'Nearly 80% of the shops that closed last year sold clothes.', 'Most clothes shops closed last year.', 'N', '80% tính trên số cửa hàng đóng cửa, không tính trên số cửa hàng quần áo.', '80% of the shops that closed'],
          ['T02', 'Staff are encouraged to cycle to work.', 'Staff must cycle to work.', 'F', 'Encouraged là được khuyến khích, trái với must.', 'encouraged to cycle'],
          ['T03', 'The orchid grows on the northern slopes.', 'The orchid grows only on the northern slopes.', 'N', 'Bài không nói nơi khác có hay không.', 'grows on the northern slopes'],
          ['T04', 'Guides sometimes take visitors into the cave.', 'Visitors are always taken into the cave.', 'F', 'Sometimes trái với always.', 'sometimes take visitors'],
          ['T05', 'In 2010, 30 of the 100 club members were women. Today 50 of the 200 members are women.', 'There are more women in the club today than in 2010.', 'T', 'Tỉ lệ giảm từ 30% xuống 25%, nhưng số người tăng từ 30 lên 50.', '50 of the 200 members are women'],
          ['T06', 'All forty farmers interviewed in the valley use the new seed.', 'Every farmer who was interviewed uses the new seed.', 'T', 'Câu hỏi giữ đúng nhóm được hỏi, không mở ra mọi nông dân.', 'All forty farmers interviewed']],
        M03: [
          ['T07', 'Not all of the rooms have been restored, though the library has.', 'None of the rooms have been restored.', 'F', 'Library đã được sửa, vậy không phải none.', 'though the library has'],
          ['T08', 'The path is hardly ever used in winter.', 'People often use the path in winter.', 'F', 'Hardly ever nghĩa là gần như không, trái với often.', 'hardly ever used']],
        M07: [
          ['T09', 'The explorer hoped to reach the lake before winter.', 'The explorer reached the lake before winter.', 'N', 'Hoped to không cho biết kết quả.', 'hoped to reach the lake'],
          ['T10', 'The disease was first recorded in 1850.', 'The disease first appeared in 1850.', 'N', 'Bệnh có thể có từ trước mà chưa ai ghi lại.', 'first recorded in 1850'],
          ['T11', 'Sales rose by 8% in 2022 and by 3% in 2023.', 'Sales fell in 2023.', 'F', 'Năm 2023 vẫn tăng, chỉ tăng ít hơn.', 'by 3% in 2023']],
        M11: [
          ['T12', 'Electric bikes have become increasingly popular with commuters.', 'Commuters prefer electric bikes to ordinary bikes.', 'N', 'Bài so bây giờ với trước kia, không so hai loại xe.', 'increasingly popular'],
          ['', 'The pool is open every day except on public holidays.', 'On public holidays the pool is closed.', 'T', 'Except on public holidays nghĩa là ngày lễ đóng cửa.', 'except on public holidays'],
          ['T13', 'Researchers have found no evidence that the herb improves memory.', 'Researchers have proved that the herb does not improve memory.', 'N', 'Chưa tìm thấy bằng chứng khác với đã chứng minh là không.', 'found no evidence'],
          ['T14', 'The bridge was designed by a Danish engineer.', 'The bridge was designed by a Danish engineer and paid for by the state.', 'N', 'Vế đầu đúng, vế sau không được nhắc tới.', 'designed by a Danish engineer']],
        M09: [
          ['T15', 'Ticket sales rose after the museum repainted its entrance.', 'Repainting the entrance caused ticket sales to rise.', 'N', 'After chỉ nói thứ tự, không nói nguyên nhân.', 'after the museum repainted its entrance'],
          ['T16', 'The mill closed because the river had dried up.', 'The river dried up because the mill closed.', 'F', 'Sông cạn trước và là nguyên nhân.', 'because the river had dried up'],
          ['T17', 'Overfishing is one of the causes of the decline.', 'The decline has more than one cause.', 'T', 'One of the causes nghĩa là còn nguyên nhân khác.', 'one of the causes'],
          ['T17', 'Noise is one reason why the birds left the harbour.', 'The birds left the harbour mainly because of noise.', 'N', 'One reason không nói đó là lý do chính.', 'Noise is one reason']] },
      YNNG: {
        M18: [
          ['T18', 'It is widely believed that the tower is haunted.', 'The tower is haunted.', 'G', 'Widely believed là ý của mọi người, tác giả chưa nói gì.', 'It is widely believed'],
          ['T19', 'Admittedly, the scheme is expensive. Its benefits, however, far outweigh the cost.', 'The scheme is worth the money.', 'Y', 'Ý chính của tác giả đứng sau however.', 'far outweigh the cost'],
          ['T20', 'The so-called improvement has left the square without a single tree.', 'The change has made the square better.', 'N', 'So-called cho thấy tác giả không coi đó là improvement.', 'so-called improvement']],
        M06: [['T21', 'Every school ought to have a garden.', 'Every school has a garden.', 'G', 'Ought to là mong muốn, không phải hiện trạng.', 'ought to have a garden']] },
      SC: {
        M02: [
          ['D01', 'The economic plan was adopted. The more economical design was not.', 'The cheaper ______ was not accepted.', 'design', 'Economical là tiết kiệm, economic là thuộc về kinh tế.', 'The more economical design was not'],
          ['D02', 'Three quarters of the beetles survived the winter, but only one in ten of the butterflies did.', 'Ninety per cent of the ______ died during the winter.', 'butterflies', 'Một trên mười sống nghĩa là 90% chết.', 'only one in ten of the butterflies']],
        M22: [['D07', 'The clay must be dry before it is painted.', 'Paint the clay only when it is ______.', 'dry', 'Sau is cần tính từ.', 'The clay must be dry']] },
      SUM: {
        M04: [
          ['D03', 'Farmers began to plant two crops in one field. This practice kept the soil rich.', 'The soil stayed healthy because two ______ were grown together.', 'crops', 'This practice chỉ cả việc trồng hai loại cây.', 'two crops in one field. This practice'],
          ['D04', 'The leaves of the oak fall earlier than those of the beech.', 'Beech ______ stay on the tree longer.', 'leaves', 'Those thay cho the leaves.', 'those of the beech']],
        M02: [['D06', 'The lighthouse was costly to heat, so it was sold.', 'The lighthouse was sold because keeping it warm was ______.', [['dangerous', 'expensive', 'slow', 'popular'], 1], 'Costly là expensive. Từ trong hộp không có trong bài.', 'costly to heat']] },
      NOTE: { M08: [['D05', 'The pump runs on sunlight. It moves 40 litres a minute, or 2,400 an hour.', '# Pump // Power: sunlight // Water moved: ______ litres per hour', '#2,400|2400', 'Số 40 tính theo phút, chỗ trống hỏi theo giờ.', '2,400 an hour']] },
      FLOW: { M23: [['D08', 'While the dough rests, the filling is cooked. The two are then combined.', 'Let the dough rest and cook the ______ >> Combine the two', 'filling', 'While nghĩa là cùng lúc, không phải bước sau.', 'the filling is cooked']] },
      DIA: {
        M10: [
          ['D09', 'In the attic, the builders replaced the wooden beam with a steel rod.', 'Attic before | a wooden beam // Attic today | a steel ______', 'rod', 'Replaced A with B: B là cái còn lại.', 'with a steel rod'],
          ['D10', 'The inlet lies opposite the chimney, and a drain runs beneath both.', 'Facing each other | inlet and chimney // Under both | a ______', 'drain', 'Opposite là đối diện, beneath là bên dưới.', 'a drain runs beneath both']] },
      SA: { M01: [['D11', 'The plant made glass until 1990. A rare plant still grows in its yard.', 'What did the plant produce?', 'glass', 'Plant trong câu hỏi là nhà máy, không phải cái cây.', 'The plant made glass']] },
      MC1: {
        M19: [
          ['L01', 'Habits can change quickly. One town gave up plastic bags within a month.', 'Why does the writer mention the town?', [['To ask readers to stop using plastic bags', 'To show how fast people can change', 'To explain how plastic bags are made', 'To describe life in a small town'], 1], 'Ví dụ phục vụ câu đứng trước nó.', 'Habits can change quickly'],
          ['L02', 'The first bicycles had no pedals. Later ones were fast but hard to balance. Only the modern design suited everyone.', 'What is the best title for the text?', [['Bicycles without pedals', 'The dangers of riding too fast', 'The search for a bicycle for all', 'Why people stopped walking to work'], 2], 'Câu đầu chỉ là bước đầu của cả câu chuyện.', 'Only the modern design suited everyone']],
        M12: [['L03', 'The new library is, to put it kindly, an unusual shape.', 'What is the writer’s attitude to the design?', [['Critical', 'Proud', 'Admiring', 'Uninterested'], 0], 'To put it kindly cho thấy lời chê được nói giảm.', 'to put it kindly']],
        M17: [['L04', 'The architect won a prize for the library and later designed the station.', 'What does the text say about the architect?', [['The station won him a prize', 'The library was built after the station', 'The station came after the prize', 'The prize paid for the library'], 2], 'Prize gắn với library, không gắn với station.', 'later designed the station']] },
      MF: { M18: [['N01', 'According to Hale, Moss was wrong to call the bones human. Price has not yet seen them.', 'The bones belonged to a person.', [['Hale', 'Moss', 'Price'], 1], 'Hale chỉ thuật lại và phản đối ý của Moss.', 'Moss was wrong to call the bones human']] },
      MI: { M24: [['N02', 'A  Reyes found the oldest tools on the island and later drew the first map of the site.\nB  Ito measured the age of the tools in his laboratory.\nC  The site is closed in winter because of the wind.', '# You may use any letter more than once. // 1. a discovery | A // 2. the making of a plan of the place | ______', 'A', 'Đoạn A đã dùng cho câu 1 nhưng vẫn đúng cho câu 2.', 'drew the first map of the site']] },
      MSE: {
        M20: [
          ['N03', 'If the alarm sounds, the doors lock. A guard can also lock them by hand.', 'The doors', [['lock only when the alarm sounds.', 'lock whenever the alarm sounds.', 'never lock during an alarm.', 'cannot be locked by a guard.'], 1], 'If không có nghĩa là only if: bảo vệ cũng khoá được.', 'If the alarm sounds, the doors lock'],
          ['N04', 'The market takes place whether or not it rains.', 'Rain', [['is the only reason to cancel the market.', 'makes the market move indoors.', 'brings more people to the market.', 'does not stop the market.'], 3], 'Whether or not nghĩa là mưa không ảnh hưởng.', 'whether or not it rains']] },
      MH: {
        M15: [['N05', 'Since the dam was built, fewer fish reach the lake, birds have left and two villages have lost their water.', 'Choose the correct heading for the paragraph.', [['Why the dam was built', 'How a dam changed the area', 'Ways of building a strong dam', 'Fish that live in the lake'], 1], 'Đoạn nói kết quả, không nói lý do xây.', 'Since the dam was built']],
        M16: [['N06', 'The museum first lent paintings to schools, then costumes, and now even dinosaur bones.', 'Choose the correct heading for the paragraph.', [['A growing number of loans', 'The cost of lending works of art', 'A wider range of loans', 'Schools that own paintings'], 2], 'Nhiều loại đồ hơn, bài không nói số lượt mượn.', 'and now even dinosaur bones']] }
    },
    7: {
      TFNG: {
        M05: [
          ['T01', 'Of the manuscripts lost in the fire, nine in ten had been written in Latin.', 'Most of the library’s Latin manuscripts were lost in the fire.', 'N', 'Chín phần mười tính trên số bản bị cháy, không tính trên mọi bản Latin.', 'Of the manuscripts lost in the fire'],
          ['T02', 'Members are urged, though not obliged, to attend the annual meeting.', 'Attendance at the annual meeting is voluntary.', 'T', 'Not obliged nghĩa là không bắt buộc.', 'though not obliged'],
          ['T03', 'The technique survives in the mountain villages and nowhere else on the island.', 'On the island, the technique is found only in the mountain villages.', 'T', 'Nowhere else tương đương only.', 'nowhere else on the island'],
          ['T04', 'The harbour seldom freezes, but when it does the ferries may stop for weeks.', 'The harbour freezes in most winters.', 'F', 'Seldom là hiếm khi, trái với most winters.', 'seldom freezes'],
          ['T05', 'The share of residents who cycle fell from 30% to 25% while the population of the town doubled.', 'Fewer residents cycle than before.', 'F', '30 trên 100 người thành 50 trên 200 người: số người đạp xe tăng.', 'the population of the town doubled'],
          ['T06', 'Every patient in the trial, all of them men over sixty, slept better.', 'The treatment helps women to sleep better.', 'N', 'Thử nghiệm chỉ có nam trên sáu mươi tuổi.', 'all of them men over sixty']],
        M03: [
          ['T07', 'Not every critic was hostile to the play; two of the most influential defended it at length.', 'All the critics disliked the play.', 'F', 'Not every, và có hai người bênh vực.', 'Not every critic was hostile'],
          ['T08', 'Barely a page of the notebook is free of corrections.', 'Most pages of the notebook contain corrections.', 'T', 'Barely a page is free nghĩa là gần như trang nào cũng có sửa.', 'Barely a page']],
        M07: [
          ['T09', 'The architect had intended to crown the tower with a dome.', 'The tower was given a dome.', 'N', 'Had intended là dự định, không cho biết kết quả.', 'had intended to crown'],
          ['T10', 'The earliest surviving record of the festival dates from 1640.', 'The festival was held for the first time in 1640.', 'N', '1640 là tuổi của ghi chép cũ nhất còn lại, không phải của lễ hội.', 'earliest surviving record'],
          ['T11', 'Growth in passenger numbers slowed from 9% to 2% a year after the fare increase.', 'Passenger numbers continued to rise after the fare increase.', 'T', 'Chậm lại còn 2% nhưng vẫn là tăng.', 'slowed from 9% to 2%']],
        M11: [
          ['T12', 'Over the past decade the novel has found an ever larger audience abroad.', 'The novel has more readers abroad than at home.', 'N', 'Bài so với mười năm trước, không so với trong nước.', 'an ever larger audience abroad'],
          ['', 'The archive admits readers by appointment alone.', 'Readers cannot use the archive without an appointment.', 'T', 'By appointment alone nghĩa là không hẹn thì không vào được.', 'by appointment alone'],
          ['T13', 'Excavations have so far produced no sign that the settlement was ever attacked.', 'The settlement was never attacked.', 'N', 'Chưa thấy dấu vết không có nghĩa là chuyện đó không xảy ra.', 'so far produced no sign'],
          ['T14', 'The comet was first seen by a farmer and named after her.', 'The comet was discovered by a farmer and named after her daughter.', 'F', 'Vế đầu đúng, vế sau trái với named after her.', 'named after her']],
        M09: [
          ['T15', 'Within months of the editor’s departure, the magazine had lost half its readers.', 'Readers abandoned the magazine because the editor had left.', 'N', 'Within months of chỉ nói thời gian.', 'Within months of the editor’s departure'],
          ['T16', 'It was the town’s wealth that drew merchants to it, not the merchants who made it wealthy.', 'The merchants came because the town was already rich.', 'T', 'Giàu có trước và là nguyên nhân, thương nhân tới sau.', 'not the merchants who made it wealthy'],
          ['T17', 'Drought contributed to the city’s decline, as did war and the loss of its trade routes.', 'Drought was the main cause of the city’s decline.', 'N', 'Ba nguyên nhân, bài không nói cái nào lớn nhất.', 'Drought contributed to']] },
      YNNG: {
        M18: [
          ['T18', 'The painting is generally held to be a late work, a view first put forward in 1920.', 'The painting is a late work.', 'G', 'Generally held là ý chung, tác giả chưa nói mình đồng ý hay không.', 'is generally held to be'],
          ['T19', 'It is true that the reform was slow and pleased nobody at first. It was, for all that, the wisest decision of the decade.', 'The reform was a mistake.', 'N', 'It is true that chỉ là nhượng bộ, ý chính đứng sau for all that.', 'the wisest decision of the decade'],
          ['T20', 'The committee has, in its wisdom, decided to close the one museum that people actually visit.', 'The committee was right to close the museum.', 'N', 'In its wisdom là nói mỉa.', 'in its wisdom']],
        M06: [['T21', 'Letters of this kind deserve to be read in every school.', 'Letters of this kind are read in every school.', 'G', 'Deserve to be read là nên, không phải đang được đọc.', 'deserve to be read']] },
      SC: {
        M02: [
          ['D01', 'The principal objection concerned cost; the principle itself was never questioned.', 'The main ______ was about money.', 'objection', 'Principal là chính, principle là nguyên tắc.', 'The principal objection concerned cost'],
          ['D02', 'Some two thirds of the letters were burned, along with one in twenty of the maps.', 'All but five per cent of the ______ escaped the fire.', 'maps', 'Một trên hai mươi là năm phần trăm.', 'one in twenty of the maps']],
        M22: [['D07', 'Once the resin has hardened, the surface can be polished, though the edges remain fragile.', 'After hardening, the edges are still ______.', 'fragile', 'Sau are still cần tính từ.', 'the edges remain fragile']] },
      SUM: {
        M04: [
          ['D03', 'Glassmakers began to add lead to their mixture in the 1670s. This refinement, costly though it was, gave the glass its clarity.', 'The glass became clearer thanks to the addition of ______.', 'lead', 'This refinement chỉ cả việc thêm lead.', 'add lead to their mixture'],
          ['D04', 'Two copies survive, in Lisbon and in Ghent. The former lacks its cover, the latter a map.', 'The Lisbon copy has lost its ______.', 'cover', 'The former là cái nhắc trước: Lisbon.', 'The former lacks its cover']],
        M02: [['D06', 'The mayor’s account, far from settling the dispute, gave both sides fresh grounds for complaint.', 'The mayor’s account made the dispute ______.', [['shorter', 'clearer', 'worse', 'famous'], 2], 'Fresh grounds for complaint nghĩa là tranh cãi thêm.', 'gave both sides fresh grounds for complaint']] },
      NOTE: { M08: [['D05', 'The aqueduct, 50 kilometres long, delivered some 200 litres a second, or about 17 million a day.', '# Aqueduct // Length: 50 kilometres // Flow per day: ______ million litres', '#17', 'Số 200 tính theo giây, chỗ trống hỏi theo ngày.', 'about 17 million a day']] },
      FLOW: { M23: [['D08', 'As the copper is being heated, the mould is lined with ash, so that both are ready for pouring at the same moment.', 'The copper is heated and ash is put into the ______ >> The metal is poured', 'mould', 'As nghĩa là cùng lúc, hai việc chung một bước.', 'the mould is lined with ash']] },
      DIA: {
        M10: [
          ['D09', 'In the rebuilt lock, iron gates took the place of the oak ones, and a motor was substituted for the original windlass.', 'Gates today | iron // What moves them today | a ______', 'motor', 'A was substituted for B: A là cái mới.', 'a motor was substituted for the original windlass'],
          ['D10', 'The cistern lies directly beneath the courtyard; adjacent to it, at the same depth, is a vaulted store.', 'Under the courtyard | a cistern // Next to the cistern | a vaulted ______', 'store', 'Adjacent to là ngay bên cạnh.', 'adjacent to it, at the same depth, is a vaulted store']] },
      SA: { M01: [['D11', 'The current in the strait was strong. The current owner of the ferry therefore bought a heavier anchor.', 'What did the present owner buy?', 'anchor', 'Current owner là chủ hiện tại, không phải dòng nước.', 'bought a heavier anchor']] },
      MC1: {
        M19: [
          ['L01', 'Precision is not the same as accuracy. A clock that is always exactly eleven minutes slow is a model of precision, and useless for catching a train.', 'Why does the writer refer to a clock?', [['To complain about trains that run late', 'To explain how two ideas differ', 'To show that old clocks are unreliable', 'To recommend a more accurate clock'], 1], 'Đồng hồ là ví dụ cho câu đầu.', 'Precision is not the same as accuracy'],
          ['L02', 'Rubber was first a toy, then a curiosity that rubbed out pencil marks. Only after a century of melting boots did anyone make it withstand the weather, and only then did industry want it.', 'What is the best title for the text?', [['The boots that melted in the sun', 'Who invented the pencil?', 'The slow rise of a useful material', 'Children’s toys of the past century'], 2], 'Toy, pencil và boots là các chặng của một câu chuyện.', 'only then did industry want it']],
        M12: [['L03', 'The guidebook assures us that the hotel has “character”, by which it appears to mean that nothing works.', 'What is the writer’s tone in describing the hotel?', [['Nostalgic', 'Grateful', 'Neutral', 'Mocking'], 3], 'Character trong ngoặc kép rồi nothing works là giọng chế giễu.', 'nothing works']],
        M17: [['L04', 'Moreau photographed the comet in 1910 and mapped the crater in 1923, the year in which his assistant published the photographs.', 'What happened in 1923?', [['Moreau photographed the comet', 'Moreau published his photographs himself', 'The assistant mapped the crater', 'The comet pictures were published'], 3], 'Đúng năm, đúng người và đúng việc.', 'his assistant published the photographs']] },
      MF: { M18: [['N01', 'Arden reports that Beck, unlike her teacher Voss, regarded the map as a forgery. Arden himself offers no opinion.', 'The map is not genuine.', [['Arden', 'Beck', 'Voss'], 1], 'Arden chỉ thuật lại, forgery là ý của Beck.', 'Beck, unlike her teacher Voss, regarded the map as a forgery']] },
      MI: { M24: [['N02', 'A  The tower took forty years to build.\nB  Its stone came from an abbey, whose monks had themselves taken it from a Roman wall.\nC  Visitors now enter through the old kitchen.', '# You may use any letter more than once. // 1. the source of a building material | B // 2. something that was reused more than once | ______', 'B', 'Đoạn B đã dùng cho câu 1 nhưng vẫn đúng cho câu 2.', 'whose monks had themselves taken it from a Roman wall']] },
      MSE: {
        M20: [
          ['N03', 'Any member who misses three meetings loses the right to vote. The same penalty applies to unpaid fees.', 'A member who cannot vote', [['must have missed three meetings.', 'has certainly paid the fees.', 'may have failed to pay the fees.', 'is free to miss any meeting.'], 2], 'Vắng ba buổi không phải lý do duy nhất.', 'The same penalty applies to unpaid fees'],
          ['N04', 'The grant is paid in full regardless of the outcome, even if the experiment has to be abandoned.', 'Failure of the experiment', [['has no effect on the grant.', 'reduces the grant by half.', 'delays payment of the grant.', 'is a condition of the grant.'], 0], 'Regardless of nghĩa là kết quả không ảnh hưởng.', 'regardless of the outcome']] },
      MH: {
        M15: [['N05', 'The ferry was cancelled, then the cannery shut, then the school. Each closure gave another family a reason to leave the island, and each departure made the next closure more likely.', 'Choose the correct heading for the paragraph.', [['The reasons a ferry was cancelled', 'A plan to bring island families back', 'A decline that feeds itself', 'How to run an island school'], 2], 'Nguyên nhân và kết quả nối nhau thành vòng, không phải lý do của riêng việc nào.', 'each departure made the next closure more likely']],
        M16: [['N06', 'Nobody disputes that the bridge must be repaired. The quarrel is over the bill: should it go to the county, which owns the bridge, or to the railway, whose trains have worn it out?', 'Choose the correct heading for the paragraph.', [['Who should pay for a repair?', 'Should the bridge be repaired?', 'How do trains wear out bridges?', 'Who was the first to own the bridge?'], 0], 'Nobody disputes loại câu hỏi có nên sửa hay không.', 'The quarrel is over the bill']] }
    }
  };
  const SET = { TFNG: [['TRUE', 'FALSE', 'NOT GIVEN'], 'TFN'], YNNG: [['YES', 'NO', 'NOT GIVEN'], 'YNG'], MI: [['A', 'B', 'C'], 'ABC'] };
  const make = r => ([code, s, q, a, why, hl]) => Array.isArray(a) ? [s, q, a[0], a[1], why, hl, code] : SET[r] ? [s, q, SET[r][0], SET[r][1].indexOf(a), why, hl, code] : a[0] === '#' ? [s, q, 'gap:ONE WORD AND/OR A NUMBER', a.slice(1).split('|'), why, hl, code] : [s, q, 'gap:ONE WORD ONLY', [a], why, hl, code];
  Object.entries(TRAPS).forEach(([lv, rs]) => Object.entries(rs).forEach(([r, ms]) => Object.entries(ms).forEach(([m, l]) => { const F = FORMS[lv][r]; F[m] = [...l.map(make(r)), ...(F[m] || [])]; })));
})();
