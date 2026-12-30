/* The teacher's own readings: the list, one reading (paste, pick the bosses, let the AI write), and the questions to check and correct.
   READS (core.js) holds { id, title, text, secs, level, packs: { boss: raw pack }, ts }; a deleted one stays as { id, gone, ts } so that other machines hear of it.
   Each is kept in the browser and as one document, saves2/<id>, in the artifact's db. The readings from before the upgrade (saves/<id>, RKEY1) are only read. S.use = { boss: reading } says what a class plays. */
const RKEY1 = 'ielts-reading-adventure:readings:v1', RKEY = 'ielts-reading-adventure:readings:v2', own = () => Object.values(READS).filter(r => !r.gone && !r.draft).sort((a, b) => b.ts - a.ts);
try { Object.assign(READS, JSON.parse(localStorage.getItem(RKEY) || localStorage.getItem(RKEY1)) || {}); } catch (e) { }
let desk = { rid: null, picks: [], n: 8, sel: null, job: null }, rsaveT, rwriting = false; const rdirty = new Set();
const keepReads = () => { try { localStorage.setItem(RKEY, JSON.stringify(Object.fromEntries(Object.entries(READS).filter(x => !x[1].draft)))); } catch (e) { toast('Máy này hết chỗ lưu. Hãy xoá bớt bài đọc cũ.'); } };
async function pushReads() { if (!db || rwriting) return; rwriting = true; while (rdirty.size && db) { const id = [...rdirty][0]; rdirty.delete(id); try { await db.doc(DOCS + id).set({ json: JSON.stringify(READS[id]), ts: READS[id].ts }); } catch (e) { rdirty.add(id); toast('Chưa lưu được bài đọc vào tài khoản. Bài vẫn được giữ trên máy này.'); break; } } rwriting = false; }
function saveRead(r) { delete r.draft; r.ts = Math.max(Date.now(), (r.ts || 0) + 1); rdirty.add(r.id); clearTimeout(rsaveT); rsaveT = setTimeout(() => { keepReads(); pushReads(); }, 700); }
addEventListener('pagehide', () => { if (rdirty.size) keepReads(); });
/* called by core.js once the account's storage answers: the newer copy of each reading wins */
async function syncReads() {
  try {
    const [snap, old] = await Promise.all(['saves2', 'saves'].map(c => db.collection(c).get())), there = {};
    [...snap.docs, ...old.docs].forEach((d, i) => { const isOld = i >= snap.docs.length; try { const x = d.data(), r = JSON.parse(x.json); if (!r || typeof r.id !== 'string' || !/^r-/.test(r.id)) return; if (!isOld) there[r.id] = 1; if (!READS[r.id] || READS[r.id].ts < r.ts) READS[r.id] = r; else if (!isOld && READS[r.id].ts > r.ts) rdirty.add(r.id); } catch (e) { } });
    if (!(snap.metadata && snap.metadata.fromCache)) Object.values(READS).forEach(r => !there[r.id] && !r.draft && rdirty.add(r.id));
    keepReads(); pushReads(); if (S.view !== 'battle' && !(document.activeElement && document.activeElement.dataset.rf)) draw();
  } catch (e) { }
}

let from = 'reads'; /* where the back button of a level's reading leads */
const pages = r => Object.keys(r.secs).length, tagOf = b => b.tag || b.name, countOf = id => id === 'final' ? 13 : MIXED(id) ? 8 : 6, MIXED = id => RD.kindsOf(id).length > 1;
const bossTag = id => MIXED(id) ? boss(id).name : boss(id).type.replace('Multiple choice', 'MCQ');
const sound = (raw, secs) => raw.groups.reduce((n, g) => n + g.questions.filter(q => RD.playable(g, q, secs)).length, 0), total = raw => raw.groups.reduce((n, g) => n + g.questions.length, 0);
const playing = (rid, id) => packOf(id).own === rid;
/* what a class plays at a boss */
const inUse = id => { const p = packOf(id); return { title: p.paper, own: !!p.own, sample: !!p.sample }; };
const nameUse = id => { const u = inUse(id); return `<span class="ruse">${esc(u.title)}${u.sample ? '<i class="chip">Bài mẫu</i>' : ''}</span>`; };
/* a built-in reading in the shape that is edited */
function rawOf(id) {
  const s = sampleOf(id) || (window.SAMPLES || {})[id], copy = x => JSON.parse(JSON.stringify(x)); if (s) {
    /* the sections of the final boss's three readings become A to F */
    const ks = Object.keys(s.secs), to = k => 'ABCDEFGHIJKL'[ks.indexOf(k)], keyed = o => Object.fromEntries(Object.entries(o || {}).map(([k, x]) => [to(k), x])), raw = copy({ groups: s.groups, quests: s.quests || [], focus: keyed(s.focus) }); raw.groups.forEach(g => g.questions.forEach(q => q.sec = [].concat(q.sec).map(to)));
    return { title: s.title, secs: copy(keyed(s.secs)), raw };
  }
  const p = stockOf(id), t = RD.kindsOf(id)[0]; return { title: p.paper, secs: copy(p.passage), raw: copy({ groups: [{ t, options: p.headings || null, limit: p.limit, questions: p.questions }], quests: p.quests, focus: p.focus }) };
}
const textOf = secs => Object.entries(secs).map(([k, p]) => `${k}. ${p.join('\n\n')}`).join('\n\n');
const newRead = x => { const r = { id: 'r-' + Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36), title: '', text: '', secs: {}, level: 5, packs: {}, ts: 0, draft: true, ...x }; return READS[r.id] = r; };

/* ---------- the AI ---------- */
const AIERR = { not_granted: 'Trang chưa được phép dùng Claude. Tải lại trang rồi bấm Cho phép.', rate_limited: 'Đã dùng hết lượt lúc này. Thử lại sau ít phút.', session_expired: 'Cần đăng nhập lại.', invalid_json: 'Câu trả lời bị cắt giữa chừng. Bấm thử lại, hoặc giảm số câu.', refused: 'Claude không soạn được từ bài này.', prompt_too_large: 'Bài đọc quá dài.' };
const jobRow = (r, id) => {
  const j = (desk.job && desk.job.rid === r.id && desk.job.rows[id]) || {}, raw = r.packs[id], ok = raw ? sound(raw, r.secs) : 0;
  return `<div class="jrow" data-job="${id}">${A.thumb(id)}<div>${raw && raw.whole && !j.busy ? `<select data-move="${id}" aria-label="Boss cho bài này">${ORDER.map(b => `<option value="${b.id}" ${b.id === id ? 'selected' : ''}>${b.name}</option>`).join('')}</select>` : `<b>${bossTag(id)}</b>`}<small class="${j.bad ? 'bad' : ''}">${j.say ? esc(j.say) : raw ? tallyOf(ok, total(raw)) + onlyAt(id, r.level) : 'Chưa có câu hỏi'}</small></div>${j.busy ? '<i class="spin"></i>' : raw ? btn(`check:${r.id}~${id}`, 'Duyệt câu hỏi') + (r.trip ? btn('dropstage:' + id, 'Bỏ', '', desk.job && desk.job.on ? 'disabled' : '') : stOf(raw) !== 'published' ? '' : playing(r.id, id) ? btn('fightit:' + id, 'Vào trận', 'go') : btn(`useit:${r.id}~${id}`, 'Dùng cho lớp', 'go', ok < 3 ? 'disabled' : '')) : j.bad ? btn('aione:' + id, 'Thử lại') : ''}</div>`;
};
const paintJobs = r => { const e = $('#jobs'); if (e && ['read', 'trip'].includes(S.view) && S.arg === r.id) e.innerHTML = jobList(r); };
const jobList = r => [...new Set([...Object.keys(r.packs), ...(desk.job && desk.job.rid === r.id ? Object.keys(desk.job.rows) : [])])].map(id => jobRow(r, id)).join('');
async function write(r, ids, { counts = {}, lanes = 1 } = {}) {
  if (desk.job && desk.job.on) return; const ctl = new AbortController(), job = desk.job = { rid: r.id, on: true, ctl, rows: Object.fromEntries(ids.map(id => [id, { say: 'Đang chờ', busy: true }])) }; draw();
  const set = (id, x) => { job.rows[id] = x; paintJobs(r); };
  let sample = null; try { sample = window.claude && claude.use ? await claude.use('sample') : null; } catch (e) { }
  const secs = r.secs, title = r.title;
  let halt = false; const one = async id => {
    if (halt) return set(id, { say: 'Chưa soạn', bad: true }); if (!sample) { set(id, { say: 'Chỗ này không gọi được Claude. Dùng “Soạn ở nơi khác” bên dưới.', bad: true }); return; } if (ctl.signal.aborted) { set(id, { say: 'Đã dừng' , bad: true }); return; }
    try {
      const n = counts[id] || (r.plan || {})[id] || (MIXED(id) ? Math.max(desk.n, countOf(id)) : desk.n), req = { title, secs, boss: id, n, level: r.level }, ask = (p, onText) => sample.json(p, { cache: false, signal: ctl.signal, ...(onText && { onText }) });
      set(id, { say: 'Đang đọc bài', busy: true }); let was = -1;
      const a = await ask(RD.askQuestions(req), ({ text }) => { const k = (text.match(/"hl"/g) || []).length; if (k !== was) { was = k; set(id, { say: `Đang viết câu ${Math.max(1, k)}`, busy: true }); } }), raw = RD.take(a, secs, id);
      if (!raw.groups.length) { set(id, { say: 'Chưa ra được câu hỏi nào. Thử lại nhé.', bad: true }); return; }
      /* kept at once, so that stopping or an error in the second half loses nothing */
      packIn(r, id, raw); saveRead(r); set(id, { say: 'Đang tạo quái canh vũ khí', busy: true });
      let late = ''; try { Object.assign(raw, RD.takeQuests(await ask(RD.askQuests({ ...req, eg: stockOf(RD.KINDS[RD.kindsOf(id)[0]].boss).quests })), secs)); saveRead(r); } catch (e) { if (e && e.code === 'cancelled') throw e; late = 'Có câu hỏi rồi. Quái canh vũ khí dùng tạm câu có sẵn.'; }
      set(id, late ? { say: late } : {}); forItsLevel(r, id); SFX.ding();
    } catch (e) { set(id, e && e.code === 'cancelled' ? { say: r.packs[id] ? '' : 'Đã dừng', bad: !r.packs[id] } : { say: AIERR[e && e.code] || 'Mất kết nối giữa chừng. Bấm thử lại.', bad: true }); if (e && ['not_granted', 'rate_limited', 'session_expired', 'sampling_disabled'].includes(e.code)) halt = true; }
  };
  const line = [...ids]; await Promise.all(Array.from({ length: lanes }, async () => { while (line.length) await one(line.shift()); }));
  job.on = false; if (['read', 'trip'].includes(S.view) && S.arg === r.id && !ov) draw();
}
/* a finished pack: monsters drawn from the older questions go; a run gets the stage */
function packIn(r, id, raw) { const was = r.packs[id]; if (was && !raw.live) { if (stOf(was) === 'published') { reopen(r, id); raw.live = was.live; } else if (was.live) raw.live = was.live; raw.rev = (was.rev || 1) + (stOf(was) === 'draft' && was.st ? 0 : 1); } raw.st = 'draft'; r.packs[id] = raw; [S, S.trips[r.id]].forEach(l => { if (l && l.run[id]) l.run[id].quest = null; }); if (r.trip) r.stages = ORDER.map(b => b.id).filter(k => k === id || (r.stages || []).includes(k)); }
/* a reading entered for one level is played there at once */
function forItsLevel(r, id) { if (r.only !== id || !r.packs[id] || sound(r.packs[id], r.secs) < 3 || playing(r.id, id)) return; r.given = { ...r.given, [id]: 1 }; saveRead(r); D.choose(id, r.id); toast('Đề đang là bản nháp. Duyệt rồi xuất bản thì lớp mới chơi được.'); }

/* ---------- the questions being checked ---------- */
const at2 = arg => { const [rid, id] = String(arg || '').split('~'), r = READS[rid]; return r && !r.gone && r.packs[id] ? { r, id, raw: r.packs[id] } : null; };
const area = (f, v, rows = 2, ph = '') => `<textarea data-rf="${f}" rows="${rows}" placeholder="${ph}" spellcheck="false">${esc(v ?? '')}</textarea>`, line = (f, v, ph = '') => `<input data-rf="${f}" value="${esc(v ?? '')}" placeholder="${ph}" spellcheck="false" autocomplete="off">`;
/* a change makes a new version that has to be approved again */
const touch = c => { reopen(c.r, c.id); claim(c); };
const field = (label, body, cls = '') => `<div class="fld ${cls}"><b>${label}</b>${body}</div>`;
const chips = (act, keys, on) => `<div class="keys">${keys.map(k => btn(`${act}:${k}`, esc(k), on(k) ? 'on' : '')).join('')}</div>`;
const rowText = r => Array.isArray(r) ? r.join(' | ') : r, pairText = a => (a || []).map(x => x.join(' = ')).join('\n'), textPairs = s => s.split('\n').map(l => { const k = l.indexOf('='); return k < 0 ? [l.trim(), ''] : [l.slice(0, k).trim(), l.slice(k + 1).trim()]; }).filter(x => x[0]);
function proof(r, g, q) { const f = RD.faults(g, q, r.secs), hl = [].concat(q.hl || []); return `<div class="faults">${f.map(x => `<span class="${x.hard ? 'hard' : ''}">${x.t}</span>`).join('') || '<span class="fine">Câu này dùng được</span>'}</div><div class="proof">${[].concat(q.sec || []).map(k => (r.secs[k] || []).map((t, i) => `<p>${i ? '' : `<b class="sl">${k}</b>`}${lit(t, hl.map(h => RD.locate(t, h)).filter(Boolean), 'on')}</p>`).join('')).join('')}</div>`; }
function form({ r, id, raw }) {
  const s = desk.sel, g = raw.groups[s.g];
  if (s.quest !== undefined) { const q = raw.quests[s.quest]; if (!q) return ''; return field('Câu tiếng Anh', area('src', q.src, 3)) + field('Câu hỏi', area('q', q.q)) + field('Lựa chọn, bấm chữ cái để chọn đáp án đúng', q.o.map((x, i) => `<div class="opt">${btn('qkey:' + i, ALPHA[i], +q.a === i ? 'on' : '')}${line('o.' + i, x)}</div>`).join('')) + field('Giải thích', area('why', q.why)); }
  if (s.opts) return field(g.t === 'headings' ? 'Các heading' : 'Các lựa chọn', Object.entries(g.options).map(([k, x]) => `<div class="opt"><b>${k}</b>${line('opts.' + k, x)}${btn('delopt:' + k, '×', 'x', 'aria-label="Xoá"')}</div>`).join('') + btn('addopt', 'Thêm lựa chọn'));
  if (s.board) return field('Tiêu đề', line('btitle', g.board.title)) + field(`Mỗi dòng một ý, {1} là chỗ trống của câu 1${Array.isArray(g.board.rows[0]) ? ', dấu | chia cột' : ''}`, area('brows', g.board.rows.map(rowText).join('\n'), 9)) + (g.board.pic ? field('Hình của sơ đồ', `<p>Bài này đang hiện hình có đánh số, nên các dòng ở trên không hiện khi đánh boss. Chữ của nhãn sửa ở từng câu hỏi.</p>${btn('nopic', 'Bỏ hình, hiện các dòng')}`) : '');
  const q = g.questions[s.i]; if (!q) return ''; const K = RD.KINDS[g.t], keys = Object.keys(RD.optsOf(g, q, r.secs));
  return (g.t === 'headings' ? '' : field(g.t === 'endings' ? 'Đầu câu' : K.gap && g.t !== 'short' ? 'Câu hỏi, ______ là chỗ trống' : 'Câu hỏi', area('q', q.q)))
    + (K.own ? field('Lựa chọn, bấm chữ cái để chọn đáp án đúng', Object.entries(q.o).map(([k, x]) => `<div class="opt">${btn('akey:' + k, k, holds(q.a, k) ? 'on' : '')}${line('o.' + k, x)}</div>`).join('')) : K.gap ? field('Đáp án', line('a', q.a), 'half') : field('Đáp án', chips('akey', keys, k => q.a === k)))
    + (g.info ? '' : field('Đoạn chứa đáp án', chips('skey', Object.keys(r.secs), k => [].concat(q.sec).includes(k)), K.gap ? 'half' : ''))
    + field(K.many ? 'Câu dẫn chứng trong bài, mỗi dòng một câu' : 'Câu dẫn chứng trong bài', area('hl', [].concat(q.hl || []).join('\n'), 2, 'Chép nguyên văn từ bài đọc')) + `<div id="proof">${proof(r, g, q)}</div>` + proofForm(g, q)
    + (g.t === 'tfng' ? field('So từng ý', area('why', q.why)) : g.t === 'headings' ? field('Ý chính của đoạn', area('sum', q.sum)) : g.t === 'short' ? field('Loại thông tin cần tìm', line('want', q.want)) : K.gap ? field('Loại từ', line('kind', q.kind)) : '')
    + field('Paraphrase: từ trong câu hỏi = từ trong bài', area('para', pairText(q.para))) + field('Bẫy: đáp án sai = vì sao sai', area('traps', pairText(q.traps)));
}
const qlabel = (g, q) => g.t === 'headings' ? 'Heading cho đoạn ' + ([].concat(q.sec)[0] || '?') : q.q || 'Câu mới';
const dot = (r, g, q) => { const f = RD.faults(g, q, r.secs); return f.some(x => x.hard) ? 'hard' : f.length ? 'soft' : ''; };

/* screens */
Object.assign(V, {
  /* the two ways in: one reading becomes a run of its own, or each level of the islands has its reading */
  reads: () => { const card = r => `<button class="rcard" data-a="go:${r.trip ? 'trip' : r.source && !Object.keys(r.packs).length ? 'keep' : 'read'}:${r.id}"><b>${esc(r.title || 'Chưa đặt tên')}</b><small>${r.trip && (r.stages || []).length ? `${won(r)}/${r.stages.length} chặng` : `${pages(r)} đoạn, ${RD.size(r.secs)} từ`}</small><span>${(r.trip ? r.stages || [] : Object.keys(r.packs)).map(id => `<i title="${boss(id).name}">${A.thumb(id)}</i>`).join('')}</span></button>`, trips = own().filter(r => r.trip), rest = own().filter(r => !r.trip);
    return `${A.scene('hall')}${bar('Bài đọc', { on: 'reads' })}<div class="reads"><div class="panel"><div class="phead"><h3>Bài của thầy cô</h3>${btn('keepnew', 'Giữ nguyên đề', 'go')}${btn('newtrip', 'Soạn câu mới')}</div><div class="rl">${trips.map(card).join('') || '<p class="none">Chưa có chặng nào.</p>'}</div>${rest.length ? `<div class="phead more"><h3>Bài của các level</h3></div><div class="rl">${rest.map(card).join('')}</div>` : ''}</div>
    <div class="panel"><div class="phead"><h3>Từng level trên đảo</h3><b>${S.level ? levelName() : ''}</b></div><div class="ul">${W.zones.map(z => `<h4>${z.name}</h4>${ORDER.filter(b => b.zone === z.id).map(b => `<div class="urow ${inPlay(b.id) ? '' : 'off'}">${A.thumb(b.id)}<div><b>${bossTag(b.id)}</b>${nameUse(b.id)}</div>${btn('seeuse:' + b.id, 'Sửa')}${btn('other:' + b.id, 'Đổi bài')}</div>`).join('')}`).join('')}</div></div></div>`; },
  read(rid) {
    const r = READS[rid]; if (!r || r.gone) { S.view = 'reads'; S.arg = null; return V.reads(); } if (desk.rid !== rid) desk = { ...desk, rid, say: '', picks: r.only ? [r.only] : Object.keys(r.packs).length ? [] : [nextBoss() ? nextBoss().id : 'sau'] };
    const busy = desk.job && desk.job.on, hand = !!desk.manual && !r.only, enough = RD.size(r.secs) > 30;
    return `${A.scene('hall')}${r.trip ? bar('Sửa chặng', { back: 'go:trip:' + rid, label: 'Về chặng' }) : r.only ? bar(`Bài đọc cho ${boss(r.only).name}`, from === 'map' ? { back: 'go:map', label: 'Về bản đồ' } : { back: 'go:reads', label: 'Bài đọc' }) : bar('Nhập bài đọc', { back: 'go:reads', label: 'Bài đọc' })}<div class="readin"><div class="panel src ${r.trip ? 'bare' : ''}">${r.trip ? '' : `<div class="fileb">${btn('pickfile', 'Chọn file PDF hoặc MD', 'go', busy ? 'disabled' : '')}${btn('aipassage', 'AI viết bài đọc', '', busy ? 'disabled' : '')}<input type="file" id="rfile" accept=".pdf,.md,.markdown,.txt" hidden><span id="fsay">${esc(desk.say || '')}</span></div>`}<input data-rf="title" id="rtitle" value="${esc(r.title)}" placeholder="Tên bài đọc" autocomplete="off" spellcheck="false"><textarea data-rf="text" id="rtext" placeholder="File có sẵn câu hỏi và đáp án thì game giữ nguyên.&#10;Cũng có thể dán bài đọc tiếng Anh vào đây." spellcheck="false">${esc(r.text)}</textarea><div id="secs">${secChips(r)}</div></div>
      <div class="panel plan">${hand ? `<div class="fld"><b>Tự chọn boss</b><div class="picks">${ORDER.map(b => btn('pickboss:' + b.id, `${A.thumb(b.id)}<span>${MIXED(b.id) ? b.name : b.tag}</span>`, desk.picks.includes(b.id) ? 'on' : '')).join('')}</div></div>` : ''}
      <div class="two"><div class="fld"><b>Độ khó</b><div class="keys">${Object.entries(RD.LEVELS).map(([k, x]) => btn('rlevel:' + k, x[0], +r.level === +k ? 'on' : '')).join('')}</div></div>${hand || r.only ? `<div class="fld"><b>Số câu${r.only ? '' : ' mỗi boss'}</b><div class="keys">${[5, 8, 10, 13].map(k => btn('count:' + k, k, desk.n === k ? 'on' : '')).join('')}</div></div>` : ''}</div>
      <div class="row">${busy ? btn('aistop', 'Dừng') : (r.trip ? '' : btn('aipick', 'AI chọn boss', r.only ? '' : 'go', enough ? '' : 'disabled')) + (hand || r.only ? btn('ai', 'AI soạn câu hỏi', 'go', desk.picks.length && enough ? '' : 'disabled') + btn('elsewhere', 'Soạn ở nơi khác', 'quiet') : '') + (r.only ? '' : btn('manual', hand ? 'Ẩn danh sách boss' : 'Tự chọn boss', 'quiet'))}${r.draft ? '' : btn('delread', 'Xoá bài', 'quiet')}</div><div id="jobs">${jobList(r)}</div></div></div>`;
  },
  check(arg) {
    const c = at2(arg); if (!c) { S.view = 'reads'; S.arg = null; return V.reads(); } const { r, id, raw } = c, s = desk.sel, n = sound(raw, r.secs); let no = 0;
    if (!s || s.arg !== arg || !(s.quest !== undefined ? raw.quests[s.quest] : raw.groups[s.g] && (s.opts || s.board || raw.groups[s.g].questions[s.i]))) desk.sel = { arg, g: 0, i: 0 };
    const now = desk.sel, is = o => ['g', 'i', 'quest', 'opts', 'board'].every(k => now[k] === o[k]), item = (o, label, cls = '') => btn('sel:' + Object.entries(o).map(x => x.join('=')).join('&'), label, `${cls} ${is(o) ? 'on' : ''}`);
    return `${A.scene('hall')}${bar(esc(r.title || 'Chưa đặt tên'), r.trip ? { back: 'go:trip:' + r.id, label: 'Về chặng' } : from === 'map' && (r.draft || playing(r.id, id)) ? { back: 'go:map', label: 'Về bản đồ' } : { back: r.draft ? 'go:reads' : 'go:read:' + r.id, label: 'Bài đọc' })}<div class="check"><div class="panel qlist"><div class="phead">${A.thumb(id)}<h3>${raw.whole ? boss(id).name : bossTag(id)}</h3></div>${r.draft ? '' : `<p class="stline">${chipP(raw)}</p>`}${raw.groups.map((g, gi) => `${raw.groups.length > 1 ? `<h4>${RD.KINDS[g.t].name}</h4>` : ''}${g.options ? item({ g: gi, opts: 1 }, g.t === 'headings' ? 'Các heading' : 'Các lựa chọn', 'aux') : ''}${g.board ? item({ g: gi, board: 1 }, 'Bảng có chỗ trống', 'aux') : ''}${g.questions.map((q, i) => item({ g: gi, i }, `<i class="dot ${dot(r, g, q)}"></i><em>${(++no, q.no || no)}</em><span>${esc(qlabel(g, q))}</span>`)).join('')}${btn('addq:' + gi, 'Thêm câu', 'add')}`).join('')}
      <h4>Quái canh vũ khí</h4>${raw.quests.map((q, i) => item({ quest: i }, `<i class="dot ${RD.goodQuest(q) ? '' : 'hard'}"></i><em>${i + 1}</em><span>${esc(q.src || q.q)}</span>`)).join('')}${btn('addquest', 'Thêm câu', 'add')}</div>
      <div class="panel qform">${form(c)}</div></div><div class="foot"><span id="tally">${tally(n, total(raw))}</span>${now.quest !== undefined || now.i !== undefined ? btn('delq', 'Xoá câu này') : ''}${r.draft ? btn('useit:' + arg, `Dùng cho ${esc(S.cls.name)}`, 'go', n < 3 ? 'disabled' : '') : btn('analyse', 'Claude gợi ý dẫn chứng') + (stOf(raw) === 'draft' ? btn('ptry', 'Chơi thử ở lớp mẫu') + btn('prev', 'Đã đọc và duyệt', 'go') : stOf(raw) === 'reviewed' ? btn('ptry', 'Chơi thử ở lớp mẫu') + btn('ppub', 'Xuất bản', 'go') : r.trip ? '' : playing(r.id, id) ? btn('fightit:' + id, 'Vào trận', 'go') : btn('useit:' + arg, `Dùng cho ${esc(S.cls.name)}`, 'go', n < 3 ? 'disabled' : ''))}</div>`;
  }
});
/* all the questions of a paper, also those that cannot be played yet */
const tallyOf = (ok, all) => all > ok ? `${all} câu gốc • ${ok} dùng được • ${all - ok} cần sửa` : `${all} câu`;
/* a kind of question that this difficulty does not teach keeps its paper; the label says where it belongs */
const onlyAt = (id, lv) => !lv || RD.inLevel(id, +lv) ? '' : `, chỉ mức ${levelsOf(id)}`;
const tally = (n, all) => `<b>${n}</b> câu dùng được${all > n ? `, <b class="bad">${all - n}</b> câu cần sửa` : ''}`;
const secChips = r => { const l = Object.entries(r.secs); return l.length ? l.map(([k, p]) => `<span>${k}<small>${RD.size({ k: p })} từ</small></span>`).join('') : ''; };
/* a redraw keeps the place in both lists of the checking screen */
let scrolls = [0, 0, '']; document.addEventListener('scroll', e => { if (S.view === 'check' && e.target.classList) { if (e.target.classList.contains('qlist')) scrolls[0] = e.target.scrollTop; if (e.target.classList.contains('qform')) scrolls[1] = e.target.scrollTop; } }, true);
after.check = () => { const k = JSON.stringify(desk.sel), a = scrolls[0], b = scrolls[2] === k ? scrolls[1] : 0; $('.qlist').scrollTop = a; $('.qform').scrollTop = b; scrolls = [a, b, k]; };

/* typing: the reading is stored at once, only the parts that depend on it are redrawn */
function typedRead(f, v) {
  if (S.view === 'read' || S.view === 'trip') { const r = READS[S.arg]; if (!r) return; if (f === 'title') r.title = v; else { const x = RD.split(v); reopenAll(r); r.text = v; r.secs = x.secs; if (x.title && (!r.title || r.auto === r.title)) { r.title = r.auto = x.title; $('#rtitle').value = x.title; } if ($('#secs')) $('#secs').innerHTML = secChips(r); if (S.view === 'trip') { r.src = null; $('[data-a=build]').disabled = RD.size(r.secs) < 30; } const go = $('[data-a=ai]'), pk = $('[data-a=aipick]'), few = RD.size(r.secs) <= 30; if (go) go.disabled = few || !desk.picks.length; if (pk) pk.disabled = few; paintJobs(r); } return saveRead(r); }
  const c = at2(S.arg), s = desk.sel; if (!c || !s) return; const { r, id, raw } = c, g = raw.groups[s.g], key = f.split('.')[1], lines = v.split('\n').map(x => x.trim()).filter(Boolean), was = stOf(raw); touch(c);
  if (s.quest !== undefined) { const q = raw.quests[s.quest]; if (f.startsWith('o.')) q.o[+key] = v; else q[f] = v; }
  else if (s.opts) g.options[key] = v; else if (f === 'btitle') g.board.title = v; else if (f === 'brows') { const w = Array.isArray(g.board.rows[0]) ? g.board.rows[0].length : 0; g.board.rows = lines.map(l => w ? [...l.split('|').map(x => x.trim()), ...Array(w)].slice(0, w).map(x => x || '') : l); }
  else { const q = g.questions[s.i]; if (f.startsWith('o.')) q.o[key] = v; else if (f === 'para' || f === 'traps') q[f] = textPairs(v); else if (f === 'hl') { q.hl = lines; delete q.ev; } else q[f] = v; if (f === 'a') q.a = v.trim(); const p = $('#proof'); if (p) p.innerHTML = proof(r, g, q); }
  if (stOf(raw) !== was) { /* approval has lapsed: the buttons change, the cursor stays */ saveRead(r); const e = document.activeElement, p = e && e.selectionStart; draw(); const z = $(`[data-rf="${f}"]`); if (z) { z.focus(); try { z.setSelectionRange(p, p); } catch (x) { } } return; }
  saveRead(r); const n = sound(raw, r.secs), u = $('.foot .go'); $('#tally').innerHTML = tally(n, total(raw)); if (u && u.dataset.a.startsWith('useit')) u.disabled = n < 3;
  const on = $('.qlist .on'); if (on && s.quest === undefined && s.i !== undefined) { const q = g.questions[s.i]; on.querySelector('.dot').className = 'dot ' + dot(r, g, q); on.querySelector('span').textContent = qlabel(g, q); }
}
/* the first change to a built-in reading makes it the teacher's own copy, and this class plays it from now on */
const claim = ({ r, id }) => { if (r.draft) { S.use = { ...S.use, [id]: r.id }; save(); const f = $('.foot .go'); if (f) { f.dataset.a = 'fightit:' + id; f.textContent = 'Vào trận'; } } };
document.addEventListener('input', e => { const f = e.target.dataset.rf; if (f) typedRead(f, e.target.value); });
/* a change made with a button on the checking screen */
const edit = fn => { const c = at2(S.arg), s = desk.sel; if (!c) return; const g = c.raw.groups[s.g]; touch(c); fn(c, g, g && s.i !== undefined ? g.questions[s.i] : null, s); saveRead(c.r); draw(); };

/* teacher actions */
Object.assign(D, {
  /* another reading for one level: one that is there already, or a new one */
  other(id) { ov = { t: 'other', id }; draw(); },
  setread(rid) { const id = ov.id; ov = null; D.choose(id, rid); SFX.ding(); draw(); },
  lvread(id) { from = S.view === 'reads' ? 'reads' : 'map'; go('read', newRead({ level: S.level || 5, only: id }).id); },
  dropstage(id) { const r = READS[S.arg]; if (!sure('drop' + id, `Bỏ ${boss(id).name} và các câu hỏi khỏi chặng?`)) return; r.stages = r.stages.filter(k => k !== id); delete r.packs[id]; if (r.plan) delete r.plan[id]; if (desk.job) delete desk.job.rows[id]; saveRead(r); draw(); },
  choose(id, rid) { S.use = { ...S.use, [id]: rid || undefined }; if (S.run[id]) S.run[id] = {}; save(); },
  seeuse(id) { from = S.view === 'map' ? 'map' : 'reads'; const p = packOf(id); if (p.own) return go('check', p.own + '~' + id); Object.values(READS).filter(r => r.draft).forEach(r => delete READS[r.id]); const x = rawOf(id), r = newRead({ title: x.title, secs: x.secs, text: textOf(x.secs), packs: { [id]: x.raw } }); go('check', r.id + '~' + id); },
  manual() { desk.manual = !desk.manual; draw(); },
  pickboss(id) { if ((READS[S.arg] || {}).only) return; desk.picks = desk.picks.includes(id) ? desk.picks.filter(x => x !== id) : [...desk.picks, id]; draw(); },
  rlevel(k) { const r = READS[S.arg]; r.level = +k; if (!r.draft) saveRead(r); draw(); }, count(k) { desk.n = +k; draw(); },
  ai() { const r = READS[S.arg]; if (!desk.picks.length) return; const has = desk.picks.filter(id => r.packs[id]); if (has.length && !sure('ai' + has.join(), `Soạn lại sẽ thay câu hỏi cũ của ${has.map(bossTag).join(', ')}.`)) return; write(r, ORDER.map(b => b.id).filter(id => desk.picks.includes(id))); },
  aione(id) { const r = READS[S.arg]; desk.job && desk.job.file && src && src.rid === r.id ? keepFile(r, id) : write(r, [id]); }, aistop() { if (desk.job) desk.job.ctl.abort(); },
  delread() { const r = READS[S.arg]; if (!sure('del' + r.id, 'Xoá bài đọc này và mọi câu hỏi của nó?')) return; if (desk.job && desk.job.rid === r.id) desk.job.ctl.abort(); READS[r.id] = { id: r.id, gone: true, ts: r.ts }; saveRead(READS[r.id]); go('reads'); },
  check: arg => go('check', arg),
  useit(arg) { const c = at2(arg); if (!c) return; if (c.raw.st && c.raw.st !== 'published') return toast('Đề còn là bản nháp.'); c.r.given = { ...c.r.given, [c.id]: 1 }; saveRead(c.r); D.choose(c.id, c.r.id); SFX.ding(); toast(`${S.cls.name} sẽ đánh ${boss(c.id).name} với bài này.`); draw(); },
  fightit: id => S.trip ? D.face(id) : enter('route', id),
  sel(s) { desk.sel = { arg: S.arg, ...Object.fromEntries(s.split('&').map(x => { const [k, v] = x.split('='); return [k, +v]; })) }; if (desk.sel.g === undefined) desk.sel.g = 0; if (desk.sel.quest !== undefined) delete desk.sel.g; draw(); },
  akey: k => edit((c, g, q) => { if (RD.KINDS[g.t].many) { const l = String(q.a || '').split(',').filter(Boolean); q.a = (l.includes(k) ? l.filter(x => x !== k) : [...l, k]).sort().join(','); } else q.a = k; if (g.info) q.sec = [k]; }),
  skey: k => edit((c, g, q) => { const l = [].concat(q.sec || []); q.sec = !RD.KINDS[g.t].many ? [k] : l.includes(k) ? l.filter(x => x !== k) : [...l, k].sort(); }),
  qkey: i => edit((c, g, q, s) => c.raw.quests[s.quest].a = +i),
  addq: gi => edit((c, _, __, s) => { const g = c.raw.groups[+gi]; g.questions.push(RD.blank(g.t)); if (g.board) { const n = `{${g.questions.length}}`, w = Array.isArray(g.board.rows[0]) ? g.board.rows[0].length : 0; g.board.rows.push(w ? [...Array(w - 1).fill(''), n] : n); } desk.sel = { arg: s.arg, g: +gi, i: g.questions.length - 1 }; }),
  addquest: () => edit((c, g, q, s) => { c.raw.quests.push({ src: '', q: '', o: ['', '', ''], a: 0, why: '' }); desk.sel = { arg: s.arg, quest: c.raw.quests.length - 1 }; }),
  delq: () => edit((c, g, q, s) => { if (s.quest !== undefined) c.raw.quests.splice(s.quest, 1); else RD.drop(g, s.i); desk.sel = { arg: s.arg, ...(s.quest !== undefined ? { quest: Math.max(0, s.quest - 1) } : { g: s.g, i: Math.max(0, s.i - 1) }) }; }),
  addopt: () => edit((c, g) => { const all = g.t === 'headings' ? RD.ROMAN : [...'ABCDEFGHIJKLMN'], k = all.find(x => !(x in g.options)); if (k) g.options[k] = ''; }),
  nopic: () => edit((c, g) => { delete g.board.pic; }),
  delopt: k => edit((c, g) => { delete g.options[k]; }),
  /* without Claude in the page: the request to copy, and a place for the answer */
  elsewhere() { const r = READS[S.arg]; if (!desk.picks.length || RD.size(r.secs) < 30) return toast('Dán bài đọc và chọn một boss trước.'); ov = { t: 'elsewhere', id: desk.picks[0] }; draw(); },
  async copyask() { const r = READS[S.arg], t = $('#askout'); try { await navigator.clipboard.writeText(t.value); toast('Đã chép.'); } catch (e) { t.select(); toast('Bấm Ctrl+C để chép.'); } },
  pasteask() { const r = READS[S.arg], v = RD.parse($('#askin').value), raw = v && RD.take(v, r.secs, ofFile(r) ? null : ov.id); if (!raw || !raw.groups.length) return toast('Chưa đọc được câu trả lời này. Hãy dán cả đoạn có dấu { }.'); if (ofFile(r)) raw.whole = src.name; r.packs[ov.id] = raw; saveRead(r); go('check', r.id + '~' + ov.id); }
});
/* the questions stand in the file this reading came from (screens/import.js) */
const ofFile = r => !!(src && src.rid === r.id && desk.job && desk.job.file && desk.job.rid === r.id);
Object.assign(O, { other() { const id = ov.id, u = packOf(id).own, s = stockOf(id), row = (rid, t, chip, on) => btn('setread:' + rid, `<b>${esc(t)}</b>${chip ? `<small>${chip}</small>` : ''}`, on ? 'on' : ''); return `<h2>Bài đọc cho ${boss(id).name}</h2><div class="partsl scroll">${row('stock', s.paper, s.sample ? 'Bài mẫu' : 'Có sẵn', !u)}${own().filter(r => ownOf(id, r.id)).map(r => row(r.id, r.title || 'Chưa đặt tên', `${sound(r.packs[id], r.secs)} câu`, u === r.id)).join('')}</div><div class="row">${btn('close', 'Đóng')}${btn('lvread:' + id, 'Nhập bài đọc mới', 'go')}</div>`; }, elsewhere() { const r = READS[S.arg]; return `<h2>${ofFile(r) ? 'Câu hỏi của file' : bossTag(ov.id)}</h2><div class="twoask"><div><b>Chép yêu cầu này sang Claude hoặc ChatGPT</b><textarea id="askout" readonly rows="9">${esc(ofFile(r) ? RD.askKeep({ title: r.title, secs: r.secs, text: src.text, key: src.key }) : RD.askQuestions({ title: r.title, secs: r.secs, boss: ov.id, n: MIXED(ov.id) ? Math.max(desk.n, countOf(ov.id)) : desk.n, level: r.level }))}</textarea>${btn('copyask', 'Chép')}</div><div><b>Dán câu trả lời vào đây</b><textarea id="askin" rows="9" spellcheck="false"></textarea>${btn('pasteask', 'Nhận câu hỏi', 'go')}</div></div><div class="row">${btn('close', 'Đóng')}</div>`; } });
