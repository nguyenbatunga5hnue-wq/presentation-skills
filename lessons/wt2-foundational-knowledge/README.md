# WT2 · Foundational knowledge (chuyên đề 1: Chính phủ & ngân sách)

These are the parts added to the teacher's own chuyên đề 1 deck. Approved deck: 41 slides,
artifact "WT2 · Chính phủ & ngân sách (có phần giới thiệu)". The base deck itself is not in
the repo because it holds photos. Every part plugs into a deck in the house style, which has
`STEP`, `$`, `$$`, `AXC`, `next`, `SFX` and `fillMG` in scope.

| File | Slide(s) | Where it goes |
|---|---|---|
| `house-intro.html` + `house-intro.js` | `sIntroT`, `sIntro` (10 steps): the house metaphor, picture first | HTML before the deck's title slide; JS inside the main script, before the init loop |
| `today-axis.html` | `sRoad`: "Hôm nay: Trục 1" (2 steps) | replaces any 6-axis overview, lenses or route slides |
| `super-ideas-recap.html` | `sSI`: the axis's 6 Super Ideas as pillars (6 steps), then each idea in detail (steps 7–12; its data is in `practice-worked-prompt.js`) | straight after the city-council (phiên họp) slide |
| `practice-worked-prompt.html` + `.js` | `w3`, `sReadH`, `sHouseC`, `sSortH`, `sChainH`, `sWriteC`, `sParaH` | after Đề 1's practice |
| `practice-data.js` | `HOUSE.C` (brainstorm house), `WR.C` (sentence writing) | next to `HOUSE.B` / `WR.B` |
| `extra.css` | styles for all of the above, scoped to `.xi`, `#sRoad`, `.z5` | before `</head>` |

Insert the JS before the deck's `fillMG(document)` call, so that the motion graphics in the
built HTML get filled.
