/* Team management: classes, class list, teams, one student's page, past fights, and the preparation before a boss.
   Teams (S.squads) stay until they are split again: every student of the class is in one. The first is the captain, whose hero fights.
   There is no roll call (Tino, 2026-12-30); marks an older save still holds in S.away are kept and not used. */

const NAMES = 'Nhập danh sách học sinh';
/* ---------- classes ---------- */
const CLASS_KEYS = Object.keys(freshClass('', []));
const takeOut = () => Object.fromEntries(CLASS_KEYS.map(k => [k, S[k]]));
const classAt = id => id === S.id ? S : S.shelf[id];
function openClass(id) {
  if (id === S.id || !S.shelf[id]) return; S.shelf[S.id] = takeOut(); Object.assign(S, freshClass('', []), S.shelf[id]); delete S.shelf[id]; S.id = id; settle(S);
  hist = []; prep = null; sel = null; T.run = false;
}
/* a second press confirms */
const sure = (key, msg) => { if (armed === key) { armed = null; return true; } armed = key; toast(msg + ' Bấm lần nữa để đồng ý.'); return false; };
/* a list pasted from a spreadsheet or a chat: numbers in front and further columns are dropped */
const cleanNames = t => t.split('\n').map(x => x.replace(/^\s*\d+\s*[.)\t-]?\s*/, '').split('\t')[0].trim().slice(0, 30)).filter(Boolean).slice(0, 30);
const hasProgress = s => xpOf(s) > 0 || s.dmg > 0 || s.mvp > 0 || Object.keys(s.rec).length > 0 || (s.tests || []).length > 0 || Object.keys(s.alone || {}).length > 0;
const inFight = id => !!S.battle && S.battle.present.includes(id);
function forget(ids) { if (S.battle && ids.some(inFight)) { S.battle = null; hist = []; } if (S.squads) S.squads.teams.forEach(t => t.ids = t.ids.filter(x => !ids.includes(x))); if (S.away) S.away.ids = S.away.ids.filter(x => !ids.includes(x)); prep = null; sel = null; }

const freeName = () => { let n = S.order.length + 1; while (S.order.some(id => classAt(id).cls.name === 'Lớp ' + n)) n++; return 'Lớp ' + n; };
/* the invented class a new game starts with, as long as nobody has played with it or changed it */
const isSample = () => S.order.length === 1 && S.cls.st.map(s => s.name).join() === W.sample.students.join() && !S.cls.st.some(hasProgress) && !S.log.length && !S.battle && !Object.keys(S.beaten).length && !Object.keys(S.lv).length && !Object.keys(S.trips).length;
/* the new class opens at once; the untouched invented class makes room for it */
function addClass(name, names) { const id = 'c' + Date.now().toString(36), old = isSample() && S.id; S.shelf[id] = freshClass(name.trim() || freeName(), names); S.order.push(id); openClass(id); if (old) { delete S.shelf[old]; S.order = [id]; } }
/* A class can be taken back until the page is closed. dropped: the class, its place in the list, and what was added to students who had moved away */
let dropped = null;
function dropClass(id) {
  if (!classAt(id)) return; let stand = null;
  if (S.order.length < 2) { stand = 'c' + Date.now().toString(36); S.shelf[stand] = freshClass(W.sample.name, W.sample.students); S.order.push(stand); }
  if (id === S.id) openClass(S.order.find(x => x !== id)); const cls = S.shelf[id], at = S.order.indexOf(id), extra = []; delete S.shelf[id]; S.order = S.order.filter(x => x !== id);
  /* a student who moved away keeps the experience earned here */
  [S, ...Object.values(S.shelf)].forEach(c => c.cls.st.forEach(s => { const x = (cls.ledger || []).reduce((a, e) => a + LEARN.gainOf(e, s.id), 0); if (x) { s.xp0 = (s.xp0 || 0) + x; extra.push([s.id, x]); } }));
  dropped = { id, cls, at, extra, stand };
}
function undrop() {
  const d = dropped; if (!d) return false; const empty = d.stand && isSample() && S.id === d.stand; if (S.order.length >= 12 && !empty) { toast('Tối đa 12 lớp.'); return false; }
  [S, ...Object.values(S.shelf)].forEach(c => c.cls.st.forEach(s => d.extra.forEach(([id, x]) => { if (id === s.id) s.xp0 -= x; })));
  S.shelf[d.id] = d.cls; S.order.splice(d.at, 0, d.id); openClass(d.id); if (empty) { delete S.shelf[d.stand]; S.order = S.order.filter(x => x !== d.stand); } dropped = null; return true;
}
/* rows: { name, old: the student who stood in that box, pasted } */
function saveRows(rows, cname) {
    const used = new Set(), take = (r, s) => { r.s = s; used.add(s); }, full = rows.filter(r => r.name); rows.forEach(r => delete r.s);
    full.forEach(r => r.old && r.old.name === r.name && take(r, r.old));
    full.forEach(r => { const s = !r.s && S.cls.st.find(s => s.name === r.name && !used.has(s)); if (s) take(r, s); });
    full.forEach(r => { if (!r.s && r.old && !used.has(r.old) && !(r.pasted && hasProgress(r.old))) take(r, r.old); });
    const pool = S.cls.st.filter(s => !used.has(s)), gone = pool.map(s => s.id), lose = pool.filter(hasProgress), cut = gone.some(inFight), mode = prep && prep.mode;
    if ((lose.length || cut) && !sure('list' + gone, `${lose.length ? `Xoá tiến độ của ${listNames(lose.map(s => s.id))}?` : ''}${cut ? ' Trận đang dở sẽ bị bỏ.' : ''}`)) return;
    const list = full.map((r, i) => Object.assign(r.s || newStudent(r.name, i), { name: r.name })); if (gone.length) forget(gone);
    S.cls = { name: cname || 'Lớp', st: list }; if (S.view === 'prep') prep = { mode }; ov = null; save(); draw(); toast(`Đã lưu ${list.length} em.`);
}

const today = () => new Date().toDateString();

/* ---------- teams ---------- */
let sel = null;
const LEVEL = [['Cần kèm', .3], ['Vừa', .55], ['Vững', .8]];
/* how strong a student is, only for splitting: results so far, and the level the teacher set */
const strength = s => { const r = Object.values(s.rec), a = [...(r.length ? [r.reduce((x, y) => x + y.right / y.total, 0) / r.length] : []), ...(s.lv ? [LEVEL[s.lv - 1][1]] : [])]; return a.length ? a.reduce((x, y) => x + y) / a.length : .55; };
const SPLIT = { even: ['Cân sức', 'Mỗi đội đều có em vững và em cần kèm'], same: ['Cùng trình độ', 'Các em ngang sức vào chung một đội'], mix: ['Ngẫu nhiên', 'Bốc thăm'] };
const smallest = teams => teams.reduce((a, t) => t.ids.length < a.ids.length ? t : a);
function splitTeams(n, kind) {
  n = Math.max(2, Math.min(5, n)); const old = S.squads ? S.squads.teams : [], teams = Array.from({ length: n }, (_, i) => ({ name: old[i] ? old[i].name : 'Đội ' + (i + 1), sp: old[i] ? old[i].sp : undefined, ids: [] }));
  const list = S.cls.st.map(s => [s.id, kind === 'mix' ? Math.random() : strength(s) + Math.random() * .08]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  if (kind === 'same') { let at = 0; teams.forEach((t, i) => { const k = Math.floor(list.length / n) + (i < list.length % n ? 1 : 0); t.ids = list.slice(at, at += k); }); }
  else list.forEach((id, i) => { const k = i % (2 * n); teams[k < n ? k : 2 * n - 1 - k].ids.push(id); });
  S.squads = { kind, teams }; sel = null;
}
/* the saved teams, with students added since then put into the smallest team */
function squads() {
  if (!S.squads) splitTeams(Math.round(S.cls.st.length / 5), 'even');
  const inTeam = new Set(S.squads.teams.flatMap(t => t.ids)); S.cls.st.forEach(s => { if (!inTeam.has(s.id)) smallest(S.squads.teams).ids.push(s.id); });
  return S.squads.teams;
}
/* the animal that fights for a team: the one it chose, otherwise its captain's, or the next one no other team has */
function teamSps() {
  const teams = squads(), used = new Set(teams.map(t => t.sp).filter(x => x !== undefined));
  return teams.map(t => { if (t.sp !== undefined) return t.sp; const c = st(t.ids.find(x => st(x))); let sp = c ? heroOf(c).sp : 0; for (let i = 0; i < 8 && used.has(sp); i++) sp = (sp + 1) % 8; used.add(sp); return sp; });
}
/* battle.js wants three groups per team; the first of f is the captain */
/* a rank is earned alone; a team's animal is as strong as the average rank of the members who are here */
const teamRank = ids => { const l = ids.map(st).filter(Boolean); return l.length ? l.reduce((a, s) => a + rankNo(s), 0) / l.length : 0; };
const fightTeams = () => { const sps = teamSps(); return squads().map((t, k) => ({ name: t.name, sp: sps[k], all: t.ids.filter(x => st(x)) })).filter(t => t.all.length).map(t => ({ name: t.name, sp: t.sp, ids: { f: t.all.slice(0, 1), t: t.all.slice(1), s: [] } })); };
/* a student's part in the team, kept with the student so a new split does not lose it. It is a label: damage does not depend on it. */
const PART = { sup: 'Support', mage: 'Pháp sư', fight: 'Đấu sĩ', tank: 'Đỡ đòn' }, PARTS = { ...PART, scout: 'Trinh sát' };
const partTag = (s, c = '') => s && s.part ? `<em class="part ${s.part} ${c}">${PARTS[s.part]}</em>` : '';
/* everyone present gets a part: those already given stay, the rest take the one their team has least of */
function shareParts() { squads().forEach(t => { const all = t.ids.map(st).filter(Boolean).slice(1) /* the captain has a duty already */, n = Object.fromEntries(Object.keys(PART).map(k => [k, all.filter(s => s.part === k).length])); all.filter(s => !s.part).forEach(s => { s.part = Object.keys(PART).reduce((a, k) => n[k] < n[a] ? k : a); n[s.part]++; }); }); }
function teamBoard() {
  const teams = squads(), sps = teamSps(), n = teams.length, big = Math.max(...teams.map(t => t.ids.length)), cols = big > 12 && n < 3 ? 3 : big > 7 ? 2 : 1, s = sel && st(sel), nm = x => S.view === 'prep' && (cols > 1 || short(x).length > 12) ? brief(x) : short(x); /* narrow columns before a fight */
  return `<div class="tset"><span>Số đội</span>${btn('tnum:-1', '−', 'pm', `aria-label="Bớt một đội" ${n > 2 ? '' : 'disabled'}`)}<b>${n}</b>${btn('tnum:1', '+', 'pm', `aria-label="Thêm một đội" ${n < 5 ? '' : 'disabled'}`)}<i></i>${Object.entries(SPLIT).map(([k, x]) => btn('split:' + k, x[0], S.squads.kind === k ? 'cur' : '', `title="${x[1]}"`)).join('')}</div>
    <div class="thint">${s ? `<span><b>${esc(short(s.name))}</b></span><div class="parts">${keptFor(s) > 1 ? `<small>Đã giữ vai ${(SPELL.roles[s.jobs[s.jobs.length - 1].part] || [''])[0]} ${keptFor(s)} buổi liền</small>` : ''}${Object.entries(PARTS).map(([k, x]) => btn('part:' + k, x, `${k} ${s.part === k ? 'cur' : ''}`, `aria-pressed="${s.part === k}"`)).join('')}${btn('cap', 'Đội trưởng', 'gold')}</div>` : `<div class="parts">${S.cls.st.every(x => x.part) ? btn('noparts', 'Bỏ hết vai') : btn('shareparts', 'Chia vai tự động', 'gold')}</div>`}</div>
    <div class="tboard ${s ? 'moving' : ''} ${big > 12 ? 'slim' : ''}" style="--n:${n};--c:${cols};--rh:${big > 14 ? 32 : big > 12 ? 38 : 44}px">${teams.map((t, k) => { const cap = t.ids.find(x => st(x)), c = cap && st(cap); return `<div class="tcol t${k}">${btn('tname:' + k, `${c ? A.hero({ ...heroOf(c), sp: sps[k] }, 54, rankOf(xpOf(c))) : ''}<span class="${n > 3 && t.name.length > 7 ? 'long' : ''}">${t.name}<small class="tal">${R.TRAITS[sps[k]].name}</small></span>`, 'thead', 'title="Đổi tên và nhân vật"')}<div class="tmem">${t.ids.map(st).filter(Boolean).map(x => btn('swap:' + x.id, `<span>${esc(nm(x.name))}</span>${partTag(x)}`, `${sel === x.id ? 'on' : ''} ${x.id === cap ? 'lead' : ''}`)).join('')}</div></div>`; }).join('')}</div>`;
}
function openPrep() { prep = { mode: 'team', items: {} }; sel = null; setT(packOf(S.arg).prepMin * 60); }

/* ---------- past fights ---------- */
const MODE = { solo: 'Cá nhân', team: 'Đồng đội', versus: 'Thi đấu' };
/* newest first. Individual: rows [id, right, total, score]. Teams: who was in each one, best = places of the winning teams */
function logFight(b, d, p, xp) {
  const solo = b.mode === 'solo', win = solo || b.mode === 'team' ? d.over === 'win' : d.best.length > 0;
  S.log.unshift({ t: Date.now(), boss: b.boss, mode: b.mode, win, xp, ...(b.trip ? { trip: p.paper } : {}), ...(solo ? { rows: d.totals.map(x => [x.id, x.right, x.total, x.score]), mvp: d.mvp } : { teams: b.teams.map((t, k) => ({ name: t.name, ids: Object.values(t.ids).flat(), score: d.T[k].score })), best: b.mode === 'versus' ? d.best : win ? b.teams.map((_, k) => k).filter(k => !d.T[k].out) : [] }) });
  S.log.length = Math.min(S.log.length, 40);
}
const day = t => new Date(t).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
const listNames = (ids, n = 2) => { const a = ids.map(st).filter(Boolean).map(s => esc(short(s.name))); return a.slice(0, n).join(', ') + (a.length > n ? ` và ${a.length - n} em` : ''); };
const outcome = f => f.mode === 'versus' ? f.best.length ? `${f.best.map(k => f.teams[k].name).join(', ')} ${f.best.length > 1 ? 'hoà nhau' : 'thắng'}` : 'Chưa đội nào thắng' : f.kind === 'guardian' ? f.win ? 'Qua thủ vệ' : 'Cần luyện thêm' : f.pass ? 'Thầy cô cho qua' : f.win ? 'Hạ được boss' : 'Boss còn đứng vững';
const teamWins = id => S.log.filter(f => f.teams && f.best.some(k => f.teams[k].ids.includes(id))).length;
/* what one student did in a fight, or nothing when they were not there */
const partOf = (f, id) => { if (f.rows) { const r = f.rows.find(x => x[0] === id); return r && `Đúng ${r[1]}/${r[2]}, ${r[3]} sát thương${f.mvp.includes(id) ? ', MVP' : ''}`; } const k = f.teams.findIndex(t => t.ids.includes(id)); return k >= 0 ? `${f.teams[k].name}${f.best.includes(k) ? ', thắng' : ''}` : ''; };

/* ---------- screens ---------- */
const TABS = [['list', 'Học sinh'], ['teams', 'Chia đội'], ['log', 'Nhật ký trận']];
const TAB = {
  list: () => `<div class="roster" style="--cols:${S.cls.st.length > 25 ? 6 : 5}">${S.cls.st.map(s => { return `<button data-a="go:student:${s.id}">${heroImg(s, 58)}<b>${esc(s.name)}</b><small>Rank ${rankOf(xpOf(s))}${s.mvp ? `, ${s.mvp} MVP` : ''}</small></button>`; }).join('')}</div>`,
  teams: () => `<div class="panel tbox">${teamBoard()}</div>`,
  log: () => { const top = S.cls.st.filter(s => s.dmg > 0).sort((a, b) => b.dmg - a.dmg).slice(0, 5); return S.log.length || top.length ? `<div class="logs"><div class="panel"><div class="flist">${S.log.map(f => `<div>${A.thumb(f.boss)}<p><b>${f.kind === 'guardian' ? 'Thủ vệ, ' + (boss(f.boss).tag || '') : boss(f.boss).name}</b><small>${day(f.t)}, ${MODE[f.mode].toLowerCase()}${f.n ? `, đúng ${f.c}/${f.n} lượt${f.B ? ` và ${f.B} điểm bonus` : ''}` : ''}${f.trip ? ', ' + esc(f.trip) : ''}</small></p><p class="${f.win ? 'w' : ''}">${outcome(f)}${f.mvp && f.mvp.length ? `<small>MVP ${listNames(f.mvp)}</small>` : ''}</p></div>`).join('') || '<p>Chưa có trận nào được ghi.</p>'}</div></div><div class="panel gold5"><h3>Buổi học</h3>${(S.days || []).slice(0, 5).map(x => `<p>${day(x.t)}: ${x.got.length} ải và trận</p>`).join('') || '<p>Chưa có buổi nào đã kết thúc.</p>'}${S.legacy.length ? `<p class="dim">${S.legacy.length} trận cá nhân dở từ bản cũ, giữ để xem lại trong tệp sao lưu.</p>` : ''}<h3>Sát thương cá nhân, bản cũ</h3>${top.map(s => `<button data-a="go:student:${s.id}">${heroImg(s, 52)}<b>${esc(short(s.name))}</b><span>${s.dmg}</span></button>`).join('') || '<p>Chưa có trận cá nhân nào.</p>'}</div></div>` : '<div class="panel none5"><h3>Chưa có trận nào</h3></div>'; }
};
Object.assign(V, {
  prep(id) {
    const mode = (k, t) => btn('mode:' + k, `<span>${t}</span>`, 'mode ' + (prep.mode === k ? 'on' : ''));
    return `${scene(id)}${bar('Đánh ' + boss(id).name, home())}
    <div class="prep"><div class="panel"><div class="cread"><p>Bài đọc</p>${nameUse(id)}${S.trip ? btn(`check:${S.trip}~${id}`, 'Sửa câu hỏi') : btn('other:' + id, 'Đổi bài đọc')}</div><div class="row two3">${btn('sheets:' + id, 'In bài học sinh')}${btn('sheets:' + id + ':key', 'In lời giải')}${quickBtn()}</div>${mode('team', 'Đồng đội') + mode('versus', 'Thi đấu')}<div class="row two3">${btn('tune', 'Luật trận')}</div>${scopePick()}${showPick()}<div class="bigt clock"></div><div class="row" style="justify-content:center">${btn('pp', '', 'pp')}${btn('add:60', '+1 phút')}</div></div>
    <div class="panel tbox">${teamBoard()}</div></div>
    <div class="foot">${btn('start:' + id, 'Vào trận', 'go')}</div>`;
  },
  roster(tab) {
    const t = TAB[tab] ? tab : 'list', n = S.order.length;
    return `${A.scene('hall')}${bar(esc(S.cls.name), { on: 'roster', extra: btn('classes', n > 1 ? `Các lớp (${n})` : 'Các lớp') })}<div class="tabs">${TABS.map(([k, x]) => btn('go:roster:' + k, x, k === t ? 'go' : '')).join('')}</div>${t === 'list' ? `<div class="ract">${btn('pupil', 'Thêm học sinh')}${btn('table', 'Bảng tổng')}${btn('course', 'Khoá học')}${btn('backup', 'Sao lưu')}${btn('edit', NAMES)}</div>` : ''}${TAB[t]()}`;
  }
});

/* ---------- pop-ups ---------- */
Object.assign(O, {
  classes: () => `<h2>Các lớp</h2><div class="clist scroll">${S.order.map(id => { const c = classAt(id); return `<div class="crow">${btn('class:' + id, `<b>${esc(c.cls.name)}</b><small>${c.cls.st.length} em, đã hạ ${W.bosses.filter(b => c.beaten[b.id]).length}/${W.bosses.length} boss${c.battle ? ', có trận đang dở' : ''}</small>${id === S.id ? '<span class="chip next">Đang mở</span>' : ''}`)}${btn('dropask:' + id, 'Xoá', 'ghost', `aria-label="Xoá ${esc(c.cls.name)}"`)}</div>`; }).join('')}</div><div class="row">${dropped ? btn('classback', `Lấy lại ${esc(dropped.cls.cls.name)}`) : ''}${btn('close', 'Đóng')}${btn('newclass', '+ Thêm lớp', 'go')}</div>`,
  dropask: () => { const c = classAt(ov.id), n = c.cls.st.length, k = Object.keys(c.beaten).filter(x => c.beaten[x]).length, x = c.cls.st.reduce((a, s) => a + xpOf(s), 0); return `<h2>Xoá ${esc(c.cls.name)}?</h2><p class="big2">Mất ${n} em${k ? `, ${k} boss đã hạ` : ''}${x ? `, ${x} XP` : ''}${c.battle ? ', trận đang dở' : ''}.</p><div class="row">${btn('classes', 'Giữ lại', 'go')}${btn('dropclass:' + ov.id, 'Xoá lớp', 'danger')}</div>`; },
  /* a new class is pasted in; the open class is edited name by name */
  edit: () => `<div class="nhead"><h2>${ov.add ? 'Lớp mới' : 'Danh sách học sinh'}</h2><input id="cname" value="${ov.add ? '' : esc(S.cls.name)}" placeholder="Tên lớp" aria-label="Tên lớp" maxlength="40"></div><div class="ngrid">${Array.from({ length: 30 }, (_, i) => `<label><span>${i + 1}</span><input data-nm="${i}" value="${ov.add ? '' : esc((S.cls.st[i] || { name: '' }).name)}" aria-label="Tên học sinh ${i + 1}" maxlength="30" autocomplete="off" spellcheck="false"></label>`).join('')}</div><div class="row"><p>Dán cả danh sách vào ô số 1 cũng được.</p>${ov.add ? '' : btn('reset', 'Xoá hết tiến độ', 'ghost')}${btn('close', 'Huỷ')}${ov.add ? btn('savecls:more', 'Lưu, thêm lớp nữa') + btn('savecls', 'Lưu lớp', 'go') : btn('savelist', 'Lưu', 'go')}</div>`,
  /* another class's names were put over the open class */
  which: () => `<h2>${ov.names.length} tên này là của lớp nào?</h2><p>${esc(S.cls.name)} đang có ${S.cls.st.length} em, hầu hết không có trong danh sách vừa nhập.</p><div class="which"><div><h3>Một lớp khác</h3><p>${esc(S.cls.name)} giữ nguyên.</p><input id="cname" value="${esc(ov.name)}" aria-label="Tên lớp mới" maxlength="40">${btn('asnew', 'Tạo lớp mới', 'go')}</div><div><h3>Vẫn là ${esc(S.cls.name)}</h3><p>Danh sách cũ được thay bằng danh sách này.</p>${btn('aslist', 'Thay danh sách')}</div></div><div class="row">${btn('close', 'Huỷ')}</div>`,
  pupil: () => { const s = ov.id && st(ov.id), others = S.order.filter(x => x !== S.id); return `<h2>${s ? 'Sửa học sinh' : 'Thêm học sinh'}</h2><input id="pname" value="${esc(ov.name)}" placeholder="Họ và tên" aria-label="Họ và tên" maxlength="30"><p>Sức đọc, dùng khi chia đội</p><div class="row lv">${LEVEL.map((l, i) => btn('level:' + (i + 1), l[0], ov.lv === i + 1 ? 'cur' : '')).join('')}</div>${s && others.length ? `<p>Chuyển sang lớp khác, mang theo tiến độ</p><div class="row lv">${others.map(id => btn('moveto:' + id, esc(classAt(id).cls.name))).join('')}</div>` : ''}<div class="row">${s ? btn('droppupil', 'Xoá khỏi lớp', 'ghost') : ''}${btn('close', 'Huỷ')}${btn('savepupil', 'Lưu', 'go')}</div>`; },
  tname: () => `<h2>Tên và nhân vật của đội</h2><input id="tn" value="${esc(ov.name ?? squads()[ov.k].name)}" aria-label="Tên đội" maxlength="12">${animals(ov.sp ?? teamSps()[ov.k], 'tsp', 0, teamRank(squads()[ov.k].ids), 'Trung bình đội')}<div class="row">${btn('close', 'Huỷ')}${btn('savetn', 'Lưu', 'go')}</div>`,
  heroes: () => `<h2>Chọn nhân vật</h2><div class="whos">${S.cls.st.map(s => btn('look:' + s.id + ':1', `${heroImg(s, 64)}<span>${esc(brief(s.name))}</span><small>${A.speciesName[heroOf(s).sp]}: ${R.TRAITS[heroOf(s).sp].name}</small>`)).join('')}</div><div class="row">${btn('close', 'Xong', 'go')}</div>`,
  table: () => { const bs = ORDER; return `<h2>Ai đang yếu dạng nào</h2><div class="scroll"><table class="tb"><tr><th>Học sinh</th>${bs.map(b => `<th>${b.tag || b.name}</th>`).join('')}<th>Bài giấy</th><th>Rank</th></tr>${[...S.cls.st].sort((a, b) => mastered(a) - mastered(b)).map(s => `<tr><td>${esc(s.name)}</td>${bs.map(b => { const r = s.rec[b.id]; return `<td><span class="pill ${r ? r.ok ? '' : 're' : 'no'}">${r ? `${r.right}/${r.total}` : '–'}</span>${(s.alone || {})[b.id] ? `<small class="al">+${s.alone[b.id].join('/')}</small>` : ''}</td>`; }).join('')}<td>${(x => x[1] ? x.join('/') : '–')((s.tests || []).reduce((a, x) => [a[0] + x.r, a[1] + x.n], [0, 0]))}</td><td>${rankOf(xpOf(s))}</td></tr>`).join('')}</table></div><p class="dim">Các cột boss là kết quả từng em làm riêng. Kết quả đánh theo đội không tính vào đây.</p><div class="row">${btn('close', 'Đóng', 'go')}</div>`; }
});

/* ---------- teacher actions ---------- */
const typedName = () => { const e = $('#pname'); if (e) ov.name = e.value; return ov.name.trim(); };
Object.assign(D, {
  mode(k) { prep.mode = k; sel = null; draw(); },
  /* teams */
  tnum(d) { splitTeams(squads().length + +d, S.squads.kind); save(); draw(); },
  split(k) { splitTeams(squads().length, k); save(); draw(); },
  swap(id) {
    if (!sel || sel === id) { sel = sel ? null : id; return draw(); }
    const at = x => { const t = S.squads.teams.find(t => t.ids.includes(x)); return [t.ids, t.ids.indexOf(x)]; }, a = at(sel), b = at(id);
    [a[0][a[1]], b[0][b[1]]] = [id, sel]; sel = null; save(); draw();
  },
  tname(k) { k = +k; if (!sel) { ov = { t: 'tname', k }; draw(); return $('#tn').select(); } const teams = S.squads.teams; teams.forEach(t => t.ids = t.ids.filter(x => x !== sel)); teams[k].ids.push(sel); sel = null; save(); draw(); },
  tsp(i) { const e = $('#tn'); if (e) ov.name = e.value; ov.sp = +i; draw(); },
  heroes() { ov = { t: 'heroes' }; draw(); },
  cap() { const t = S.squads.teams.find(t => t.ids.includes(sel)); t.ids = [sel, ...t.ids.filter(x => x !== sel)]; sel = null; save(); draw(); },
  part(k) { const s = st(sel); s.part = s.part === k ? undefined : k; sel = null; save(); draw(); },
  shareparts() { shareParts(); save(); draw(); },
  noparts() { if (!sure('noparts', 'Bỏ vai của cả lớp?')) return; S.cls.st.forEach(s => delete s.part); save(); draw(); },
  savetn() { const v = $('#tn').value.replace(/[<>&"'`]/g, '').trim(); if (!v) return toast('Tên đội đang trống.'); squads()[ov.k].name = v; if (ov.sp !== undefined) squads()[ov.k].sp = ov.sp; ov = null; save(); draw(); },
  /* classes */
  classes() { ov = { t: 'classes' }; draw(); },
  class(id) { openClass(id); go('roster'); },
  newclass() { if (S.order.length >= 12) return toast('Tối đa 12 lớp.'); ov = { t: 'edit', add: true }; draw(); $('#cname').focus(); },
  table() { ov = { t: 'table' }; draw(); },
  edit() { ov = { t: 'edit' }; draw(); },
  savecls(more) {
    const names = [...document.querySelectorAll('[data-nm]')].map(e => e.value.trim()).filter(Boolean); if (!names.length) return toast('Danh sách đang trống.');
    const road = ov.road && roadCopy(classAt(ov.road)); addClass($('#cname').value, names); if (road) Object.assign(S, road); if (!more) return go(S.view === 'title' ? 'title' : 'roster'); save(); draw(); D.newclass(); if (ov) toast(`Đã lưu ${S.cls.name}, ${names.length} em.`);
  },
  asnew() { if (S.order.length >= 12) return toast('Tối đa 12 lớp.'); addClass($('#cname').value, ov.names); go(S.view === 'title' ? 'title' : 'roster'); toast(`Đã thêm ${S.cls.name}, ${S.cls.st.length} em.`); },
  aslist() { saveRows(ov.rows, ov.cname); },
  /* A name changed in its own box is the same student, who keeps all progress. A name that is already in the class stays with that student wherever it now stands.
     Only a pasted name never takes over the progress of whoever stood in that box. */
  savelist() {
    const cname = $('#cname').value.trim(), rows = [...document.querySelectorAll('[data-nm]')].map((e, i) => ({ name: e.value.trim(), old: S.cls.st[i], pasted: !!e.dataset.pasted })), names = rows.map(r => r.name).filter(Boolean), had = new Set(S.cls.st.map(s => s.name));
    if (!names.length) return toast('Danh sách đang trống.');
    if (!isSample() && names.length > 2 && had.size > 2 && names.filter(n => had.has(n)).length < names.length / 2) { ov = { t: 'which', rows, names, cname, name: cname && cname !== S.cls.name ? cname : freeName() }; return draw(); }
    saveRows(rows, cname);
  },
  reset() { if (!sure('reset', 'Xoá tiến độ của cả lớp?')) return; const c = S.cls, { squads, away } = S; Object.assign(S, freshClass(c.name, []), { squads, away, cls: { name: c.name, st: c.st.map(s => ({ ...s, rec: {}, alone: {}, dmg: 0, mvp: 0, xp: 0, xp0: 0, best: {} })) } }); hist = []; prep = null; go('map'); },
  dropask(id) { ov = { t: 'dropask', id }; draw(); },
  dropclass(id) { dropClass(id); save(); ov = { t: 'classes' }; draw(); },
  classback() { if (!undrop()) return; save(); ov = { t: 'classes' }; draw(); },
  /* one student */
  pupil(id) { if (!id && S.cls.st.length >= 30) return toast('Lớp đã đủ 30 em.'); const s = id && st(id); ov = { t: 'pupil', id, name: s ? s.name : '', lv: s ? s.lv : undefined }; draw(); if (!s) $('#pname').focus(); },
  level(i) { typedName(); ov.lv = ov.lv === +i ? undefined : +i; draw(); },
  savepupil() { const n = typedName(); if (!n) return toast('Tên đang trống.'); let s = ov.id && st(ov.id); if (!s) { s = newStudent(n, S.cls.st.length); S.cls.st.push(s); } s.name = n; s.lv = ov.lv; ov = null; save(); draw(); },
  droppupil() { const s = st(ov.id); if (S.cls.st.length < 2) return toast('Lớp cần ít nhất một em.'); if (!sure('drop' + s.id, `Xoá ${s.name} cùng tiến độ?${inFight(s.id) ? ' Trận đang dở sẽ bị bỏ.' : ''}`)) return; forget([s.id]); S.cls.st = S.cls.st.filter(x => x !== s); go('roster'); },
  moveto(id) {
    const s = st(ov.id), to = S.shelf[id]; if (to.cls.st.length >= 30) return toast('Lớp đó đã đủ 30 em.'); if (S.cls.st.length < 2) return toast('Lớp cần ít nhất một em.');
    if (!sure('move' + s.id + id, `Chuyển ${s.name} sang ${to.cls.name}?${inFight(s.id) ? ' Trận đang dở sẽ bị bỏ.' : ''}`)) return; forget([s.id]); S.cls.st = S.cls.st.filter(x => x !== s); to.cls.st.push(s); go('roster'); toast(`${s.name} đã sang ${to.cls.name}.`);
  }
});

/* a list pasted into one box fills the boxes after it; pasted into the first one it replaces the whole list */
document.addEventListener('paste', e => {
  const at = e.target.dataset && e.target.dataset.nm; if (at === undefined) return; const raw = e.clipboardData.getData('text'), names = cleanNames(raw); if (names.length < 2) return; e.preventDefault(); if (raw.split('\n').filter(x => x.trim()).length > 30) toast('Mỗi lớp tối đa 30 em, các tên sau đó không được lấy.');
  document.querySelectorAll('[data-nm]').forEach((x, i) => { const n = names[i - at]; if (n !== undefined || +at === 0) { x.value = n || ''; x.dataset.pasted = 1; } });
});
/* quick teaching: on or off from the map and before a fight */
const quickBtn = () => btn('quick', 'Dạy nhanh', 'qmode ' + (S.quick ? 'on' : ''), `aria-pressed="${!!S.quick}" title="Hiệu ứng ngắn, đi thẳng vào câu hỏi"`);
