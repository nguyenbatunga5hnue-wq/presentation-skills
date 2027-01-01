/* Lines a boss speaks (Tino's own recordings). The sound is VOICES[id].say1, say2... in content/voices.js, which is not in the repository.
   text: what the bubble shows; an empty one shows no bubble (Tino, 2027-01-01: voice only). arrive, blow, hurt, fall: which lines may be spoken when it appears, strikes, is hit, goes down; they take turns.
   tricked: the answer is FALSE (or NO) and a team chose TRUE (or YES). */
window.LINES = {
  coc: { text: {}, arrive: ['say13'], hurt: ['say7', 'say1', 'say8', 'say2', 'say9', 'say3', 'say10'], blow: ['say4', 'say5', 'say6'], tricked: ['say12'], fall: ['say11'] }
};
