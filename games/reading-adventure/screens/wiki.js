/* The book of monsters (24 skills), the strategy book of a weapon, and practice in the hall: arena, weak skills, own mixes.
   Practice never opens an island, never counts as a passed lesson and pays no experience. S.met: { skill: when it was first met, 'M13@5:1': when that text was used } */
let wk = { q: '', type: '', lv: '', met: '' }, mon = { tab: 'learn', open: false };
const routesOf = sk => Object.entries(CURR.routes).filter(([, r]) => r.nodes.includes(sk)), zonesOf = sk => [...new Set(routesOf(sk).map(([, r]) => boss(r.boss).zone))];
const weakList = () => LEARN.weak(S.seenSk, Date.now()), weakOf = sk => weakList().find(x => x.sk === sk);
const weakSay = x => !x ? 'Chưa có lượt nào.' : `Sai ${x.bad}/${x.n} lượt đội${x.few ? ', còn ít dữ liệu' : ''}, lần gần nhất ${x.days ? x.days + ' ngày trước' : 'hôm nay'}.`;
const lookBox = (sk, body) => `<div class="mhead"><div class="mbig">${monLive(sk, 180)}</div><div><h2>${SK(sk).vi}</h2><p>${SK(sk).name}, <i lang="en">${SK(sk).trap}</i></p></div></div>${body}`;
Object.assign(V, {
  wiki() {
    const l = Object.keys(CURR.skills).filter(sk => { const x = SK(sk), t = `${sk} ${x.name} ${x.trap} ${x.vi} ${x.mech}`.toLowerCase(); return (!wk.q || t.includes(wk.q.toLowerCase())) && (!wk.type || wk.type.startsWith('z:') ? !wk.type || zonesOf(sk).includes(wk.type.slice(2)) : routesOf(sk).some(([k]) => k === wk.type)) && (!wk.lv || (c => c && c.st === 'published' || S.sand && c)(contentOf(skKey(sk, +wk.lv)))) && (!wk.met || (wk.met === 'y') === !!S.met[sk]); });
    const sel = (k, name, o) => `<select data-wk="${k}" aria-label="${name}"><option value="">${name}</option>${o.map(([v, t]) => `<option value="${v}" ${wk[k] === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
    return `${A.scene('hall')}${bar('Bách khoa quái', { back: 'go:hall', label: 'Về sảnh' })}<div class="wbar"><input id="wkq" value="${esc(wk.q)}" placeholder="Tìm tên Việt, Anh hoặc bẫy" aria-label="Tìm quái">${sel('type', 'Mọi vùng và dạng', [...W.zones.filter(z => W.bosses.some(b => b.zone === z.id)).map(z => ['z:' + z.id, z.name]), ...Object.entries(CURR.routes).map(([k, r]) => [k, r.type])])}${sel('lv', 'Mọi độ khó', [4, 5, 7].map(x => [String(x), 'Có bài ở mức ' + RD.LEVELS[x][0]]))}${sel('met', 'Gặp hay chưa', [['y', 'Đã gặp'], ['n', 'Chưa gặp']])}<span>${l.length}/24</span></div>
      <div class="wgrid">${l.map(sk => `<button data-a="go:mon:${sk}" class="wcard ${S.met[sk] ? '' : 'unmet'}">${monPic(sk)}<b>${SK(sk).vi}</b><small>${SK(sk).name}</small></button>`).join('') || '<p>Không có quái nào khớp.</p>'}</div>`;
  },
  mon(sk) {
    if (!SK(sk)) return V.wiki(); const x = SK(sk), all = Object.keys(CURR.skills), i = all.indexOf(sk), lv = S.level || 5, c = contentOf(skKey(sk, lv)), can = c && mayPlay(skKey(sk, lv)), q = can && dealt(c.body.t), room = W.rooms.find(r => r.id === x.room), teach = mon.tab === 'teach' && !TV;
    const learn = `<div class="lcols"><div class="panel">${lookBox(sk, `<p>${x.counter}.</p>`)}</div><div class="panel">${q ? `<h3>Ví dụ</h3><p class="src">${mon.open ? lit(q.src, [q.hl], 'on') : esc(q.src)}</p><p class="ask1">${esc(q.ask)}</p>${optsOf(q, mon.open)}${mon.open ? `<p>${esc(q.why)}</p>` : btn('monopen', 'Mở đáp án')}` : `<p>Mức ${RD.LEVELS[lv][0]} chưa có ví dụ đã xuất bản.</p>`}<div class="row">${btn('toroom:' + x.room, 'Phòng ' + room.name)}${can ? btn('drill1:' + sk, 'Luyện quái này', 'go') : ''}</div></div></div>`;
    const teachv = () => `<div class="lcols"><div class="panel">${lookBox(sk, `<p><b>ID:</b> ${sk}. <b>Mục tiêu:</b> nhận ra và khắc chế “${x.vi}”.</p><p><b>Cần biết trước:</b> ${room.name}.</p><p><b>Cách hỏi:</b> ${c ? esc(c.body.o[0]) + ' Ý cần nghe: ' + esc(c.body.o[1]) : 'chưa có'}</p><p><b>Số liệu lớp:</b> ${weakSay(weakOf(sk))}</p>`)}</div><div class="panel scroll">${c ? `<p>${chipOf(c)} ${srcOf(skKey(sk, lv))}</p>${bodyView(skKey(sk, lv)).replace(/<button class="mini" data-a="cmedit[^<]*<\/button>/g, '')}<div class="row">${btn('cmopen:' + skKey(sk, lv), 'Sửa và duyệt', 'go')}</div>` : '<p>Chưa có bài ở mức này.</p>'}</div></div>`;
    return `${A.scene('hall')}${bar(x.name, { back: 'go:wiki', label: 'Bách khoa', extra: TV ? '' : btn('montab', teach ? 'Trang người học' : 'Trang giáo viên') })}<div class="lbody wide">${teach ? teachv() : learn}</div><div class="foot">${btn('go:mon:' + all[(i + 23) % 24], 'Quái trước')}${btn('go:mon:' + all[(i + 1) % 24], 'Quái sau')}</div>`;
  },
  /* what a weapon stands for: the way to do this kind of question, and the traps met on its road */
  book(id) {
    if (!id || !boss(id) || !CURR.nodesOf(id).length) return V.armory(); const w = S.ways[id] || {}, got = LEARN.weapon(id, w), l = LEARN.pieces(id, w), lack = l.filter(p => !p.got);
    return `${A.scene('hall')}${bar('Sổ chiến lược: ' + boss(id).type.split(',')[0], { back: 'go:armory', label: 'Thư viện vũ khí' })}<div class="lbody wide book"><div class="panel">${toolPic(id)}<h2>${weaponVi(id)}</h2><p>${{ real: 'Đã mở.', legacy: 'Có từ trước khi nâng cấp.', temp: 'Đang dùng tạm.' }[got] || 'Chưa mở.'}${lack.length ? ` Mảnh chưa luyện: ${lack.map(p => SK(p.id).vi).join(', ')}.` : ''}</p></div>
      <div class="panel scroll">${planOf(id).map(r => `<h3>${r.type}</h3><ol>${r.steps.map(s => `<li>${s.replace(/^./, c => c.toUpperCase())}</li>`).join('')}</ol>`).join('')}</div>
      <div class="panel scroll"><h3>Bẫy hay gặp</h3>${l.map(p => { const z = weakOf(p.id); return `<div class="bt">${monPic(p.id)}<p><b>${SK(p.id).vi}</b><span>${SK(p.id).counter}.</span>${z ? `<small>${weakSay(z)}</small>` : ''}</p>${btn('go:mon:' + p.id, 'Xem', 'mini')}</div>`; }).join('')}</div></div><div class="foot">${btn('go:route:' + id, 'Đường tới boss')}${stockOf(id).tent ? btn('go:tent:' + id, 'Xem làm mẫu') : ''}${btn('drillr:' + id, 'Ôn nhanh', 'go')}</div>`;
  },
  armory: () => `${A.scene('hall')}${bar('Thư viện vũ khí', { back: 'go:hall', label: 'Về sảnh' })}<div class="wgrid arm">${W.bosses.filter(b => inPlay(b.id)).map(b => { const g = LEARN.weapon(b.id, S.ways[b.id] || {}), l = LEARN.pieces(b.id, S.ways[b.id] || {}); return `<button data-a="go:book:${b.id}" class="wcard ${g ? '' : 'unmet'}">${toolPic(b.id)}<b>${weaponVi(b.id)}</b><small>${b.type.split(',')[0]}</small><em>${g ? 'Đã mở' : `${l.filter(p => p.got).length}/${l.length} mảnh`}</em></button>`; }).join('')}</div>`,
  /* choose what to practise; the same page makes and keeps mixes for other classes */
  arena() {
    const a = are(), lv = a.lv, on = sk => a.sks.includes(sk), n = bankOf(a).length, fresh = bankOf(a).filter(x => !S.met[x.key + ':' + x.x]).length;
    return `${A.scene('hall')}${bar('Đấu trường', { back: 'go:hall', label: 'Về sảnh' })}<div class="aren"><div class="panel"><h3>Quái</h3><div class="mpick">${Object.keys(CURR.skills).map(sk => { const i = a.sks.indexOf(sk); return `<button data-a="asel:${sk}" class="${on(sk) ? 'on' : ''}" aria-pressed="${on(sk)}">${monPic(sk)}<span>${SK(sk).vi}</span>${i >= 0 ? `<i>${i + 1}</i>` : ''}</button>`; }).join('')}</div></div>
      <div class="panel aset"><h3>Buổi luyện</h3>${optRow('Độ khó', 'lv', [4, 5, 7].map(x => [x, RD.LEVELS[x][0]]), lv)}${optRow('Số câu', 'n', [3, 5, 8, 12].map(x => [x, x]), a.n)}${optRow('Nguồn', 'src', [['bank', 'Ngân hàng'], ['more', 'Bài bổ sung'], ['now', 'Bài vừa đánh']], a.src)}${optRow('Thứ tự', 'mix', [[0, 'Như đã chọn'], [1, 'Trộn']], a.mix)}
        <p class="${fresh >= Math.min(a.n, n) && a.src !== 'now' ? 'dim' : 'warn'}">${a.src === 'now' ? 'Các câu này lớp đã xem đáp án. Đây là ôn lại, không phải kiểm tra mới.' : !a.sks.length ? 'Chọn ít nhất một quái.' : !n ? 'Chưa có bài đã xuất bản cho lựa chọn này.' : fresh < Math.min(a.n, n) ? `Chỉ còn ${fresh} câu chưa gặp, phần sau là ôn lại.` : `Còn ${fresh} câu chưa gặp.`}</p>
        <div class="row">${btn('mixsave', 'Lưu thành mẫu')}${btn('dstart', 'Bắt đầu', 'go', n ? '' : 'disabled')}</div>${S.mixes.length ? `<h3>Mẫu đã lưu</h3><div class="mixl">${S.mixes.map((m, i) => `<p>${btn('mixuse:' + i, esc(m.name))}${btn('mixdel:' + i, 'Xoá', 'mini')}</p>`).join('')}</div>` : ''}</div></div>`;
  },
  revenge() {
    const l = weakList(), on = are().rv; return `${A.scene('hall')}${bar('Phục thù', { back: 'go:hall', label: 'Về sảnh' })}<div class="panel rven"><div class="scroll">${l.filter(x => x.bad).map(x => `<button data-a="rvsel:${x.sk}" class="rvr ${on.includes(x.sk) ? 'on' : ''}" aria-pressed="${on.includes(x.sk)}">${monPic(x.sk)}<b>${SK(x.sk).vi}</b><span>${weakSay(x)}</span>${x.few ? '<em class="chip">Ít dữ liệu</em>' : x.due ? '<em class="chip next">Nên ôn</em>' : ''}</button>`).join('') || '<p>Chưa có lượt sai nào được ghi.</p>'}</div></div><div class="foot">${btn('rvgo', `Phục thù ${on.length} bẫy`, 'go', on.length ? '' : 'disabled')}</div>`;
  },
  drill() {
    const z = S.drill; if (!z) return V.hall(); if (z.i >= z.items.length) { const by = {}; z.res.forEach((ok, i) => { const sk = z.items[i].sk; if (!sk) return; by[sk] = by[sk] || [0, 0]; by[sk][0] += ok; by[sk][1]++; }); return `${A.scene('hall')}${bar('Xong buổi luyện', { back: 'go:hall', label: 'Về sảnh' })}<div class="panel rven"><h3>Hạ ${z.res.filter(Boolean).length}/${z.items.length} quái</h3>${Object.entries(by).map(([sk, [c, n]]) => `<p class="bt">${monPic(sk)}<b>${SK(sk).name}</b> <span>${c}/${n}</span></p>`).join('')}</div><div class="foot">${btn('go:arena', 'Luyện tiếp')}${btn('go:map', 'Về bản đồ', 'go')}</div>`; }
    const it = z.items[z.i], c = foeNow(); if (!c.q) return '<p></p>'; const last = z.i === z.items.length - 1;
    return `${A.scene('hall')}${bar(`${it.sk ? SK(it.sk).name : boss(it.pk).name} <small class="nth">${z.i + 1}/${z.items.length}</small>`, { back: 'go:hall', label: 'Dừng' })}${huntView(c, () => btn('dnext', last ? 'Xong' : 'Quái tiếp theo', 'go'))}`;
  }
});
const optRow = (t, k, l, v) => `<div class="orow"><span>${t}</span>${l.map(([x, n]) => btn(`aset:${k}:${x}`, n, String(x) === String(v) ? 'on' : '', `aria-pressed="${String(x) === String(v)}"`)).join('')}</div>`;
let arS = null; const are = () => arS = arS || { sks: [], lv: S.level || 5, n: 5, src: 'bank', mix: 1, rv: [] };
/* texts of the bank that may be played: the lesson's counterattack and the spare ones. 'more' = the spare ones only */
const bankOf = a => a.src === 'now' ? lastRead() : a.sks.flatMap(sk => { const key = skKey(sk, a.lv); return mayPlay(key) ? [0, 1, 2].filter(x => (x || a.src === 'bank') && (!x || contentOf(key).body.v[x - 1])).map(x => ({ sk, key, x })) : []; });
/* questions of the fight recorded last: the class has seen their answers */
function lastRead() { const f = S.log.find(x => x.kind && x.kind !== 'guardian' && !x.trip); if (!f) return []; const p = packOf(f.boss); return p.questions.map((q, i) => ({ pk: f.boss, i, old: true })).filter(x => !KD(p, p.questions[x.i]).many); }
function itemOf(it) {
  if (!it.pk) { const c = contentOf(it.key); return c && dealt(it.x ? c.body.v[it.x - 1] : c.body.a); }
  const p = packOf(it.pk), q = p.questions[it.i]; if (!q) return null; const o = RD.options(p, q), ks = Object.keys(o), src = paras(p, q).join(' '), base = { src, ask: q.q || 'Heading nào hợp với đoạn này?', why: q.why || q.sum || '', hl: [].concat(q.hl)[0] || '' }; return ks.length ? { ...base, o: ks.map(k => o[k]), k: ks.indexOf(q.a) } : { ...base, gap: q.limit, a: [q.a] };
}
function startDrill(a) {
  const all = bankOf(a); if (!all.length) return toast('Chưa có bài đã xuất bản cho lựa chọn này.'); const old = x => !!S.met[x.key + ':' + x.x], order = a.src === 'now' ? all : [...all.filter(x => !old(x)), ...all.filter(old).map(x => ({ ...x, old: true })).sort((x, y) => S.met[x.key + ':' + x.x] - S.met[y.key + ':' + y.x])];
  let items = []; if (a.src === 'now') items = all.slice(0, a.n); else { const q = a.sks.map(sk => order.filter(x => x.sk === sk)); for (let i = 0; items.length < Math.min(a.n, all.length) && i < 9; i++) q.forEach(l => l[i] && items.length < a.n && items.push(l[i])); }
  if (+a.mix) items = items.map((x, i) => [((i * 7 + items.length * 3) % 11) + i / 100, x]).sort((x, y) => x[0] - y[0]).map(x => x[1]); else items.sort((x, y) => a.sks.indexOf(x.sk) - a.sks.indexOf(y.sk));
  session(); S.drill = { items, i: 0, res: [], cur: { who: 0 } }; T.off = true; T.run = false; go('drill');
}
Object.assign(D, {
  monopen() { mon.open = true; draw(); }, montab() { mon.tab = mon.tab === 'teach' ? 'learn' : 'teach'; draw(); },
  aset(k, v) { are()[k] = isNaN(+v) ? v : +v; draw(); }, asel(sk) { const a = are(); a.sks = a.sks.includes(sk) ? a.sks.filter(x => x !== sk) : [...a.sks, sk]; draw(); },
  dstart: () => startDrill(are()), drill1: sk => startDrill({ ...are(), sks: [sk], src: 'bank', lv: S.level || 5, n: 3 }), drillr: id => startDrill({ ...are(), sks: CURR.nodesOf(id), src: 'bank', lv: S.level || 5, n: 5 }),
  rvsel(sk) { const a = are(); a.rv = a.rv.includes(sk) ? a.rv.filter(x => x !== sk) : a.rv.length >= 3 ? (toast('Chọn tối đa ba bẫy.'), a.rv) : [...a.rv, sk]; draw(); }, rvgo() { const a = are(); startDrill({ ...a, sks: a.rv, src: 'bank', lv: S.level || 5, n: a.rv.length * 2 }); }, revenge() { are().rv = weakList().filter(x => x.bad && !x.few).slice(0, 3).map(x => x.sk); go('revenge'); },
  dnext() { const z = S.drill; if (!z.cur.lock) return; z.res[z.i] = z.cur.ok ? 1 : 0; z.i++; z.cur = { who: z.i }; save(); draw(); },
  mixsave() { if (!are().sks.length) return toast('Chọn ít nhất một quái.'); ov = { t: 'mixname' }; draw(); $('#mixn').focus(); }, mixok() { const n = $('#mixn').value.trim(); if (!n) return toast('Tên đang trống.'); const { rv, ...a } = are(); S.mixes = [...S.mixes.filter(m => m.name !== n), { name: n, ...a }].slice(-20); ov = null; save(); draw(); },
  mixuse(i) { arS = { ...are(), ...SAVE.copy(S.mixes[i]) }; delete arS.name; draw(); }, mixdel(i) { if (!sure('mix' + i, 'Xoá mẫu này?')) return; S.mixes = S.mixes.filter((_, j) => j !== +i); save(); draw(); }
});
O.mixname = () => `<h2>Tên mẫu</h2><input id="mixn" maxlength="40" aria-label="Tên mẫu"><p>Lớp nào cũng dùng được mẫu này. Kết quả luyện không đi kèm.</p><div class="row">${btn('close', 'Huỷ')}${btn('mixok', 'Lưu', 'go')}</div>`;
after.wiki = () => { const e = $('#wkq'); if (e) e.oninput = () => { wk.q = e.value; const p = e.selectionStart; draw(); const x = $('#wkq'); x.focus(); x.setSelectionRange(p, p); }; document.querySelectorAll('[data-wk]').forEach(s => s.onchange = () => { wk[s.dataset.wk] = s.value; draw(); }); };
after.mon = () => { if (mon.at !== S.arg) { const was = mon.open; mon.at = S.arg; mon.open = false; if (was) draw(); } };
