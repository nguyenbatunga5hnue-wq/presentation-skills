/* World map, class and student view, and the progress card picture. */
/* progress card to send to a student or parent */
async function exportCard(s) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1080; c.height = 1350; const m = mastered(s);
  x.fillStyle = '#2c1522'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#421d30'; x.fillRect(0, 0, 1080, 380);
  const pic = async (n, sx, sy, w, h, X, Y, dw, dh) => { try { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = `img/${n}.webp`; await im.decode(); w ? x.drawImage(im, sx, sy, w, h, X, Y, dw, dh) : x.drawImage(im, X, Y, dw, dh); } catch (e) { } };
  const h = heroOf(s), rk = A.RANKS.indexOf(rankOf(m)); await pic('hero-body', rk * 204, h.c * 246, 204, 246, 50, 20, 290, 350); await pic('hero-head', h.sp * 204, 0, 204, 246, 50, 20, 290, 350); await pic('hero-gear', rk * 204, 0, 204, 246, 50, 20, 290, 350);
  const t = (s, X, Y, f, c = '#f6ead3', al = 'left') => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(s, X, Y); };
  t(s.name, 370, 150, '700 92px "Grenze Gotisch",serif'); t(S.cls.name + ', IELTS Reading Adventure', 372, 205, '500 32px "Be Vietnam Pro",sans-serif', '#cdb6b0');
  x.fillStyle = '#ffd34d'; x.fillRect(370, 240, 130, 100); t(rankOf(m), 435, 318, '700 84px "Grenze Gotisch",serif', '#1b0c14', 'center'); t(`${m}/10 boss đã nắm, ${s.mvp} lần MVP`, 525, 304, '600 34px "Be Vietnam Pro",sans-serif');
  for (const [i, b] of W.bosses.entries()) { const y = 440 + i * 88, r = s.rec[b.id]; x.fillStyle = i % 2 ? '#2c1522' : '#381b2b'; x.fillRect(40, y - 44, 1000, 84); await pic('b-' + b.id, 0, 0, 0, 0, 50, y - 42, 100, 80); if (!r) { x.fillStyle = 'rgba(44,21,34,.6)'; x.fillRect(50, y - 42, 100, 80); } t(b.name, 165, y - 4, '700 32px "Be Vietnam Pro",sans-serif', r ? '#f6ead3' : '#9c8791'); t(b.type, 165, y + 28, '500 23px "Be Vietnam Pro",sans-serif', '#9c8791'); t(r ? `${r.right}/${r.total}  ${r.ok ? 'Đã nắm' : 'Cần ôn'}` : 'Chưa đánh', 1010, y + 10, '700 32px "Be Vietnam Pro",sans-serif', r ? r.ok ? '#8fcf5a' : '#ff9a4d' : '#9c8791', 'right'); }
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), name = 'ban-do-reading.png'; let dl = null; try { dl = window.claude && claude.use ? await claude.use('downloads') : null; } catch (e) { }
  try { if (dl) await dl.save({ filename: name, data: blob }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } } catch (e) { toast('Chưa lưu được ảnh.'); }
}

/* screens */
Object.assign(V, {
  map(sid) {
    const who = sid && st(sid), K = 1280 / 1672, px = v => (v * K).toFixed(1) + 'px';
    const zoneOpen = z => W.bosses.some(b => b.zone === z && b.pack && (isOpen(b.id) || S.beaten[b.id]));
    const node = b => {
      const r = who && who.rec[b.id], can = b.pack && isOpen(b.id), done = who ? r && r.ok : S.beaten[b.id];
      const tag = who ? (r ? `<span class="st ${r.ok ? '' : 're'}">${r.ok ? 'Đã nắm' : 'Cần ôn'}</span>` : '') : done ? '<span class="st">Đã hạ</span>' : '';
      return `<button class="node ${can ? done ? 'done' : 'live' : 'shut'} ${b.label || ''}" style="left:${px(b.x)};top:${px(b.y)}" data-a="node:${b.id}" title="${esc(b.type)}">${A.img('u-ring', 'ring')}${A.thumb(b.id)}${can ? '' : A.lock}${tag}<b>${esc(b.name)}</b></button>`;
    };
    const lord = b => `<button class="node lord shut" style="left:${px(b.x)};top:${px(b.y)}" data-a="node:${b.id}" title="${esc(b.type)}">${A.lock}<b>${esc(b.name)}</b></button>`;
    const m = who && mastered(who), nx = who && nextRank(m), at = boss(S.at || '') || { x: 195, y: 775 }, stand = who ? { x: 195, y: 775 } : at;
    return `<div class="map"><div class="land">${A.img('map', 'bg')}${W.zones.filter(z => !zoneOpen(z.id)).map(z => A.img('fog-' + z.id, 'fog', `style="left:${px(z.fog[0])};top:${px(z.fog[1])};width:${px(z.fog[2])}"`)).join('')}
      <span class="lamp" style="left:${px(178)};top:${px(625)}"></span><span class="lamp red" style="left:${px(1492)};top:${px(180)}"></span>${A.img('u-cloud', 'cloud c1')}${A.img('u-cloud', 'cloud c2')}${A.img('u-cloud', 'cloud c3')}${Array.from({ length: 14 }, (_, i) => `<span class="spark" style="left:${px(980 + i * 27)};top:${px(560 - (i * 71) % 190)};animation-delay:-${i * .53}s"></span>`).join('')}
      ${W.zones.filter(z => z.id !== 'final').map(z => `<span class="zone" style="left:${px({ rung: 250, dao: 640, hang: 1010, vuc: 1250 }[z.id])};top:${px({ rung: 448, dao: 640, hang: 690, vuc: 880 }[z.id])}">${z.name}</span>`).join('')}
      ${W.lords.map(lord).join('')}${W.bosses.map(node).join('')}<button class="node hallnode" style="left:${px(178)};top:${px(650)}" data-a="go:hall"><b>Sảnh luyện tập</b></button>
      <div class="token" style="left:${px(stand.x - (S.at && !who ? 46 : 0))};top:${px(stand.y)}">${who ? heroImg(who, 78) : guide(66)}</div></div>
      <div class="top"><h2>${who ? 'Bản đồ của ' + esc(who.name) : esc(S.cls.name)}</h2>${who ? btn('look:' + sid, 'Đổi nhân vật') + btn('png:' + sid, 'Lưu ảnh') + btn('go:map', 'Bản đồ cả lớp') : btn('go:codex:boss', 'Bộ sưu tập')}${btn('go:roster', 'Danh sách lớp')}${btn('mute', S.mute ? 'Bật tiếng' : 'Tắt tiếng')}${btn('full', 'Toàn màn hình')}</div>
      ${who ? `<div class="who panel"><span class="rank">${rankOf(m)}</span><div><p>${nx ? `${m}/${nx[1]} boss đã nắm để lên rank ${nx[0]}` : ''}</p><div class="xp"><i style="width:${nx ? m / nx[1] * 100 : 100}%"></i></div><p>${who.dmg} sát thương, ${who.mvp} lần MVP</p></div></div>` : ''}</div>`;
  }
});

/* teacher actions */
Object.assign(D, {
  node(id) { const b = boss(id); if (!b || !b.pack) return D.later(); if (!isOpen(id) && !twice(id, 'Cần hạ Sâu Gặm Chữ trước.')) return; S.open[id] = true; const land = $('.land'), tk = $('.token'); if (!land || S.arg || land.classList.contains('zoom')) { S.at = id; return go('crusade', id); }
    /* the hero walks to the boss while the camera closes in */
    const K = 1280 / 1672; tk.style.left = (b.x - 46) * K + 'px'; tk.style.top = b.y * K + 'px'; land.style.transformOrigin = `${b.x * K}px ${(b.y - 30) * K}px`; land.classList.add('zoom'); S.at = id; setTimeout(() => S.view === 'map' && go('crusade', id), 950); },
  png: id => exportCard(st(id))
});
