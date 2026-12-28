/* Before a boss: the weapon that suits it is introduced, then four small monsters guard it, one side question each.
   A right answer kills the monster; a wrong one leaves it standing, and it comes back with another question. When all four are gone the weapon awakens.
   Every fight asks again: the weapon is put away when the class leaves the fight.
   S.run[id] = { seen: how often each question was asked, quest: { foes: [{ q: question number, down }], n: the monster in front, pick: the answer chosen } } */
const ASK = 4;
function quiz(q, o, art, dead) {
  const done = o.pick === q.a || dead;
  return `<div class="quiz"><div class="foe ${done ? 'dead' : ''}">${art}</div><div class="q">${q.src ? `<div class="eg">${esc(q.src)}</div>` : ''}<p>${esc(q.q)}</p><div class="opts">${q.o.map((x, i) => btn('ans:' + i, `${ALPHA[i]}. ${esc(x)}`, done && i === q.a ? 'ok' : (o.bad || []).includes(i) ? 'no' : '')).join('')}</div>${done ? `<p class="why">${esc(q.why)}</p>` : ''}</div></div>`;
}
/* the question asked least often so far, at random among equals */
const fresher = (id, not) => { const u = run(id), seen = u.seen = u.seen || {}, all = packOf(id).quests.map((q, i) => i).filter(i => !not.includes(i)), low = Math.min(...all.map(i => seen[i] || 0)), pool = all.filter(i => (seen[i] || 0) === low), q = pool[Math.random() * pool.length | 0]; seen[q] = (seen[q] || 0) + 1; return q; };
const newQuest = id => { const foes = []; while (foes.length < Math.min(ASK, packOf(id).quests.length)) foes.push({ q: fresher(id, foes.map(x => x.q)), down: false }); return run(id).quest = { foes, n: 0 }; };
const questOf = id => { const z = run(id).quest; return z && z.foes ? z : null; };
/* sounds that follow a picture sequence; leaving the screen or skipping stops the rest */
let cineT = []; const hush = () => { cineT.forEach(clearTimeout); cineT = []; }, score = list => { hush(); cineT = list.map(([at, k]) => setTimeout(() => cue(k), at * 1000)); };
const embers = n => `<div class="embers">${Array.from({ length: n }, (_, i) => `<i style="--x:${(i * 61) % 100};--d:${(i * 37) % 23 / 10}s;--s:${4 + (i * 7) % 7}px;--w:${(i * 29) % 120 - 60}px"></i>`).join('')}</div>`;
const plate = (k, id) => A.has('intro/' + k) ? `<div class="scene" style="background-image:url(${A.url('intro/' + k)})"></div>` : scene(id);

/* screens */
Object.assign(V, {
  unlock(id) {
    const b = boss(id), p = packOf(id), k = p.predator, w = W.weapons[k], z = questOf(id), f = fx || {}, top = bar('Mở khoá vũ khí', { back: 'go:map', label: 'Về bản đồ' }), learn = btn('go:tent:' + id, 'Xem lại cách làm');
    if (hasWeapon(id)) return `<div class="cine ${f.awake ? 'awake' : 'still'}"><div class="frame"><div class="plate shrine">${plate('shrine', id)}</div><div class="rays"></div><div class="shock"></div>${embers(34)}
      <div class="wake">${A.weapon(k)}<span class="lk a">${A.lock}</span><span class="lk b">${A.lock}</span></div>${A.vfx('recharge', 'burst')}<div class="title2"><h2>${w.name}</h2><p>${w.skill}</p><p class="pw">Chiêu một lần mỗi trận: ${w.power}</p></div><div class="flash"></div></div>
      <div class="cfoot">${btn('quest:again', 'Làm lại câu hỏi phụ')}${btn('go:prep:' + id, 'Trang bị, đi gặp boss', 'go')}</div></div>`;
    if (!z) return `<div class="cine intro ${introSeen === id ? 'still' : ''}"><div class="frame"><div class="plate p1">${scene(id)}<div class="loom">${A.boss(id, 470)}</div></div><div class="plate p2">${plate(k, id)}</div><div class="swoop">${A.has('predator/' + k) ? A.diver(k) : A.weapon(k)}</div>
      <p class="cap c1">${w.lore[0]}</p><p class="cap c2">${w.lore[1]}</p><div class="rays"></div>${embers(20)}<div class="wake">${A.weapon(k)}<span class="lk">${A.lock}</span></div><div class="flash"></div>
      <div class="title2"><h2>${w.name}</h2><p>${w.skill}</p><p class="pw">Chiêu một lần mỗi trận: ${w.power}</p><p class="guard">Bốn con quái đang canh giữ vũ khí này. Trả lời đúng để hạ từng con.</p></div></div>
      <div class="cfoot late">${btn('go:map', 'Về bản đồ')}${learn}${btn('replay', 'Xem lại intro')}${btn('byhand', 'Mở bằng tay')}${btn('quest', 'Bắt đầu', 'go')}</div>${btn('skipintro', 'Bỏ qua', 'skipi')}</div>`;
    const foe = z.foes[z.n], q = p.quests[foe.q], a = z.pick, done = a !== undefined, ok = done && a === q.a, last = z.foes.filter(x => !x.down).length === 1;
    const state = f.kill ? 'die' : f.bite ? 'attack' : 'idle', row = `<div class="guards">${z.foes.map((x, i) => `<span class="${x.down || ok && i === z.n ? 'down' : i === z.n ? 'on' : ''}">${A.pic('enemy/' + (i % 4 + 1), 'thumb')}</span>`).join('')}<span class="goal">${A.weapon(k)}${A.lock}</span></div>`;
    return `${scene(id)}${top}<div class="quiz hunt"><div class="hunter ${f.kill ? 'kill' : f.bite ? 'bite' : ''}"><div class="mhp"><i style="--a:1;--b:${ok ? 0 : 1}"></i></div><div class="mon">${ok && !f.kill ? '<p class="slain">Đã hạ</p>' : A.imp(z.n, state)}${f.kill ? A.vfx('slash') + `<div class="dmg">${A.img('u-splat')}<span>100</span></div>` : ''}</div><div class="fighter ${f.bite ? 'struck' : ''}">${A.liveHero({ sp: 0, c: 0 }, 104, 'C', f.kill ? 'cast' : f.bite ? 'hit' : 'idle')}</div>${row}</div>
      <div class="q"><div class="eg">${esc(q.src)}</div><p>${esc(q.q)}</p><div class="opts">${q.o.map((x, i) => btn('side:' + i, `${ALPHA[i]}. ${esc(x)}`, done ? i === q.a ? 'ok' : i === a ? 'no' : '' : '', done ? 'disabled' : '')).join('')}</div>${done ? `<p class="why">${esc(q.why)}${ok ? '' : ' <b>Quái chưa bị hạ, nó sẽ quay lại với câu khác.</b>'}</p>` : ''}</div></div>
      <div class="foot">${done ? btn('unside', 'Bấm nhầm, chọn lại') : learn + btn('byhand', 'Mở bằng tay')}${btn('nextside', ok && last ? 'Khai mở vũ khí' : ok ? 'Quái tiếp theo' : 'Câu tiếp', 'go', done ? '' : 'disabled')}</div>`;
  },
  tent(id) {
    const p = packOf(id), n = room.n, s = p.tent.steps;
    return `${A.scene('hall')}${bar(boss(id).type, { back: 'go:unlock:' + id, label: 'Về câu hỏi' })}<div class="teach"><div class="steps">${s.map((t, i) => btn('tstep:' + i, `${i + 1}. ${t.h}`, i === n ? 'on' : i < n ? 'past' : '')).join('')}</div><div class="panel lesson"><p>${s[n].t}</p><div class="eg">${fmt(p.tent.eg, n + 1)}</div><div class="eg">${fmt(p.tent.src, n + 1)}</div></div></div><div class="foot">${btn('tstep:' + (n - 1), 'Quay lại', '', n ? '' : 'disabled')}${n === s.length - 1 ? btn('go:unlock:' + id, 'Vào câu hỏi phụ', 'go') : btn('tstep:' + (n + 1), 'Bước tiếp', 'go')}</div>`;
  }
});

/* teacher actions */
Object.assign(D, {
  tstep(n) { room = { n: Math.max(0, +n) }; draw(); },
  /* a question in a training room of the hall */
  ans(i) { i = +i; const r = W.rooms.find(x => x.id === S.arg), q = r.quiz[room.n - r.teach.length], o = room; if (o.pick === q.a) return; if (i === q.a) { o.pick = i; SFX.ding(); } else { o.bad = [...(o.bad || []), i]; SFX.no(); } draw(); },
  quest(again) { const id = S.arg; hush(); if (again) arm(id, false); newQuest(id); save(); draw(); },
  side(i) { const id = S.arg, z = questOf(id), ok = +i === packOf(id).quests[z.foes[z.n].q].a; if (z.pick !== undefined) return; z.pick = +i; fx = ok ? { kill: 1 } : { bite: 1 }; if (ok) { SFX.ding(); cue('slash', IMPACT); cue('hit', IMPACT); } else { SFX.no(); cue('hurt', IMPACT); } save(); draw(); },
  unside() { delete questOf(S.arg).pick; save(); draw(); },
  nextside() {
    const id = S.arg, z = questOf(id), foe = z.foes[z.n]; if (z.pick === undefined) return;
    if (z.pick === packOf(id).quests[foe.q].a) foe.down = true; else foe.q = fresher(id, z.foes.filter(x => !x.down).map(x => x.q)); delete z.pick;
    const on = z.foes.map((x, i) => (z.n + 1 + i) % z.foes.length).find(i => !z.foes[i].down); if (on === undefined) return awaken(id); z.n = on; SFX.turn(); save(); draw();
  },
  byhand() { if (!twice('hand' + S.arg, 'Vũ khí này mở khi lớp hạ đủ bốn con quái.')) return; awaken(S.arg); },
  replay() { introSeen = null; draw(); },
  skipintro() { hush(); introSeen = S.arg; draw(); }
});
function awaken(id) { arm(id, true); run(id).quest = null; fx = { awake: 1 }; save(); draw(); score([[.1, 'earth'], [.9, 'earth'], [1.65, 'crit'], [1.7, 'chest'], [1.9, 'unlock'], [2.5, 'win']]); }
/* the introduction plays once each time the class arrives; any later redraw shows its last picture */
after.unlock = () => { const id = S.arg; if (hasWeapon(id) || questOf(id) || introSeen === id) return; introSeen = id; score([[.5, 'roar'], [3.7, W.fx[weaponOf(id)]], [7.2, 'crit'], [7.3, 'chest'], [10.6, 'shield']]); };
