/* Opening screen, and the list of pictures still needed. */

/* the classes stand on the opening screen: press one to open it. With many classes the rest are behind "Tất cả" */
const classPick = () => { const l = S.order.length > 4 ? [S.id, ...S.order.filter(x => x !== S.id)].slice(0, 3) : S.order; return `<div class="cpick">${l.map(id => { const c = classAt(id).cls; return btn('pickclass:' + id, `<b>${esc(c.name)}</b><small>${c.st.length} em</small>`, id === S.id ? 'on' : '', `aria-pressed="${id === S.id}"`); }).join('')}${S.order.length > l.length ? btn('classes', `Tất cả ${S.order.length} lớp`) : ''}${btn('newclass', '+ Thêm lớp', 'add')}</div>`; };

/* screens */
Object.assign(V, {
  title() {
    const n = nextBoss();
    const back = A.has('scene/title') ? A.scene('title') : `<div class="panmap">${A.pic('map/painting')}</div>`;
    return `${back}<div class="title"><h1>IELTS Reading Adventure</h1>${classPick()}<p>${S.level ? `Độ khó ${levelName()}, đã hạ` : 'Đã hạ'} ${ORDER.filter(b => inPlay(b.id) && S.beaten[b.id]).length}/${ORDER.filter(b => inPlay(b.id)).length} boss${n ? `. Tiếp theo: ${n.type}` : ''}</p>
      <div class="row">${S.battle && !S.battle.saved || S.last ? btn('cont', 'Tiếp tục', 'go') : ''}${btn('begin', 'Bắt đầu', S.battle && !S.battle.saved || S.last ? '' : 'go')}${btn('go:reads', 'Bài đọc')}${btn('go:hall', 'Sảnh luyện tập')}${btn('go:codex:boss', 'Bộ sưu tập')}${btn('go:roster', 'Lớp học')}</div>
      <div class="row">${btn('edit', NAMES)}${btn('sandbox', 'Lớp chơi thử')}${btn('backup', 'Sao lưu')}${S.told ? btn('go:story:open', 'Xem lại mở đầu') : ''}${finished() ? btn('go:story:end', 'Xem đoạn kết') : ''}</div></div>`;
  },
  assets(tab) {
    const g = ASSETS.groups[tab] ? tab : 'boss', all = Object.values(ASSETS.list);
    const ask = a => `<div class="as ${A.ready(a.id) ? 'in' : ''}"><div class="pv">${A.has(a.id) ? A.pic(a.id) : 'Chưa có'}</div><div><b>${a.title}</b><code>art/${a.id}.webp</code><span>${a.w} × ${a.h}, ${a.alpha ? 'nền trong suốt' : 'nền kín'}${a.optional ? ', không bắt buộc' : ''}</span>${A.has(a.id) && !A.ready(a.id) ? '<em>Đang dùng bản nháp</em>' : ''}</div>${btn('ask:' + a.id, 'Chép mô tả')}</div>`;
    return `<div class="scene none"></div>${bar('Danh sách ảnh', { back: 'go:codex:boss', label: 'Bộ sưu tập' })}<div class="astabs">${Object.entries(ASSETS.groups).map(([k, x]) => { const l = all.filter(a => a.group === k && !a.optional); return btn('go:assets:' + k, `${x.name}${l.length ? ` ${l.filter(a => A.ready(a.id)).length}/${l.length}` : ''}`, k === g ? 'go' : ''); }).join('')}</div><p class="asin">Dùng ở: ${ASSETS.groups[g].where}</p><div class="aslist">${all.filter(a => a.group === g).sort((a, b) => a.optional - b.optional).map(ask).join('')}</div>`;
  }
});

/* teacher actions */
Object.assign(D, {
  pickclass(id) { if (id === S.id) return go('roster'); openClass(id); save(); draw(); },
  begin() { S.told ? enter('level') : go('story', 'open'); },
  async ask(id) {
    const a = ASSETS.list[id], t = `${a.desc}. ${ASSETS.style} ${a.alpha ? 'Isolated on a fully transparent background, whole subject visible with a small margin, PNG.' : 'Full-bleed scene.'} Aspect ratio ${a.w}:${a.h}.`;
    try { await navigator.clipboard.writeText(t); toast(`Đã chép mô tả cho ${a.title}.`); } catch (e) { ov = { t: 'ask', id, text: t }; draw(); }
  }
});
Object.assign(O, { ask: () => `<h2>${ASSETS.list[ov.id].title}</h2><textarea rows="9" readonly aria-label="Mô tả ảnh">${esc(ov.text)}</textarea><div class="row">${btn('close', 'Đóng', 'go')}</div>` });
