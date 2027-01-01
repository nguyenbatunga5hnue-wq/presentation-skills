/* The road to a boss: the skill monsters in order, the guardian, the strategy weapon, the island. A small monster first shows its traps, then asks: read, choose, lock, strike.
   It falls after CFG.hunt.hits right answers; each wrong one costs the class one of CFG.hunt.hearts, and with none left the fight is lost and begins again with other questions.
   What a class has done is S.ways[boss] (shape in learn.js). A fight going on is node.run, so that a stop or a reload comes back to it:
   run: { mode: play|again, s: meet|ask, tip: trap shown, i: which question (t, 0, 1, 2...), asked: [questions of this fight], hits, hp, pick: the choice or the typed word, lock, ok, who: number of the hero in front, gave: [ledger lines given for this answer] } */
const G = LEARN.G, STN = { shut: 'Khoá', open: 'Mở', on: 'Đang học', ok: 'Đã qua', review: 'Cần ôn', skip: 'Đã bỏ qua', legacy: 'Bổ sung sau nâng cấp' };
const animal = sk => SK(sk).name.split(' ')[0] === 'Bạch' || SK(sk).name.startsWith('Tắc Kè') || SK(sk).name.startsWith('Cá ') ? SK(sk).name.split(' ').slice(0, 2).join(' ') : SK(sk).name.split(' ')[0];
const BRC = ['#ffb347', '#5fd0c0', '#c99bff']; /* the colour of each branch, on the map and on the road */
const phot = (t, note, c = '') => `<span class="ph ${c}"><var>${note}</var><b>${t}</b></span>`;
const monPic = (sk, c = '') => { const k = 'monster/' + CURR.skillOf(sk).toLowerCase(); return A.has(k) ? A.pic(k, 'mon ' + c) : SK(sk).art && A.has(SK(sk).art) ? A.pic(SK(sk).art, 'mon ' + c) : phot(animal(sk), 'Chờ tranh', 'mon ' + c); };
const guardPic = (id, c = '') => A.has('guard/' + boss(id).zone) ? A.pic('guard/' + boss(id).zone, 'mon ' + c) : phot('Thủ vệ', 'Chờ tranh', 'mon ' + c);
/* the same pictures, moving (anim.js); state: idle, attack, die */
const monLive = (sk, h, state = 'idle') => (k => A.has(k) ? ANIM.html(k, h, state, { cls: 'mon' }) : monPic(sk))('monster/' + CURR.skillOf(sk).toLowerCase());
const guardLive = (id, h, state = 'idle') => A.has('guard/' + boss(id).zone) ? ANIM.html('guard/' + boss(id).zone, h, state, { cls: 'mon' }) : guardPic(id);
const toolPic = (id, c = '') => A.pic('tool/' + CURR.of(armOf(id))[0].toLowerCase(), 'wicon ' + c);
const split2 = arg => String(arg || '').split('~');
const nodeOf = (id, sk) => { const w = wayOf(id); return w.n[sk] = w.n[sk] || {}; };
const stateAt = (id, x) => LEARN.state(id, S.ways[id] || {}, x), roadOf = id => LEARN.road(id, S.ways[id] || {});
/* a class that is on this map at this difficulty may also start on the island by hand, so the road never asks for the boss */
const roadOpen = id => isOpen(id) || S.sand;

/* ---------- the session: one per day and class. Remembers who had which duty ---------- */
const partsOf = t => t.all.map((id, i) => [id, i ? (st(id) || {}).part || 'fight' : 'cap']);
function session() {
  if (S.sess && S.sess.day === today()) return S.sess; if (S.sess) endSession();
  shareParts(); const id = 'b' + Date.now().toString(36); S.sess = { id, day: today(), t: Date.now(), xp: S.ledger.length, got: [] };
  teamsNow().forEach(t => partsOf(t).forEach(([sid, part]) => { const s = st(sid); s.jobs = [...(s.jobs || []), { s: id, t: Date.now(), part }].slice(-20); })); return S.sess;
}
const keptFor = s => { const j = s.jobs || []; let n = 0; for (let i = j.length - 1; i >= 0 && j[i].part === j[j.length - 1].part; i--) n++; return n; };
function endSession() { const x = S.sess; if (!x) return; S.days = [{ id: x.id, day: x.day, t: x.t, got: x.got, xp: Object.fromEntries(S.cls.st.map(s => [s.id, S.ledger.slice(x.xp).reduce((a, e) => a + LEARN.gainOf(e, s.id), 0)]).filter(z => z[1])) }, ...(S.days || [])].slice(0, 60); S.sess = null; }
/* teams of students who are here today; the first of each is the captain */
const teamsNow = () => { const sps = teamSps(); return squads().map((t, k) => ({ k, name: t.name, sp: sps[k], all: t.ids.filter(x => st(x)) })).filter(t => t.all.length); };
const nodeKey = (id, x) => [S.course.id, S.id, S.level + (S.round[S.level] ? '#' + S.round[S.level] : ''), id, x].join('|'), newId = p => p + Date.now().toString(36) + (Math.random() * 1296 | 0).toString(36);
/* experience for everybody who took part. teams: [{ all: ids, captain first }] as they were when the stage began */
function pay(k, id, x, teams, points, why) { return teams.map(t => LEARN.award(S.ledger, { id: newId('e'), t: Date.now(), k, key: nodeKey(id, x), ids: t.all.filter(st), cap: t.all[0], x: points, why })).filter(Boolean); }
const rankUps = f => { const was = Object.fromEntries(S.cls.st.map(s => [s.id, rankNo(s)])); f(); return S.cls.st.filter(s => rankNo(s) > was[s.id]); };

/* ---------- the road on one screen ---------- */
let pickN = {}; /* the node looked at, per boss */
const keyFor = (id, x) => x === G ? gateKey(id) : formOf(id, x);
/* the test of the guardian for the next try: the first, then the other; after both it is a repeat */
const gateKey = id => { const g = (S.ways[id] || {}).gate || {}, l = gateKeys(id), used = g.used || []; return l.find(k => !used.includes(k) && contentOf(k)) || l.find(k => contentOf(k)) || l[0]; };
const missing = (id, x) => { const w = LEARN.waits(id, S.ways[id] || {}, x); return (S.ways[id] || {}).hand && S.ways[id].hand[x] === false ? 'Thầy cô đang khoá ải này.' : w.length ? `Cần qua trước: ${w.map(y => SK(y).vi).join(', ')}.` : ''; };
function nodeCard(id, x, i, on) {
  const s = stateAt(id, x), name = x === G ? 'Thủ vệ' : SK(x).name;
  return `<button class="rn2 s-${s} ${on ? 'cur' : ''}" data-a="rpick:${id}:${x}" aria-pressed="${on}" aria-label="Ải ${i + 1}, ${name}, ${STN[s]}"><i class="no">${i + 1}</i>${x === G ? guardLive(id, 128) : monLive(x, 128)}<b>${name}</b><span class="stt">${s === 'shut' ? A.lock : ''}${STN[s]}</span></button>`;
}
function nodePanel(id, x) {
  const w = S.ways[id] || {}, s = stateAt(id, x);
  if (x === 'weapon') { const l = LEARN.pieces(id, w), got = LEARN.weapon(id, w); return `<h3>${weaponVi(id)}</h3><div class="wbox">${toolPic(id)}</div><div class="pcs">${l.map(p => `<span class="${p.got ? 'got' : ''}">${SK(p.id).vi}</span>`).join('')}</div>
    <div class="row">${got ? btn('face:' + id, 'Đi gặp boss', 'go') : btn('lend:' + id, 'Cho dùng tạm')}${got === 'temp' ? btn('unlend:' + id, 'Thu lại') : ''}${btn('go:book:' + id, 'Sổ chiến lược')}</div>`; }
  const key = keyFor(id, x), c = contentOf(key), can = mayPlay(key), n = x !== G ? (w.n || {})[x] || {} : w.gate || {}, done = LEARN.passed(w, x), hand = (w.hand || {})[x];
  const main = !c ? '<p class="warn">Mức này chưa có bài.</p>' : !can ? `<div class="row">${btn('cmopen:' + key, 'Xem và duyệt', 'go')}${btn('cmtry:' + key, 'Chơi thử ở lớp mẫu')}</div>`
    : s === 'shut' ? '' : `<div class="row">${x === G ? btn(`gate:${id}`, done ? 'Đánh lại' : n.tries ? 'Thử lại' : 'Đánh thủ vệ', 'go') : n.run && n.run.mode !== 'again' ? btn(`lesson:${id}:${x}`, 'Đánh tiếp', 'go') : done ? btn(`lesson:${id}:${x}:again`, 'Đánh lại', 'go') : btn(`lesson:${id}:${x}`, 'Đánh quái', 'go')}</div>`;
  return `<div class="npic">${x === G ? guardLive(id, 200) : monLive(x, 200)}</div><div class="nhd"><h3>${x === G ? 'Thủ vệ ' + zoneName(boss(id).zone) : SK(x).name}</h3><span class="stt s-${s}">${STN[s]}</span></div>${x === G ? n.last ? `<p>Lần gần nhất: <b>${n.last[0]}/${n.last[1]}</b></p>` : '' : `<p class="en">${SK(x).vi}</p>`}${c && !can ? `<p>${chipOf(c)}</p>` : ''}
    ${main}<div class="adm"><div class="row">${done && s !== 'skip' ? '' : btn(`nskip:${id}:${x}`, s === 'skip' ? 'Bỏ đánh dấu bỏ qua' : 'Bỏ qua ải')}${x === G && !done ? btn('gateok:' + id, 'Xác nhận đạt') : ''}${hand === undefined ? btn(`nhand:${id}:${x}:${s === 'shut' ? 1 : 0}`, s === 'shut' ? 'Mở tay' : 'Khoá tay') : btn(`nhand:${id}:${x}`, 'Bỏ khoá/mở tay')}${n.pay && n.pay.length ? btn(`nback:${id}:${x}`, 'Huỷ kết quả') : ''}</div></div>`;
}
Object.assign(V, {
  route(id) {
    if (!boss(id)) return V.map(null); const w = S.ways[id] || {}, l = roadOf(id), b = boss(id), nx = LEARN.next(id, w), got = LEARN.weapon(id, w), cur = l.includes(pickN[id]) || pickN[id] === 'weapon' ? pickN[id] : nx || 'weapon', drafts = l.filter(x => contentOf(keyFor(id, x)) && contentOf(keyFor(id, x)).st !== 'published').length;
    if (!l.length) return `${scene(id)}${bar(b.type, { back: 'go:map', label: 'Về bản đồ', on: 'map' })}<div class="panel rlone"><h3>${b.name}</h3>${weakBox(id)}<div class="row">${btn('go:map', 'Để sau')}${btn('face:' + id, 'Đi gặp boss', 'go')}</div></div>`;
    const brs = CURR.branches(id, w.off || []), many = CURR.of(id).length > 1;
    return `${scene(id)}${bar(b.type.split(',')[0], { back: 'go:map', label: 'Về bản đồ', on: 'map', extra: S.sand ? '<span class="chip sandy">Lớp chơi thử</span>' : drafts ? btn('approve:' + id, `Duyệt chặng này (${drafts} bản nháp)`, 'gold') : '' })}
      <div class="road"><div class="rgrid ${many ? 'many' : ''}">${brs.map(b => `${many ? `<h4 class="brh" style="--bc:${BRC[CURR.of(id).indexOf(b.route)]}">${CURR.routes[b.route].type}${brs.length > 1 ? btn(`broff:${id}:${b.route}`, 'Không dạy', 'mini') : ''}</h4>` : ''}${b.nodes.map((x, i) => nodeCard(id, x, i, x === cur)).join('')}`).join('')}${many ? `<h4 class="brh end">Tới boss${(w.off || []).map(r => btn(`broff:${id}:${r}`, 'Dạy lại ' + CURR.routes[r].type, 'mini')).join('')}</h4>` : ''}${nodeCard(id, G, many ? 0 : l.length - 1, cur === G)}
        <button class="rn2 wpn ${got ? 's-ok' : 's-shut'} ${cur === 'weapon' ? 'cur' : ''}" data-a="rpick:${id}:weapon"><i class="no">✦</i>${toolPic(id)}<b>${weaponVi(id)}</b><span class="stt">${got ? got === 'temp' ? 'Dùng tạm' : 'Đã mở' : `${LEARN.pieces(id, w).filter(p => p.got).length}/${l.length - 1} mảnh`}</span></button>
        <button class="rn2 isl ${S.beaten[id] ? 's-ok' : got ? 's-open' : 's-shut'}" data-a="${got ? 'face:' + id : `rpick:${id}:weapon`}">${A.thumb(id)}<b>${b.name}</b><span class="stt">${S.beaten[id] ? 'Đã hạ' : got ? packOf(id).sample ? 'Chọn bài cho boss' : 'Sẵn sàng' : 'Chưa tới'}</span></button></div>
      <div class="panel npan">${nodePanel(id, cur)}</div></div>`;
  }
});
after.route = () => { const e = $('.rn2.cur'), g = $('.rgrid'); if (e && g && g.scrollHeight > g.clientHeight) g.scrollTop = Math.max(0, e.offsetTop - 76); };

/* ---------- a small monster: its question, the answer locked, the blow ---------- */
const qsOf = u => [['t', u.t], ['0', u.a], ...(u.v || []).map((q, i) => [String(i + 1), q])].filter(x => x[1]);
const runOf = () => { const [id, sk] = split2(S.arg), n = nodeOf(id, sk), r = n.run, u = (contentOf(formOf(id, sk)) || {}).body, q = r && u && (qsOf(u).find(x => x[0] === r.i) || [])[1]; return { id, sk, n, r, u, q: q && dealt(q) }; };
const rightOf = (q, v) => q.gap ? gapRight(q, v) : Array.isArray(q.k) ? Array.isArray(v) && v.length === q.k.length && q.k.every(i => v.includes(i)) : v !== undefined && v !== '' && +v === q.k;
/* the question this class has not met, or met the longest ago (the same monster can stand on several roads), with a trap this fight has not shown yet */
const freshQ = (key, asked = []) => {
  const l = qsOf(contentOf(key).body), trap = ([, q]) => q[6] || '', seen = l.filter(x => asked.includes(x[0])).map(trap), met = x => S.met[key + ':' + x[0]] || 0, left = l.filter(x => !asked.includes(x[0]));
  return ((left.length ? left : l.filter(x => x[0] !== asked[asked.length - 1])).sort((a, b) => met(a) - met(b) || seen.filter(t => t === trap(a)).length - seen.filter(t => t === trap(b)).length)[0] || l[0])[0];
};
/* a new fight; a question comes back only after every other one of this monster has been asked */
const newRun = (key, mode, who) => { const i = freshQ(key); return { mode, key, s: 'meet', i, asked: [i], hits: 0, hp: CFG.hunt.hearts, who }; };
const beaten = r => r.lock && r.ok && !(r.hits < CFG.hunt.hits), lostRun = r => r.lock && !r.ok && r.hp <= 0;
const paper2 = (q, hl) => `<div class="lpaper"><p>${hl ? lit(q.src, [q.hl], 'on') : esc(q.src)}</p></div>`;
const lclock = () => `<div class="lclock"><span class="clock"></span>${btn('pp', '', 'pp')}${btn('add:30', '+30')}${btn('toff', 'Bỏ giờ')}</div>`;
const ahead = r => { const l = teamsNow(); return l.length ? l[(r.who || 0) % l.length] : { k: 0, sp: 0, all: [] }; };
let hunt = null, huntT = []; const calmHunt = () => { huntT.forEach(clearTimeout); huntT = []; };
const optsOf = (q, show) => q.gap ? `<p class="gapline"><small>${esc(q.gap)}</small>${show ? `<b class="okk">${q.a.map(esc).join(' / ')}</b>` : ''}</p>` : `<div class="lops">${q.o.map((t, i) => `<p class="${show ? isKey(q, i) ? 'okk' : 'nok' : ''}">${isFixed(q) ? '' : `<b>${ALPHA[i]}</b>`}${esc(t)}</p>`).join('')}</div>`;
/* what stands in front of the class: the monster of the road, or the one of a practice in the hall */
const foeNow = () => { if (S.view !== 'drill') { const c = runOf(); return { ...c, sk: CURR.skillOf(c.sk), key: formOf(c.id, c.sk) + ':' + (c.r || {}).i }; } const z = S.drill, it = z && z.items[z.i]; return it ? { sk: it.sk, r: z.cur, q: itemOf(it), key: it.key && it.key + ':' + it.x, pic: it.sk ? '' : A.boss(it.pk, 300) } : {}; };
function huntView({ sk, r, q, pic }, go) {
  const t = ahead(r), cap = st(t.all[0]), done = r.lock, dead = beaten(r), lost = lostRun(r), H = CFG.hunt; hunt = fx && fx.hunt || null;
  const mine = i => [].concat(r.pick === undefined ? [] : r.pick).includes(i), few = q.gap ? !r.pick : [].concat(r.pick === undefined ? [] : r.pick).length < [].concat(q.k).length, plain2 = isFixed(q);
  const word = !q.gap ? '' : done ? `<b class="${r.ok ? 'okk' : 'badk'}">${esc(r.pick)}</b>${r.ok ? '' : ` <b class="okk">${q.a.map(esc).join(' / ')}</b>`}` : `<input class="ansin" data-les="1" value="${esc(r.pick || '')}" aria-label="Đáp án" maxlength="40" autocomplete="off" spellcheck="false">`, inside = q.gap && /_{3,}/.test(q.ask);
  const opts = q.gap ? `<p class="gapline"><small>${esc(q.gap)}</small>${inside ? '' : word}</p>`
    : `<div class="opts ${plain2 ? 'flat' : q.o.length > 3 ? 'many' : ''}">${q.o.map((x, i) => btn('lpick:' + i, `${plain2 ? '' : `<i>${/heading/i.test(q.ask) ? RD.ROMAN[i] : ALPHA[i]}</i>`}<span>${esc(x)}</span>`, done ? isKey(q, i) ? 'ok' : mine(i) ? 'no' : '' : mine(i) ? 'on' : '', `${done ? 'disabled' : ''} aria-pressed="${mine(i)}"`)).join('')}</div>`;
  return `<div class="hunt"><div class="hunter ${hunt || ''} ${dead ? 'won' : ''} ${lost ? 'lost' : ''}">${r.hp === undefined ? `<div class="mhp"><i style="--b:${dead ? 0 : 1};--a:1"></i></div>` : hpBar('mhp', H.hits - r.hits, H.hits, hunt === 'kill' ? 1 : 0) + hpBar('hhp', r.hp, H.hearts, hunt === 'bite' ? 1 : 0)}<div class="prey">${dead && !hunt ? SLAIN : pic || monLive(sk, 300)}</div><div class="fighter">${A.liveHero({ sp: t.sp, c: t.k }, 132, cap ? rankOf(xpOf(cap)) : 'C', lost && !hunt ? 'down' : 'idle')}</div></div>
    <div class="hq">${paper2(q, done)}${askBox(q, q.gap ? word : undefined)}${opts}</div></div>
    <div class="foot">${done ? btn('lagain', 'Chọn lại') + go(dead, lost) : btn('llock', 'Chốt đáp án', 'go', few ? 'disabled' : '')}</div>`;
}
/* a bar in as many pieces as there are blows; the piece just lost drains while the blow lands */
const hpBar = (c, left, all, gone) => `<div class="${c} pips" role="img" aria-label="${c === 'mhp' ? 'Máu quái' : 'Máu đội'} ${left}/${all}">${Array.from({ length: all }, (_, i) => `<i class="${i < left ? '' : i < left + gone ? 'going' : 'off'}"></i>`).join('')}</div>`;
/* the traps of a monster, one at a time; the teacher opens them from its entrance (screens/arrive.js) */
function meetView({ id, sk, r }) {
  const l = trapsIn(id, sk), i = Math.min(r.tip || 0, l.length - 1), t = l[i], last = i === l.length - 1;
  return `<div class="hunt meet ${i ? '' : 'first'}"><div class="hunter"><div class="prey">${monLive(sk, 380)}</div></div><div class="hq"><h2>${SK(sk).counter}?</h2>${t ? `<div class="trapx" style="--i:${i}"><h3>${l.length > 1 ? `<small>Bẫy ${i + 1}/${l.length}</small>` : ''}${t[1]}</h3><p><small>Trong bài</small><span lang="en">${esc(t[2])}</span></p><p><small>Trong câu hỏi</small><span lang="en">${esc(t[3])}</span></p><p class="why">${t[4]}</p></div>` : ''}</div></div>
    <div class="foot">${i ? btn('ltip:' + (i - 1), 'Bẫy trước') : ''}${last ? '' : btn('ltip:' + (i + 1), 'Bẫy tiếp', 'go')}${btn('lstart', 'Vào đánh', last ? 'go' : '')}</div>`;
}
const cryOf = sk => voice(CURR.skillOf(sk), 'cry', .9) || SFX.meet();
const SLAIN = '<p class="slain">Đã hạ</p>';
Object.assign(V, {
  lesson() {
    const c = runOf(), { id, sk, r, q } = c; if (!r || !q) return V.route(id); const fresh1 = r.s === 'meet' && r.tip === undefined, dead = beaten(r), gift = r.lock && r.ok && S.cls.st.length ? btn('hxp', `Cộng XP${(r.gave || []).length ? ' ✓' : ''}`, 'gold') : '';
    return `${scene(id)}${bar(fresh1 ? '' : SK(sk).name, { back: dead ? 'ldone' : 'go:route:' + id, label: 'Về đường đi', extra: S.sand ? '<span class="chip sandy">Lớp chơi thử</span>' : '' })}${fresh1 ? meetMon(c) : r.s === 'meet' ? meetView(c) : huntView(c, (dead, lost) => gift + (dead ? btn('ldone:more', 'Đánh lại') + btn('ldone:next', 'Đi tiếp', 'go') : lost ? btn('lretry', 'Đánh lại', 'go') : btn('lnew', 'Câu tiếp', 'go')))}`;
  }
});
/* the blow: the hero leaps and the monster falls when it lands, or the monster leaps at the hero */
after.lesson = () => {
  calmHunt(); const now = hunt; hunt = null; if (!now) return; const c = foeNow(), dead = beaten(c.r), lost = lostRun(c.r); const hero = $('.hunter .fighter .pup'), foe = $('.hunter .prey .pup'); if (!hero || !foe) return;
  const a = hero.getBoundingClientRect(), b = foe.getBoundingClientRect(), x = (b.left + b.width * .3 - a.left - a.width / 2) / a.width, y = (b.bottom - b.height * .12 - a.bottom) / a.height, later = (s, f) => huntT.push(setTimeout(f, s * 1000)), t = ahead(c.r);
  if (now === 'kill') { ANIM.play(hero, 'cast', { x, y }); cue('mhit', ANIM.CAST); later(ANIM.CAST - .48, () => ANIM.play(foe, dead ? 'die' : 'hit')); if (dead) voice(c.sk, 'cry', ANIM.CAST + .5, .75) || cue('slay', ANIM.CAST + .3); later(ANIM.CAST, () => { const p = $('.hunter .prey'); if (p) p.insertAdjacentHTML('beforeend', A.skill(t.sp, W.skills[t.sp].fx, 'sk')); }); later(dead ? 2.5 : 1.3, () => { const p = $('.hunter .prey'); if (p && dead) p.innerHTML = SLAIN; }); }
  else { ANIM.play(foe, 'pounce', { x: (a.left + a.width * .85 + b.width * .3 - b.left - b.width / 2) / b.width, /* it lands in front of the hero, face to face */ y: -y * a.height / b.height }); if (c.sk) voice(c.sk, 'blow', .55); cue('hhit', .55); later(.5, () => { const f = $('.hunter .fighter'); if (f && c.sk) f.insertAdjacentHTML('beforeend', A.vfx(A.blowOf('monster/' + c.sk.toLowerCase()), 'own')); }); later(.52, () => ANIM.play(hero, lost ? 'ko' : 'hurt')); if (lost) cue('down', 1.1); else if (c.r.hp === 1) cue('low', 1.1); }
};
after.drill = () => after.lesson();

/* ---------- actions ---------- */
const foeMut = f => { const c = foeNow(); if (!c.r) return; f(c.r, c); save(); draw(); };
const lesMut = f => { const c = runOf(); if (!c.r) return; f(c.r, c); save(); draw(); };
Object.assign(D, {
  /* a kind of question this class does not learn: its branch leaves the road and the map; what was won on it stays */
  broff(id, r) { const w = wayOf(id), off = w.off || []; if (!off.includes(r) && CURR.branches(id, off).length < 2) return; if (!off.includes(r) && !sure('broff' + id + r, `Bỏ nhánh ${CURR.routes[r].type} khỏi đường này?`)) return; w.off = off.includes(r) ? off.filter(x => x !== r) : [...off, r]; pickN[id] = undefined; save(); draw(); },
  rpick(id, x) { pickN[id] = x; draw(); },
  /* how: nothing = fight or go on, again = once more with another question */
  lesson(id, sk, how) {
    const key = formOf(id, sk); if (!mayPlay(key)) return toast(contentOf(key) ? 'Bài này còn là bản nháp.' : 'Mức này chưa có bài.'); if (stateAt(id, sk) === 'shut') return toast(missing(id, sk) || 'Ải này đang khoá.');
    session(); const n = nodeOf(id, sk), mode = how || 'play', ok = n.run && n.run.key === key && n.run.hp !== undefined && qsOf(contentOf(key).body).some(x => x[0] === n.run.i);
    if (!ok || how && n.run.mode !== mode) { n.run = newRun(key, mode, roadOf(id).indexOf(sk)); if (mode === 'play' && !LEARN.passed(wayOf(id), sk)) n.s = 'on'; }
    S.met = { ...S.met, [CURR.skillOf(sk)]: S.met[CURR.skillOf(sk)] || Date.now() }; S.last = { id, sk }; T.off = true; T.run = false; if (n.run.s === 'meet' && n.run.tip === undefined) { fx = { arrive: 1 }; cryOf(sk); } go('lesson', id + '~' + sk);
  },
  ltip: i => lesMut(r => { r.tip = +i; SFX.turn(); }), lstart: () => lesMut(r => { r.s = 'ask'; }),
  lpick: i => foeMut((r, { q }) => { if (r.lock) return; if (!Array.isArray(q.k)) { r.pick = +i; return; } const l = Array.isArray(r.pick) ? r.pick : []; r.pick = l.includes(+i) ? l.filter(x => x !== +i) : [...l, +i].slice(-q.k.length); }),
  llock() {
    const { sk, r, q, key } = foeNow(); if (!r || r.lock || r.pick === undefined || r.pick === '' || Array.isArray(q.k) && [].concat(r.pick).length < q.k.length) return; const ok = rightOf(q, r.pick);
    /* only the first try at a question tells what the class can do */
    if (sk && !S.met[key]) { S.seenSk = [...S.seenSk, { sk, ok, t: Date.now(), from: S.view === 'drill' ? 'h' : 'l' }].slice(-800); r.told = true; } if (key) S.met = { ...S.met, [key]: Date.now() }; SFX.lock(); fx = { hunt: ok ? 'kill' : 'bite' }; foeMut(r => { r.lock = true; r.ok = ok; if (r.hp !== undefined) ok ? r.hits++ : r.hp--; });
  },
  /* pressed by mistake: the choice is open again, what it told is forgotten, hearts and given XP go back */
  lagain: () => foeMut((r, { key }) => { if (r.told) { S.seenSk = S.seenSk.slice(0, -1); delete S.met[key]; } if (r.hp !== undefined && r.lock) r.ok ? r.hits-- : r.hp++; (r.gave || []).forEach(e => LEARN.undo(S.ledger, e, Date.now())); delete r.gave; r.lock = r.ok = r.told = false; delete r.pick; }),
  lnew: () => lesMut((r, { id, sk, n }) => { if (!r.lock || beaten(r) || lostRun(r)) return; const key = formOf(id, sk), i = freshQ(key, r.asked); n.run = { mode: r.mode, key, s: 'ask', i, asked: [...r.asked, i], hits: r.hits, hp: r.hp, who: (r.who || 0) + 1 }; }),
  lretry: () => lesMut((r, { id, sk, n }) => { n.run = newRun(formOf(id, sk), r.mode, (r.who || 0) + 1); fx = { arrive: 1 }; cryOf(sk); }),
  /* after a right answer the teacher rewards one student, several, or the whole class */
  hxp() { ov = { t: 'hxp', ids: [], eid: newId('h') }; draw(); },
  hxpwho(id) { ov.ids = id === 'all' ? ov.ids.length === S.cls.st.length ? [] : S.cls.st.map(s => s.id) : ov.ids.includes(id) ? ov.ids.filter(x => x !== id) : [...ov.ids, id]; draw(); },
  hxpgive(x) {
    const { r, sk } = runOf(), { ids, eid } = ov; if (!r || !r.ok || !ids.length) return toast('Chọn ít nhất một em.'); let e; const ups = rankUps(() => e = LEARN.award(S.ledger, { id: eid, t: Date.now(), k: 'hand', ids, x: +x, why: SK(sk).name })); if (!e) return; r.gave = [...(r.gave || []), e.id]; ov = null; const all = ids.length === S.cls.st.length; SFX[ups.length ? 'rankup' : all ? 'xpall' : 'xp'](); save(); draw();
    toast(`${all ? 'Cả lớp' : ids.length > 3 ? ids.length + ' em' : ids.map(i => brief(st(i).name)).join(', ')} +${x} XP${ups.length ? `, ${ups.length} em lên rank` : ''}`);
  },
  hxpback(id) { const { r } = runOf(); if (!LEARN.undo(S.ledger, id, Date.now())) return; r.gave = r.gave.filter(x => x !== id); save(); draw(); },
  ldone(how) {
    const { id, sk, n, r } = runOf(); if (!r || !beaten(r)) return; const w = wayOf(id), had = hasWeapon(id); let paid = []; delete n.run; n.s = 'ok'; n.rev = contentOf(formOf(id, sk)).rev; n.at = Date.now();
    const ups = rankUps(() => paid = pay('lesson', id, n.key || sk, teamsNow(), CURR.config.xp.lesson, SK(sk).vi)); n.pay = [...(n.pay || []), ...paid.map(e => e.id)];
    const nx = LEARN.next(id, w); if (S.sess && !S.sess.got.some(g => g[0] === id && g[1] === sk && g[2] === n.s)) S.sess.got = [...S.sess.got, [id, sk, n.s]]; pickN[id] = nx || 'weapon'; S.last = null; SFX.loot();
    if (!had && LEARN.weapon(id, w) === 'real') return awaken(id);
    /* the monster is beaten and written down; once more, with its other questions */
    if (how === 'more') D.lesson(id, sk, 'again');
    else if (how === 'next' && r.mode === 'play' && nx && mayPlay(keyFor(id, nx))) nx === G ? D.gate(id) : D.lesson(id, nx); else go('route', id);
    if (paid.length) toast(`Mỗi em +${CURR.config.xp.lesson} XP${ups.length ? `, ${ups.length} em lên rank` : ''}`);
  },
  nskip(id, x) { const w = wayOf(id), n = x === G ? w.gate = w.gate || { tries: 0, used: [] } : nodeOf(id, x); if (n.s === 'skip') delete n.s; else { if (!sure('skip' + id + x, 'Bỏ qua ải này?')) return; n.s = 'skip'; delete n.run; n.at = Date.now(); pickN[id] = LEARN.next(id, w) || 'weapon'; } save(); draw(); },
  nhand(id, x, on) { const w = wayOf(id); w.hand = { ...w.hand }; if (on === undefined) delete w.hand[x]; else w.hand[x] = on === '1'; save(); draw(); },
  /* a saved result taken back: its experience is balanced by a line of its own, nothing is erased */
  nback(id, x) { if (!sure('nback' + id + x, 'Huỷ kết quả ải này và thu lại XP đã phát?')) return; const w = wayOf(id), n = x === G ? w.gate : nodeOf(id, x); (n.pay || []).forEach(e => LEARN.undo(S.ledger, e, Date.now())); n.pay = []; delete n.s; delete n.t; save(); draw(); toast('Đã huỷ. Sổ XP có dòng bù trừ.'); },
  lend(id) { if (!sure('lend' + id, 'Cho lớp dùng tạm khi chưa đủ mảnh?')) return; Object.assign(wayOf(id), { weapon: 'temp', by: Date.now() }); save(); draw(); },
  unlend(id) { delete wayOf(id).weapon; save(); draw(); },
  gateok(id) { if (!sure('gateok' + id, 'Xác nhận lớp đã đạt thủ vệ theo đánh giá của thầy cô?')) return; const w = wayOf(id), had = hasWeapon(id); w.gate = { tries: 0, used: [], ...w.gate, s: 'ok', hand: true }; if (!had && LEARN.weapon(id, w) === 'real') return awaken(id); save(); draw(); },
  /* back to where the class stopped */
  cont() { if (S.battle && !S.battle.saved) return go(S.battle.view || 'battle'); const l = S.last; if (l && boss(l.id) && ((S.ways[l.id] || { n: {} }).n[l.sk] || {}).run) return D.lesson(l.id, l.sk); const n = nextBoss(); if (n) { pickN[n.id] = undefined; go('route', n.id); } },
  toroom(rid) { const back = S.arg; go('room', rid); room = { n: 0, back }; draw(); },
  cmopen(...k) { cm = { ...cm, key: k.join(':'), lv: +k.join(':').split('@')[1].split('~')[0], st: '', q: '' }; go('manage'); },
  approve(id) { ov = { t: 'approve', id }; draw(); },
  approveall() { const l = draftsOf(ov.id), bad = l.filter(k => faultsOf(k).length); if (bad.length) return toast(`${nameOf(bad[0])}: ${faultsOf(bad[0])[0]}`); if (!sure('appr' + ov.id, 'Xác nhận thầy cô đã đọc các bài này?')) return; l.forEach(k => { mark(k, 'reviewed'); mark(k, 'published'); }); ov = null; save(); draw(); toast(`Đã xuất bản ${l.length} bài. Lớp chơi được ngay.`); },
  endday() { if (!S.sess) return toast('Hôm nay chưa có buổi học nào được ghi.'); ov = { t: 'endday' }; draw(); },
  enddayok() { endSession(); S.battle || (T.run = false); ov = null; go('title'); toast('Đã lưu buổi học. Lần sau bấm Tiếp tục để học đúng chỗ này.'); }
});
const draftsOf = id => [...new Set([...roadOf(id).filter(x => x !== G).map(x => formOf(id, x)), ...gateKeys(id)])].filter(k => contentOf(k) && contentOf(k).st !== 'published');
/* two or three weak skills worth another look before a boss that mixes everything */
const weakBox = id => { const l = LEARN.weak(S.seenSk, Date.now()).filter(x => x.bad && !x.few).slice(0, 3); return l.length ? `<p>Nên phục thù trước: <b>${l.map(x => SK(x.sk).vi).join(', ')}</b></p>${btn('revenge', 'Phục thù ' + l.length + ' kỹ năng')}` : ''; };
Object.assign(O, {
  hxp() {
    const r = runOf().r || {}, all = ov.ids.length === S.cls.st.length, gave = (r.gave || []).map(i => S.ledger.find(e => e.id === i)).filter(Boolean);
    return `<h2>Cộng XP</h2><div class="whos">${S.cls.st.map(x => btn('hxpwho:' + x.id, `${heroImg(x, 60)}<span>${esc(brief(x.name))}</span>`, ov.ids.includes(x.id) ? 'on' : '', `aria-pressed="${ov.ids.includes(x.id)}"`)).join('')}</div>${gave.length ? `<div class="lastx">${gave.map(e => `<p>${e.ids.length === S.cls.st.length ? 'Cả lớp' : e.ids.map(i => esc(brief((st(i) || { name: '?' }).name))).join(', ')} +${e.x} XP ${btn('hxpback:' + e.id, 'Thu lại', 'mini')}</p>`).join('')}</div>` : ''}
      <div class="row">${btn('hxpwho:all', 'Cả lớp', all ? 'on' : '', `aria-pressed="${all}"`)}${CFG.xp.manualAwards.map(x => btn('hxpgive:' + x, `+${x} XP`, 'go', ov.ids.length ? '' : 'disabled')).join('')}${btn('close', 'Đóng')}</div>`;
  },
  approve() { const l = draftsOf(ov.id); return `<h2>Duyệt chặng ${boss(ov.id).type.split(',')[0]}, mức ${levelName()}</h2><p>Mở từng bài để đọc. Khi xuất bản, lớp thật mới chơi được.</p><div class="scroll clist2">${l.map(k => btn('cmopen:' + k, `<span>${esc(nameOf(k))}</span>${chipOf(contentOf(k))}`)).join('') || '<p>Mọi bài đã xuất bản.</p>'}</div><div class="row">${btn('close', 'Đóng')}${l.length ? btn('approveall', `Tôi đã đọc, xuất bản ${l.length} bài`, 'go') : ''}</div>`; },
  endday() { const x = S.sess, got = S.ledger.slice(x.xp), ids = S.cls.st.map(s => [s, got.reduce((a, e) => a + LEARN.gainOf(e, s.id), 0)]).filter(z => z[1]), nx = S.last ? `${SK(S.last.sk).vi}, đang dở` : (n => n ? `${boss(n.id).type.split(',')[0]}${LEARN.next(n.id, S.ways[n.id] || {}) ? ', ' + (y => y === G ? 'thủ vệ' : SK(y).vi)(LEARN.next(n.id, S.ways[n.id] || {})) : ', gặp boss'}` : 'chưa có')(nextBoss());
    return `<h2>Tổng kết buổi học</h2><p><b>Đã học:</b> ${x.got.map(([, sk, s]) => `${SK(sk) ? SK(sk).vi : sk === G ? 'Thủ vệ' : boss(sk) ? boss(sk).name : sk} (${STN[s] || s})`).join(', ') || 'chưa xong ải nào'}</p><p><b>Kinh nghiệm:</b> ${ids.length ? `${ids.length} em nhận, tổng ${ids.reduce((a, z) => a + z[1], 0)} XP` : 'chưa phát'}</p><p><b>Buổi sau:</b> ${nx}</p><div class="row">${btn('close', 'Học tiếp')}${btn('enddayok', 'Lưu và kết thúc buổi', 'go')}</div>`; }
});
