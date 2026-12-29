/* The moment a weapon is won: its pieces fly together and it awakens. The road that leads here is screens/route.js.
   Also here: a question of a training room, and the short lesson on how a kind of question is done ("Xem cách làm"). */
function quiz(q, o, art, dead) {
  const done = o.pick === q.a || dead;
  return `<div class="quiz"><div class="foe ${done ? 'dead' : ''}">${art}</div><div class="q">${q.src ? `<div class="eg">${esc(q.src)}</div>` : ''}<p>${esc(q.q)}</p><div class="opts">${q.o.map((x, i) => btn('ans:' + i, `${ALPHA[i]}. ${esc(x)}`, done && i === q.a ? 'ok' : (o.bad || []).includes(i) ? 'no' : '')).join('')}</div>${done ? `<p class="why">${esc(q.why)}</p>` : ''}</div></div>`;
}
/* sounds that follow a picture sequence; leaving the screen or skipping stops the rest */
let cineT = []; const hush = () => { cineT.forEach(clearTimeout); cineT = []; }, score = list => { hush(); cineT = list.map(([at, k]) => setTimeout(() => cue(k), at * 1000)); };
const embers = n => `<div class="embers">${Array.from({ length: n }, (_, i) => `<i style="--x:${(i * 61) % 100};--d:${(i * 37) % 23 / 10}s;--s:${4 + (i * 7) % 7}px;--w:${(i * 29) % 120 - 60}px"></i>`).join('')}</div>`;
const plate = (k, id) => A.has('intro/' + k) ? `<div class="scene" style="background-image:url(${A.url('intro/' + k)})"></div>` : scene(id);
const planOf = id => CURR.of(id).filter(r => !((S.ways[id] || {}).off || []).includes(r)).map(r => CURR.routes[r]);
const weaponVi = id => planOf(id).map(r => r.weapon).join(' và ') || W.weapons[weaponOf(id)].name;
Object.assign(V, {
  unlock(id) {
    if (!hasWeapon(id)) return V.route(id); const w = W.weapons[weaponOf(id)], f = fx || {};
    return `<div class="cine ${f.awake ? 'awake' : 'still'}"><div class="frame"><div class="plate shrine">${plate('shrine', id)}</div><div class="rays"></div><div class="shock"></div>${embers(34)}
      <div class="wake">${A.weapon(weaponOf(id))}<span class="lk a">${A.lock}</span><span class="lk b">${A.lock}</span></div>${A.vfx('recharge', 'burst')}<div class="title2"><h2>${weaponVi(id)}</h2><p>${w.skill}</p><p class="pw">Chiêu một lần mỗi trận: ${w.power}</p></div><div class="flash"></div></div>
      <div class="cfoot">${btn('go:book:' + id, 'Mở sổ chiến lược')}${btn('go:route:' + id, 'Về đường đi')}${btn('face:' + id, 'Đi gặp boss', 'go')}</div></div>`;
  },
  tent(id) {
    const p = stockOf(id), n = room ? room.n : 0; if (!p.tent) return V.route(id); const s = p.tent.steps;
    return `${A.scene('hall')}${bar(boss(id).type, { back: 'go:route:' + id, label: 'Về đường đi' })}<div class="teach"><div class="steps">${s.map((t, i) => btn('tstep:' + i, `${i + 1}. ${t.h}`, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><p>${s[n].t}</p><div class="eg">${fmt(p.tent.eg, n + 1)}</div><div class="eg">${fmt(p.tent.src, n + 1)}</div></div></div><div class="foot">${btn('tstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${n === s.length - 1 ? btn('go:route:' + id, 'Vào đường đi', 'go') : btn('tstep:' + (n + 1), 'Bước tiếp', 'go')}</div>`;
  }
});
Object.assign(D, {
  tstep(n) { room = { n: Math.max(0, +n) }; draw(); },
  /* a question in a training room of the hall */
  ans(i) { i = +i; const r = W.rooms.find(x => x.id === S.arg), q = r.quiz[room.n - r.teach.length], o = room; if (o.pick === q.a) return; if (i === q.a) { o.pick = i; SFX.ding(); } else { o.bad = [...(o.bad || []), i]; SFX.no(); } draw(); },
  /* the fight itself needs a reading; the road does not */
  face(id) { if (!hasWeapon(id)) return enter('route', id); enter('prep', id); }
});
function awaken(id) { S.weps[weaponOf(id)] = true; fx = { awake: 1 }; go('unlock', id); score([[.1, 'earth'], [.9, 'earth'], [1.65, 'crit'], [1.7, 'chest'], [1.9, 'unlock'], [2.5, 'win']]); }
