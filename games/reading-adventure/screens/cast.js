/* The TV window: index.html#tv shows what the class may see and nothing else. It never saves, never plays sound and takes no presses.
   The teacher's window sends a filtered copy after every change; a TV that opens late asks for the last one ("hello").
   Kept out of the copy: answers typed before they are opened, screens that belong to the teacher, pop-ups with choices or notes. */
window.CAST = (() => {
  const NAME = 'ielts-reading-adventure:tv', chan = window.BroadcastChannel ? new BroadcastChannel(NAME) : null; let win = null, last = null, due = false, moved = null, seen = 0;
  const SHOWN = ['map', 'route', 'lesson', 'battle', 'cheer', 'result', 'recap', 'story', 'book', 'armory', 'wiki', 'mon', 'hall', 'academy', 'room', 'drill', 'unlock', 'trip', 'heroes', 'level'], POPS = ['spin', 'explain'];
  const post = m => { if (chan) chan.postMessage(m); else if (win && !win.closed) win.postMessage(m, '*'); };
  /* what the class may see of the state */
  function filter() {
    const s = JSON.parse(JSON.stringify({ ...S, shelf: {}, back: {}, attic: [], past: [], legacy: [], seenSk: [], log: S.log.slice(0, 3) })); s.ledger.forEach(e => delete e.why);
    s.cls.st.forEach(x => { delete x.note; delete x.tests; delete x.legacy; delete x.memo; });
    if (s.battle) s.battle.rec.forEach((r, i) => { if (i !== s.battle.i || !['mark', 'hit'].includes(s.battle.phase)) { if (!r.done) { r.lk = Object.fromEntries(s.battle.teams.map((_, k) => [k, teamIn(S.battle.rec[i], k)])); r.ans = s.battle.teams.map(() => ''); } } });
    const hide = r => { if (!r.lock) delete r.pick; ['a', 'b'].forEach(p => delete r[p]); };
    for (const w of Object.values(s.ways)) for (const n of Object.values(w.n || {})) if (n.run) hide(n.run); if (s.drill) hide(s.drill.cur);
    return s;
  }
  const clock = () => ({ left: T.left, full: T.full, run: T.run, off: T.off, frozen });
  function flush() {
    due = false; if (!alive()) { moved = null; return; } const ok = SHOWN.includes(S.view); if (!ok && last && last.wait) { moved = null; return; }
    last = { k: 'show', at: Date.now(), t: clock(), ...(ok ? { s: filter(), fx: moved, ov: ov && POPS.includes(ov.t) ? JSON.parse(JSON.stringify(ov)) : null, ui: { room, look, pickN, leaf, opened, stage, open: mon.open, ex: mon.i, arS } } : { wait: true }) };
    const own = S.battle && ok && packOf(S.battle.boss).own || S.trip; if (own && READS[own]) last.read = READS[own]; post(last); moved = null;
  }
  /* several changes in one press become one message */
  function send(f) { if (TV) return; if (f) moved = JSON.parse(JSON.stringify(f)); if (!due) { due = true; Promise.resolve().then(flush); } }
  const alive = () => !!(win && !win.closed) || Date.now() - seen < 9000;
  function heard(m) {
    if (!m || !m.k) return;
    if (!TV) { if (m.k === 'hello') { const was = alive(); seen = Date.now(); last = null; send(); if (!was) { S.show = 'two'; if (ov && ov.t === 'tvhow') ov = null; save(); draw(); toast('Màn TV đã nối.'); } } if (m.k === 'here') { const was = alive(); seen = Date.now(); if (!was) { last = null; send(); } } return; }
    if (m.k === 'clock') return tick(m.t); if (m.k === 'line') return m.say ? sayOn(m.say) : bubble(m.text); if (m.k !== 'show') return; seen = Date.now();
    tick(m.t, true); if (m.wait) { $('#view').innerHTML = wait('Thầy cô đang chuẩn bị'); $('#ov').innerHTML = ''; ov = null; S.view = 'none'; shown = 'none'; return; }
    if (m.read) READS[m.read.id] = m.read; const mute = true; S = { ...fresh(), ...m.s, mute }; ov = m.ov; fx = m.fx; room = m.ui.room; look = m.ui.look; pickN = m.ui.pickN; leaf = m.ui.leaf; opened = m.ui.opened; stage = m.ui.stage; mon.open = m.ui.open; mon.i = m.ui.ex || 0; mon.at = S.arg; mon.tab = 'learn'; arS = m.ui.arS; prep = null; draw(); clean(); tick(m.t, true);
  }
  const tick = (t, quiet) => { T.left = t.left; T.full = t.full; T.off = t.off; T.run = false; frozen = t.frozen; quiet || paintT(); };
  const wait = say => `${A.has('scene/title') ? A.scene('title') : ''}<div class="title"><h1>IELTS Reading Adventure</h1><p>${say}</p></div>`;
  /* the parts of a shared screen that only serve the teacher leave the page, they are not merely hidden */
  const clean = () => { document.querySelectorAll('.tonly,.adm,.foot,.acts,.mn,#ctl>*,.top nav,.top .bk,.keyn,.row button,.zoom button,button.go,button.gold,button.mini,.mb button:not(.on),.lclock button').forEach(e => e.remove()); document.querySelectorAll('button,input,select,textarea').forEach(e => { e.tabIndex = -1; }); };
  if (chan) chan.onmessage = e => heard(e.data); addEventListener('message', e => { if (e.source === win || TV && e.source === opener) heard(e.data); });
  return {
    send, alive, clean, filter,
    line: m => { if (alive()) post({ k: 'line', ...m }); },
    clock: () => { if (!TV && alive()) post({ k: 'clock', t: clock() }); },
    open() { win = window.open(location.href.split('#')[0] + '#tv', 'reading-tv', 'width=1280,height=720'); seen = 0; last = null; if (!win) { ov = { t: 'tvhow' }; return draw(); } setTimeout(() => { if (!seen && !ov) { ov = { t: 'tvhow' }; draw(); } }, 7000); /* a blocked or empty window: say how to do it by hand */ S.show = 'two'; save(); draw(); toast('Kéo cửa sổ mới sang TV, rồi phóng to.'); },
    boot() { document.body.classList.add('tv'); S.mute = true; $('#view').innerHTML = wait('Đang chờ máy của thầy cô'); const say = k => chan ? chan.postMessage({ k }) : opener && opener.postMessage({ k }, '*'); say('hello'); setInterval(() => say('here'), 3000); }
  };
})();
Object.assign(D, {
  tvopen() { CAST.open(); },
  showmode(m) { if (m === 'two' && !CAST.alive()) return CAST.open(); S.show = m; save(); draw(); }
});
O.tvhow = () => `<h2>Mở màn TV</h2><p class="big2">1. Mở lại đường link của game ở một cửa sổ mới, trên cùng máy này.</p><p class="big2">2. Ở cửa sổ đó, bấm <b>Dùng làm màn TV</b>, rồi kéo sang TV.</p><p>Khi hai cửa sổ nối được với nhau, ở đây sẽ báo “Màn TV đã nối”.</p><div class="row">${btn('close', 'Đã hiểu', 'go')}</div>`;
/* one screen or two: said wherever a class is prepared */
/* how a passage is shown before the answer: the paragraph is given, or the class finds the place in the whole reading. The same for every question of a fight, on the TV as well */
const scopeBtns = () => [['guide', 'Chỉ sẵn đoạn'], ['self', 'Tự tìm đoạn']].map(([k, t]) => btn('scope:' + k, t, (S.scope || 'guide') === k ? 'on' : '', `aria-pressed="${(S.scope || 'guide') === k}"`)).join(''), scopePick = () => `<div class="showp">${scopeBtns()}</div>`;
const showPick = () => `<div class="showp">${btn('showmode:one', 'Một màn hình', S.show === 'one' ? 'on' : '', `aria-pressed="${S.show === 'one'}"`)}${btn('showmode:two', 'Có TV riêng', S.show === 'two' ? 'on' : '', `aria-pressed="${S.show === 'two'}"`)}${S.show === 'two' && !CAST.alive() ? btn('tvopen', 'Mở lại màn TV', 'gold') : ''}</div>`;
