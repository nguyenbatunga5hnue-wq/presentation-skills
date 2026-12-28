/* Clicks, keys, fitting the stage to the screen. Loaded last. */
document.addEventListener('click', e => { const q = $('#stage').getBoundingClientRect(); $('#view').style.setProperty('--ox', (e.clientX - q.left) / q.width * 100 + '%'); $('#view').style.setProperty('--oy', (e.clientY - q.top) / q.height * 100 + '%'); const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; const [k, ...a] = t.dataset.a.split(':'); if (!D[k]) return; if (!['strike', 'start', 'reveal', 'ans', 'openchest', 'who', 'shield', 'counter', 'late', 'final', 'open', 'jump', 'next', 'take', 'finish', 'travel'].includes(k)) SFX.tap(); D[k](...a); });
document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea') || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase();
  if (k === 'escape' && ov) return D.close(); if (k === 'escape' && S.view === 'map') return D.wide(); if (!ov && k === 'f') return D.full(); if (!ov && k === 'm' && S.view !== 'battle') return D.go('map'); if (S.view !== 'battle' || ov) return;
  const m = { ' ': 'pp', arrowleft: 'L', arrowright: 'R', g: 'explain', z: 'undo' }[k]; if (!m) return; e.preventDefault();
  m === 'L' ? D.jump(S.battle.i - 1) : m === 'R' ? D.jump(S.battle.i + 1) : D[m]();
});
function fit() { const k = Math.min(innerWidth / 1280, innerHeight / 720); $('#stage').style.transform = `scale(${k}) translate(-50%,-50%)`; }
addEventListener('resize', fit);
fit();
draw();
