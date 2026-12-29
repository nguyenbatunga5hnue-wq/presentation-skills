/* A reading from a file: PDF, Markdown or plain text. The file's own questions are kept.
   file -> text (pdf.js in lib/, loaded on first use; scanned pages are read by Claude as pictures) -> RD.passages finds the reading passages -> the teacher picks one if there are several
   -> Claude copies the passage out (RD.askText) and puts its questions into the game's form (RD.askKeep) -> RD.take checks everything against the passage -> the checking screen. */
let src = null; /* { rid, name, text, key, parts }: what was read from the file; not saved */
const SCAN_MAX = 12, loadPdf = () => window.pdfjsLib ? Promise.resolve(pdfjsLib) : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/pdf.min.js'; s.onload = () => { pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; ok(pdfjsLib); }; s.onerror = no; document.head.append(s); });
/* the pieces of a page in reading order: two columns are read one after the other when a clear gap runs down the middle */
function pageText(items, w) {
  const all = items.filter(i => i.str.trim()).map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width, h: i.height || Math.abs(i.transform[3]) || 10 })); if (!all.length) return '';
  const mid = w / 2, cross = all.filter(i => i.x < mid - 6 && i.x + i.w > mid + 6).length, left = all.filter(i => i.x + i.w <= mid + 6), right = all.filter(i => i.x >= mid - 6);
  const lines = a => { const rows = []; a.sort((p, q) => q.y - p.y || p.x - q.x).forEach(i => { const r = rows[rows.length - 1]; if (r && Math.abs(r.y - i.y) < i.h * .5) r.a.push(i); else rows.push({ y: i.y, h: i.h, a: [i] }); });
    return rows.map((r, k) => { r.a.sort((p, q) => p.x - q.x); let t = '', end = null; r.a.forEach(i => { t += (end !== null && i.x - end > i.h * .15 && !/\s$/.test(t) ? i.x - end > i.h * 2 ? '   ' : ' ' : '') + i.s; end = i.x + i.w; }); const up = rows[k - 1]; return (up && up.y - r.y > r.h * 1.75 ? '\n' : '') + t.trim(); }).join('\n'); };
  return cross < all.length * .06 && left.length > 12 && right.length > 12 ? lines(left) + '\n' + lines(right) : lines(all);
}
async function pdfText(file, say, claude) {
  const lib = await loadPdf(), doc = await lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise, out = [];
  for (let n = 1; n <= doc.numPages; n++) { say(`Đang đọc trang ${n}/${doc.numPages}`); const p = await doc.getPage(n); out.push(pageText((await p.getTextContent()).items, p.view[2] - p.view[0])); }
  if (out.join('').replace(/\s/g, '').length > doc.numPages * 90) return out.join('\n\n');
  /* pictures of pages */
  const cap = claude && await claude.limits().catch(() => null), im = cap && cap.images; if (!im) throw { say: 'File này là ảnh chụp, không có chữ để lấy. Hãy dùng PDF có chữ hoặc file MD.' };
  if (doc.numPages > SCAN_MAX) throw { say: `File ảnh chụp này có ${doc.numPages} trang. Hãy cắt riêng các trang của một passage và phần đáp án, tối đa ${SCAN_MAX} trang.` };
  const text = [], step = Math.min(2, im.maxCount);
  for (let n = 1; n <= doc.numPages; n += step) {
    say(`Claude đang đọc ảnh trang ${n}/${doc.numPages}`); const pics = [];
    for (let k = n; k < n + step && k <= doc.numPages; k++) { const p = await doc.getPage(k), v = p.getViewport({ scale: 1 }), vp = p.getViewport({ scale: 1500 / Math.max(v.width, v.height) }), c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await p.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; pics.push(await new Promise(r => c.toBlob(r, 'image/jpeg', .88))); }
    text.push((await claude('These pictures are consecutive pages of an IELTS Reading file. Type out all their text in reading order, word for word, with a blank line between paragraphs. Write gaps as ______. Add nothing else.', { images: pics, cache: false })).text);
  }
  return RD.plainMd(text.join('\n\n'));
}
const claudeHere = async () => { try { return window.claude && claude.use ? await claude.use('sample') : null; } catch (e) { return null; } };
const sayFile = t => { desk.say = t; const e = $('#fsay'); if (e) e.textContent = t || ''; };
async function openFile(file) {
  if (!file || desk.reading || desk.job && desk.job.on) return; const kind = (/\.(pdf|md|markdown|txt)$/i.exec(file.name) || [])[1]; if (!kind) return toast('Hãy chọn file PDF, MD hoặc TXT.');
  if (file.size > 60e6) return toast('File quá lớn, tối đa 60 MB.'); desk.reading = true; let text = '';
  try { text = /pdf/i.test(kind) ? await pdfText(file, sayFile, await claudeHere()) : RD.plainMd(await file.text()); } catch (e) { desk.reading = false; sayFile(''); return toast(e && e.say || (e && AIERR[e.code]) || (e && e.name === 'PasswordException' ? 'File PDF này có mật khẩu.' : 'Không mở được file này.')); }
  desk.reading = false; sayFile(''); const parts = RD.passages(text); if (!parts.length || RD.words(text) < 60) return toast('Không thấy bài đọc nào trong file này.');
  src = { name: file.name, parts }; if (S.view === 'trip' && parts.length < 2) return tripPart(0); if (parts.length > 1) { ov = { t: 'parts' }; return draw(); } usePart(0);
}
/* without Claude: the text before the first set of questions, as well as it can be told */
function roughText(text) { const l = text.split('\n'), k = l.findIndex((x, i) => i && /^\W*questions?\s+\d/i.test(x) && l.slice(0, i).join(' ').length > 900); return RD.split(l.slice(0, k < 0 ? l.length : k).filter(x => !/^\W*READING\s+PASSAGE|spend about 20 minutes|^\W*(test\s*)?\d+\W*$|based on Reading|Passage \d+ below/i.test(x)).join('\n')); }
async function usePart(i) {
  if (S.view === 'keep' || S.view === 'read' && !desk.manual) { const p = src.parts[i]; let r = READS[S.arg]; if (!r || Object.keys(r.packs).length) r = newRead({ level: S.level || 5, ...(r && r.only && { only: r.only }) }); r.title = ''; ov = null; return kSource(r, p, src.name); }
  if (S.view === 'trip') return tripPart(i); const p = src.parts[i]; let r = READS[S.arg]; if (S.view !== 'read' || !r || r.trip || Object.keys(r.packs).length || !r.draft && r.text) { r = newRead({ ...(S.level && { level: S.level }), ...(r && r.only && { only: r.only }) }); S.view = 'read'; S.arg = r.id; }
  ov = null; Object.assign(src, { rid: r.id, text: p.text, key: p.key }); const id = desk.picks[0] || (nextBoss() ? nextBoss().id : 'sau'); desk = { ...desk, rid: r.id, picks: [id] }; await keepFile(r, id);
}
async function keepFile(r, id) {
  const ctl = new AbortController(), job = desk.job = { rid: r.id, on: true, ctl, file: true, rows: { [id]: { say: 'Đang chờ', busy: true } } }; draw();
  const set = x => { job.rows[id] = x; paintJobs(r); }, sample = await claudeHere(), { text, key, name } = src;
  const stop = () => { job.on = false; if (S.view === 'read' && S.arg === r.id && !ov) draw(); };
  if (!sample) { const x = roughText(text); Object.assign(r, { title: x.title || r.title, secs: x.secs, text: textOf(x.secs) }); saveRead(r); set({ say: 'Chỗ này không gọi được Claude. Dùng “Soạn ở nơi khác”.', bad: true }); return stop(); }
  const ask = (q, onText) => sample.json(q, { cache: false, signal: ctl.signal, ...(onText && { onText }) });
  try {
    if (!RD.size(r.secs)) { set({ say: 'Đang tách bài đọc', busy: true }); const x = RD.takeText(await ask(RD.askText({ text }))); if (RD.size(x.secs) < 60) { set({ say: 'Không tách được bài đọc trong file này.', bad: true }); return stop(); } Object.assign(r, { title: x.title || r.title || name.replace(/\.\w+$/, ''), secs: x.secs, text: textOf(x.secs) }); saveRead(r); if (S.view === 'read' && S.arg === r.id && !ov) draw(); }
    set({ say: 'Đang lấy câu hỏi trong file', busy: true }); let was = 0;
    const raw = RD.take(await ask(RD.askKeep({ title: r.title, secs: r.secs, text, key }), ({ text: t }) => { const k = (t.match(/"hl"/g) || []).length; if (k !== was) { was = k; set({ say: `Đang lấy câu ${k}`, busy: true }); } }), r.secs, null);
    if (!raw.groups.length) { set({ say: 'File này không có câu hỏi. Bấm “AI soạn câu hỏi” để soạn mới.', bad: true }); return stop(); }
    raw.whole = name; packIn(r, id, raw); saveRead(r); set({ say: 'Đang tạo quái canh vũ khí', busy: true }); let late = '';
    try { const kinds = [...new Set(raw.groups.map(g => g.t))]; Object.assign(raw, RD.takeQuests(await ask(RD.askQuests({ title: r.title, secs: r.secs, kinds, level: r.level, eg: stockOf(RD.KINDS[kinds[0]].boss).quests })), r.secs)); saveRead(r); } catch (e) { if (e && e.code === 'cancelled') throw e; late = 'Có câu hỏi rồi. Quái canh vũ khí dùng tạm câu có sẵn.'; }
    set(late ? { say: late } : {}); forItsLevel(r, id); SFX.ding();
  } catch (e) { set(e && e.code === 'cancelled' ? { say: r.packs[id] ? '' : 'Đã dừng', bad: !r.packs[id] } : { say: AIERR[e && e.code] || 'Mất kết nối giữa chừng. Bấm thử lại.', bad: true }); }
  stop();
}
Object.assign(D, {
  pickfile() { const e = $('#rfile'); if (e) e.click(); },
  usepart: i => usePart(+i),
  /* a passage written for the difficulty; what stands in the title is taken as the topic */
  async aipassage() {
    const r = READS[S.arg]; if (desk.reading || desk.job && desk.job.on) return; if (RD.size(r.secs) && !sure('aip', 'Bài đang có trong ô sẽ bị thay.')) return;
    const sample = await claudeHere(); if (!sample) return toast('Chỗ này không gọi được Claude.'); desk.reading = true; sayFile(`Claude đang viết bài đọc mức ${RD.LEVELS[r.level][0]}`);
    try { const x = RD.takeText(await sample.json(RD.askPassage({ level: r.level, topic: r.title }), { cache: false })); if (RD.size(x.secs) < 60) throw {}; Object.assign(r, { title: x.title, secs: x.secs, text: textOf(x.secs), packs: {}, src: null }); saveRead(r); SFX.ding(); } catch (e) { toast(AIERR[e && e.code] || 'Chưa viết được bài. Bấm lại để thử.'); }
    desk.reading = false; sayFile(''); if (['read', 'trip'].includes(S.view) && !ov) draw();
  }
});
Object.assign(O, { parts: () => `<h2>Chọn bài đọc</h2><div class="partsl scroll">${src.parts.map((p, i) => btn('usepart:' + i, `<b>${esc(p.label)}</b><small>${p.to ? `Câu ${p.from} đến ${p.to}` : 'Chưa thấy số câu'}${p.key ? ', có đáp án' : ''}</small>`)).join('')}</div><div class="row">${btn('close', 'Đóng')}</div>` });
document.addEventListener('change', e => { if (e.target.id === 'rfile') { const f = e.target.files[0]; e.target.value = ''; openFile(f); } else if (e.target.dataset.move) { const r = READS[S.arg], a = e.target.dataset.move, b = e.target.value; if (!r || a === b) return; if (r.packs[b] && !sure('mv' + b, `${boss(b).name} đã có câu hỏi của bài này, sẽ bị thay.`)) return draw(); r.packs[b] = r.packs[a]; delete r.packs[a]; if (playing(r.id, a)) D.choose(a, ''); desk.job = null; saveRead(r); draw(); } });
/* a file can also be dropped anywhere on the screen */
['dragover', 'drop'].forEach(k => document.addEventListener(k, e => { if (!['read', 'reads', 'trip', 'keep'].includes(S.view)) return; e.preventDefault(); if (k === 'drop' && e.dataTransfer.files[0]) { if (S.view === 'reads') D.keepnew(); else if (S.view === 'trip' && READS[S.arg].stages) D.newtrip(); openFile(e.dataTransfer.files[0]); } }));
