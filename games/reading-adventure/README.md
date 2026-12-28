# IELTS Reading Adventure (trial)

A teacher-led boss-battle game for IELTS Reading, shown on a TV. Plain HTML, CSS and JavaScript, no build step: open `index.html`.

| File | Holds |
|---|---|
| `content/world.js` | Map, bosses, weapons, training rooms, ranks, sample class |
| `content/packs.js` | One question pack per boss. **Not committed**: this repository is public and packs hold test questions. The live copy is in the project files, `reading-adventure/content/packs.js` |
| `rules.js` | Damage, hearts, bonuses, results. No page code, tested by `node --test` |
| `art.js` | Every drawing, as SVG |
| `game.js`, `style.css` | Screens and teacher actions |

To change a reading, edit its pack: `questions` (question, answer, evidence, paraphrase pairs, traps), `monsters`, `tent` steps, `good` weapons, and `roles` for team mode. To add a boss, add a pack and put its key in `pack` (and a drawing in `art`) on that boss in `world.js`.

Progress is one JSON object: browser storage always, plus the artifact's `db` (`saves/main`) when published. A website would replace only `push()` and the loader above it in `game.js`.

## Art

Everything in `img/` and `sprites.js` is generated from the drawings in `art-src/`:

- `node art-src/bake.js [prefix]` renders the SVG drawings (bosses, weapons, heroes, scenes, UI) and packs them.
- `python3 art-src/map.py reference.png img` makes the world map and the fog plates from a reference painting. That painting and the plates are private, so they are not in the repo.
- `anim.js` moves the boss parts: `idle`, `hit`, `attack` and `defeat` for each of the 15 bosses. A frame is `[x, y, rotation, scaleX, scaleY]`.
- `art.js` returns the HTML for each picture; the rest of the game only uses these helpers.
