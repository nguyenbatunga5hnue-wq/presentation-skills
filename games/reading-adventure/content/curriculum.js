/* The curriculum: 15 skill monsters, 14 route templates and the numbers of the game, from the teacher's files monsters.tsv, routes.tsv and defaults.json. One place for every number.
   vi, room and art are added here: a short Vietnamese name of the trap, the training room in the hall, and a picture that already shows this animal (the others show a labelled placeholder until monster-mNN is drawn). */
(root => {
  const CURR = { version: 1,
  config: {"version":1,"team":{"minTeams":2,"maxTeams":5,"targetSize":5,"itemSlots":2},"clock":{"totalSeconds":60,"thinkWithinTotalSeconds":25,"autoAdvance":false},"learning":{"guardianPercent":70,"bossPercent":80,"bonusFloorPercent":70,"maxBoostPercentagePoints":10,"reviewAfterDays":3,"minObservationsForRanking":5},"combat":{"dodgeCapPercent":25,"suggestedDodgePercent":{"lesson":0,"guardian":5,"boss":10,"elite":15,"region":20,"final":25},"maxRoleSpellsPerBattle":2,"maxBonusPerTeamPerQuestion":1},"hunt":{"hits":3,"hearts":3},"xp":{"lesson":10,"guardian":30,"boss":100,"elite":150,"region":200,"final":300,"captainExtraPercent":10,"manualAwards":[5,10,15],"repeatPercent":0,"hallPercent":0}},
  /* counter: the one thing to remember about a monster. It also covers the kinds of trap folded into it on 2027-01-01 (content/traps.js); what each trap looks like: content/intros.js */
  skills: {
    M02: {"name":"Cáo Giả Dạng","trap":"Paraphrase","vi":"Paraphrase và từ lặp lại","mech":"Ghép các cặp diễn đạt rồi loại cặp đổi nghĩa","counter":"So nghĩa, đừng so từ","room":"r5","art":"boss/cao"},
    M03: {"name":"Rắn Phủ Định","trap":"Hidden negation","vi":"Phủ định ẩn","mech":"Lật ý khẳng định hoặc phủ định của cả cụm","counter":"Câu này là có hay không","room":"r2","art":"boss/ran"},
    M04: {"name":"Dơi Che Giấu","trap":"Reference","vi":"Từ thay thế","mech":"Thay đại từ bằng đối tượng và đọc lại","counter":"This, those, it đang thay cho cái gì","room":"r2","art":"enemy/1"},
    M05: {"name":"Nhà cái","trap":"Quantifier shift","vi":"Đổi mức độ","mech":"Kéo hai nhận định lên trục phạm vi","counter":"Bao nhiêu, tính trên ai, có bắt buộc không","room":"r7"},
    M06: {"name":"Cú hay lú","trap":"Certainty shift","vi":"Đổi mức chắc chắn","mech":"Xếp thẻ theo mức độ chắc chắn","counter":"Chắc chắn tới đâu, đang là hay nên là","room":"r5","art":"boss/cu"},
    M07: {"name":"Rùa Thời Gian","trap":"Time shift","vi":"Đổi thời gian, sai trình tự","mech":"Xếp sự kiện lên trục quá khứ hiện tại dự định","counter":"Việc nào xảy ra lúc nào","room":"r4"},
    M09: {"name":"Nhện Nhân Quả","trap":"False causality","vi":"Nhân quả giả","mech":"Chọn mũi tên nhân quả hoặc liên hệ","counter":"Bài có nói là vì không, cái nào là nguyên nhân","room":"r7","art":"enemy/3"},
    M10: {"name":"Cua Đảo Ngược","trap":"Reversal","vi":"Đảo vai, so sánh ngược","mech":"Ghép người làm hành động và người nhận","counter":"Cái nào ứng với cái nào","room":"r2"},
    M11: {"name":"Cóc Nói Dối","trap":"Missing information","vi":"Thiếu thông tin","mech":"Lật mảnh đã biết và tìm dữ kiện thiếu","counter":"Bài có thật sự nói điều đó không","room":"r7"},
    M13: {"name":"Bạch Tuộc Chi Tiết","trap":"Detail trap","vi":"Heading không khớp đoạn","mech":"Loại xúc tu minh họa rồi tóm tắt chủ đề","counter":"Heading có vừa khít cả đoạn không","room":"r6","art":"boss/bachtuoc"},
    M14: {"name":"Bướm Chuyển Hướng","trap":"Contrast shift","vi":"Chuyển hướng, chốt sớm","mech":"Gắn nhãn bối cảnh chuyển hướng và kết luận","counter":"Đọc tới cuối rồi hãy chọn","room":"r6"},
    M17: {"name":"Nhím Nửa Thật","trap":"Partial truth","vi":"Đúng một nửa, mất điều kiện","mech":"Phá hai lớp giáp bằng kiểm tra từng vế","counter":"Có đúng hết mọi vế không","room":"r7"},
    M18: {"name":"Vẹt Đánh Tráo","trap":"Attribution","vi":"Nhầm người nói","mech":"Nối từng ý kiến với người phát biểu","counter":"Ai là người nghĩ như vậy","room":"r4"},
    M19: {"name":"Ong Lạc Hướng","trap":"Irrelevant truth","vi":"Đúng nhưng lạc ý","mech":"Loại thông tin đúng nhưng lạc câu hỏi","counter":"Đúng rồi, nhưng có trả lời đúng câu hỏi không","room":"r3"},
    M22: {"name":"Ếch Biến Hình","trap":"Grammar trap","vi":"Sai dạng từ, quá số từ","mech":"Dự đoán dạng từ rồi thử điền vào chỗ trống","counter":"Cần loại từ gì, mấy từ","room":"r1"}
  },
  /* nodes: the real traps of this kind of question and nothing else, the teacher's choice of 2026-12-30; a monster stands once on an island, on the branch where it matters most, and each of the 15 has at least one island.
     more: other traps of the first table. They stay in the book of monsters and in practice, never on the road */
  routes: {
    SC: {"boss":"sau","type":"Sentence Completion","nodes":["M22","M02"],"more":["M14"],"weapon":"Bút Khắc Từ","spell":"Phong ấn ngữ pháp, dự đoán trước khi điền","steps":["Đọc giới hạn","đoán từ loại","định vị bằng nghĩa","chép đúng","đọc lại"]},
    SUM: {"boss":"nhen","type":"Summary Completion","nodes":["M04","M02"],"more":["M13","M22"],"weapon":"Cuộn Ký Ức","spell":"Mê cung đồng nghĩa, nối hai cách diễn đạt","steps":["Xem có hộp từ hay lấy từ bài","đọc mạch ý","dự đoán","đối chiếu","kiểm tra"]},
    NOTE: {"boss":"nhen","type":"Note/Table Completion","nodes":["M10","M22"],"more":["M19"],"weapon":"La Bàn Dữ Liệu","spell":"Đổi cột, kiểm tra tiêu chí và đơn vị","steps":["Đọc nhãn hàng cột","xác định đơn vị","định vị","điền","kiểm tra giới hạn"]},
    FLOW: {"boss":"nhen","type":"Flow-chart Completion","nodes":["M07","M09"],"more":["M02","M22"],"weapon":"Đồng Hồ Trình Tự","spell":"Đảo thời gian, sắp lại bước","steps":["Theo mũi tên","dự đoán bước","tìm dấu hiệu trình tự","điền","so lại"]},
    DIA: {"boss":"cu","type":"Diagram Label Completion","nodes":["M10","M19","M22"],"more":["M04"],"weapon":"Kính Định Vị","spell":"Che bộ phận, mô tả quan hệ vị trí","steps":["Đọc nhãn sẵn","theo đường chỉ","đối chiếu vị trí và chức năng","kiểm tra"]},
    SA: {"boss":"qua","type":"Short Answer","nodes":["M19","M02","M22"],"more":[],"weapon":"Chìa Khóa Tinh Gọn","spell":"Nhiễu thông tin, nhắc đúng đối tượng hỏi","steps":["Đọc từ hỏi","chọn loại dữ kiện","định vị","trả lời đúng giới hạn"]},
    TFNG: {"boss":"coc","type":"True/False/Not Given","nodes":["M05","M03","M07","M09","M11"],"more":[],"weapon":"Gương Sự Thật","spell":"Sương mù, gọi tên mảnh thông tin còn thiếu","steps":["Tách nhận định","định vị","so từng điều kiện","khớp T, mâu thuẫn F, thiếu NG"]},
    YNNG: {"boss":"coc","type":"Yes/No/Not Given","nodes":["M18","M06"],"more":["M03","M11"],"weapon":"Mặt Nạ Tác Giả","spell":"Đổi giọng, tìm ai thực sự giữ quan điểm","steps":["Tìm quan điểm tác giả","so lập trường","đồng ý Y, trái N, không xác định NG"]},
    MF: {"boss":"cao","type":"Matching Features","nodes":["M18","M02"],"more":["M04","M10"],"weapon":"Sổ Danh Tính","spell":"Đổi người phát biểu, gắn nguồn cho nhận định","steps":["Đọc quy tắc lặp","lập danh sách người","truy ý kiến và đại từ","so nghĩa"]},
    MI: {"boss":"cao","type":"Matching Information","nodes":["M19","M14"],"more":["M02"],"weapon":"Đuốc Truy Dấu","spell":"Mồi từ trùng, chỉ đoạn bằng quan hệ nghĩa","steps":["Phân loại thông tin","quét các đoạn","kiểm tra chi tiết","so quy tắc lặp"]},
    MSE: {"boss":"ran","type":"Matching Sentence Endings","nodes":["M22","M17"],"more":["M10"],"weapon":"Kéo Nối Mệnh Đề","spell":"Nửa thật, kiểm tra vế sau","steps":["Đọc đầu câu","dự đoán logic","kiểm tra bài","ghép đúng nghĩa và ngữ pháp"]},
    MH: {"boss":"kynhong","type":"Matching Headings","nodes":["M13","M14"],"more":["M02"],"weapon":"Vương Miện Thấu Thị","spell":"Ảo ảnh chi tiết, loại heading đúng một phần","steps":["Tóm tắt trước","xem chuyển hướng","loại quá hẹp hoặc rộng","đối chiếu paraphrase"]},
    MC1: {"boss":"muc","type":"Multiple Choice Single","nodes":["M02","M19","M17","M11"],"more":["M14"],"weapon":"Kiếm Loại Trừ","spell":"Phân thân, nêu vế sai của phương án gần đúng","steps":["Xác định điều hỏi","dự đoán","thử tất cả lựa chọn","loại bẫy","chốt"]},
    MCN: {"boss":"bachtuoc","type":"Multiple Choice Multiple","nodes":["M17","M14"],"more":["M10","M19"],"weapon":"Cung Đa Mục Tiêu","spell":"Đếm mục tiêu, tìm bằng chứng riêng cho từng lựa chọn","steps":["Đếm đáp án cần","kiểm tra từng mệnh đề","loại lạc ý","đủ số và đúng điều kiện"]}
  } };
  /* One island of this game may hold several kinds of question: each is a branch of its own, in the order of the teacher's table. No monster stands on two branches of an island.
     Older saves also know route-skill names (YNNG-M03) from when one could; learn.js folds them in, skillOf still reads them */
  /* 24 monsters became 15 (the teacher, 2027-01-01): who took in whom. Older saves, questions marked by the teacher and older lessons still name the nine that are gone */
  CURR.INTO = { M01: 'M02', M08: 'M10', M12: 'M11', M15: 'M13', M16: 'M13', M20: 'M17', M21: 'M22', M23: 'M07', M24: 'M14' };
  CURR.skillOf = x => (k => CURR.INTO[k] || k)(String(x).split('-').pop());
  CURR.of = boss => Object.keys(CURR.routes).filter(r => CURR.routes[r].boss === boss);
  CURR.branches = (boss, off = []) => CURR.of(boss).map(route => ({ route, nodes: CURR.routes[route].nodes })).filter(b => !off.includes(b.route));
  CURR.nodesOf = (boss, off = []) => CURR.branches(boss, off).flatMap(b => b.nodes);
  if (typeof module !== 'undefined') module.exports = CURR; root.CURR = CURR;
})(typeof window === 'undefined' ? globalThis : window);
