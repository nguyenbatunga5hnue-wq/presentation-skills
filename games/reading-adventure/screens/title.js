/* Opening screen, and the list of pictures still needed. */

/* screens */
Object.assign(V, {
  title() {
    const n = nextBoss(), need = Object.values(ASSETS.list).filter(a => !a.optional), have = need.filter(a => A.ready(a.id)).length;
    const back = A.has('scene/title') ? A.scene('title') : `<div class="panmap">${A.pic('map/painting')}</div>`;
    return `${back}<div class="title"><h1>IELTS Reading Adventure</h1><p>${esc(S.cls.name)}, đã hạ ${W.bosses.filter(b => S.beaten[b.id]).length}/${W.bosses.length} boss dạng bài${n ? `. Tiếp theo: ${n.type}` : ''}</p>
      <div class="row">${S.battle ? btn('resume', 'Đánh tiếp trận đang dở', 'go') : ''}${btn('go:map', 'Vào bản đồ', S.battle ? '' : 'go')}${btn('go:hall', 'Sảnh luyện tập')}${btn('go:codex:boss', 'Bộ sưu tập')}${btn('go:roster', 'Lớp học')}</div>
      <div class="row">${btn('edit', NAMES)}${S.order.length > 1 ? btn('classes', 'Đổi lớp') : ''}</div>${have < need.length ? btn('go:assets', `Danh sách ảnh, đã có ${have}/${need.length}`, 'quiet') : ''}</div>`;
  },
  assets(tab) {
    const g = ASSETS.groups[tab] ? tab : 'boss', all = Object.values(ASSETS.list);
    const ask = a => `<div class="as ${A.ready(a.id) ? 'in' : ''}"><div class="pv">${A.has(a.id) ? A.pic(a.id) : 'Chưa có'}</div><div><b>${a.title}</b><code>art/${a.id}.webp</code><span>${a.w} × ${a.h}, ${a.alpha ? 'nền trong suốt' : 'nền kín'}${a.optional ? ', không bắt buộc' : ''}</span>${A.has(a.id) && !A.ready(a.id) ? '<em>Đang dùng bản nháp</em>' : ''}</div>${btn('ask:' + a.id, 'Chép mô tả')}</div>`;
    return `<div class="scene none"></div>${bar('Danh sách ảnh', { back: 'go:title', label: 'Màn mở đầu' })}<div class="astabs">${Object.entries(ASSETS.groups).map(([k, x]) => { const l = all.filter(a => a.group === k && !a.optional); return btn('go:assets:' + k, `${x.name}${l.length ? ` ${l.filter(a => A.ready(a.id)).length}/${l.length}` : ''}`, k === g ? 'go' : ''); }).join('')}</div><p class="asin">Dùng ở: ${ASSETS.groups[g].where}</p><div class="aslist">${all.filter(a => a.group === g).sort((a, b) => a.optional - b.optional).map(ask).join('')}</div>`;
  }
});

/* teacher actions */
Object.assign(D, {
  async ask(id) {
    const a = ASSETS.list[id], t = `${a.desc}. ${ASSETS.style} ${a.alpha ? 'Isolated on a fully transparent background, whole subject visible with a small margin, PNG.' : 'Full-bleed scene.'} Aspect ratio ${a.w}:${a.h}.`;
    try { await navigator.clipboard.writeText(t); toast(`Đã chép mô tả cho ${a.title}.`); } catch (e) { ov = { t: 'ask', id, text: t }; draw(); }
  }
});
Object.assign(O, { ask: () => `<h2>${ASSETS.list[ov.id].title}</h2><textarea rows="9" readonly aria-label="Mô tả ảnh">${esc(ov.text)}</textarea><div class="row">${btn('close', 'Đóng', 'go')}</div>` });
