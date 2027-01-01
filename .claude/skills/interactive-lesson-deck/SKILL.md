---
name: interactive-lesson-deck
description: Turn a lesson plan (giáo án), a textbook unit or a teacher's outline into an interactive, teacher-controlled HTML slide deck in the user's house style — build-step animations, sound effects, a group scoreboard reachable from any slide, countdown timers for group work, clickable reveal of answers, flip cards, real-map and 3D point-of-view scenes, a draggable figure with a "describe the route" checker, textbook exercise slides with their own audio, subtitles and A/B/C answer picking, IELTS Writing Task 1 chart lessons (charts redrawn as SVG that zoom in and out on each analysis step, one block of theory per step, sentence-by-sentence guided writing with a box for the class's own sentence before the suggested one), vocabulary and speaking lessons (a timed vocab check of the previous unit in Beginner / Intermediate / Advanced packs with random words, illustrated animated word cards with audio, picture guessing games, word–meaning matching, a speaking challenge with must-use words and a discourse-marker bonus, no gap-fills), IELTS Writing Task 2 topic lessons (full-screen motion scenes, one per idea, whose idea and vocabulary pop out like short-video captions, interleaved with real Vietnamese photos, the teacher's own screenshots, news headlines and clips; a council-meeting Ideas Bank), IELTS Reading Matching Headings lessons (a 6-step method: read headings, mark keywords, group headings into families, read the paragraph, summarise its main idea, choose the heading; a per-paragraph solver that keeps the heading groups on screen so the class picks the group first, with key-sentence highlighting, trap marking and why-not notes), animated SVG motion graphics instead of emoji icons, a teacher edit mode that saves into the artifact, a companion student worksheet, and a single-file offline export. Use when the user asks for slides, a deck, a presentation or "bài thuyết trình / slides dạy học" for a lesson, says "làm slides theo phong cách của tôi", shares a lesson plan link or textbook PDF and wants it taught on screen, or asks to export such a deck as one HTML file. For reviewing a full IELTS Listening test with its audio, use ielts-listening-review instead.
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
- `lessons/wt2-tech-media/` (IELTS Writing Task 2, one topic: background knowledge, Ideas
  Bank, thinking frame, guided writing). Copy it for any WT2 topic lesson: full-screen motion
  scenes with ideas popping out like short-video captions, real Vietnamese examples
  interleaved, a council-meeting Ideas Bank. See "Topic background-knowledge lessons" below.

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

## Topic background-knowledge lessons (WT2 pattern: "dạy kiến thức nền")

Reference build: `lessons/wt2-tech-media/` (IELTS Writing Task 2, Chuyên đề 2 · Công nghệ,
truyền thông & lao động). Copy it for any WT2 topic (environment, education, health, crime…).
It took many rounds of feedback to reach; the rules below are what the user settled on, so a
new topic deck should start here, not at the first draft.

**Final lesson flow:** title → 6-axis route (this topic highlighted) → lead-in (3 real prompts,
each with a photo) → **thinking frame (the house) taught first** → **the topic's own frame**
from the document (for axis 2 the gains/losses matrix: who × when, then the 3 weighing tests
"nhiều người · lâu · khó khắc phục", then the document's worked example with a "hỏi tiếp"
question per cell ending in a Super Idea chip) → **overview hub** (one node per area of the
document, click a node to jump to its divider, a "và còn nữa…" row) → for each area
("mảng" 2.x of the document): dark divider (title + area bar) → 1–3 full-screen motion slides
with real photos → vocabulary slide (the area's "Từ vựng trọng tâm") → **summary slide** (one
card per area, 3 × 2 for six areas) → Ideas Bank council meeting (the document's proposal and
roles, chair format below) → "Từ phiên họp sang bài viết" (3 moves + rebuttal templates + model
sentence) → **Tự chốt Super Ideas** (one example per step: click to reveal mechanism A → B → C,
the name, other prompts; last step lists the names and the ideas borrowed from other axes) →
**writing in 6 steps** (below; prompt 1 = the document's "Áp dụng mẫu").

No "Hỏi trước" (opening questions) or "Ra ý" (English ideas) slides per area: tried in Dec 2026
and cut, "slide quá dài, bỏ các phần câu hỏi trước bài và phần ra ý đi". The teacher asks the
questions aloud; the document's English ideas live in the council's Ideas Bank instead.
When the document is revised, rebuild the areas from it rather than keeping old
sub-topics: drop scenes and photos the new document no longer covers (Dec 2026: the online
shopping scenes went), move an idea to the area where the document now puts it.

**Writing in 6 steps** — the order of the overview document's "Sơ đồ học và dùng tài liệu"
(Trục → Khung tư duy → Super Ideas → Kiến thức nền), then outline, then PEER. One overview slide
of the 6 steps, then for EACH prompt the same sequence, every slide with a step bar in its header:
1. **Trục & phân tích đề** (`.pana`): first card = the axis (the real issue, not the keyword, and
   which axes it borrows), then three colour marks lit one per click — Đối tượng, Phạm vi,
   Dạng bài — each with a card and a "Bẫy" line (the trap).
2. **Khung tư duy** (`.bhouse`): the house frame for the prompt; its side box holds the weighing
   questions (who, how long, how many, can it be fixed), not background knowledge.
3–4. **Super Ideas → Kiến thức nền** (`.psi`, one slide): click 1 looks the prompt's topic up in the
   topic × Super Ideas matrix and lights the 2–3 picked; then per Super Idea one click shows the
   general mechanism A → B → C and the same chain told with this prompt's example (step 3 lit),
   the next click shows the background knowledge that makes it concrete (area fact + vocabulary,
   step 4 lit). Each row says where it goes in the essay (body 1 counter, body 2 chain, conclusion).
   Ideas borrowed from another axis say "mượn Chuyên đề N". The user asked for this because
   "chưa thấy được cách áp dụng super ideas trong lúc vận dụng làm bài".
5. **Dàn ý** (`.pout`): as before; each body (and the conclusion) carries its Super Idea chips.
6. **Viết (PEER)**: guided writing of one body paragraph (`.wslide`), sentences labelled
   P · Luận điểm / E · Giải thích / R · Hệ quả with the Super Idea number they carry (`sic(n)`
   chips), then the **sample essay** (`.psam`) with the Super Ideas tagged on each paragraph.

**Sample essays must be coherent and graded band 7.0+ with the `ielts-writing-grader` skill**
(repo nguyenbatunga5hnue-wq/ielts-grader): linear idea chains (one-way cause → effect, overarching
consequence last), ≥70% RT/TT theme links, one name for the subject throughout, linking words
only where the relation is real. Save the grading (theme table, chain, band per criterion) next to
the lesson as `sample-grading.md`.

**Implicit frame teaching** ("bài giảng tự đi theo quy trình khung tư duy, không cần show hẳn
ra"): after the house is taught, the frame is NOT drawn again inside the sub-topics: no "ghi
theo khung" slide, no empty Được/Mất note boxes, no floor labels. Instead the ORDER of the
motion scenes inside each sub-topic follows the frame: ① short term → ② long term → ③ society,
gains before losses at each level (see the `NB` comment in `main.js`). Slide titles are neutral
("Việc làm · 1"). Students who know the frame recognise the order and note ideas themselves.
A first try with a "ghi theo khung" slide per sub-topic was rejected: "không cần phải ghi cả
cái vở ghi được/mất".

**Pitfall:** `slides.html` must begin with `<main id="viewport"><div id="stage">` (the bar
closes it). Without it the bottom tab bar disappears: "chưa có thanh tab bên dưới".

**Earlier drafts → final (what changed and why):**

| Earlier drafts | Final | User's words |
|---|---|---|
| Sub-topic slides with a question heading ("Người thu phí giờ ở đâu?") and a 4-step build | No explanatory headings; the motion carries the idea, the teacher says the heading | "Không cần phải phân biệt rạch ròi bằng các tên tiêu đề… Việc đó hãy để giáo viên tự làm" |
| Pre-rendered clips (Remotion) on divider slides | Every motion drawn in the deck (SVG + CSS), one scene per idea | "bỏ các remotion đi, chuyển thành các motion graphics" |
| Theory, vocabulary and photos on separate slides that did not match | One idea = one scene = one caption with its vocabulary | "lý thuyết, từ vựng và hình ảnh thật sự chưa phù hợp với nhau" |
| Scene beside a "class notebook" panel | Full-screen scene; the idea pops out of the scene like a short-video caption | "giống như một cái video ở trên TikTok, motion sẽ tràn màn hình, rồi từ vựng sẽ từ cái motion mà hiện ra" |
| No real-life material in the theory | Real Vietnamese examples after the ideas | "bài viết còn thiếu tính thực tế… cụ thể ở Việt Nam như thế nào" |
| Real-life photos as separate slides after the motions | Photos interleaved inside the motion sequence | "lồng ghép song song cùng với Motion… chứ không phải là tách thành hai phần riêng biệt" |
| One photo reused for 3–4 points | One photo per point, never reused | "không phải dùng đi dùng lại một ảnh nữa" |
| Generic stock photos to fill every idea | Fewer, sharper photos; the teacher's own material first; weak ones cut | "cắt bớt 1 số hình ảnh ít liên quan… Chọn hình ảnh thể hiện rõ ràng point đang nói" |

### The motion sequence (where most of the rounds went)

Each sub-topic slide (`<section class="slide nbk">`, filled by `main.js`: `NB`, `S`, `ANC`,
`ZONE`, `RL`, `IM`, `PF`) is a vertical stack of full-screen frames; → moves one frame:

1. **Scene.** A full-screen SVG drawing (`viewBox 0 0 640 400`, `preserveAspectRatio="xMidYMid
   slice"`) that animates the idea on its own (a robot arm on a belt, a toll barrier that
   opens with no one in the booth, a clock and a car queue). No heading, no label.
2. **Idea.** A white boxed caption grows out of an anchor point in the scene along a pointer
   line (`.ttcap`, `.ttln`, `.ttdot`). It holds the idea in short Vietnamese, with the key
   term as a `.vt` chip (click → English + sound) or a blue collocation chip. Put it in a
   corner zone (`ZONE`: tl/tr/tc/bl/br) that does not cover the anchor or the moving parts.
3. **Real life, 0–2 frames.** The screen swipes up to a full-screen photo with a slow zoom
   towards a pulsing yellow pin, a small location label bottom-left, and a card
   "THỰC TẾ Ở VIỆT NAM" + a red heading + one or two concrete sentences, placed opposite the
   pin. Optional: a newspaper clipping (headline quoted, outlet named) or a vertical video.
4. The next scene swipes up. A vertical dot column on the right shows which idea is on.

Rules for the real-life frames (rounds 6–8):
- **Concrete Vietnam facts**, not general statements: a date, a law, a programme, a number
  (thu phí không dừng from 1/8/2022; Nghị định 13/2023 and the Luật Bảo vệ dữ liệu cá nhân
  in force 1/1/2026; face check for transfers over 10 million đồng from 1/7/2024; "Sóng và
  máy tính cho em" 2021). Ask the teacher to check dates and figures before class.
- **The photo must show the point plainly.** If no photo shows it, leave the idea with its
  motion only. Not every idea needs a photo.
- **One photo per point**, never reused within the deck.
- **The teacher's own material beats stock photos**: screenshots of students messaging the
  teacher at 23:14 and 05:02 (blur the avatars), the teacher's own Shopee yearly spending
  summary, a livestream "chốt đơn" clip, the headline of a Vietnamese news article. Ask for
  such material when a topic is personal to the class.
- Vietnamese photos over foreign ones; when a photo is not from Vietnam, the label stays
  generic ("Làm việc tại nhà") and never claims a place.
- No named people on slides. A public figure in a photo is captioned generically
  ("Một 'idol mạng' khoe tiền").
- Credits only in `credits.json`, never on the slide.

### Vocabulary

The idea is written in Vietnamese, the term sits in it as a `.vt` chip, and the sub-topic's
vocabulary slide (`.vgrid data-terms="…"`) collects the same terms with a collocation. Add the
domain words the teacher names; for jobs and automation: assembly line, repetitive tasks,
manual labour, low-skilled workers.

### Ideas Bank: the city council meeting (`#sIdeas`)

Always run the meeting in the chair format, also when the topic document scripts it (roles with
must-use words, arguments, critiques, replies): take the document's ideas, not its running
order. A round-robin version (each role argues, then is critiqued and replies, then a vote, with
a 4-column minutes table) was rejected in Dec 2026: "đúng ideas nhưng chưa đúng cách thức… có
đồng ý, phản đối của người chủ trì; nếu phản đối thì có ideas thuyết phục, đồng ý thì có các sở
khác phản biện rồi cuối cùng mới chốt". Map the document onto it: each part of the proposal is a
motion; its proposer's argument opens; persuasion turns come from the proposer and allies (the
document's replies are good persuasion); critiques come from the opposing roles; the settled
answer gathers the replies as conditions ("Thông qua có điều kiện"), and the Ideas Bank shows the
document's English ideas for that motion. One timer per round on the desk (round 1 proposal and
persuasion, round 2 critiques, round 3 settle).

A proposal is read, the chair decides. If the chair opposes, the members get persuasion
turns and the chair is asked again after each one, until the chair agrees; only then come the
critiques, then the class vote. The minutes keep only the last 4 lines. The zoom on the
speaker must never cover the proposal sheet: keep that sheet in a fixed strip at the top.

### Technical notes for this pattern

- Frame order is a flat timeline built per slide: scene, idea, then the scene's photos; each
  layer has `data-l`, the current one `.in`, earlier ones `.past` (slide up and out).
- Pins are given in % of the photo and mapped to the 16:9 screen (`PP`): photos use
  `object-fit:cover`, the vertical video `contain`.
- Video: transcode phone clips (often HEVC) to H.264 540p
  (`ffmpeg -vf scale=540:-2 -c:v libx264 -crf 27 -pix_fmt yuv420p -c:a aac -movflags +faststart`).
  Play it when its frame comes in, pause it when the frame or the slide is left (`LEAVE`).
  Show a vertical clip whole over a blurred, darkened still of itself, with the card beside it.
- Spell every media file name out as a string (`PF={toll2:'toll2.jpg',…,live_mp4:'live.mp4'}`)
  so `pack_offline.py` can inline it; names built in templates (`${k}.jpg`) are missed.
- Edit keys (`slideId:index`) count the editable text in DOM order, so adding or removing a
  photo frame shifts them. Before republishing, read `edits.json`; if a saved edit sits on a
  frame you changed, write the edited text into the source and drop that key.
- Wikimedia Commons throttles downloads hard (about 15 files in half an hour): fetch in one
  slow background run, then choose. A blocked news site: take the headline from the URL slug
  and tell the teacher to check the wording.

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
  keep them as plain `'name.jpg'` strings (`.mp4` too: it inlines video as well).
- The teacher may save edits from the page while you work: a publish then fails with a
  conflict on `edits.json`. Read it, keep the slide structure the keys (`slideId:index`)
  point at, and republish `index.html` alone on the live version.
