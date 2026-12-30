/* Asset manifest: every illustration the game can show. No drawing code here or anywhere else.
   id = file path without its ending: `boss/sau` is art/boss/sau.webp (or .png).
   To add or replace a picture: put the file in place (or run it through tools/art.py), then run
   `python3 tools/art.py`, which checks the files and rewrites art/files.js. No game code changes.
   Until a file exists the game shows a labelled placeholder; `optional` pictures are simply left out. */
{
const G = {
  map: { name: 'World Map', where: 'Bản đồ thế giới', w: 3840, h: 2160, alpha: true },
  boss: { name: 'Boss', where: 'Điểm trên bản đồ, trận đấu, bộ sưu tập', w: 1024, h: 1024, alpha: true },
  enemy: { name: 'Quái nhỏ', where: 'Đường tới boss, phòng quái nhỏ', w: 1024, h: 1024, alpha: true },
  weapon: { name: 'Vũ khí', where: 'Sảnh luyện tập, trận đấu, bộ sưu tập, phần thưởng', w: 1024, h: 1024, alpha: true },
  predator: { name: 'Thiên địch lao vào boss', where: 'Trận đấu, và trong phần giới thiệu vũ khí', w: 1024, h: 1024, alpha: true },
  hero: { name: 'Anh hùng', where: 'Bản đồ, danh sách lớp, trận đấu, bảng rank, thẻ tiến độ', w: 700, h: 600, alpha: true },
  skill: { name: 'Chiêu của anh hùng', where: 'Trận đấu, khi từng đội tung chiêu', w: 768, h: 768, alpha: true },
  scene: { name: 'Bối cảnh', where: 'Nền các màn hình', w: 1920, h: 1080, alpha: false },
  intro: { name: 'Giới thiệu vũ khí', where: 'Trước câu hỏi phụ, khung 16:8', w: 1600, h: 800, alpha: false },
  diagram: { name: 'Sơ đồ', where: 'Câu hỏi diagram, cạnh bài đọc; số và nhãn do game đặt lên', w: 1536, h: 1024, alpha: false },
  vfx: { name: 'Hiệu ứng chiêu', where: 'Trận đấu, khi trúng đòn và khi boss đánh', w: 1536, h: 768, alpha: true },
  prop: { name: 'Đồ vật', where: 'Đường tới boss', w: 1024, h: 1024, alpha: true },
  monster: { name: 'Quái kỹ năng', where: 'Các ải trên đường tới boss, Bách khoa', w: 640, h: 640, alpha: true },
  guard: { name: 'Thủ vệ', where: 'Ải cuối trước boss', w: 1024, h: 1024, alpha: true },
  tool: { name: 'Vũ khí chiến lược', where: 'Sổ chiến lược, lúc mở vũ khí', w: 640, h: 640, alpha: true },
  part: { name: 'Bộ phận nhân vật', where: 'Boss và anh hùng cử động từng phần, xem rig.js và puppet.js', w: 512, h: 512, alpha: true },
  bonus: { name: 'Bonus', where: 'Trận đấu, khi tặng và khi dùng bonus', w: 512, h: 512, alpha: true }
};
const list = {};
const add = (id, title, desc, more = {}) => { const g = id.split('/')[0]; list[id] = { id, group: g, title, desc, w: G[g].w, h: G[g].h, alpha: G[g].alpha, optional: false, ...more }; };

/* World map. Rects are [x, y, width, height] on the 1672 x 941 map grid that world.js also uses.
   `depth`: 1 moves with the islands, less is farther away, more is nearer. */
add('map/painting', 'Bản đồ một lớp', 'The whole world map in one painting. Used until the sky and all six islands exist.', { alpha: false, optional: true, single: true });
add('map/sky', 'Trời và trăng máu', 'Background only: dusky plum sky, large red blood moon at the upper right, distant mist. No islands, no characters.', { alpha: false, depth: .3, rect: [0, 0, 1672, 941] });
add('map/clouds-back', 'Mây xa', 'Rolling dusky clouds and small dark silhouettes of far floating rocks, on transparent background.', { depth: .6, rect: [0, 0, 1672, 941], optional: true });
[['hall', 'Đảo Sảnh luyện tập', 'Floating island with a small warm-lit stone training hall, red banners, swords set in stone, torches, pine trees', [20, 600, 330, 298], 990, 894],
 ['rung', 'Đảo Rừng Rậm', 'Floating island of dark pine forest with a ruined stone arch, red banners, mossy clearing, waterfalls off the cliff edge', [15, 85, 575, 540], 1725, 1620],
 ['dao', 'Đảo Sương Mù', 'Floating swamp island, teal misty water, dead trees, wooden jetties, a small lit hut, waterfall', [545, 455, 470, 385], 1410, 1155],
 ['hang', 'Đảo Hang Đá', 'Floating volcanic rock island, jagged black spires, lava streams and glowing cracks', [870, 150, 470, 335], 1410, 1005],
 ['vuc', 'Đảo Vực Sâu', 'Floating deep-sea island, dark blue rock, purple corals, glowing jellyfish lights, broken stone arch', [1060, 500, 560, 394], 1680, 1182],
 ['final', 'Đảo Đại Sảnh Giám Khảo', 'Floating island with a black gothic cathedral, red glowing round window, ritual circle on the ground', [1290, 75, 375, 255], 1125, 765]
].forEach(([k, t, d, rect, w, h]) => add('map/island-' + k, t, d + '. No characters, no path. Leave open ground in the middle for the boss markers.', { depth: 1, rect, w, h, zone: k }));
/* pieces cut from the islands and the opening painting by tools/mapart.py */
[...'sau,nhen,cu,qua,coc,cao,ran,kynhong,muc,bachtuoc'.split(',')].forEach(b => { add('map/isle-' + b, 'Đảo của chặng ' + b, 'The floating island of its zone in the colours of this stage.', { w: 1000, h: 940, depth: 1 }); add('map/stone-' + b, 'Bệ đá của chặng ' + b, 'A piece of that island for a monster to stand on.', { w: 340, h: 200, depth: 1 }); });
[['cloud-a', 'Dải mây A', 630, 141], ['cloud-b', 'Dải mây B', 600, 251], ['fog-l', 'Sương che chặng, nửa trái', 820, 700], ['fog-r', 'Sương che chặng, nửa phải', 820, 700], ['fog-f', 'Sương trước hòn đảo', 900, 600]].forEach(([k, t, w, h]) => add('map/' + k, t, 'Cut from the clouds of the opening painting.', { w, h, depth: 1 }));
add('map/clouds-front', 'Mây gần', 'Large soft foreground clouds along the bottom and lower corners only, on transparent background.', { depth: 1.35, rect: [0, 0, 1672, 941], optional: true });

/* Bosses: one idle pose each is enough to play. The three extra poses are optional. */
const POSES = { hit: 'recoiling in pain', attack: 'lunging forward to attack', defeat: 'collapsed and beaten' };
const boss = (k, t, d, x = '') => {
  add('boss/' + k, t, x + d + ', facing the viewer, standing idle');
  for (const p in POSES) add(`boss/${k}-${p}`, `${t}, ${{ hit: 'trúng đòn', attack: 'tấn công', defeat: 'gục ngã' }[p]}`, `Same character as boss/${k}, ${POSES[p]}. Same size and same ground line.`, { optional: true, pose: p });
};
[['sau', 'Sâu Gặm Chữ', 'plum purple and bone striped bookworm with a huge fanged mouth, curled antennae, red scarf and torn books strapped to its back'],
 ['nhen', 'Nhện Thủng Lưới', 'black spider with red eyes standing on a torn web full of holes'],
 ['cu', 'Cú Mất Bản Đồ', 'confused owl in a dark red cloak, holding a map with missing labels'],
 ['qua', 'Quạ Hỏi Cộc', 'grumpy raven with a sharp beak and a question-mark-shaped crest'],
 ['coc', 'Cóc Nói Dối', 'smug fat toad with a long forked tongue and crossed fingers behind its back'],
 ['cao', 'Cáo Đổi Tên', 'sly fox holding several carved masks and name tags'],
 ['ran', 'Rắn Đứt Đuôi', 'snake with its tail end cut off, the loose tail wriggling beside it'],
 ['kynhong', 'Kỳ Nhông Lửa', 'stocky orange salamander with a crown of flames and a burning tail'],
 ['muc', 'Mực Bốn Vòi', 'purple squid with exactly four long tentacles, each holding a glowing orb'],
 ['bachtuoc', 'Bạch Tuộc Nhiều Mặt', 'dark violet octopus wearing several different faces around its head']
].forEach(([k, t, d]) => boss(k, t, d));
[['rung', 'Chúa Rừng', 'forest lord: antlered beast with a white painted mask, golden crown and red leaf cloak'],
 ['dao', 'Chúa Đảo', 'swamp lord: giant toad king with a golden crown and a red royal cape'],
 ['hang', 'Chúa Hang', 'cave lord: demon fox with a white mask, crown of embers and dark red robe'],
 ['vuc', 'Chúa Vực', 'abyss lord: towering spiked sea creature with one glowing magenta eye and many tentacles'],
 ['final', 'Giám Khảo Bóng Tối', 'dark examiner: tall hooded shadow with horned crown and red eyes, three glowing exam scrolls floating before it']
].forEach(([k, t, d]) => boss(k, t, d, 'imposing, larger than normal bosses, '));

/* Effect sheets: 8 frames, 4 across and 2 down, read left to right. Which one plays is set by `fx` in content/world.js. */
[['slash', 'Chém'], ['impact', 'Va chạm'], ['critical', 'Chí mạng'], ['curse', 'Lời nguyền'], ['shield', 'Khiên đỡ'], ['feral-claw', 'Vuốt thú'], ['mongoose-claw', 'Móng cầy'], ['metal', 'Kim loại'], ['fire', 'Lửa'], ['water', 'Nước'], ['earth', 'Đất đá'], ['wood', 'Gai rừng'], ['heal', 'Hồi máu'], ['stun', 'Choáng'], ['recharge', 'Nạp chiêu']
].concat(['sau', 'nhen', 'cu', 'qua', 'coc', 'cao', 'ran', 'kynhong', 'muc', 'bachtuoc', 'rung', 'dao', 'hang', 'vuc', 'final', 'guard-rung', 'guard-dao', 'guard-hang', 'guard-vuc'].map(k => ['own-' + k, 'Đòn riêng: ' + k])).forEach(([k, t]) => add('vfx/' + k, t, `Sprite sheet, 8 frames in a 4 by 2 grid, no text: ${k} effect`, { optional: true }));

[['1', 'Dơi nhỏ', 'small bat with one big eye'], ['2', 'Quái nhầy', 'small green slime with a worried face'], ['3', 'Nhện con', 'small black spider with one red eye'], ['4', 'Nấm độc', 'small red-capped mushroom creature']
].forEach(([k, t, d]) => add('enemy/' + k, t, d, { optional: true }));

[['dao', 'Dao Từ Loại', 'short engraved steel dagger'], ['keo', 'Kéo Mệnh Đề', 'large iron scissors with red handles'], ['kinh', 'Kính lúp', 'brass magnifying glass with a glowing lens'], ['duoc', 'Đuốc Scanning', 'wooden torch with a bright narrow flame'], ['guong', 'Gương chiếu yêu', 'ornate demon-revealing hand mirror'], ['song', 'Sóng Skimming', 'magic horn or staff releasing a curling teal wave'], ['khien', 'Khiên Dẫn Chứng', 'red and gold shield with an open book crest'],
 ['chimsau', 'Mỏ Chim Sâu', 'weapon shaped like a tailorbird beak, thin precise tweezers'], ['kim', 'Kim thêu', 'long silver embroidery needle with glowing thread'], ['daibang', 'Mắt Đại Bàng', 'golden amulet with an eagle eye'], ['vuot', 'Vuốt hung tàn', 'clawed gauntlet with savage talons'], ['nanhran', 'Nanh Rắn', 'pair of curved snake-fang daggers with green venom'], ['muicho', 'Mũi Chó Săn', 'bronze hound-head tracking relic'], ['mangut', 'Móng Cầy Mangut', 'mongoose claw blades on a leather grip'], ['dieuhau', 'Mắt diều hâu', 'hawk-eye spyglass with feathers'], ['caheo', 'Sóng Âm Cá Heo', 'dolphin-shaped sonar conch with sound rings'], ['cavoi', 'Hàm Cá voi', 'great club made from an orca jawbone']
].forEach(([k, t, d]) => add('weapon/' + k, t, d + ', single object, three-quarter view'));

[['chimsau', 'Chim sâu', 'tailorbird'], ['kim', 'Ong bắp cày săn nhện', 'spider-hunting wasp'], ['daibang', 'Đại bàng', 'eagle'], ['vuot', 'Mèo rừng', 'wildcat'], ['nanhran', 'Rắn', 'snake striking'], ['muicho', 'Chó săn', 'hunting hound'], ['mangut', 'Cầy mangut', 'mongoose'], ['dieuhau', 'Diều hâu', 'hawk'], ['caheo', 'Cá heo', 'dolphin'], ['cavoi', 'Cá voi', 'sperm whale with open jaws']
].forEach(([k, t, d]) => add('predator/' + k, t, `${d} attacking from right to left, full body`, { optional: true }));

/* Characters in separate parts (puppet.js): four heads with one outline, a body, arms hanging down, legs, and what they carry. content/puppets.js says where each part sits; the names here and there must match. */
const SPLIT = 'one part of a cut-out puppet, complete where other parts hide it, rounded ends at the joints';
const HEADS = 'head head-blink head-shout head-hurt';
[['sau', 'Sâu Gặm Chữ', HEADS + ' front middle rear leg-near leg-far ant-near ant-far scarf book'], ['nhen', 'Nhện Thủng Lưới', HEADS + ' body middle leg-1 leg-2 leg-3 leg-4'],
 ['cu', 'Cú Mất Bản Đồ', HEADS + ' torso wing-near wing-far crown leg-near leg-far map tail'], ['qua', 'Quạ Hỏi Cộc', HEADS + ' torso wing-near wing-far scarf leg-near leg-far tail'],
 ['coc', 'Cóc Nói Dối', HEADS + ' torso arm-near arm-far cape crown leg-near leg-far tongue'], ['kynhong', 'Kỳ Nhông Lửa', HEADS + ' body tail flame crown scarf leg-1 leg-2 leg-3 leg-4'],
 ['ran', 'Rắn Đứt Đuôi', HEADS + ' neck coil tip crown tongue'], ['final', 'Giám Khảo Bóng Tối', HEADS + ' torso arm-near arm-far flame scroll sheet spark'],
 ['muc', 'Mực Bốn Vòi', HEADS + ' arm-1 arm-2 arm-3 arm-4 orb'], ['rung', 'Chúa Rừng', HEADS + ' torso arm-near arm-far cape leg-near leg-far'],
 ['bachtuoc', 'Bạch Tuộc Nhiều Mặt', HEADS + ' arm-1 arm-2 arm-3 arm-4 crown happy sad angry'], ['dao', 'Chúa Đảo', HEADS + ' torso arm-near arm-far crown mist-1 mist-2 puff'],
 ['hang', 'Chúa Hang', HEADS + ' torso arm-near arm-far leg-near leg-far rock'], ['vuc', 'Chúa Vực', HEADS + ' torso arm-1 arm-2 arm-3 arm-4 crown cloth'],
 ['cao', 'Cáo Đổi Tên', HEADS + ' torso arm-near arm-far tail leg-near leg-far mask cape'], ...[['meo', 'Mèo'], ['tho', 'Thỏ'], ['gau', 'Gấu'], ['huou', 'Hươu'], ['cuh', 'Cú (anh hùng)'], ['cho', 'Chó'], ['ech', 'Ếch'], ['chuot', 'Chuột']].map(([k, t]) => [k, t + ', mọi hạng', HEADS + (k === 'ech' ? '' : ' tail')]),
 ['c', 'Trang phục hạng C', 'torso arm-near arm-far cape leg-near leg-far book'], ['c1', 'Trang phục hạng C+', 'torso arm-near arm-far cape band leg-near leg-far sword'], ['b', 'Trang phục hạng B', 'torso arm-near arm-far cape hat leg-near leg-far bow quiver'],
 ['b1', 'Trang phục hạng B+', 'torso arm-near arm-far cape helm leg-near leg-far staff'], ['a1', 'Trang phục hạng A+', 'torso arm-near arm-far cape crown leg-near leg-far staff book'], ['a', 'Trang phục hạng A', 'torso arm-near arm-far cape crown leg-near leg-far sword shield'],
 ['s', 'Trang phục hạng S', 'torso shoulder arm-near arm-far wing-near wing-far crown ring leg-near leg-far staff book'],
 /* the small monsters and the guardians, see content/monsters.js */
 ['m01', 'Quái 01', HEADS + ' arch tail legl legr body'],
 ['m02', 'Quái 02', HEADS + ' tail legl legr body mask arml armr'],
 ['m03', 'Quái 03', HEADS + ' posta body signl signr'],
 ['m04', 'Quái 04', HEADS + ' feet wingl wingr body cloak'],
 ['m05', 'Quái 05', HEADS + ' shadow tail legl legr body horn arml armr ray1 ray2 ray3'],
 ['m06', 'Quái 06', HEADS + ' feet body stand ball arml armr'],
 ['m07', 'Quái 07', HEADS + ' shell glass legl legr body'],
 ['m08', 'Quái 08', HEADS + ' tail legl legr body arml armr panl panr beam'],
 ['m09', 'Quái 09', HEADS + ' l1 r1 l3 r3 body cloud apple arml armr'],
 ['m10', 'Quái 10', HEADS + ' legl legr body arml armr'],
 ['m11', 'Quái 11', HEADS + ' wispl wispr hole body piece'],
 ['m12', 'Quái 12', HEADS + ' easel tail body brush arml bucket armr'],
 ['m13', 'Quái 13', HEADS + ' ul ur l r frame c1 c2'],
 ['m14', 'Quái 14', HEADS + ' wingl wingr feet body antl antr'],
 ['m15', 'Quái 15', HEADS + ' cape body'],
 ['m16', 'Quái 16', HEADS + ' abdomen l1 r1 body glass arml armr'],
 ['m17', 'Quái 17', HEADS + ' quills body arml armr'],
 ['m18', 'Quái 18', HEADS + ' tail body wing plume hat quill hand'],
 ['m19', 'Quái 19', HEADS + ' flower wingl wingr body arml armr lantern'],
 ['m20', 'Quái 20', HEADS + ' tail gate flamel key body clawl clawr'],
 ['m21', 'Quái 21', HEADS + ' tail legl legr body nuts arml armr blade1 blade2 nut'],
 ['m22', 'Quái 22', HEADS + ' tail body legl legr arml armr tongue'],
 ['m23', 'Quái 23', HEADS + ' shell s1 s2 s3 ribbon body'],
 ['m24', 'Quái 24', HEADS + ' rock1 wingl wingr legl legr body arml armr'],
 ['gdao', 'Thủ vệ Đảo', HEADS + ' cape footl footr body spear arml armr lantern'],
 ['ghang', 'Thủ vệ Hang', HEADS + ' legl legr forel forer upl upr body cloth'],
 ['grung', 'Thủ vệ Rừng', HEADS + ' gate cape legl legr armr scythe lantern body arml'],
 ['gvuc', 'Thủ vệ Vực', HEADS + ' cape fin tail belly body trident arml armr']
].forEach(([k, t, names]) => names.split(' ').forEach(n => add(`part/${k}-${n}`, `${t}: ${n}`, `${n.replace(/-/g, ' ')}, ${SPLIT}`, { optional: true })));

[['crit', 'Chí mạng', 'jagged blood red dagger through a cracked bone eye'], ['heal', 'Hồi máu', 'heart-shaped bottle of glowing red potion with leaves'], ['guard', 'Khiên thần', 'round old gold shield with a glowing eye'], ['stun', 'Choáng', 'cracked purple bell with circling gold stars'], ['recharge', 'Nạp chiêu', 'open spellbook with a swirl of violet energy'], ['combo', 'Liên hoàn', 'three crossed blades wrapped in one ribbon of orange fire'], ['mirror', 'Gương phản đòn', 'round silver mirror shield throwing back a beam of light'], ['treasure', 'Rương báu', 'small open treasure chest full of gold coins'], ['hint', 'Mắt thần', 'old parchment scroll with a glowing golden eye'], ['time', 'Đồng hồ cát', 'bone hourglass with glowing sand'], ['power', 'Tăng sát thương', 'clawed gauntlet clenched into a fist with dark red flames'], ['armor', 'Giáp hồi sinh', 'chest plate with phoenix wings and a glowing heart gem']
].forEach(([k, t, d]) => add('bonus/' + k, t, d));

/* Heroes: rank C is enough to play. A missing rank uses the nearest lower one. */
const RANK = [['c', 'C', 'rough cloth cloak'], ['c1', 'C+', 'red scarf and headband, wooden sword'], ['b', 'B', 'green cloak, feathered hat, bow'], ['b1', 'B+', 'horned helmet, lantern staff'], ['a', 'A', 'steel armour, silver crown, sword and shield'], ['a1', 'A+', 'crystal antlers, magic staff'], ['s', 'S', 'wings, halo and golden crown']];
[['meo', 'Mèo', 'cat'], ['tho', 'Thỏ', 'rabbit'], ['gau', 'Gấu', 'bear'], ['huou', 'Hươu', 'deer'], ['cu', 'Cú', 'owl'], ['cho', 'Chó', 'dog'], ['ech', 'Ếch', 'frog'], ['chuot', 'Chuột', 'mouse']
].forEach(([k, t, d]) => RANK.forEach(([r, name, wear], i) => add(`hero/${k}-${r}`, `${t}, rank ${name}`, `small ${d} adventurer holding a book, wearing ${wear}${i ? `. Same character as hero/${k}-c` : ''}`, { optional: i > 0 })));
/* Poses of a hero, all cut from one sheet at the scale of its standing picture. Without them the standing picture is bent and moved. */
const MOVES = [['wind', 'lấy đà', 'gathering strength before the attack'], ['attack', 'tung chiêu', 'the strongest moment of the attack'], ['hit', 'trúng đòn', 'thrown back by a blow'], ['ko', 'gục', 'lying knocked out'], ['win', 'ăn mừng', 'jumping for joy']];
['meo', 'tho', 'gau', 'huou', 'cu', 'cho', 'ech', 'chuot'].forEach(k => { MOVES.forEach(([p, t, d]) => add(`hero/${k}-c-${p}`, `${list['hero/' + k + '-c'].title}, ${t}`, `Same character as hero/${k}-c, ${d}`, { optional: true })); add('skill/' + k, `Chiêu của ${list['hero/' + k + '-c'].title.split(',')[0]}`, 'the attack effect alone, no character', { optional: true }); });

[['title', 'Màn mở đầu', 'epic view of floating islands under a red moon, open space in the upper middle for the title', true], ['hall', 'Sảnh luyện tập', 'inside a warm candle-lit stone training hall'], ['forest', 'Đấu trường Rừng Rậm', 'dark pine forest clearing with a stone circle'], ['swamp', 'Đấu trường Đảo Sương Mù', 'misty teal swamp with wooden platforms'], ['cave', 'Đấu trường Hang Đá', 'volcanic cave with lava light'], ['abyss', 'Đấu trường Vực Sâu', 'deep-sea cavern with purple corals and glowing jellyfish'], ['cathedral', 'Đấu trường Đại Sảnh', 'black gothic cathedral interior with a red round window']
].forEach(([k, t, d, optional]) => add('scene/' + k, t, d + '. No characters. Calm, darker lower third where the game puts its panels.', { optional: !!optional }));

[['chimsau', 'Giới thiệu Mỏ Chim Sâu', 'tailorbird on a branch in a dark pine forest under a blood red moon'], ['dieuhau', 'Giới thiệu Mắt diều hâu', 'hawk gliding high above a crystal cavern with a river of lava'],
 ['kim', 'Giới thiệu Kim thêu', 'spider-hunting wasp above a small spider in a torn web, dark overgrown forest'], ['daibang', 'Giới thiệu Mắt Đại Bàng', 'eagle on a cliff above a misty land laid out like an unlabelled map'], ['vuot', 'Giới thiệu Vuốt hung tàn', 'wildcat creeping along a branch with red leaves under a blood red moon'], ['nanhran', 'Giới thiệu Nanh Rắn', 'great snake rearing out of a misty swamp'],
 ['muicho', 'Giới thiệu Mũi Chó Săn', 'hunting hound sniffing a trail of paw prints on a misty island'], ['mangut', 'Giới thiệu Móng Cầy Mangut', 'mongoose ready to spring in a purple crystal cave'], ['caheo', 'Giới thiệu Sóng Âm Cá Heo', 'dolphin leaping out of a dark underground lake with purple crystals'], ['cavoi', 'Giới thiệu Hàm Cá voi', 'sperm whale with open jaws bursting out of dark water']
].forEach(([k, t, d]) => add('intro/' + k, t, d + '. Subject in the right third, left half calm and dark for text.', { optional: true }));
/* Diagrams for questions: a clean cutaway without words. A question's `pin` says where its number stands and what it points at. */
add('diagram/windcatcher', 'Sơ đồ nhà có tháp đón gió', 'cutaway of an old desert house in Yazd: wind tower with openings and a dividing wall, domed living room, basement with clay jars, underground water channel. Plain cream background, empty margins left and right for the numbers. No text, no numbers', { optional: true });
add('diagram/lighthouse', 'Sơ đồ ngọn hải đăng của Smeaton', 'cutaway of an old stone lighthouse on a rock in the sea: solid base of interlocking blocks, two store rooms with barrels and sacks, two rooms for the keepers, lantern with a ring of candles. Plain cream background, empty margins left and right for the numbers. No text, no numbers', { optional: true });
add('scene/victory', 'Màn chúc mừng đội dẫn đầu', 'ruined gothic cathedral square at night, crimson and gold banners at both sides, a beam of golden light on an empty round dais', { optional: true });
add('scene/heroes', 'Sảnh anh hùng', 'hall of heroes in a ruined gothic cathedral at night, empty stone alcoves and torn crimson banners at both sides, worn crimson carpet to an empty dais, one glowing red window', { optional: true });
add('scene/library', 'Thư viện sau trang bài đọc', 'dark gothic library at night, bookshelves and candles at both sides, middle almost black', { optional: true });
add('scene/takedown', 'Nơi boss hạ gục nhân vật', 'dark ritual stone hall, low empty stone altar in the lower middle with a red glow behind it, candles at both sides', { optional: true });
add('prop/tentacle-front', 'Xúc tu cuốn phía trước', 'one thick bone-grey and plum tentacle rising from the bottom centre edge, wound twice round an empty place in the middle, tip to the upper right', { w: 1254, h: 1254, optional: true });
add('prop/tentacle-back', 'Xúc tu phía sau', 'four thinner tentacles rising from the bottom edge, two at each side, middle third empty', { w: 1254, h: 1254, optional: true });
add('scene/page', 'Trang giấy bài đọc', 'blank cream page with a thin plum and old gold frame, a small diamond in each corner, even light tone', { w: 1478, h: 949, optional: true });
[['story-1', 'Mở đầu 1: Thư viện Cổ', 'huge old gothic library at peace, round table with one glowing open book'], ['story-2', 'Mở đầu 2: Giám Khảo Bóng Tối', 'the dark examiner tears the pages out of the books in a red wind'], ['story-3', 'Mở đầu 3: Trang sách rơi', 'loose pages fall over dark floating islands, glowing eyes open where they land'], ['story-4', 'Mở đầu 4: Đoàn anh hùng', 'small animal heroes with a lantern look at the islands from a cliff'], ['ending-1', 'Đoạn kết 1: Giám Khảo gục ngã', 'the dark examiner breaks into paper shreds and golden light'], ['ending-2', 'Đoạn kết 2: Sách bay về kệ', 'pages fly home into the shelves of the library at dawn']
].forEach(([k, t, d]) => add('intro/' + k, t, d + '. Lower quarter calm and dark for text.', { w: 1672, h: 941, optional: true }));
add('intro/shrine', 'Đền khai mở vũ khí', 'ruined gothic shrine with an empty altar, broken chains, calm dark space above the altar', { optional: true });

[['tent', 'Lều học', 'small red canvas tent with a lantern and open books'], ['chest', 'Rương đóng', 'closed wooden treasure chest with iron bands'], ['chest-open', 'Rương mở', 'same chest as prop/chest, open, golden light inside']
].forEach(([k, t, d]) => add('prop/' + k, t, d));

/* the upgrade: 24 skill monsters (content/curriculum.js), the guardian of each zone, the strategy weapon of each route */
const C = typeof window !== 'undefined' && window.CURR || (typeof require !== 'undefined' ? require('./content/curriculum.js') : null);
Object.entries(C.skills).forEach(([k, m]) => add('monster/' + k.toLowerCase(), m.name, `small chibi monster, the animal and trick of "${m.name}"`, { w: 640, h: 640, alpha: true, optional: true }));
[['rung', 'Rừng Rậm'], ['dao', 'Đảo Sương Mù'], ['hang', 'Hang Đá'], ['vuc', 'Vực Sâu']].forEach(([k, t]) => add('guard/' + k, 'Thủ vệ ' + t, 'gate keeper of the zone', { w: 1024, h: 1024, alpha: true, optional: true }));
Object.entries(C.routes).forEach(([k, r]) => add('tool/' + k.toLowerCase(), r.weapon, `strategy weapon "${r.weapon}"`, { w: 640, h: 640, alpha: true, optional: true }));

window.ASSETS = { groups: G, list, ranks: RANK.map(r => r[0]), style: 'Original gothic-organic dark-cute 2D game art, like the attached reference picture: bold clean black ink outlines, angular cut-paper shapes, flat cel shading with light paper grain, occult diamond and single-eye motifs, restrained palette of charcoal, plum purple, blood red, moss green, bone and a little old gold. Menacing but cute. Same line weight and palette as the reference. Original design. No text, no letters, no watermark.' };
if (typeof module !== 'undefined') module.exports = window.ASSETS;
}
