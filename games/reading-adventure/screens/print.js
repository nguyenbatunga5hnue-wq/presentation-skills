/* The passage on paper: A4 pages with the paragraph letters, and lines where a student writes the answers and where they were found.
   The pages are painted on a canvas and put into a PDF as pictures, so that Vietnamese letters look the same everywhere. */
const SHEET = { w: 1654, h: 2339, m: 130 }; /* A4 at 200 dots per inch */
async function sheetPages(p, key) {
  const { w, h, m } = SHEET, F = '"Be Vietnam Pro",sans-serif', fonts = ['500 34px ', '700 34px ', '800 54px ']; try { await Promise.all(fonts.map(f => document.fonts.load(f + F, 'Aă'))); } catch (e) { }
  const pages = []; let x, y; const page = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.textBaseline = 'alphabetic'; pages.push(c); y = m; };
  const put = (t, X, f, al = 'left') => { x.font = f + F; x.textAlign = al; x.fillText(t, X, y); }, rule = (X, Y, to) => { x.strokeStyle = '#777'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(to, Y); x.stroke(); };
  const wrap = (t, f, width) => { x.font = f + F; const out = []; let l = ''; for (const k of String(t).split(/\s+/)) { if (l && x.measureText(l + ' ' + k).width > width) { out.push(l); l = k; } else l = l ? l + ' ' + k : k; } if (l) out.push(l); return out; };
  page(); y += 10; if (key) { put('ĐÁP ÁN VÀ LỜI GIẢI, CHỈ DÀNH CHO GIÁO VIÊN', m, fonts[1]); y += 80; } else { put('Họ tên:', m, fonts[0]); rule(m + 140, y + 6, w - m - 420); put('Lớp:', w - m - 380, fonts[0]); rule(w - m - 295, y + 6, w - m); y += 110; }
  for (const l of wrap(p.paper, fonts[2], w - 2 * m)) { put(l, m, fonts[2]); y += 68; } y += 24;
  const left = m + 80, LH = 55, room = n => { if (y + n > h - m) { page(); y += 20; } }; let part = '';
  if (!key) for (const [k, paras] of Object.entries(p.passage)) {
    const no = /^\d/.test(k) ? k[0] : ''; if (no && no !== part) { part = no; room(200); y += 20; put('Bài ' + no, m, fonts[2]); y += 80; }
    paras.forEach((t, i) => { const lines = wrap(t, fonts[0], w - m - left); room(LH * Math.min(2, lines.length)); if (!i) put(k.replace(/^\d/, ''), m, fonts[1]); lines.forEach(l => { room(0); put(l, left, fonts[0]); y += LH; }); y += 30; });
  }
  /* the questions, with their options; on the teacher's copy the answer, the proof and the reason follow each one */
  const text = (t, X, f = fonts[0], ink = '#111') => { const l = wrap(t, f, w - m - X); room(LH * Math.min(2, l.length)); x.fillStyle = ink; l.forEach(z => { room(0); x.fillStyle = ink; put(z, X, f); y += LH; }); x.fillStyle = '#111'; };
  const n = p.questions.length; let grp = -1; y += 30; if (!key) { room(picOf(p, p.questions[0]) ? 1100 : 300); put('Câu hỏi', m, fonts[2]); y += 80; }
  for (const [i, q] of p.questions.entries()) {
    const K = KD(p, q), o = RD.options(p, q), own = !!q.o, g = q.g ?? 0;
    if (g !== grp) { grp = g; const pic = picOf(p, q), last = p.questions.reduce((z, y2, j) => (y2.g ?? 0) === g ? j : z, i); room(260); y += 14; text(`Câu ${i + 1}${last > i ? ' đến ' + (last + 1) : ''}. ${K.name}${q.limit ? '. ' + q.limit : ''}`, m, fonts[1]);
      if (pic) try { const im = new Image(); im.src = A.url(pic); await im.decode(); const W2 = Math.min(w - 2 * m, im.width * 1.4), H2 = im.height * W2 / im.width; room(H2 + 20); x.drawImage(im, m, y - 34, W2, H2); const k2 = W2 / ASSETS.list[pic].w; p.questions.forEach((z, j) => { if ((z.g ?? 0) !== g || !z.pin) return; const [nx, ny, tx, ty] = z.pin.map((v, q3) => v * k2 + (q3 % 2 ? y - 34 : m)); x.strokeStyle = '#111'; x.lineWidth = 5; x.beginPath(); x.moveTo(nx, ny); x.lineTo(tx, ty); x.stroke(); x.beginPath(); x.arc(tx, ty, 9, 0, 7); x.fillStyle = '#111'; x.fill(); x.beginPath(); x.arc(nx, ny, 30, 0, 7); x.fillStyle = '#fff'; x.fill(); x.stroke(); x.fillStyle = '#111'; x.font = fonts[1] + F; x.textAlign = 'center'; x.fillText(String(j + 1), nx, ny + 12); }); y += H2 + 20; } catch (e) { }
      if (!key && !own && Object.keys(o).length && kindOf(p, q) !== 'tfng') { Object.entries(o).forEach(([k, t]) => text(t && t !== k ? `${k}.  ${t}` : k, m + 40)); y += 14; } else if (!key && kindOf(p, q) === 'tfng') text(Object.keys(o).join(' / '), m + 40); }
    const say = q.q || (kindOf(p, q) === 'headings' ? 'Đoạn ' + [].concat(q.sec).join(', ') : ''); room(LH * (own && !key ? 2 + Object.keys(o).length : 2)); put(`${i + 1}.`, m, fonts[1]); text(say, left); if (own && !key) Object.entries(o).forEach(([k, t]) => text(`${k}.  ${t}`, left + 30));
    if (key) { text(`Đáp án: ${[q.a, ...(q.also || [])].join(' / ')}${o[q.a] && o[q.a] !== q.a ? '. ' + o[q.a] : ''}`, left, fonts[1]); const ng = q.a === 'NOT GIVEN'; if (ng && q.known) text('Bài đã cho biết: ' + q.known, left); if (ng && q.lack) text('Còn thiếu: ' + q.lack, left); [].concat(q.hl || []).filter(Boolean).forEach(h => { const k = secsOf(p, q).find(k => p.passage[k].some(t => t.includes(h))); text(`${ng ? 'Bối cảnh' : 'Dẫn chứng'}${k ? ', đoạn ' + k : ''}: “${h}”`, left); }); (q.para || []).forEach(z => text(`${z[0]} = ${z[1]}`, left)); if (q.why || q.sum) text(q.why || q.sum, left); (q.traps || []).forEach(z => text(`Bẫy ${z[0]}: ${z[1]}`, left)); y += 22; }
    y += 10;
  }
  if (!key) {
    const H = 66, cols = [m, m + 100, m + 400, m + 700, w - m]; room(H * Math.min(n + 1, 14) + 40); y += 30;
    const line = cells => { const top = y; x.strokeStyle = '#333'; x.lineWidth = 2; cols.slice(0, 4).forEach((c, i) => x.strokeRect(c, top, cols[i + 1] - c, H)); y = top + 45; cells.forEach((t, i) => t && put(t, cols[i] + 18, i || cells[1] ? fonts[1] : fonts[0])); y = top + H; };
    const head = ['Câu', 'Tự chọn', 'Đội chọn', 'Dẫn chứng']; line(head); for (let i = 0; i < n; i++) { if (y + H > h - m) { page(); line(head); } line([String(i + 1)]); }
  }
  if (pages.length > 1) pages.forEach((c, i) => { x = c.getContext('2d'); y = h - 70; put(`${i + 1}/${pages.length}`, w / 2, fonts[0], 'center'); });
  return pages;
}
/* the smallest PDF that holds one JPEG for each page */
async function pdfOf(pages) {
  const E = new TextEncoder(), out = [], at = []; let size = 0; const add = x => { const b = typeof x === 'string' ? E.encode(x) : x; out.push(b); size += b.length; }, obj = (n, ...body) => { at[n] = size; add(n + ' 0 obj\n'); body.forEach(add); add('\nendobj\n'); };
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  for (const [i, c] of pages.entries()) {
    const n = 3 + i * 3, jpg = new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .85))).arrayBuffer()), draw = 'q 595 0 0 842 0 0 cm /P Do Q';
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</P ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
    obj(n + 1, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream'); obj(n + 2, `<</Length ${draw.length}>>\nstream\n${draw}\nendstream`);
  }
  const x = size, n = at.length; add(`xref\n0 ${n}\n0000000000 65535 f \n${at.slice(1).map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(out, { type: 'application/pdf' });
}
const plainName = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'bai-doc';
let printing = false;
D.sheets = async (id, key) => {
  if (printing) return; printing = true; toast(key ? 'Đang làm lời giải cho giáo viên.' : 'Đang làm phiếu bài đọc.');
  try {
    const p = packOf(id), data = await pdfOf(await sheetPages(p, key)), filename = `${key ? 'loi-giai' : 'phieu'}-${plainName(p.paper)}.pdf`; let dl = null; try { dl = window.claude && claude.use ? await claude.use('downloads') : null; } catch (e) { }
    if (dl) await dl.save({ filename, data }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    toast('Đã lưu phiếu PDF, mở ra để in.');
  } catch (e) { toast(e && /declin|cancel|denied/i.test(e.code || '') ? 'Chưa lưu phiếu.' : 'Chưa lưu được phiếu. Thử lại nhé.'); }
  printing = false;
};
