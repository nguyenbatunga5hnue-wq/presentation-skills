/* World map, class and student view, and the progress card picture. */
/* progress card to send to a student or parent */
async function exportCard(s) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350; 
  x.fillStyle = '#2c1522'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#421d30'; x.fillRect(0, 0, 1080, 380);
  const pic = async (id, X, Y, w, h) => { try { if (!A.has(id)) throw 0; const im = new Image(); im.src = A.url(id); await im.decode(); const k = Math.min(w / im.width, h / im.height); x.drawImage(im, X + (w - im.width * k) / 2, Y + h - im.height * k, im.width * k, im.height * k); } catch (e) { x.strokeStyle = '#9c8791'; x.lineWidth = 3; x.setLineDash([10, 8]); x.strokeRect(X + 4, Y + 4, w - 8, h - 8); x.setLineDash([]); x.fillStyle = '#9c8791'; x.textAlign = 'center'; x.font = `600 ${h > 200 ? 30 : 17}px "Be Vietnam Pro",sans-serif`; x.fillText('Chờ tranh', X + w / 2, Y + h / 2 + 6); } };
  await pic(A.heroId(heroOf(s), rankOf(xpOf(s))), 50, 20, 290, 350);
  const t = (s, X, Y, f, c = '#f6ead3', al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(s, X, Y); };
  const F = (z, w = 500) => `${w} ${z}px "Be Vietnam Pro",sans-serif`, cut = (v, n) => v.length > n ? v.slice(0, n - 1) + '…' : v;
  t(s.name, 370, 150, '700 92px "Grenze Gotisch",serif'); t(`${S.cls.name}, ${S.course.name}`, 372, 205, F(32), '#cdb6b0');
  x.fillStyle = '#ffd34d'; x.fillRect(370, 240, 130, 100); t(rankOf(xpOf(s)), 435, 318, '700 84px "Grenze Gotisch",serif', '#1b0c14', 'center'); t(`${xpOf(s)} XP trong game`, 525, 304, F(34, 600));
  /* three kinds of facts, never mixed: what the student did alone, what the team did, how much they took part */
  const head = (v, y, sub) => { t(v, 50, y, F(38, 700), '#ffd34d'); t(sub, 50, y + 36, F(24), '#cdb6b0'); }, ab = abilityOf(s).slice(0, 8), w = withTeam(s.id), notes = (s.tests || []).filter(z => z.note).slice(-2);
  head('Năng lực cá nhân', 450, 'Chỉ gồm bài em làm riêng'); let y = 540; if (!ab.length) { t('Chưa có đánh giá riêng', 50, y, F(30, 600), '#9c8791'); y += 50; } ab.forEach(z => { t(cut(kindTag(z.k), 26), 50, y, F(28, 600)); t(z.t, 640, y, F(30, 700), '#8fcf5a'); t(z.src, 740, y, F(22), '#9c8791'); y += 46; }); notes.forEach(z => { t('“' + cut(z.note, 62) + '”', 50, y, F(24), '#cdb6b0'); y += 40; });
  y = Math.max(y + 40, 900); head('Cùng đội', y, 'Kết quả chung của cả đội'); t(`${w.n} trận, ${w.win} lần thắng, đội phá ${w.broke} bẫy`, 50, y + 88, F(30, 600));
  y += 170; head('Tham gia và khen thưởng', y, 'XP ghi việc tham gia, không phải band điểm'); linesOf(s, 3).forEach((z, i) => t(`${z.x > 0 ? '+' : ''}${z.x} XP, ${cut(z.w, 48)}`, 50, y + 88 + i * 42, F(26)));
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), name = 'the-reading.png'; let dl = null; try { dl = window.claude && claude.use ? await claude.use('downloads') : null; } catch (e) { }
  try { if (dl) await dl.save({ filename: name, data: blob }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } } catch (e) { toast('Chưa lưu được ảnh.'); }
}

/* ---------- the map ----------
   Everything on the map uses the 1672 x 941 grid of world.js. Layers come from assets.js: with the sky and all six
   islands in place the map is layered and moves with parallax, otherwise the one-piece painting is used.
   cam.z = zone in close-up, cam.b = boss in close-up; the card of that boss or zone sits on the free side. */
const MK = 1280 / 1672, mpx = v => (v * MK).toFixed(1) + 'px';
let cam = {}, sway = [0, 0], walking = false;
const LAYERS = Object.values(ASSETS.list).filter(a => a.group === 'map' && !a.single);
const layered = () => W.map === 'isles' && LAYERS.every(a => a.optional || A.has(a.id));
const ISLE = layered() ? W.isles : { plaque: { rung: [250, 446], dao: [650, 640], hang: [1010, 690], vuc: [1300, 868] }, hall: [178, 650], home: [195, 775] };
if (layered()) { W.route = ISLE.route; W.bosses.forEach(b => [b.x, b.y] = ISLE.at[b.id]); W.lords.forEach(b => [b.x, b.y] = ISLE.lords[b.id]); }
const ALLB = ORDER, zoneName = z => W.zones.find(x => x.id === z).name;
const inZone = z => ALLB.filter(b => b.zone === z), doneBy = (b, who) => who ? !!(who.rec[b.id] || {}).ok : !!S.beaten[b.id];
const zoneOpen = z => inZone(z).some(b => isOpen(b.id));
/* done, next, open, redo (one student's map) or shut */
const stateOf = (b, who) => doneBy(b, who) ? 'done' : !isOpen(b.id) ? 'shut' : who && who.rec[b.id] ? 'redo' : b === nextBoss(who) ? 'next' : 'open';
const SAY = { done: 'Đã hạ', next: 'Tiếp theo', open: 'Đang mở', redo: 'Cần ôn', shut: 'Chưa mở' };
const whyShut = b => { const w = waitsFor(b); return !inPlay(b.id) ? `Dạng này không có ở độ khó ${levelName()}.` : S.open[b.id] === false ? 'Thầy cô đang khoá chặng này.' : isLord(b) ? (b.id === 'final' ? 'Cần hạ đủ 4 Chúa vùng.' : `Cần hạ hết boss ở ${zoneName(b.zone)}, còn ${w.length} boss.`) : w.length ? `Cần hạ ${w[0].name} trước.` : 'Chặng này chưa có bài đọc.'; };

/* the lessons of a road stand as small lights between two islands */
const roadLine = id => { const l = roadOf(id); return l.length ? `<p class="worth">Đường tới boss: đã qua ${l.filter(x => LEARN.passed(S.ways[id] || {}, x)).length}/${l.length} ải</p>` : ''; };
function dotsOf(b, i) {
  if (!inPlay(b.id) || !isOpen(b.id) && !S.beaten[b.id]) return ''; const l = roadOf(b.id), a = W.bosses[i - 1], from = a ? [a.x, a.y] : ISLE.home, pts = [from, ...(a && W.route[b.id] || []), [b.x, b.y]], seg = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1])), all = seg.reduce((x, y) => x + y, 0), pad = Math.min(all * .28, 74);
  const at = d => { let k = 0; while (k < seg.length - 1 && d > seg[k]) d -= seg[k++]; const t = d / (seg[k] || 1); return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t]; }, cur = LEARN.next(b.id, S.ways[b.id] || {});
  return l.map((x, k) => { const p = at(pad + (all - 2 * pad) * (l.length > 1 ? k / (l.length - 1) : .5)), s = stateAt(b.id, x); return `<button class="rdot s-${s} ${x === cur ? 'cur' : ''} ${x === G ? 'gate' : ''}" style="left:${mpx(p[0])};top:${mpx(p[1])}" data-a="todot:${b.id}:${x}" title="${x === G ? 'Thủ vệ' : SK(x).vi}" aria-label="Ải ${k + 1}, ${x === G ? 'Thủ vệ' : SK(x).vi}, ${STN[s]}"></button>`; }).join('');
}

function path(who) {
  const last = Math.max(...W.bosses.map((b, i) => ['done', 'next'].includes(stateOf(b, who)) ? i : 0));
  return W.bosses.map((b, i) => { const p = i && W.route[b.id]; if (!p || i > last) return ''; const a = W.bosses[i - 1], d = 'M' + [[a.x, a.y], ...p, [b.x, b.y]].map(q => q.join(' ')).join('L'); return `<path class="pg" d="${d}"/><path class="pf" d="${d}"/>`; }).join('');
}

/* the card beside a close-up */
function card(who) {
  if (cam.b) {
    const b = boss(cam.b), s = stateOf(b, who), w = W.weapons[b.w], r = who && who.rec[b.id], ok = S.cls.st.filter(x => (x.rec[b.id] || {}).ok).length;
    const act = who ? '' : s === 'shut' ? btn('unlock:' + b.id, 'Mở khoá chặng này', b.pack ? 'go' : '') : (b.pack ? btn(s === 'done' ? 'go:route:' + b.id : 'travel:' + b.id, s === 'done' ? 'Ôn và đánh lại' : 'Lên đường', 'go') : '') + (s === 'done' ? '' : btn('relock:' + b.id, 'Khoá lại'));
    return `<span class="chip ${s}">${who && s === 'done' ? 'Đã nắm' : SAY[s]}</span><h3>${b.name}</h3><p class="ty">${b.type}</p>${who ? '' : roadLine(b.id)}${isLord(b) && !layered() ? '' : `<div class="cp">${A.thumb(b.id)}</div>`}
      ${w ? `<div class="pred">${A.weapon(b.w)}<p>Sợ nhất <b>${w.name}</b><br>${w.skill}</p></div>` : ''}
      <p>${s === 'shut' ? whyShut(b) : who ? (r ? `${esc(who.name)} đúng ${r.right}/${r.total} câu.` : `${esc(who.name)} chưa đánh boss này.`) : !b.pack ? 'Chặng này chưa có bài đọc.' : `${ok ? `${ok}/${S.cls.st.length} em từng làm riêng đạt.` : ''}`}</p>${who ? '' : `<div class="cread">${nameUse(b.id)}<div class="row">${btn('seeuse:' + b.id, 'Sửa bài')}${btn('other:' + b.id, 'Đổi bài đọc')}${btn('sheets:' + b.id, 'In bài')}</div></div>`}<div class="row">${btn('wide', 'Toàn bản đồ')}${act}</div>`;
  }
  const l = inZone(cam.z);
  return `<h3>${zoneName(cam.z)}</h3><p>Đã hạ ${l.filter(b => doneBy(b, who)).length}/${l.length} boss</p><div class="zl">${l.map(b => { const s = stateOf(b, who); return btn('node:' + b.id, `<b>${b.type.split(',')[0]}</b><small>${b.name}</small><span class="chip ${s}">${SAY[s]}</span>`); }).join('')}</div><div class="row">${btn('wide', 'Toàn bản đồ')}</div>`;
}

/* place every layer for the current close-up; far layers move less, near ones more */
function paintCam() {
  const m = $('.map'); if (!m) return; const lay = layered(); let s = lay ? 1.05 : 1, fx = 640, fy = 360, cx = 640, right = false;
  if (cam.b) { const b = boss(cam.b); fx = b.x * MK; fy = (b.y - 40) * MK; s = 1.75; } else if (cam.z) { const l = inZone(cam.z); fx = l.reduce((a, b) => a + b.x, 0) / l.length * MK; fy = l.reduce((a, b) => a + b.y, 0) / l.length * MK; s = 1.6; }
  const close = !!(cam.b || cam.z); if (close) { right = fx < 640; cx = right ? 430 : 850; }
  const lim = (v, size) => Math.min(0, Math.max(size * (1 - s), v)), tx = lim(cx - s * fx + sway[0] * 40, 1280), ty = lim(350 - s * fy + sway[1] * 24, 720);
  m.querySelectorAll('.mlay').forEach(e => { const d = +e.dataset.depth; e.style.transform = `translate(${tx * d}px,${ty * d}px) scale(${1 + (s - 1) * d})`; });
  m.classList.toggle('close', close); m.querySelectorAll('.node').forEach(e => e.classList.toggle('sel', e.dataset.a === 'node:' + cam.b));
  const c = $('#mcard'); c.className = `panel ${close && !walking ? 'on' : ''} ${right ? 'r' : 'l'}`; if (close) c.innerHTML = card(S.arg && st(S.arg));
}

/* screens */
Object.assign(V, {
  map(sid) {
    const who = sid && st(sid), lay = layered(), seen = who ? null : S.seen, n = nextBoss(who), i = who ? S.cls.st.indexOf(who) : 0, N = S.cls.st.length;
    if (cam.who !== sid) cam = { who: sid };
    const place = a => `left:${mpx(a.rect[0])};top:${mpx(a.rect[1])};width:${mpx(a.rect[2])};height:${mpx(a.rect[3])}`;
    const layer = a => A.has(a.id) ? A.pic(a.id, `ml ${a.zone && a.zone !== 'hall' && !zoneOpen(a.zone) ? 'dark' : ''}`, place(a)) : '';
    const wrap = (d, x) => x && `<div class="mlay" data-depth="${d}">${x}</div>`;
    const node = b => {
      const s = stateOf(b, who), news = seen && seen[b.id] !== (s === 'done' ? 'd' : s === 'shut' ? undefined : 'o') && s !== 'shut' ? (s === 'done' ? 'won' : 'fresh') : '';
      return `<button class="node ${s} ${isLord(b) ? 'lord' : ''} ${b.label || ''} ${news}" style="left:${mpx(b.x)};top:${mpx(b.y)}" data-a="node:${b.id}" aria-label="${esc(b.type)}, ${b.name}, ${SAY[s]}">${isLord(b) ? '' : A.img('u-ring', 'ring')}${isLord(b) && !lay ? '' : A.thumb(b.id)}${s === 'shut' || news === 'fresh' ? A.lock : ''}${s === 'done' ? '<span class="tick"><svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg></span>' : ''}${s === 'redo' ? '<span class="chip redo">Cần ôn</span>' : ''}<b>${b.tag || b.name}</b></button>`;
    };
    const plaque = z => { const l = inZone(z.id).filter(b => inPlay(b.id)), k = l.filter(b => doneBy(b, who)).length, p = ISLE.plaque[z.id]; return p ? `<button class="zone ${zoneOpen(z.id) ? '' : 'shut'}" style="left:${mpx(p[0])};top:${mpx(p[1])}" data-a="zone:${z.id}">${z.name}${l.length ? `<em>${k}/${l.length}</em>` : ''}</button>` : ''; };
    const at = !who && S.at && boss(S.at) || { x: ISLE.home[0], y: ISLE.home[1] }, dx = !who && S.at ? 52 : 0;
    const world = `${lay ? LAYERS.filter(a => a.depth === 1).map(layer).join('') : A.pic('map/painting', 'ml', 'inset:0;width:1280px;height:720px')}
      ${lay ? '' : W.zones.filter(z => !zoneOpen(z.id) || seen && !inZone(z.id).some(b => seen[b.id])).map(z => A.img('fog-' + z.id, 'fog ' + (zoneOpen(z.id) ? 'lift' : ''), `style="left:${mpx(z.fog[0])};top:${mpx(z.fog[1])};width:${mpx(z.fog[2])}"`)).join('')}
      <svg class="route" viewBox="0 0 1672 941" aria-hidden="true">${path(who)}</svg>${who ? '' : W.bosses.map(dotsOf).join('')}${W.zones.map(plaque).join('')}${W.lords.map(node).join('')}${W.bosses.map(node).join('')}
      <button class="node hallnode" style="left:${mpx(ISLE.hall[0])};top:${mpx(ISLE.hall[1])}" data-a="go:hall"><b>Sảnh luyện tập</b></button><div class="token" style="left:${mpx(at.x - dx)};top:${mpx(at.y)}">${who ? heroImg(who, 74) : guide(64)}</div>`;
    const back = LAYERS.filter(a => a.depth < 1), front = LAYERS.filter(a => a.depth > 1);
    return `<div class="map">${lay ? back.map(a => wrap(a.depth, layer(a))).join('') : ''}${wrap(1, world)}${lay ? front.map(a => wrap(a.depth, layer(a))).join('') : ''}<div class="shade"></div>
      ${bar(who ? 'Bản đồ của ' + esc(who.name) : 'Bản đồ ' + esc(S.cls.name), who ? { back: 'go:map', label: 'Cả lớp', on: 'map' } : { on: 'map', extra: btn('go:level', `<small>Độ khó</small> ${levelName()}`) + (S.sand ? '<span class="chip sandy">Lớp chơi thử</span>' : '') })}<div id="mcard"></div>
      <div class="mbar">${who ? `<span class="rank">${rankOf(xpOf(who))}</span><div class="wr">${xpLine(who)}<small>${who.dmg} sát thương, ${who.mvp} lần MVP</small></div>${btn('go:student:' + sid, 'Hồ sơ')}${btn('png:' + sid, 'Lưu ảnh')}${btn('go:map:' + S.cls.st[(i + N - 1) % N].id, 'Em trước')}${btn('go:map:' + S.cls.st[(i + 1) % N].id, 'Em sau')}`
        : `<div class="legend">${['done', 'next', 'open', 'shut'].map(k => `<span class="${k}"><i></i>${SAY[k]}</span>`).join('')}</div>${S.battle && !S.battle.saved || S.last ? btn('cont', `<small>Tiếp tục</small>${S.battle && !S.battle.saved ? 'Trận đang dở' : S.last && SK(S.last.sk) ? SK(S.last.sk).vi : ''}`, 'go nx') : n ? btn('go:route:' + n.id, `<small>Tiếp theo</small>${n.type}`, 'go nx') : finished() ? btn('go:story:end', `<small>Đã hạ đủ ${ORDER.filter(b => inPlay(b.id)).length} boss</small>Xem đoạn kết`, 'go nx') : '<b>Chưa có chặng nào đang mở.</b>'}${btn('go:wiki', 'Bách khoa')}${S.sess ? btn('endday', 'Kết thúc buổi') : ''}`}</div></div>`;
  }
});

/* remember what the class has seen, so a newly opened or beaten place plays its moment exactly once */
after.map = () => {
  paintCam(); if (S.arg) return; const now = {}; ALLB.forEach(b => { const s = stateOf(b); if (s !== 'shut') now[b.id] = s === 'done' ? 'd' : 'o'; });
  if (S.seen && ALLB.some(b => now[b.id] && now[b.id] !== S.seen[b.id])) SFX.unlock();
  if (JSON.stringify(S.seen) !== JSON.stringify(now)) { S.seen = now; save(); }
};

/* teacher actions */
Object.assign(D, {
  node(id) { if (walking) return; cam.b = cam.b === id ? null : id; if (!cam.b) return D.wide(); paintCam(); },
  todot(id, x) { pickN[id] = x; enter('route', id); },
  zone(z) { if (walking) return; cam.b = null; cam.z = z; paintCam(); },
  wide() { cam.b = cam.z = null; paintCam(); },
  unlock(id) { S.open[id] = true; save(); draw(); },
  relock(id) { S.open[id] = false; save(); draw(); },
  /* the hero follows the glowing path, then the road to the boss opens */
  travel(id) {
    const tk = $('.token'); if (walking || !tk || S.arg) return; SFX.tap(); const b = boss(id), from = boss(S.at || ''), i = W.bosses.indexOf(from), j = W.bosses.indexOf(b); let pts = [];
    if (i >= 0 && j > i && W.bosses.slice(i + 1, j + 1).every(x => W.route[x.id])) W.bosses.slice(i + 1, j + 1).forEach(x => pts.push(...W.route[x.id], [x.x, x.y]));
    else pts = [[((from || { x: ISLE.home[0] }).x + b.x) / 2, Math.min((from || { y: ISLE.home[1] }).y, b.y) - 70], [b.x, b.y]];
    S.at = id; walking = true; paintCam();
    const end = () => { walking = false; cam = {}; if (S.view === 'map') enter('route', id); };
    pts = [[parseFloat(tk.style.left) / MK, parseFloat(tk.style.top) / MK], ...pts.slice(0, -1), [b.x - 52, b.y]];
    const len = pts.map((p, k) => k ? Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), all = len.reduce((x, y) => x + y, 0) || 1, ms = Math.min(S.quick ? 600 : 1900, 700 + all * 1.6); let run = 0;
    tk.animate(pts.map((p, k) => ({ left: mpx(p[0]), top: mpx(p[1]), offset: Math.min(1, (run += len[k]) / all) })), { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    for (let t = 200; t < ms; t += 380) setTimeout(() => walking && cue('step'), t); setTimeout(end, ms + 150);
  },
  png: id => exportCard(st(id))
});

/* the layered map leans a little with the pointer */
document.addEventListener('pointermove', e => { if (S.view !== 'map' || cam.b || cam.z || walking || !layered()) return; sway = [.5 - e.clientX / innerWidth, .5 - e.clientY / innerHeight]; paintCam(); });
