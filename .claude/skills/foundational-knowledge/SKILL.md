---
name: foundational-knowledge
description: Build an IELTS Writing Task 2 background-knowledge (kiến thức nền) lesson deck for one topic axis from the teacher's topic document and its overview document, in the teacher's settled house style.
---

# Foundational knowledge: WT2 topic-axis lesson decks

Use this when the teacher asks for slides for one "chuyên đề" (topic axis) of the Writing Task 2
background-knowledge course: Chính phủ & ngân sách, Công nghệ & lao động, Môi trường, Giáo dục,
Xã hội & sức khỏe, Văn hóa & toàn cầu hóa. Also use it when the teacher revises a topic document
and wants the deck rebuilt.

Build mechanics (motion scenes, photo frames, vocab chips, timers, edit mode, offline packing)
come from the `interactive-lesson-deck` skill in nguyenbatunga5hnue-wq/presentation-skills
(`.claude/skills/interactive-lesson-deck/`). This note records **what goes in the deck and in what
order**, as the teacher approved it in Dec 2026. The reference build is
`lessons/wt2-tech-media/` (Chuyên đề 2, artifact "WT2 · Công nghệ, truyền thông & lao động").
Copy that folder and replace its content.

## Sources

- **Topic document**, e.g. "Công nghệ CĐ 2.md". Its sections are: 1 Khung tư duy, 2 Kiến thức nền
  (areas 2.1–2.6, then 2.7 Phiên họp hội đồng thành phố and 2.8 Tự chốt Super Ideas), 3 Áp dụng mẫu,
  4 Đề luyện tập, 5 Bài tập sau buổi học.
- **Tổng quan.md**: the 6-axis map, the order for tackling a prompt (Trục → Khung tư duy →
  Super Ideas → Kiến thức nền), the topic × Super Ideas matrix, PEER, the 5 levels and the 10
  opposing pairs.
- When the document changes, rebuild from it. Drop scenes and photos it no longer covers, and
  move each idea to the area where the document now puts it.

## Deck order

1. **Title**, then the **6-axis route** with this axis highlighted, then a **lead-in** of 3 real
   prompts, each with a photo.
2. **The house** (the general thinking frame), taught first.
3. **The axis's own frame** from section 1. For axis 2 this is the gains/losses matrix: who ×
   when, the 3 weighing tests (more people, longer, harder to fix), then a worked example where
   each cell asks a follow-up question and ends in a Super Idea chip.
4. **Overview hub**: one node per area. Click a node to jump to that area's divider.
5. **For each area (2.x)**, in this order:
   - a dark divider with the area bar;
   - 1–3 full-screen motion slides with real Vietnamese photos interleaved (one idea = one scene
     = one caption with its vocabulary);
   - a vocabulary slide (the area's "Từ vựng trọng tâm").
   No "Hỏi trước" or "Ra ý" slides: the teacher cut them as too long ("slide quá dài"). The teacher
   asks the opening questions aloud.
6. **Summary slide**: one card per area, 3 × 2 for six areas.
7. **City council meeting** (Ideas Bank), always in the chair format below.
8. **"Từ phiên họp sang bài viết"**: the 3 moves (argue, concede, reply), the 4 rebuttal templates
   and the document's model sentence.
9. **Tự chốt Super Ideas** (2.8): one example per step. Click to reveal the mechanism A → B → C,
   the name, and which other prompts it fits. The last step lists the names and the ideas
   borrowed from other axes.
10. **Writing in 6 steps** for each prompt. Prompt 1 is the document's "Áp dụng mẫu"; add 1–2
    practice prompts from section 4.

## City council meeting: the chair format

Take the ideas from the document's 2.7, but not its running order. A round-robin version (every
role argues, is critiqued, replies, then a vote, with a 4-column minutes table) was rejected:
"đúng ideas nhưng chưa đúng cách thức".

- Each part of the proposal (A, B, …) is a motion. Its proposer opens, showing the 3 must-use words.
- The chair (played by the class) answers **Đồng ý** or **Phản đối**.
- **If the chair objects:** the proposer and allies take persuasion turns. The chair is asked
  again after each turn, until the chair agrees. The document's "Đáp lại" lines make good
  persuasion.
- **Once the chair agrees:** the other departments critique, using the opposing roles' arguments.
- **Then the chair settles:** Thông qua / Thông qua có điều kiện / Bác bỏ. A wrong pick shows why it
  is wrong. The right pick shows the settled text, which gathers the replies as conditions, and
  the document's English ideas for that motion (the Ideas Bank).
- The desk shows a round chip, one timer per round (proposal and persuasion · critiques ·
  settle) and the minutes as a short list.

## Writing in 6 steps (each prompt)

Every slide carries a step bar ① to ⑥.

1. **Trục & phân tích đề.** First the axis card: the real issue, not the keyword, and which other
   axes it borrows from. Then Đối tượng, Phạm vi and Dạng bài, each a colour mark on the prompt,
   with a card and a "Bẫy" line (the trap).
2. **Khung tư duy.** The house built for the prompt: foundation axis, 3 floors of questions, idea
   bricks, roof = opinion. The side box holds the weighing questions.
3–4. **Super Ideas → Kiến thức nền** (one slide). The teacher's complaint was "chưa thấy được
   cách áp dụng super ideas trong lúc vận dụng làm bài", so this slide must show the application:
   - Look the topic up in the matrix and pick 2–3 Super Ideas.
   - For each one, give the general mechanism A → B → C, then the same chain told with this
     prompt's own example.
   - Then add the background knowledge that makes it concrete (the area's fact plus vocabulary).
   - Each row says where the idea goes in the essay (body 1 counter-argument, body 2 chain,
     conclusion). Mark ideas borrowed from another axis "mượn Chuyên đề N".
5. **Dàn ý.** Roof → body roles → topic points → counter-argument → linear order. Each body and
   the conclusion carry their Super Idea chips. Bricks that were dropped are crossed out, with
   the reason.
6. **Viết (PEER).**
   - Guided writing of one body paragraph, one sentence per click. Labels are P · Luận điểm,
     E · Giải thích, R · Hệ quả, each with the number of the Super Idea it carries. The class
     writes its own sentence before the suggested one is shown.
   - Then the sample essay, one paragraph per click, with the Super Ideas tagged on each
     paragraph.

## Sample essays

Grade each one band 7.0+ with the `ielts-grader` skill before it goes on a slide, and save the
grading as `sample-grading.md` next to the lesson. The grading must show:
- linear cause → effect chains with no "also C → back to B" loop;
- at least 70% theme links;
- one name for the subject throughout.

When the document's own paragraph breaks linearity, reorder its sentences without changing the
words, and tell the teacher.

## Real photos

The teacher asked for "hình ảnh thực tế phù hợp và khác nhau, đa dạng hơn":

- Every photo is a real Vietnamese scene that matches its idea: a place, an event, people
  doing the thing. Never a stock-looking or generic foreign photo when a Vietnamese one exists.
- **No photo is reused across decks.** Before choosing, list `lessons/wt2-*/media/*.jpg` on all
  PR branches and pick something different, also in kind (not a second market or traffic jam
  when another deck already has one).
- Plan the list first: one photo per lead-in prompt, one for the council title slide, and about
  one per area scene where a photo adds something (12–16 per deck). Wire them in `main.js`:
  `PF` (key → file name, spelled out for the offline packer), `IM` (key → [width/height, short
  Vietnamese label]) and `RL` (scene → [[photo, x%, y%, heading, explanation]]).
- **No source credits** on slides or in files: the teacher said "không phải ghi nguồn".
- **Getting the files.** The default cloud environment blocks image hosts. Use the environment
  "Lesson decks (photo sources)", which reaches Google, Wikimedia, Flickr, Pexels and Unsplash.
  The Commons API needs a User-Agent, and only `upload.wikimedia.org` serves the files (not
  `thumb.wikimedia.org` or `live.staticflickr.com`). Wikimedia throttles a shared IP fast (HTTP
  429): one request every 20 s or more, and stop when it keeps refusing. Search with Commons
  categories (`Category:…`) rather than full-text search, which is often "too busy".
- **The fastest route is the teacher.** When the hosts throttle or a scene has no free photo
  (Tết exodus, an overcrowded hospital, nhà trọ), send the teacher a numbered list: what each
  photo should show, landscape, at least 1600 px wide. Map the uploads by their number, look at
  each one before wiring it, resize to 1600 px wide at JPEG quality about 82, and set the `IM`
  ratio from the real file.
- **Fix captions to match the photo actually used** (the teacher sent kéo co for "ô ăn quan",
  Hàng Mã for Hội An lanterns, men's áo dài): update the `IM` label and the `RL` heading and text.
- **Portrait photos** are cropped top and bottom when they cover the 16:9 screen. Prefer
  landscape; when a portrait one is used, put its point (x%, y%) on the subject and tell the
  teacher it is cropped.
- If a photo is still missing at delivery, comment out its `RL` line rather than ship a blank,
  and say which one is missing.

## Delivery

1. Build with `build_deck.py`, then step through every slide in Playwright and check for JS
   errors and overflow. Check every `<img>` has a `naturalWidth` above 0.
2. Publish or republish the artifact from files under `/home/user` (publish_files may refuse other
   folders), with every media file listed, then declare the `artifact` capability
   (`declare_capabilities`) so the in-deck Lưu button works. Read the live `edits.json` first: those are the teacher's
   in-deck edits. Edit keys count text elements, so if a change moves one, write the edit into
   the source and drop the key.
3. Commit the lesson and `media/edits.json` to the PR branch.
4. For "tạo file html", pack with `pack_offline.py` and inline `edits.json` into the packed file
   (replace the `fetch('edits.json')` call with the JSON). Check the result with the network
   blocked. Save it to `/mnt/project-files/decks/WT2 - <Topic> CD<n> - offline.html`.
5. Write to the teacher in Vietnamese ("em" and "thầy"). Say which figures and dates need
   checking before class.
