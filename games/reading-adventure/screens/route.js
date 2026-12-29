/* The road to a boss: the skill monsters in order, the guardian, the strategy weapon, the island. One lesson has five steps (LEARN.STEPS).
   What a class has done is S.ways[boss] (shape in learn.js). A lesson being taught is node.run, so that a stop or a reload comes back to the same step:
   run: { mode: play|again|demo, step, sq: who the teams are, rev, x: 0 the lesson's own counterattack, 1-2 the spare ones, open: the solution of the first try is on screen, said, cards: { card: group },
          a: { lock, ans } first try, b: { lock, ans } counterattack, t: { team: result }, live: marks on screen } */
const G = LEARN.G, STN = { shut: 'Khoá', open: 'Mở', on: 'Đang học', ok: 'Đã qua', review: 'Cần ôn', skip: 'Đã bỏ qua', legacy: 'Bổ sung sau nâng cấp' };
const animal = sk => SK(sk).name.split(' ')[0] === 'Bạch' || SK(sk).name.startsWith('Tắc Kè') || SK(sk).name.startsWith('Cá ') ? SK(sk).name.split(' ').slice(0, 2).join(' ') : SK(sk).name.split(' ')[0];
const phot = (t, note, c = '') => `<span class="ph ${c}"><var>${note}</var><b>${t}</b></span>`;
const monPic = (sk, c = '') => { const k = 'monster/' + sk.toLowerCase(); return A.has(k) ? A.pic(k, 'mon ' + c) : SK(sk).art && A.has(SK(sk).art) ? A.pic(SK(sk).art, 'mon ' + c) : phot(animal(sk), 'Chờ tranh', 'mon ' + c); };
const guardPic = (id, c = '') => A.has('guard/' + boss(id).zone) ? A.pic('guard/' + boss(id).zone, 'mon ' + c) : phot('Thủ vệ', 'Chờ tranh', 'mon ' + c);
const toolPic = (id, c = '') => { const l = CURR.of(id).filter(r => A.has('tool/' + r.toLowerCase())); return l.length ? A.pic('tool/' + l[0].toLowerCase(), 'wicon ' + c) : A.weapon(weaponOf(id)); };
const split2 = arg => String(arg || '').split('~');
const nodeOf = (id, sk) => { const w = wayOf(id); return w.n[sk] = w.n[sk] || {}; };
const stateAt = (id, x) => LEARN.state(id, S.ways[id] || {}, x), roadOf = id => LEARN.road(id, S.ways[id] || {});
/* a class that is on this map at this difficulty may also start on the island by hand, so the road never asks for the boss */
const roadOpen = id => isOpen(id) || S.sand;
const crumb = (id, sk) => `<p class="crumb">${[esc(S.cls.name), esc(S.course.name), levelName(), zoneName(boss(id).zone), boss(id).type.split(',')[0], sk && `ải ${roadOf(id).indexOf(sk) + 1}/${roadOf(id).length}`].filter(Boolean).join(' <i>›</i> ')}</p>`;

/* ---------- the session: one per day and class. Remembers who had which duty ---------- */
const partsOf = t => t.all.map((id, i) => [id, i ? (st(id) || {}).part || 'fight' : 'cap']);
function session() {
  if (S.sess && S.sess.day === today()) return S.sess; if (S.sess) endSession();
  shareParts(); const id = 'b' + Date.now().toString(36); S.sess = { id, day: today(), t: Date.now(), xp: S.ledger.length, got: [] };
  teamsNow().forEach(t => partsOf(t).forEach(([sid, part]) => { const s = st(sid); s.jobs = [...(s.jobs || []), { s: id, t: Date.now(), part }].slice(-20); })); return S.sess;
}
const keptFor = s => { const j = s.jobs || []; let n = 0; for (let i = j.length - 1; i >= 0 && j[i].part === j[j.length - 1].part; i--) n++; return n; };
function endSession() { const x = S.sess; if (!x) return; S.days = [{ id: x.id, day: x.day, t: x.t, got: x.got, xp: Object.fromEntries(S.cls.st.map(s => [s.id, S.ledger.slice(x.xp).reduce((a, e) => a + LEARN.gainOf(e, s.id), 0)]).filter(z => z[1])) }, ...(S.days || [])].slice(0, 60); S.sess = null; }
/* teams of students who are here today; the first of each is the captain */
const teamsNow = () => { const sps = teamSps(); return squads().map((t, k) => ({ k, name: t.name, sp: sps[k], all: t.ids.filter(x => st(x) && !isAway(x)) })).filter(t => t.all.length); };
const signOf = () => teamsNow().map(t => t.all.join()).join('|');
const nodeKey = (id, x) => [S.course.id, S.id, S.level, id, x].join('|'), newId = p => p + Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36);
/* experience for everybody who took part. teams: [{ all: ids, captain first }] as they were when the stage began */
function pay(k, id, x, teams, points, why) { return teams.map(t => LEARN.award(S.ledger, { id: newId('e'), t: Date.now(), k, key: nodeKey(id, x), ids: t.all.filter(st), cap: t.all[0], x: points, why })).filter(Boolean); }
const rankUps = f => { const was = Object.fromEntries(S.cls.st.map(s => [s.id, rankNo(s)])); f(); return S.cls.st.filter(s => rankNo(s) > was[s.id]); };

/* ---------- the road on one screen ---------- */
let pickN = {}; /* the node looked at, per boss */
const minutes = x => x === G ? '8 đến 12 phút' : '4 đến 6 phút', keyFor = (id, x) => x === G ? gateKey(id) : skKey(x);
/* the test of the guardian for the next try: the first, then the other; after both it is a repeat */
const gateKey = id => { const g = (S.ways[id] || {}).gate || {}, l = gateKeys(id), used = g.used || []; return l.find(k => !used.includes(k) && contentOf(k)) || l.find(k => contentOf(k)) || l[0]; };
const gateRepeat = id => gateKeys(id).filter(k => contentOf(k)).every(k => (((S.ways[id] || {}).gate || {}).used || []).includes(k));
const missing = (id, x) => { const w = LEARN.waits(id, S.ways[id] || {}, x); return (S.ways[id] || {}).hand && S.ways[id].hand[x] === false ? 'Thầy cô đang khoá ải này.' : w.length ? `Cần qua trước: ${w.map(y => SK(y).vi).join(', ')}.` : ''; };
const elsewhere = (id, sk) => Object.keys(S.ways).filter(b => b !== id && boss(b) && LEARN.stat(S.ways[b], sk) === 'ok');
function nodeCard(id, x, i, on) {
  const s = stateAt(id, x), run = x !== G && ((S.ways[id] || {}).n || {})[x], step = run && run.run ? run.run.step : 0;
  return `<button class="rn2 s-${s} ${on ? 'cur' : ''}" data-a="rpick:${id}:${x}" aria-pressed="${on}" aria-label="Ải ${i + 1}, ${x === G ? 'Thủ vệ' : SK(x).vi}, ${STN[s]}"><i class="no">${i + 1}</i>${x === G ? guardPic(id) : monPic(x)}<b>${x === G ? 'Thủ vệ' : SK(x).vi}</b><span class="stt">${s === 'shut' ? A.lock : ''}${STN[s]}</span>${s === 'on' ? `<u class="prog"><s style="width:${step * 25}%"></s></u>` : ''}</button>`;
}
function nodePanel(id, x) {
  const w = S.ways[id] || {}, s = stateAt(id, x), wait = missing(id, x);
  if (x === 'weapon') { const l = LEARN.pieces(id, w), got = LEARN.weapon(id, w); return `<h3>${weaponVi(id)}</h3><div class="wbox">${toolPic(id)}</div><div class="pcs">${l.map(p => `<span class="${p.got ? 'got' : ''}">${SK(p.id).vi}<small>${p.got ? 'có mảnh' : p.s === 'skip' ? 'chưa luyện' : 'chưa có'}</small></span>`).join('')}</div>
    <p>${{ real: 'Vũ khí đã mở.', legacy: 'Lớp đã có vũ khí từ trước khi nâng cấp.', temp: 'Đang cho dùng tạm. Bù đủ mảnh để mở hẳn.' }[got] || `Còn thiếu ${l.filter(p => !p.got).length} mảnh${w.gate && ['ok', 'legacy'].includes(w.gate.s) ? '' : ' và cần qua thủ vệ'}.`}</p><div class="row">${btn('go:book:' + id, 'Sổ chiến lược')}${got ? btn('face:' + id, 'Đi gặp boss', 'go') : btn('lend:' + id, 'Cho dùng tạm')}${got === 'temp' ? btn('unlend:' + id, 'Thu lại') : ''}</div>`; }
  const key = keyFor(id, x), c = contentOf(key), can = mayPlay(key), n = x !== G ? (w.n || {})[x] || {} : w.gate || {}, live = n.run && n.run.mode !== 'again', done = LEARN.passed(w, x);
  const hand = (w.hand || {})[x], other = x !== G && !done ? elsewhere(id, x) : [];
  const info = x === G ? `<p><b>Kiểm tra cả chặng</b> bằng đoạn đọc mới. Đạt từ ${CURR.config.learning.guardianPercent}% lượt đội đúng, không tính bonus.</p>` : `<p class="en">${SK(x).name}, <i lang="en">${SK(x).trap}</i></p><p>${SK(x).mech}.</p>`;
  const main = !c ? '<p class="warn">Mức này chưa có bài. Có thể bỏ qua hoặc mở tay.</p>' : !can ? `<p class="warn">Bài đang là ${STV[c.st].toLowerCase()}, lớp thật chưa chơi được.</p><div class="row">${btn('cmopen:' + key, 'Xem và duyệt', 'go')}${btn('cmtry:' + key, 'Chơi thử ở lớp mẫu')}</div>`
    : `<div class="row">${s === 'shut' ? '' : x === G ? btn(`gate:${id}`, done ? 'Đánh lại' : n.tries ? 'Thử lại' : 'Gặp thủ vệ', 'go') : live ? btn(`lesson:${id}:${x}`, `Tiếp tục, bước ${n.run.step + 1}`, 'go') : done ? btn(`lesson:${id}:${x}:again`, 'Ôn lại', 'go') : btn(`lesson:${id}:${x}`, 'Vào học', 'go')}${x === G || s === 'shut' && !S.sand ? '' : btn(`lesson:${id}:${x}:demo`, 'Giảng mẫu')}</div>`;
  return `<div class="nhd"><h3>${x === G ? 'Thủ vệ ' + zoneName(boss(id).zone) : SK(x).vi}</h3><span class="stt s-${s}">${STN[s]}</span></div>${info}
    <p class="meta">${minutes(x)}, ${levelName()}, ${c ? chipOf(c) : 'chưa có bài'}</p>${wait ? `<p class="warn">${wait}</p>` : ''}${other.length ? `<p class="dim">Đã học ở chặng ${other.map(b => boss(b).tag || boss(b).type).join(', ')}.</p>` : ''}
    ${x === G ? (n.last ? `<p>Lần gần nhất: <b>${n.last[0]}/${n.last[1]}</b> lượt đúng${n.hand ? ', thầy cô xác nhận đạt' : ''}.</p>` : '') + (gateRepeat(id) && !done ? '<p class="warn">Đã dùng hết đề mới. Lần sau là luyện lại, không phải kiểm tra mới.</p>' : '') : n.t && !n.run ? `<p>${teamLine(n.t)}</p>` : ''}
    ${main}<div class="adm"><small>Quyền thầy cô</small><div class="row">${done && s !== 'skip' ? '' : btn(`nskip:${id}:${x}`, s === 'skip' ? 'Bỏ đánh dấu bỏ qua' : 'Bỏ qua ải')}${x === G && !done ? btn('gateok:' + id, 'Xác nhận đạt') : ''}${hand === undefined ? btn(`nhand:${id}:${x}:${s === 'shut' ? 1 : 0}`, s === 'shut' ? 'Mở tay' : 'Khoá tay') : btn(`nhand:${id}:${x}`, 'Bỏ khoá/mở tay')}${n.pay && n.pay.length ? btn(`nback:${id}:${x}`, 'Huỷ kết quả') : ''}</div></div>`;
}
const teamLine = t => { const l = Object.values(t), f = l.filter(x => x.first).length; return `Đúng ngay lần đầu ${f}/${l.length} đội, sau hỗ trợ ${l.filter(x => x.ok).length}/${l.length} đội.`; };
Object.assign(V, {
  route(id) {
    if (!boss(id)) return V.map(null); const w = S.ways[id] || {}, l = roadOf(id), b = boss(id), nx = LEARN.next(id, w), got = LEARN.weapon(id, w), cur = l.includes(pickN[id]) || pickN[id] === 'weapon' ? pickN[id] : nx || 'weapon', drafts = l.filter(x => contentOf(keyFor(id, x)) && contentOf(keyFor(id, x)).st !== 'published').length;
    if (!l.length) return `${scene(id)}${bar(b.type, { back: 'go:map', label: 'Về bản đồ', on: 'map' })}<div class="panel rlone"><h3>${b.name}</h3><p>${id === 'final' ? 'Trộn các dạng câu của cả hành trình.' : `Gom các kỹ năng đã học ở ${zoneName(b.zone)}.`} Không cần học lại từng quái.</p>${weakBox(id)}<div class="row">${btn('go:map', 'Để sau')}${btn('face:' + id, 'Đi gặp boss', 'go')}</div></div>`;
    return `${scene(id)}${bar(b.type.split(',')[0], { back: 'go:map', label: 'Về bản đồ', on: 'map', extra: S.sand ? '<span class="chip sandy">Lớp chơi thử</span>' : drafts ? btn('approve:' + id, `Duyệt chặng này (${drafts} bản nháp)`, 'gold') : '' })}${crumb(id)}
      <div class="road"><div class="rgrid">${l.map((x, i) => nodeCard(id, x, i, x === cur)).join('')}
        <button class="rn2 wpn ${got ? 's-ok' : 's-shut'} ${cur === 'weapon' ? 'cur' : ''}" data-a="rpick:${id}:weapon"><i class="no">✦</i>${toolPic(id)}<b>${weaponVi(id)}</b><span class="stt">${got ? got === 'temp' ? 'Dùng tạm' : 'Đã mở' : `${LEARN.pieces(id, w).filter(p => p.got).length}/${l.length - 1} mảnh`}</span></button>
        <button class="rn2 isl ${S.beaten[id] ? 's-ok' : got ? 's-open' : 's-shut'}" data-a="${got ? 'face:' + id : `rpick:${id}:weapon`}">${A.thumb(id)}<b>${b.name}</b><span class="stt">${S.beaten[id] ? 'Đã hạ' : got ? packOf(id).sample ? 'Chọn bài cho boss' : 'Sẵn sàng' : 'Chưa tới'}</span></button></div>
      <div class="panel npan">${nodePanel(id, cur)}</div></div>`;
  }
});
after.route = () => { const e = $('.rn2.cur'), g = $('.rgrid'); if (e && g && g.scrollHeight > g.clientHeight) g.scrollTop = Math.max(0, e.offsetTop - 60); };

/* ---------- one lesson ---------- */
let les = { card: null };
const runOf = () => { const [id, sk] = split2(S.arg); return { id, sk, n: nodeOf(id, sk), r: nodeOf(id, sk).run, u: (contentOf(skKey(sk)) || {}).body }; };
const newText = (u, r) => dealt(r.x ? u.v[r.x - 1] : u.a);
/* what each team wrote: 'one' shows no choice on the shared screen, a press only says "đã ghi" */
const valOf = (q, v) => v === undefined || v === '' ? '' : q.gap ? v : v === '-' ? '–' : ALPHA[v];
const rightOf = (q, v) => q.gap ? gapRight(q, v) : +v === q.k && v !== '' && v !== '-';
const secret = () => S.show !== 'two' || TV;
function teamRows(q, box, part, r) {
  const all = teamsNow(), t = r.t || {};
  return `<div class="trows ${part}">${all.map(({ k, name }) => {
    const v = box.ans[k], has = v !== undefined && v !== '', lock = box.lock[k], x = t[k] || {}, m = part === 'b' && x.tries && !(x.wait) ? x.ok ? 'ok' : 'no' : '';
    const out = part === 'b' && x.ok ? `<em class="okk">${x.first ? 'Đúng ngay' : 'Đúng sau hỗ trợ'}</em>` : !lock ? TV ? '<em class="dim">Đang nghĩ</em>' : btn(`llock:${part}:${k}`, 'Đã chốt') : TV ? '<em>Đã chốt</em>' : has && (secret() || part === 'z') && !les['ed' + k] ? `<em>Đã ghi</em>${btn('led:' + k, 'Sửa', 'mini')}` : `${q.gap ? `<input class="ansin" data-les="${part}:${k}" value="${esc(v || '')}" placeholder="Bài của đội" aria-label="Bài của ${name}" maxlength="40" autocomplete="off" spellcheck="false">` : `<span class="lk2">${q.o.map((_, i) => btn(`lput:${part}:${k}:${i}`, ALPHA[i], !secret() && +v === i && has && v !== '-' ? 'on' : '')).join('')}</span>`}${btn(`lput:${part}:${k}:-`, 'Bỏ trống', `mini ${v === '-' && !secret() ? 'on' : ''}`)}`;
    return `<div class="${lock ? 'lkd' : ''} ${m}"><span class="flag t${k}">${k + 1}</span><b>${name}</b><span class="act2">${out}</span>${part === 'b' && x.tries && !x.ok ? `<small>${x.help === 3 ? 'Đã xem lời giải mẫu' : `Sai ${x.tries} lần, đang được gợi ý`}</small>${btn('lok:' + k, 'Xác nhận đúng', 'mini')}` : ''}</div>`;
  }).join('')}</div>`;
}
const optsOf = (q, show, cut) => q.gap ? `<p class="gapline"><small>${esc(q.gap)}</small>${show ? `<b class="okk">${q.a.map(esc).join(' / ')}</b>` : '<span class="blank">&nbsp;</span>'}</p>` : `<div class="lops">${q.o.map((t, i) => `<p class="${show ? i === q.k ? 'okk' : 'nok' : cut && cut.has(i) ? 'nok' : ''}"><b>${ALPHA[i]}</b>${esc(t)}</p>`).join('')}</div>`;
const helpNow = r => { const l = Object.values(r.t || {}).filter(x => !x.ok); return l.length ? Math.max(0, ...l.map(x => x.help || 0)) : 0; };
const paper2 = (q, hl) => `<div class="lpaper"><p>${hl ? lit(q.src, [q.hl], 'on') : esc(q.src)}</p></div>`;
/* half of the wrong options go, or the first letter of the word is shown */
const easier = q => q.gap ? `Bắt đầu bằng “${esc(q.a[0][0])}”, ${q.a[0].split(/\s+/).length} từ.` : q.o.length > 2 ? 'Đã bỏ bớt lựa chọn.' : null;
const cutOf = q => { const w = q.gap ? [] : q.o.map((_, i) => i).filter(i => i !== q.k); return new Set(w.slice(0, Math.max(0, w.length - 1))); };
const lclock = () => `<div class="lclock"><span class="clock"></span>${btn('pp', '', 'pp')}${btn('add:30', '+30')}${btn('toff', 'Bỏ giờ')}</div>`;
const LSTEP = [
  /* the task of the monster. The trap stays unnamed, so that the first try shows what the class can do */
  ({ id, sk, r }) => `<div class="meet"><div class="mbig">${monPic(sk, 'big')}</div><div class="panel"><h2>${SK(sk).name}</h2><p class="big2">“${SK(sk).mech}. Đội nào làm được?”</p>${r.name ? `<p><b>Bẫy:</b> ${SK(sk).vi} <i lang="en">(${SK(sk).trap})</i></p>` : btn('lname', 'Mở tên bẫy')}<p class="dim">Mỗi đội cử một bạn trình bày. Đọc trên màn hình hoặc giấy.</p></div></div>`,
  ({ u, r }) => { const q = dealt(u.t); return `<div class="lcols"><div>${paper2(q)}<p class="ask1">${esc(q.ask)}</p>${optsOf(q)}</div><div class="panel">${lclock()}<h3>Tự nghĩ, rồi cả đội thống nhất</h3>${teamRows(q, r.a, 'a', r)}<p class="dim">Hỏi thêm: từ hoặc ý nào khiến em chọn vậy?</p></div></div>`; },
  ({ id, sk, u, r }) => { const q = dealt(u.t), done = r.cards || {}, [say, groups, cards] = u.c, C = SK(sk), first = teamsNow().filter(t => r.a.ans[t.k] !== undefined && r.a.ans[t.k] !== '');
    if (r.page) return `<div class="cards2"><h3>${esc(say)}</h3><div class="deck">${cards.map(([t, g], i) => done[i] === undefined ? btn('lcard:' + i, esc(t), les.card === i ? 'on' : '') : '').join('') || '<p class="okk">Đã xếp hết các thẻ.</p>'}</div><div class="grps" style="--n:${groups.length}">${groups.map((g, i) => `<button data-a="lgroup:${i}" class="grp ${les.card !== null && les.card !== undefined ? 'can' : ''}"><b>${esc(g)}</b>${cards.map(([t], j) => done[j] === i ? `<span>${esc(t)}</span>` : '').join('')}</button>`).join('')}</div>${Object.keys(done).length === cards.length ? `<p class="ctr"><b>Cách khắc chế:</b> ${C.counter}.</p>` : '<p class="dim">Chọn một thẻ, rồi chọn chỗ đặt.</p>'}</div>`;
    return `<div class="lcols"><div>${paper2(q, r.open)}<p class="ask1">${esc(q.ask)}</p>${optsOf(q, r.open)}</div><div class="panel">${r.open ? `<h3>Lời giải</h3><p>${esc(q.why)}</p>${first.length ? `<p class="firsts">${first.map(t => `<span class="${rightOf(q, r.a.ans[t.k]) ? 'ok' : 'no'}"><i class="flag t${t.k}">${t.k + 1}</i>${rightOf(q, r.a.ans[t.k]) ? 'Đúng' : 'Chưa đúng'}</span>`).join('')}</p>` : ''}<div class="oral"><b>Hỏi miệng</b><p>${esc(u.o[0])}</p>${r.said ? `<p class="okk">Ý cần nghe: ${esc(u.o[1])}</p>` : btn('lsaid', 'Mở ý cần nghe')}</div>` : `<h3>Đội nào chỉ được bằng chứng?</h3><p>Mời một đội đọc câu trong đoạn làm căn cứ.</p>${btn('lopen', 'Mở lời giải', 'go')}`}<p class="dim">Phòng nền: ${btn('toroom:' + C.room, W.rooms.find(x => x.id === C.room).name, 'mini')}</p></div></div>`; },
  ({ sk, u, r }) => { const q = newText(u, r), h = helpNow(r), all = teamsNow(), left = all.filter(t => !(r.t[t.k] || {}).ok), ready = left.length && left.every(t => r.b.lock[t.k] && r.b.ans[t.k] !== undefined && r.b.ans[t.k] !== '');
    const hint = !h || !left.length ? '' : h === 1 ? '<p class="tip">Gợi ý: đọc lại câu được tô sáng.</p>' : h === 2 ? `<p class="tip">Gợi ý: ${easier(q) || SK(sk).counter + '.'}</p>` : `<p class="tip">${esc(q.why)}</p>`;
    return `<div class="lcols"><div>${paper2(q, h > 0 && left.length > 0 || !left.length)}<p class="ask1">${esc(q.ask)}</p>${optsOf(q, !left.length || h === 3, h === 2 ? cutOf(q) : null)}${hint}</div><div class="panel">${lclock()}<h3>${r.x ? 'Đoạn mới' : 'Phản công'}</h3>${teamRows(q, r.b, 'b', r)}<div class="row">${!left.length ? '<p class="okk">Mọi đội đã phản công được.</p>' : h === 3 ? r.x < u.v.length ? btn('lnew', 'Thử đoạn khác', 'go') : '<p class="warn">Đã hết đoạn mới. Lưu ải với dấu “cần ôn”.</p>' : btn('lmark', 'Chấm', 'go', ready ? '' : 'disabled')}</div></div></div>`; },
  ({ id, sk, r }) => { const ok = r.mode === 'demo' ? 'review' : LEARN.close({ t: r.t }, teamsNow().map(t => t.k)); return `<div class="meet"><div class="mbig ${ok === 'ok' ? 'won' : ''}">${monPic(sk, 'big')}</div><div class="panel"><h2>${r.mode === 'demo' ? 'Đã giảng mẫu' : ok === 'ok' ? 'Khắc chế được rồi!' : 'Cần ôn thêm'}</h2><p>Nói trước: dấu hiệu nào báo có bẫy này?</p>${r.end ? `<p class="okk big2">${SK(sk).counter}.</p><p>Bẫy: ${SK(sk).vi} <i lang="en">(${SK(sk).trap})</i></p>` : btn('lend2', 'Lật câu trả lời')}${r.mode !== 'demo' && Object.keys(r.t).length ? `<p>${teamLine(r.t)}</p>` : ''}<p class="dim">${r.mode === 'again' ? 'Lần này là ôn lại, dùng đoạn khác.' : ok === 'ok' ? `Lưu ải để nhận một mảnh ${weaponVi(id)}${S.sand ? '' : ` và ${CURR.config.xp.lesson} XP mỗi em`}.` : 'Lưu với dấu “cần ôn”: đi tiếp được, chưa có thưởng.'}</p></div></div>`; }
];
Object.assign(V, {
  lesson() {
    const c = runOf(), { id, sk, r, u } = c; if (!r || !u) return V.route(id); const s = r.step, n = LEARN.STEPS.length;
    return `${scene(id)}${bar(SK(sk).name, { back: 'go:route:' + id, label: 'Dừng, về đường đi', extra: r.mode === 'demo' ? '<span class="chip next">Giảng mẫu</span>' : r.mode === 'again' ? '<span class="chip next">Ôn lại</span>' : S.sand ? '<span class="chip sandy">Lớp chơi thử</span>' : '' })}${crumb(id, sk)}
      <div class="lsteps">${LEARN.STEPS.map((t, i) => btn('lstep:' + i, `<i>${i + 1}</i>${t}`, i === s ? 'on' : i < s ? 'past' : '', i === s ? 'aria-current="step"' : '')).join('')}</div>
      <div class="lbody">${LSTEP[s](c)}</div><div class="foot">${btn('lstep:' + (s === 2 && r.page ? '2:0' : s - 1), 'Quay lại', '', s ? '' : 'disabled')}${btn('lpraise', 'Thưởng cá nhân', 'gold')}${s === 2 && !r.page ? btn('lstep:2:1', 'Tới các thẻ', 'go', r.open ? '' : 'disabled') : s < n - 1 ? btn('lstep:' + (s + 1), 'Tiếp: ' + LEARN.STEPS[s + 1], s === 3 && helpNow(r) ? '' : 'go') : btn('ldone', r.mode === 'play' ? 'Lưu ải' : 'Xong', 'go')}</div>`;
  }
});

/* ---------- actions ---------- */
/* the text of the counterattack: the lesson's own the first time, otherwise one this class has not met (the same monster can stand on several roads) */
const xNew = (key, mode) => { const l = [0, 1, 2].filter(x => !x || (contentOf(key).body.v || [])[x - 1]), o = mode === 'again' ? [...l.slice(1), 0] : l; return o.find(x => !S.met[key + ':' + x]) ?? (mode === 'again' && l.length > 1 ? 1 : 0); };
const lesMut = f => { const c = runOf(); if (!c.r) return; f(c.r, c); save(); draw(); };
Object.assign(D, {
  rpick(id, x) { pickN[id] = x; draw(); },
  /* how: nothing = learn or go on, again = with other texts, demo = the teacher shows it */
  lesson(id, sk, how) {
    const key = skKey(sk); if (!mayPlay(key)) return toast(contentOf(key) ? 'Bài này còn là bản nháp.' : 'Mức này chưa có bài.'); if (stateAt(id, sk) === 'shut' && how !== 'demo') return toast(missing(id, sk) || 'Ải này đang khoá.');
    session(); const n = nodeOf(id, sk), sq = signOf(), mode = how || 'play'; les = { card: null };
    if (n.run && (n.run.mode === mode || !how)) { if (n.run.sq !== sq) { Object.assign(n.run, { sq, a: { lock: {}, ans: {} }, b: { lock: {}, ans: {} }, t: {} }); if (n.run.step > 3) n.run.step = 3; toast('Đội hình đã đổi. Bài các đội ghi trước đó không tính cho đội mới.'); } }
    else { n.run = { mode, step: 0, sq, rev: contentOf(key).rev, x: xNew(key, mode), a: { lock: {}, ans: {} }, b: { lock: {}, ans: {} }, t: {} }; n.run.from = n.run.x; n.run.old = !!S.met[key + ':' + n.run.x]; if (mode !== 'demo' && S.met[key + ':' + n.run.x]) toast('Lớp đã gặp hết các đoạn của ải này. Lần này là luyện lại.'); if (mode === 'play' && !LEARN.passed(wayOf(id), sk)) n.s = 'on'; }
    S.met = { ...S.met, [sk]: S.met[sk] || Date.now() }; S.last = { id, sk }; T.off = true; T.run = false; go('lesson', id + '~' + sk);
  },
  lstep(i, page) { i = Math.max(0, +i); lesMut(r => { const was = r.step; r.step = i; r.page = +page || 0; if (i === 1 && was === 0 || i === 3 && was === 2) { setT(CURR.config.clock.totalSeconds); } else { T.run = false; } }); },
  lname: () => lesMut(r => r.name = true), lopen: () => { SFX.open(); lesMut(r => r.open = true); }, lsaid: () => lesMut(r => r.said = true), lend2: () => lesMut(r => r.end = true),
  llock(p, k) { SFX.lock(); lesMut(r => r[p].lock[k] = true); }, led(k) { les['ed' + k] = true; draw(); },
  lput(p, k, v) { les['ed' + k] = false; lesMut(r => r[p].ans[k] = v === '-' ? v : +v); },
  lcard(i) { les.card = les.card === +i ? null : +i; draw(); },
  lgroup(g) { if (les.card === null || les.card === undefined) return toast('Chọn một thẻ trước.'); const { u } = runOf(), i = les.card; if (u.c[2][i][1] !== +g) { SFX.no(); return toast('Chưa đúng chỗ. Đọc lại thẻ.'); } les.card = null; SFX.ding(); lesMut(r => r.cards = { ...r.cards, [i]: +g }); },
  /* the counterattack is marked for the teams that have not proved it yet */
  lmark() {
    const { sk, u, r } = runOf(), q = newText(u, r); T.run = false; let good = 0, bad = 0;
    lesMut(r => { teamsNow().forEach(({ k }) => { const was = r.t[k] || {}; if (was.ok) return; const v = r.b.ans[k], ok = v !== '-' && rightOf(q, v); if (was.first === undefined && r.mode !== 'demo' && !r.old) S.seenSk = [...S.seenSk, { sk, ok, t: Date.now(), from: 'l' }].slice(-800); r.t[k] = LEARN.attempt(was, ok); ok ? good++ : bad++; if (!ok) { delete r.b.ans[k]; delete r.b.lock[k]; } }); }); bad ? SFX.no() : SFX.win(); toast(bad ? `${good} đội đúng, ${bad} đội thử lại.` : 'Tất cả các đội đều đúng.');
  },
  lok(k) { lesMut(r => { r.t[k] = { ...r.t[k], ok: true, aided: true, by: 'teacher' }; }); SFX.ding(); },
  /* the solution was on the screen: only another text can prove the skill */
  lnew: () => lesMut(r => { r.x++; r.b = { lock: {}, ans: {} }; Object.values(r.t).forEach(t => { if (!t.ok) { t.help = 0; t.aided = true; } }); setT(CURR.config.clock.totalSeconds); }),
  ldone() {
    const { id, sk, n, r } = runOf(), w = wayOf(id), teams = teamsNow(), end = r.mode === 'demo' ? 'review' : LEARN.close({ t: r.t }, teams.map(t => t.k)), had = hasWeapon(id); let paid = [], ups = [];
const key = skKey(sk), used = [...(r.mode === 'again' ? [] : ['t']), ...(r.mode === 'demo' && r.step < 3 ? [] : Array.from({ length: r.x + 1 }, (_, i) => i).filter(i => i >= (r.from || 0)))]; S.met = { ...S.met, ...Object.fromEntries(used.map(i => [key + ':' + i, Date.now()])) }; delete n.run;
    if (r.mode !== 'demo' || !LEARN.passed(w, sk)) { if (r.mode !== 'demo') n.t = r.t; n.rev = r.rev; n.at = Date.now(); if (n.s !== 'ok') n.s = end === 'ok' ? 'ok' : n.s === 'legacy' ? 'legacy' : 'review'; }
    if (end === 'ok') { ups = rankUps(() => paid = pay('lesson', id, sk, teams, CURR.config.xp.lesson, SK(sk).vi)); n.pay = [...(n.pay || []), ...paid.map(e => e.id)]; }
    if (S.sess) S.sess.got = [...S.sess.got, [id, sk, n.s]]; pickN[id] = LEARN.next(id, w) || 'weapon'; S.last = null; end === 'ok' ? SFX.loot() : SFX.ding();
    if (!had && LEARN.weapon(id, w) === 'real') return awaken(id); go('route', id); toast(end === 'ok' ? `Có thêm một mảnh vũ khí.${paid.length ? ` Mỗi em +${CURR.config.xp.lesson} XP.` : ''}${ups.length ? ` ${ups.length} em lên rank.` : ''}` : 'Đã lưu, ải được đánh dấu cần ôn.');
  },
  nskip(id, x) { const w = wayOf(id), n = x === G ? w.gate = w.gate || { tries: 0, used: [] } : nodeOf(id, x); if (n.s === 'skip') delete n.s; else { if (!sure('skip' + id + x, 'Bỏ qua thì đi tiếp được nhưng không có mảnh và thưởng.')) return; n.s = 'skip'; delete n.run; n.at = Date.now(); pickN[id] = LEARN.next(id, w) || 'weapon'; } save(); draw(); },
  nhand(id, x, on) { const w = wayOf(id); w.hand = { ...w.hand }; if (on === undefined) delete w.hand[x]; else w.hand[x] = on === '1'; save(); draw(); },
  /* a saved result taken back: its experience is balanced by a line of its own, nothing is erased */
  nback(id, x) { if (!sure('nback' + id + x, 'Huỷ kết quả ải này và thu lại XP đã phát?')) return; const w = wayOf(id), n = x === G ? w.gate : nodeOf(id, x); (n.pay || []).forEach(e => LEARN.undo(S.ledger, e, Date.now())); n.pay = []; delete n.s; delete n.t; save(); draw(); toast('Đã huỷ. Sổ XP có dòng bù trừ.'); },
  lend(id) { if (!sure('lend' + id, 'Cho lớp dùng tạm khi chưa đủ mảnh?')) return; Object.assign(wayOf(id), { weapon: 'temp', by: Date.now() }); save(); draw(); },
  unlend(id) { delete wayOf(id).weapon; save(); draw(); },
  gateok(id) { if (!sure('gateok' + id, 'Xác nhận lớp đã đạt thủ vệ theo đánh giá của thầy cô?')) return; const w = wayOf(id), had = hasWeapon(id); w.gate = { tries: 0, used: [], ...w.gate, s: 'ok', hand: true }; if (!had && LEARN.weapon(id, w) === 'real') return awaken(id); save(); draw(); },
  /* back to where the class stopped */
  cont() { if (S.battle && !S.battle.saved) return go(S.battle.view || 'battle'); const l = S.last; if (l && boss(l.id) && ((S.ways[l.id] || { n: {} }).n[l.sk] || {}).run) return D.lesson(l.id, l.sk); const n = nextBoss(); if (n) { pickN[n.id] = undefined; go('route', n.id); } },
  toroom(rid) { const back = S.arg; go('room', rid); room = { n: 0, back }; draw(); },
  cmopen(...k) { cm = { ...cm, key: k.join(':'), lv: +k.join(':').split('@')[1].split('~')[0], st: '', q: '' }; go('manage'); },
  approve(id) { ov = { t: 'approve', id }; draw(); },
  approveall() { const l = draftsOf(ov.id), bad = l.filter(k => faultsOf(k).length); if (bad.length) return toast(`${nameOf(bad[0])}: ${faultsOf(bad[0])[0]}`); if (!sure('appr' + ov.id, 'Xác nhận thầy cô đã đọc các bài này?')) return; l.forEach(k => { mark(k, 'reviewed'); mark(k, 'published'); }); ov = null; save(); draw(); toast(`Đã xuất bản ${l.length} bài. Lớp chơi được ngay.`); },
  endday() { if (!S.sess) return toast('Hôm nay chưa có buổi học nào được ghi.'); ov = { t: 'endday' }; draw(); },
  enddayok() { endSession(); S.battle || (T.run = false); ov = null; go('title'); toast('Đã lưu buổi học. Lần sau bấm Tiếp tục để học đúng chỗ này.'); },
  lpraise() { ov = { t: 'praise' }; draw(); }
});
const draftsOf = id => [...roadOf(id).filter(x => x !== G).map(x => skKey(x)), ...gateKeys(id)].filter(k => contentOf(k) && contentOf(k).st !== 'published');
/* two or three weak skills worth another look before a boss that mixes everything */
const weakBox = id => { const l = LEARN.weak(S.seenSk, Date.now()).filter(x => x.bad && !x.few).slice(0, 3); return l.length ? `<p>Nên phục thù trước: <b>${l.map(x => SK(x.sk).vi).join(', ')}</b></p>${btn('revenge', 'Phục thù ' + l.length + ' kỹ năng')}` : ''; };
Object.assign(O, {
  approve() { const l = draftsOf(ov.id); return `<h2>Duyệt chặng ${boss(ov.id).type.split(',')[0]}, mức ${levelName()}</h2><p>Mở từng bài để đọc. Khi xuất bản, lớp thật mới chơi được.</p><div class="scroll clist2">${l.map(k => btn('cmopen:' + k, `<span>${esc(nameOf(k))}</span>${chipOf(contentOf(k))}`)).join('') || '<p>Mọi bài đã xuất bản.</p>'}</div><div class="row">${btn('close', 'Đóng')}${l.length ? btn('approveall', `Tôi đã đọc, xuất bản ${l.length} bài`, 'go') : ''}</div>`; },
  endday() { const x = S.sess, got = S.ledger.slice(x.xp), ids = S.cls.st.map(s => [s, got.reduce((a, e) => a + LEARN.gainOf(e, s.id), 0)]).filter(z => z[1]), nx = S.last ? `${SK(S.last.sk).vi}, đang dở` : (n => n ? `${boss(n.id).type.split(',')[0]}${LEARN.next(n.id, S.ways[n.id] || {}) ? ', ' + (y => y === G ? 'thủ vệ' : SK(y).vi)(LEARN.next(n.id, S.ways[n.id] || {})) : ', gặp boss'}` : 'chưa có')(nextBoss());
    return `<h2>Tổng kết buổi học</h2><p><b>Đã học:</b> ${x.got.map(([, sk, s]) => `${SK(sk) ? SK(sk).vi : sk === G ? 'Thủ vệ' : boss(sk) ? boss(sk).name : sk} (${STN[s] || s})`).join(', ') || 'chưa xong ải nào'}</p><p><b>Kinh nghiệm:</b> ${ids.length ? `${ids.length} em nhận, tổng ${ids.reduce((a, z) => a + z[1], 0)} XP` : 'chưa phát'}</p><p><b>Buổi sau:</b> ${nx}</p><div class="row">${btn('close', 'Học tiếp')}${btn('enddayok', 'Lưu và kết thúc buổi', 'go')}</div>`; }
});
document.addEventListener('input', e => { const k = e.target.dataset.les; if (!k) return; const [p, t] = k.split(':'), { r } = runOf(); if (r) { r[p].ans[t] = e.target.value.trim(); save(); const b = $('[data-a="lmark"]'); if (b) b.disabled = !teamsNow().filter(x => !(r.t[x.k] || {}).ok).every(x => r.b.lock[x.k] && r.b.ans[x.k]); } });
