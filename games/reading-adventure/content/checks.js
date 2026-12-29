/* Short new texts for "Tự làm": after a fight every student answers two or three questions alone, on a text the class has not read.
   CHECKS[difficulty][type boss], same shape as in samples.js. Written by Claude for this game, not taken from any published test, and still to be checked by the teacher. */
window.CHECKS = {
  4: {
    sau: { title: 'Penguins on the beach', secs: {
      A: ['Boulders Beach is near Cape Town in South Africa. In 1982 two pairs of penguins came to live there. The sea was full of fish, so they stayed. Now the beach is home to hundreds of birds.'],
      B: ['Visitors can walk on wooden paths above the sand. This keeps the nests safe. The penguins are small, but their call is very loud. It sounds like a donkey.'] },
      groups: [{ t: 'sentence', limit: 'ONE WORD ONLY', questions: [
        { sec: 'A', q: 'The penguins did not leave because there was a lot of ______ in the water.', a: 'fish', hl: 'The sea was full of fish, so they stayed' },
        { sec: 'B', q: 'People use special paths, so they do not hurt the ______.', a: 'nests', hl: 'This keeps the nests safe' },
        { sec: 'B', q: 'A penguin makes a noise like a ______.', a: 'donkey', hl: 'It sounds like a donkey' }] }] },
    nhen: { title: 'From sheep to jumper', secs: {
      A: ['A warm jumper begins on a farm. In spring the farmer cuts the wool from the sheep. It is dirty, so workers wash it in hot water with soap. Then they put it in big pots to give it a colour.'],
      B: ['When the wool is dry, a machine turns it into a long thread. The thread is very strong. Another machine knits the parts of the jumper, and a person sews them together at the end.'] },
      groups: [{ t: 'summary', limit: 'ONE WORD ONLY', board: { kind: 'flow', title: 'Making a jumper', rows: ['The farmer cuts the wool in {1}', 'Workers clean it with hot water and {2}', 'It gets a colour in big pots', 'A machine makes a long, strong {3}', 'The parts are knitted and sewn together'] }, questions: [
        { sec: 'A', q: 'The farmer cuts the wool in ______', a: 'spring', hl: 'In spring the farmer cuts the wool from the sheep' },
        { sec: 'A', q: 'Workers clean it with hot water and ______', a: 'soap', hl: 'workers wash it in hot water with soap' },
        { sec: 'B', q: 'A machine makes a long, strong ______', a: 'thread', hl: 'a machine turns it into a long thread' }] }] },
    cu: { title: 'How a windmill works', secs: {
      A: ['An old windmill is a tall tower. At the top there is a small wooden roof called the cap. It can turn, because the wind does not always come from the same side. Four long sails are fixed to the front of the mill, and the wind pushes them round.'],
      B: ['A strong post goes down through the middle of the tower. At the bottom it turns a heavy stone. Farmers bring their grain here, and the stone breaks it into flour.'] },
      groups: [{ t: 'diagram', limit: 'ONE WORD ONLY', board: { kind: 'parts', title: 'An old windmill', rows: [['At the top', 'a roof that turns, called the {1}'], ['At the front', 'four {2} pushed by the wind'], ['At the bottom', 'a heavy {3} that makes flour']] }, questions: [
        { sec: 'A', q: 'a roof that turns, called the ______', a: 'cap', hl: 'At the top there is a small wooden roof called the cap' },
        { sec: 'A', q: 'four ______ pushed by the wind', a: 'sails', hl: 'Four long sails are fixed to the front of the mill' },
        { sec: 'B', q: 'a heavy ______ that makes flour', a: 'stone', hl: 'At the bottom it turns a heavy stone' }] }] },
    qua: { title: 'Seven days on a train', secs: {
      A: ['One of the longest train journeys in the world starts in Moscow and ends in Vladivostok, a city near the sea. The train travels more than 9,000 kilometres and crosses eight time zones. The journey takes about seven days.'],
      B: ['Life on the train is slow. Every carriage has a large water heater, so people can make tea at any time. At some stations the train waits for half an hour, and passengers walk outside to buy bread and fruit.'] },
      groups: [{ t: 'short', limit: 'NO MORE THAN TWO WORDS AND/OR A NUMBER', questions: [
        { sec: 'A', q: 'Where does the journey begin?', a: 'Moscow', hl: 'starts in Moscow and ends in Vladivostok' },
        { sec: 'A', q: 'How many time zones does the train go through?', a: 'eight', also: ['8', 'eight time zones'], hl: 'crosses eight time zones' },
        { sec: 'B', q: 'What can passengers make in their carriage?', a: 'tea', hl: 'Every carriage has a large water heater, so people can make tea at any time' }] }] },
    coc: { title: 'A bed in the trees', secs: {
      A: ['Orangutans live in the forests of Borneo and Sumatra. Almost every evening they build a new nest and sleep in it. They bend branches together to make a soft bed high above the ground.'],
      B: ['The work takes only about ten minutes. Young orangutans are not good at it at first. They watch their mothers and practise for years.'] },
      groups: [{ t: 'tfng', questions: [
        { sec: 'A', q: 'Orangutans use the same nest for many weeks.', a: 'FALSE', hl: 'Almost every evening they build a new nest and sleep in it', why: 'Bài nói gần như tối nào cũng làm tổ mới, trái với dùng một tổ nhiều tuần.' },
        { sec: 'A', q: 'Orangutans like sleeping in the tallest trees.', a: 'NOT GIVEN', hl: 'They bend branches together to make a soft bed high above the ground', why: 'Bài nói giường ở trên cao, nhưng không nói chúng có chọn cây cao nhất hay không.' },
        { sec: 'B', q: 'Young orangutans learn from their mothers.', a: 'TRUE', hl: 'They watch their mothers and practise for years', why: 'Nhìn mẹ rồi tập theo chính là học từ mẹ.' }] }] },
    muc: { title: 'The donkey library', secs: {
      A: ['Luis Soriano is a teacher in Colombia. He saw that many of his students had no books at home. So he put books on the backs of his two donkeys and took them to villages in the hills.'],
      B: ['The trips were not easy. The paths were steep, and some villages were hours away. But when he arrived, children were waiting for him. He read stories with them, and they could keep the books until his next visit.'] },
      groups: [{ t: 'mcq', questions: [
        { sec: 'A', q: 'Why did Luis start his library?', o: { A: 'His school wanted to sell its old books.', B: 'His students had nothing to read at home.', C: 'His donkeys needed some work.' }, a: 'B', hl: 'He saw that many of his students had no books at home' },
        { sec: 'B', q: 'What was difficult about the trips?', o: { A: 'Some villages were far away.', B: 'The children were often late.', C: 'The books were too heavy.' }, a: 'A', hl: 'some villages were hours away' },
        { sec: 'B', q: 'What could the children do with the books?', o: { A: 'Keep them for ever.', B: 'Sell them in the village.', C: 'Borrow them for some time.' }, a: 'C', hl: 'they could keep the books until his next visit' }] }] }
  },
  5: {
    sau: { title: 'Paper from elephants', secs: {
      A: ['An adult elephant eats more than 100 kilograms of plants a day, but its body digests less than half of this. What is left is full of fibre, the same material that ordinary paper is made from.'],
      B: ['In Sri Lanka, small workshops collect the dung, boil it for hours to kill bacteria and mix it with waste paper. The sheets are then dried in the open air. Selling them gives local people a reason to protect the animals, which many farmers used to see only as a danger to their crops.'] },
      groups: [{ t: 'sentence', limit: 'ONE WORD ONLY', questions: [
        { sec: 'A', q: 'Elephant waste is suitable for making paper because it contains a great deal of ______.', a: 'fibre', also: ['fiber'], hl: 'What is left is full of fibre' },
        { sec: 'B', q: 'The dung is heated for a long time in order to remove ______.', a: 'bacteria', hl: 'boil it for hours to kill bacteria' },
        { sec: 'B', q: 'In the past, elephants were mainly considered a threat to farmers’ ______.', a: 'crops', hl: 'which many farmers used to see only as a danger to their crops' }] }] },
    nhen: { title: 'What a tree remembers', secs: {
      A: ['Every year a tree adds a new ring of wood. In a year with plenty of rain the ring is wide; in a dry year it is narrow. Dark scars in the wood show that a fire once burned the tree but did not kill it.'],
      B: ['Scientists do not need to cut the tree down to read this record. They use a hollow drill to take out a sample as thin as a pencil. By matching samples from living trees with old beams from houses, they have built calendars that reach back thousands of years.'] },
      groups: [{ t: 'summary', limit: 'ONE WORD ONLY', board: { kind: 'notes', title: 'Reading tree rings', rows: ['Wide ring: there was a lot of {1} that year', 'Dark marks: the tree survived a {2}', 'A thin sample is removed with a {3}', 'Samples are compared with wood from old houses'] }, questions: [
        { sec: 'A', q: 'Wide ring: there was a lot of ______ that year', a: 'rain', hl: 'In a year with plenty of rain the ring is wide' },
        { sec: 'A', q: 'Dark marks: the tree survived a ______', a: 'fire', hl: 'Dark scars in the wood show that a fire once burned the tree but did not kill it' },
        { sec: 'B', q: 'A thin sample is removed with a ______', a: 'drill', hl: 'They use a hollow drill to take out a sample as thin as a pencil' }] }] },
    cu: { title: 'Inside a termite mound', secs: {
      A: ['Some African termites build mounds taller than a person. The outer walls are made of soil mixed with the insects’ own saliva, and they become almost as hard as concrete. A wide chimney runs up through the middle, and warm air leaves the nest this way.'],
      B: ['The queen lives in a closed room near ground level, where she lays thousands of eggs a day. Just above her room the workers grow a fungus, which feeds the whole colony. The lowest part of the nest is a cool, damp cellar.'] },
      groups: [{ t: 'diagram', limit: 'ONE WORD ONLY', board: { kind: 'parts', title: 'A termite mound', rows: [['Through the middle', 'a {1} that lets warm air out'], ['On the outside', 'hard walls of saliva and {2}'], ['Above the queen’s room', 'gardens where a {3} is grown as food']] }, questions: [
        { sec: 'A', q: 'a ______ that lets warm air out', a: 'chimney', hl: 'A wide chimney runs up through the middle, and warm air leaves the nest this way' },
        { sec: 'A', q: 'hard walls of saliva and ______', a: 'soil', hl: 'The outer walls are made of soil mixed with the insects’ own saliva' },
        { sec: 'B', q: 'gardens where a ______ is grown as food', a: 'fungus', hl: 'Just above her room the workers grow a fungus, which feeds the whole colony' }] }] },
    qua: { title: 'The doctor and the water pump', secs: {
      A: ['In 1854 hundreds of people in one part of London died of cholera within a few days. Most doctors blamed bad air. John Snow, who worked nearby, thought that the cause was in the water. He marked every death on a map and saw that most of the victims lived close to one public pump.'],
      B: ['One detail supported his idea. The workers of a brewery in the same street stayed healthy, because they were given free beer and hardly ever drank water. Snow persuaded the local council to remove the handle of the pump, so that nobody could use it.'] },
      groups: [{ t: 'short', limit: 'NO MORE THAN TWO WORDS AND/OR A NUMBER', questions: [
        { sec: 'A', q: 'What did most doctors think was the cause of the disease?', a: 'bad air', hl: 'Most doctors blamed bad air' },
        { sec: 'B', q: 'What did the brewery workers usually drink?', a: 'beer', also: ['free beer'], hl: 'they were given free beer and hardly ever drank water' },
        { sec: 'B', q: 'Which part of the pump was taken away?', a: 'handle', also: ['the handle'], hl: 'Snow persuaded the local council to remove the handle of the pump' }] }] },
    coc: { title: 'Singing sand', secs: {
      A: ['In about thirty places around the world, sand dunes sometimes “sing”. The sound is low, and it can be heard several kilometres away. In the past, travellers believed that it was made by spirits.'],
      B: ['Scientists now know that the noise begins when dry sand slides down a steep slope. Grains of a similar size move together, and this makes the air vibrate. Wet sand stays silent, so the dunes are rarely heard in the rainy season.'] },
      groups: [{ t: 'tfng', questions: [
        { sec: 'A', q: 'The sound of a dune can travel a long way.', a: 'TRUE', hl: 'it can be heard several kilometres away', why: 'Nghe được từ cách vài km nghĩa là âm thanh đi rất xa.' },
        { sec: 'B', q: 'Dunes make more noise after rain.', a: 'FALSE', hl: 'Wet sand stays silent, so the dunes are rarely heard in the rainy season', why: 'Cát ướt thì im lặng, trái với kêu to hơn sau mưa.' },
        { sec: 'B', q: 'Singing dunes are higher than other dunes.', a: 'NOT GIVEN', hl: 'the noise begins when dry sand slides down a steep slope', why: 'Bài nói sườn dốc, nhưng không so chiều cao với các cồn cát khác.' }] }] },
    cao: { title: 'Cold food before electricity', secs: {
      A: ['More than two thousand years ago, the Persians made ice in the desert. On winter nights they let water freeze in shallow pools, then stored the ice in tall buildings with very thick walls. The Romans brought snow down from the mountains instead. It was packed in straw, carried by donkey and sold in city shops.'],
      B: ['In the 1990s Mohammed Bah Abba, a Nigerian teacher, found a cheap answer for villages without power. He put one clay pot inside another and filled the space with wet sand. As the water in the sand dries, it takes heat away from the inner pot, and tomatoes stay fresh for about three weeks.'] },
      groups: [{ t: 'features', options: { A: 'the Persians', B: 'the Romans', C: 'Mohammed Bah Abba' }, questions: [
        { sec: 'A', q: 'They offered a cold product to customers in towns.', a: 'B', hl: 'It was packed in straw, carried by donkey and sold in city shops' },
        { sec: 'B', q: 'This method works because water slowly disappears into the air.', a: 'C', hl: 'As the water in the sand dries, it takes heat away from the inner pot' },
        { sec: 'A', q: 'They produced their own ice.', a: 'A', hl: 'the Persians made ice in the desert' }] }] },
    ran: { title: 'The bird that hardly ever lands', secs: {
      A: ['The common swift spends almost its whole life in the air. Researchers in Sweden fitted tiny recorders to some birds and found that a few of them did not land once in ten months. Swifts catch insects, drink and probably even sleep while they fly.'],
      B: ['Their legs are so short that a bird on flat ground finds it hard to take off. For this reason swifts nest in high places, often under the roofs of old buildings. When these roofs are repaired, the holes are closed and the birds lose their homes.'] },
      groups: [{ t: 'endings', options: { A: 'because insects are easier to find there.', B: 'can leave swifts without a place to nest.', C: 'to learn how long the birds stayed in the air.', D: 'because it is difficult for them to start flying from there.', E: 'can help the birds to sleep better.' }, questions: [
        { sec: 'A', q: 'Tiny recorders were used', a: 'C', hl: 'Researchers in Sweden fitted tiny recorders to some birds and found that a few of them did not land once in ten months' },
        { sec: 'B', q: 'Swifts do not nest on flat ground', a: 'D', hl: 'Their legs are so short that a bird on flat ground finds it hard to take off' },
        { sec: 'B', q: 'Repairs to old buildings', a: 'B', hl: 'When these roofs are repaired, the holes are closed and the birds lose their homes' }] }] },
    kynhong: { title: 'The potato’s long journey', secs: {
      A: ['The Incas grew hundreds of kinds of potato high in the Andes. To keep them, they left the potatoes outside on freezing nights and pressed out the water during the day. Dried in this way, they could be stored for years and eaten when a harvest failed.'],
      B: ['Spanish ships brought the plant to Europe in the sixteenth century, but few people wanted it on their plates. It grew under the ground, it looked strange, and many believed that it caused disease. For a long time it was given mainly to animals.'],
      C: ['By 1840 millions of poor people in Ireland ate almost nothing else, and most fields held the same variety. When a plant disease arrived in 1845, it destroyed nearly every field. About a million people died, although other food was still leaving the country.'] },
      groups: [{ t: 'headings', options: { i: 'A food that people did not trust', ii: 'How animals helped farmers', iii: 'The danger of relying on one plant', iv: 'A clever way to save food for hard times', v: 'Why ships carried potatoes to Ireland' }, questions: [
        { sec: 'A', a: 'iv', hl: 'Dried in this way, they could be stored for years and eaten when a harvest failed', sum: 'Người Inca làm khô khoai để dành cho năm mất mùa.' },
        { sec: 'B', a: 'i', hl: 'few people wanted it on their plates', sum: 'Người châu Âu nghi ngờ và không muốn ăn khoai tây.' },
        { sec: 'C', a: 'iii', hl: 'millions of poor people in Ireland ate almost nothing else, and most fields held the same variety', sum: 'Chỉ sống nhờ một giống cây nên bệnh cây gây ra nạn đói.' }] }] },
    muc: { title: 'An idea from a walk', secs: {
      A: ['In 1941 George de Mestral, a Swiss engineer, came home from a walk and found small seeds stuck all over his dog. Under a microscope he saw that they were covered with tiny hooks, which had caught in the hair. He wondered whether clothes could be closed in the same way.'],
      B: ['Making such hooks by machine proved difficult, and it took him more than ten years to find a method. Even then fashion houses thought that the material, which he called Velcro, was ugly. That changed in the 1960s, when people saw astronauts using it to hold objects in place inside their spacecraft.'] },
      groups: [{ t: 'mcq', questions: [
        { sec: 'A', q: 'What gave de Mestral his idea?', o: { A: 'a problem with his own clothes', B: 'a book about plants', C: 'something he found on his dog', D: 'a new kind of microscope' }, a: 'C', hl: 'found small seeds stuck all over his dog' },
        { sec: 'B', q: 'Why did the invention take so long?', o: { A: 'It was hard to produce the hooks.', B: 'He could not find enough money.', C: 'Nobody would sell him a machine.', D: 'Another engineer had the same idea.' }, a: 'A', hl: 'Making such hooks by machine proved difficult' },
        { sec: 'B', q: 'What made Velcro more popular?', o: { A: 'Its price fell.', B: 'Fashion houses gave it a new name.', C: 'It became more beautiful.', D: 'It was seen in use in space.' }, a: 'D', hl: 'people saw astronauts using it to hold objects in place inside their spacecraft' }] }] }
  },
  7: {
    sau: { title: 'The exam that teaches', secs: {
      A: ['In 2006 two American psychologists asked students to study short texts. Some read a text again and again; others read it once and then tried several times to write down what they remembered. After five minutes the first group did slightly better. A week later the order was reversed, and those who had tested themselves recalled far more.'],
      B: ['The rereaders, however, had shown greater confidence that they would remember the text. Rereading makes a page feel easy, and students mistake this familiarity for knowledge. Recalling something is less pleasant, because it demands effort, but that effort is thought to be precisely what strengthens a memory.'] },
      groups: [{ t: 'sentence', limit: 'ONE WORD ONLY', questions: [
        { sec: 'B', q: 'Students who read the text repeatedly expressed more ______ in their future performance.', a: 'confidence', hl: 'The rereaders, however, had shown greater confidence that they would remember the text' },
        { sec: 'B', q: 'A feeling of ______ leads students to believe that they have learned something.', a: 'familiarity', hl: 'students mistake this familiarity for knowledge' },
        { sec: 'B', q: 'Memories probably become stronger because of the ______ needed to recall them.', a: 'effort', hl: 'that effort is thought to be precisely what strengthens a memory' }] }] },
    nhen: { title: 'Why Roman harbours still stand', secs: {
      A: ['Roman builders made their harbour walls from lime, seawater and volcanic ash. For two thousand years waves have washed through these walls, and they have grown stronger. As seawater passes through the concrete, it reacts with the ash, and new crystals form that fill the cracks.'],
      B: ['Modern concrete is strengthened with steel bars, which allow it to carry far greater loads. In the sea, however, this is its weakness. Once salt water reaches the bars, they rust and expand, and the block splits from the inside, often within fifty years.'] },
      groups: [{ t: 'summary', limit: 'ONE WORD ONLY', board: { kind: 'table', title: 'Concrete in the sea', head: ['', 'Roman', 'Modern'], rows: [['Contains', 'lime and volcanic {1}', 'steel bars'], ['Effect of seawater', '{2} appear and close the cracks', 'the bars {3} and break the block']] }, questions: [
        { sec: 'A', q: 'Roman concrete contains lime and volcanic ______', a: 'ash', hl: 'Roman builders made their harbour walls from lime, seawater and volcanic ash' },
        { sec: 'A', q: 'Effect of seawater on Roman concrete: ______ appear and close the cracks', a: 'crystals', hl: 'new crystals form that fill the cracks' },
        { sec: 'B', q: 'Effect of seawater on modern concrete: the bars ______ and break the block', a: 'rust', hl: 'Once salt water reaches the bars, they rust and expand' }] }] },
    cu: { title: 'The lock on your front door', secs: {
      A: ['The common door lock has hardly changed since Linus Yale Jr patented his version in the 1860s. A metal cylinder, known as the plug, sits inside a fixed housing. Several narrow holes run down through the housing into the plug. Each holds a pair of pins, one above the other, pressed downwards by a small spring.'],
      B: ['While the door is locked, the upper pins rest partly inside the plug and stop it from turning. The ridges of the correct key raise every pair to exactly the height at which the gap between the two pins meets the edge of the plug. It is then free to rotate and draw back the bolt.'] },
      groups: [{ t: 'diagram', limit: 'ONE WORD ONLY', board: { kind: 'parts', title: 'A door lock', rows: [['At the top of each hole', 'a {1} that pushes the pins down'], ['Inside the housing', 'a cylinder called the {2}, which can turn'], ['Along the key', '{3} that lift the pins']] }, questions: [
        { sec: 'A', q: 'a ______ that pushes the pins down', a: 'spring', hl: 'pressed downwards by a small spring' },
        { sec: 'A', q: 'a cylinder called the ______, which can turn', a: 'plug', hl: 'A metal cylinder, known as the plug, sits inside a fixed housing' },
        { sec: 'B', q: '______ that lift the pins', a: 'ridges', hl: 'The ridges of the correct key raise every pair' }] }] },
    qua: { title: 'The island with two owners', secs: {
      A: ['Pheasant Island lies in the river between France and Spain. In 1659 the two countries ended a long war there, and they agreed to share the place. Ever since, each has governed it in turn: Spain from February to July, and France for the remaining six months.'],
      B: ['Nobody lives on the island, and visitors are allowed only on rare occasions. A stone monument to the treaty is all that can be seen from the banks. The island itself is shrinking, for erosion has already carried away a large part of it, and neither country has shown much interest in paying for protection.'] },
      groups: [{ t: 'short', limit: 'NO MORE THAN TWO WORDS AND/OR A NUMBER', questions: [
        { sec: 'A', q: 'For how long each year does France govern the island?', a: 'six months', also: ['6 months'], hl: 'France for the remaining six months' },
        { sec: 'B', q: 'What reminds people of the agreement of 1659?', a: 'monument', also: ['a monument', 'stone monument', 'a stone monument'], hl: 'A stone monument to the treaty is all that can be seen from the banks' },
        { sec: 'B', q: 'What is making the island smaller?', a: 'erosion', hl: 'erosion has already carried away a large part of it' }] }] },
    coc: { title: 'Is a free museum enough?', secs: {
      A: ['Free entry to museums is usually defended as a matter of fairness: a national collection belongs to everyone. The results are less comforting. When charges were dropped at Britain’s national museums in 2001, visits rose sharply, yet many of the extra visits were made by people who already went to museums.'],
      B: ['This does not mean that the policy has failed. A ticket price does keep some people on low incomes away, and removing it is a sensible first step. But a museum that wants a wider public must go out and find it, with later opening hours and staff who work in schools. To expect an open door to do this by itself is naive.'] },
      groups: [{ t: 'tfng', yn: true, questions: [
        { sec: 'B', q: 'The cost of a ticket discourages some poorer people.', a: 'YES', hl: 'A ticket price does keep some people on low incomes away', why: 'Tác giả khẳng định giá vé có làm người thu nhập thấp không đến.' },
        { sec: 'B', q: 'Free entry alone will bring in a wider public.', a: 'NO', hl: 'To expect an open door to do this by itself is naive', why: 'Tác giả gọi cách nghĩ này là ngây thơ, tức là phản đối.' },
        { sec: 'B', q: 'Museums should charge foreign tourists more than local people.', a: 'NOT GIVEN', hl: 'A ticket price does keep some people on low incomes away', why: 'Tác giả có nói về giá vé, nhưng không nhắc tới khách nước ngoài.' }] }] },
    cao: { title: 'The missing years', secs: {
      A: ['Few adults remember anything from before the age of three. Sigmund Freud, who gave this gap its name, claimed that the mind hides early memories because they are disturbing. His account was influential for decades but has found little support since.'],
      B: ['Small children do in fact remember. In one study, children between five and seven recalled over 60 per cent of the events they had discussed at the age of three. Those aged eight or nine recalled fewer than 40 per cent of them. The memories are formed, then, but later they are lost.'],
      C: ['One explanation lies in the growth of the brain. New cells appear rapidly in the first years of life and may disturb connections in which memories are stored. When researchers slowed this growth in young mice, the animals held on to what they had learned for longer.'] },
      groups: [{ t: 'features', info: true, questions: [
        { sec: 'C', q: 'an experiment that improved memory in animals', a: 'C', hl: 'When researchers slowed this growth in young mice, the animals held on to what they had learned for longer' },
        { sec: 'A', q: 'a theory that is no longer widely accepted', a: 'A', hl: 'His account was influential for decades but has found little support since' },
        { sec: 'B', q: 'a comparison of what children of different ages can recall', a: 'B', hl: 'Those aged eight or nine recalled fewer than 40 per cent of them' }] }] },
    ran: { title: 'Giving silent cars a voice', secs: {
      A: ['At low speed an electric car is almost silent, since most of the noise of a slow vehicle comes from its engine. As the speed rises the tyres take over, and the difference between electric and petrol cars largely disappears. Blind pedestrians, who judge traffic by ear, were among the first to warn that quiet cars could be dangerous.'],
      B: ['New electric models in the European Union must now give out an artificial sound when they travel slowly. Several manufacturers have hired composers for the task, hoping that a distinctive sound will strengthen their brand. Some residents complain that streets which were about to become peaceful are being filled with noise again.'] },
      groups: [{ t: 'endings', options: { A: 'were quick to point out a possible risk.', B: 'in order to make city streets more peaceful.', C: 'sound much the same because of their tyres.', D: 'have asked for petrol cars to be banned.', E: 'in the hope of making their cars easier to recognise.' }, questions: [
        { sec: 'A', q: 'At higher speeds, electric and petrol cars', a: 'C', hl: 'As the speed rises the tyres take over, and the difference between electric and petrol cars largely disappears' },
        { sec: 'A', q: 'People who cannot see', a: 'A', hl: 'Blind pedestrians, who judge traffic by ear, were among the first to warn that quiet cars could be dangerous' },
        { sec: 'B', q: 'Some car makers have employed composers', a: 'E', hl: 'hoping that a distinctive sound will strengthen their brand' }] }] },
    kynhong: { title: 'Why every map lies', secs: {
      A: ['The surface of a ball cannot be laid flat without being stretched or torn. Whoever draws the world on paper must therefore give something up: if the shapes of countries are right, their sizes will be wrong, and the reverse. The question is only which mistake to accept.'],
      B: ['Gerardus Mercator chose in 1569 to keep directions true. On his map a straight line follows a steady compass course, which was exactly what a captain at sea required. That Greenland looked as large as Africa, which is in fact fourteen times bigger, was of no concern to anyone steering a ship.'],
      C: ['In classrooms, however, the enlarged north gave generations of children a false idea of the world. In 2017 schools in Boston introduced a map that shows every country at its proper size. It corrects one injustice, but it pulls the shapes of Africa and South America out of proportion, as geographers were quick to observe.'] },
      groups: [{ t: 'headings', options: { i: 'The true size of Greenland', ii: 'Designed for one kind of user', iii: 'How children learn to draw maps', iv: 'A choice that cannot be avoided', v: 'A fairer picture with faults of its own' }, questions: [
        { sec: 'A', a: 'iv', hl: 'Whoever draws the world on paper must therefore give something up', sum: 'Vẽ bản đồ phẳng thì buộc phải chấp nhận một cái sai.' },
        { sec: 'B', a: 'ii', hl: 'which was exactly what a captain at sea required', sum: 'Bản đồ Mercator làm ra cho người đi biển.' },
        { sec: 'C', a: 'v', hl: 'It corrects one injustice, but it pulls the shapes of Africa and South America out of proportion', sum: 'Bản đồ mới đúng diện tích hơn nhưng lại sai hình dạng.' }] }] },
    muc: { title: 'The gorilla nobody saw', secs: {
      A: ['In a famous experiment of 1999, people watched a short film of a ball game and counted the passes made by one team. Halfway through, a person dressed as a gorilla walked into the middle of the players, beat its chest and left. About half of the viewers noticed nothing, and many refused to believe it until the film was shown again.'],
      B: ['It is tempting to think that trained observers would do better. In 2013 radiologists were asked to search images of lungs for signs of cancer, into which a picture of a gorilla had been inserted. Four out of five missed it, although many had looked directly at it. Their skill had not failed them: they found the signs they were looking for. Attention, it seems, is a tool for ignoring things.'] },
      groups: [{ t: 'mcq', questions: [
        { sec: 'A', q: 'How did many viewers react when they were told about the gorilla?', o: { A: 'They said that it had spoiled the game.', B: 'They did not accept that it had been there.', C: 'They asked to count the passes again.', D: 'They claimed that they had seen it.' }, a: 'B', hl: 'many refused to believe it until the film was shown again' },
        { sec: 'B', q: 'What was surprising about the radiologists?', o: { A: 'They found fewer signs of cancer than usual.', B: 'They worked more slowly than other people.', C: 'They looked only at the edges of the images.', D: 'They looked at the gorilla without noticing it.' }, a: 'D', hl: 'Four out of five missed it, although many had looked directly at it' },
        { sec: 'B', q: 'What is the writer’s main point about attention?', o: { A: 'It works by leaving things out.', B: 'It can be improved with training.', C: 'It is weaker in experts.', D: 'It fails when a task is too easy.' }, a: 'A', hl: 'Attention, it seems, is a tool for ignoring things' }] }] },
    bachtuoc: { title: 'The return of the beaver', secs: {
      A: ['Hunted for its fur, the beaver vanished from Britain about four hundred years ago. In 2009 a few animals were released in Scotland, and their dams soon changed the streams around them. The water moves more slowly, so that villages further down are flooded less often. The pools also trap soil from the fields, along with the chemicals it carries.'],
      B: ['Not everybody is pleased. Farmers on flat land report drowned fields and fallen trees, and some anglers fear that the dams block the way for salmon, although studies disagree on this point. Where there is conflict, officers may put a pipe through the dam to lower the water, or catch a beaver family and release it elsewhere.'] },
      groups: [{ t: 'multi', questions: [
        { sec: ['A'], q: 'Which TWO benefits of beaver dams are mentioned?', o: { A: 'less flooding downstream', B: 'greater numbers of salmon', C: 'money from the sale of fur', D: 'cleaner water', E: 'more trees along the banks' }, a: 'A,D', hl: ['villages further down are flooded less often', 'The pools also trap soil from the fields, along with the chemicals it carries'] },
        { sec: ['B'], q: 'Which TWO solutions are used where beavers cause problems?', o: { A: 'paying farmers for their losses', B: 'reducing the level of the water', C: 'protecting trees with fences', D: 'allowing the animals to be hunted', E: 'moving the animals to another place' }, a: 'B,E', hl: ['put a pipe through the dam to lower the water', 'catch a beaver family and release it elsewhere'] }] }] }
  }
};
