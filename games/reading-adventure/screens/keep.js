/* "Giữ nguyên đề": the paper on the left as it was pasted, what was taken out of it on the right (exam.js, no AI). A paper belongs to a reading of the teacher: r.source = { text, key, name }.
   States of a set of questions, r.packs[boss].st: draft, reviewed, published; nothing = older than the upgrade, still played. A published set that is changed goes back to draft, and
   .live keeps the published one ({ rev, groups, secs, quests, focus }), which classes go on playing until the new one is approved. */
const stOf = raw => raw.st || 'published';
/* before a change: keep what classes are playing now */
function reopen(r, id) { const raw = r.packs[id]; if (!raw) return; if (stOf(raw) === 'published' && !(r.draft && !raw.st)) raw.live = SAVE.copy({ rev: raw.rev || 1, groups: raw.groups, quests: raw.quests, focus: raw.focus, secs: r.secs, at: raw.at }); if (stOf(raw) !== 'draft') raw.rev = (raw.rev || 1) + 1; raw.st = 'draft'; }
/* a changed passage makes the approval of all its sets lapse */
const reopenAll = r => Object.keys(r.packs).forEach(id => reopen(r, id));
const markPack = (r, id, st) => { const raw = r.packs[id]; raw.st = st; raw.rev = raw.rev || 1; raw.at = Date.now(); raw.hist = [...(raw.hist || []), { st, rev: raw.rev, at: raw.at }].slice(-12); if (st === 'published') { if (raw.live) raw.old = [...(raw.old || []), raw.live].slice(-3); delete raw.live; } saveRead(r); };
const STP = { draft: 'Bản nháp', reviewed: 'Đã duyệt', published: 'Đã xuất bản' }, chipP = raw => `<span class="chip c-${stOf(raw)}">${raw.st ? STP[raw.st] : 'Bài cũ'}${raw.rev > 1 ? `, bản ${raw.rev}` : ''}</span>`;
let kp = { rid: null, x: null, boss: 'sau' };
const paperOf = r => { const s = r.source || { text: '', key: '' }, sig = s.text.length + '|' + s.key.length + '|' + s.text.slice(-40) + s.key; if (kp.rid !== r.id || kp.sig !== sig) kp = { ...kp, rid: r.id, sig, x: EXAM.parse(s.text, s.key) }; return kp.x; };
Object.assign(V, {
  keep(rid) {
    const r = READS[rid]; if (!r || r.gone) { S.view = 'reads'; S.arg = null; return V.reads(); } const s = r.source || { text: '', key: '' }, x = paperOf(r), n = x.groups.reduce((a, g) => a + g.questions.length, 0), stages = RD.byKind({ groups: x.groups });
    return `${A.scene('hall')}${bar('Giữ nguyên đề', { back: 'go:reads', label: 'Bài đọc' })}<div class="keepv"><div class="panel ksrc"><div class="fileb">${btn('pickfile', 'Chọn file PDF hoặc MD', 'go')}<input type="file" id="rfile" accept=".pdf,.md,.markdown,.txt" hidden><span id="fsay">${esc(desk.say || s.name || '')}</span></div>
      <label for="kt">Đề gốc</label><textarea id="kt" data-kf="text" placeholder="Dán cả bài đọc và câu hỏi" spellcheck="false">${esc(s.text)}</textarea><label for="kk">Đáp án gốc</label><textarea id="kk" data-kf="key" placeholder="1 TRUE&#10;2 cabinet&#10;6-7 B, D" spellcheck="false">${esc(s.key)}</textarea>${btn('kparse', 'Tách lại')}</div>
      <div class="panel kout"><div class="nhd"><h3>${esc(x.title || r.title || 'Bản tách ra')}</h3><span>${Object.keys(x.secs).length} đoạn, ${n} câu</span></div>${x.warns.length && s.text ? `<div class="kwarn"><b>${x.warns.length} điều cần xem</b>${x.warns.map(w => `<p>${esc(w.t)}</p>`).join('')}</div>` : ''}
        <div class="scroll">${x.groups.map(g => `<div class="kg"><h4>Câu ${g.from}${g.to > g.from ? '–' + g.to : ''}: ${g.info ? 'Matching information' : g.flow ? 'Flow-chart' : RD.KINDS[g.t].name}${g.limit ? `, ${g.limit}` : ''}${g.reuse ? ', được dùng lại lựa chọn' : ''}</h4>${g.options ? `<p class="kopt">${Object.entries(g.options).map(([k, t]) => `<span><b>${k}</b> ${esc(t)}</span>`).join('')}</p>` : ''}${g.questions.map(q => `<p><i>${q.no}</i><span>${esc(q.q || '(trống)')}${q.o ? `<small>${Object.entries(q.o).map(([k, t]) => `${k}. ${esc(t)}`).join('  ')}</small>` : ''}</span><b class="${q.a ? 'okk' : 'nok'}">${esc(q.key || 'chưa có')}</b></p>`).join('')}</div>`).join('')}
        ${Object.keys(x.secs).length ? `<details><summary>Xem ${Object.keys(x.secs).length} đoạn đã tách</summary>${Object.entries(x.secs).map(([k, p]) => `<p><b>${k}</b> ${esc(p.join(' '))}</p>`).join('')}</details>` : ''}</div>
        <div class="row">${btn('ktrip', `Tạo ${stages.length || ''} chặng theo dạng câu`, 'go', n && Object.keys(x.secs).length ? '' : 'disabled')}<select id="kboss" aria-label="Boss">${ORDER.map(b => `<option value="${b.id}" ${b.id === kp.boss ? 'selected' : ''}>${b.name}</option>`).join('')}</select>${btn('kone', 'Cả đề cho boss này', '', n && Object.keys(x.secs).length ? '' : 'disabled')}</div></div></div>`;
  }
});
const kSource = (r, part, name) => { r.source = { text: part.text, key: part.key || '', name: name || '', label: part.label || '' }; saveRead(r); go('keep', r.id); };
const kFill = (r, x) => { r.title = r.title && r.title !== r.source.name ? r.title : x.title || r.source.label || r.source.name.replace(/\.\w+$/, '') || 'Đề ngày ' + day(Date.now()); r.secs = x.secs; r.text = textOf(x.secs); };
Object.assign(D, {
  keepnew() { const r = newRead({ level: S.level || 5, source: { text: '', key: '', name: '' } }); go('keep', r.id); },
  kparse() { kp.sig = ''; draw(); }, 
  /* one passage, a stage for each kind of question, each with its own questions, results and times played */
  ktrip() { const r = READS[S.arg], x = SAVE.copy(paperOf(r)); kFill(r, x); r.trip = true; r.packs = {}; r.stages = []; RD.byKind({ groups: x.groups }).forEach(y => packIn(r, y.boss, y.raw)); saveRead(r); SFX.ding(); go('trip', r.id); toast('Các chặng đang là bản nháp. Mở từng chặng để thêm dẫn chứng và duyệt.'); },
  kone() { const r = READS[S.arg], id = $('#kboss').value, x = SAVE.copy(paperOf(r)); kFill(r, x); delete r.trip; r.only = r.only || id; r.packs = {}; packIn(r, id, { groups: x.groups, quests: [], focus: {}, whole: r.source.name || r.title }); saveRead(r); SFX.ding(); go('check', r.id + '~' + id); },
  /* the states */
  prev() { const c = at2(S.arg), bad = EXAM.blocked(c.raw, c.r.secs); if (bad.length) { desk.sel = { arg: S.arg, g: bad[0].g, i: bad[0].i }; draw(); return toast(`Câu ${bad[0].no || bad[0].i + 1}: ${bad[0].f[0]}. Sửa, hoặc xoá câu này.`); } if (!sure('prev' + S.arg, 'Xác nhận thầy cô đã đọc hết đề và đáp án?')) return; markPack(c.r, c.id, 'reviewed'); draw(); },
  ppub() { const c = at2(S.arg); if (EXAM.blocked(c.raw, c.r.secs).length) { c.raw.st = 'draft'; saveRead(c.r); draw(); return toast('Còn câu cần sửa.'); } markPack(c.r, c.id, 'published'); SFX.unlock(); draw(); toast('Đã xuất bản. Lớp chơi được từ bây giờ.'); },
  /* the draft is tried by the invented class, no real class is touched */
  ptry() { const c = at2(S.arg), id = c.id; if (sound(c.raw, c.r.secs) < 1) return toast('Chưa có câu nào chơi được.'); saveRead(c.r); sandbox(c.r.level); S.use = { ...S.use, [id]: c.r.id }; S.ways[id] = { n: {}, br: 1, ...S.ways[id], weapon: 'temp' }; S.open[id] = true; prep = null; go('prep', id); toast('Đang chơi thử ở lớp mẫu, không ghi vào lớp thật.'); },
  /* the analysis: asked for by a press, shown as a suggestion, taken question by question */
  async analyse() {
    const c = at2(S.arg); if (desk.reading) return; const sample = await claudeHere(); if (!sample) return toast('Chỗ này không gọi được Claude. Thầy cô chọn dẫn chứng bằng tay ở từng câu.'); desk.reading = true; toast('Claude đang tìm dẫn chứng. Đề gốc được giữ nguyên.');
    let n = 0; try { n = EXAM.takeAnalysis(await sample.json(EXAM.askAnalysis({ title: c.r.title, secs: c.r.secs, raw: c.raw }), { cache: false }), c.raw, c.r.secs); if (n) { saveRead(c.r); SFX.ding(); } toast(n ? `Có gợi ý cho ${n} câu. Đọc rồi bấm Nhận ở từng câu.` : 'Câu trả lời không dùng được. Đề và bản nháp giữ nguyên.'); } catch (e) { toast((AIERR[e && e.code] || 'Chưa gọi được Claude.') + ' Đề và bản nháp giữ nguyên.'); }
    desk.reading = false; if (S.view === 'check' && !ov) draw();
  },
  tipok: () => edit((c, g, q) => EXAM.useTip(q, c.r.secs)), tipno: () => edit((c, g, q) => { delete q.tip; }),
  etype: k => edit((c, g, q) => { q.et = q.et === k ? undefined : k; }), qskill() { }
});
document.addEventListener('input', e => { const f = e.target.dataset.kf; if (!f || S.view !== 'keep') return; const r = READS[S.arg]; r.source = { name: '', ...r.source, [f]: e.target.value }; saveRead(r); });
document.addEventListener('change', e => { if (e.target.dataset.kf && S.view === 'keep') { kp.sig = ''; draw(); } if (e.target.id === 'kboss') kp.boss = e.target.value; if (e.target.id === 'qskill') edit((c, g, q) => { q.skill = e.target.value || undefined; q.skillMark = q.skill ? RD.mark(q) : undefined; }); });
/* the part of the question form about proof */
const EVK = { direct: 'Nói thẳng', contradiction: 'Nói ngược lại', synthesis: 'Tổng hợp', missing: 'Thiếu dữ kiện' };
function proofForm(g, q) {
  const t = q.tip, cmp = t && [['Đáp án', q.a, t.a], ['Loại dẫn chứng', EVK[q.et] || '', EVK[t.et] || ''], ['Câu trong bài', [].concat(q.hl || []).join(' … '), t.spans.map(s => `${s[0]}: ${s[1]}`).join(' … ')], ['Giải thích', q.why || '', t.why], ['Kỹ năng', q.skill ? SK(q.skill).vi : '', t.skill ? SK(t.skill).vi : '']].filter(x => x[2] && x[2] !== x[1]);
  return `${t ? `<div class="tipbox"><b>Claude gợi ý</b>${t.issues.map(x => `<p class="warn">${esc(x)}</p>`).join('')}<table>${cmp.map(x => `<tr><th>${x[0]}</th><td>${esc(x[1] || 'chưa có')}</td><td class="okk">${esc(x[2])}</td></tr>`).join('')}</table><div class="row">${btn('tipno', 'Bỏ gợi ý')}${btn('tipok', 'Nhận, giữ đáp án gốc', 'go')}</div></div>` : ''}
    ${field('Loại dẫn chứng', `<div class="keys">${Object.entries(EVK).map(([k, x]) => btn('etype:' + k, x, q.et === k ? 'on' : '', `aria-pressed="${q.et === k}"`)).join('')}</div>`)}${q.et === 'missing' ? field('Bài đã cho biết', area('known', q.known)) + field('Còn thiếu dữ kiện', area('lack', q.lack)) : ''}${q.et === 'synthesis' && g.t !== 'headings' && g.t !== 'tfng' ? field('Các ý nối với nhau thế nào', area('why', q.why)) : ''}
    ${field('Kỹ năng chính', `<select id="qskill" aria-label="Kỹ năng chính"><option value="">Chưa gắn</option>${Object.keys(CURR.skills).map(k => `<option value="${k}" ${CURR.skillOf(q.skill) === k ? 'selected' : ''}>${k} ${SK(k).vi}</option>`).join('')}</select>`)}`;
}
