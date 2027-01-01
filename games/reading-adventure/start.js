/* Clicks, keys, fitting the stage to the screen. Loaded last. */
document.addEventListener('click', e => { const q = $('#stage').getBoundingClientRect(); $('#view').style.setProperty('--ox', (e.clientX - q.left) / q.width * 100 + '%'); $('#view').style.setProperty('--oy', (e.clientY - q.top) / q.height * 100 + '%'); if (TV) return; const t = e.target.closest('[data-a]'); if (!t || t.disabled) return; const [k, ...a] = t.dataset.a.split(':'); if (!D[k]) return; if (!['strike', 'start', 'reveal', 'ans', 'side', 'nextside', 'who', 'power', 'late', 'final', 'open', 'jump', 'next', 'finish', 'travel', 'head', 'lk', 'llock', 'ldone', 'lmark', 'lopen', 'gate', 'rise', 'wall', 'lgroup', 'xpgive', 'dopen'].includes(k)) SFX.tap(); D[k](...a); });
document.addEventListener('input', e => { if (e.target.dataset.les) { const { r } = foeNow(); if (r && !r.lock) { r.pick = e.target.value.trim(); save(); const b = $('[data-a="llock"]'); if (b) b.disabled = !r.pick; } return; } const k = e.target.dataset.ans; if (k !== undefined) D.typed(k, e.target.value); });
document.addEventListener('keydown', e => {
  /* Enter goes to the next team's answer; the teacher opens the answer with the button */
  if (e.key === 'Enter' && e.target.classList.contains('ansin')) { const a = [...document.querySelectorAll('.ansin')], n = a[a.indexOf(e.target) + 1]; return n ? n.focus() : e.target.blur(); }
  if (e.key === 'Escape' && e.target.closest('input,textarea,select')) return e.target.blur(); if (e.target.closest('input,textarea') || e.ctrlKey || e.metaKey) return; if (TV) return; const k = e.key.toLowerCase(); if (k === ' ' && e.target.matches('button:focus-visible')) return;
  if (k === 'escape' && ov) return D.close(); if (k === 'escape' && S.view === 'map') return D.wide(); if (!ov && k === 'f') return D.full(); if (!ov && k === 'm' && S.view !== 'battle') return D.go('map'); if (S.view === 'story' && !ov && [' ', 'arrowright', 'arrowleft'].includes(k)) { e.preventDefault(); return D.leaf(k === 'arrowleft' ? -1 : 1); } if (S.view !== 'battle' || ov) return;
  /* Enter is the red button of the fight, one step for each press: a key held down never runs past the pause before an answer is opened */
  if (k === 'enter') { const g = document.querySelector('.acts .go'); if (e.target.closest('button') || !g || g.disabled) return; e.preventDefault(); return e.repeat ? undefined : g.click(); }
  const m = { ' ': 'pp', arrowleft: 'L', arrowright: 'R', g: 'explain', z: 'undo' }[k]; if (!m) return; e.preventDefault();
  m === 'L' ? D.jump(S.battle.i - 1) : m === 'R' ? D.jump(S.battle.i + 1) : D[m]();
});
/* innerWidth grows with the 1280 px stage on a phone, the page itself does not */
function fit() { const p = document.documentElement, k = Math.min(p.clientWidth / 1280, p.clientHeight / 720); $('#stage').style.transform = `scale(${k}) translate(-50%,-50%)`; }
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 300));
fit();
TV ? CAST.boot() : draw();
