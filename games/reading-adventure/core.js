/* Shared by every screen: helpers, sound, state and saving, ranks, timer, navigation. V = screens, O = pop-ups, D = teacher actions; each screen file adds its own.
   These are plain scripts, so top-level names are shared between files. */
const $ = (s, r = document) => r.querySelector(s), W = window.WORLD, P = window.PACKS, A = window.ART, R = window.RULES;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* [text]{n} is lit from step n on, ~text~{n} is struck out from step n on */
const fmt = (s, n = 99) => esc(s).replace(/~([^~]+)~(?:\{(\d)\})?/g, (_, t, k) => `<s class="${!k || n >= k ? 'on' : ''}">${t}</s>`).replace(/\[([^\]]+)\](?:\{(\d)\})?/g, (_, t, k) => `<mark class="${!k || n >= k ? 'on' : ''}">${t}</mark>`);
/* tight lists show the given name, which comes last in Vietnamese */
const short = n => n.length > 9 ? n.trim().split(/\s+/).slice(-2).join(' ') : n;
/* where names are smallest: the given name alone, or two words when somebody else in the class shares it */
const given = n => n.trim().split(/\s+/).pop(), brief = n => S.cls.st.filter(s => given(s.name) === given(n)).length > 1 ? short(n) : given(n);
const btn = (act, label, cls = '', extra = '') => `<button class="${cls}" data-a="${esc(act)}" ${extra}>${label}</button>`;
const boss = id => W.bosses.find(b => b.id === id) || W.lords.find(b => b.id === id), scene = id => A.scene(W.zones.find(z => z.id === boss(id).zone).scene), ALPHA = 'ABCDEF';
/* Every reading: the built-in ones, and the teacher's own (READS, see screens/reading.js). S.use says which of the teacher's readings a class plays at a boss.
   A pack is built once per change of its reading. The weapon always belongs to the boss, and the teacher's readings borrow the lesson and spare side questions of the built-in one. */
const RD = window.READ, built = {}, READS = {}, ZONE = z => W.bosses.filter(b => z === 'final' || b.zone === z);
const dress = (id, p) => Object.assign(p, { predator: boss(id).w, good: p.good || [boss(id).w] });
/* the built-in reading of a boss at a difficulty (content/samples-easy.js, -hard.js); a boss without one there, and lv 0, give its first reading (samples.js, lords.js, packs.js).
   Side questions and the lesson always come from the first reading */
const sampleOf = (id, lv = S.level) => ((window.SAMPLES_BY || {})[lv] || {})[id];
function stockOf(id, lv = S.level) {
  const at = sampleOf(id, lv), key = at ? id + '@' + lv : id; if (built[key]) return built[key]; const s = at || (window.SAMPLES || {})[id];
  if (!s) return built[key] = dress(id, P[boss(id).pack]);
  const first = at && stockOf(id, 0), quests = first ? first.quests : s.quests || ZONE(id).flatMap(b => stockOf(b.id, 0).quests); return built[key] = dress(id, Object.assign(RD.build(s, s.secs, { title: s.title, quests, tent: first ? first.tent : s.tent }), { sample: true }));
}
/* a set that is not published yet is played by the invented class only; a real class goes on with the version it had (screens/keep.js) */
const ownOf = (id, rid, least = 3, any) => { const r = READS[rid]; let raw = r && !r.gone && r.packs[id], secs = r && r.secs; if (!raw) return null; if (raw.st && raw.st !== 'published' && !S.sand && !any) { if (!raw.live) return null; raw = raw.live; secs = raw.secs; } const k = rid + '~' + id + (raw === r.packs[id] ? '' : '~cu'), at = r.ts; if (!built[k] || built[k].at !== at) built[k] = dress(id, Object.assign(RD.build(raw, secs, { title: r.title, quests: stockOf(id).quests, tent: stockOf(id).tent }), { at, own: rid })); return built[k].questions.length >= least ? built[k] : null; };
/* the reading chosen for this boss; without a choice, the newest one of the class's difficulty that has already been given to a class; 'stock' is a choice for the built-in one */
const forLevel = id => S.level && Object.values(READS).filter(r => !r.gone && !r.draft && r.level === S.level && (r.given || {})[id]).sort((a, b) => b.ts - a.ts).map(r => ownOf(id, r.id)).find(Boolean);
/* in a run of its own (S.trip, screens/trip.js) the run's reading is played */
const packOf = id => { const t = S.trip && ownOf(id, S.trip, 1, true); if (t) return t; const u = (S.use || {})[id]; return ownOf(id, u) || (u !== 'stock' && forLevel(id)) || stockOf(id); };
/* ---------- sound, synthesised ---------- */
const SFX = (() => {
  let ctx; const C = () => { if (S.mute) return null; const X = window.AudioContext || window.webkitAudioContext; if (!X) return null; ctx = ctx || new X(); if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  const tone = (f, d, { type = 'sine', v = .16, at = 0, to } = {}) => { const c = C(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .05); };
  const noise = (d, { v = .15, at = 0, f = 1200, to } = {}) => { const c = C(); if (!c) return; const t = c.currentTime + at, n = c.sampleRate * d | 0, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.setValueAtTime(f, t); if (to) q.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g).connect(c.destination); s.start(t); };
  return { ctx: C, mist: () => { noise(.9, { f: 380, to: 1500, v: .16 }); noise(.7, { f: 900, to: 300, v: .07, at: .25 }); },
    tap: () => tone(420, .1, { to: 640, v: .1 }), ding: () => { tone(1318, .5, { v: .12 }); tone(1976, .4, { v: .07, at: .03 }); },
    no: () => tone(190, .3, { type: 'sawtooth', to: 110, v: .09 }), spin: () => tone(700, .05, { type: 'square', v: .04 }),
    hit: () => { noise(.45, { f: 500, to: 2600, v: .1 }); tone(150, .35, { to: 50, v: .4, at: .5 }); noise(.2, { f: 300, v: .3, at: .5 }); },
    roar: () => { tone(120, .8, { type: 'sawtooth', to: 55, v: .22 }); noise(.7, { f: 260, v: .25 }); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, { v: .14, at: .9 + i * .13 })), lose: () => [330, 277, 220].forEach((f, i) => tone(f, .5, { v: .14, at: i * .22 })),
    bell: () => [0, .35, .7].forEach(a => tone(880, .5, { at: a, v: .2 })), loot: () => [660, 880, 1320].forEach((f, i) => tone(f, .4, { v: .12, at: .4 + i * .09 })),
    open: () => noise(.35, { f: 900, to: 3200, v: .12 }), star: () => [784, 1175, 1568, 2349].forEach((f, i) => tone(f, .6, { v: .1, at: i * .07 })),
    heal: () => [392, 494, 587].forEach((f, i) => tone(f, .7, { type: 'triangle', v: .13, at: .2 + i * .12 })), shield: () => { noise(.25, { f: 3000, v: .2, at: .1 }); tone(520, .5, { type: 'triangle', to: 780, v: .16, at: .1 }); }
  };
})();
/* moments that only a recording tells apart borrow a stand-in; an empty one stays silent */
Object.assign(SFX, { lock: SFX.ding, turn: SFX.tap, chest: SFX.loot, unlock: SFX.loot, intro: SFX.roar, crit: SFX.hit, dodge: SFX.no, fall: SFX.win, counter: SFX.roar,
  /* small monsters: it appears, the fight starts, it falls, the class is down to one heart, the class loses; experience for one, for all, a new rank */
  meet: SFX.roar, charge: SFX.tap, mhit: SFX.hit, hhit: SFX.hit, slay: SFX.hit, fog: SFX.mist, low: SFX.bell, down: SFX.lose, xp: SFX.ding, xpall: SFX.loot, rankup: SFX.star });
/* recordings named in content/sounds.js play in place of the synthesised sounds of the same name.
   With `land`, the loudest point of the recording falls that many seconds from now; stand-ins keep their own timing. */
for (const [k, [file, v, peak]] of Object.entries(window.SOUNDS || {})) {
  if (k === 'theme') continue; /* music: screens/title.js */
  const a = new Audio(`sound/${file}.mp3`), synth = SFX[k]; a.preload = 'auto';
  SFX[k] = land => { if (S.mute) return; if (a.error) return synth && synth(); setTimeout(() => { if (S.mute) return; const x = a.paused ? a : a.cloneNode(); x.volume = v; x.currentTime = 0; x.play().catch(() => { }); }, Math.max(0, ((land || 0) - peak) * 1000)); };
}
const cue = (k, land) => SFX[k] && SFX[k](land);
/* the picture lands at .5 s (HIT in anim.js, .vfx in art.css) and a beaten boss drops at 2 s */
const IMPACT = .5, FALL = 2;
/* one blow: each weapon's own sound, three at most so a class of teams stays clear, then the blow itself */
const sndStrike = (ws, { crit, fall } = {}) => { [...new Set(ws.map(w => (window.WEAPON_SOUND || {})[w] || W.fx[w]))].slice(0, 3).forEach((k, i) => cue(k, IMPACT + i * .09)); if (crit) cue('crit', IMPACT); if (fall) cue('fall', FALL); };
const sndBoss = (id, { counter, lost } = {}) => { speak(id, 'blow') || voice(id, 'blow', IMPACT) || cue(counter ? 'counter' : 'roar', IMPACT); if (lost) cue('hurt', IMPACT + .12); };
/* the voice of one monster, guardian or boss: its cry when it appears (slower when it falls) and the sound of its blow, which peaks `land` seconds from now.
   content/voices.js holds them: VOICES[id][cry|blow] = [mp3 as base64, seconds to the peak]. It is not in the repository; false = no such voice, the caller plays the general sound */
const heardV = {}, voiceId = id => String(id).replace(/^monster\//, '').replace('/', '-').toLowerCase();
function voice(id, kind, land = 0, rate = 1) {
  const k = voiceId(id), v = ((window.VOICES || {})[k] || {})[kind]; if (!v) return false; const c = SFX.ctx(); if (!c) return true; const at = c.currentTime + Math.max(0, land - v[1] / rate);
  const got = heardV[k + kind] = heardV[k + kind] || c.decodeAudioData(Uint8Array.from(atob(v[0]), x => x.charCodeAt()).buffer);
  got.then(b => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = .9; s.connect(g).connect(c.destination); s.start(Math.max(at, c.currentTime)); }).catch(() => { }); return true;
}
/* ---------- state and saving ---------- */
const heroAt = i => ({ sp: i % 8, c: (i * 5 + (i / 8 | 0)) % 6 });
const newStudent = (name, i) => ({ id: 's' + Date.now().toString(36) + i, name, rec: {}, dmg: 0, mvp: 0, hero: heroAt(i) });
/* Everything that belongs to one class. The class on screen has these keys directly in S; the other classes wait in S.shelf, and S.order lists all ids. */
const freshClass = (name, names) => ({ cls: { name, st: names.map(newStudent) }, weps: {}, arms: {}, beaten: {}, open: {}, run: {}, battle: null, seen: undefined, at: undefined, away: null, squads: null, probed: {}, log: [], use: {}, pack: null, level: null, lv: {}, trip: null, trips: {}, told: false, ended: {}, ways: {}, sess: null, ledger: [], gv: false /* the teacher opens every stage by hand */, round: {}, back: {} /* a difficulty started again: how often, and what it held before */, course: { id: 'k1', name: 'Khoá đang học', start: Date.now() }, past: [], legacy: [], seenSk: [], met: {}, sand: false, last: null, days: [], tune: null, drill: null });
const fresh = () => ({ v: 2, review: {}, mixes: [], show: 'one', attic: [], ts: 0, view: 'title', arg: null, id: 'c1', order: ['c1'], shelf: {}, ...freshClass(W.sample.name, W.sample.students), mute: false, quick: false /* quick teaching, for every class */ });
/* saves from before there were several classes, and heroes that used to follow the place in the list */
const settle = x => { x.id = x.id || 'c1'; x.order = x.order || [x.id]; x.shelf = x.shelf || {}; x.log = x.log || []; x.use = x.use || {}; x.lv = x.lv || {}; x.trips = x.trips || {}; x.ended = x.ended || {}; x.probed = x.probed || {}; x.level = x.level || null; x.review = x.review || {}; x.mixes = x.mixes || []; x.show = x.show || 'one'; x.attic = x.attic || []; { const f = freshClass('', []), full = c => { for (const k in f) if (c[k] === undefined && k !== 'seen' && k !== 'at') c[k] = SAVE.copy(f[k]); }; full(x); Object.values(x.shelf).forEach(full); } SAVE.liftClass(x, Date.now(), LIFT); SAVE.branches(x); x.cls.st.forEach((s, i) => s.hero = s.hero || heroAt(i)); return x; };
let S = fresh(), hist = [], ov = null, fx = null, armed = null, pick = null, frozen = false, prep = null, room = null, look = { boss: 'sau', weapon: 'chimsau', hero: { sp: 0, c: 0 } }, db = null, saveT, toastT, spinT;
/* The save of this version has names of its own; the one from before the upgrade (v1) is only read, see save.js and docs/KHOI-PHUC.md. held: why nothing can be written here */
const KEYS = { old: 'ielts-reading-adventure:v1', now: 'ielts-reading-adventure:v2', copy: 'ielts-reading-adventure:v1:goc' }, KEY = KEYS.now, DOCS = 'saves2/';
const box = { get: k => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) }, TV = /(^#|&)tv\b/.test(location.hash) || (() => { try { return sessionStorage.getItem('reading-tv') === '1'; } catch (e) { return false; } })();
let held = '', heldAsked = false;
const LIFT = { xpOf: s => xpOld(s), weaponOf: b => boss(b).w, xpNow: s => s.xp0 === undefined ? xpOld(s) : s.xp0, rankOf: x => rankOf(x) };
/* called when everything below is defined */
function wake() { try { const x = SAVE.boot(box, KEYS, Date.now(), LIFT); held = x.held || ''; if (x.save) S = settle(x.save); } catch (e) { held = 'Trình duyệt không cho lưu: ' + e.message; } }
/* ---------- one window writes at a time ---------- */
/* the same tab after a reload is the same window; a copied tab is not (it carries the memory of the first one, but it was not reloaded) */
const WIN = (() => { const n = Math.random().toString(36).slice(2, 9); try { const e = performance.getEntriesByType('navigation')[0], was = sessionStorage.getItem('reading-win'), id = was && e && e.type === 'reload' ? was : n; sessionStorage.setItem('reading-win', id); return id; } catch (e) { return n; } })(), LOCK = KEYS.now + ':lock'; let guest = false;
const holder = () => { try { const x = JSON.parse(localStorage.getItem(LOCK)); return x && x.id !== WIN && Date.now() - x.t < 6000 ? x : null; } catch (e) { return null; } };
const hold = () => { try { localStorage.setItem(LOCK, JSON.stringify({ id: WIN, t: Date.now() })); } catch (e) { } };
if (!TV) { guest = holder() ? 'tab' : false; if (!guest) hold(); setInterval(() => { const o = holder(); if (!guest && o) { guest = 'tab'; T.run = false; draw(); } else if (!guest) hold(); else if (guest === 'tab' && !o && !document.hidden) D.takeover(); /* the other window was closed or has crashed: go on here, from the newest save */ }, 2000); addEventListener('pagehide', () => { if (!guest) try { localStorage.removeItem(LOCK); } catch (e) { } }); }
let writing = false, dirty = false, unsaved = false, againT;
/* One document holds 256 KB at most and a full class takes about 80, so in the account every waiting class is a document of its own, saves/c-<class>, and saves/main holds the rest with `parts`, the list of them.
   The classes are written first: saves/main never names one that is not there. `sent` is what the account already has. */
let sent = {}, seenTs = 0;
async function pushAll() {
  /* somebody else wrote since this window last did: stop, and let the teacher choose */
  const there = await db.doc(DOCS + 'main').get(), y = there.exists ? there.data() : null; if (y && y.by && y.by !== WIN && y.ts > seenTs) { guest = true; draw(); return; }
  const shelf = Object.entries(S.shelf).map(([id, c]) => [id, JSON.stringify(c)]), main = JSON.stringify({ ...S, shelf: {}, parts: shelf.map(x => x[0]) }), ts = S.ts;
  for (const [id, json] of shelf) if (sent[id] !== json) { await db.doc(DOCS + 'c-' + id).set({ json, ts }); sent[id] = json; }
  await db.doc(DOCS + 'main').set({ json: main, ts, by: WIN }); seenTs = ts;
  for (const id of Object.keys(sent)) if (!S.order.includes(id) && !S.shelf[id]) { delete sent[id]; db.doc(DOCS + 'c-' + id).delete().catch(() => { }); }
}
/* a save from before this has its classes inside. A class that cannot be read stops the loading, so that nothing is ever saved over it */
async function pullAll(d, x, at = DOCS) {
  const y = JSON.parse(x.json); if (![1, 2].includes(y.v)) return null; const parts = await Promise.all((y.parts || []).map(async id => { const c = await d.doc(at + 'c-' + id).get(); if (!c.exists) throw new Error('class ' + id); return [id, c.data().json]; }));
  parts.forEach(([id, json]) => { if (at === DOCS) sent[id] = json; y.shelf = { ...y.shelf, [id]: JSON.parse(json) }; }); delete y.parts; return y;
}
/* a save that fails, for instance when the classroom loses its connection, is tried again every half minute */
async function push() { if (!db || guest || TV || held) return; if (writing) { dirty = true; return; } writing = true; clearTimeout(againT); try { await pushAll(); unsaved = false; } catch (e) { if (!unsaved) toast('Chưa lưu được vào tài khoản. Tiến độ vẫn được giữ trên máy này.'); unsaved = true; againT = setTimeout(push, 30000); } writing = false; if (dirty) { dirty = false; push(); } }
function save() {
  if (TV || guest) return; S.ts = Date.now(); if (window.CAST) CAST.send();
  if (!held && !SAVE.put(box, KEY, JSON.stringify(S))) { held = 'Bộ nhớ trình duyệt đã đầy, lần ghi vừa rồi không vào được. Bản ghi trước vẫn còn.'; } clearTimeout(saveT); saveT = setTimeout(push, 1200);
}
(async () => {
  if (!window.claude || !claude.use) return;
  if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r)); /* the screens load after this file */
  try {
    const d = await claude.use('db'); if (!d || TV) return; const snap = await d.doc(DOCS + 'main').get();
    if (snap.metadata && snap.metadata.fromCache && !snap.exists) return;
    if (snap.exists) { const x = snap.data(); if (x.ts > S.ts) { const y = await pullAll(d, x); if (y) { S = settle(y); prep = null; hist = []; draw(); } } seenTs = x.ts; }
    else { /* the save from before the upgrade is read once, moved on a copy, checked, and never written */
      const was = await d.doc('saves/main').get(); if (was.exists && was.data().ts > (S.from ? 0 : S.ts) && !(S.from && S.from.ts >= was.data().ts)) { const old = await pullAll(d, was.data(), 'saves/'); if (old && old.v === 1) { const next = SAVE.migrate(old, Date.now(), LIFT), bad = SAVE.reconcile(old, next, LIFT); if (bad.length) { held = 'Đối soát không khớp: ' + bad.join('; '); draw(); return; } next.from.ts = was.data().ts; S = settle(next); prep = null; hist = []; draw(); } } }
    db = d; if (S.ts) push(); syncReads();
  } catch (e) { console.warn(e); toast('Chưa mở được dữ liệu trong tài khoản. Hãy tải lại trang trước khi chơi.'); }
})();
const V = {}; const O = {}; const D = {};
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
/* every lock opens by hand: the first press explains, the second opens */
function twice(key, msg) { if (armed === key) { armed = null; return true; } armed = key; toast(msg + ' Bấm lần nữa để mở bằng tay.'); return false; }
const go = (view, arg = null) => { S.view = view; S.arg = arg; ov = null; pick = null; armed = null; $('#toast').classList.remove('on'); save(); draw(); };
const st = id => S.cls.st.find(x => x.id === id), run = id => { const o = lane().run; return o[id] = o[id] || {}; };
/* where progress is kept: a run made from one reading has its own, S.trips[reading]; otherwise the class's map, S itself */
const lane = () => S.trip ? S.trips[S.trip] = S.trips[S.trip] || { beaten: {}, open: {}, run: {}, arms: {}, marks: {} } : S;
const home = () => S.trip ? { back: 'go:trip:' + S.trip, label: 'Về chặng' } : { back: 'go:map', label: 'Về bản đồ' };
/* The weapon that suits a boss. Side questions unlock it for one fight (S.arms), and nothing opens the fight without it.
   S.weps is only the collection: weapons the class has held at some time. */
/* the road to a boss (learn.js): S.ways[boss] on the difficulty in play. A run made from one reading asks for no road */
const wayOf = id => S.ways[id] = S.ways[id] || { n: {}, br: 4 }, weaponOf = id => boss(id).w, weaponState = id => S.trip ? 'real' : LEARN.weapon(id, S.ways[id] || {}), hasWeapon = id => !!weaponState(id);
const mastered = s => Object.values(s.rec).filter(r => r.ok).length;
const rankOf = n => W.ranks.filter(r => n >= r[1]).pop()[0], nextRank = n => W.ranks.find(r => n < r[1]);
/* every student has a hero of their own; the look follows the rank */
const heroOf = s => s.hero || heroAt(Math.max(0, S.cls.st.indexOf(s)));
/* Experience. A save from before it existed is given what its mastered bosses are worth, and never less than the rank it had (OLD: bosses needed then) */
const OLD = [0, 2, 5, 8, 11, 14, 15], worth = (id, level = 4) => { const b = boss(id); return Math.round((W.xp[b.zone] + (isLord(b) && id !== 'final' ? W.xp.lord : 0)) * (W.xp.level[level] || 1)); };
const seedBest = s => Object.fromEntries(Object.entries(s.rec).filter(x => x[1].ok && boss(x[0])).map(([id, r]) => [id, Math.round(worth(id) * r.right / r.total)]));
const xpOld = s => s.xp ?? Math.max(Object.values(seedBest(s)).reduce((a, x) => a + x, 0), W.ranks[OLD.filter(n => mastered(s) >= n).length - 1][1]), bestOf = s => s.best || seedBest(s);
/* experience = what a student had at the upgrade + every line of the ledgers, those of earlier courses and other classes included */
let xpSum = {}, xpSig = '';
const books = () => [S, ...Object.values(S.shelf)].map(c => c.ledger || []), xpOf = s => { const l = books(), sig = l.map(x => x.length).join() + S.id; if (sig !== xpSig) { xpSig = sig; xpSum = {}; l.forEach(x => x.forEach(e => e.ids.forEach(id => xpSum[id] = (xpSum[id] || 0) + LEARN.gainOf(e, id)))); } return Math.max(0, (s.xp0 ?? xpOld(s)) + (xpSum[s.id] || 0)); };
/* the way to the next rank: how far, and how full the bar is */
const climb = s => { const x = xpOf(s), nx = nextRank(x), lo = W.ranks[rankNo(s)][1]; return { x, nx, left: nx ? nx[1] - x : 0, w: nx ? (x - lo) / (nx[1] - lo) * 100 : 100 }; };
const xpLine = s => { const c = climb(s); return `<p class="xpl"><b>${c.x} XP</b>${c.nx ? `, còn ${c.left} XP để lên rank ${c.nx[0]}` : ', rank cao nhất'}</p><div class="xp"><i style="width:${c.w}%"></i></div>`; };
const rankNo = s => W.ranks.findIndex(r => r[0] === rankOf(xpOf(s))); /* 0 for C to 6 for S: the animals' talents grow with it */
const heroImg = (s, w, cls) => A.hero(heroOf(s), w, rankOf(xpOf(s)), cls), guide = (w, rank = 'C', cls) => A.hero({ sp: 0, c: 0 }, w, rank, cls);
/* where the class stands. S.open: true = opened by the teacher, false = kept locked by the teacher, unset = follows the order.
   A type boss opens once every earlier boss that has a reading is beaten; a lord opens once its zone is cleared. */
const isLord = b => W.lords.includes(b);
/* the difficulty decides which bosses are met; the teacher can still open any of them by hand */
const inPlay = id => RD.inLevel(id, S.level), levelName = () => (RD.LEVELS[S.level] || ['Chọn độ khó'])[0];
const waitsFor = b => (isLord(b) ? (b.id === 'final' ? W.lords.filter(x => x !== b) : W.bosses.filter(x => x.zone === b.zone)) : W.bosses.slice(0, W.bosses.indexOf(b)).filter(x => x.pack)).filter(x => inPlay(x.id) && !S.beaten[x.id]);
/* S.gv: nothing opens by itself, only what the teacher has opened */
const isOpen = id => { const b = boss(id); return S.gv ? !!S.beaten[id] || S.open[id] === true : S.beaten[id] || (S.open[id] ?? !!((b.pack || isLord(b)) && inPlay(id) && !waitsFor(b).length)); };
/* the order of play: the bosses of a zone, then its lord; the final boss comes last */
const ORDER = W.zones.flatMap(z => [...W.bosses.filter(b => b.zone === z.id), ...W.lords.filter(b => b.zone === z.id)]);
const nextBoss = s => ORDER.find(b => b.pack && inPlay(b.id) && isOpen(b.id) && !(s ? (s.rec[b.id] || {}).ok : S.beaten[b.id]));

/* ---------- frame: the same top bar on every screen outside a battle ---------- */
const ICON = { heroes: 'M3 8l4.500 4L12 4l4.500 8L21 8l-2 11H5z', reads: 'M5 3h11l3 3v15H5zM8 9h8M8 13h8M8 17h5', map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15', hall: 'M4 21V9l8-6 8 6v12M9 21v-6a3 3 0 016 0v6M2 21h20', codex: 'M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14', roster: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-7 7-7s7 3 7 7M16 3.5a4 4 0 010 7M18 14.5c2.500.8 4 3.300 4 6.500', on: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.500 6a8 8 0 010 12', off: 'M4 9v6h4l5 4V5L8 9zM16.500 9.500l5 5M21.500 9.500l-5 5', full: 'M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6', back: 'M15 4l-8 8 8 8' };
const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const NAV = [['map', 'go:map', 'Bản đồ'], ['reads', 'go:reads', 'Bài đọc'], ['hall', 'go:hall', 'Sảnh'], ['heroes', 'go:heroes', 'Anh hùng'], ['codex', 'go:codex:boss', 'Bộ sưu tập'], ['roster', 'go:roster', 'Lớp']];
const bar = (title, { back, label = 'Quay lại', extra = '', on } = {}) => { back = back || (on === 'map' ? 'go:title' : 'go:map'); /* there is always a way back */ return `<div class="top${title.length + (extra ? 14 : 0) + (back ? 8 : 0) > 30 ? ' tight' : ''}">${back ? btn(back, icon('back') + label, 'bk') : ''}<h2>${title}</h2>${extra}<nav>${NAV.map(([k, a, t]) => btn(a, icon(k) + `<span>${t}</span>`, k === on ? 'on' : '', `aria-label="${t}" ${k === on ? 'aria-current="page"' : ''}`)).join('')}${btn('mute', icon(S.mute ? 'off' : 'on'), 'sq', `aria-label="${S.mute ? 'Bật tiếng' : 'Tắt tiếng'}"`)}${btn('full', icon('full'), 'sq', 'aria-label="Toàn màn hình"')}</nav></div>`; };
/* ---------- timer: rings at zero, then waits ---------- */
const T = { left: 60, full: 60, run: false, last: 0, off: false };
const setT = s => { T.left = s; T.full = s; T.run = false; T.off = false; frozen = false; paintT(); };
function paintT() {
  document.querySelectorAll('.clock').forEach(e => { const s = Math.max(0, Math.ceil(T.left)); e.textContent = T.off ? '–:––' : `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; e.classList.toggle('zero', !T.off && s === 0); });
  document.querySelectorAll('.dial').forEach(e => e.style.setProperty('--p', T.off ? 0 : Math.min(1, T.left / (T.full || 60))));
  document.querySelectorAll('.pp').forEach(e => e.textContent = T.run ? 'Tạm dừng' : 'Chạy giờ'); $('#stage').classList.toggle('paused', frozen); $('#stage').classList.toggle('timeup', !T.off && T.left <= 0); $('#stage').classList.toggle('think', S.view === 'battle' && !!S.battle && !!S.battle.cfg && S.battle.phase === 'ask' && !T.off && T.left > S.battle.cfg.secs - S.battle.cfg.think); if (window.CAST) CAST.clock();
}
setInterval(() => { if (!T.run) return; const n = performance.now(); T.left -= (n - T.last) / 1000; T.last = n; if (T.left <= 0) { T.left = 0; T.run = false; SFX.bell(); } paintT(); }, 200);
/* after[view] runs once the screen is on the page. A new screen opens from the point that was pressed. */
const after = {}; let shown = '', introSeen = null;
function draw() {
  if (window.CAST) CAST.send(fx);
  if (S.battle && (S.battle.v !== 3 || S.battle.mode === 'solo')) { S.battle = null; hist = []; } /* fights saved under the older rules */
  if (S.battle) { S.battle.rec.forEach(r => r.power = r.power || []); settled(S.battle); }
  if (['battle', 'cheer', 'result', 'recap', 'probe'].includes(S.view) && !S.battle || !V[S.view]) { S.view = 'map'; S.arg = null; }
  S.trip = S.view === 'trip' ? S.arg : ['battle', 'cheer', 'result', 'recap', 'probe'].includes(S.view) ? S.battle.trip || null : S.view === 'prep' && READS[S.trip] && !READS[S.trip].gone ? S.trip : null;
  if (['lesson', 'route', 'book', 'unlock', 'tent'].includes(S.view) && !boss(split2(S.arg)[0])) { S.view = 'map'; S.arg = null; } if (S.view === 'room') room = room || { n: 0 }; if (S.view === 'prep' && !(prep && prep.gate) && !hasWeapon(S.arg)) S.view = 'route'; if (S.view === 'prep' && !prep) openPrep();
  if (S.view === 'codex' && !['boss', 'bonus', 'hero'].includes(S.arg)) S.arg = 'boss'; if (S.view === 'academy') S.view = 'armory'; if (S.view === 'map' && S.arg && !st(S.arg)) S.arg = null; if (S.view === 'heroes' && S.arg && !st(S.arg)) S.arg = null; if (S.view === 'student' && !st(S.arg)) { S.view = 'roster'; S.arg = null; }
  const at = document.activeElement, was = at && at.matches(':focus-visible') && at.dataset.a; /* a redraw keeps the place of somebody who works by keyboard */
  $('#view').innerHTML = V[S.view](S.arg); $('#ov').innerHTML = ov ? `<div class="over"><div class="panel" role="dialog" aria-modal="true">${O[ov.t]()}</div></div>` : ''; if (guest || held && !heldAsked) $('#ov').innerHTML = guest ? guestBox() : heldBox();
  const pop = !!$('#ov').firstChild; $('#view').inert = $('#ctl').inert = pop; /* a pop-up holds the keyboard */
  const c = $('#ctl'), on = S.view === 'battle' && !unmet(); c.hidden = !on; c.style.display = on ? '' : 'none';
  if (on) { const b = S.battle; c.innerHTML = btn('jump:' + (b.i - 1), 'Xem câu trước', '', b.i ? '' : 'disabled') + btn('jump:' + (b.i + 1), 'Xem câu sau', '', b.i < b.rec.length - 1 ? '' : 'disabled') + btn('skip', b.rec[b.i].skip ? 'Tính lại câu này' : 'Bỏ qua câu') + '<span class="sp"></span>' + btn('pp', '', 'pp') + '<span class="clock"></span>' + btn('add:30', '+30 giây') + btn('add:60', '+1 phút') + btn('toff', 'Bỏ giờ') + '<span class="sp"></span>' + btn('explain', 'Dừng để giảng', 'gold') + btn('undo', 'Hoàn tác', '', hist.length ? '' : 'disabled') + btn('rest', 'Lưu và nghỉ') + btn('mute', icon(S.mute ? 'off' : 'on'), 'sq', `aria-label="${S.mute ? 'Bật tiếng' : 'Tắt tiếng'}"`); }
  fx = null; ANIM.mount($('#view')); paintT(); if (after[S.view]) after[S.view](); if (window.THEME) THEME();
  if (was && document.activeElement === document.body) { const e = document.querySelector(`[data-a="${was}"]:not([disabled])`); if (e) e.focus(); }
  const now = S.view + ':' + S.arg, v = $('#view'); if (now !== shown) { if (shown) { v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); } shown = now; }
}
const enter = (view, id) => { if (view === 'map' && !S.level) view = 'level'; /* the difficulty comes first */ if (view === 'room') room = { n: 0 }; if (view === 'prep') prep = null;
  go(view, id); };

/* two windows on the same data: only one writes */
const guestBox = () => `<div class="over"><div class="panel" role="dialog" aria-modal="true"><h2>Game đang mở ở cửa sổ khác</h2><p>Cửa sổ này tạm dừng để không ghi đè kết quả.</p><div class="row">${btn('betv', 'Dùng làm màn TV')}${btn('takeover', 'Dùng cửa sổ này', 'go')}</div></div></div>`;
const heldBox = () => `<div class="over"><div class="panel" role="dialog" aria-modal="true"><h2>Chưa lưu được dữ liệu</h2><p>${esc(held)}</p><p>Bản lưu cũ vẫn nguyên. Hãy tải bản sao lưu về máy trước khi chơi tiếp.</p><div class="row">${btn('heldgo', 'Chơi tiếp, chưa lưu')}${btn('retry', 'Thử lưu lại')}${btn('backup', 'Tải bản sao lưu', 'go')}</div></div></div>`;
/* teacher actions */
Object.assign(D, {
  betv() { try { sessionStorage.setItem('reading-tv', '1'); location.reload(); } catch (e) { toast('Trình duyệt không cho mở màn TV ở đây.'); } }, /* this tab only; a new tab is an ordinary window again */
  async takeover() { guest = false; hold(); try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.v === 2 && x.ts > S.ts) { S = settle(x); hist = []; prep = null; } } catch (e) { } if (db) try { const y = (await db.doc(DOCS + 'main').get()).data(); if (y) { if (y.ts > S.ts) { const z = await pullAll(db, y); if (z) S = settle(z); } seenTs = y.ts; } } catch (e) { toast('Chưa đọc được dữ liệu trong tài khoản.'); } draw(); },
  heldgo() { heldAsked = true; draw(); },
  retry() { held = ''; save(); heldAsked = false; draw(); if (!held) toast('Đã lưu lại được.'); },
  go: (v, id) => enter(v, id || null),
  mute() { S.mute = !S.mute; save(); draw(); },
  full() { const e = document.documentElement; try { document.fullscreenElement ? document.exitFullscreen() : e.requestFullscreen().catch(() => toast('Trình duyệt không cho phóng to ở đây. Bấm F11.')); } catch (x) { toast('Trình duyệt không cho phóng to ở đây. Bấm F11.'); } },
  pp() { T.off = false; T.run = !T.run; if (T.run && T.left <= 0) { T.run = false; return toast('Hết giờ. Bấm +30 giây hoặc +1 phút để thêm.'); } T.last = performance.now(); frozen = !T.run && S.view === 'battle'; paintT(); },
  add(s) { T.off = false; T.left += +s; T.full = Math.max(T.full, T.left); T.last = performance.now(); paintT(); },
  toff() { T.run = false; T.off = true; frozen = false; paintT(); },
  close() { clearInterval(spinT); ov = null; armed = null; draw(); }
});
wake();
