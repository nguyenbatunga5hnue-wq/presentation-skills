/* Screens and teacher actions. State is plain JSON (S); every screen is drawn from it. */
{
const $ = (s, r = document) => r.querySelector(s), W = window.WORLD, P = window.PACKS, A = window.ART, R = window.RULES;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* [text]{n} is lit from step n on, ~text~{n} is struck out from step n on */
const fmt = (s, n = 99) => esc(s).replace(/~([^~]+)~(?:\{(\d)\})?/g, (_, t, k) => `<s class="${!k || n >= k ? 'on' : ''}">${t}</s>`).replace(/\[([^\]]+)\](?:\{(\d)\})?/g, (_, t, k) => `<mark class="${!k || n >= k ? 'on' : ''}">${t}</mark>`);
/* tight lists show the given name, which comes last in Vietnamese */
const short = n => n.length > 9 ? n.trim().split(/\s+/).slice(-2).join(' ') : n;
const btn = (act, label, cls = '', extra = '') => `<button class="${cls}" data-a="${esc(act)}" ${extra}>${label}</button>`;
const boss = id => W.bosses.find(b => b.id === id), packOf = id => P[boss(id).pack], ALPHA = 'ABCDEF';

/* ---------- sound, synthesised ---------- */
const SFX = (() => {
  let ctx; const C = () => { if (S.mute) return null; const X = window.AudioContext || window.webkitAudioContext; if (!X) return null; ctx = ctx || new X(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  const tone = (f, d, { type = 'sine', v = .16, at = 0, to } = {}) => { const c = C(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05); };
  const noise = (d, { v = .15, at = 0, f = 1200, to } = {}) => { const c = C(); if (!c) return; const t = c.currentTime + at, n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.setValueAtTime(f, t); if (to) q.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(c.destination); s.start(t); };
  return {
    tap: () => tone(420, .1, { to: 640, v: .1 }), ding: () => { tone(1318, .5, { v: .12 }); tone(1976, .4, { v: .07, at: .03 }); },
    no: () => tone(190, .3, { type: 'sawtooth', to: 110, v: .09 }), spin: () => tone(700, .05, { type: 'square', v: .04 }),
    hit: () => { noise(.45, { f: 500, to: 2600, v: .1 }); tone(150, .35, { to: 50, v: .4, at: .5 }); noise(.2, { f: 300, v: .3, at: .5 }); },
    roar: () => { tone(120, .8, { type: 'sawtooth', to: 55, v: .22 }); noise(.7, { f: 260, v: .25 }); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, { v: .14, at: .9 + i * .13 })), lose: () => [330, 277, 220].forEach((f, i) => tone(f, .5, { v: .14, at: i * .22 })),
    bell: () => [0, .35, .7].forEach(a => tone(880, .5, { at: a, v: .2 })), loot: () => [660, 880, 1320].forEach((f, i) => tone(f, .4, { v: .12, at: .4 + i * .09 }))
  };
})();

/* ---------- state and saving ---------- */
const newStudent = (name, i) => ({ id: 's' + Date.now().toString(36) + i, name, rec: {}, dmg: 0, mvp: 0 });
const fresh = () => ({ v: 1, ts: 0, view: 'title', arg: null, cls: { name: W.sample.name, st: W.sample.students.map(newStudent) }, weps: {}, beaten: {}, open: {}, run: {}, battle: null, mute: false });
let S = fresh(), hist = [], ov = null, fx = null, armed = null, pick = null, frozen = false, prep = null, room = null, foe = null, db = null, saveT, toastT, spinT;
const KEY = 'ielts-reading-adventure:v1';
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 1) S = x; } catch (e) { }
let writing = false, dirty = false;
async function push() { if (!db) return; if (writing) { dirty = true; return; } writing = true; try { await db.doc('saves/main').set({ json: JSON.stringify(S), ts: S.ts }); } catch (e) { db = null; toast('Chưa lưu được vào tài khoản. Tiến độ vẫn được giữ trên máy này.'); } writing = false; if (dirty) { dirty = false; push(); } }
function save() { S.ts = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } clearTimeout(saveT); saveT = setTimeout(push, 1200); }
(async () => {
  if (!window.claude || !claude.use) return;
  try {
    const d = await claude.use('db'); if (!d) return; const snap = await d.doc('saves/main').get();
    if (snap.metadata && snap.metadata.fromCache && !snap.exists) return;
    if (snap.exists) { const x = snap.data(); if (x.ts > S.ts) { const y = JSON.parse(x.json); if (y.v === 1) { S = y; hist = []; draw(); } } }
    db = d; if (S.ts) push();
  } catch (e) { }
})();

function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
/* every lock opens by hand: the first press explains, the second opens */
function twice(key, msg) { if (armed === key) { armed = null; return true; } armed = key; toast(msg + ' Bấm lần nữa để mở bằng tay.'); return false; }
const go = (view, arg = null) => { S.view = view; S.arg = arg; ov = null; pick = null; armed = null; $('#toast').classList.remove('on'); save(); draw(); };
const st = id => S.cls.st.find(x => x.id === id), run = id => S.run[id] = S.run[id] || { tent: false, mon: [], chest: false };
const mastered = s => Object.values(s.rec).filter(r => r.ok).length;
const rankOf = n => W.ranks.filter(r => n >= r[1]).pop()[0], nextRank = n => W.ranks.find(r => n < r[1]);
const isOpen = id => id === 'sau' || S.open[id] || (id === 'kynhong' && S.beaten.sau);

/* ---------- timer: rings at zero, then waits ---------- */
const T = { left: 60, run: false, last: 0, off: false };
const setT = s => { T.left = s; T.run = false; T.off = false; frozen = false; paintT(); };
function paintT() {
  document.querySelectorAll('.clock').forEach(e => { const s = Math.max(0, Math.ceil(T.left)); e.textContent = T.off ? '–:––' : `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; e.classList.toggle('zero', !T.off && s === 0); });
  document.querySelectorAll('.pp').forEach(e => e.textContent = T.run ? 'Tạm dừng' : 'Chạy giờ'); $('#stage').classList.toggle('paused', frozen);
}
setInterval(() => { if (!T.run) return; const n = performance.now(); T.left -= (n - T.last) / 1000; T.last = n; if (T.left <= 0) { T.left = 0; T.run = false; SFX.bell(); } paintT(); }, 200);

/* ---------- screens ---------- */
const V = {
  title: () => `${A.scene('forest')}<div class="title"><h1>IELTS Reading Adventure</h1><div class="cast">${A.boss.worm}${A.hero(undefined, 130)}${A.boss.salamander}</div><div class="row">${S.battle ? btn('resume', 'Đánh tiếp trận đang dở', 'go') : ''}${btn('go:map', 'Vào bản đồ', S.battle ? '' : 'go')}${btn('go:roster', 'Danh sách lớp')}</div></div>`,

  map(sid) {
    const who = sid && st(sid), pos = { sau: [214, 500], nhen: [150, 346], cu: [292, 236], qua: [404, 372], rung: [440, 536], coc: [560, 428], cao: [566, 268], dao: [694, 344], ran: [800, 508], kynhong: [838, 336], hang: [956, 476], muc: [1010, 310], bachtuoc: [1142, 420], vuc: [1080, 570], final: [1196, 214] };
    const line = [[74, 610], ...Object.values(pos)].map(p => p.join(' ')).join('L');
    const node = (id, name, sub, art, cls, badge = '', act = '') => { const [x, y] = pos[id]; return `<button class="node ${cls}" style="left:${x}px;top:${y}px" data-a="${act}" title="${esc(sub)}"><span class="ic">${art}${cls.includes('shut') ? A.lock : ''}</span>${badge}<b>${esc(name)}</b></button>`; };
    const nodes = W.bosses.map(b => {
      const r = who && who.rec[b.id], can = b.pack && isOpen(b.id);
      const badge = who ? (r ? `<span class="st ${r.ok ? '' : 're'}">${r.ok ? 'Đã nắm' : 'Cần ôn'}</span>` : '') : S.beaten[b.id] ? '<span class="st">Đã hạ</span>' : '';
      return node(b.id, b.name, b.type, b.art ? A.boss[b.art] : A.locked(b.id), can ? (S.beaten[b.id] ? '' : 'live') : 'shut', badge, 'node:' + b.id);
    }).join('') + W.zones.map(z => node(z.id, z.lord, 'Cả một bài đọc, nhiều dạng', A.locked('lord'), 'shut', '', 'node:lord')).join('') + node('final', 'Giám Khảo Bóng Tối', 'Đề đủ 40 câu', A.locked('lord', '#7d1226'), 'shut', '', 'node:lord');
    const m = who && mastered(who), nx = who && nextRank(m);
    return `<div class="map"><svg class="bg" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#24333f"/><path d="M0 120Q200 60 400 130t110 250q-20 180 20 340H0z" fill="#3e5a45"/><path d="M0 170Q180 120 330 170t130 200-60 350H0z" fill="#4d6e50"/>
      <path d="M500 330q-10-130 100-150 150-10 170 120t-60 170-150 30-60-170z" fill="#7a8f8a"/><path d="M520 340q-6-110 90-126 130-6 138 100t-50 140-130 20-48-134z" fill="#9aada4"/>
      <path d="M752 400q10-160 110-170 130 0 170 130t0 260-150 100-130-320z" fill="#5a2a31"/><path d="M772 410q16-140 96-150 110 6 142 120t-6 220-124 80-108-270z" fill="#74383a"/>
      <path d="M960 250q80-150 320-150v620H1010q80-120 10-230t-60-240z" fill="#1d2f56"/><path d="M990 260q90-110 290-110v570h-220q60-140 0-240t-70-220z" fill="#27407a"/>
      <path d="M${line}" fill="none" stroke="#1b0c14" stroke-width="15" stroke-linejoin="round"/><path d="M${line}" fill="none" stroke="#f6ead3" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round"/></svg>
      ${[['Rừng Rậm', 60, 150], ['Đảo Sương Mù', 560, 160], ['Hang Đá', 800, 224], ['Vực Sâu', 1050, 120]].map(z => `<span class="zone" style="left:${z[1]}px;top:${z[2]}px">${z[0]}</span>`).join('')}
      ${nodes}<button class="node" style="left:74px;top:610px" data-a="go:hall"><span class="ic">${A.hero(undefined, 50)}</span><b>Sảnh luyện tập</b></button>
      <div class="top"><h2>${who ? 'Bản đồ của ' + esc(who.name) : esc(S.cls.name)}</h2>${who ? btn('png:' + sid, 'Lưu ảnh') + btn('go:map', 'Bản đồ cả lớp') : ''}${btn('go:roster', 'Danh sách lớp')}${btn('mute', S.mute ? 'Bật tiếng' : 'Tắt tiếng')}${btn('full', 'Toàn màn hình')}</div>
      ${who ? `<div class="who panel" style="left:520px"><span class="rank">${rankOf(m)}</span><div><p>${nx ? `${m}/${nx[1]} boss đã nắm để lên rank ${nx[0]}` : ''}</p><p>${who.dmg} sát thương, ${who.mvp} lần MVP</p></div></div>` : ''}</div>`;
  },

  hall: () => `${A.scene('hall')}<div class="top"><h2>Sảnh luyện tập</h2>${btn('go:map', 'Về bản đồ')}</div><div class="rooms" style="--n:7">${W.rooms.map(r => `<button class="door ${S.weps[r.w] ? 'done' : ''}" data-a="room:${r.id}">${A.weapon[r.w]}<b>${r.name}</b><span>${S.weps[r.w] ? 'Đã có ' : 'Nhận '}${W.weapons[r.w].name}</span></button>`).join('')}${W.lockedRooms.map(n => `<button class="door shut" data-a="later">${A.lock}<b>${n}</b><span>Chưa có trong bản chơi thử</span></button>`).join('')}</div><div class="foot">${btn('allweps', 'Mở hết vũ khí bằng tay')}</div>`,

  room() {
    const r = W.rooms.find(x => x.id === S.arg), n = room.n, k = r.teach.length;
    if (n >= k + r.quiz.length) return `${A.scene('hall')}<div class="loot"><h2>${W.weapons[r.w].name}</h2><div class="prize">${A.weapon[r.w]}</div><p>${W.weapons[r.w].skill}</p><div class="row">${btn('go:hall', 'Về sảnh', 'go')}</div></div>`;
    const body = n < k ? `<div class="teach"><div class="steps">${r.teach.map((t, i) => btn('rstep:' + i, t.h, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><h3>${r.teach[n].h}</h3><p>${r.teach[n].t}</p><div class="eg">${fmt(r.teach[n].eg)}</div></div></div>`
      : quiz(r.quiz[n - k], room, A.weapon[r.w]);
    return `${A.scene('hall')}<div class="top"><h2>${r.name}</h2>${btn('go:hall', 'Về sảnh')}</div>${body}<div class="foot">${btn('rstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${btn('rstep:' + (n + 1), n === k + r.quiz.length - 1 ? 'Nhận vũ khí' : 'Tiếp', 'go')}</div>`;
  },

  crusade(id) {
    const b = boss(id), p = packOf(id), r = run(id), kills = r.mon.filter(Boolean).length, w = W.weapons[p.predator];
    const d = [['tent', A.hero(), 'Lều học', p.tent.steps.length + ' bước làm bài', r.tent], ['foes', A.imp(1), 'Quái nhỏ', `Hạ ${kills}/4 con, được ${kills * 25} XP`, kills >= 3], ['chest', A.chest, 'Rương', r.chest ? w.name : 'Thiên địch của boss', r.chest], ['prep', A.weapon.khien, 'Chuẩn bị', 'Phát phiếu, chọn chế độ', false], ['fight', A.boss[b.art], b.name, b.type, S.beaten[id]]];
    const live = d.findIndex(x => !x[4]);
    return `${A.scene(b.zone === 'hang' ? 'cave' : 'forest')}<div class="top"><h2>Đường tới ${b.name}</h2>${btn('go:map', 'Về bản đồ')}</div><div class="rooms" style="--n:5">${d.map((x, i) => `<button class="door ${x[4] ? 'done' : ''} ${i === live ? 'live' : ''}" data-a="door:${x[0]}">${x[1]}<b>${x[2]}</b><span>${x[3]}</span>${x[0] === 'prep' && kills < 3 ? A.lock.replace('lockic', 'lockic').replace('<svg', '<svg style="position:absolute;top:14px;width:36px;height:40px"') : ''}</button>`).join('')}</div>`;
  },

  tent(id) {
    const p = packOf(id), n = room.n, s = p.tent.steps;
    return `${A.scene('hall')}<div class="top"><h2>${boss(id).type}</h2>${btn('go:crusade:' + id, 'Rời lều')}</div><div class="teach"><div class="steps">${s.map((t, i) => btn('tstep:' + i, `${i + 1}. ${t.h}`, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><p>${s[n].t}</p><div class="eg">${fmt(p.tent.eg, n + 1)}</div><div class="eg">${fmt(p.tent.src, n + 1)}</div></div></div><div class="foot">${btn('tstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${btn(n === s.length - 1 ? 'tdone' : 'tstep:' + (n + 1), n === s.length - 1 ? 'Xong, ra gặp quái' : 'Bước tiếp', 'go')}</div>`;
  },

  foes(id) {
    const p = packOf(id), r = run(id), i = foe.n;
    return `${A.scene(boss(id).zone === 'hang' ? 'cave' : 'forest')}<div class="top"><h2>Quái nhỏ</h2><div class="dots">${p.monsters.map((m, k) => btn('foe:' + k, k + 1, (k === i ? 'on ' : '') + (r.mon[k] ? 'd' : ''))).join('')}</div>${btn('go:crusade:' + id, 'Rời phòng')}</div>${quiz(p.monsters[i], foe, A.imp(i), r.mon[i])}<div class="foot">${btn('foe:' + (i - 1), 'Con trước', '', i ? '' : 'disabled')}${i < p.monsters.length - 1 ? btn('foe:' + (i + 1), 'Con tiếp', 'go') : btn('door:chest', 'Tới rương', 'go')}</div>`;
  },

  chest(id) {
    const p = packOf(id), w = W.weapons[p.predator], r = run(id);
    return `${A.scene('hall')}<div class="loot">${r.chest ? `<h2>${w.name}</h2><div class="prize">${A.predator[p.predator]}</div><p>${w.skill}</p><p>Có một chiêu đặc biệt, dùng một lần mỗi trận.</p>${btn('go:prep:' + id, 'Tới phòng chuẩn bị', 'go')}` : `<h2>${p.predatorHint}</h2><button class="ghost" data-a="openchest">${A.chest}</button><p>Lớp đoán xong thì bấm vào rương.</p>`}</div><div class="top"><h2></h2>${btn('go:crusade:' + id, 'Rời phòng')}</div>`;
  },

  prep(id) {
    const p = packOf(id), n = S.cls.st.length - prep.out.length, teams = prep.teams;
    const mode = (k, t, s) => btn('mode:' + k, `<span>${t}</span><small>${s}</small>`, 'mode ' + (prep.mode === k ? 'on' : ''));
    const need = Math.ceil(p.needRate * p.questions.length);
    return `${A.scene(boss(id).zone === 'hang' ? 'cave' : 'forest')}<div class="top"><h2>Chuẩn bị đánh ${boss(id).name}</h2>${btn('go:crusade:' + id, 'Quay lại')}</div>
    <div class="prep"><div class="panel"><p>Phát phiếu: <b>${esc(p.paper)}</b></p>${mode('solo', 'Cá nhân', 'Cả lớp đánh chung, mỗi em tự trả lời. Tính vào bản đồ riêng.')}${p.roles ? mode('team', 'Đồng đội', 'Mỗi đội có ba vai, cùng hạ một boss. Để luyện tập.') : ''}<div class="bigt clock"></div><div class="row" style="justify-content:center">${btn('pp', '', 'pp')}${btn('add:60', '+1 phút')}</div></div>
    <div class="panel">${prep.mode === 'team' ? `<p>Bấm hai tên để đổi chỗ.</p><div class="tnames" style="--n:${teams.length}">${teams.map((t, k) => `<div><h3>${t.name}</h3>${['s', 't', 'f'].flatMap(x => t.ids[x].map(i => btn(`swap:${i}`, `${esc(short(st(i).name))}<small>${R.ROLES[x].name}</small>`, prep.sel === i ? 'on' : ''))).join('')}</div>`).join('')}</div>`
        : `<p>Bấm tên em vắng. Có mặt <b>${n}</b> em, boss có <b>${n * need * 10}</b> máu.</p><div class="names">${S.cls.st.map(s => btn('out:' + s.id, esc(s.name), prep.out.includes(s.id) ? 'off' : '')).join('')}</div>`}</div></div>
    <div class="foot">${prep.mode === 'team' ? btn('shuffle', 'Chia lại đội') : ''}${btn('start:' + id, 'Vào trận', 'go')}</div>`;
  },

  battle: () => S.battle.mode === 'team' ? teamFight() : soloFight(),
  result: () => result(),

  roster() {
    return `${A.scene('hall')}<div class="top"><h2>${esc(S.cls.name)}</h2>${btn('table', 'Bảng tổng')}${btn('edit', 'Sửa danh sách')}${btn('go:map', 'Về bản đồ')}</div><div class="roster">${S.cls.st.map(s => { const m = mastered(s); return `<button data-a="go:map:${s.id}">${A.hero(undefined, 44)}<b>${esc(s.name)}</b><small>Rank ${rankOf(m)}, ${m} boss, ${s.mvp} MVP</small></button>`; }).join('')}</div>`;
  }
};

function quiz(q, o, art, dead) {
  const done = o.pick === q.a || dead;
  return `<div class="quiz"><div class="foe ${done ? 'dead' : ''}">${art}</div><div class="q">${q.src ? `<div class="eg">${esc(q.src)}</div>` : ''}<p>${esc(q.q)}</p><div class="opts">${q.o.map((x, i) => btn('ans:' + i, `${ALPHA[i]}. ${esc(x)}`, done && i === q.a ? 'ok' : (o.bad || []).includes(i) ? 'no' : '')).join('')}</div>${done ? `<p class="why">${esc(q.why)}</p>` : ''}</div></div>`;
}

/* ---------- battle screens ---------- */
const hearts = (n, m) => `<span class="hearts">${Array.from({ length: m }, (_, i) => A.heart(i < n)).join('')}</span>`;
const cur = () => { const b = S.battle, p = packOf(b.boss); return { b, p, q: p.questions[b.i], r: b.rec[b.i], d: R.derive(p, b) }; };
const armory = p => [...W.rooms.map(r => r.w), p.predator].filter(w => !W.weapons[w].shield);
const hpbar = d => `<div class="hp"><i style="transform:scaleX(${d.hp / d.max || 0})"></i><b>${d.hp} / ${d.max}</b></div>`;
const dots = (b, p) => `<div class="dots">${p.questions.map((q, i) => btn('jump:' + i, i + 1, `${i === b.i ? 'on ' : ''}${b.rec[i].skip ? 'sk ' : ''}${b.rec[i].done ? 'd' : ''}`)).join('')}</div>`;
function arena(b, p, d, good) {
  const f = fx || {}, pred = f.hit && [].concat(f.w).includes(p.predator);
  return `<div class="arena">${A.hero(undefined, 86)}<div class="bossbox ${good ? 'reveal' : ''} ${d.hp === 0 ? (f.hit ? 'falling' : 'dead') : f.hit ? 'hit' : f.atk ? 'atk' : ''}">${A.boss[boss(b.boss).art]}</div>${pred ? `<div class="diver">${A.predator[p.predator]}</div>` : f.hit ? `<div class="slash">${A.weapon[[].concat(f.w)[0]]}</div>` : ''}${f.hit ? `<div class="dmg">${f.crit ? 'Chí mạng! ' : ''}-${f.dmg}</div>` : ''}</div>`;
}
const wepBtn = (w, on, act) => btn(act, `${A.weapon[w]}<span>${W.weapons[w].name}</span>${S.weps[w] ? '' : A.lock}`, `wp ${on ? 'on' : ''} ${S.weps[w] ? '' : 'shut'}`);
const usedHeads = (b, p) => b.rec.map((r, i) => r.done && i !== b.i ? p.questions[i].a : null);
const headList = (b, p, q, show) => Object.entries(p.headings).map(([k, t]) => `<div class="${b.mode === 'team' ? 'o' : ''} ${show && k === q.a ? 'ok' : show || usedHeads(b, p).includes(k) ? 'no' : ''}"><b>${k}</b><span>${esc(t)}</span></div>`).join('');

function actions(b, p, r, d) {
  const last = d.over || !b.rec.some((x, i) => !x.done && !x.skip && i !== b.i);
  const special = [].concat(r.w).includes(p.predator) && R.specialsLeft(b) > 0 && b.phase === 'ask' ? btn('special', 'Chiêu đặc biệt', 'gold') : '';
  if (b.phase === 'ask') return special + btn('reveal', 'Mở đáp án', 'go');
  if (b.phase === 'mark') return btn('back', 'Che đáp án') + btn('strike', 'Tung đòn', 'go');
  const pend = b.mode === 'solo' && d.per[b.i] && d.per[b.i].counter === 'pending';
  if (pend) return btn('shield:ok', 'Chỉ đúng câu dẫn chứng, khiên đỡ', 'gold') + btn('shield:fail', 'Chưa đúng, mất 1 tim', 'go');
  const more = d.over === 'win' && b.rec.some(x => !x.done && !x.skip);
  return btn('fix', 'Sửa kết quả') + (b.mode === 'solo' ? btn('pickm:evid', 'Điểm dẫn chứng +5', pick === 'evid' ? 'gold' : '') : '') + btn('pickm:bonus', 'Bonus giải thích', pick === 'bonus' ? 'gold' : '') + (more ? btn('next', 'Làm nốt câu còn lại') : '') + (last ? btn('finish', 'Xem kết quả', 'go') : btn('next', 'Câu tiếp', 'go'));
}

function soloFight() {
  const { b, p, q, r, d } = cur(), show = b.phase !== 'ask', good = r.w && R.isGood(p, r.w), per = d.per[b.i];
  const text = p.headings ? `<div class="no">Câu ${q.no}. Chọn heading cho đoạn ${q.L}</div><div class="hs">${headList(b, p, q, show)}</div>` : `<div class="no">${/^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm'}, ${p.limit}</div><div class="big">${esc(q.q).replace('______', `<span class="blank">${show ? esc(q.a) : '&nbsp;'}</span>`)}</div>`;
  const note = b.phase === 'ask' ? 'Lớp thống nhất vũ khí, rồi cùng giơ đáp án.' : b.phase === 'mark' ? 'Bấm tên những em trả lời sai.' : pick === 'evid' ? 'Bấm tên em chỉ đúng câu dẫn chứng.' : pick === 'bonus' ? 'Bấm tên em giải thích thuyết phục.' : per && per.counter === 'pending' ? 'Dưới nửa lớp đúng: boss phản công! Tìm câu dẫn chứng trên phiếu.' : per ? `${per.right}/${b.present.length} em đúng, mỗi em gây ${per.hit}.${{ blocked: ' Bonus đã chặn đòn phản công.', shielded: ' Khiên đã đỡ đòn.', hurt: ' Lớp mất 1 tim.' }[per.counter] || ''}` : '';
  const rows = Math.ceil(b.present.length / 2), rh = Math.min(42, Math.floor(470 / rows) - 5);
  return `${A.scene(boss(b.boss).zone === 'hang' ? 'cave' : 'forest')}<div class="fight"><div class="main"><div class="bar"><h2>${boss(b.boss).name}</h2>${hpbar(d)}${hearts(d.hearts, d.maxHearts)}${dots(b, p)}</div>${arena(b, p, d, good && b.phase !== 'hit' || good && fx)}
    <div class="ask">${text}</div><div class="weps">${armory(p).map(w => wepBtn(w, r.w === w, 'wep:' + w)).join('')}</div><div class="acts">${actions(b, p, r, d)}</div></div>
    <div class="side"><h3>${esc(S.cls.name)}</h3><p class="hintl">${note}</p><div class="roll ${pick ? 'pick' : ''}" style="--rh:${rh}px">${b.present.map(id => { const x = d.st[id], bad = show && r.wrong.includes(id), s = st(id); return btn('who:' + id, `<span>${esc(s ? short(s.name) : '?')}</span><em>${x.dmg + x.evid || ''}</em>`, show ? (bad ? 'bad' : 'good' + (fx && fx.hit ? ' fly' : '')) : ''); }).join('')}</div></div></div>`;
}

function teamFight() {
  const { b, p, q, r, d } = cur(), show = b.phase !== 'ask', ro = p.roles[b.i];
  const opts = x => x.o.map((t, i) => `<div class="o ${show ? (i === x.a ? 'ok' : 'no') : ''}"><b>${ALPHA[i]}</b><span>${esc(t)}</span></div>`).join('');
  return `${A.scene(boss(b.boss).zone === 'hang' ? 'cave' : 'forest')}<div class="tfight"><div class="bar"><h2>${boss(b.boss).name}</h2>${hpbar(d)}${dots(b, p)}</div>
    <div class="tmid">${arena(b, p, d, r.w.some(w => w && R.isGood(p, w)) && (b.phase !== 'hit' || fx)).replace('class="hero"', 'class="hero" style="display:none"')}<div class="teams" style="--n:${b.teams.length}">${b.teams.map((t, k) => {
    const x = d.T[k], row = (d.per[b.i] || [])[k] || {}, res = r.res[k];
    return `<div class="tc ${row.resting ? 'rest' : ''}" ${pick === 'bonus' ? `data-a="who:${k}" style="outline:3px dashed var(--gold);cursor:pointer"` : ''}><h3>${t.name}<em>${x.dmg}</em>${hearts(x.hearts, 3)}</h3><div class="mw">${armory(p).map(w => btn(`twep:${k}:${w}`, A.weapon[w], `${r.w[k] === w ? 'on' : ''} ${S.weps[w] ? '' : 'shut'}`, `title="${W.weapons[w].name}" aria-label="${W.weapons[w].name}"`)).join('')}</div><span class="wn">${r.w[k] ? W.weapons[r.w[k]].name : 'Chọn vũ khí'}</span>
      ${show ? `<div class="rr">${['s', 't', 'f'].map(z => btn(`role:${k}:${z}`, `${R.ROLES[z].name}<br>${res[z] ? 'đúng' : 'sai'}`, res[z] ? 'y' : 'n', b.phase === 'hit' ? 'disabled' : '')).join('')}</div>` : ''}<span class="note">${row.resting ? 'Nghỉ lượt này' : row.note || ''}</span></div>`;
  }).join('')}</div></div>
    <div class="ro"><div><h3>Hỗ trợ<small>Đoạn ${q.L} nói về gì?</small></h3>${opts(ro.s)}</div><div class="t"><h3>Đỡ đòn<small>Câu ${q.no}, chọn heading cho đoạn ${q.L}</small></h3>${headList(b, p, q, show)}</div><div><h3>Đấu sĩ<small>Heading nào che trọn đoạn ${q.L}?</small></h3>${opts(ro.f)}</div></div>
    <div class="acts">${b.phase === 'mark' ? '<p style="align-self:center">Bấm vào vai trả lời sai.</p>' : pick === 'bonus' ? '<p style="align-self:center">Bấm vào đội giải thích thuyết phục.</p>' : ''}${actions(b, p, r, d)}</div></div>`;
}

function result() {
  const { b, p, d } = cur(), win = d.over === 'win', rooms = R.review(p, b, W.rooms).map(id => W.rooms.find(r => r.id === id)), team = b.mode === 'team';
  const top = team ? Math.max(...d.T.map(t => t.dmg)) : 0;
  const right = team ? `<div class="lb tm">${b.teams.map((t, k) => ({ t, ...d.T[k] })).sort((x, y) => y.dmg - x.dmg).map((x, i) => `<div><span>${i + 1}</span><b class="${x.dmg === top ? 'm' : ''}">${x.t.name}</b><span>${x.dmg} sát thương</span><span>${x.right} câu đúng</span></div>`).join('')}</div>`
    : `<div class="lb" style="grid-template-rows:repeat(${Math.ceil(d.totals.length / 2)},auto)">${d.totals.map((x, i) => { const s = st(x.id), ok = x.total && x.right >= Math.ceil(p.needRate * x.total - 1e-9); return `<div><span>${i + 1}</span><b class="${d.mvp.includes(x.id) ? 'm' : ''}">${esc(s ? s.name : '?')}</b><span>${x.score}</span><span class="pill ${ok ? '' : 're'}">${x.right}/${x.total} ${ok ? 'Đã nắm' : 'Cần ôn'}</span></div>`; }).join('')}</div>`;
  const names = d.mvp ? d.mvp.map(i => st(i) ? st(i).name : '?') : [];
  return `${A.scene(boss(b.boss).zone === 'hang' ? 'cave' : 'forest')}<div class="result"><div class="l"><h1>${win ? 'Hạ được boss!' : d.over ? 'Boss vẫn đứng vững' : 'Dừng giữa trận'}</h1>${win ? A.hero('#ffb02e', 150) : `<div style="height:170px">${A.boss[boss(b.boss).art].replace('class="boss-svg"', 'class="boss-svg" style="height:170px"')}</div>`}
    ${!team && names.length ? `<p>MVP</p><p class="mvp">${esc(names.slice(0, 3).join(', '))}${names.length > 3 ? ` và ${names.length - 3} em` : ''}</p>` : ''}${!win && rooms.length ? `<p>Nên ôn lại phòng <b>${rooms.map(r => r.name).join('</b> và <b>')}</b></p>` : ''}${team ? '<p>Trận đồng đội để luyện tập, không tính vào bản đồ riêng.</p>' : ''}
    <div class="row" style="justify-content:center">${b.saved ? '' : btn('commit', team ? 'Ghi kết quả' : 'Ghi vào bản đồ từng em', 'go')}${b.saved ? btn('leave', 'Về bản đồ', 'go') : btn('resume', 'Quay lại trận')}${win ? '' : btn('leave:hall', 'Về sảnh ôn')}${btn('again', 'Đánh lại')}</div></div><div class="panel" style="display:grid">${right}</div></div>`;
}

/* ---------- overlays ---------- */
function layers(b, p, q) {
  const pair = a => a.map(x => `<div class="pair"><i>${esc(x[0])}</i><span>trong bài là</span><i>${esc(x[1])}</i></div>`).join(''), L = [];
  if (q.kind) L.push(['Loại từ cần điền', esc(q.kind)]);
  L.push(['Câu dẫn chứng', esc(q.ev)]); if (q.sum) L.push(['Ý chính của đoạn', esc(q.sum)]);
  L.push(['Paraphrase', pair(q.para)], ['Bẫy', q.traps.map(t => `<p><b>${esc(t[0])}</b>: ${esc(t[1])}</p>`).join('')], ['Đáp án', esc(p.headings ? `${q.a}. ${p.headings[q.a]}` : q.a)]);
  if (b.mode === 'team') { const r = p.roles[b.i]; L.push(['Câu của Hỗ trợ', `${ALPHA[r.s.a]}. ${esc(r.s.why)}`], ['Câu của Đấu sĩ', `${ALPHA[r.f.a]}. ${esc(r.f.why)}`]); }
  return L;
}
const O = {
  explain() { const { b, p, q } = cur(), L = layers(b, p, q); return `<h2>${/^\d/.test(q.no) ? 'Câu ' + q.no : 'Câu thêm'}${q.L ? `, đoạn ${q.L}` : ''}</h2>${L.slice(0, ov.n).map((l, i) => `<div class="lay" style="${i < ov.n - 1 ? 'animation:none' : ''}"><b>${l[0]}</b><div>${l[1]}</div></div>`).join('')}<div class="row">${btn('close', 'Quay lại trận')}${ov.n < L.length ? btn('layer', 'Mở ' + L[ov.n][0].toLowerCase(), 'go') : ''}</div>`; },
  special() { const { p } = cur(); return `<h2>${W.weapons[p.predator].name}</h2>${p.special.map((t, i) => `<div class="lay"><b>Bước ${i + 1}</b><div>${esc(t)}</div></div>`).join('')}<div class="row">${btn('close', 'Vào đánh', 'go')}</div>`; },
  spin() { const x = W.bonuses[ov.show]; return `<h2>${esc(ov.name)} được bonus</h2><div class="reel">${x.name}${ov.end ? `<small>${x.t}</small>` : ''}</div><div class="row">${ov.end ? btn('close', 'Tiếp tục', 'go') : ''}</div>`; },
  edit: () => `<h2>Danh sách lớp</h2><input id="cname" value="${esc(S.cls.name)}" aria-label="Tên lớp" maxlength="40"><textarea id="cnames" rows="11" aria-label="Tên học sinh, mỗi dòng một em">${esc(S.cls.st.map(s => s.name).join('\n'))}</textarea><p>Mỗi dòng một em, tối đa 30 em. Giữ nguyên tên thì giữ nguyên tiến độ.</p><div class="row">${btn('reset', 'Xoá hết tiến độ', 'ghost')}${btn('close', 'Huỷ')}${btn('savecls', 'Lưu', 'go')}</div>`,
  table: () => { const bs = W.bosses.filter(b => b.pack); return `<h2>Ai đang yếu dạng nào</h2><table class="tb"><tr><th>Học sinh</th>${bs.map(b => `<th>${b.type}</th>`).join('')}<th>Rank</th></tr>${[...S.cls.st].sort((a, b) => mastered(a) - mastered(b)).map(s => `<tr><td>${esc(s.name)}</td>${bs.map(b => { const r = s.rec[b.id]; return `<td><span class="pill ${r ? r.ok ? '' : 're' : 'no'}">${r ? `${r.right}/${r.total} ${r.ok ? 'Đã nắm' : 'Cần ôn'}` : 'Chưa đánh'}</span></td>`; }).join('')}<td>${rankOf(mastered(s))}</td></tr>`).join('')}</table><div class="row">${btn('close', 'Đóng', 'go')}</div>`; }
};

function draw() {
  if ((S.view === 'battle' || S.view === 'result') && !S.battle) S.view = 'map';
  if (S.view === 'room' || S.view === 'tent') room = room || { n: 0 }; if (S.view === 'foes') foe = foe || { n: 0 }; if (S.view === 'prep' && !prep) openPrep();
  if (S.view === 'map' && S.arg && !st(S.arg)) S.arg = null;
  $('#view').innerHTML = V[S.view](S.arg); $('#ov').innerHTML = ov ? `<div class="over"><div class="panel" role="dialog" aria-modal="true">${O[ov.t]()}</div></div>` : '';
  const c = $('#ctl'), on = S.view === 'battle'; c.hidden = !on; c.style.display = on ? '' : 'none';
  if (on) { const b = S.battle; c.innerHTML = btn('jump:' + (b.i - 1), 'Câu trước', '', b.i ? '' : 'disabled') + btn('jump:' + (b.i + 1), 'Câu sau', '', b.i < b.rec.length - 1 ? '' : 'disabled') + btn('skip', b.rec[b.i].skip ? 'Tính lại câu này' : 'Bỏ qua câu') + '<span class="sp"></span>' + btn('pp', '', 'pp') + '<span class="clock"></span>' + btn('add:30', '+30 giây') + btn('add:60', '+1 phút') + btn('toff', 'Bỏ giờ') + '<span class="sp"></span>' + btn('explain', 'Dừng để giảng', 'gold') + btn('undo', 'Hoàn tác', '', hist.length ? '' : 'disabled') + btn('rest', 'Lưu và nghỉ'); }
  fx = null; paintT();
}

/* ---------- actions ---------- */
const mut = f => { hist.push(JSON.stringify(S.battle)); if (hist.length > 60) hist.shift(); frozen = false; f(S.battle, S.battle.rec[S.battle.i]); save(); draw(); };
const strength = s => { const r = Object.values(s.rec); return r.length ? r.reduce((a, x) => a + x.right / x.total, 0) / r.length : .5; };
function makeTeams(mix) {
  const list = S.cls.st.filter(s => !prep.out.includes(s.id)).map(s => [s, strength(s) + (mix ? Math.random() * .2 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const n = Math.max(1, Math.min(5, Math.round(list.length / 5))), g = Array.from({ length: n }, () => []);
  list.forEach((s, i) => { const k = i % (2 * n); g[k < n ? k : 2 * n - 1 - k].push(s.id); });
  prep.teams = g.map((m, i) => ({ name: 'Đội ' + (i + 1), ids: { f: m.slice(0, 1), t: m.slice(1, 3), s: m.slice(3) } }));
}
function openPrep() { prep = { mode: packOf(S.arg).roles ? 'team' : 'solo', out: [], teams: [], sel: null }; makeTeams(); setT(packOf(S.arg).prepMin * 60); }
const enter = (view, id) => { if (view === 'tent' || view === 'room') room = { n: 0 }; if (view === 'foes') { const k = packOf(id).monsters.findIndex((m, i) => !run(id).mon[i]); foe = { n: Math.max(0, k) }; } if (view === 'prep') prep = null; go(view, id); };
const D = {
  go: (v, id) => enter(v, id || null), later: () => toast('Phần này sẽ có ở vòng sau, chưa có trong bản chơi thử.'),
  node(id) { const b = boss(id); if (!b || !b.pack) return D.later(); if (!isOpen(id) && !twice(id, 'Cần hạ Sâu Gặm Chữ trước.')) return; S.open[id] = true; go('crusade', id); },
  mute() { S.mute = !S.mute; save(); draw(); }, full() { const e = document.documentElement; try { document.fullscreenElement ? document.exitFullscreen() : e.requestFullscreen().catch(() => toast('Trình duyệt không cho phóng to ở đây. Bấm F11.')); } catch (x) { toast('Trình duyệt không cho phóng to ở đây. Bấm F11.'); } },
  room: id => enter('room', id), allweps() { W.rooms.forEach(r => S.weps[r.w] = true); save(); SFX.loot(); draw(); },
  rstep(n) { const r = W.rooms.find(x => x.id === S.arg); room = { n: Math.max(0, +n) }; if (room.n >= r.teach.length + r.quiz.length) { S.weps[r.w] = true; save(); SFX.loot(); } draw(); },
  tstep(n) { room = { n: Math.max(0, +n) }; draw(); }, tdone() { run(S.arg).tent = true; enter('foes', S.arg); }, foe(n) { foe = { n: +n }; draw(); },
  ans(i) { i = +i; let q, o; if (S.view === 'room') { const r = W.rooms.find(x => x.id === S.arg); q = r.quiz[room.n - r.teach.length]; o = room; } else { q = packOf(S.arg).monsters[foe.n]; o = foe; } if (o.pick === q.a) return; if (i === q.a) { o.pick = i; SFX.ding(); if (S.view === 'foes') { run(S.arg).mon[foe.n] = true; save(); } } else { o.bad = [...(o.bad || []), i]; SFX.no(); } draw(); },
  door(k) { const id = S.arg, r = run(id), kills = r.mon.filter(Boolean).length; if (k === 'fight') k = 'prep'; if (k === 'prep' && kills < 3 && !twice('prep' + id, 'Cửa boss mở khi hạ ít nhất 3 quái nhỏ.')) return; enter(k, id); },
  openchest() { const c = $('.chest'); if (c.classList.contains('open')) return; c.classList.add('open'); SFX.loot(); const id = S.arg; setTimeout(() => { run(id).chest = true; S.weps[packOf(id).predator] = true; save(); if (S.view === 'chest') draw(); }, 750); },
  mode(k) { prep.mode = k; draw(); }, out(id) { prep.out = prep.out.includes(id) ? prep.out.filter(x => x !== id) : [...prep.out, id]; makeTeams(); draw(); }, shuffle() { makeTeams(true); draw(); },
  swap(id) { if (!prep.sel) prep.sel = id; else { const at = x => { for (const t of prep.teams) for (const k in t.ids) { const i = t.ids[k].indexOf(x); if (i >= 0) return [t.ids[k], i]; } }; const a = at(prep.sel), b = at(id);[a[0][a[1]], b[0][b[1]]] = [id, prep.sel]; prep.sel = null; } draw(); },
  start(id) {
    const p = packOf(id), present = S.cls.st.map(s => s.id).filter(x => !prep.out.includes(x)); if (!present.length) return toast('Cần ít nhất một em có mặt.');
    S.weps[p.predator] = true; run(id).chest = true; const team = prep.mode === 'team';
    S.battle = { boss: id, mode: prep.mode, present, teams: team ? prep.teams : [], i: 0, phase: 'ask', special: 0, saved: false, rec: p.questions.map(() => team ? { w: prep.teams.map(() => null), res: prep.teams.map(() => ({ s: 1, t: 1, f: 1 })), done: false, skip: false, bonus: [] } : { w: null, wrong: [], done: false, skip: false, evid: [], bonus: [], shield: null }) };
    hist = []; setT(60); SFX.roar(); fx = { atk: 1 }; go('battle');
  },
  wep(w) { if (!S.weps[w] && !twice('w' + w, 'Vũ khí này chưa học ở sảnh.')) return; S.weps[w] = true; mut((b, r) => r.w = w); const { p } = cur(); if (!R.isGood(p, w)) toast('Boss kháng vũ khí này, sát thương giảm một nửa.'); },
  twep(k, w) { if (!S.weps[w] && !twice('w' + w, 'Vũ khí này chưa học ở sảnh.')) return; S.weps[w] = true; mut((b, r) => r.w[k] = w); },
  reveal() { const { b, r, d } = cur(); if (r.skip) return toast('Câu này đang được bỏ qua.'); const miss = b.mode === 'team' ? r.w.some((w, k) => !w && !(d.per[b.i][k] || {}).resting) : !r.w; if (miss) return toast(b.mode === 'team' ? 'Mỗi đội chọn một vũ khí trước.' : 'Lớp chọn vũ khí trước.'); T.run = false; mut(b => b.phase = 'mark'); SFX.ding(); },
  back: () => mut(b => b.phase = 'ask'),
  role: (k, z) => mut((b, r) => r.res[k][z] = r.res[k][z] ? 0 : 1),
  who(id) {
    const { b, r } = cur();
    if (pick === 'bonus') return D.spin(b.mode === 'team' ? +id : id); if (b.mode === 'team') return;
    if (pick === 'evid') { pick = null; SFX.ding(); return mut((b, r) => r.evid = r.evid.includes(id) ? r.evid.filter(x => x !== id) : [...r.evid, id]); }
    if (b.phase !== 'mark') return toast(b.phase === 'ask' ? 'Mở đáp án rồi mới chấm.' : 'Bấm “Sửa kết quả” để chấm lại.');
    SFX.tap(); mut((b, r) => r.wrong = r.wrong.includes(id) ? r.wrong.filter(x => x !== id) : [...r.wrong, id]);
  },
  strike() {
    const { p } = cur(); hist.push(JSON.stringify(S.battle)); const b = S.battle, r = b.rec[b.i]; r.done = true; b.phase = 'hit'; frozen = false; const d = R.derive(p, b), per = d.per[b.i];
    const dmg = b.mode === 'team' ? per.reduce((a, x) => a + x.dmg, 0) : per.dmg; fx = dmg ? { hit: 1, dmg, w: r.w, crit: per.crit } : { atk: 1 }; dmg ? SFX.hit() : SFX.roar(); if (d.hp === 0) SFX.win();
    save(); draw(); if (per.counter === 'pending') { setT(20); setTimeout(() => { if (S.view === 'battle' && S.battle === b && b.phase === 'hit' && !ov && r.shield === null) { fx = { atk: 1 }; SFX.roar(); draw(); } }, 1900); }
  },
  shield(x) { x === 'ok' ? SFX.ding() : SFX.no(); mut((b, r) => r.shield = x); },
  fix: () => { pick = null; mut((b, r) => { r.done = false; r.shield = null; b.phase = 'mark'; }); },
  jump(i) { i = +i; if (i < 0 || i >= S.battle.rec.length) return; pick = null; const b = S.battle; if (!b.rec[i].done) { const prev = b.rec.slice(0, i).reverse().find(r => r.done); if (prev) { if (b.mode === 'team') b.rec[i].w = b.rec[i].w.map((w, k) => w || prev.w[k]); else b.rec[i].w = b.rec[i].w || prev.w; } setT(60); } mut(b => { b.i = i; b.phase = b.rec[i].done ? 'hit' : 'ask'; }); },
  next() { const b = S.battle, n = b.rec.length; for (let k = 1; k <= n; k++) { const i = (b.i + k) % n; if (!b.rec[i].done && !b.rec[i].skip) return D.jump(i); } go('result'); },
  skip: () => { pick = null; mut((b, r) => { r.skip = !r.skip; if (r.skip) { r.done = false; b.phase = 'ask'; } }); toast(S.battle.rec[S.battle.i].skip ? 'Câu này không tính. Máu boss đã giảm theo.' : 'Câu này được tính lại.'); },
  undo() { if (!hist.length) return; S.battle = JSON.parse(hist.pop()); pick = null; ov = null; save(); draw(); },
  pp() { T.off = false; T.run = !T.run; if (T.run && T.left <= 0) { T.run = false; return toast('Hết giờ. Bấm +30 giây hoặc +1 phút để thêm.'); } T.last = performance.now(); frozen = !T.run && S.view === 'battle'; paintT(); },
  add(s) { T.off = false; T.left += +s; T.last = performance.now(); paintT(); }, toff() { T.run = false; T.off = true; frozen = false; paintT(); },
  explain() { T.run = false; ov = { t: 'explain', n: 0 }; draw(); }, layer() { ov.n++; SFX.tap(); draw(); }, close() { clearInterval(spinT); ov = null; draw(); },
  special() { hist.push(JSON.stringify(S.battle)); S.battle.special++; ov = { t: 'special' }; save(); SFX.loot(); draw(); },
  pickm(k) { pick = pick === k ? null : k; if (pick === 'bonus' && S.battle.mode === 'solo' && !R.bonusPool(S.battle).length) { pick = null; toast('Trận này đã dùng đủ 3 bonus.'); } draw(); },
  spin(who) {
    const { b } = cur(), pool = R.bonusPool(b, who); if (!pool.length) return toast('Đội này đã dùng đủ 2 bonus.');
    pick = null; const k = pool[Math.random() * pool.length | 0]; ov = { t: 'spin', show: pool[0], name: b.mode === 'team' ? b.teams[who].name : st(who).name }; let n = 0; hist.push(JSON.stringify(b)); b.rec[b.i].bonus.push({ k, who }); save(); draw();
    spinT = setInterval(() => { if (!ov || ov.t !== 'spin') return clearInterval(spinT); n++; if (n > 15) { clearInterval(spinT); ov.show = k; ov.end = true; SFX.loot(); } else { ov.show = Object.keys(W.bonuses)[n % 5]; SFX.spin(); } draw(); }, 90);
  },
  finish() { const { d } = cur(); d.over === 'win' ? 0 : SFX.lose(); go('result'); }, resume: () => go('battle'), rest() { T.run = false; save(); go('title'); toast('Đã lưu. Buổi sau bấm “Đánh tiếp trận đang dở”.'); },
  commit() {
    const { b, p, d } = cur(); if (b.saved) return; b.saved = true; if (d.over === 'win') S.beaten[b.boss] = true;
    if (b.mode === 'solo') d.totals.forEach(x => { const s = st(x.id); if (!s) return; const old = s.rec[b.boss], ok = x.total > 0 && x.right >= Math.ceil(p.needRate * x.total - 1e-9); if (x.total && !(old && old.ok && !ok)) s.rec[b.boss] = { right: x.right, total: x.total, ok }; s.dmg += x.score; if (d.mvp.includes(x.id)) s.mvp++; });
    save(); SFX.ding(); draw(); toast(b.mode === 'solo' ? 'Đã ghi vào bản đồ của từng em.' : 'Đã ghi kết quả của lớp.');
  },
  leave(to) { if (!S.battle.saved && !twice('leave', 'Kết quả chưa được ghi.')) return; S.battle = null; hist = []; enter(to || 'map'); },
  again() { if (!S.battle.saved && !twice('again', 'Kết quả chưa được ghi.')) return; const id = S.battle.boss; S.battle = null; enter('prep', id); },
  table() { ov = { t: 'table' }; draw(); }, edit() { ov = { t: 'edit' }; draw(); },
  savecls() { const names = $('#cnames').value.split('\n').map(x => x.trim().slice(0, 30)).filter(Boolean).slice(0, 30); if (!names.length) return toast('Danh sách đang trống.'); const pool = [...S.cls.st]; S.cls = { name: $('#cname').value.trim() || 'Lớp', st: names.map((n, i) => { const k = pool.findIndex(s => s.name === n); return k >= 0 ? pool.splice(k, 1)[0] : newStudent(n, i); }) }; if (S.battle && S.battle.present.some(id => !st(id))) { S.battle = null; hist = []; toast('Đã bỏ trận đang dở vì danh sách lớp thay đổi.'); } prep = null; ov = null; save(); draw(); },
  reset() { if (armed !== 'reset') { armed = 'reset'; return toast('Xoá tiến độ của cả lớp? Bấm lần nữa để xoá.'); } const c = S.cls; S = fresh(); S.cls = { name: c.name, st: c.st.map((s, i) => newStudent(s.name, i)) }; hist = []; go('map'); },
  png: id => exportCard(st(id))
};

/* progress card to send to a student or parent */
async function exportCard(s) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350; const m = mastered(s);
  x.fillStyle = '#2c1522'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#421d30'; x.fillRect(0, 0, 1080, 380);
  const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(A.hero(undefined, 270).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" height="304" ')); try { await img.decode(); x.drawImage(img, 60, 50, 270, 304); } catch (e) { }
  const t = (s, X, Y, f, c = '#f6ead3', al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(s, X, Y); };
  t(s.name, 370, 150, '700 92px "Grenze Gotisch",serif'); t(S.cls.name + ', IELTS Reading Adventure', 372, 205, '500 32px "Be Vietnam Pro",sans-serif', '#cdb6b0');
  x.fillStyle = '#ffd34d'; x.fillRect(370, 240, 130, 100); t(rankOf(m), 435, 318, '700 84px "Grenze Gotisch",serif', '#1b0c14', 'center'); t(`${m}/10 boss đã nắm, ${s.mvp} lần MVP`, 525, 304, '600 34px "Be Vietnam Pro",sans-serif');
  W.bosses.forEach((b, i) => { const y = 440 + i * 88, r = s.rec[b.id]; x.fillStyle = i % 2 ? '#2c1522' : '#381b2b'; x.fillRect(40, y - 44, 1000, 84); t(b.name, 70, y - 4, '700 32px "Be Vietnam Pro",sans-serif', r ? '#f6ead3' : '#9c8791'); t(b.type, 70, y + 28, '500 23px "Be Vietnam Pro",sans-serif', '#9c8791'); t(r ? `${r.right}/${r.total}  ${r.ok ? 'Đã nắm' : 'Cần ôn'}` : 'Chưa đánh', 1010, y + 10, '700 32px "Be Vietnam Pro",sans-serif', r ? r.ok ? '#8fcf5a' : '#ff9a4d' : '#9c8791', 'right'); });
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), name = 'ban-do-reading.png'; let dl = null; try { dl = window.claude && claude.use ? await claude.use('downloads') : null; } catch (e) { }
  try { if (dl) await dl.save({ filename: name, data: blob }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } } catch (e) { toast('Chưa lưu được ảnh.'); }
}

document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; const [k, ...a] = t.dataset.a.split(':'); if (!D[k]) return; if (!['strike', 'start', 'reveal', 'ans', 'openchest', 'who', 'shield'].includes(k)) SFX.tap(); D[k](...a); });
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea') || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase();
  if (k === 'escape' && ov) return D.close(); if (S.view !== 'battle' || ov) return;
  const m = { ' ': 'pp', arrowleft: 'L', arrowright: 'R', g: 'explain', z: 'undo' }[k]; if (!m) return; e.preventDefault();
  m === 'L' ? D.jump(S.battle.i - 1) : m === 'R' ? D.jump(S.battle.i + 1) : D[m]();
});
function fit() { const k = Math.min(innerWidth / 1280, innerHeight / 720); $('#stage').style.transform = `scale(${k}) translate(-50%,-50%)`; }
addEventListener('resize', fit); fit(); draw();
}
