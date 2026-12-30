/* What is kept for long: each student's page with separate columns for own ability and for team play, courses, the backup file.
   s.tests = [{ id, t, kind, r, n, help, note }]: marks of paper tests or a judgement with evidence by the teacher. Nothing here is worked out from experience, wins or bonuses. */
const HELP = ['Không trợ giúp', 'Có gợi ý', 'Làm cùng bạn'], kindTag = b => boss(b) ? boss(b).tag || boss(b).name : b;
const testSum = s => { const m = {}; (s.tests || []).forEach(x => { const z = m[x.kind] = m[x.kind] || [0, 0, 0]; if (x.n) { z[0] += x.r; z[1] += x.n; } z[2]++; }); return m; };
/* what a student took part in; whole teams only, a duty is not a contribution */
function withTeam(id) { const o = { n: 0, win: 0, up: 0, broke: 0 }; S.log.forEach(f => { if (!f.teams) return; const k = f.teams.findIndex(t => t.ids.includes(id)); if (k < 0) return; o.n++; if (f.best.includes(k)) o.win++; o.up += f.teams[k].up || 0; o.broke += f.teams[k].broke || 0; }); return o; }
const WHYX = { lesson: 'Qua ải', guardian: 'Qua thủ vệ', boss: 'Hạ boss', region: 'Hạ Chúa vùng', final: 'Hạ boss cuối', hand: 'Thầy cô thưởng', undo: 'Hoàn tác' };
const linesOf = (s, n = 6) => books().flat().filter(e => e.ids.includes(s.id)).sort((a, b) => b.t - a.t).slice(0, n).map(e => ({ t: e.t, x: LEARN.gainOf(e, s.id), w: `${WHYX[e.k] || 'Khác'}${e.why ? ': ' + e.why : ''}` }));
const abilityOf = s => { const l = Object.entries(testSum(s)).map(([k, [r, n, c]]) => ({ k, t: n ? `${r}/${n}` : 'Đạt', src: `Bài giấy, ${c} lần`, now: 1 })); Object.entries(s.rec).forEach(([k, r]) => boss(k) && l.push({ k, t: `${r.right}/${r.total}`, src: 'Trận cá nhân trước nâng cấp' })); Object.entries(s.alone || {}).forEach(([k, r]) => boss(k) && l.push({ k, t: r.join('/'), src: 'Bài tự làm' })); return l; };
V.student = id => {
  const s = st(id), rk = rankOf(xpOf(s)), i = S.cls.st.indexOf(s), N = S.cls.st.length, w = withTeam(id), ab = abilityOf(s), stat = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`, jobs = s.jobs || [];
  return `${A.scene('hall')}${bar(esc(s.name), { on: 'roster', back: 'go:roster', label: 'Cả lớp' })}<div class="pupil"><div class="phero">${A.liveHero(heroOf(s), 230, rk)}<div class="panel"><span class="rank">${rk}</span><div>${partTag(s)}<p class="tal"><b>${A.speciesName[heroOf(s).sp]}: ${R.TRAITS[heroOf(s).sp].name}</b></p>${xpLine(s)}</div></div></div>
    <div class="pinfo prof"><div class="panel"><h3>Năng lực cá nhân</h3><div class="scroll">${ab.map(x => `<p class="abl"><b>${kindTag(x.k)}</b><em>${x.t}</em><small>${x.src}</small></p>`).join('') || '<p class="none">Chưa có đánh giá riêng.</p>'}</div>${btn('tests:' + id, 'Nhập kết quả bài giấy', 'go')}</div>
    <div class="panel"><h3>Cùng đội</h3><div class="pst2">${stat(w.n, 'trận')}${stat(w.win, 'lần thắng')}${stat(w.broke, 'bẫy đội phá')}${stat(w.up, 'lần đội dậy lại')}</div>${s.dmg || s.mvp ? `<p class="dim">Trước nâng cấp: ${s.dmg} sát thương, ${s.mvp} lần MVP.</p>` : ''}<h3>Vai đã giữ</h3><p>${jobs.slice(-5).reverse().map(j => `${day(j.t)} ${(SPELL.roles[j.part] || [j.part])[0]}`).join(', ') || 'Chưa có buổi nào.'}</p></div>
    <div class="panel"><h3>Kinh nghiệm</h3><div class="scroll">${linesOf(s, 9).map(x => `<p class="xl"><small>${day(x.t)}</small><span>${esc(x.w)}</span><em class="xpt">${x.x > 0 ? '+' : ''}${x.x}</em></p>`).join('')}${s.xp0 ? `<p class="xl"><small></small><span>Có từ trước nâng cấp</span><em class="xpt">${s.xp0}</em></p>` : ''}${s.xp0 || linesOf(s, 1).length ? '' : '<p class="none">Chưa có XP.</p>'}</div>${S.past.length ? `<p class="dim">Đã học: ${S.past.map(c => esc(c.course.name)).join(', ')}.</p>` : ''}</div></div></div>
    <div class="foot">${btn('go:student:' + S.cls.st[(i + N - 1) % N].id, 'Em trước')}${btn('go:heroes:' + id, 'Đường lên rank')}${btn('look:' + id, 'Đổi nhân vật')}${btn('png:' + id, 'Thẻ gửi phụ huynh')}${btn('pupil:' + id, 'Sửa')}${btn('go:student:' + S.cls.st[(i + 1) % N].id, 'Em sau')}</div>`;
};
O.tests = () => { const s = st(ov.id), l = [...(s.tests || [])].reverse(); return `<h2>Đánh giá riêng của ${esc(s.name)}</h2><div class="tform"><label>Ngày<input id="tsd" type="date" value="${new Date().toLocaleDateString('en-CA')}"></label><label>Dạng<select id="tsk">${ORDER.filter(b => !isLord(b)).map(b => `<option value="${b.id}">${b.tag || b.type}</option>`).join('')}<option value="Cả bài">Cả bài</option></select></label><label>Đúng<input id="tsr" type="number" min="0" max="40"></label><label>Tổng<input id="tsn" type="number" min="1" max="40"></label><label>Trợ giúp<select id="tsh">${HELP.map((h, i) => `<option value="${i}">${h}</option>`).join('')}</select></label><label class="wide">Nhận xét<input id="tsw" maxlength="120"></label></div>
  <div class="scroll tlist">${l.map(x => `<p><small>${day(x.t)}</small><b>${kindTag(x.kind)}</b><em>${x.r}/${x.n}</em><span>${HELP[x.help]}${x.note ? '. ' + esc(x.note) : ''}</span>${btn('testdel:' + x.id, 'Xoá', 'mini')}</p>`).join('')}</div><div class="row">${btn('close', 'Đóng')}${btn('testadd', 'Lưu kết quả', 'go')}</div>`; };
Object.assign(D, {
  tests(id) { ov = { t: 'tests', id }; draw(); },
  testadd() { const v = k => $('#ts' + k).value, r = +v('r'), n = +v('n'); if (v('r') === '' || !(n > 0) || r < 0 || r > n) return toast('Nhập số câu đúng và tổng số câu.'); const s = st(ov.id); s.tests = [...(s.tests || []), { id: newId('t'), t: Date.parse(v('d') + 'T12:00') || Date.now(), kind: v('k'), r, n, help: +v('h'), note: v('w').trim() }].slice(-60); save(); draw(); toast('Đã lưu.'); },
  testdel(id) { if (!sure('test' + id, 'Xoá kết quả này?')) return; const s = st(ov.id); s.tests = s.tests.filter(x => x.id !== id); save(); draw(); }
});

/* ---------- courses ---------- */
const COURSE_KEYS = ['beaten', 'open', 'run', 'ways', 'at', 'use', 'level', 'lv', 'trips', 'ended', 'sess', 'days', 'last', 'probed', 'log'];
O.course = () => `<h2>Khoá học của ${esc(S.cls.name)}</h2><p>Đang học: <b>${esc(S.course.name)}</b>, từ ${day(S.course.start)}.</p>${S.past.length ? `<div class="scroll">${S.past.map((c, i) => `<p class="pastc"><b>${esc(c.course.name)}</b><span>${day(c.course.start)} đến ${day(c.end)}, hạ ${LV_ALL(c)} boss, ${(c.log || []).length} trận</span></p>`).join('')}</div>` : ''}
  <h3>Mở khoá mới cho lớp này</h3><p>Bản đồ bắt đầu lại. Học sinh, nhân vật, XP, rank và kết quả riêng giữ nguyên. Khoá cũ được cất để xem lại.</p><input id="cnn" placeholder="Tên khoá mới" aria-label="Tên khoá mới" maxlength="40"><div class="row">${btn('close', 'Đóng')}${btn('copyroad', 'Chép lộ trình sang lớp khác')}${btn('newcourse', 'Mở khoá mới', 'go')}</div>`;
const LV_ALL = c => Object.values(c.beaten || {}).filter(Boolean).length + Object.entries(c.lv || {}).filter(([k]) => +k !== c.level).reduce((a, [, x]) => a + Object.values(x.beaten || {}).filter(Boolean).length, 0);
Object.assign(D, {
  course() { ov = { t: 'course' }; draw(); },
  newcourse() {
    const n = $('#cnn').value.trim(); if (!n) return toast('Đặt tên cho khoá mới trước.'); if (S.battle && !S.battle.saved) return toast('Hãy đánh xong hoặc bỏ trận đang dở trước.'); if (!sure('course', 'Cất khoá đang học và bắt đầu bản đồ mới?')) { $('#cnn').value = n; return; }
    endSession(); const f = freshClass('', []), old = { course: S.course, end: Date.now(), ...Object.fromEntries(COURSE_KEYS.map(k => [k, SAVE.copy(S[k] ?? null)])) }; S.past = [...S.past, old]; COURSE_KEYS.forEach(k => S[k] = f[k]); Object.assign(S, { course: { id: newId('k'), name: n, start: Date.now() }, battle: null, pack: null, trip: null }); hist = []; prep = null; ov = null; enter('level'); toast(`Đã mở ${n}.`);
  },
  /* the way is copied, never the results: difficulty, chosen readings, what the teacher opened or locked by hand */
  copyroad() { if (S.order.length >= 12) return toast('Tối đa 12 lớp.'); ov = { t: 'edit', add: true, road: S.id }; draw(); $('#cname').focus(); toast('Nhập danh sách lớp mới. Lộ trình được chép, kết quả thì không.'); }
});
const roadCopy = c => { const w = z => Object.fromEntries(Object.entries(z || {}).filter(([, x]) => x.hand && Object.keys(x.hand).length).map(([k, x]) => [k, { n: {}, hand: { ...x.hand } }])); return SAVE.copy({ level: c.level, open: c.open, use: c.use, ways: w(c.ways), tune: c.tune || null, lv: Object.fromEntries(Object.entries(c.lv || {}).map(([k, x]) => [k, { beaten: {}, open: x.open || {}, use: x.use || {}, ways: w(x.ways) }])) }); };

/* ---------- backup ---------- */
async function saveFile(name, text, type) { let dl = null; const blob = new Blob([text], { type }); try { dl = window.claude && claude.use ? await claude.use('downloads') : null; } catch (e) { } if (dl) await dl.save({ filename: name, data: blob }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } }
const stamp = () => new Date().toLocaleString('sv-SE').slice(0, 16).replace(/\D/g, '-');
let restored = null; /* a file that was opened, not used yet */
O.backup = () => `<h2>Sao lưu dữ liệu</h2><p>Tệp có mọi lớp, khoá, XP, bài đọc và nội dung đã sửa. Hãy cất ở nơi riêng, vì có tên học sinh.</p>${restored ? `<div class="fileof"><h3>Tệp ngày ${day(restored.at || Date.now())}</h3>${SAVE.classes(restored.save).map(([, c]) => `<p><b>${esc(c.cls.name)}</b>, ${c.cls.st.length} em, đã hạ ${LV_ALL(c)} boss</p>`).join('')}<div class="row">${btn('restadd', 'Thêm thành lớp riêng', 'go')}${btn('restall', 'Thay toàn bộ dữ liệu')}</div></div>` : ''}
  <input type="file" id="bfile" accept=".json" hidden><div class="row">${btn('close', 'Đóng')}${btn('restore', 'Mở tệp sao lưu')}${btn('backdo', 'Tải bản sao lưu', 'go')}</div>`;
Object.assign(D, {
  backup() { if (held) return D.backdo(); restored = null; ov = { t: 'backup' }; draw(); },
  async backdo() { try { const raw = held && localStorage.getItem(KEYS.old); await saveFile(`sao-luu-reading-${stamp()}.json`, SAVE.pack(S, READS, Date.now()), 'application/json'); if (raw) await saveFile(`ban-luu-cu-${stamp()}.json`, raw, 'application/json'); toast('Đã tạo tệp sao lưu.'); } catch (e) { toast('Chưa lưu được tệp.'); } },
  restore() { $('#bfile').click(); },
  /* the file's classes stand next to the open ones, with ids of their own, so nothing is replaced */
  restadd() {
    const x = SAVE.copy(restored.save), list = SAVE.classes(x); if (S.order.length + list.length > 12) return toast('Tối đa 12 lớp.');
    list.forEach(([, c], i) => { const id = 'c' + Date.now().toString(36) + i; let j = JSON.stringify(Object.fromEntries(CLASS_KEYS.map(k => [k, c[k]]))); (c.cls.st || []).forEach((s, n) => { j = j.split(JSON.stringify(s.id)).join(JSON.stringify('s' + Date.now().toString(36) + i + 'x' + n)); }); const z = JSON.parse(j); z.cls.name = z.cls.name + ' (khôi phục)'; S.shelf[id] = z; S.order.push(id); }); takeReads(restored.reads); settle(S); restored = null; ov = null; save(); draw(); toast(`Đã thêm ${list.length} lớp từ tệp.`);
  },
  restall() { if (!sure('restall', 'Thay hết dữ liệu đang có? Bản hiện tại sẽ được tải về máy trước.')) return; D.backdo().then(() => { const x = restored.save; takeReads(restored.reads); S = settle({ ...SAVE.copy(x), ts: Date.now() }); restored = null; hist = []; prep = null; ov = null; go('title'); toast('Đã khôi phục.'); }); }
});
const takeReads = l => { Object.values(l || {}).forEach(r => { if (r && /^r-/.test(r.id) && (!READS[r.id] || READS[r.id].ts < r.ts)) READS[r.id] = r; }); keepReads(); };
document.addEventListener('change', async e => { if (e.target.id !== 'bfile' || !e.target.files[0]) return; try { const x = SAVE.unpack(await e.target.files[0].text()); if (x.save.v === 1) { const next = SAVE.migrate(x.save, Date.now(), LIFT), bad = SAVE.reconcile(x.save, next, LIFT); if (bad.length) throw new Error(bad[0]); x.save = next; } restored = x; draw(); } catch (err) { toast(err.message + '. Dữ liệu đang có không đổi.'); } });

/* ---------- before a boss: what the teams carry, and the rules in one place ---------- */
const itemsOf = k => (prep.items = prep.items || {})[k] || ['lens', 'compass'];
Object.assign(O, {
  gear: () => `<h2>Đồ của các đội</h2><div class="gear">${teamsNow().map(t => `<div><b><span class="flag t${t.k}">${t.k + 1}</span>${esc(t.name)}</b>${[0, 1].map(i => `<span class="row">${Object.entries(SPELL.items).map(([x, y]) => btn(`gearset:${t.k}:${i}:${x}`, y.name, itemsOf(t.k)[i] === x ? 'on' : '', `title="${y.t}"`)).join('')}</span>`).join('')}</div>`).join('')}</div><div class="row">${btn('close', 'Xong', 'go')}</div>`,
  tune() { const t = tune(), row = (k, n, l) => `<div class="orow"><span>${n}</span>${l.map(([v, s]) => btn(`tuneset:${k}:${v}`, s, t[k] === v ? 'on' : '', `aria-pressed="${t[k] === v}"`)).join('')}</div>`; return `<h2>Luật trận</h2>${row('secs', 'Mỗi câu', [[45, '45 giây'], [60, '60 giây'], [90, '90 giây']])}${row('cap', 'Boss né nhiều nhất', [[0, 'Không né'], [15, '15%'], [25, '25%']])}<div class="orow"><span>Đoạn văn</span>${scopeBtns()}</div>${row('spells', 'Chiêu đổi vai mỗi trận', [[0, 'Không'], [1, '1'], [2, '2']])}<div class="row">${btn('close', 'Xong', 'go')}</div>`; }
});
Object.assign(D, { gear() { ov = { t: 'gear' }; draw(); }, gearset(k, i, x) { const l = [...itemsOf(+k)]; l[+i] = x; prep.items[+k] = l; draw(); }, tune() { ov = { t: 'tune' }; draw(); }, scope(v) { S.scope = v; save(); draw(); }, tuneset(k, v) { S.tune = { ...(S.tune || {}), [k]: +v }; save(); draw(); } });
