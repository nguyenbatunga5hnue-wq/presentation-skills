/* Role spells of a boss, the tools a team carries, and the tasks that bring a team back. Words from the teacher's 02-HE-THONG.md.
   swap: which duties change hands for one question (names in ROLE); who: whose duty is limited, so nobody is hit twice; need: what a question must offer. */
(root => {
  const X = {
    spells: {
      seal: { name: 'Phong ấn đấu sĩ', t: 'Đấu sĩ tự ghi nhưng chưa phát biểu. Support chốt trước, rồi gọi trợ giúp.', alt: 'Đội trưởng chốt nếu một em giữ cả hai vai.', who: ['fight'], swap: { fight: 'sup' } },
      turn: { name: 'Ma thuật đảo chiều', t: 'Support và Đấu sĩ đổi nhiệm vụ cho nhau.', alt: 'Chọn cặp khác nếu một em giữ cả hai vai.', who: ['sup', 'fight'], swap: { sup: 'fight', fight: 'sup' } },
      hush: { name: 'Vùng im lặng', t: 'Cả đội tự viết trong 30 giây, vẫn nằm trong đồng hồ chung.', alt: 'Thầy cô có thể rút ngắn.', who: [], team: 1 },
      soul: { name: 'Hoán đổi linh hồn', t: 'Đỡ đòn và Pháp sư đổi nhiệm vụ chuyên môn.', alt: 'Quyền của đội trưởng giữ nguyên.', who: ['tank', 'mage'], swap: { tank: 'mage', mage: 'tank' } },
      eye: { name: 'Mắt giám khảo', t: 'Bạn ít được mời nhất bảo vệ kết quả của đội.', alt: 'Được nhờ bạn hỗ trợ, ngại nói không bị phạt.', who: [], least: 1 },
      wall: { name: 'Phá phòng tuyến', t: 'Đỡ đòn gọi tên cái bẫy trong câu này. Đúng thì đội nhận khiên.', alt: 'Chỉ dùng ở câu đã có bẫy được ghi.', who: ['tank'], need: 'trap', shield: 1 },
      dark: { name: 'Màn đêm', t: 'Câu này đội tạm không dùng đồ gợi ý.', alt: 'Số đồ vẫn giữ nguyên.', who: [], noitem: 1 },
      mirror: { name: 'Gương phản chiếu', t: 'Giải thích vì sao một đáp án nhiễu hấp dẫn mà vẫn sai.', alt: 'Chỉ dùng ở câu có lựa chọn nhiễu.', who: [], need: 'options' },
      curse: { name: 'Lời nguyền', t: 'Sửa một lời giải sai đã được thầy cô duyệt.', alt: 'Chưa có lời giải sai thì không ra.', who: [], need: 'wrongwhy' },
      chain: { name: 'Xiềng xích', t: 'Hai bạn lần lượt: một bạn chỉ bằng chứng, một bạn nói suy luận.', alt: 'Thay người nếu có em vắng.', who: ['sup', 'mage'] }
    },
    /* a task that fits one question, shown after the answer: chosen by RD.trick from the kind of question, its skill and what is written down for it. None fits: none is shown */
    tricks: [
      { type: 'TFNG', skill: 'M05', needs: ['twoCounts', 'why'], text: 'Hai con số có cùng đếm một nhóm và cùng một sự kiện không? Hãy đối chiếu.' },
      { type: 'TFNG', skill: 'M11', needs: ['known', 'lack'], text: 'Bài đã cho biết gì? Còn thiếu dữ kiện nào để kết luận?' },
      { type: 'YNNG', skill: 'M11', needs: ['known', 'lack'], text: 'Tác giả đã nói gì? Còn thiếu ý kiến nào để kết luận?' },
      { type: 'YNNG', skill: 'M18', needs: ['voices', 'why'], text: 'Tách ý người được dẫn lời khỏi lập trường của tác giả.' },
      { type: 'MC1', skill: 'M19', needs: ['options', 'distractor'], text: 'Phương án nào đúng về chi tiết nhưng không trả lời câu hỏi?' }
    ],
    items: {
      lens: { name: 'Kính lúp', t: 'Khoanh phạm vi cần đọc' }, compass: { name: 'La bàn', t: 'Gợi cụm từ để tìm' }, dict: { name: 'Từ điển', t: 'Gợi một cách diễn đạt tương đương' }, torch: { name: 'Đuốc', t: 'Chỉ đoạn liên quan' }
    },
    tasks: { find: 'Tìm câu dẫn chứng của một câu đã chơi', para: 'Nói lại một ý trong bài bằng cách khác', mend: 'Sửa một câu vừa trả lời sai', trap: 'Gọi tên cái bẫy vừa gặp' },
    /* duties. A team of three or four joins some of them; the sixth student is a scout */
    roles: { cap: ['Đội trưởng', 'Hỏi ý kiến, điều phối, quyết định dùng đồ'], sup: ['Support', 'Xác định cụm cần tìm, chỉ đoạn liên quan'], tank: ['Đỡ đòn', 'Tìm giới hạn, điều kiện, bẫy và phản chứng'], fight: ['Đấu sĩ', 'Đối chiếu ý kiến, chốt đáp án'], mage: ['Pháp sư', 'Giải thích bằng dẫn chứng và paraphrase'], scout: ['Trinh sát', 'Tìm vị trí trong bài'] }
  };
  if (typeof module !== 'undefined') module.exports = X; root.SPELL = X;
})(typeof window === 'undefined' ? globalThis : window);
