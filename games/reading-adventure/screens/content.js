/* Lessons and tests, their versions and their state. Everything written for the upgrade starts as a draft: a real class plays only what the teacher has published, drafts are tried in the practice class (S.sand).
   S.review[key] = { st: draft|reviewed|published, rev, by, at, body: changed text or nothing, old: [{ rev, body, by, at, st }] }   key: 'M13@5~MH' the questions of a monster on the road of Matching Headings (content/forms.js), 'M13@5' its older lesson, used only for practice where no road of that difficulty has the monster, 'gate@5~kynhong' and 'gate2@5~kynhong' the tests of a guardian. */
const LVK = { 4: 'easy', 5: 'medium', 7: 'hard' }, STV = { draft: 'Bản nháp', reviewed: 'Đã duyệt', published: 'Đã xuất bản' };
const SK = id => CURR.skills[CURR.skillOf(id)], skKey = (sk, lv = S.level) => `${CURR.skillOf(sk)}@${lv}`, gateKeys = (id, lv = S.level) => [`gate@${lv}~${id}`, `gate2@${lv}~${id}`];
/* the questions a monster asks on one island: always in the form of that island's kind of question */
const formOf = (id, sk, lv = S.level) => { const r = CURR.of(id).find(r => CURR.routes[r].nodes.includes(CURR.skillOf(sk))); return r && RD.inLevel(id, lv) ? `${CURR.skillOf(sk)}@${lv}~${r}` : skKey(sk, lv); };
const keysOf = (sk, lv = S.level) => { const l = Object.keys(CURR.routes).filter(r => ((FORMS[lv] || {})[r] || {})[CURR.skillOf(sk)]).map(r => `${CURR.skillOf(sk)}@${lv}~${r}`); return l.length ? l : [skKey(sk, lv)]; };
const rawBody = key => { const [a, b] = key.split('@'); if (a === 'gate' || a === 'gate2') { const [lv, id] = b.split('~'); return ((a === 'gate' ? window.GATES : window.CHECKS)[lv] || {})[id]; } const [lv, f] = b.split('~'); if (f) { const l = ((FORMS[lv] || {})[f] || {})[a]; return l && { t: l[0], a: l[1], v: l.slice(2) }; } return (window.LESSONS[b] || {})[a]; };
/* a built-in text that was changed after the teacher approved it is a draft again. EDITED: texts changed before the mark was kept with the approval */
const EDITED = ['M21@4', 'M21@5'], sigOf = x => { let h = 7; for (const c of JSON.stringify(x || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h.toString(36); }, stale = (r, key, base) => !!r.st && r.st !== 'draft' && !r.body && (r.sig ? r.sig !== sigOf(base) : EDITED.includes(key));
const contentOf = key => { const r = S.review[key] || {}, base = rawBody(key); return base || r.body ? { key, st: stale(r, key, base) ? 'draft' : r.st || 'draft', rev: r.rev || 1, by: r.by, at: r.at, old: r.old || [], body: r.body || base } : null; };
const mayPlay = key => { const c = contentOf(key); return !!c && (S.sand || c.st === 'published'); };
const mark = (key, st, more = {}) => { const c = contentOf(key); S.review = { ...S.review, [key]: { ...(S.review[key] || {}), rev: c.rev, st, sig: sigOf(rawBody(key)), by: 'Giáo viên', at: Date.now(), ...more } }; };
/* a changed text is a new version and a draft again; the version before stays to be looked at */
const revise = (key, body) => { const c = contentOf(key); mark(key, 'draft', { rev: c.rev + 1, body, old: [{ rev: c.rev, body: c.body, by: c.by, at: c.at, st: c.st }, ...c.old].slice(0, 4) }); };
const allKeys = () => [4, 5, 7].flatMap(lv => [...Object.keys(CURR.skills).flatMap(s => keysOf(s, lv)), ...W.bosses.filter(b => RD.inLevel(b.id, lv)).flatMap(b => gateKeys(b.id, lv))]).filter(rawBody);
/* the options stand in an order of their own for each text, the same every time, so that the place says nothing about the answer. Labels like True and False keep theirs */
const FIXED = /^(True|False|Yes|No|Not Given|[A-F]|\d[\d.,%]*)$/i;
function dealt(q) {
  const [src, ask, o, a, why, hl] = q; if (typeof o === 'string') return { src, ask, gap: o.slice(4), a: [].concat(a), why, hl }; const l = o.map((t, i) => ({ t, ok: [].concat(a).includes(i) })), two = Array.isArray(a);
  if (!o.every(t => FIXED.test(t))) { let h = 7; for (const c of src) h = (h * 31 + c.charCodeAt(0)) >>> 0; for (let i = l.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } }
  return { src, ask, o: l.map(x => x.t), k: two ? l.flatMap((x, i) => x.ok ? [i] : []) : l.findIndex(x => x.ok), why, hl };
}
const isKey = (q, i) => [].concat(q.k).includes(i), isFixed = q => !!q.o && q.o.every(t => FIXED.test(t));
/* the question as it stands on paper: a sentence, a table, notes, a diagram's labels or a flow-chart (signs: content/forms.js). gap = what stands in the empty place */
function askBox(q, gap = '______') {
  const put = t => esc(t.trim()).replace(/_{3,}/, `<span class="now">${gap}</span>`), a = q.ask; if (a.includes(' >> ')) return `<div class="lpaper qb"><div class="board b-flow"><ul>${a.split(' >> ').map(t => `<li>${put(t)}</li>`).join('')}</ul></div></div>`;
  if (!a.includes(' // ')) return `<p class="ask1">${put(a)}</p>`; const rows = a.split(' // '), head = rows[0].startsWith('# ') ? rows.shift().slice(2) : '', wide = rows[0].includes('|'), cells = (r, t) => r.split('|').map(c => `<${t}>${put(c)}</${t}>`).join('');
  return `<div class="lpaper qb"><div class="board ${head ? '' : 'b-parts'}">${wide ? `<table>${head ? `<tr>${cells(head, 'th')}</tr>` : ''}${rows.map(r => `<tr>${cells(r, 'td')}</tr>`).join('')}</table>` : `<b class="bt">${esc(head)}</b><ul>${rows.map(r => `<li>${put(r)}</li>`).join('')}</ul>`}</div></div>`;
}
/* a word typed for a gap, checked the way the exam does: the number of words first, then the exact word; nothing is shortened or changed for the student */
const gapRight = (q, v) => RD.fits ? RD.fits(v, q.a, q.gap).ok : q.a.some(x => plain(x) === plain(v));
const chipOf = c => c ? `<span class="chip c-${c.st}">${STV[c.st]}${c.rev > 1 ? `, bản ${c.rev}` : ''}</span>` : '<span class="chip shut">Chưa có bài</span>';

const DIFF = { draft: 0, reviewed: 1, published: 2 };
let cm = { lv: null, st: '', q: '', key: null, edit: null };
const nameOf = key => { const [a, b] = key.split('@'); if (a[0] === 'g') { const [lv, id] = b.split('~'); return `Thủ vệ ${a === 'gate' ? 'đề 1' : 'đề 2'}: ${boss(id).type}`; } return `${a} ${SK(a).name}${b.includes('~') ? ', ' + CURR.routes[b.split('~')[1]].type : ''}`; };
const oneQ = (q, t, i) => { const d = dealt(q); return `<div class="cq"><b>${t}</b><p class="src">${lit(d.src, [d.hl], 'on')}</p>${askBox(d)}${d.gap ? `<p>Giới hạn: ${esc(d.gap)}. Đáp án: <b>${d.a.map(esc).join(' / ')}</b></p>` : `<p>${d.o.map((x, j) => `<span class="${isKey(d, j) ? 'okk' : ''}">${isFixed(d) ? '' : ALPHA[j] + '. '}${esc(x)}</span>`).join(' ')}</p>`}<p class="why">${esc(d.why)}</p>${btn('cmedit:' + i, 'Sửa', 'mini')}</div>`; };
const bodyView = key => { const c = contentOf(key), u = c.body; if (!u.t) return Object.entries(u.secs).map(([k, p]) => `<p class="src"><b>${k}</b> ${esc([].concat(p).join(' '))}</p>`).join('') + u.groups.map(g => (g.options ? `<p>${Object.entries(g.options).map(([k, t]) => `${k}. ${esc(t)}`).join('<br>')}</p>` : '') + g.questions.map((q, i) => `<div class="cq"><b>Câu ${i + 1}</b><p>${esc(q.q || 'Heading cho đoạn ' + q.sec)}</p>${q.o ? `<p>${Object.entries(q.o).map(([k, t]) => `${k}. ${esc(t)}`).join('<br>')}</p>` : ''}<p>Đáp án: <b>${esc(q.a)}</b></p><p class="why">${esc([].concat(q.hl || '').join(' … '))}${q.why || q.sum ? '<br>' + esc(q.why || q.sum) : ''}</p>${btn('cmedit:g' + i, 'Sửa', 'mini')}</div>`).join('')).join('');
  return oneQ(u.t, 'Câu 1', 't') + oneQ(u.a, 'Câu 2', 'a') + u.v.map((q, i) => oneQ(q, 'Câu ' + (i + 3), 'v' + i)).join(''); };
const partAt = (u, w) => w[0] === 'v' ? u.v[+w[1]] : u[w];
Object.assign(V, {
  /* the teacher's shelf: read, correct, approve, publish or take back */
  manage() {
    const lv = cm.lv || S.level || 5, keys = allKeys().filter(k => +k.split('@')[1].split('~')[0] === lv && (!cm.st || contentOf(k).st === cm.st) && (!cm.q || (nameOf(k) + (SK(k.split('@')[0]) || { vi: '' }).vi).toLowerCase().includes(cm.q.toLowerCase()))), key = keys.includes(cm.key) ? cm.key : keys[0], c = key && contentOf(key); cm.key = key;
    const n = s => allKeys().filter(k => +k.split('@')[1].split('~')[0] === lv && contentOf(k).st === s).length;
    return `${A.scene('hall')}${bar('Quản lý nội dung', { back: 'go:hall', label: 'Về sảnh' })}<div class="tabs">${[4, 5, 7].map(l => btn('cmlv:' + l, RD.LEVELS[l][0], l === lv ? 'go' : '')).join('')}<i class="sp"></i>${Object.entries(STV).map(([k, t]) => btn('cmst:' + k, `${t} ${n(k)}`, cm.st === k ? 'gold' : '')).join('')}${btn('matrix', 'Bảng bao phủ')}</div>
      <div class="cman"><div class="panel clist2"><input id="cmq" value="${esc(cm.q)}" placeholder="Tìm tên quái, bẫy" aria-label="Tìm bài">${keys.map(k => btn('cmpick:' + k, `<span>${esc(nameOf(k))}</span>${chipOf(contentOf(k))}`, k === key ? 'on' : '')).join('') || '<p>Không có bài nào.</p>'}</div>
      <div class="panel cbody">${c ? `<div class="cmhd"><h3>${esc(nameOf(key))}</h3>${chipOf(c)}</div><p class="dim">${SK(key.split('@')[0]) ? `${esc(SK(key.split('@')[0]).vi)}, phòng nền ${W.rooms.find(r => r.id === SK(key.split('@')[0]).room).name}. ` : ''}${srcOf(key)}${c.at && c.st !== 'draft' ? ` ${STV[c.st]} ngày ${day(c.at)}.` : ''}</p>${bodyView(key)}${c.old.length ? `<h4>Bản cũ</h4>${c.old.map((o, i) => btn('cmold:' + i, `Bản ${o.rev}`, 'mini')).join('')}` : ''}` : ''}</div></div>
      <div class="foot">${c ? `${btn('cmtry:' + key, 'Chơi thử ở lớp mẫu')}${c.st === 'draft' ? btn('cmset:reviewed', 'Duyệt bài này') : ''}${c.st === 'reviewed' ? btn('cmset:draft', 'Trả về nháp') + btn('cmset:published', 'Xuất bản', 'go') : ''}${c.st === 'published' ? btn('cmset:draft', 'Thu hồi') : ''}` : ''}</div>`;
  }
});
const srcOf = key => { const [a, b] = key.split('@'); return a[0] === 'g' ? key === 'gate@5~kynhong' ? 'Nguồn: tệp pilot.json của thầy cô.' : 'Nguồn: Claude soạn.' : +b === 5 ? 'Nguồn: tệp lessons.json của thầy cô, phần thẻ và bài luyện thêm do Claude soạn.' : 'Nguồn: Claude soạn.'; };
after.manage = () => { const e = $('#cmq'); if (e) e.oninput = () => { cm.q = e.value; const p = e.selectionStart; draw(); const x = $('#cmq'); x.focus(); x.setSelectionRange(p, p); }; };
/* how much there is for every skill, difficulty and state. An empty place is said, never hidden */
const cover = () => Object.keys(CURR.skills).map(s => [s, ...[4, 5, 7].map(lv => { const l = keysOf(s, lv).map(contentOf).filter(Boolean); return l.length ? { st: ['draft', 'reviewed', 'published'].find(st => l.some(c => c.st === st)), n: l.length, q: l.reduce((a, c) => a + 2 + c.body.v.length, 0) } : null; })]);
Object.assign(O, {
  matrix: () => `<h2>Bảng bao phủ nội dung</h2><div class="scroll"><table class="tb"><tr><th>Kỹ năng</th>${[4, 5, 7].map(l => `<th>${RD.LEVELS[l][0]}</th>`).join('')}</tr>${cover().map(([s, ...l]) => `<tr><td>${s} ${SK(s).vi}</td>${l.map(x => `<td>${x ? `<span class="chip c-${x.st}">${STV[x.st]}</span> ${x.n} dạng bài, ${x.q} câu` : '<b>Thiếu</b>'}</td>`).join('')}</tr>`).join('')}</table><table class="tb"><tr><th>Thủ vệ</th>${[4, 5, 7].map(l => `<th>${RD.LEVELS[l][0]}</th>`).join('')}</tr>${W.bosses.map(b => `<tr><td>${b.type}</td>${[4, 5, 7].map(lv => `<td>${RD.inLevel(b.id, lv) ? gateKeys(b.id, lv).map(k => { const c = contentOf(k); return c ? `<span class="chip c-${c.st}">${STV[c.st]}</span>` : '<b>Thiếu</b>'; }).join(' ') : 'Không có ở mức này'}</td>`).join('')}</tr>`).join('')}</table></div><div class="row">${btn('close', 'Đóng', 'go')}</div>`,
  cmedit() {
    const u = contentOf(cm.key).body, w = ov.w, f = (n, t, v, big) => `<label class="fld"><span>${t}</span>${big ? `<textarea data-f="${n}" rows="${big}">${esc(v)}</textarea>` : `<input data-f="${n}" value="${esc(v)}">`}</label>`; let in2;
    if (w === 'o') in2 = f('p', 'Câu hỏi miệng', u.o[0]) + f('r', 'Ý cần nghe', u.o[1]);
    else if (w[0] === 'g') { const q = u.groups[0].questions[+w.slice(1)]; in2 = f('q', 'Câu hỏi', q.q || '') + f('a', 'Đáp án', q.a) + f('hl', 'Câu dẫn chứng trong bài', [].concat(q.hl || '').join(' | '), 2) + f('why', 'Giải thích', q.why || q.sum || '', 2); }
    else { const q = partAt(u, w), g = typeof q[2] === 'string'; in2 = f('s', 'Đoạn đọc', q[0], 4) + f('q', 'Câu hỏi', q[1]) + (g ? f('l', 'Giới hạn', q[2].slice(4)) + f('a', 'Đáp án, cách nhau bằng dấu |', [].concat(q[3]).join(' | ')) : f('o', 'Lựa chọn, mỗi dòng một ý, đáp án đúng có dấu * ở đầu', q[2].map((x, i) => ([].concat(q[3]).includes(i) ? '*' : '') + x).join('\n'), 4)) + f('hl', 'Câu dẫn chứng, chép nguyên văn', q[5], 2) + f('why', 'Giải thích', q[4], 2); }
    return `<h2>Sửa ${esc(nameOf(cm.key))}</h2><div class="flds">${in2}</div><p>Bản sửa là bản nháp mới, cần duyệt lại. Bản cũ vẫn xem được.</p><div class="row">${btn('close', 'Huỷ')}${btn('cmsave', 'Lưu bản mới', 'go')}</div>`;
  },
  cmold() { const c = contentOf(cm.key), o = c.old[ov.i]; return `<h2>Bản ${o.rev}, ${STV[o.st].toLowerCase()}</h2><div class="scroll src">${esc(JSON.stringify(o.body, null, 1))}</div><div class="row">${btn('close', 'Đóng', 'go')}</div>`; }
});
Object.assign(D, {
  cmlv(l) { cm.lv = +l; draw(); }, cmst(s) { cm.st = cm.st === s ? '' : s; draw(); }, cmpick(...k) { cm.key = k.join(':'); draw(); },
  matrix() { ov = { t: 'matrix' }; draw(); }, cmold(i) { ov = { t: 'cmold', i: +i }; draw(); }, cmedit(w) { ov = { t: 'cmedit', w }; draw(); },
  cmset(st) { const c = contentOf(cm.key); if (st === 'published' && c.st !== 'reviewed') return toast('Cần duyệt trước khi xuất bản.'); if (st !== 'draft') { const f = faultsOf(cm.key); if (f.length) return toast(f[0]); } mark(cm.key, st); save(); draw(); },
  cmsave() {
    const v = n => { const e = document.querySelector(`[data-f="${n}"]`); return e ? e.value.trim() : ''; }, u = SAVE.copy(contentOf(cm.key).body), w = ov.w;
    if (w === 'o') u.o = [v('p'), v('r')]; else if (w[0] === 'g') { const q = u.groups[0].questions[+w.slice(1)]; Object.assign(q, { ...(v('q') ? { q: v('q') } : {}), a: v('a'), hl: v('hl').includes('|') ? v('hl').split('|').map(x => x.trim()) : v('hl') }); q[q.sum !== undefined ? 'sum' : 'why'] = v('why'); }
    else { const old = partAt(u, w), g = typeof old[2] === 'string', l = v('o').split('\n').map(x => x.trim()).filter(Boolean), q = [v('s'), v('q'), g ? 'gap:' + v('l') : l.map(x => x.replace(/^\*/, '').trim()), g ? v('a').split('|').map(x => x.trim()).filter(Boolean) : (k => k.length > 1 ? k : k.length ? k[0] : -1)(l.flatMap((x, i) => x[0] === '*' ? [i] : [])), v('why'), v('hl')]; if (w[0] === 'v') u.v[+w[1]] = q; else u[w] = q; }
    const bad = bodyFaults(cm.key, u); if (bad.length) return toast(bad[0]); revise(cm.key, u); ov = null; save(); draw(); toast('Đã lưu thành bản nháp mới.');
  },
  cmtry(...k) { const key = k.join(':'), [a, b] = key.split('@'); sandbox(+b.split('~')[0]); if (a[0] === 'g') return D.gate(b.split('~')[1], key); if (b.includes('~')) { const id = CURR.routes[b.split('~')[1]].boss; return D.lesson(id, a); } const id = W.bosses.find(x => RD.inLevel(x.id, S.level) && LEARN.nodes(x.id, wayOf(x.id)).includes(a)); if (!id) return toast('Kỹ năng này không nằm trên đường nào ở mức này.'); D.lesson(id.id, a); }
});
function bodyFaults(key, u) {
  const out = []; if (!u.t) { const g = u.groups[0], secs = Object.fromEntries(Object.entries(u.secs).map(([k, p]) => [k, [].concat(p)])); g.questions.forEach((q, i) => RD.faults(g, q, secs).filter(f => f.hard).forEach(f => out.push(`Câu ${i + 1}: ${f.t}.`))); return out; }
  [['Tự thử', u.t], ['Phản công', u.a], ...u.v.map((q, i) => ['Luyện thêm ' + (i + 1), q])].forEach(([t, q]) => { if (!q[0] || !q[1]) out.push(t + ': thiếu đoạn hoặc câu hỏi.'); if (typeof q[2] === 'string' ? !q[3].length : q[2].length < 2 || [].concat(q[3]).some(i => !q[2][i])) out.push(t + ': chưa có đáp án đúng.'); if (!q[5] || !q[0].includes(q[5])) out.push(t + ': câu dẫn chứng không có trong đoạn.'); }); return out;
}
const faultsOf = key => bodyFaults(key, contentOf(key).body);
/* the practice class: invented students, everything in it stays in it, drafts can be played */
function sandbox(lv) {
  let id = S.order.find(x => classAt(x).sand); if (!id) { id = 'cthu'; S.shelf[id] = { ...freshClass('Lớp chơi thử', W.sample.students.concat(['Sơn', 'Tú', 'Uyên', 'Việt', 'Yến'])), sand: true }; S.order.push(id); }
  if (S.id !== id) openClass(id); S.told = true; if (lv && lv !== S.level) setLevel(lv); if (!S.level) setLevel(5); if (!S.squads) splitTeams(5, 'even'); save();
}
D.sandbox = () => { sandbox(); go('map'); toast('Lớp chơi thử: tên giả, không ghi vào lớp thật.'); };
