/* Lines a boss speaks (Tino's own recordings). The sound is VOICES[id].say1, say2... in content/voices.js, which is not in the repository.
   text: what the bubble shows; an empty one shows no bubble. arrive, blow, hurt: which lines may be spoken when it appears, when it strikes, when it is hit; they take turns. */
window.LINES = {
  coc: { text: { say1: 'Anh với cả cô ấy chỉ là bạn thôi', say2: 'Sao em cứ không tin anh ý nhờ' }, arrive: ['say1'], blow: ['say2'], hurt: ['say1', 'say2'] }
};
