/* The difficulty, chosen before anything else: it decides which kinds of question are met and how hard the readings are.
   Each class keeps its own progress on every difficulty in S.lv; the one in play lies directly in S (beaten, open, use, at, seen). */
const LV_KEYS = ['beaten', 'open', 'use', 'at', 'seen', 'ways'], LV_SAY = {
  4: ['Câu ngắn, từ quen thuộc', 'Ít bẫy, paraphrase nhẹ'], 5: ['Bài học thuật vừa sức', 'Thêm các dạng nối'], 7: ['Bài dài, câu phức', 'Đủ mọi dạng, đáp án nhiễu sát nhau'] };
const LV_BOSS = { 4: 'sau', 5: 'kynhong', 7: 'final' };
Object.assign(V, {
  level() {
    const card = ([k, x]) => { const l = ORDER.filter(b => RD.inLevel(b.id, k)), won = +k === S.level ? S.beaten : ((S.lv || {})[k] || {}).beaten || {}, n = l.filter(b => won[b.id]).length;
      return `<button class="lvc l${k} ${+k === S.level ? 'on' : ''}" data-a="diff:${k}"><h2>${x[0]}</h2><div class="lvb">${A.boss(LV_BOSS[k], 190)}</div><p>Bài đọc band ${x[2]}</p><ul>${LV_SAY[k].map(t => `<li>${t}</li>`).join('')}</ul><div class="lvt">${l.filter(b => !isLord(b)).map(b => `<span>${b.tag}</span>`).join('')}</div><em>${n ? `Đã hạ ${n}/${l.length} boss` : `${l.length} boss`}</em></button>`; };
    return `${A.has('scene/title') ? A.scene('title') : A.scene('hall')}<div class="lvs">${bar('Chọn độ khó', { back: 'go:title', label: 'Màn hình đầu' })}<div class="lvg">${Object.entries(RD.LEVELS).map(card).join('')}</div></div>`;
  }
});
function setLevel(k) {
  const keep = Object.fromEntries(LV_KEYS.map(x => [x, S[x]])), old = S.lv[k];
  /* what a class had done before it ever chose a difficulty counts for the first one it chooses */
  if (S.level) { S.lv = { ...S.lv, [S.level]: keep }; Object.assign(S, { beaten: {}, open: {}, use: {}, at: undefined, seen: undefined, ways: {} }, old); S.run = {}; S.last = null; }
  S.level = k; desk.rid = null;
}
Object.assign(D, {
  diff(k) {
    k = +k; if (k !== S.level) {
      if (S.level && S.battle && !S.battle.saved) return toast('Hãy đánh xong hoặc ghi kết quả trận đang dở rồi mới đổi độ khó.');
      setLevel(k);
    }
    SFX.star(); go('map');
  }
});
