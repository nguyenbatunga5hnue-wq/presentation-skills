/* The story around the fights: the opening a class sees once, before its first map; the ending when every boss of a difficulty has fallen;
   the summary of a run made from one reading; and the page that closes one fight, "Chốt bài".
   Every page waits for the teacher's press. The pictures are intro/story-* and intro/ending-* (assets.js); until one exists a background of the game stands in. */
let leaf = 0, leafOf = '', opened = {};
const kindsIn = () => ORDER.filter(b => inPlay(b.id)), typesIn = () => kindsIn().filter(b => !isLord(b)), finished = () => !!S.level && kindsIn().every(b => S.beaten[b.id]);
/* which ending is due after a fight: once for every difficulty, and once for every run */
function endOf() {
  if (S.trip) { const l = lane(), r = READS[S.trip]; if (!r || !r.stages || l.ended || !r.stages.every(id => l.beaten[id])) return null; l.ended = true; return ['tripend', S.trip]; }
  return finished() && !S.ended[S.level] ? ['story', 'end'] : null;
}
const backdrop = (k, other) => A.has('intro/' + k) ? `<div class="scene" style="background-image:url(${A.url('intro/' + k)})"></div>` : other;
const crowd = (l, cls = '') => `<div class="parade ${cls} ${l.length > 20 ? 'many' : ''}">${l.map((s, i) => `<div style="--i:${i}">${heroImg(s, l.length > 20 ? 88 : 100)}<b>${esc(brief(s.name))}</b>${cls ? `<span class="rank">${rankOf(xpOf(s))}</span>` : ''}</div>`).join('')}</div>`;
const say = (...t) => `<div class="tale">${t.map(x => `<p>${x}</p>`).join('')}</div>`;
const NEXT_LEVEL = { 4: 5, 5: 7 };
const STORY = {
  open: () => [
    { bg: backdrop('story-1', A.scene('library')), in: say('Ngày xưa, Thư viện Cổ giữ mọi câu chuyện của thế giới.'), snd: 'open' },
    { bg: backdrop('story-2', A.scene('cathedral')), in: (A.has('intro/story-2') ? '' : `<div class="shade2">${A.boss('final', 520)}</div>`) + say('Rồi Giám Khảo Bóng Tối đến.', 'Hắn xé nát các trang sách và giấu hết đáp án.'), snd: 'roar' },
    { bg: backdrop('story-3', `<div class="panmap">${A.pic('map/painting')}</div>`), in: `<div class="gang">${W.bosses.map((b, i) => `<span style="--i:${i}">${A.thumb(b.id)}</span>`).join('')}</div>` + say('Mỗi dạng câu hỏi rơi vào tay một con quái.', 'Chúng lớn lên nhờ những lần đọc vội rồi đoán bừa.'), snd: 'intro' },
    { bg: backdrop('story-4', A.scene('forest')), in: say('Chỉ người đọc kỹ và tìm đúng dẫn chứng mới hạ được chúng.'), snd: 'turn' },
    { bg: A.scene(A.has('scene/heroes') ? 'heroes' : 'hall'), in: `<h1>${esc(S.cls.name)}</h1>${crowd(S.cls.st)}`, snd: 'win', last: btn('leafend', 'Lên đường', 'go') }
  ],
  end() {
    const all = kindsIn(), foe = all[all.length - 1], types = typesIn(), top = S.level === 7, up = NEXT_LEVEL[S.level], sum = k => S.cls.st.reduce((a, s) => a + (s[k] || 0), 0);
    const best = [...S.cls.st].sort((a, b) => xpOf(b) - xpOf(a)).slice(0, 3), hold = types.map(b => ({ b, n: S.cls.st.filter(s => (s.rec[b.id] || {}).ok).length })), solo = hold.some(x => x.n), weak = [...hold].sort((a, b) => a.n - b.n).slice(0, 3);
    return [
      { bg: top ? backdrop('ending-1', A.scene('cathedral')) : scene(foe.id), in: (top && A.has('intro/ending-1') ? '' : `<div class="fallen">${A.boss(foe.id, 420, 'defeat')}</div>`) + say(`${foe.name} đã gục.`, top ? 'Không còn đáp án nào bị giấu nữa.' : `Bóng tối của độ khó ${levelName()} đã tan.`), snd: 'fall' },
      { bg: backdrop('ending-2', A.scene('library')), in: `<div class="gang won">${types.map((b, i) => `<span style="--i:${i}">${A.weapon(b.w)}<b>${b.tag}</b></span>`).join('')}</div>` + say('Những trang sách bay về kệ.', `${esc(S.cls.name)} đã vượt qua ${types.length} dạng câu hỏi.`), snd: 'unlock' },
      { bg: A.scene(A.has('scene/victory') ? 'victory' : 'hall'), in: `<h1>${esc(S.cls.name)} phá đảo!</h1>${crowd(S.cls.st, 'ranks')}`, snd: 'win' },
      { bg: A.scene(A.has('scene/victory') ? 'victory' : 'hall'), in: `<h1>Bảng vàng</h1><div class="gold3"><div class="panel"><h3>Nhiều kinh nghiệm nhất</h3><div class="top3">${best.map(s => `<div>${A.liveHero(heroOf(s), 104, rankOf(xpOf(s)), 'cheer')}<b>${esc(short(s.name))}</b><small>Rank ${rankOf(xpOf(s))}, ${xpOf(s)} XP</small></div>`).join('')}</div></div>
        <div class="panel"><h3>Cả lớp</h3><p><b>${all.length}</b> boss đã hạ</p><p><b>${sum('xp')}</b> XP</p>${sum('dmg') ? `<p><b>${sum('dmg')}</b> sát thương</p>` : ''}</div>
        <div class="panel"><h3>Nên ôn thêm</h3>${solo ? weak.map(x => `<p class="wk">${A.thumb(x.b.id)}<span>${x.b.tag}<small>${x.n}/${S.cls.st.length} em đã nắm</small></span></p>`).join('') : '<p class="none">Đánh trận cá nhân để biết từng em nắm dạng nào.</p>'}</div></div>`, snd: 'loot',
      last: btn('go:heroes', 'Sảnh anh hùng') + btn('leafend', 'Về bản đồ', up ? '' : 'go') + (up ? btn('upward', `Lên độ khó ${RD.LEVELS[up][0]}`, 'go') : '') }
    ];
  }
};
/* what a question went like in the fight: the share of the class, or of the teams, that missed it */
const missed = (b, r) => b.mode === 'solo' ? r.wrong.length / (b.present.length || 1) : r.res.filter(x => !(x.s && x.t && x.f)).length / (r.res.length || 1);
/* the way to do each kind of question, said by the class before it is shown */
const WAYS = {
  sau: ['Đọc câu, đoán loại từ cần điền', 'Gạch keyword, nghĩ sẵn paraphrase', 'Scan tìm đoạn có keyword', 'Lấy đúng từ trong bài, đúng số từ cho phép'],
  nhen: ['Đọc tiêu đề và cả khung để nắm ý chung', 'Đoán loại từ ở từng chỗ trống', 'Tìm vùng bài đọc ứng với khung', 'Điền rồi đọc lại xem câu có hợp nghĩa không'],
  cu: ['Xem hình: đây là vật gì, có những phần nào', 'Tìm đoạn tả hình đó', 'Lần theo từ chỉ vị trí: trên, dưới, bên trong', 'Chép đúng từ trong bài, đúng số từ cho phép'],
  qua: ['Nhìn từ để hỏi: cần người, nơi, lúc hay con số', 'Scan tìm keyword của câu hỏi', 'Trả lời ngắn, lấy từ trong bài', 'Đếm lại số từ cho phép'],
  coc: ['Gạch keyword và các từ như all, only, never', 'Tìm câu trong bài nói về cùng ý', 'Cùng nghĩa là TRUE hoặc YES, trái nghĩa là FALSE hoặc NO', 'Bài không nói tới là NOT GIVEN, không tự suy ra'],
  cao: ['Khoanh mọi chỗ có tên hoặc thông tin cần tìm', 'Đọc câu quanh chỗ đó', 'So ý với từng nhận định, để ý paraphrase', 'Một tên có thể dùng nhiều lần hoặc không dùng'],
  ran: ['Đọc nửa đầu câu, nghĩ xem ý nào sẽ theo sau', 'Loại các đuôi sai ngữ pháp', 'Tìm ý đó trong bài', 'Ghép lại, đọc cả câu và so với dẫn chứng'],
  kynhong: ['Đọc các heading, gạch từ chính', 'Đọc đoạn, tự nói ý chính bằng một câu', 'Chọn heading khớp ý chính', 'Bỏ heading chỉ nhắc tới một chi tiết'],
  muc: ['Đọc câu hỏi trước, chưa vội nhìn đáp án', 'Tìm đoạn trả lời trong bài', 'So từng đáp án với dẫn chứng', 'Loại đáp án đúng từ nhưng sai ý'],
  bachtuoc: ['Xem đề cần chọn mấy đáp án', 'Đổi từng đáp án thành câu đúng hay sai', 'Tìm dẫn chứng riêng cho mỗi đáp án', 'Đủ dẫn chứng mới chọn'],
  lord: ['Lướt cả bài: mỗi đoạn nói về gì', 'Nhận ra dạng của từng câu hỏi', 'Làm câu theo thứ tự bài trước, câu ý chính sau', 'Mỗi đáp án chỉ ra được dẫn chứng']
};
const waySteps = id => WAYS[id] || WAYS.lord;
Object.assign(V, {
  story(which) {
    which = STORY[which] ? which : 'open'; if (leafOf !== which) { leafOf = which; leaf = 0; }
    const l = STORY[which](), n = l.length; leaf = Math.max(0, Math.min(leaf, n - 1)); const p = l[leaf];
    return `<div class="cine story s-${which}" data-leaf="${leaf}"><div class="frame"><div class="plate">${p.bg}</div>${which === 'end' ? embers(26) : ''}${p.in}</div><div class="cfoot">${leaf ? btn('leaf:-1', 'Quay lại') : ''}<span class="dots">${l.map((_, i) => `<i class="${i === leaf ? 'on' : ''}"></i>`).join('')}</span>${p.last || btn('leaf:1', 'Tiếp', 'go')}</div>${p.last ? '' : btn('leafend', 'Bỏ qua', 'skipi')}</div>`;
  },
  tripend(rid) {
    const r = READS[rid], t = S.trips[rid]; if (!r || r.gone || !r.stages || !t) { S.view = 'reads'; S.arg = null; return V.reads(); }
    const m = t.marks || {}, ks = r.stages.filter(id => m[id]), sum = s => ks.reduce((a, id) => { const x = m[id][s.id]; return x ? [a[0] + x[0], a[1] + x[1]] : a; }, [0, 0]);
    const top = S.cls.st.map(s => ({ s, t: sum(s) })).filter(x => x.t[1]).sort((a, b) => b.t[0] / b.t[1] - a.t[0] / a.t[1] || b.t[0] - a.t[0]).slice(0, 3), rate = id => { const v = Object.values(m[id]); return v.reduce((a, x) => a + x[0], 0) / (v.reduce((a, x) => a + x[1], 0) || 1); };
    return `<div class="cine story s-end"><div class="frame"><div class="plate">${A.scene(A.has('scene/victory') ? 'victory' : 'hall')}</div>${embers(26)}<h1>Đọc xong cả bài!</h1><p class="sub">${esc(r.title)}</p>
      <div class="gold3 two2"><div class="panel"><h3>${r.stages.length} chặng đã vượt</h3><div class="legs">${r.stages.map(id => `<p class="wk">${A.thumb(id)}<span>${bossTag(id)}${m[id] ? `<small>Cả lớp đúng ${Math.round(rate(id) * 100)}%</small>` : ''}</span></p>`).join('')}</div></div>
      <div class="panel"><h3>${top.length ? 'Đúng nhiều nhất' : esc(S.cls.name)}</h3><div class="top3">${(top.length ? top : S.cls.st.slice(0, 3).map(s => ({ s }))).map(({ s, t }) => `<div>${A.liveHero(heroOf(s), 110, rankOf(xpOf(s)), 'cheer')}<b>${esc(short(s.name))}</b>${t ? `<small>${t.join('/')} câu</small>` : ''}</div>`).join('')}</div></div></div></div>
      <div class="cfoot">${btn('go:trip:' + rid, 'Về chặng')}${btn('go:heroes', 'Sảnh anh hùng')}${btn('go:map', 'Về bản đồ', 'go')}</div></div>`;
  },
  /* the last page of a fight: the class says the steps before they are shown, and looks again at what it missed most */
  recap() {
    const { b, p } = cur(), id = b.boss, steps = waySteps(id), l = b.rec.map((r, i) => ({ r, q: p.questions[i], i })).filter(x => x.q && x.r.done && !x.r.skip).map(x => ({ ...x, m: missed(b, x.r) })).filter(x => x.m > 0).sort((x, y) => y.m - x.m).slice(0, 2);
    const ans = q => { const k = RD.options(p, q); return Object.keys(k).length ? rightKeys(q).map(x => k[x] === x ? x : `${x}. ${k[x]}`).join(', ') : q.a; };
    return `${scene(id)}${bar('Chốt bài', { back: 'go:result', label: 'Kết quả' })}<div class="recap"><div class="panel"><h3>${isLord(boss(id)) ? 'Làm cả một bài đọc thế nào?' : `Các bước làm ${boss(id).tag}?`}</h3><div class="flips">${steps.map((t, i) => opened[i] ? `<div class="flip on"><i>${i + 1}</i><b>${t}</b></div>` : btn('flip:' + i, `<i>${i + 1}</i><b>?</b>`, 'flip', `aria-label="Mở bước ${i + 1}"`)).join('')}</div></div>
      <div class="panel"><h3>${l.length ? b.mode === 'solo' ? 'Câu nhiều em sai nhất' : 'Câu nhiều đội sai nhất' : 'Cả lớp đúng hết!'}</h3>${l.map(({ q, i, m, r }) => `<div class="miss"><p><i>Câu ${i + 1}, ${b.mode === 'solo' ? `${r.wrong.length} em` : `${Math.round(m * b.teams.length)} đội`} sai</i>${q.q ? esc(q.q) : `Đoạn ${[].concat(q.sec).join(', ')}`}</p>${q.ev ? `<p class="ev"><small>${q.a === 'NOT GIVEN' ? 'Gần nhất trong bài' : 'Dẫn chứng'}</small>${esc(q.ev)}</p>` : ''}<p><small>Đáp án</small><b>${esc(ans(q))}</b></p>${q.para && q.para.length ? `<p><small>Paraphrase</small>${esc(q.para[0][0])} = ${esc(q.para[0][1])}</p>` : ''}</div>`).join('') || `<div class="yay">${A.liveHero({ sp: 0, c: 0 }, 200, 'A', 'cheer')}</div>`}</div></div>
      <div class="foot">${Object.keys(opened).length < steps.length ? btn('flip:all', 'Mở hết các bước') : ''}${btn('probe', b.probe && b.probe.saved ? 'Xem bài tự làm' : 'Tự làm đoạn mới')}${btn('leave', home().label, 'go')}</div>`;
  }
});
/* each page's sound plays once, when the page comes up; the page of a closed fight starts with its steps hidden */
let heard = '';
after.story = () => { const k = S.arg + leaf; if (heard === k) return; heard = k; const p = STORY[STORY[S.arg] ? S.arg : 'open']()[leaf]; cue(p.snd); };
after.tripend = () => { if (heard === 'trip' + S.arg) return; heard = 'trip' + S.arg; cue('win'); };
Object.assign(D, {
  leaf(d) { leaf += +d; if (leaf < 0) leaf = 0; draw(); },
  leafend() { const end = S.arg === 'end'; end ? S.ended[S.level] = true : S.told = true; leafOf = heard = ''; end ? enter('map') : enter('level'); },
  upward() { const to = NEXT_LEVEL[S.level]; S.ended[S.level] = true; leafOf = heard = ''; D.diff(to); },
  flip(i) { if (i === 'all') waySteps(cur().b.boss).forEach((_, k) => opened[k] = 1); else { opened[i] = 1; SFX.ding(); } draw(); }
});
