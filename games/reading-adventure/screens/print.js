/* The passage on paper: A4 pages with the paragraph letters, and lines where a student writes the answers and where they were found.
   The pages are painted on a canvas and put into a PDF as pictures, so that Vietnamese letters look the same everywhere. */
const SHEET = { w: 1654, h: 2339, m: 130 }; /* A4 at 200 dots per inch */
async function sheetPages(p) {
  const { w, h, m } = SHEET, F = '"Be Vietnam Pro",sans-serif', fonts = ['500 34px ', '700 34px ', '800 54px ']; try { await Promise.all(fonts.map(f => document.fonts.load(f + F, 'Aă'))); } catch (e) { }
  const pages = []; let x, y; const page = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.textBaseline = 'alphabetic'; pages.push(c); y = m; };
  const put = (t, X, f, al = 'left') => { x.font = f + F; x.textAlign = al; x.fillText(t, X, y); }, rule = (X, Y, to) => { x.strokeStyle = '#777'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(to, Y); x.stroke(); };
  const wrap = (t, f, width) => { x.font = f + F; const out = []; let l = ''; for (const k of String(t).split(/\s+/)) { if (l && x.measureText(l + ' ' + k).width > width) { out.push(l); l = k; } else l = l ? l + ' ' + k : k; } if (l) out.push(l); return out; };
  page(); y += 10; put('Họ tên:', m, fonts[0]); rule(m + 140, y + 6, w - m - 420); put('Lớp:', w - m - 380, fonts[0]); rule(w - m - 295, y + 6, w - m); y += 110;
  for (const l of wrap(p.paper, fonts[2], w - 2 * m)) { put(l, m, fonts[2]); y += 68; } y += 24;
  const left = m + 80, LH = 55, room = n => { if (y + n > h - m) { page(); y += 20; } }; let part = '';
  for (const [k, paras] of Object.entries(p.passage)) {
    const no = /^\d/.test(k) ? k[0] : ''; if (no && no !== part) { part = no; room(200); y += 20; put('Bài ' + no, m, fonts[2]); y += 80; }
    paras.forEach((t, i) => { const lines = wrap(t, fonts[0], w - m - left); room(LH * Math.min(2, lines.length)); if (!i) put(k.replace(/^\d/, ''), m, fonts[1]); lines.forEach(l => { room(0); put(l, left, fonts[0]); y += LH; }); y += 30; });
  }
  const n = p.questions.length, H = 66, cols = [m, m + 110, m + 720, w - m]; room(H * Math.min(n + 1, 14) + 40); y += 30;
  const line = cells => { const top = y; x.strokeStyle = '#333'; x.lineWidth = 2; cols.slice(0, 3).forEach((c, i) => x.strokeRect(c, top, cols[i + 1] - c, H)); y = top + 45; cells.forEach((t, i) => t && put(t, cols[i] + 18, i || cells[1] ? fonts[1] : fonts[0])); y = top + H; };
  const head = ['Câu', 'Đáp án', 'Đoạn và câu dẫn chứng']; line(head); for (let i = 0; i < n; i++) { if (y + H > h - m) { page(); line(head); } line([String(i + 1)]); }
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
D.sheets = async id => {
  if (printing) return; printing = true; toast('Đang làm phiếu bài đọc.');
  try {
    const p = packOf(id), data = await pdfOf(await sheetPages(p)), filename = `phieu-${plainName(p.paper)}.pdf`; let dl = null; try { dl = window.claude && claude.use ? await claude.use('downloads') : null; } catch (e) { }
    if (dl) await dl.save({ filename, data }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    toast('Đã lưu phiếu PDF, mở ra để in.');
  } catch (e) { toast(e && /declin|cancel|denied/i.test(e.code || '') ? 'Chưa lưu phiếu.' : 'Chưa lưu được phiếu. Thử lại nhé.'); }
  printing = false;
};
