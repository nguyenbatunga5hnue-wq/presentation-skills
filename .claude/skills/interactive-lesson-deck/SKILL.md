---
name: interactive-lesson-deck
description: Turn a lesson plan (giáo án), a textbook unit or a teacher's outline into an interactive, teacher-controlled HTML slide deck in the user's house style — build-step animations, sound effects, a group scoreboard reachable from any slide, countdown timers for group work, clickable reveal of answers, flip cards, real-map and 3D point-of-view scenes, a draggable figure with a "describe the route" checker, textbook exercise slides with their own audio, subtitles and A/B/C answer picking, IELTS Writing Task 1 chart lessons (charts redrawn as SVG that zoom in and out on each analysis step, one block of theory per step, sentence-by-sentence guided writing with a box for the class's own sentence before the suggested one), vocabulary and speaking lessons (a timed vocab check of the previous unit in Beginner / Intermediate / Advanced packs with random words, illustrated animated word cards with audio, picture guessing games, word–meaning matching, a speaking challenge with must-use words and a discourse-marker bonus, no gap-fills), IELTS Reading Matching Headings lessons (a 6-step method: read headings, mark keywords, group headings into families, read the paragraph, summarise its main idea, choose the heading; a per-paragraph solver that keeps the heading groups on screen so the class picks the group first, with key-sentence highlighting, trap marking and why-not notes), IELTS Writing Task 2 foundational-knowledge topic decks ("làm chuyên đề N kiến thức nền": read tổng quan.md and 30 SI.md, house-metaphor intro, Super Ideas, brainstorm to paragraph), animated SVG motion graphics instead of emoji icons, a teacher edit mode that saves into the artifact, a companion student worksheet, and a single-file offline export. Use when the user asks for slides, a deck, a presentation or "bài thuyết trình / slides dạy học" for a lesson, says "làm slides theo phong cách của tôi", shares a lesson plan link or textbook PDF and wants it taught on screen, or asks to export such a deck as one HTML file. For reviewing a full IELTS Listening test with its audio, use ielts-listening-review instead.
---

# Interactive lesson deck (teacher's house style)

One HTML page, published as an Artifact (plus an optional offline file). The teacher drives
everything; students watch the projector. Reference builds:
- `examples/map-labelling/` (IELTS Listening Unit 4, Map Labelling, 90-minute lesson for band 3.0).
- `lessons/wt1-overview-body/` at the repo root (IELTS Writing Task 1, overview + body
  paragraphs, two modules: trend / no trend). Copy it for any chart, table or writing lesson:
  it holds the chart engines with zoom, the one-block-at-a-time layout, the guided sentence
  writing and the teacher edit mode described below.
- `lessons/speaking-u3-work-study/` (IELTS Speaking Part 1, Work & study, EPACT; approved by
  the teacher). Copy it for any vocabulary or speaking lesson: review boards of every earlier
  unit, vocab-check packs with a timer and a unit filter, a sentence check, illustrated word
  cards, a computer-drawn draw-and-guess game, matching, strategy phrase slides, guided
  practice and a speaking challenge with must-use words. `lessons/speaking-u2-leisure/` is
  the older Unit 2 build. See
  "Vocabulary and speaking lessons" below.
- `lessons/reading-matching-headings/` (IELTS Reading, Matching Headings, 5 passages of one
  textbook unit). Copy it for any reading task that matches paragraphs to headings or
  information to categories: see "Reading lessons" below.
- `lessons/wt2-foundational-knowledge/` (IELTS Writing Task 2, chuyên đề 1 Chính phủ & ngân
  sách: house-metaphor intro, today's axis, 6 Super Ideas recap, worked prompt from brainstorm
  to paragraph). Use it for any "kiến thức nền" topic deck: see "Foundational knowledge
  lessons" below.

## House style (what the user has asked for, in their words, over several rounds)

- **Teacher controls everything.** Nothing autoplays or auto-advances. Answers, clues and
  traps stay hidden until clicked. → / ← move through build steps first, then slides.
- **A title only when it carries content** ("slide bạn làm luôn có những title của từng phần
  không cần thiết, lúc nào tôi cũng phải xoá đi"; "ghi hay không tuỳ thuộc vào độ quan trọng,
  thuật ngữ, khó hiểu thì nên ghi, tên các hoạt động dạy thì không cần").
  - No section divider slides: ONE deck title slide (slide 1), the scoreboard, then content
    slides back to back; no "Phần 1 · …" / "M1 ·" label on any slide. Parts show only in the
    jump list, through a `data-title` prefix (`P1 · …`), which the class never sees.
  - No heading that only names the teaching activity or the game ("Chọn gói câu hỏi",
    "Nối từ với nghĩa", "Lật ô đoán từ", "Thử thách nói", "Đặt câu với từ cho sẵn"): leave
    the `<h2>` empty (`.hdr h2:empty` hides it, the tools stay on the right).
  - Keep a heading that teaches: a key term or concept, something hard to grasp, the
    question being answered, a category of words ("E · Example", "EPACT" with each letter
    explained, "Collocations", "Majors", "What field do you want to work in?").
- **No eyebrow, subtitle, instruction line, hint line, legend or footnote** on content
  slides. Do not add a "lesson agenda" slide: the plan is for the teacher, not the class.
- **Every concept is illustrated in motion**, not listed: build it step by step, with a
  sound effect on each step (`SFX.pop/ding/chime/whoosh/thud/tick/zip/pour/splash/cheer`).
- **Group scoreboard** on slide 2, names and scores typed in place, reachable from any
  slide with **B** (and back to the same slide), plus a small "Điểm nhanh" panel.
- **Group activities get countdown timers** (ring timer with a sound at the end).
- **Real material over invented material.** Use the textbook's own maps/questions when the
  user provides the book (extract with `pdfimages -png`, page images with `pdftoppm`), and
  real photos for "in real life" slides (Wikimedia Commons, licence noted). Never invent
  answers silently: say which answers you derived and which you are unsure of.
- Vietnamese UI text, English examples; British English in IELTS material
  (lift, chemist, car park, toilets, petrol station).
- Text must fit inside its panel at 1280×720; trim content before shrinking type.
  Readable labels on maps (road names on a dark pill, never on the lane markings).
- **No emoji or icon glyphs as pictures** ("không sử dụng các icon, thay vào đó hãy sử dụng
  motion graphics"): draw a small animated SVG for each idea instead (clock hands turning,
  bars growing, a balance tilting, dominoes falling, a battery charging). Keep them in the
  lesson's `pics.js` and fill `[data-mg]` spans from it; see "Motion graphics" below.
  Text symbols (✗ ✓ → ①) are fine.
- **The teacher can edit the deck** (✎ Sửa / phím E) and save it into the artifact; see
  "Teacher edit mode" below. Every new deck gets it.

## Slide layout (asked for after the first WT1 draft: "slide còn nhiều khoảng trống")

- **One object, one block of theory per step.** Do not stack a whole table, list or
  paragraph set on one slide. Put the step cards in `<div class="one">` with children
  `data-o="1"`, `data-o="2"`…: only the card for the current step shows, the previous one
  slides out. Use `data-s` (cumulative reveal) only for short lists that must be compared.
- **Big type, filled space.** Body text ≈ 1.75–2cqi, key line (`.big`) 2.6–3.3cqi, cards
  1.9–2.5cqi. A text-only `.one` slide uses the larger sizes. If a slide still shows wide empty
  bands at 1280×720, enlarge the type or the chart before adding content.
- **Analysis layout** (`.ana`): chart left about 60%, the step card right. Wide charts
  (three pies in a row) use `.ana.col`: chart on top, card below. A narrow box gets a compact
  chart layout (pies in a triangle, `PieChart(svg,cfg,{tri:true})`), never a shrunken row.
- **Modules.** A lesson that covers two kinds of material (charts with / without a trend)
  is ONE deck with no divider slide between modules; `data-title` starts with `M1 ·` / `M2 ·`
  so the jump list reads by module. Each module runs: recognise → overview formula → worked
  analysis → language (flip cards) → quick practice → body-paragraph methods → guided writing.

## Vocabulary and speaking lessons (Speaking U1–U3 pattern)

What the user asked for, in their words: "Bỏ qua các chỗ hướng dẫn, tips, focus vào phần dạy
từ - thực hành. Bỏ tất cả các bài điền từ, làm từ vựng kiểu explicit và tương tác"; "tham
khảo cách dạy từ mới ở slide html trước tôi gửi" (the Unit 1 deck). Unit 3: "trước khi vào
bài chính hãy làm 1 mục kiểm tra lại toàn bộ từ vựng cho unit 1 và 2, sau kiểm tra từ có
phần kiểm tra câu dùng từ đã cho". **Copy `lessons/speaking-u3-work-study/`** (the newest,
approved build); `lessons/speaking-u2-leisure/` is the older one.

Running order of a unit deck (no divider slides between parts, see the title rule):
title → scoreboard → review of ALL earlier units' words → sentence check → the new unit's
words (cards, draw-and-guess, matching) → the unit's speaking strategy (phrase slides) →
guided practice of the book's questions → speaking challenge.

- **No gap-fill exercises** (no blanks in sentences or passages, no missing-letter
  collocations), and no instruction / tips / definition slides. Keep every speaking task.
  The book's gap-fill passages become **model answers**: full text, the target words
  underlined; clicking a word shows its Vietnamese meaning in a chip above it and reads it
  aloud; "🔊 Nghe cả đoạn" reads the whole answer. Short gap-fill **sentences** (a "complete
  the sentences" exercise) are dropped, not turned into "Words in use" slides: Tino removed
  those ("Bỏ các bài luyện tập word in use"); reuse the sentences as the cards' examples.
- **Review of every earlier unit first.** Keep each unit's word list in `main.js` as data
  (`U1`, `U2`… word → [IPA, Vietnamese, example, synonyms]) and carry the lists forward to the
  next unit's deck. One board slide per earlier unit shows all its words as tiles (`.allg`):
  click a tile to flip to the meaning and hear the word; "Đổi chiều" switches to Vietnamese
  → English; Hiện hết / Úp hết.
- **Sentence check after the word review** (two slides, both data-driven, group chips +
  "Cộng vào bảng điểm"):
  - *Đúng hay sai?* (`TF`): a sentence using an earlier word, the word underlined; the class
    votes ✓ Đúng / ✗ Sai; wrong ones show the corrected sentence (fix in green) and a one-line
    Vietnamese reason (meaning, preposition, V-ing…). +1 right verdict, +1 correct fix.
    About half the sentences are wrong; dots coloured by unit; 🎲 Bốc thăm.
  - *Đặt câu với từ cho sẵn*: two random earlier words (IPA, 🔊, meaning hidden until
    clicked), a typing box, checklist Đúng nghĩa / Đúng dạng từ – giới từ / Đúng ngữ pháp
    (+1 each), "Câu mẫu" shows the words' example sentences.
  A Unit 1 / Unit 2 / Cả hai filter on the packs slide also filters these two slides.
- **Vocabulary check packs** (after the boards), as three packs on one slide (big coloured
  cards; clicking one opens its quiz slide), drawing from every earlier unit:
  | Pack | Task per word | Points | Words | Time |
  |---|---|---|---|---|
  | Beginner | meaning + first letter shown → say the word | 1 | 5 | 5 s |
  | Intermediate | word + IPA + 🔊 → say the meaning (½) and a sentence (½) | 1 | 7 | 5 s |
  | Advanced | audio only (🔊, 0.6×) → meaning (½), synonym (½), sentence (1) | 2 | 5 | 10 s |
  Max 5 / 7 / 10. **Each time a pack is chosen, its words are drawn at random** from a pool
  of the previous unit's words (pool ≈ 3× the pack size; Advanced only from words with a
  synonym); "🔀 Bộ từ mới" redraws. The quiz card copies a TikTok "guess the word" card:
  dark rounded card, "WORD 2 OF 5 · GUESS THE WORD", first letter + one dash per letter,
  the meaning in yellow italics, a white bar running down, "You have N seconds".
  **The timer runs by itself once started** (asked for, the one exception to "nothing
  autoplays"): ▶ / Space starts the run, the bar shrinks continuously (one CSS transition of
  the remaining seconds), tick sounds in the last 3 s, buzzer at 0, then the answer shows
  by itself; → moves to the next word and its countdown starts automatically. The panel
  on the right: one toggle per task with its points, running total, group chips, "Cộng vào
  bảng điểm" (adds the total to the scoreboard by clicking a hidden `[data-sc][data-gi]`
  button the scoreboard runtime already listens to).
- **Teaching new words explicitly** (as in Unit 1): flip cards, 4–5 per row, two rows:
  front = an animated SVG picture of the word, the word, part of speech · IPA, a 🔊 icon
  (speechSynthesis, en-GB voice); back = Vietnamese meaning + an example sentence, taken
  from the book's own exercises where possible. Activities that the book shows as photos
  keep the photos (photo front, word + meaning back).
- **Pictures**: `pics.js` in the lesson folder (`window.PICS[key]` → SVG). Copy the drawing
  kit from `lessons/speaking-u2-leisure/pics.js` (palette `K`, `A()` animated group,
  `person()`, `book/openBook/note/heart/cloud/star/phone/clock/tree/bike/ball…`, `svg()`;
  viewBox 400×300, ground at y = 250) and add one entry per word; the `.a-*` animation
  classes are in that lesson's `extra.css`. A collocation gets its own picture.
- **Games after the cards**, all teacher-driven:
  - *Máy vẽ – đoán từ* (the picture game; it replaces the older tile and torch games).
    Tino: "máy tự vẽ, vẽ dần dần để học sinh đoán, không 1 phát vẽ full luôn". The computer
    draws the word's `PICS` picture one shape at a time: every leaf shape (rect, circle,
    ellipse, path, line, polyline, text) is hidden (`visibility`, not `opacity`, so shapes
    that carry their own `opacity` attribute keep it), then traced by a pencil clone
    (`pathLength="1"`, `stroke-dashoffset` 1 → 0) and coloured in; the picture's own `.a-*`
    animations are off (`.sketch`) until the drawing ends. ▶ / Space draws and pauses, "+1
    nét" adds one shape, speeds Chậm / Vừa / Nhanh, sets Từ vựng / Collocations / topic set,
    progress bar "Đã vẽ n%". Hints: Số chữ cái, Chữ cái đầu, Nghĩa, Đáp án. **Early guesses
    score more**: ≤ 40 % drawn → +3, ≤ 75 % → +2, later → +1; pick the group and press
    "… đoán đúng · +N" (adds to the scoreboard, finishes the picture, shows and reads the
    word). Nothing starts until the teacher presses ▶. Students do not draw.
  - *Nối từ – nghĩa*: shuffled words left, meanings right; click one on each side; right →
    both turn green and fade, wrong → shake + buzz; "Đã nối n / 8"; ↺ reshuffles.
- **The unit's speaking strategy** (discourse markers in U2, EPACT in U3) as phrase slides:
  one slide that builds the acronym letter by letter with a motion graphic each (its title
  stays: it explains a term), then one slide per letter: a short Q/A on the unit's topic with
  the phrases clickable to underline, and the book's phrase lists revealed step by step
  (blanks filled; say which fills you derived).
- **Guided practice** (`PR`): one slide for all the book's practice questions (question as
  the heading, dots, ‹ ›), the technique letters lit for that question, "Gợi ý ý tưởng" shows
  the book's suggested ideas, a typing box, "Gợi ý" shows a model answer with the strategy
  phrases in orange and the unit's words in bold; 2-minute timer reset per question.
- **Speaking challenge** ("Thử thách nói · 3 từ bắt buộc") replaces the book's practice
  pages: one slide, all the book's Part 1 questions (dots 1–N, ‹ ›, 🎲 Bốc thăm), each with
  three must-use words of the unit as big chips (click when said: +1 each, cheer at 3/3)
  and the unit's strategy phrases in rows (U2: discourse markers Opening / Clarifying /
  Adding, +1 each; U3: EPACT rows E P A C T, +1 per technique used), bonus capped at +3. Score panel (Từ bắt buộc · Bonus DM · Tổng), group chips,
  "Cộng vào bảng điểm", a 1-minute timer that resets on each new question, "Gợi ý" shows a
  model answer that uses the three words, markers highlighted.

## Reading lessons (Matching Headings pattern)

What the user asked for: "bỏ qua các phần tactics mà tập trung hướng dẫn cách làm, cách chọn ra
main ideas"; method = "Đọc các headings trước – gạch keywords – nhóm và phân loại các headings
(nếu được) – đọc đoạn văn – tóm tắt ý chính của đoạn văn – chọn heading tương ứng"; then "lúc
làm bài, hãy giữ nguyên phần groups của các headings để học sinh có thể loại trừ và chọn trong
groups trước". Build: `lessons/reading-matching-headings/`.

- **Drop the book's Tips and tactics page; keep every passage and exercise** (sample task,
  skills-building exercises, both practice tasks, the self-assessment).
- **Part 1 · method, one concept per slide, all built step by step:**
  1. *6 bước*: six cards in two rows, "Trước khi đọc đoạn văn" (1–3) and "Lặp lại với từng
     đoạn" (4–6), each with its motion graphic.
  2. *Ý chính = Chủ đề + Trọng tâm* (topic + focus): formula cards, a short demo paragraph
     with topic words blue and focus phrases orange, the resulting heading, then "headings
     share the topic, differ in the focus → the focus words are the keywords".
  3. *Heading phải "che" cả đoạn*: an umbrella (the heading) over four sentence cards; four
     steps try too narrow / off-topic / right topic wrong focus / just right; covered cards
     turn green, uncovered ones wobble.
  4. *Ý chính nằm ở đâu*: a paragraph drawn as bars (topic sentence, details, However/But
     turn, closing sentence), one highlighted per step with its card.
  5. *Các "họ" heading*: 8 flip cards (history, reasons, types, evidence, problems,
     comparison, solutions/future, views); back = family name + the signal words to expect
     in the paragraph.
  The demo paragraph is invented so it does not give away an exercise answer; say so.
- **Per passage with a shared heading list, three slides** (generated from data `T[task]`):
  - *Bước 1–2 · keywords*: headings large; step 1 strikes the common topic words (markup
    `{…}`), step 2 highlights the focus keywords (markup `[…]`); every word is clickable to
    underline with the class. Timer 2′.
  - *Bước 3 · nhóm*: group boxes (motion graphic, Vietnamese + English name, the headings'
    numerals with their keywords, "Trong đoạn: …" signal words) appear one per step; each
    heading row takes its group's colour and name. Groups are pairs that must be told
    apart (age established vs disagreement about age), so the last choice is between 2–3.
  - *Bước 4–6 · solver*: paragraph left (tabs A–E show the answer once found), right:
    flow chips ④ Đọc · ⑤ Tóm tắt · ⑥ Chọn nhóm · → Heading, the class's summary box then
    the suggested summary (focus word in bold capitals), the headings **listed under their
    groups**. Steps per paragraph: plain → key sentences highlighted (`[[…]]`, rest greyed)
    → suggested summary → correct group picked (others fade and collapse to one line of
    numerals) → answer (correct heading green; trap headings dashed orange with a ✗ note;
    trap phrases in the paragraph `{{…}}` wavy-underlined). Clicking a group header or a
    heading checks it: right → ding and jump to that step; wrong → shake, buzz and a hint.
    Headings used by finished paragraphs fade with the paragraph letter. Timers 5′/10′.
- **Exercises with their own options per paragraph** ("which heading, i or ii?") use the
  same solver without groups (`opts` per paragraph; Keywords button toggles highlighting).
- Write a why-not note for every tempting wrong heading; these carry the book's pair
  discussions ("why is the other heading wrong?"). Answers are derived when the PDF has no
  key: list them to the user to check.
- Paragraph text size steps down by length (`.long` > 780 chars, `.xlong` > 1000) so the
  longest paragraph fits without scrolling at 1280×720.

## Motion graphics

`pics.js` defines `window.MG[key]` = an SVG string (viewBox 120×90, flat shapes in the deck's
palette); `fillMG(root)` fills every empty `<span class="mg" data-mg="key">`, also inside
content rendered later. Animations are `.m-*` classes in `extra.css`, looping slowly (2–4 s),
off under `prefers-reduced-motion`. Size the span per place (`.st6 .mg`, `.fc .f .mg`,
`.gt .mg`, `.hgh .mg`). Set `transform-box:fill-box` only on the animated `.m-*` elements:
set on every child it also moves the origin of `transform="rotate(a cx cy)"` attributes
(the clock's tick marks scattered). For a rotation about a fixed point use
`transform-box:view-box;transform-origin:60px 24px`.

## Chart analysis (WT1 pattern)

- **Redraw the task's charts as SVG from their numbers** (line, grouped bar, pies in
  `main.js`; a table as an HTML `<table class="wt">`), never as a static image: lines draw in,
  bars grow, slices sweep, and every point can be marked. Read the values off the user's image,
  check that parts add up (each bar year or pie = 100%), and say which values you estimated.
  Do not reuse the source image when it carries a watermark.
- **Zoom in and out on every analysis step** so the back row can read it: each step calls
  `chart.zoom(box)` (animated `viewBox`) on what the card talks about — the x-axis, the start
  points, the end points, a crossing, one bar group (`zc([...keys])`), one pie (`zp(i)`), a
  table row or a pair of cells (`Zoomer.to(block(rows,cols))`, which keeps the row and column
  labels in view). The last step of an analysis zooms back out. Clicking anywhere on a chart
  zooms 2.2× there; clicking again zooms out.
- Per step, besides the zoom: dim the series not discussed (`focus`), ring + tag the points
  named (`mark`), highlight the segment (`seg`), shade a period, add ↑/↓ end tags. Overlays
  belong to the current step only; the step function rebuilds them from scratch.
- For "write horizontally, largest first", sort the row's values as chips that slide into
  order (FLIP animation); for "write vertically, compare pairs", zoom to one pair of cells per step.
- Analyse before you teach the sentence: card = what the zoom shows (names and numbers),
  the next card = the sentence built from it.

## Guided writing, sentence by sentence (asked for: "không show luôn câu mẫu")

Never show the model answer first. The writing part of a module is four slides:
1. **Phân tích** — zoom on each object in turn, one card each (numbers, trend, rank).
2. **Định hướng** — what the overview's two sentences say, how the body is split and why
   (the chart regroups/brackets the objects), which method, and how many sentences per paragraph.
3. **Lập câu** — one line per paragraph listing what each sentence says (①②③), no models.
4. **Viết** — one slide per paragraph, one sentence per step: the sentence's content
   (`.plan`), a suggested structure (`.hint`, a frame with "…"), an empty dashed box (`.wbox`,
   always editable) where the teacher or a student types the class's sentence FIRST, then a
   "Gợi ý" button that reveals the suggested sentence (`.sug`). The chart on the left zooms to
   that sentence's data. The last step ("Cả đoạn") goes full width and shows the class's
   sentences joined as a paragraph beside the suggested paragraph (hidden until clicked).
Each writing slide carries a timer. Each body sentence must hold a number, a trend/time and
a comparison.

## Foundational knowledge lessons (WT2 chuyên đề pattern)

For a Writing Task 2 topic deck ("kiến thức nền", one chuyên đề per trục). Reference:
`lessons/wt2-foundational-knowledge/`, built for chuyên đề 1 (Chính phủ & ngân sách) and
approved after six rounds of feedback. When the teacher gives their own deck, edit their
slides in place; the parts below plug in.
**Workflow for a new chuyên đề** ("làm chuyên đề N kiến thức nền", "foundational knowledge
trục N"). The teacher's sources live in the project files:
1. **Read `tổng quan.md` first.** Find the trục: its row in "Bản đồ 6 trục" gives the core
   question, the khung tư duy and the topic groups. Also read "Cách dạy một chuyên đề", which
   gives the 4 steps per knowledge block (hỏi trước → giảng và chốt → luyện từ → ra ý), and the
   prompt types. Classify a prompt by the issue it debates, not by its keywords.
2. **Read `30 SI.md` and keep only this trục's group** ("Nhóm N"). For each idea take its
   number, English and Vietnamese names, hiểu đơn giản, ví dụ, dùng cho, the mechanism
   (A → B → C), the câu dùng trong bài and its opposite pair ("Các cặp nguyên lý đối nhau").
   Number and name the ideas exactly as the file does. If `tổng quan.md` lists a different
   set for the trục, follow `30 SI.md` and tell the teacher.
3. **Read the chuyên đề file** (`chuyên đề 1.md`, `Công nghệ CĐ 2.md`, …):
   - 1 Khung tư duy gives the 3 brainstorm questions;
   - each 2.x knowledge block becomes the knowledge slides, with its câu hỏi mở đầu, giảng,
     từ vựng trọng tâm (the vocab bank) and ý dùng trong bài;
   - 2.x Phiên họp gives the city council;
   - Tự chốt Super Ideas, Áp dụng mẫu and Đề luyện tập give the practice prompts and the
     worked example.
4. **Build in the deck order below**, reusing `lessons/wt2-foundational-knowledge/`:
   - house intro (same metaphor; only the axis label changes);
   - "Hôm nay: Trục N" with the trục's question, its knowledge blocks and its 3 questions;
   - knowledge slides with no repeated topic, then the council;
   - the trục's Super Ideas recap, with details from `30 SI.md`;
   - practice: read the prompt (tầng 1) → brainstorm house (tầng 2, 3 questions) → sort
     ideas onto the Super Ideas (tầng 3) → argument chain → sentence-by-sentence writing →
     model last.
   The vocab bank is the chuyên đề's từ vựng trọng tâm. Offer the note sheet as a Claude Doc:
   Vietnamese meaning with the English left blank, plus a blank Super Ideas table (name ·
   mechanism · example).


**The house metaphor (the teacher's final mapping, use these words):**
- kiến thức nền = gạch (bricks);
- 6 trục = nền móng (foundation);
- Super Ideas = ý tưởng chính, cốt lõi, drawn as the pillars (cột) between foundation and walls;
- khung tư duy = đọc bản vẽ (reading the blueprint), in three floors:
  - tầng 1: read the prompt (dạng câu hỏi / đối tượng / phạm vi);
  - tầng 2: use the axis's 3 questions to brainstorm;
  - tầng 3: use Super Ideas to explain why;
- tuyến tính = laying bricks in the right order, so finishing storey 1 tells you the order of storey 2;
- theme–rheme = xi măng, vữa (mortar joining the bricks).

**Deck order:**
1. **House intro.** Two slides: a title slide, then one SVG scene with a camera that zooms to
   each part, one step per term. Each step shows only a one-line caption ("6 trục = nền
   móng"), plus a 3-row blueprint card for tầng 1–3 and a mortar close-up for theme–rheme
   (the same 3 sentences with and without linking). The last step zooms out to the whole
   house with labels. Make it one flowing intro, not separate sections.
2. **Deck title**, then **"Hôm nay: Trục N"**: the axis's question, the topic's 5 knowledge
   bricks and the axis's 3 brainstorm questions. No 6-axis overview, no "lăng kính", no
   route map.
3. **Lead-in prompts**, then the **knowledge slides** (one per brick, with vocab) and the
   **city council (phiên họp)**.
4. **6 Super Ideas recap** right after the council. Each pillar shows its number, Vietnamese
   name, English name, a one-line mechanism and one example taken from this topic's slides.
   Steps 7–12 (or a click on a pillar) open each idea in detail, taken from the teacher's
   "30 SI" file: hiểu đơn giản, ví dụ, dùng cho đề, the mechanism as English chips
   (A → B → C), the "câu dùng trong bài" behind a Hiện button, and its opposite pair. Use the
   teacher's names for the ideas exactly.
5. **Practice, prompt 1**: house → rebuttal plan → outline → sentence-by-sentence writing →
   model essay last.
6. **Practice, prompt 2 (worked prompt)**, in this order:
   - read the prompt (tầng 1), with the trap (e.g. "a greater role" = say which side is greater);
   - brainstorm house: 3 questions × 2 sides, bricks numbered Ý 1–n;
   - sort ideas onto the Super Idea pillars (FLIP animation; drop off-topic ideas, merge
     generic ones into the topic sentence), then line them up into TB1 → TB2 order;
   - one pillar → argument chain in Vietnamese (luận điểm → cơ chế A→B→C → ví dụ → hệ quả);
   - sentence-by-sentence writing (`WR` slide: plan list, frame, empty box, Gợi ý);
   - the model paragraph, with each sentence tagged by its pillar, on the last slide.

**What the teacher corrected (do not repeat these):**
- "slide minh hoạ / motion graphic" means lecture slides the teacher clicks through, not
  an MP4 video, even when Remotion is mentioned.
- The metaphor slides were too wordy: picture first, one caption per step.
- Knowledge slides must not repeat a topic. Merge slides that cover the same idea (Thuế 1 + 2;
  metro + road widening). Drop a comparison matrix that repeats the knowledge slides.
- Drop a practice prompt when the teacher removes it (the metro prompt). Remove its council
  motion, house, writing slides and lead-in card too, then renumber the remaining prompts
  everywhere.
- Slides 4–6 repeated each other: only introduce today's axis; remove the lenses everywhere,
  including "ghi rõ lăng kính" in the brick step and axis numbers on bricks (number the
  ideas instead).
- After the council, recap the axis's 6 Super Ideas before practice.
- Practice for every prompt gets the same sentence-by-sentence writing. Never show English
  model sentences before the class writes: the chain slide stays in Vietnamese and the model
  paragraph comes last.
- When the teacher names a prompt that only exists in a linked Claude Doc, read the doc
  (Claude Docs `read`) for the prompt and its worked brainstorm; do not ask again.

**Build notes:**
- Keep the teacher's saved edits. Read `edits.json` before every republish. For the offline
  file, bake them in by replacing the deck's `fetch('edits.json'…)` with
  `Promise.resolve({…})`.
- Scope new CSS: the teacher's deck already uses `.today`, `.b2`, `.hl`, `.th`, `.rh`. Prefix
  new classes (`.xi`, `.z5`) and set `font:inherit` on spans inside new cards.
- Guard JS that targets a removed slide (`if($('#sLens'))…`), or the whole script stops.

## Teacher edit mode

`main.js` of `lessons/wt1-overview-body/` adds ✎ Sửa (E), Lưu and ↺ Gốc slide này to the
bottom bar. Edit mode makes every text block contenteditable (headings, paragraphs, cells,
card faces, flip-card backs, fix/blank lines); keys are `slideId:index`, so every slide needs
an `id`. Edits load from `edits.json` (published next to the page), then from a localStorage
draft. **Lưu** publishes only `edits.json` through the `artifact` capability's files form
(`artifact.publish({'edits.json': …})`), so the view keeps running. Publish the deck with
`capabilities: {artifact: {}}` and `files: {"edits.json": …}` (`{}` at first). Before
republishing a deck the teacher may have edited, read the artifact's `edits.json` first and
publish that content, never `{}` over it. Without the runtime (offline file, read-only
viewer) the page says the change is kept in this browser only. Interactive items that hold
editable text must be `<div>`s, not `<button>`s (typing a space in a button clicks it).

## Companion worksheet

When asked for a handout ("worksheet / bản doc phát cho học sinh"), make a Claude Docs doc
(docs skill), not a file: the task's charts redrawn as doc charts with axes (the exam look,
category hues; pies with a legend and values inside the slices, not labels between pies), the
task wording, every structure from the deck as tables (function · structure · example), and
the same exercises with blanks; the writing task as a table "Đoạn · Câu | Nội dung | Cấu trúc
gợi ý | Câu của em". No answers unless asked (offer a separate teacher tab).

## Components (all in this skill)

| Need | Use |
|---|---|
| Look, layout, type scale | `assets/base-head.html` (tokens, 16:9 stage, buttons) + `assets/components.css` |
| Sound effects + scoreboard + B-key jump | `assets/runtime-sfx-scoreboard.html` (`window.SFX`, needs `window.DECK` from main.js) |
| Illustrated street map, route walking | `assets/townmap-engine.js`: `TownMap.draw(svg,cfg,{letters,fs,roadFs,roadNames})`, `TownMap.walk(cfg,start,text)` → path, end, log, unknown clauses; `TownMap.model(cfg,start,point)` → a model description |
| Map data | `maps.js` in the lesson (`window.MAPDATA`): roads `{id,name,c:[x1,y1,x2,y2]}` (horizontal or vertical), buildings `{name,x,y,w,h,road,letter?,hide?}`, areas `park/water/square` |
| Controller patterns | `examples/map-labelling/main.js`: steps (`STEP[id]=(slide,n)=>…`, `data-steps`), 3D POV plane (CSS `@property --rz`), IN/ON/AT overlays, walker on a path, flip cards, draggable figure + start marker, timers, exercise audio with seek/speed/CC, A/B/C picking |
| Book exercise slides | `examples/map-labelling/exercises.py` (`html()` builds them from data: page image, options, answer index, transcript lines with `K()` answer / `T()` trap / `P()` paraphrase marks) |
| Vocabulary lesson controller | `lessons/speaking-u3-work-study/main.js`: word cards from data (`V`), earlier units' words (`U1`, `U2`, `ALL`, filter `UNIT`), review boards (`.allg`), timed quiz packs (`QUIZ`, `deal`, `goT`, `reveal`), sentence check (`TF`, `tfPaint`) and make-a-sentence (`MS`, `mkNew`), computer-drawn guessing (`DSET`, `dLoad`, `dStroke`, `dGo`), matching (`buildMatch`), guided practice (`PR`, `prPaint`), speaking challenge (`CH`, `DMK`) |
| Word pictures | `pics.js` in the lesson folder (`window.PICS`); `build_deck.py` loads it before `main.js` |
| Motion graphics | `lessons/reading-matching-headings/pics.js` (`window.MG`, `fillMG`) + the `.m-*` keyframes in its `extra.css` |
| Reading solver | `lessons/reading-matching-headings/main.js`: task data `T` (heading/paragraph markup), keyword slide, grouping slide, solver (`paintX`, `KX`, `GI`) |

## Workflow

1. **Read the source.** A Claude Docs lesson plan: read it with the Claude Docs connector
   (`read` the project, then its tab node; the XML holds headings, tables and ASCII maps).
   A PDF: `pdftotext -layout`, `pdfimages -list` then `-png` for figures.
2. **Map the plan to slides**: one deck title slide, no section title slides; one interactive slide per concept;
   activities with timers; book exercises with audio. Drop teacher-only material.
3. **Audio** for exercises: transcribe with `ielts-listening-review/scripts/transcribe.py`
   (sherpa-onnx Whisper; models from GitHub releases), then hand-correct and mark
   answers/traps. Encode mp3 mono 64k; artifacts do not serve `.m4a`.
4. **Write the lesson folder** (copy `examples/map-labelling/`), put images/mp3 in `media/`.
5. **Build**: `python3 scripts/build_deck.py LESSON_DIR OUT_DIR --title "…"`.
6. **Check once** with Playwright at 1280×720: step through every build slide (wait for
   animations), click each interactive control, look for overlapping text. For the route
   checker, evaluate `TownMap.walk` on 3–4 sample descriptions, including a wrong one.
7. **Publish** with the Artifact tool: `file_path` OUT_DIR/index.html, `files` = every media
   file. Do not use the Slides artifact type: it cannot run these interactions or audio.
8. **Offline / "xuất file html"**: `python3 scripts/pack_offline.py OUT_DIR/index.html OUT.html`
   (inlines media and fonts), test it with the browser offline, send it with SendUserFile.
   Read the live artifact's `edits.json` first; if it holds the teacher's edits, put them into
   the packed file (replace the `fetch('edits.json'…)` call with that JSON) so the file matches
   what the class has seen.

## Pitfalls met

- Sandbox network may block Wikimedia Commons: tell the user which hosts to allow
  (`commons.wikimedia.org`, `upload.wikimedia.org`) or ask for the photos.
- Don't commit textbook scans or copyrighted audio to a repository; keep them in `media/`
  locally.
- `pgrep -f name` matches the waiting shell itself; check with `ps -eo args | grep "[n]ame"`.
- A class named `.a` collides with the animation helper class; keep answer spans `.ga`
  (an EPACT chip `.tk.a` vanished for this reason: use prefixed names such as `.t-a`).
  `.dmk` is the orange phrase highlight: don't reuse it for a container.
- Teacher edits that blank a heading save `"<br>"`, not `""`: `applyMap` treats a value of
  only whitespace / `<br>` as empty so `.hdr h2:empty` still hides it.
- CSS `opacity` / `transform` on an SVG shape override its `opacity` / `transform`
  attributes: to hide shapes while drawing them, toggle `visibility`.
- `SVG <text>` with emoji renders as tofu in headless Chrome; keep map labels plain text.
- Route checker: a named place that is not ahead must stop the walker (no false ✓);
  "go straight on, take the first right" means the same junction.
- Lesson CSS shares the global namespace with `base-head.html` / `components.css`. These
  names are taken there and broke the WT1 layout: `.ex` (grid), `.tag` (`display:none`),
  `.ln`, `.opt`/`.opts`, `.gap`, `.chip`, `.g1–.g3`, `.mk`, `.card`, `.big`, `.hint`, `.w`, `.pp`,
  `.fx`, `.w2`, `.plus`, `.legend2`, `.verdict`, `.hl`, `.why`.
  Grep the assets for a class before using it.
- `python3 -m http.server` sends no charset: Vietnamese shows as mojibake in tests only.
  Test with `file://` (then `fetch('edits.json')` fails, which the page tolerates).
- Shell heredocs that contain `rm` or odd quoting can be refused by the safety check; write
  test scripts with the Write tool into the scratchpad instead.
- The edit-mode code already defines `say(msg)` for its status line; a read-aloud function
  must use another name (`speak`), or one silently replaces the other.
- `.lt` (letter boxes of the picture games) is global: the quiz card's letters override
  colour and size under `.lts .lt`.
- Images whose file name sits only in JavaScript data (photo cards built by JS) are not
  `src="…"` in the HTML; `pack_offline.py` inlines any quoted local file name it finds, so
  keep them as plain `'name.jpg'` strings.
- The teacher may save edits from the page while you work: a publish then fails with a
  conflict on `edits.json`. Read it, keep the slide structure the keys (`slideId:index`)
  point at, and republish `index.html` alone on the live version.
