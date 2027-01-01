/* Opening screen, and the list of pictures still needed. */

/* the opening screen holds the classes and one way in; everything else has its place in the top bar, the hall and the class page (Tino, 2026-12-30) */
const classPick = () => { const l = S.order.length > 4 ? [S.id, ...S.order.filter(x => x !== S.id)].slice(0, 4) : S.order; return `<div class="cpick">${l.map(id => { const c = classAt(id).cls; return btn('pickclass:' + id, `<b>${esc(c.name)}</b><small>${c.st.length} em</small>`, id === S.id ? 'on' : '', `aria-pressed="${id === S.id}"`); }).join('')}</div>`; };

/* the opening: the view flies back from the castle, the fog parts, heroes of the class and three monsters come in, the name drops. It plays once after the game is loaded; any redraw shows its end */
let opened1 = false;
const motes = n => `<div class="motes" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--x:${(i * 37 + 11) % 100}%;--d:${(i * 1.7 % 9).toFixed(1)}s;--l:${7 + i * 5 % 6}s;--z:${3 + i % 3}px"></i>`).join('')}</div>`;
const openers = () => { const l = S.cls.st.slice(0, 4).map(s => [heroOf(s), rankOf(xpOf(s))]); while (l.length < 4) l.push([{ sp: l.length, c: l.length }, 'C']);
  return `<div class="troop us">${l.map(([h, r], i) => `<span style="--i:${i}">${A.liveHero(h, 84, r)}</span>`).join('')}</div><div class="troop them">${['M14', 'M02', 'M03'].map((m, i) => `<span style="--i:${i}">${monLive(m, 128)}</span>`).join('')}</div>`; };
after.title = () => { opened1 = true; };
/* the music of the opening screen: a browser lets it begin only after the first press, and it fades when the class goes on (core.js calls this after every draw) */
let song = null, touched = false;
window.THEME = () => {
  const on = S.view === 'title' && touched && !S.mute && !TV && !guest; if (!song) { if (!on || !(window.SOUNDS || {}).theme) return; song = new Audio(`sound/${SOUNDS.theme[0]}.mp3`); song.loop = true; }
  clearInterval(song.t); if (on) { song.volume = SOUNDS.theme[1]; if (song.paused) song.play().catch(() => { }); } else if (!song.paused) song.t = setInterval(() => { const v = song.volume - .04; if (v > 0) song.volume = v; else { clearInterval(song.t); song.pause(); song.currentTime = 0; } }, 60);
};
addEventListener('pointerdown', () => { if (!touched) { touched = true; THEME(); } });

/* screens */
Object.assign(V, {
  title() {
    const back = `<div class="far">${A.has('scene/title') ? A.scene('title') : `<div class="panmap">${A.pic('map/painting')}</div>`}</div>`, fog = k => A.has('map/fog-' + k) ? A.pic('map/fog-' + k, 'f' + k) : '';
    return `<div class="prolog ${opened1 ? 'set' : ''}">${back}${motes(18)}<div class="drift">${fog('f')}</div>${openers()}<div class="parting">${fog('l')}${fog('r')}</div></div><div class="title ${opened1 ? 'set' : ''}"><h1>IELTS Reading Adventure</h1>${classPick()}${S.battle && !S.battle.saved || S.last ? btn('cont', 'Tiếp tục', 'go big') : btn('begin', 'Bắt đầu', 'go big')}<div class="row">${S.level ? btn('go:level', 'Chọn độ khó') : ''}${isSample() ? btn('newclass', '+ Thêm lớp') : btn('classes', S.order.length > 4 ? `Các lớp (${S.order.length})` : 'Các lớp')}</div></div>`;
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
