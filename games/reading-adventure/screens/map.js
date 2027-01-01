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
   A wide place (W.land) that is dragged, zoomed and walked over with the arrow keys. Each stage is a floating island with its boss and the guardian at its edge; the road leads to it over stepping stones, one lane behind another, with a monster on each.
   Layers move at different speeds (sky, clouds, islands, clouds in front). A stage that is not open lies under fog; the fog opens while the pointer, a finger or the keyboard is on it.
   Every monster of every road stands there with its own picture. The same list as the road screen, the book and the pieces of the weapon: LEARN.road.
   Inside a stage: 1200 x 780, its middle at 600, 500 (AT). cam: x, y the point of the world in the middle, z how near; b = boss, m = [boss, node]: its card stands on the free side. It stays when the teacher comes back. */
const LD = W.land, LANE = { step: 165, span: 430, gap: 145, gate: 150, boss: 385 }, AT = { w: 1200, h: 780, x: 600, y: 500 }, VIEW = { x: 640, y: 372 }, ZMIN = .2, ZMAX = 2;
let cam = {}, walking = false;
const ALLB = ORDER, zoneName = z => W.zones.find(x => x.id === z).name, isRoad = id => !isLord(boss(id));
const inZone = z => ALLB.filter(b => b.zone === z), doneBy = (b, who) => who ? !!(who.rec[b.id] || {}).ok : !!S.beaten[b.id];
/* done, next, open, redo (one student's map) or shut */
const stateOf = (b, who) => doneBy(b, who) ? 'done' : !isOpen(b.id) ? 'shut' : who && who.rec[b.id] ? 'redo' : b === nextBoss(who) ? 'next' : 'open';
const SAY = { done: 'Đã hạ', next: 'Tiếp theo', open: 'Đang mở', redo: 'Cần ôn', shut: 'Chưa mở' };
const whyShut = b => { const w = waitsFor(b); return !inPlay(b.id) ? `Dạng này không có ở độ khó ${levelName()}.` : S.gv ? 'Thầy cô chưa mở chặng này.' : S.open[b.id] === false ? 'Thầy cô đang khoá chặng này.' : isLord(b) ? (b.id === 'final' ? 'Cần hạ đủ 4 Chúa vùng.' : `Cần hạ hết boss ở ${zoneName(b.zone)}, còn ${w.length} boss.`) : w.length ? `Cần hạ ${w[0].name} trước.` : 'Chặng này chưa có bài đọc.'; };

const roadLine = id => { const l = roadOf(id); return l.length ? `<p class="worth">Đã qua ${l.filter(x => LEARN.passed(S.ways[id] || {}, x)).length}/${l.length} ải</p>` : ''; };
/* where everything stands inside a stage: { d, lanes: [{ route, c, pts: [[node, x, y]] }], gate, boss, from }. toW: the same point in the world */
const toW = (id, p) => { const [x, y, s] = LD.at[id]; return [x + (p[0] - AT.x) * s, y + (p[1] - AT.y) * s]; };
/* what stands farther back is smaller */
const deep = y => +(.82 + (y - 410) / 250 * .36).toFixed(3);
function stageAt(id) {
  const d = LD.at[id][3], X = v => AT.x + d * v; if (!isRoad(id)) return { d, lanes: [], gate: [AT.x, 540], boss: [AT.x, 540], from: [X(-300), 600] };
  const brs = CURR.branches(id, (S.ways[id] || {}).off || []), n = brs.length, ys = n > 2 ? [418, 534, 660] : n > 1 ? [458, 622] : [556];
  return { d, from: [X(-560), 560], gate: [X(LANE.gate), 545], boss: [X(LANE.boss), 560], lanes: brs.map((b, k) => { const step = Math.min(LANE.step, LANE.span / Math.max(1, b.nodes.length - 1)); return { route: b.route, c: BRC[CURR.of(id).indexOf(b.route)], pts: b.nodes.map((x, i) => [x, X(LANE.gate - LANE.gap - (b.nodes.length - 1 - i) * step), ys[k] + (i % 2 ? 12 : -12)]) }; }) };
}
const spotOf = id => toW(id, stageAt(id).boss);
const curve = p => { let d = `M${p[0][0]} ${p[0][1]}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c; d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(0)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(0)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(0)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(0)} ${c[0]} ${c[1]}`; } return d; };
/* stages in walking order: bosses of a zone, its lord, the next zone */
const WALK = W.zones.flatMap(z => [...W.bosses.filter(b => b.zone === z.id), ...W.lords.filter(b => b.zone === z.id)]);
const seg = (p, c, on, w = '') => `<path class="p0" d="${curve(p)}"/><path class="p1 ${on ? 'on' : ''} ${w}" d="${curve(p)}" style="stroke:${c}"/>`;
const onWay = (b, who) => inPlay(b.id) && stateOf(b, who) !== 'shut';
/* from one stage to the next, hanging a little between them; and the road inside a stage */
const bridges = who => { let at = LD.home; return WALK.map(b => { const s = stageAt(b.id), to = toW(b.id, s.from), mid = [(at[0] + to[0]) / 2, (at[1] + to[1]) / 2 + 46], out = seg([at, mid, to], '#f3d9a0', onWay(b, who), inPlay(b.id) ? '' : 'off'); at = toW(b.id, isRoad(b.id) ? [s.boss[0] + s.d * 70, s.boss[1] + 20] : [AT.x + s.d * 300, 600]); return out; }).join(''); };
const inside = (b, who) => { const s = stageAt(b.id), on = onWay(b, who); return !isRoad(b.id) || !inPlay(b.id) ? seg([s.from, s.boss], '#f3d9a0', on) : s.lanes.map(l => seg([s.from, ...l.pts.map(p => [p[1], p[2]]), s.gate], l.c, on)).join('') + seg([s.gate, s.boss], '#f3d9a0', on); };
const at4 = (x, y) => `left:${Math.round(x)}px;top:${Math.round(y)}px`;
/* a monster or the guardian on the map. It keeps its own picture in every state; the state is a mark beside it */
function spot(id, x, px, py, i, who) {
  const s = stateAt(id, x), cur = !who && x === LEARN.next(id, S.ways[id] || {}) && isOpen(id), name = x === G ? 'Thủ vệ' : SK(x).name, live = !who && mapNext() === id;
  return `<button class="rdot s-${s} ${cur ? 'cur' : ''} ${x === G ? 'gate' : ''}" style="${at4(px, py)};scale:${deep(py)}" data-a="todot:${id}:${x}" data-id="${id}/${x}" ${who ? 'tabindex="-1"' : ''} aria-label="${x === G ? '' : `Ải ${i + 1}, `}${name}, ${STN[s]}"><i class="disc"></i>${x === G ? live ? guardLive(id, 110) : guardPic(id) : live ? monLive(x, 78) : monPic(x)}${who ? '' : s === 'shut' ? A.lock : s === 'ok' || s === 'legacy' ? TICK : s === 'review' ? '<span class="chip redo">Ôn</span>' : ''}</button>`;
}
const TICK = '<span class="tick"><svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg></span>', mapNext = () => (nextBoss() || {}).id;
const stageDots = (b, who) => { if (!inPlay(b.id) || !isRoad(b.id)) return ''; const s = stageAt(b.id), many = s.lanes.length > 1; return s.lanes.map(l => `${many ? (([, x, y], beside) => `<span class="brl ${beside === s.d < 0 ? '' : 'r'}" style="${at4(x - s.d * (beside ? 58 : 44), beside ? y + 6 : y - 74 * deep(y))};--bc:${l.c}">${CURR.routes[l.route].type}</span>`)(l.pts[0], l.pts.length < 4) : ''}${l.pts.map(([x, px, py], i) => spot(b.id, x, px, py, i, who)).join('')}`).join('') + spot(b.id, G, ...s.gate, 0, who); };
const levelsOf = id => [4, 5, 7].filter(l => RD.inLevel(id, l)).map(l => RD.LEVELS[l][0]).join(', ');

/* the card beside a close-up */
const needs = (id, x) => { if (stateAt(id, x) !== 'shut' || !isOpen(id)) return stateAt(id, x) === 'shut' ? '<p>Chặng này chưa mở.</p>' : ''; const l = LEARN.waits(id, S.ways[id] || {}, x); return x === G && l.length > 2 ? `<p>Còn ${l.length} quái phía trước.</p>` : `<p>${missing(id, x)}</p>`; };
function card(who) {
  if (cam.m) return `${nodePanel(...cam.m).replace('<div class="adm">', needs(...cam.m) + '$&')}<div class="row">${btn('wide', 'Đóng')}${btn('go:route:' + cam.m[0], 'Cả đường đi')}</div>`;
  if (cam.b) {
    const b = boss(cam.b), s = stateOf(b, who), w = W.weapons[b.w], r = who && who.rec[b.id], ok = S.cls.st.filter(x => (x.rec[b.id] || {}).ok).length;
    const act = who ? '' : s === 'shut' ? btn('unlock:' + b.id, 'Mở khoá chặng này', b.pack ? 'go' : '') : (b.pack ? btn(s === 'done' ? 'go:route:' + b.id : 'travel:' + b.id, s === 'done' ? 'Ôn và đánh lại' : 'Lên đường', 'go') : '') + (s === 'done' ? '' : btn('relock:' + b.id, 'Khoá lại'));
    return `<span class="chip ${s}">${who && s === 'done' ? 'Đã nắm' : SAY[s]}</span><h3>${b.name}</h3><p class="ty">${b.type}</p>${who ? '' : roadLine(b.id)}<div class="cp">${A.thumb(b.id)}</div>
      ${w ? `<div class="pred">${toolPic(b.id)}<p><b>${weaponVi(b.id)}</b></p></div>` : ''}
      <p>${s === 'shut' ? whyShut(b) : who ? (r ? `${esc(who.name)} đúng ${r.right}/${r.total} câu.` : `${esc(who.name)} chưa đánh boss này.`) : !b.pack ? 'Chặng này chưa có bài đọc.' : `${ok ? `${ok}/${S.cls.st.length} em từng làm riêng đạt.` : ''}`}</p>${who ? '' : `<div class="cread">${nameUse(b.id)}<div class="row">${btn('seeuse:' + b.id, 'Sửa bài')}${btn('other:' + b.id, 'Đổi bài đọc')}${btn('sheets:' + b.id, 'In bài')}</div></div>`}<div class="row">${btn('wide', 'Đóng')}${act}</div>`;
  }
}

/* what the camera shows: a whole stage, or one thing beside its card */
const lookAt = id => { const [x, y, s] = LD.at[id]; Object.assign(cam, { x, y: y - 118 * s, z: .855 / s }); };
const homeStage = who => { const n = nextBoss(who); return n ? n.id : S.at || 'sau'; };
/* to a point, with the card on the other side */
const near = (x, y, z) => { cam.side = x > LD.w - 700 ? 'l' : 'r'; Object.assign(cam, { z, y, x: x + (cam.side === 'r' ? 1 : -1) * 210 / z }); };
function paintCam(quick) {
  const m = $('.map'); if (!m) return; cam.z = Math.max(ZMIN, Math.min(ZMAX, cam.z)); const { z } = cam, keep = (v, mid, lo, hi, size) => size * z <= hi - lo ? size / 2 : Math.max((mid - lo) / z, Math.min(size - (hi - mid) / z, v));
  cam.x = keep(cam.x, VIEW.x, 0, 1280, LD.w); cam.y = keep(cam.y, VIEW.y, 60, 660, LD.h); const w = m.querySelector('.world'), l = VIEW.x - cam.x * z, t = VIEW.y - cam.y * z;
  w.classList.toggle('quick', !!quick); w.style.transform = `translate(${l}px,${t}px) scale(${z})`; w.style.setProperty('--iz', 21 / 46 / z); m.classList.toggle('far', z < .42);
  /* depth: the sky hardly moves, the scenery behind a stage moves less than its ground, the clouds in front move more */
  const lay = (e, x, y) => { if (e) e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }, lim = (v, n) => Math.max(-n, Math.min(n, v)), fx = cam.x / LD.w - .5, fy = cam.y / LD.h - .5; lay(m.querySelector('.msky'), -60 - fx * 110, -40 - fy * 76); lay(m.querySelector('.mnear'), -fx * 620, Math.max(0, z - ZMIN) * 420 - fy * 40);
  m.querySelectorAll('.back').forEach(e => { const [x, y, s] = LD.at[e.dataset.s]; lay(e, lim((cam.x - x) * .06, 46) / s, lim((cam.y - y + 118 * s) * .05, 24) / s); });
  const r = $('.mmap i'); if (r) { const k = 168 / LD.w, a = Math.max(0, -l / z), b = Math.max(0, -t / z), c = Math.min(LD.w, (1280 - l) / z), d = Math.min(LD.h, (720 - t) / z); r.style.cssText = `left:${a * k}px;top:${b * k}px;width:${(c - a) * k}px;height:${(d - b) * k}px`; }
  const open = !!(cam.b || cam.m) && !walking; m.classList.toggle('close', open); m.querySelectorAll('.stg').forEach(e => e.classList.toggle('held', open && e.dataset.s === (cam.b || cam.m[0]))); m.querySelectorAll('.node,.rdot').forEach(e => e.classList.toggle('sel', !!cam.b && e.dataset.a === 'node:' + cam.b || !!cam.m && e.dataset.a === 'todot:' + cam.m.join(':')));
  const c = $('#mcard'), key = open && JSON.stringify([cam.b, cam.m]); c.className = `panel ${open ? 'on' : ''} ${cam.side || 'r'}`; if (open && c.dataset.k !== key) { c.innerHTML = card(S.arg && st(S.arg)); c.dataset.k = key; ANIM.mount(c); } if (!open) c.dataset.k = '';
}

/* screens */
Object.assign(V, {
  map(sid) {
    const who = sid && st(sid), seen = who ? null : S.seen, n = nextBoss(who), i = who ? S.cls.st.indexOf(who) : 0, N = S.cls.st.length, key = [S.id, S.level, sid || ''].join('|');
    if (cam.key !== key) { cam = { key }; lookAt(homeStage(who)); }
    const isle = (k, x, y, w) => { const a = ASSETS.list['map/island-' + k], h = Math.round(w * a.h / a.w); return A.has(a.id) ? A.pic(a.id, 'isle', `${at4(x - w / 2, y - h * (LD.foot[k] || .8))};width:${w}px;height:${h}px`) : ''; }, pic = (id, c, style = '') => A.has('map/' + id) ? A.pic('map/' + id, c, style) : '';
    const place = b => { const [x, y, s] = LD.at[b.id]; return `${at4(x - AT.x, y - AT.y)};--s:${s};--d:${isRoad(b.id) ? LD.at[b.id][3] : 0}`; }, dark = b => stateOf(b, who) === 'shut' || !inPlay(b.id);
    const island = b => { const w = LD.isle, a = ASSETS.list['map/island-' + b.zone], h = Math.round(w * a.h / a.w); return pic('isle-' + b.id, 'isle', `${at4(AT.x + LD.at[b.id][3] * 325 - w / 2, 530 - h * LD.foot[b.zone])};width:${w}px;height:${h}px`); };
    const stones = b => inPlay(b.id) ? stageAt(b.id).lanes.map(l => l.pts.map(([, x, y], i) => { const w = 172 * deep(y), f = ART_FILES['map/stone-' + b.id], h = f ? w * f[2] / f[1] : 0; return pic('stone-' + b.id, 'isle' + (i % 2 ? ' f' : ''), `${at4(x - w / 2, y - h * LD.stone[b.zone])};width:${w | 0}px;height:${h | 0}px`); }).join('')).join('') : '';
    const scenery = b => `<div class="dio" style="${place(b)}">${isRoad(b.id) ? `<div class="back" data-s="${b.id}">${pic('cloud-b', 'cl', `${at4(AT.x + LD.at[b.id][3] * 300 - 520, 330)};width:1040px`)}</div>${island(b)}${stones(b)}` : isle(b.zone, AT.x, 580, LD.island[b.id])}</div>`;
    const stage = b => {
      const s = stateOf(b, who), news = seen && inPlay(b.id) && seen[b.id] !== (s === 'done' ? 'd' : s === 'shut' ? undefined : 'o') && s !== 'shut' ? (s === 'done' ? 'won' : 'fresh') : '', [x, y] = stageAt(b.id).boss, off = !inPlay(b.id), l = roadOf(b.id), ok = l.filter(z => LEARN.passed(S.ways[b.id] || {}, z)).length;
      return `<div class="stg ${s} ${off ? 'off' : ''} ${dark(b) ? 'fogged' : ''} ${news} ${isRoad(b.id) ? '' : 'lord'}" data-s="${b.id}" style="${place(b)}"><i class="hit"></i><svg class="route" viewBox="0 0 ${AT.w} ${AT.h}" aria-hidden="true">${inside(b, who)}</svg>${stageDots(b, who)}
        <button class="node ${s} ${isRoad(b.id) ? '' : 'lord'} ${off ? 'off' : ''}" style="${at4(x, y)}" data-a="node:${b.id}" tabindex="-1" aria-hidden="true"><i class="glow"></i>${s === 'next' && !who && !off ? A.boss(b.id, isRoad(b.id) ? 252 : 300) : A.thumb(b.id)}${dark(b) || news === 'fresh' ? A.lock : ''}${s === 'done' ? TICK : ''}</button>
        ${dark(b) || news === 'fresh' ? `<div class="fog" aria-hidden="true">${pic('fog-l', 'fl')}${pic('fog-r', 'fr')}<div class="shade2">${isRoad(b.id) ? island(b) : isle(b.zone, AT.x, 580, LD.island[b.id])}</div>${pic('fog-f', 'ff')}</div>` : ''}
        <button class="sign ${s}" data-a="node:${b.id}" aria-label="${esc(b.en)}, ${b.name}, ${SAY[s]}"><b>${b.en}</b><small>${b.name}${off ? `<em>Chỉ mức ${levelsOf(b.id)}</em>` : s === 'redo' ? '<em>Cần ôn</em>' : s === 'done' ? '<em>Đã hạ</em>' : !who && l.length && s !== 'shut' ? `<em>${ok}/${l.length} ải</em>` : ''}</small></button></div>`;
    };
    const far = [...WALK].sort((a, b) => LD.at[a.id][1] - LD.at[b.id][1]);
    const nx = n && isRoad(n.id) && !who ? LEARN.next(n.id, S.ways[n.id] || {}) : null, st1 = nx && stageAt(n.id), pt = nx && (nx === G ? st1.gate : (st1.lanes.flatMap(l => l.pts).find(p => p[0] === nx) || []).slice(1)), moved = !who && (S.at || nx && LEARN.waits(n.id, S.ways[n.id] || {}, G).length < LEARN.nodes(n.id, S.ways[n.id] || {}).length), here = !moved ? null : pt && pt.length && (S.at === n.id || !S.at) ? n.id : boss(S.at) ? S.at : 'sau', hs = here && stageAt(here), at = !here ? LD.home : toW(here, here === (n || {}).id && pt ? [pt[0] - hs.d * 58, pt[1] + 10] : [hs.boss[0] - hs.d * 110, hs.boss[1] + 24]);
    const world = `<div class="lay">${LD.clouds.map(([x, y, w, k, f]) => pic('cloud-' + k, 'cl ' + (f ? 'f' : ''), `${at4(x - w / 2, y - 120)};width:${w}px`)).join('')}${far.map(scenery).join('')}${isle('hall', ...LD.hall)}</div>
      <svg class="route way" viewBox="0 0 ${LD.w} ${LD.h}" aria-hidden="true">${bridges(who)}</svg><button class="hallnode" style="${at4(LD.hall[0], LD.hall[1] - LD.hall[2] * .72)}" data-a="go:hall"><b>Sảnh luyện tập</b></button>${far.map(stage).join('')}<div class="token" style="${at4(...at)};scale:${here ? LD.at[here][2] : 1}">${who ? heroImg(who, 84) : guide(84)}</div>`;
    return `<div class="map">${A.has('map/sky') ? A.pic('map/sky', 'msky') : ''}<div class="world ${who ? 'one' : ''}" style="width:${LD.w}px;height:${LD.h}px">${world}</div><div class="mnear" aria-hidden="true">${[['b', -330, 560, 760, 0], ['a', 250, 640, 620, 1], ['a', 760, 630, 640, 0], ['b', 1010, 550, 780, 1]].map(([k, x, y, w, f]) => pic('cloud-' + k, 'cl ' + (f ? 'f' : ''), `${at4(x, y)};width:${w}px`)).join('')}</div><div class="shade"></div>
      ${bar(who ? 'Bản đồ của ' + esc(who.name) : 'Bản đồ ' + esc(S.cls.name), who ? { back: 'go:map', label: 'Cả lớp', on: 'map' } : { on: 'map', extra: btn('go:level', `<small>Độ khó</small> ${levelName()}`) + btn('stages', S.gv ? 'Thầy cô mở chặng' : 'Mở chặng') + (S.sand ? '<span class="chip sandy">Lớp chơi thử</span>' : '') })}<div id="mcard"></div>
      <div class="mtool ${who ? 'up' : ''}"><div class="mmap" role="img" aria-label="Bản đồ nhỏ">${WALK.map(b => { const p = spotOf(b.id), k = 168 / LD.w; return `<u class="${stateOf(b, who)} ${isLord(b) ? 'big' : ''}" style="left:${p[0] * k}px;top:${p[1] * k}px"></u>`; }).join('')}<i></i></div><div class="mz">${btn('mzoom:-1', '−', '', 'aria-label="Thu nhỏ"')}${btn('mzoom:1', '+', '', 'aria-label="Phóng to"')}${btn('wide', 'Cả bản đồ')}${btn('mhome', 'Về lớp')}</div></div>
      <div class="mbar">${who ? `<span class="rank">${rankOf(xpOf(who))}</span><div class="wr">${xpLine(who)}<small>${who.dmg} sát thương, ${who.mvp} lần MVP</small></div>${btn('go:student:' + sid, 'Hồ sơ')}${btn('png:' + sid, 'Lưu ảnh')}${btn('go:map:' + S.cls.st[(i + N - 1) % N].id, 'Em trước')}${btn('go:map:' + S.cls.st[(i + 1) % N].id, 'Em sau')}`
        : `${S.battle && !S.battle.saved || S.last ? btn('cont', `<small>Tiếp tục</small>${S.battle && !S.battle.saved ? 'Trận đang dở' : S.last && SK(S.last.sk) ? SK(S.last.sk).vi : ''}`, 'go nx') : n ? btn('go:route:' + n.id, `<small>Tiếp theo</small>${n.type}`, 'go nx') : finished() ? btn('go:story:end', `<small>Đã hạ đủ ${ORDER.filter(b => inPlay(b.id)).length} boss</small>Xem đoạn kết`, 'go nx') : btn('stages', '<small>Chưa có chặng nào mở</small>Mở chặng', 'go nx')}${btn('go:wiki', 'Bách khoa')}${S.sess ? btn('endday', 'Kết thúc buổi') : ''}`}</div></div>`;
  }
});

/* every stage of this difficulty with one switch each */
O.stages = () => `<h2>Mở chặng</h2><div class="showp">${[['0', 'Hạ boss mới mở chặng sau'], ['1', 'Thầy cô tự mở']].map(([k, t]) => btn('gv:' + k, t, S.gv === (k === '1') ? 'on' : '', `aria-pressed="${S.gv === (k === '1')}"`)).join('')}</div><div class="stlist">${ORDER.filter(b => inPlay(b.id)).map(b => { const s = stateOf(b), on = s !== 'shut'; return `<button data-a="${on ? 'relock' : 'unlock'}:${b.id}" class="${on ? 'on' : ''}" ${s === 'done' ? 'disabled' : ''} aria-pressed="${on}">${A.thumb(b.id)}<b>${b.en}</b><em>${s === 'done' ? 'Đã hạ' : on ? 'Đang mở' : 'Khoá'}</em></button>`; }).join('')}</div><div class="row">${btn('stall:0', 'Khoá tất cả')}${btn('stall:1', 'Mở tất cả')}${btn('close', 'Xong', 'go')}</div>`;

/* remember what the class has seen, so a newly opened or beaten place plays its moment exactly once */
after.map = () => {
  paintCam(true); if (S.arg) return; const now = {}; ALLB.forEach(b => { const s = stateOf(b); if (s !== 'shut') now[b.id] = s === 'done' ? 'd' : 'o'; });
  if (S.seen && ALLB.some(b => now[b.id] && now[b.id] !== S.seen[b.id])) SFX.unlock();
  if (JSON.stringify(S.seen) !== JSON.stringify(now)) { S.seen = now; save(); }
};

/* teacher actions */
Object.assign(D, {
  node(id) { if (walking) return; const same = cam.b === id; Object.assign(cam, { b: null, m: null }); if (same) return paintCam(); cam.b = id; near(...spotOf(id), 1.15 / LD.at[id][2]); paintCam(); },
  /* one monster on the map: what it is, and the way in. Looking never changes the road */
  todot(id, x) { if (walking || S.arg) return; const same = cam.m && cam.m.join() === [id, x].join(); Object.assign(cam, { b: null, m: null }); if (same) return paintCam(); cam.m = [id, x]; pickN[id] = x; const s = stageAt(id), p = x === G ? s.gate : s.lanes.flatMap(l => l.pts).find(z => z[0] === x).slice(1); near(...toW(id, p), 1.25 / LD.at[id][2]); paintCam(); },
  wide() { const was = cam.b || cam.m; Object.assign(cam, { b: null, m: null }); if (!was) { cam.z = ZMIN; } paintCam(); },
  mzoom(d) { if (walking) return; cam.z *= +d > 0 ? 1.35 : 1 / 1.35; paintCam(); },
  mhome() { if (walking) return; Object.assign(cam, { b: null, m: null }); lookAt(homeStage(S.arg && st(S.arg))); paintCam(); },
  unlock(id) { S.open[id] = true; save(); draw(); },
  relock(id) { if (S.gv) delete S.open[id]; else S.open[id] = false; save(); draw(); },
  /* who opens the stages: the order of play, or the teacher alone. Changing it opens and shuts nothing at that moment, except that a stage the teacher had shut follows the order again */
  stages() { ov = { t: 'stages' }; draw(); },
  gv(on) { on = on === '1'; if (on === S.gv) return; if (on) ORDER.forEach(b => { if (isOpen(b.id)) S.open[b.id] = true; else delete S.open[b.id]; }); S.gv = on; save(); draw(); },
  stall(on) { ORDER.filter(b => inPlay(b.id)).forEach(b => { if (on === '1') S.open[b.id] = true; else if (S.gv) delete S.open[b.id]; else S.open[b.id] = false; }); save(); draw(); },
  /* the hero walks to the first monster of the road, then the road opens */
  travel(id) {
    const tk = $('.token'); if (walking || !tk || S.arg) return; SFX.tap(); const s = stageAt(id), nx = LEARN.next(id, S.ways[id] || {}), p = nx && nx !== G ? s.lanes.flatMap(l => l.pts).find(p => p[0] === nx).slice(1) : s.gate, to = toW(id, [p[0] - s.d * 58, p[1] + 10]), from = [parseFloat(tk.style.left), parseFloat(tk.style.top)];
    S.at = id; walking = true; Object.assign(cam, { b: null, m: null }); lookAt(id); paintCam(); const ms = S.quick ? 500 : Math.min(1700, 600 + Math.hypot(to[0] - from[0], to[1] - from[1]) * .9);
    tk.animate([{ left: from[0] + 'px', top: from[1] + 'px' }, { left: to[0] + 'px', top: to[1] + 'px', scale: LD.at[id][2] }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    for (let t = 200; t < ms; t += 380) setTimeout(() => walking && cue('step'), t); setTimeout(() => { walking = false; if (S.view === 'map') enter('route', id); }, ms + 150);
  },
  png: id => exportCard(st(id))
});

/* moving over the map: drag, two fingers, the wheel, the arrow keys, a press on the small map. A drag is not a press */
{
  const on = new Map(); let far = 0, span = 0; const k = () => $('#stage').getBoundingClientRect().width / 1280, world = e => S.view === 'map' && !ov && !walking && e.target.closest && e.target.closest('.map') && !e.target.closest('#mcard,.top,.bar,.mbar,.mtool');
  const spanOf = () => { const [a, b] = [...on.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  /* zoom so that the point under the finger or the pointer stays where it is */
  const zoomAt = (f, cx, cy) => { const s = $('#stage').getBoundingClientRect(), x = (cx - s.left) / k() - VIEW.x, y = (cy - s.top) / k() - VIEW.y, z = Math.max(ZMIN, Math.min(ZMAX, cam.z * f)); cam.x += x / cam.z - x / z; cam.y += y / cam.z - y / z; cam.z = z; paintCam(true); };
  const mini = e => { const r = $('.mmap').getBoundingClientRect(); cam.z = Math.max(cam.z, .6); cam.x = (e.clientX - r.left) / r.width * LD.w; cam.y = (e.clientY - r.top) / r.height * LD.h; Object.assign(cam, { b: null, m: null }); paintCam(); };
  addEventListener('pointerdown', e => { far = 0; if (S.view === 'map' && e.target.closest && e.target.closest('.mmap')) return mini(e); if (world(e)) { on.set(e.pointerId, [e.clientX, e.clientY]); if (on.size === 2) span = spanOf(); } });
  addEventListener('pointermove', e => {
    const p = on.get(e.pointerId); if (!p || S.view !== 'map') return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; on.set(e.pointerId, [e.clientX, e.clientY]); far += Math.abs(dx) + Math.abs(dy);
    if (on.size === 2) { const now = spanOf(), l = [...on.values()]; if (span) zoomAt(now / span, (l[0][0] + l[1][0]) / 2, (l[0][1] + l[1][1]) / 2); span = now; return; } if (far < 7) return; cam.x -= dx / k() / cam.z; cam.y -= dy / k() / cam.z; if (cam.b || cam.m) Object.assign(cam, { b: null, m: null }); paintCam(true);
  });
  ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, e => { on.delete(e.pointerId); span = 0; }));
  addEventListener('click', e => { if (far > 7 && S.view === 'map') { far = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  addEventListener('wheel', e => { if (!world(e)) return; e.preventDefault(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), e.clientX, e.clientY); }, { passive: false });
  addEventListener('keydown', e => { if (S.view !== 'map' || ov || walking || e.ctrlKey || e.metaKey || e.target.closest('input,textarea,select')) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); cam.x += d[0] * 220 / cam.z; cam.y += d[1] * 160 / cam.z; paintCam(); } else if (e.key === '+' || e.key === '=') D.mzoom(1); else if (e.key === '-') D.mzoom(-1); });
  /* the fog of a stage opens with a sound, once each time the pointer comes onto it; not while the map is dragged or the pointer only passes over */
  let inFog = null, fogT; const fogAt = (id, wait) => { if (id === inFog) return; inFog = id; clearTimeout(fogT); if (id) fogT = setTimeout(() => { if (inFog === id && S.view === 'map' && !on.size && !walking) cue('fog'); }, wait); };
  addEventListener('pointerover', e => { if (e.pointerType === 'touch') return; const g = S.view === 'map' && !on.size && e.target.closest && e.target.closest('.stg.fogged'); fogAt(g ? g.dataset.s : null, 90); });
  /* the keyboard walks from monster to monster: whatever has the focus is brought into view, without the browser scrolling the stage */
  document.addEventListener('focusin', e => { const b = e.target.closest && e.target.closest('.world button'); if (!b || !b.matches(':focus-visible')) return; let p = b.closest('.map'); while (p) { p.scrollLeft = p.scrollTop = 0; p = p.parentElement; } const g = b.closest('.stg'); if (g) { lookAt(g.dataset.s); fogAt(g.matches('.fogged') ? g.dataset.s : null, 0); } else { cam.x = LD.hall[0]; cam.y = LD.hall[1]; } paintCam(); });
}
