/* a boss speaks one of its lines (content/lines.js) with the words in a bubble. One line at a time: false = it has none, or is still talking, and the caller plays the usual sound.
   The bubble lies on the stage, outside the screen that is redrawn; leaving the fight cuts the line short. */
let talking = null; let ached = ''; const turnOf = {};
function quietLine() { if (!talking) return; const t = talking; talking = null; clearTimeout(t.timer); clearTimeout(t.show); t.stop = true; if (t.src) try { t.src.stop(); } catch (e) { } bubble(''); }
/* the TV window shows the same bubble at the same moment */
function bubble(text) { const e = $('.line'); if (e) e.remove(); if (text) $('#stage').insertAdjacentHTML('beforeend', `<div class="line">${esc(text)}</div>`); if (!TV) CAST.line(text); }
function speak(id, when, land = 0) {
  const k = voiceId(id), l = (window.LINES || {})[k], keys = l && l[when], V = (window.VOICES || {})[k]; if (!keys || !keys.length || !V || talking || TV) return false;
  const n = turnOf[k + when] = (turnOf[k + when] ?? -1) + 1, key = keys[n % keys.length], v = V[key]; if (!v) return false;
  const t = talking = {}, text = l.text[key], c = SFX.ctx();
  if (c) { const at = c.currentTime + land; (heardV[k + key] = heardV[k + key] || c.decodeAudioData(Uint8Array.from(atob(v[0]), x => x.charCodeAt()).buffer)).then(b => { if (t.stop) return; const s = t.src = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 1; s.connect(g).connect(c.destination); s.start(Math.max(at, c.currentTime)); }).catch(() => { }); }
  if (text) t.show = setTimeout(() => bubble(text), land * 1000);
  t.timer = setTimeout(quietLine, (land + v[2] + .4) * 1000); return true;
}
/* hit by a right answer: it speaks once in a question, unless it is about to strike in this same question; then the line is kept for the blow */
const ouch = () => { const { b, d } = cur(), now = b.id + '.' + b.i; if (ached === now) return; ached = now; const x = d.per[b.i] || {}, l = Array.isArray(x) ? x : Object.values(x.who || {}); if (!d.pending && !l.some(y => y.def === 'counter')) speak(foeId(), 'hurt', .1); };
{ const d0 = draw; draw = (...a) => { const r = d0(...a); if (talking && S.view !== 'battle') quietLine(); return r; }; }
