/* The difficulty, chosen before anything else: it decides which kinds of question are met and how hard the readings are.
   Each class keeps its own progress on every difficulty in S.lv; the one in play lies directly in S (beaten, open, use, at, seen). */
const LV_KEYS = ['beaten', 'open', 'use', 'at', 'seen', 'ways'], LV_SAY = {
  4: ['Câu ngắn, từ quen thuộc', 'Ít bẫy, paraphrase nhẹ'], 5: ['Bài học thuật vừa sức', 'Thêm các dạng nối'], 7: ['Bài dài, câu phức', 'Đủ mọi dạng, đáp án nhiễu sát nhau'] };
const LV_BOSS = { 4: 'sau', 5: 'kynhong', 7: 'final' };
Object.assign(V, {
  level() {
    const card = ([k, x]) => { const l = ORDER.filter(b => RD.inLevel(b.id, k)), won = lvAt(+k).beaten || {}, n = l.filter(b => won[b.id]).length;
      return `<div class="lvw"><button class="lvc l${k} ${+k === S.level ? 'on' : ''}" data-a="diff:${k}"><h2>${x[0]}</h2><div class="lvb">${A.boss(LV_BOSS[k], 190)}</div><p>Bài đọc band ${x[2]}</p><ul>${LV_SAY[k].map(t => `<li>${t}</li>`).join('')}</ul><div class="lvt">${l.filter(b => !isLord(b)).map(b => `<span>${b.tag}</span>`).join('')}</div><em>${n ? `Đã hạ ${n}/${l.length} boss` : `${l.length} boss`}</em></button>${lvUsed(+k) || S.back[k] ? `<div class="row">${lvUsed(+k) ? btn('restart:' + k, 'Chơi lại từ đầu') : ''}${S.back[k] ? btn('lvback:' + k, 'Lấy lại tiến độ cũ') : ''}</div>` : ''}</div>`; };
    return `${A.has('scene/title') ? A.scene('title') : A.scene('hall')}<div class="lvs">${bar('Chọn độ khó', { back: 'go:title', label: 'Màn hình đầu' })}<div class="lvg">${Object.entries(RD.LEVELS).map(card).join('')}</div></div>`;
  }
});
/* what this class has on a difficulty, and whether it has done anything there */
const lvAt = k => k === S.level ? S : (S.lv || {})[k] || {}, lvUsed = k => { const x = lvAt(k); return Object.keys(x.beaten || {}).length > 0 || Object.values(x.ways || {}).some(w => (w.gate || {}).s || Object.values(w.n || {}).some(n => n.s)) || k === S.level && !!S.battle && !S.battle.saved; };
const openFight = () => S.battle && !S.battle.saved, dropFight = () => { S.battle = null; S.pack = null; hist = []; prep = null; };
const lvPut = (k, x) => { const now = { beaten: {}, open: {}, use: {}, at: undefined, seen: undefined, ways: {}, ...x }; if (k === S.level) { Object.assign(S, now); S.run = {}; S.last = null; } else S.lv = { ...S.lv, [k]: now }; };
function setLevel(k) {
  const keep = Object.fromEntries(LV_KEYS.map(x => [x, S[x]])), old = S.lv[k];
  /* what a class had done before it ever chose a difficulty counts for the first one it chooses */
  if (S.level) { S.lv = { ...S.lv, [S.level]: keep }; Object.assign(S, { beaten: {}, open: {}, use: {}, at: undefined, seen: undefined, ways: {} }, old); S.run = {}; S.last = null; }
  S.level = k; desk.rid = null;
}
Object.assign(D, {
  diff(k, drop) {
    k = +k; if (k !== S.level) {
      if (S.level && openFight()) { if (!drop) { ov = { t: 'lvfight', k }; return draw(); } dropFight(); }
      setLevel(k);
    }
    ov = null; SFX.star(); go('map');
  },
  /* a difficulty from the beginning. What it held stays aside once and can be taken back; experience, ranks and past fights stay */
  restart(k) { ov = { t: 'restart', k: +k }; draw(); },
  restartok() {
    const { k } = ov, x = lvAt(k), use = x.use; S.back = { ...S.back, [k]: SAVE.copy(Object.fromEntries(LV_KEYS.map(y => [y, x[y] ?? null]))) }; S.round = { ...S.round, [k]: (S.round[k] || 0) + 1 };
    dropFight(); if (k !== S.level) setLevel(k); lvPut(k, { use: use || {} }); ov = null; pickN = {}; SFX.star(); go('map'); toast(`Mức ${RD.LEVELS[k][0]} bắt đầu lại từ đầu.`);
  },
  lvback(k) { k = +k; const x = S.back[k]; if (!x || !sure('lvback' + k, 'Lấy lại tiến độ cũ, bỏ lượt chơi mới?')) return; if (k === S.level) dropFight(); lvPut(k, Object.fromEntries(Object.entries(x).map(([y, v]) => [y, v ?? undefined]))); const { [k]: _, ...rest } = S.back; S.back = rest; pickN = {}; save(); draw(); toast('Đã lấy lại tiến độ cũ.'); }
});
Object.assign(O, {
  lvfight: () => `<h2>Trận đang dở chưa ghi kết quả</h2><p>Đổi sang mức ${RD.LEVELS[ov.k][0]} thì trận này sẽ mất.</p><div class="row">${btn('close', 'Để sau')}${btn('cont', 'Đánh tiếp trận này')}${btn(`diff:${ov.k}:1`, 'Bỏ trận, đổi độ khó', 'go')}</div>`,
  restart: () => `<h2>Chơi lại mức ${RD.LEVELS[ov.k][0]} từ đầu?</h2><p>Boss, quái và vũ khí của mức này trở về lúc đầu. XP, rank và các trận đã ghi vẫn giữ.</p><div class="row">${btn('close', 'Để sau')}${btn('restartok', 'Chơi lại từ đầu', 'go')}</div>`
});
