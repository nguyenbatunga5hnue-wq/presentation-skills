/* Opening screen. */

/* screens */
Object.assign(V, {
  title: () => `${A.scene('forest')}<div class="title"><h1>IELTS Reading Adventure</h1><div class="cast">${A.boss('sau', 330)}${guide(150)}${A.boss('kynhong', 330)}</div><div class="row">${S.battle ? btn('resume', 'Đánh tiếp trận đang dở', 'go') : ''}${btn('go:map', 'Vào bản đồ', S.battle ? '' : 'go')}${btn('go:codex:boss', 'Bộ sưu tập')}${btn('go:roster', 'Danh sách lớp')}</div></div>`
});
