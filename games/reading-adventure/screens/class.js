/* Class list, student table, preparation and teams. */
const strength = s => { const r = Object.values(s.rec); return r.length ? r.reduce((a, x) => a + x.right / x.total, 0) / r.length : .5; };
function makeTeams(mix) {
  const list = S.cls.st.filter(s => !prep.out.includes(s.id)).map(s => [s, strength(s) + (mix ? Math.random() * .2 : 0)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const n = Math.max(1, Math.min(5, Math.round(list.length / 5))), g = Array.from({ length: n }, () => []);
  list.forEach((s, i) => { const k = i % (2 * n); g[k < n ? k : 2 * n - 1 - k].push(s.id); });
  prep.teams = g.map((m, i) => ({ name: 'Đội ' + (i + 1), ids: { f: m.slice(0, 1), t: m.slice(1, 3), s: m.slice(3) } }));
}
function openPrep() { prep = { mode: packOf(S.arg).roles ? 'team' : 'solo', out: [], teams: [], sel: null }; makeTeams(); setT(packOf(S.arg).prepMin * 60); }

/* screens */
Object.assign(V, {
  prep(id) {
    const p = packOf(id), n = S.cls.st.length - prep.out.length, teams = prep.teams;
    const mode = (k, t, s) => btn('mode:' + k, `<span>${t}</span><small>${s}</small>`, 'mode ' + (prep.mode === k ? 'on' : ''));
    return `${scene(id)}${bar('Chuẩn bị đánh ' + boss(id).name, { back: 'go:map', label: 'Về bản đồ' })}
    <div class="prep"><div class="panel"><p>Phát phiếu: <b>${esc(p.paper)}</b></p>${mode('solo', 'Cá nhân', 'Cả lớp đánh chung, mỗi em tự trả lời. Tính vào bản đồ riêng.')}${mode('team', 'Đồng đội', 'Các đội cùng hạ một boss. Để luyện tập.') + mode('versus', 'Thi đấu', 'Mỗi đội một con boss riêng, đội gây nhiều sát thương nhất thắng.')}<div class="bigt clock"></div><div class="row" style="justify-content:center">${btn('pp', '', 'pp')}${btn('add:60', '+1 phút')}</div><div class="equip">${A.weapon(p.predator)}<p>Đã trang bị<b>${W.weapons[p.predator].name}</b></p></div></div>
    <div class="panel">${prep.mode !== 'solo' ? `<p>Bấm hai tên để đổi chỗ.</p><div class="tnames" style="--n:${teams.length}">${teams.map((t, k) => `<div><h3>${t.name}</h3>${['s', 't', 'f'].flatMap(x => t.ids[x].map(i => btn(`swap:${i}`, `${esc(short(st(i).name))}`, prep.sel === i ? 'on' : ''))).join('')}</div>`).join('')}</div>`
        : `<p>Bấm tên em vắng. Có mặt <b>${n}</b> em, boss có <b>${n * p.questions.length * 10}</b> máu.</p><div class="names">${S.cls.st.map(s => btn('out:' + s.id, esc(s.name), prep.out.includes(s.id) ? 'off' : '')).join('')}</div>`}</div></div>
    <div class="foot">${prep.mode !== 'solo' ? btn('shuffle', 'Chia lại đội') : ''}${btn('start:' + id, 'Vào trận', 'go')}</div>`;
  },
  roster() {
    return `${A.scene('hall')}${bar(esc(S.cls.name), { on: 'roster', extra: btn('table', 'Bảng tổng') + btn('edit', 'Sửa danh sách') })}<div class="roster">${S.cls.st.map(s => { const m = mastered(s); return `<button data-a="go:map:${s.id}">${heroImg(s, 62)}<b>${esc(s.name)}</b><small>Rank ${rankOf(m)}, ${m} boss, ${s.mvp} MVP</small></button>`; }).join('')}</div>`;
  }
});

/* pop-ups */
Object.assign(O, {
  edit: () => `<h2>Danh sách lớp</h2><input id="cname" value="${esc(S.cls.name)}" aria-label="Tên lớp" maxlength="40"><textarea id="cnames" rows="11" aria-label="Tên học sinh, mỗi dòng một em">${esc(S.cls.st.map(s => s.name).join('\n'))}</textarea><p>Mỗi dòng một em, tối đa 30 em. Giữ nguyên tên thì giữ nguyên tiến độ.</p><div class="row">${btn('reset', 'Xoá hết tiến độ', 'ghost')}${btn('close', 'Huỷ')}${btn('savecls', 'Lưu', 'go')}</div>`,
  table: () => { const bs = W.bosses.filter(b => b.pack); return `<h2>Ai đang yếu dạng nào</h2><div class="scroll"><table class="tb"><tr><th>Học sinh</th>${bs.map(b => `<th>${b.type}</th>`).join('')}<th>Rank</th></tr>${[...S.cls.st].sort((a, b) => mastered(a) - mastered(b)).map(s => `<tr><td>${esc(s.name)}</td>${bs.map(b => { const r = s.rec[b.id]; return `<td><span class="pill ${r ? r.ok ? '' : 're' : 'no'}">${r ? `${r.right}/${r.total} ${r.ok ? 'Đã nắm' : 'Cần ôn'}` : 'Chưa đánh'}</span></td>`; }).join('')}<td>${rankOf(mastered(s))}</td></tr>`).join('')}</table></div><div class="row">${btn('close', 'Đóng', 'go')}</div>`; }
});

/* teacher actions */
Object.assign(D, {
  mode(k) { prep.mode = k; draw(); },
  out(id) { prep.out = prep.out.includes(id) ? prep.out.filter(x => x !== id) : [...prep.out, id]; makeTeams(); draw(); },
  shuffle() { makeTeams(true); draw(); },
  swap(id) { if (!prep.sel) prep.sel = id; else { const at = x => { for (const t of prep.teams) for (const k in t.ids) { const i = t.ids[k].indexOf(x); if (i >= 0) return [t.ids[k], i]; } }; const a = at(prep.sel), b = at(id);[a[0][a[1]], b[0][b[1]]] = [id, prep.sel]; prep.sel = null; } draw(); },
  table() { ov = { t: 'table' }; draw(); },
  edit() { ov = { t: 'edit' }; draw(); },
  savecls() { const names = $('#cnames').value.split('\n').map(x => x.trim().slice(0, 30)).filter(Boolean).slice(0, 30); if (!names.length) return toast('Danh sách đang trống.'); const pool = [...S.cls.st]; S.cls = { name: $('#cname').value.trim() || 'Lớp', st: names.map((n, i) => { const k = pool.findIndex(s => s.name === n); return k >= 0 ? pool.splice(k, 1)[0] : newStudent(n, i); }) }; if (S.battle && S.battle.present.some(id => !st(id))) { S.battle = null; hist = []; toast('Đã bỏ trận đang dở vì danh sách lớp thay đổi.'); } prep = null; ov = null; save(); draw(); },
  reset() { if (armed !== 'reset') { armed = 'reset'; return toast('Xoá tiến độ của cả lớp? Bấm lần nữa để xoá.'); } const c = S.cls; S = fresh(); S.cls = { name: c.name, st: c.st.map((s, i) => ({ ...newStudent(s.name, i), hero: heroOf.call(null, s) })) }; hist = []; go('map'); }
});
