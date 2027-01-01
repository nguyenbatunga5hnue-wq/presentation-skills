/* A foe makes its entrance, before a small monster's fight and before a guardian or a boss: the place goes dark, it drops into the light and cries, its name and what matters about it come up (Tino, 2027-01-01).
   Shown once for a fight; any redraw shows its end. Nothing goes on by itself: the teacher opens the traps or starts the fight. */
const arrival = ({ id, art, kind, name, facts, acts, cls = '' }) => `<div class="arrive ${cls} ${fx && fx.arrive ? 'run' : ''}"><div class="dusk">${scene(id)}</div><div class="beam"></div><div class="foe">${art}</div>
  <div class="about"><small>${kind}</small><h1>${name}</h1><dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><div class="row">${acts}</div></div></div>`;
const entering = () => fx && fx.arrive ? 'arrive' : 'idle';
const trapsIn = (id, sk) => trapsOf(sk, CURR.of(id).find(x => CURR.routes[x].nodes.includes(sk)), S.level);
/* the small monster */
const meetMon = ({ id, sk }) => arrival({ id, art: monLive(sk, 470, entering()), kind: 'Quái nhỏ', name: SK(sk).name, facts: [['Bẫy', SK(sk).vi], ['Máu', `${CFG.hunt.hits} đòn`]], acts: (trapsIn(id, sk).length ? btn('ltip:0', 'Xem bẫy') : '') + btn('lstart', 'Vào đánh', 'go') });
/* the guardian or the boss. S.battle.entry: it has not been met yet */
const unmet = () => { const b = S.battle; return !!b.entry && b.phase === 'boss' && !b.rec.some(r => r.done); };
const meetBoss = () => { const { b, p } = cur(), f = guardFoe(b); return arrival({ id: b.boss, cls: 'big', art: A.boss(f || b.boss, 540, entering()), kind: f ? 'Thủ vệ' : kindName[b.kind], name: foeName(b), facts: [['Dạng bài', boss(b.boss).type.split(',')[0]], ['Số câu', p.questions.length], ['Khắc chế', weaponVi(b.boss)]], acts: btn('unmeet', 'Quay lại') + btn('bgo', 'Vào đánh', 'go') }); };
{ const fight0 = V.battle; V.battle = () => unmet() ? meetBoss() : fight0(); }
Object.assign(D, {
  bgo() { delete S.battle.entry; save(); draw(); },
  unmeet() { const b = S.battle; S.battle = null; S.pack = null; hist = []; b.kind === 'guardian' ? go('route', b.boss) : enter('prep', b.boss); }
});
