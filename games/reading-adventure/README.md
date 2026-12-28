# IELTS Reading Adventure (trial)

A teacher-led boss-battle game for IELTS Reading, shown on a TV. Plain HTML, CSS and JavaScript, no build step: open `index.html`.

| File | Holds |
|---|---|
| `content/world.js` | Map, bosses, weapons, training rooms, ranks, sample class |
| `content/packs.js` | One question pack per boss. **Not committed**: this repository is public and packs hold test questions. The live copy is in the project files, `reading-adventure/content/packs.js` |
| `rules.js` | Damage, hearts, bonuses, results. No page code, tested by `node --test` |
| `core.js` | Shared by every screen: state and saving, what is open, timer, top bar (`bar()`), drawing. `V` = screens, `O` = pop-ups, `D` = teacher actions, `after` = runs once a screen is shown |
| `screens/*.js` | One file per screen, each adding to `V`, `O` and `D` |
| `start.js` | Clicks, keys, fitting to the screen |
| `style.css`, `css/*.css` | Base look, then one file per part of the game, loaded in the order in `index.html` |
| `assets.js`, `art/files.js`, `art.js`, `anim.js` | Pictures, see below |

To change a reading, edit its pack: `questions` (question, answer, evidence, paraphrase pairs, traps), `monsters`, `tent` steps, `good` weapons, and `roles` for team mode. To add a boss, add a pack and put its key in `pack` on that boss in `world.js`.

Progress is one JSON object: browser storage always, plus the artifact's `db` (`saves/main`) when published. A website would replace only `push()` and the loader above it in `core.js`.

## Illustrations

Characters, islands, weapons and scenes are painted image files, never drawn in code. CSS, SVG and JavaScript are for the interface only.

- `assets.js` is the manifest: every picture's file name, size, use and a description for the image generator. The game shows the same list under "Danh sách ảnh".
- `python3 tools/art.py FOLDER` brings PNG or WebP files in from a folder, checks name, size and transparency, saves WebP into `art/` and rewrites `art/files.js`. Without a folder it only checks and rewrites.
- `art/draft/` holds stand-ins cut from concept sheets. They are shown until the finished file is in `art/`, and never counted as done.
- `anim.js` moves each single picture in thin strips (breathing, bending, flapping); every boss has a line in `LIFE`, moves are in `ACT`. `boss/<id>-hit`, `-attack` and `-defeat` pictures are swapped in during those moves when they exist: same canvas, same ground line.
- A missing picture shows a labelled placeholder. An `optional` one is left out.
- The map is one painting until the sky and all six islands exist; then it is layered, with parallax set by `depth`. Marker places and path bends are in `content/world.js`, on a 1672 x 941 grid.
- Paintings are not in this public repository; the live copies are in the project files. `tools/map-fog.py` made the fog plates in `img/` from the one-piece painting. `img/u-*.webp` are interface textures.

## Checks

`node --test` for the rules, `node smoke.js` plays through every screen in a browser.
