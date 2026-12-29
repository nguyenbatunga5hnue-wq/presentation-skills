/* "Tự làm": after a recorded fight, if the teacher wants, every student answers two or three questions of the same kind on a short text the class has not read (content/checks.js).
   No team, no bonus, nothing lit up before the answers are opened. The marks go to s.alone[type boss] = [right, asked], next to the fights, and change neither rank nor "Đã nắm".
   S.battle.probe = { k: 'difficulty~boss', shown: 1 answers and evidence, 2 the class to be marked, wrong: { student: [question numbers] }, off: [students who did not do it], saved } */
const probeAt = k => { const [lv, id] = k.split('~'); return { lv: +lv, id, key: 'check~' + k, raw: window.CHECKS[lv][id] }; };
const probePack = k => { const { key, raw } = probeAt(k); return built[key] || (built[key] = RD.build(raw, raw.secs, { title: raw.title })); };
/* a lord mixes kinds: the one the class missed most in this fight */
function probeKind() {
  const { b, p } = cur(), kinds = RD.kindsOf(b.boss); if (kinds.length < 2) return b.boss;
  const rate = t => { const l = b.rec.map((r, i) => [r, p.questions[i]]).filter(([r, q]) => q && q.t === t && r.done && !r.skip); return l.length ? l.reduce((a, [r]) => a + missed(b, r), 0) / l.length : -1; };
  return RD.KINDS[[...kinds].sort((x, y) => rate(y) - rate(x))[0]].boss;
}
/* the texts for a kind: the least used first, then the one nearest in difficulty */
const probesFor = id => { const { b } = cur(), lv = (b.trip && READS[b.trip] || {}).level || b.lv || S.level || 5; return Object.keys(window.CHECKS).filter(l => window.CHECKS[l][id]).map(l => `${l}~${id}`).sort((x, y) => (S.probed[x] || 0) - (S.probed[y] || 0) || Math.abs(parseInt(x) - lv) - Math.abs(parseInt(y) - lv)); };
const probeMark = (z, id, n) => n - (z.wrong[id] || []).length;
Object.assign(V, {
  probe() {
    const { b } = cur(), z = b.probe; if (!z || !window.CHECKS[z.k.split('~')[0]]) { S.view = 'recap'; return V.recap(); }
    const { id } = probeAt(z.k), p = probePack(z.k), qs = p.questions, g = p.groups[0], K = RD.KINDS[g.t], show = z.shown, hl = show ? qs.flatMap(q => q.hl) : [];
    const gap = q => show ? `<span class="blank">${esc(q.a)}</span>` : '<span class="blank">&nbsp;</span>', opts = (o, q) => `<div class="po">${Object.entries(o).map(([k, t]) => `<span class="${q && show && rightKeys(q).includes(k) ? 'ok' : ''}">${k === t ? '' : `<b>${k}</b>`}${esc(t)}</span>`).join('')}</div>`;
    const row = (q, i) => `<div class="pq1"><i>${i + 1}</i><div><p>${g.t === 'headings' ? `Đoạn ${q.sec[0]}` : K.gap ? q.q.includes('______') ? esc(q.q).split('______').join(gap(q)) : `${esc(q.q)} ${gap(q)}` : esc(q.q) + (g.t === 'endings' ? ' …' : '')}${show && !K.gap && !K.own ? ` <b class="pa">${esc(q.a)}</b>` : ''}</p>${K.own ? opts(q.o, q) : ''}</div></div>`;
    const shared = K.own || K.gap ? '' : g.info ? '' : opts(RD.optsOf(g, qs[0], p.passage));
    const l = b.present.map(st).filter(Boolean), cols = l.length > 12 ? 3 : 2, off = s => (z.off || []).includes(s.id);
    const marks = () => `<div class="panel pans"><h3>Đáp án</h3>${qs.map((q, i) => `<p><i>${i + 1}</i><b>${esc(q.a.replace(/,/g, ', '))}</b></p>`).join('')}</div><div class="panel pm1"><h3>${z.saved ? 'Đã ghi vào hồ sơ' : 'Bấm câu sai của từng em'}</h3><div class="pgrid" style="--cols:${cols};--rows:${Math.ceil(l.length / cols)}">${l.map(s => `<div class="${off(s) ? 'off' : ''}">${btn('poff:' + s.id, esc(brief(s.name)), 'pn', `title="Em này không làm" aria-pressed="${off(s)}" ${z.saved ? 'disabled' : ''}`)}${qs.map((_, i) => btn(`pmark:${s.id}:${i}`, i + 1, (z.wrong[s.id] || []).includes(i) ? 'bad' : 'good', off(s) || z.saved ? 'disabled' : '')).join('')}</div>`).join('')}</div></div>`;
    return `${scene(b.boss)}${bar('Tự làm: ' + boss(id).tag, { back: 'go:recap', label: 'Chốt bài' })}${z.shown > 1 ? `<div class="probe mark2">${marks()}</div>` : `<div class="probe"><div class="paper"${A.has('scene/page') ? ` style="border-image:url(${A.url('scene/page')}) 72 fill/36px stretch"` : ''}><div class="shead"><h3>${esc(p.paper)}${K.gap ? `<small>${g.limit || qs[0].limit}</small>` : ''}</h3>${show ? '' : '<button class="dial" data-a="pp" aria-label="Chạy hoặc tạm dừng giờ"><s></s><span class="clock"></span></button>'}</div><div class="pcols ${K.own ? '' : 'wide'}"><div class="psg">${labelled({ passage: p.passage }, { all: true }, t => lit(t, hl, 'on'))}</div><div class="pqs">${shared}${qs.map(row).join('')}</div></div></div></div>`}
      <div class="foot">${z.saved ? btn('leave', home().label, 'go') : z.shown > 1 ? btn('pshow:1', 'Xem lại bài') + btn('psave', 'Ghi vào hồ sơ', 'go') : show ? btn('pshow:0', 'Che đáp án') + btn('pshow:2', 'Chấm từng em', 'go') : (probesFor(id).length > 1 ? btn('pother', 'Đoạn khác') : '') + btn('add:60', '+1 phút') + btn('pshow:1', 'Mở đáp án', 'go')}</div>`;
  }
});
/* as large as fits, never smaller than 20 */
after.probe = () => { const e = $('.probe .paper'); if (!e) return; const c = [...e.querySelectorAll('.psg,.pqs')]; let k = 30; do e.style.setProperty('--fs', k + 'px'); while (c.some(x => x.scrollHeight > x.clientHeight + 1) && --k >= 20); };
Object.assign(D, {
  probe() { const b = S.battle; if (!b || !b.saved) return; if (!b.probe) { b.probe = { k: probesFor(probeKind())[0], shown: 0, wrong: {}, off: [] }; setT(180); } go('probe'); },
  pother() { const z = S.battle.probe, l = probesFor(probeAt(z.k).id).sort(); z.k = l[(l.indexOf(z.k) + 1) % l.length]; setT(180); save(); draw(); },
  pshow(n) { const z = S.battle.probe; if (z.saved) return; if (+n === 1 && !z.shown) { T.run = false; SFX.lock(); } z.shown = +n; save(); draw(); },
  pmark(id, i) { const z = S.battle.probe, l = z.wrong[id] || []; if (z.saved) return; z.wrong[id] = l.includes(+i) ? l.filter(x => x !== +i) : [...l, +i]; save(); draw(); },
  poff(id) { const z = S.battle.probe; if (z.saved) return; z.off = z.off.includes(id) ? z.off.filter(x => x !== id) : [...z.off, id]; save(); draw(); },
  psave() {
    const { b } = cur(), z = b.probe; if (z.saved || z.shown < 2) return; const { id } = probeAt(z.k), n = probePack(z.k).questions.length;
    b.present.map(st).filter(s => s && !z.off.includes(s.id)).forEach(s => { const [r, t] = (s.alone || {})[id] || [0, 0]; s.alone = { ...s.alone, [id]: [r + probeMark(z, s.id, n), t + n] }; });
    S.probed = { ...S.probed, [z.k]: (S.probed[z.k] || 0) + 1 }; z.saved = true; save(); SFX.ding(); draw();
  }
});
/* what a student has done alone, for the student's page and the table of the class */
const aloneTag = (s, id) => { const x = (s.alone || {})[id]; return x ? `<small class="al" title="Tự làm trên đoạn văn mới">Tự làm ${x[0]}/${x[1]}</small>` : ''; };
