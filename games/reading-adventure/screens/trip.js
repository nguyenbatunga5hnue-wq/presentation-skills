/* One reading, a run of its own. The teacher gives a reading (file, pasted text, or one Claude writes); Claude finds the kinds of question in it, or plans them when it has none,
   and every kind becomes a stage with the boss of that kind. Apart from the islands: progress lies in S.trips[reading] (lane() in core.js) and never opens a level; experience is earned as on the map.
   A reading of this sort has { trip: true, stages: [boss, ...], plan: { boss: number of questions }, src: { text, key, name } until the run is built }. */
const won = r => (r.stages || []).filter(id => ((S.trips[r.id] || {}).beaten || {})[id]).length;
const stageOpen = (r, id) => { const l = lane(), i = r.stages.indexOf(id); return !!(l.beaten[id] || (l.open || {})[id] || r.stages.slice(0, i).every(k => l.beaten[k])); };
let stage = null;

async function tripPart(i) {
  const p = src.parts[i]; let r = READS[S.arg]; if (!r || !r.trip || r.stages) r = newTrip(); S.view = 'trip'; S.arg = r.id; ov = null;
  Object.assign(r, { src: { text: p.text, key: p.key, name: src.name }, title: '', secs: {}, text: p.text }); await buildTrip(r);
}
const newTrip = () => newRead({ trip: true, level: S.level || 5 });
async function buildTrip(r) {
  if (desk.job && desk.job.on) return;
  if (!r.src) { const parts = RD.passages(RD.plainMd(r.text)); if (parts.length > 1) { src = { name: '', parts }; ov = { t: 'parts' }; return draw(); } r.src = { text: (parts[0] || { text: r.text }).text, key: (parts[0] || {}).key || '', name: '' }; }
  const ctl = new AbortController(), job = desk.job = { rid: r.id, on: true, ctl, trip: true, rows: {}, say: 'Đang đọc bài' }; draw();
  const say = t => { job.say = t; const e = $('#tsay'); if (e && S.arg === r.id) e.textContent = t; }, set = (id, x) => { job.rows[id] = x; paintJobs(r); }, sample = await claudeHere();
  const stop = bad => { job.on = false; job.say = bad || ''; job.bad = !!bad; if (S.view === 'trip' && S.arg === r.id && !ov) draw(); };
  if (!sample) return stop('Chỗ này không gọi được Claude.');
  const ask = (q, onText) => sample.json(q, { cache: false, signal: ctl.signal, ...(onText && { onText }) }), { text, key, name } = r.src, asked = !!key || RD.hasQuestions(text);
  try {
    /* a pasted passage alone is split on the page; a file, or text with questions, is taken apart by Claude */
    if (asked || name) { const x = RD.takeText(await ask(RD.askText({ text }))); if (RD.size(x.secs) < 60) return stop('Không tách được bài đọc.'); r.secs = x.secs; r.title = x.title || r.title || name.replace(/\.\w+$/, ''); }
    else { const x = RD.split(text); r.secs = x.secs; r.title = r.title || x.title; }
    r.title = r.title || 'Bài đọc ' + day(Date.now()); let parts = [];
    if (asked) {
      say('Đang nhận dạng câu hỏi'); let was = 0; const raw = RD.take(await ask(RD.askKeep({ title: r.title, secs: r.secs, text, key }), ({ text: t }) => { const k = (t.match(/"hl"/g) || []).length; if (k !== was) { was = k; say(`Đang lấy câu ${k}`); } }), r.secs, null); parts = RD.byKind(raw);
    }
    if (parts.length) {
      parts.forEach(x => { packIn(r, x.boss, x.raw); job.rows[x.boss] = { say: 'Đang tạo quái canh vũ khí', busy: true }; }); Object.assign(r, { text: textOf(r.secs), src: null }); saveRead(r); say('Đang dựng các chặng'); paintJobs(r);
      const line = [...parts]; await Promise.all([0, 1, 2].map(async () => { while (line.length) { const x = line.shift(); try { Object.assign(x.raw, RD.takeQuests(await ask(RD.askQuests({ title: r.title, secs: r.secs, kinds: [x.t], level: r.level, eg: stockOf(x.boss).quests })), r.secs)); saveRead(r); set(x.boss, {}); } catch (e) { set(x.boss, { say: 'Quái canh vũ khí dùng tạm câu có sẵn.' }); } } }));
      SFX.unlock(); return stop();
    }
    say('Đang chọn dạng câu hỏi hợp với bài'); const plan = RD.takePlan(await ask(RD.askPlan({ title: r.title, secs: r.secs, level: r.level, n: desk.total || 13 })), r.level, desk.total || 13);
    Object.assign(r, { plan: Object.fromEntries(plan.map(x => [x.boss, x.n])), text: textOf(r.secs), src: null }); saveRead(r); job.on = false; await write(r, plan.map(x => x.boss), { lanes: 3 }); if ((r.stages || []).length) SFX.unlock();
  } catch (e) { stop(e && e.code === 'cancelled' ? 'Đã dừng.' : AIERR[e && e.code] || 'Mất kết nối giữa chừng. Bấm lại để thử.'); }
}

/* a reading that was entered for a level, or with bosses picked by hand: a run is made from it, and the reading itself stays where it is used */
function aiPick(r) {
  if (desk.job && desk.job.on) return; const raws = Object.values(r.packs), t = newRead({ trip: true, level: r.level, title: r.title, text: r.text }), file = src && src.rid === r.id && src.text; stage = null;
  /* questions that are already there are only told apart, without asking Claude */
  if (raws.length) { const copy = JSON.parse(JSON.stringify(raws)); t.secs = JSON.parse(JSON.stringify(r.secs)); RD.byKind({ groups: copy.flatMap(x => x.groups), focus: Object.assign({}, ...copy.map(x => x.focus || {})) }).forEach(x => { x.raw.quests = copy.filter(c => c.groups.some(g => g.t === x.t) && new Set(c.groups.map(g => g.t)).size === 1).flatMap(c => c.quests || []); packIn(t, x.boss, x.raw); }); saveRead(t); SFX.unlock(); return go('trip', t.id); }
  if (file) t.src = { text: src.text, key: src.key, name: src.name }; go('trip', t.id); buildTrip(t);
}

/* screens */
Object.assign(V, {
  trip(rid) {
    const r = READS[rid]; if (!r || r.gone || !r.trip) { S.view = 'reads'; S.arg = S.trip = null; return V.reads(); }
    const job = desk.job && desk.job.rid === rid ? desk.job : null, busy = !!(job && job.on), other = !!(desk.job && desk.job.on);
    if (busy || !(r.stages || []).length) return `${A.scene('hall')}${bar(busy ? 'AI đang dựng chặng' : 'Nhập bài đọc', { back: 'go:reads', label: 'Bài đọc' })}<div class="readin"><div class="panel src"><div class="fileb">${btn('pickfile', 'Chọn file PDF hoặc MD', 'go', other ? 'disabled' : '')}${btn('aipassage', 'AI viết bài đọc', '', other ? 'disabled' : '')}<input type="file" id="rfile" accept=".pdf,.md,.markdown,.txt" hidden><span id="fsay">${esc(desk.say || '')}</span></div><input data-rf="title" id="rtitle" value="${esc(r.title)}" placeholder="Tên bài đọc" autocomplete="off" spellcheck="false" ${busy ? 'readonly' : ''}><textarea data-rf="text" id="rtext" placeholder="Hoặc dán bài đọc vào đây, có câu hỏi hay không đều được." spellcheck="false" ${busy ? 'readonly' : ''}>${esc(r.text)}</textarea></div>
      <div class="panel plan"><div class="two"><div class="fld"><b>Độ khó</b><div class="keys">${Object.entries(RD.LEVELS).map(([k, x]) => btn('rlevel:' + k, x[0], +r.level === +k ? 'on' : '', busy ? 'disabled' : '')).join('')}</div></div><div class="fld"><b>Số câu nếu AI soạn</b><div class="keys">${[8, 10, 13].map(k => btn('total:' + k, k, (desk.total || 13) === k ? 'on' : '', busy ? 'disabled' : '')).join('')}</div></div></div>
      <div class="row">${busy ? btn('aistop', 'Dừng') : btn('build', 'AI dựng chặng', 'go', RD.size(r.secs) < 30 && !r.src || other ? 'disabled' : '')}${r.draft || busy ? '' : btn('delread', 'Xoá bài', 'quiet')}</div><p id="tsay" class="${job && job.bad ? 'bad' : ''}">${esc(job && job.say || '')}</p><div id="jobs">${jobList(r)}</div></div></div>`;
    const l = lane(), all = r.stages, next = all.find(id => !l.beaten[id]), at = all.includes(stage) ? stage : next || all[all.length - 1], n = all.length, open = stageOpen(r, at), good = sound(r.packs[at], r.secs), X = i => 1280 * (i + .5) / n, Y = i => i % 2 ? 400 : 480, w = Math.min(240, 1180 / n);
    const node = (id, i) => { const done = l.beaten[id], shut = !stageOpen(r, id); return `<button class="stop ${done ? 'done' : shut ? 'shut' : id === next ? 'next' : ''} ${id === at ? 'sel' : ''}" style="left:${X(i)}px;top:${Y(i)}px;--w:${w}px" data-a="stop:${id}" aria-label="${esc(bossTag(id))}">${A.img('u-ring', 'ring')}<span class="bd">${A.boss(id, w)}</span>${shut ? A.lock : ''}${done ? '<span class="tick"><svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg></span>' : ''}<b>${boss(id).tag || boss(id).name}</b></button>`; };
    const miss = Object.keys(r.plan || {}).filter(id => !r.packs[id]); /* planned, but Claude did not get to it */
    const line = a => 'M' + a.map(i => `${X(i)} ${Y(i)}`).join('L'), k = next ? all.indexOf(next) : n - 1;
    return `${scene(at)}<div class="tripmap"><svg viewBox="0 0 1280 720" aria-hidden="true"><path class="pq" d="${line(all.map((_, i) => i))}"/>${k ? `<path class="pg" d="${line(all.map((_, i) => i).slice(0, k + 1))}"/>` : ''}</svg>${all.map(node).join('')}</div>
      ${bar(esc(r.title), { back: 'go:reads', label: 'Bài đọc', extra: btn('go:read:' + rid, 'Sửa chặng') })}
      <div class="tcard panel">${A.weapon(boss(at).w)}<div><h3>${boss(at).name}</h3><p>${bossTag(at)}, ${tallyOf(good, total(r.packs[at]))}${onlyAt(at, r.level)}${l.beaten[at] ? ', đã hạ' : ''} ${chipP(r.packs[at])}</p></div><span class="sp"></span>${Object.keys(l.marks || {}).length ? btn('tripmarks', 'Bảng điểm') : ''}${won(r) ? btn('replaytrip', 'Chơi lại từ đầu') : ''}${btn('sheets:' + at, 'In bài')}${btn('sheets:' + at + ':key', 'In lời giải')}${btn(`check:${rid}~${at}`, 'Sửa câu hỏi')}${open ? stOf(r.packs[at]) !== 'published' && !S.sand ? btn(`check:${rid}~${at}`, 'Duyệt đề', 'go') : btn('face:' + at, l.beaten[at] ? 'Đánh lại' : 'Lên đường', next && at !== next ? '' : 'go', good ? '' : 'disabled') : btn('openstop:' + at, 'Mở khoá chặng này')}</div>${miss.length ? `<div class="tmiss">${miss.map(id => btn('aione:' + id, `Soạn lại ${bossTag(id)}`)).join('')}</div>` : ''}${next ? '' : `<div class="tripwon">${btn('go:tripend:' + rid, `Đã vượt cả ${n} chặng! Xem tổng kết`, 'go')}</div>`}`;
  }
});
Object.assign(O, {
  tripmarks() {
    const r = READS[S.arg], m = lane().marks || {}, ks = r.stages.filter(id => m[id]), sum = s => ks.reduce((a, id) => { const x = m[id][s.id]; return x ? [a[0] + x[0], a[1] + x[1]] : a; }, [0, 0]), l = S.cls.st.map(s => ({ s, t: sum(s) })).filter(x => x.t[1]).sort((a, b) => b.t[0] / b.t[1] - a.t[0] / a.t[1] || b.t[0] - a.t[0]);
    return `<h2>Bảng điểm</h2><div class="scroll"><table class="tb"><tr><th>Học sinh</th>${ks.map(id => `<th>${boss(id).tag || boss(id).name}</th>`).join('')}<th>Tổng</th></tr>${l.map(({ s, t }) => `<tr><td>${esc(s.name)}</td>${ks.map(id => { const x = m[id][s.id]; return `<td>${x ? x.join('/') : ''}</td>`; }).join('')}<td><b>${t.join('/')}</b></td></tr>`).join('')}</table></div><div class="row">${btn('close', 'Đóng', 'go')}</div>`;
  }
});

/* teacher actions */
Object.assign(D, {
  newtrip() { stage = null; desk = { ...desk, rid: null, say: '' }; go('trip', newTrip().id); },
  aipick() { aiPick(READS[S.arg]); },
  build() { buildTrip(READS[S.arg]); },
  total(n) { desk.total = +n; draw(); },
  stop(id) { stage = id; draw(); },
  openstop(id) { const l = lane(); l.open = { ...l.open, [id]: true }; save(); SFX.unlock(); draw(); },
  tripmarks() { ov = { t: 'tripmarks' }; draw(); },
  replaytrip() { if (!sure('replay' + S.arg, 'Xoá tiến độ của chặng này và chơi lại từ đầu?')) return; delete S.trips[S.arg]; stage = null; save(); draw(); }
});
