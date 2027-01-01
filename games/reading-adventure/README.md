# IELTS Reading Adventure (trial)

The upgrade of 30 December 2026 follows the ReadingAdventure specification: [progress, decisions and evidence](docs/TIEN-DO.md), [restoring and going back](docs/KHOI-PHUC.md) (both in Vietnamese). Where an older section below differs from "The road and the new rules", the new rules hold.

A teacher-led boss-battle game for IELTS Reading, shown on a TV. Plain HTML, CSS and JavaScript, no build step: open `index.html`.

| File | Holds |
|---|---|
| `content/world.js` | Map, bosses, weapons, training rooms, ranks, sample class |
| `content/packs.js` | The packs of `sau` and `kynhong`, in the older shape. **Not committed**: this repository is public and packs hold test questions. The live copy is in the project files, `reading-adventure/content/packs.js` |
| `content/samples.js`, `content/lords.js` | Sample readings written for this game, one per boss, shown with the label "Bài mẫu". Safe to commit |
| `content/samples-easy.js`, `content/samples-hard.js` | `SAMPLES_BY[4]`, `[5]`, `[7]`: the sample readings of one difficulty, used before the ones above. Safe to commit |
| `readings.js` | The ten kinds of question: how a pasted reading is split, the prompts for the AI, the checks on what comes back, and `build`, which turns a raw pack into the pack a fight is played with. No page code, tested by `node --test` |
| `rules.js` | Damage, hearts, bonuses, results. No page code, tested by `node --test` |
| `learn.js` | The road: nodes, guardian, weapon pieces, verdicts, the ledger of experience, weak skills. No page code |
| `save.js` | Moving the old save, backup files, checks before switching. No page code |
| `exam.js` | A paper kept as it is: questions, limits, key, what is missing. No page code |
| `content/curriculum.js`, `content/spells.js` | 24 monsters and which road each stands on; roles, boss spells, tools, revival tasks |
| `content/lessons-4.js`, `-5`, `-7`, `content/gates.js` | The lessons, extra texts and guardian tests. All drafts by Claude |
| `content/traps.js` | The 42 kinds of trap folded into the 24 monsters, with their questions at each difficulty. Drafts by Claude |
| `content/forms.js` | What a small monster asks on each island, always in the form of the island's kind of question. Drafts by Claude |
| `content/sounds.js` | Which recording plays at which moment, how loud, and what still has none |
| `core.js` | Shared by every screen: state and saving, what is open, timer, top bar (`bar()`), drawing. `V` = screens, `O` = pop-ups, `D` = teacher actions, `after` = runs once a screen is shown |
| `screens/*.js` | One file per screen, each adding to `V`, `O` and `D` |
| `start.js` | Clicks, keys, fitting to the screen |
| `style.css`, `css/*.css` | Base look, then one file per part of the game, loaded in the order in `index.html`. `css/tv.css` comes last: sizes for a TV or projector with a class of 20 to 30 |
| `lib/` | pdf.js 3.11.174 (Apache 2.0, licence beside it), loaded only when a PDF is opened |
| `assets.js`, `art/files.js`, `art.js`, `anim.js` | Pictures, see below |

## The road and the new rules

Each boss has a road (`screens/route.js`): lessons, a guardian, then the boss. A lesson is one small monster: its moving picture, its name, one question, lock, hit. One right answer beats it; after a wrong one it strikes back and another question comes. The practice in the Bách khoa uses the same fight. A passed node gives a piece of the weapon; the guardian passes from 70% of the team answers, a boss from 80%, or from 70% with at most ten points from attack bonuses. `match` in `rules.js` works out a fight under these rules (`law: 2`), `screens/guard.js` plays it; a fight begun under the older rules still opens. There are no fights of single students any more.

Experience is a ledger (`S.ledger`): one entry per intention, the first win of a node only, undone by an opposite entry. `tune()` gives the settings a teacher may change.

Content has a state (`S.review`): draft, reviewed, published. A real class plays only what is published; the practice class (`sand: true`) plays drafts too and is kept apart from every real class. `screens/cast.js` is the TV window (`#tv`): it shows what the class may see and takes no presses.

The save is `ielts-reading-adventure:v2` and `saves2/` in the account. Everything from before the upgrade is read, never written. Two windows cannot both write (`WIN`, `LOCK` in `core.js`).

## Difficulty

The class chooses Dễ, Vừa or Khó before the map (`screens/level.js`, `LEVELS` and `inLevel` in `readings.js`). It decides which bosses, that is which kinds of question, are in play, and the band Claude writes for. Beaten bosses and chosen readings are kept apart per difficulty in `S.lv`. Each difficulty has its own built-in readings: `stockOf(id, level)` takes `SAMPLES_BY[level][id]`, else the boss's first reading (`samples.js` and `lords.js` fit Vừa; the two in `packs.js` serve Khó; the lords in `lords.js` other than `rung`, `dao` and `hang` are kept only for saved fights). Side questions and the lesson come from the first reading at every difficulty. A fight keeps its difficulty in `lv`. A teacher's own reading is used when its `level` is the class's.

## Readings

There are two ways in, both on the screen "Bài đọc":

- **A run of its own** (`screens/trip.js`). One reading, from a file, pasted or written by Claude. If it brings questions (`hasQuestions`), they are copied and split by kind (`byKind`); if not, Claude plans 3 to 5 kinds that suit it and the difficulty (`askPlan`, `takePlan`) and writes them. Each kind is a stage with the boss of that kind, in the order of the game. The reading has `trip: true` and `stages: [boss]`. Progress is kept per class in `S.trips[reading]`; `lane()` in `core.js` gives the place where progress goes, the run while `S.trip` is set and otherwise the map. A run opens no level; experience, damage, MVP and the diary do count, and an individual stage of three questions or more counts as mastery.
- **Level by level**. The card of a level, the preparation screen and the list have "Sửa bài" and "Đổi bài đọc". A reading entered from there (`only: boss`) is played at that level as soon as it has three good questions.

`screens/import.js` opens a PDF or Markdown file (button or drop). `passages` in `readings.js` finds the passages of a test or book with their question numbers and answer key, and the teacher picks one. Claude separates the text from the questions (`askText`) and copies the questions as they are, up to 13, of any kind (`askKeep`); the pack is marked `whole` and can be moved to any boss. Without Claude only the text is split. Pages without a text layer are sent as pictures, at most 12, which needs `sample: { images: true }` in the artifact's declaration.

The teacher's own readings live in `screens/reading.js` (menu "Bài đọc"): paste a text, pick bosses, level and number of questions, let Claude write, then check and correct. The page calls Claude through the artifact's `sample` capability, only on a press and never again by itself; each boss takes two calls, the questions first and the side questions after, and the questions are kept even if the second fails. "Soạn ở nơi khác" gives the same prompt to copy and a box for the answer, for when the page cannot call Claude.

A reading is `{ id, title, text, secs, level, packs: { boss: raw pack }, ts }`, kept in the browser and as its own document `saves2/r-...` in `db`. `S.use = { boss: reading id }` says what each class plays; `packOf(id)` gives that pack, or the built-in one when there is none or fewer than three of its questions can be played. The first change to a built-in reading makes a copy of the teacher's own. A fight keeps the pack it began with (`S.pack`).

A raw pack is `{ groups: [{ t, options, board, limit, info, yn, questions }], quests, focus }`; the top of `readings.js` explains it. In every question `sec` is the paragraph and `hl` the exact words that prove the answer. A NOT GIVEN and a heading are also played without such words (`unproved`), because no sentence need prove them; a NOT GIVEN then shows the nearest sentence. Nothing the AI returns is trusted: `take` drops unknown fields and looks every quote up in the passage, `faults` lists what is wrong with a question, and a question with a hard fault is never played.

Lords mix the kinds of their zone and the final boss mixes them all (`MIX` in `readings.js`). A lord's weapon has the power that suits the question on the sheet, `power` in `KINDS`.

To change a built-in reading, edit its file: `samples.js`, `lords.js` and the `samples-*` files use the raw shape plus `title`, `secs` and `tent` (the optional lesson).

Progress is one JSON object: browser storage always, plus the artifact's `db` (`saves2/main`) when published. A website would replace only `push()` and the loader above it in `core.js`.

## Classes and teams

`screens/class.js` holds every class screen. The class on screen has its data directly in `S` (`cls`, `beaten`, `battle`, `squads`, `log` and the other keys of `freshClass` in `core.js`); the other classes wait in `S.shelf`, so no other screen needs to know there are several. A new per-class key goes into `freshClass`.

There is no attendance (`S.away` in older saves is kept but not read). Teams (`S.squads`) stay until split again. The first student of a team is the captain. A student's part in the team (`part`: sup, mage, fight or tank) is a label kept with the student; damage does not depend on it. `logFight` keeps the last 40 recorded fights of a class, which the student page and the fight list read.

## The boss fight

Before a boss, `screens/path.js` introduces the weapon in a 16:8 frame (`intro/<weapon>` and `predator/<weapon>` pictures when they exist, `lore` and `power` texts in `world.js`), then four small monsters guard it, one side question each. A wrong answer leaves the monster standing and it returns with another question; when all are down the weapon awakens. The teacher can skip the introduction and open the weapon by hand. The weapon is for one fight: leaving the fight puts it away (`S.arms`).

Each weapon has a power, used once per fight by the class or by each team while a question is open, and once more for every recharge bonus: for gaps and headings only the words in the pack's `focus` stay on the sheet, the other kinds have their own (`power` in `KINDS`).

Each of the eight animals has a talent and its own chances to dodge and to strike a critical hit (`TRAITS` in `rules.js`, in the order of `ART.SPECIES`). A fight notes who plays which animal in `b.sp` and the dice of each question in `r.luck`, thrown once when the blow falls, so corrections keep the luck. A student's animal is `hero.sp`; a team's is `sp` in `S.squads`, or else its captain's, never the same as another team's (`teamSps`). The numbers grow with the student's rank from C to S; a team fights with the average rank of the members who are present (`teamRank`).

Rank comes from experience (`gains` in `screens/battle.js`, `gain` in `rules.js`, `xp` and `ranks` in `content/world.js`). A boss that falls pays its worth (by zone, more for lords and harder readings) times the share of right answers: a student's own when alone, in a team the boss's experience is earned once per team, by the team's right answers, and divided equally, the captain taking 1.5 shares (`shares`). The same boss again pays half, or the difference when that is more. Runs made from a reading pay too. `s.xp` holds the sum, `s.best` the best per boss; a save from before gets both from its mastered bosses (`xpOf`) and never drops a rank. `screens/heroes.js` is the heroes' hall. Mastery per kind (`s.rec`) is separate.

Twelve bonuses, with no limit on how many a fight gives; the collection lists them. A bonus still in hand can be given to another team or student (`give` in `rules.js`), right after the wheel or before a question. A bonus works for the student or team that earned it and is shown on that hero only (`holding` in `battle.js`); a hint, more time and a recharge help the whole class. `power` lasts two questions, `armor` stands its owner up again once. `flare` is the banner that calls out a critical hit, a dodge, a shield or a revival. `combo`, `hint` and `time` work on the next question that is not skipped (`carried`) and are not drawn when there is none; `mirror` stops a blow like `guard` and `stun` and sends damage back; `treasure` adds 20 damage at once.

The opening screen shows the classes; "+ Thêm lớp" opens an empty list, and "Lưu, thêm lớp nữa" goes on with the next one (12 classes at most). When most names saved over a class are not in it, the game asks whether they are another class (`which`). The untouched sample class (`isSample`) makes room for the first real one. In the account a document holds 256 KB at most, so each waiting class is a document of its own, `saves/c-<class>`, and `saves/main` lists them in `parts` (`pushAll`, `pullAll` in `core.js`); older saves with every class inside `saves/main` still open.

## Opening and ending

`screens/story.js`: the opening, once per class (`S.told`); the ending when every boss of a difficulty has fallen (`finished`, `S.ended`); `tripend`, the summary of a run made from one reading; and `recap`, "Chốt bài", after a recorded fight: the class says the steps of the kind of question (`WAYS`) before they are turned over, and sees the two questions it missed most with evidence and paraphrase. Pages turn only when the teacher presses. Pictures: `intro/story-1` to `-4`, `intro/ending-1`, `-2`; without them a background of the game stands in.

"Nhập danh sách học sinh" (opening screen, hall, class list, preparation of an individual fight) shows one box per student. A changed name keeps that student's progress; a list pasted into the first box replaces the class, and students are recognised by name.

In solo everyone present stands on the field with their name (`CROWD` in `screens/battle.js` sets the rows); with teams, each team's captain stands under the team's name. A finished team fight goes to `cheer`, which celebrates the team with the most damage, before the result.

After the marking the right answers land first, then the boss strikes back by itself at the teams that were wrong. It waits while an explanation is open. The timer and the next question always stay with the teacher.

In the team modes the right answers strike one team after another, each hero with the move of its animal (`skills` in `world.js`, `MOVE` in `anim.js`); in the solo mode the class leaps in together. "The show" in `battle.js` only acts out what `rules.js` has already worked out, so the teacher can skip it at any moment.

In solo every student has hearts of their own, 3, or 5 from ten questions on, and the boss strikes every student who was wrong. In the other modes the team has the hearts. With no hearts left a student or team is taken down by tentacles (`takedown` in `battle.js`; `scene/takedown`, `prop/tentacle-front`, `prop/tentacle-back`) and stands up at the next question with one heart. Missing that one puts them out. The teacher can bring back one, or all, with a chosen number of hearts (`revive` on the question's record). Teams that are out do not weigh on the others; a student who is out counts as wrong until revived. The class loses at once only when everybody is out.

A team question goes in three steps (`r.step`): `alone`, where nothing can be entered; `talk`, 30 seconds, where the answers are entered; `lock`, where one student of each team is named to explain (`r.call`, whoever was named least in this fight; a press on the name picks another).

Quick teaching (`S.quick`, the button "Dạy nhanh" on the map and before a fight, for every class): a boss that has fallen before is met without its monsters (`enter` in `core.js`), the show runs with less waiting, the take-down is left out, and every team's answer is entered on one panel (`quickAns`), which also skips the `lock` step.

`screens/probe.js`, "Tự làm đoạn mới", from the recap: two or three questions of the same kind on a short text from `content/checks.js`, answered alone. The marks go to `s.alone[boss] = [right, asked]` and are shown on the student's page and in the class table; rank and "Đã nắm" stay as they are. `S.probed` counts the texts a class has had.

`screens/print.js`, "In bài đọc": the passage of a boss as an A4 PDF with paragraph letters and a table for answers and evidence.

`screens/battle.js` opens with the steps of one question; `rules.js` opens with the rule for the boss's HP. At 0:00 the game only rings and offers a button.

The teacher can enter the answer of the class or of each team, typed or picked from the options; opening the answer then marks them, and every mark can still be changed. A question's optional `also` lists other accepted answers. The boss defends itself against 10% of the blows at full health, rising to 40% as it weakens (`defends` in `rules.js`): half are dodged, half are countered, which halves the damage and costs a heart, never the last one. A critical hit always lands.

`content/sounds.js` names the recordings to play; anything not named there, or whose file is missing, uses a synthesised stand-in. The recordings in `sound/` are not in this public repository; the live copies are in the project files. `tools/sound.sh FOLDER` brings new WAV files in at an even level.

## Illustrations

Characters, islands, weapons and scenes are painted image files, never drawn in code. CSS, SVG and JavaScript are for the interface only.

- `assets.js` is the manifest: every picture's file name, size, use and a description for the image generator. The game shows the same list under "Danh sách ảnh".
- `python3 tools/art.py FOLDER` brings PNG or WebP files in from a folder, checks name, size and transparency, saves WebP into `art/` and rewrites `art/files.js`. Without a folder it only checks and rewrites.
- `art/draft/` holds stand-ins cut from concept sheets. They are shown until the finished file is in `art/`, and never counted as done.
- `anim.js` moves each single picture in thin strips (breathing, bending, flapping); every boss has a line in `LIFE`, moves are in `ACT`. `boss/<id>-hit`, `-attack` and `-defeat` pictures are swapped in during those moves when they exist: same canvas, same ground line.
- `rig.js` draws a character part by part on a 1024 grid, `puppet.js` poses it, and `content/puppets.js` lists the parts, joints and moves of all 15 bosses; the pictures are `art/part/<id>-*`. `tools/art.py` packs them into one sheet per character, `art/sheet/<id>.webp`; the game loads only the sheets, so `art/part` is not uploaded (an artifact holds at most 512 files). A character with a part missing uses its single picture and the strips.
- `puppet.js` moves characters that stand on two legs (heroes and bosses); `content/puppets.js` says where each part sits. A hero is an animal (four heads, tail) plus the clothes of a rank (body, arms, legs, cape, hat, what it carries), so 8 animals and 7 sets of clothes cover all 56. New sheets are cut with `tools/cut.py`, then brought in with `tools/art.py`. `ANIM.frame(m, act, t)` draws one still moment, for checking poses.
- `diagram/<name>` is a picture for a diagram question, without words. A board names it in `pic`, each question has `pin: [number x, y, part x, y]` in picture pixels, and `diagram()` in `screens/battle.js` lays the numbers over it and writes the found words. Without `pic`, or without the file, the labels show as a list.
- A missing picture shows a labelled placeholder. An `optional` one is left out.
- Heroes: one tight crop per rank, all seven cut from one sheet at one scale. The game sizes them against rank C, so replace a species as a whole set.
- Heroes: `content/puppets.js` puts every animal (`ANIMAL`: four heads and a tail) into the clothes of every rank (`RANK`), so 8 heads and 7 sets of clothes make all 56. `node tools/stills.js FOLDER` then draws their single pictures. A hero without parts (rank S for now) still uses its one picture, and rank C the drawn poses `hero/<animal>-c-wind`, `-attack`, `-hit`, `-ko`, `-win`. `skill/<animal>` replaces the effect sheet of an attack.
- `scene/page` is the frame of the reading sheet (stretched between its corners) and `scene/library` the picture behind it; without them the old parchment shows.
- The map (`screens/map.js`, `css/map.css`): 15 stages laid out in `land` of `content/world.js` (`at`: middle, size, walking direction), from the front row up to the cathedral far behind. A stage is a floating island (`art/map/isle-*`, the island of its zone in its own colours) with the boss and the guardian; the road leads to it over stepping stones cut from that island (`stone-*`), lane behind lane; layers move at different speeds. A stage that is not open lies under fog (`art/map/fog-*`) that opens under the pointer, a finger or the keyboard. The large sign is `en` of the boss, never under 20px. `python3 tools/mapart.py` cuts these pictures from the islands and the opening painting. Moved by dragging, wheel, two fingers, arrow keys, buttons and the small map. Monsters come from `CURR.branches`: one branch for each kind of question, the same list as the road screen, the book of monsters and the pieces of a weapon. A node is the skill where it comes first on an island (`M03`) and route-skill after that (`YNNG-M03`), each passed on its own; `SAVE.branches` gives older saves the second one, without experience. `way.off` holds the branches a class does not learn. Check with `node smoke-map.js`.
- What a question shows before its answer is open: `RD.scope` and `RD.selfFind` (the teacher's choice `S.scope`), the same for a whole group, never from the answer. The boss's task for a question: `RD.trick` with `SPELL.tricks`. Check with `node smoke-sheet.js` and `sheet.test.js`.
- `content/monsters.js` does the same for the 24 small monsters (`monster/m01` to `m24`) and the 4 guardians (`guard/<zone>`): places of the parts, joints, and what each one does when it waits, strikes, is hit and falls.
- Direction of a blow: `ANIM.play(el, move, { dir })` with `dir` -1 (target on the left) or 1 (right). The body turns to that side for the moves in `AIMS` and leans into the blow; `aimBolt` in `screens/battle.js` sends the effect from the boss to the hero at the matching angle. All rigs of bosses and monsters are drawn facing left.
- `art/vfx/own-<boss>.webp` and `own-guard-<zone>.webp` are the character's own blow (`A.blowOf`); without one, `bossFx` is used, which also names the sound.
- `art/vfx/` holds effect sheets, 8 frames in a 4 by 2 grid. `fx` and `bossFx` in `world.js` choose one per weapon and per boss.
- Paintings are not in this public repository; the live copies are in the project files. `tools/map-fog.py` made the fog plates in `img/` from the one-piece painting. `img/u-*.webp` are interface textures.

## On the class screen

The stage is 1280 x 720 and scales to the window; a 4:3 projector shows bars above and below. The reading takes the largest size that fits (`after.battle` in `screens/battle.js`); when that is under 24px the lines move closer together, and with the answer open it stays at 20px or more and scrolls to the evidence. Tight places show the given name alone, or two words when it is shared (`brief` in `core.js`). A bonus without a picture shows its name.

## Checks

All commands and what each covers are in [docs/TIEN-DO.md](docs/TIEN-DO.md). The browser checks take a folder for pictures, or `-`, and can run side by side.

Speed: `anim.js` measures the screen. A crowd (more than 9 figures) is painted in turns, nothing is painted behind the reading sheet or the take-down, and a slow computer gets more turns, smaller canvases and no glows (`.slow` on `<html>`). Reading text never goes below 20 to 22px (`LEAST` in `screens/battle.js`); a longer reading scrolls.
