/* a boss speaks one of its lines (content/lines.js) with the words in a bubble. One line at a time: false = it has none, or is still talking, and the caller plays the usual sound.
   A line in content/voices.js: [mp3, loudest point, seconds, where the last stressed words begin, loudness of every 0.05 s from 0 to 9]. The blow is timed to those last words, the mouth follows the loudness.
   The bubble lies on the stage, outside the screen that is redrawn; leaving the fight cuts the line short. */
let talking = null, ached = '', mouth = null, winding = false; const turnOf = {};
function quietLine() { if (!talking) return; const t = talking; talking = null; clearTimeout(t.timer); clearTimeout(t.show); t.stop = true; if (t.src) try { t.src.stop(); } catch (e) { } bubble(''); }
function bubble(text) { const e = $('.line'); if (e) e.remove(); if (text) $('#stage').insertAdjacentHTML('beforeend', `<div class="line">${esc(text)}</div>`); else mouth = null; if (!TV && !text) CAST.line({ text }); }
/* the words begin: bubble and mouth, in the TV window at the same moment */
function sayOn(s) { bubble(s.text); mouth = { id: s.id, env: s.env, t: performance.now() }; if (!TV) CAST.line({ say: s }); }
window.mouthOf = id => { if (!mouth || voiceId(id) !== mouth.id) return -1; const i = Math.floor((performance.now() - mouth.t) / 50); return i < mouth.env.length ? mouth.env[i] / 9 : -1; };
const nextLine = (id, when, free) => { const k = voiceId(id), l = (window.LINES || {})[k], keys = l && l[when], V = (window.VOICES || {})[k]; if (!keys || !keys.length || !V || !free && talking || TV) return null; const key = keys[((turnOf[k + when] ?? -1) + 1) % keys.length]; return V[key] ? { k, key, v: V[key], text: l.text[key] } : null; };
const nextLine2 = (id, when) => nextLine(id, when, true);
/* seconds from the first word to the blow */
const strikeAt = id => { const n = nextLine(id, 'blow'); return n ? n.v[3] : 0; };
function speak(id, when, land = 0) {
  const n = nextLine(id, when); if (!n) return false; turnOf[n.k + when] = (turnOf[n.k + when] ?? -1) + 1;
  const { k, key, v, text } = n, t = talking = {}, c = SFX.ctx(), on = () => { if (!t.stop) sayOn({ id: k, text, env: v[4] }); };
  /* sound, words and mouth start together, also when the recording takes a moment to unpack */
  const due = performance.now() + land * 1000, begin = f => { t.show = setTimeout(() => { if (t.stop) return; f && f(); on(); t.timer = setTimeout(quietLine, (v[2] + .5) * 1000); }, Math.max(0, due - performance.now())); };
  if (!c) begin(); else (heardV[k + key] = heardV[k + key] || c.decodeAudioData(Uint8Array.from(atob(v[0]), x => x.charCodeAt()).buffer)).then(b => begin(() => { const s = t.src = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 1; s.connect(g).connect(c.destination); s.start(); })).catch(() => begin());
  return true;
}
/* it says its line first and strikes on the last words: the blow lands .85 s after the turn is shown (runShow). still(): the turn is still due */
function windup(f, still) {
  if (winding || !nextLine(foeId(), 'blow')) return false; const wait = strikeAt(foeId()) - .85; speak(foeId(), 'blow', Math.max(0, -wait)); if (wait <= 0) return false; winding = true;
  setTimeout(() => { winding = false; if (S.view === 'battle' && still()) f(); }, wait * 1000); return true;
}
/* hit by a right answer: it speaks once in a question, unless it is about to strike in this same question; then the line is kept for the blow */
const ouch = () => { const { b, d } = cur(), now = b.id + '.' + b.i; if (ached === now) return; ached = now; const x = d.per[b.i] || {}, l = Array.isArray(x) ? x : Object.values(x.who || {}); if (!d.pending && !l.some(y => y.def === 'counter')) speak(foeId(), 'hurt'); };
/* it goes down: whatever it was saying stops */
const downLine = () => { if (!nextLine2(foeId(), 'fall')) return false; quietLine(); return speak(foeId(), 'fall', .95); };
/* the answer is FALSE and a team took TRUE, or NO and YES. With a TV of its own the game knows what each team chose; on one screen the teacher presses "Chọn True" instead of "Sai" */
const LURE = { FALSE: 'TRUE', NO: 'YES' }, lureOf = q => nextLine2(foeId(), 'tricked') ? LURE[q.a] : undefined;
let fooled = '';
function trickLine() { const { b, q, r } = cur(), l = lureOf(q), now = b.id + '.' + b.i; if (!l || fooled === now || !b.teams.some((_, k) => howOf(r, k) === 'ans' && r.ans[k] === l)) return; fooled = now; quietLine(); speak(foeId(), 'tricked', .15); }
{ const d0 = draw; draw = (...a) => { const r = d0(...a); if (talking && S.view !== 'battle') quietLine(); return r; }; }
