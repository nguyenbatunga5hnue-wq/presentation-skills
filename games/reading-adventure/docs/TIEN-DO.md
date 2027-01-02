# Nâng cấp theo bộ ReadingAdventure: tiến độ và bằng chứng

Nguồn yêu cầu: `00-START.md` và các tệp đi kèm trong ReadingAdventure-ClaudeCode.zip. Nhánh: `claude/project-thread-x968zk`.
Cập nhật: 30/12/2026, giờ Việt Nam. Tất cả kết quả dưới đây là **mô phỏng bằng máy với lớp giả lập**. Chưa có tiết dạy thật nào.

## Trạng thái

- Năm mốc đã viết xong và chạy trong game hiện tại, dùng tiếp HTML/CSS/JavaScript, không thêm bước build.
- Bản demo đang dùng và dữ liệu `saves/*` của nó **chưa bị đụng tới**. Chưa có dữ liệu thật nào được chuyển.
- Mọi bài mới ở trạng thái **bản nháp**: chỉ mở được trong Lớp chơi thử cho đến khi người dạy duyệt và xuất bản.

## Người dạy đổi ngày 30/12/2026, thay cho bộ yêu cầu ở những chỗ khác nhau

- Bỏ điểm danh. Cả đội đều nhận XP.
- Bỏ chữ hướng dẫn và hiệu ứng thừa trên mọi màn.
- Quái nhỏ chỉ còn hình, tên, câu hỏi, chốt đáp án và đánh quái. Không còn năm bước.
- 24 quái nhỏ và 4 thủ vệ đều cử động.

Claude tự chọn, có thể đổi: một câu đúng là hạ quái, sai thì quái đánh trả và ra câu khác; cả lớp chốt một đáp án; "chiêu đổi vai" tắt sẵn, bật lại ở Luật trận.

## Bản đồ yêu cầu và mô-đun

| Yêu cầu | Mô-đun thật | Giữ / đổi / thêm | Kiểm tra |
|---|---|---|---|
| Chuyển save cũ, sao lưu, phục hồi | `save.js`, `core.js`, `screens/record.js` | Thêm. Save v1 chỉ được đọc | `save.test.js`, `smoke-data.js` |
| Đường đi: ải, thủ vệ, boss, mảnh vũ khí | `learn.js`, `content/curriculum.js`, `screens/route.js` | Thêm, thay màn 4 quái cũ | `learn.test.js`, `smoke-road.js` |
| Quái nhỏ: tên, câu hỏi, chốt, đánh | `screens/route.js`, `content/lessons-4/5/7.js` | Thêm, thay bài học năm bước | `content.test.js`, `smoke-every.js` |
| Đề thủ vệ | `content/gates.js` | Thêm | `content.test.js` |
| Luật trận mới | `rules.js` (`match`), `screens/guard.js` | Thêm cạnh luật cũ. Trận dở kiểu cũ vẫn mở được | `match.test.js`, `rules.test.js`, `smoke-fight.js` |
| Vai trò, phép boss, đồ dùng | `content/spells.js`, `screens/guard.js` | Thêm | `smoke-fight.js` |
| XP, sổ thưởng, hoàn tác | `learn.js` (sổ cái), `screens/record.js` | Đổi cách phát XP, giữ XP cũ | `learn.test.js`, `smoke-data.js` |
| Màn TV riêng | `screens/cast.js` | Thêm. Trình duyệt chặn cửa sổ mới thì mở tay cửa sổ thứ hai rồi bấm "Dùng làm màn TV" | `smoke-fight.js tv lessontv tools`, `smoke-data.js tvtab` |
| Sảnh năm khu, Bách khoa, kỹ năng yếu, thẻ phụ huynh | `screens/hall.js`, `screens/wiki.js`, `screens/record.js` | Đổi, giữ sảnh anh hùng và bộ sưu tập | `smoke-data.js hall profile` |
| Quản lý nội dung: nháp, đã xem, xuất bản, phiên bản | `screens/content.js`, `screens/keep.js` | Thêm | `smoke-paper.js states` |
| Bài đọc cũ | `screens/reading.js` | Sao sang tên mới, bản cũ chỉ được đọc | `smoke-data.js account` |
| Nhập đề giữ nguyên | `exam.js`, `screens/keep.js`, `screens/import.js` | Thêm, giữ hai đường nhập cũ | `exam.test.js`, `smoke-paper.js` |
| Chuỗi chặng từ một bài đọc | `screens/trip.js` | Giữ, thêm bước duyệt | `smoke-trip.js` |
| In bài và in lời giải | `screens/print.js` | Đổi, tách hai bản | xem ảnh bản in |

Kết quả gốc trước khi sửa: `node --test` 63/63, mọi kiểm tra trình duyệt cũ đều đạt, `verify.py` PASS.

## Bảng nghiệm thu

| ID | Kết quả | Bằng chứng |
|---|---|---|
| P0-01 | Pass | `save.test.js` "moving twice…", `smoke-data.js migrate` |
| P0-02 | Pass | `save.test.js` "P0-02", `smoke-data.js full` |
| P0-03 | Pass | `smoke-data.js apart` |
| P0-04 | Pass | `smoke-data.js url` |
| P0-05 | Pass | `smoke-road.js` (không gọi dịch vụ, chưa chọn passage) |
| P0-06 | Pass | `smoke-fight.js`, `smoke-road.js` (tải lại ở M16) |
| P0-07 | Pass | `smoke-fight.js skip`, `learn.test.js` |
| P0-08 | Pass | `smoke-fight.js change` |
| P0-09 | Pass | `smoke-every.js` ở cả ba mức, `content.test.js` "no text is used twice" |
| P0-10 | Pass | `smoke-fight.js tv lessontv` (hai cửa sổ thật trong trình duyệt) |
| P0-11 | Pass | `smoke-fight.js clock` |
| P0-12 | Pass | `learn.test.js` "P0-12" |
| P0-13 | Pass | `match.test.js` "P0-13", "dodging" |
| P0-14 | Pass | `smoke-fight.js vs` |
| P0-15 | Pass | `learn.test.js` "P0-15", `smoke-fight.js hand` |
| P0-16 | Pass | `smoke-road.js`: thủ vệ 11/15, boss 20/25, XP 180 và 198, lớp thật không đổi. Mức 205 (thêm thưởng riêng) ở `learn.test.js` |
| P0-17 | Không còn áp dụng: đã bỏ điểm danh | `smoke-fight.js absent` chỉ còn kiểm tra số đội |
| P0-18 | Pass | `smoke-fight.js roles` |
| P0-19 | Pass | `smoke-fight.js rise`, `match.test.js` "P0-19" |
| P0-20 | Pass | `smoke-data.js profile` |
| P0-21 | Pass, AI giả lập | `smoke-paper.js ai`, `exam.test.js` |
| P0-22 | Pass | `exam.test.js` "P0-22" |
| P0-23 | Pass | `smoke-paper.js states` |
| P0-24 | Pass | `smoke-data.js backup hall` |
| P1-01 | Pass | `smoke-every.js` 4, 5, 7: 7, 12 và 15 boss đều mở được |
| P1-02 | Pass | `smoke-paper.js md pdf`, `exam.test.js` |
| P1-03 | Pass | `exam.test.js` "P1-03" |
| P1-04 | Pass | `exam.test.js` "P1-04" |
| P1-05 | Pass | `smoke-fight.js absent` (đội 3, 4, 5, 6) |
| P1-06 | Pass | `smoke-fight.js tools` |
| P1-07 | Pass | `smoke-data.js hall` |
| P1-08 | Pass | `smoke-size.js` 1366x768, 1920x1080, 1024x576 (bằng zoom 125% trên 1280x720), `keys` |
| P1-09 | Pass | `screens/print.js`, xem bằng mắt bản học sinh và bản lời giải |
| P1-10 | Pass | `smoke-fight.js recap` (thắng, thua, bỏ câu, không ai sai, đồng hạng) |
| P1-11 | Pass | `smoke-story.js`, `smoke-trip.js` |
| P1-12 | **Chưa chạy** | Cần người dạy thử ở lớp: nhìn từ bàn cuối, âm lượng, thời gian 120 phút |

## Chạy kiểm tra

Cần `content/packs.js`, `art/`, `img/fog-*`, `sound/` từ thư mục dự án (không có trong repo công khai).

```
node --test                      # luật, dữ liệu, nội dung: 111 kiểm tra
node smoke-every.js - 4          # và 5, 7: mọi đường, bài, thủ vệ, boss
node smoke-road.js               # chặng Matching Headings trọn vẹn
node smoke-fight.js - [phần]     # tv lessontv vs roles absent rise hand clock skip change tools recap
node smoke-data.js - [phần]      # migrate account full url apart backup tvtab windows hall profile end
node smoke-paper.js - [md|pdf|ai|states|none]
node smoke-size.js - [1366x768|1920x1080|1024x576|keys]
node smoke-class.js; node smoke-reading.js; node smoke-trip.js; node smoke-story.js; node smoke.js
```

Thay `-` bằng một thư mục để lưu ảnh chụp từng màn. `smoke-import.js` và `smoke-class-round.js` đã bỏ, phần việc của chúng nằm trong `smoke-paper.js` và `smoke-fight.js`.

## Nội dung

| Nhóm | Dễ | Vừa | Khó | Trạng thái |
|---|---|---|---|---|
| 24 kỹ năng, mỗi mức một bài học | 24 | 24 | 24 | Nháp |
| Bài luyện thêm, hai bài mỗi kỹ năng | 48 | 48 | 48 | Nháp |
| Thủ vệ, mỗi thủ vệ hai đề | | | | 25 thủ vệ, đều là nháp |
| Bài mẫu boss có sẵn từ trước | 7 | 12 | 15 | Vẫn chơi được, ghi "bài cũ, chưa ghi người duyệt" |

Không ô nào trống. Không ô nào được đánh dấu "đã duyệt": việc đó chỉ người dạy làm, trong Sảnh, Quản lý nội dung. Bài tự nhập từ trước được coi là đã xuất bản vì người dạy đã dùng.

## Tham số

Theo `defaults.json`: 60 giây gồm 25 giây tự nghĩ, thủ vệ 70%, boss 80% (hoặc 70% cộng bonus tối đa 10 điểm), né tối đa 25%, XP 10 / 30 / 100 / 200 / 300, đội trưởng +10%. Người dạy đổi được giờ và trần né. XP "elite" 150 chưa dùng vì game không có boss loại này.

## Các quyết định đã tự chọn

- Dữ liệu cũ được **sao sang tên mới** (`…:v2`, `saves2/`), bản v1 giữ nguyên, kể cả bài đọc. Nếu chuyển lỗi, game báo và cho tải bản cũ, không ghi gì.
- "Khoá mới" cất kết quả cũ và giữ học sinh. Có thể chép lộ trình sang lớp mới, không kèm học sinh.
- Chỉ một cửa sổ được ghi. Cửa sổ thứ hai chỉ xem, và có nút giành quyền ghi.
- Lớp thật chỉ chơi bài đã xuất bản. Bài nháp chỉ mở trong Lớp chơi thử.
- Sửa một đề đã xuất bản tạo bản nháp mới, lớp vẫn chơi bản cũ cho tới khi duyệt. Sửa đoạn văn làm mọi bộ câu của bài đó phải duyệt lại.
- Mỗi trận lưu bản sao đề của nó, nên đổi bài không làm hỏng trận dở.
- Chúa vùng và boss cuối không có ải riêng.
- Không còn đánh cá nhân. "Tự làm đoạn mới" vẫn có và là nơi duy nhất nói về từng em.
- Bỏ "hết giờ boss ra đòn". Hết giờ chỉ reo một lần.
- "Cho qua" ghi đúng kết quả thật và không phát XP. Ôn lại không phát XP.
- Ngôi sao hi vọng chỉ có ở boss, chỉ tăng rủi ro về tim, không đổi điều kiện thắng.
- Một màn hình: TV chỉ báo đội nào đã chốt, thầy cô bấm Đúng/Sai sau khi lật. Hai cửa sổ: nhập đáp án ở máy giáo viên, game tự chấm.
- Ngưỡng rank giữ như trước.
- Bản sao lưu mở lại mặc định thêm thành lớp riêng. "Thay toàn bộ" tải dữ liệu hiện tại xuống trước.

## Sửa theo báo cáo kiểm tra (big update 1, 30/12/2026)

| Mục | Đã làm | Nơi sửa |
|---|---|---|
| Bản đồ | Mọi quái đứng sẵn trên đường, mỗi dạng bài một nhánh màu riêng, kéo, phóng to, bản đồ nhỏ, phím mũi tên | `content/world.js` (land), `screens/map.js`, `css/map.css` |
| Trạng thái từng nhánh | Mỗi quái đứng một lần trên một đảo, bản lưu cũ được chuyển và không nhận XP lần hai | `content/curriculum.js`, `learn.js`, `save.js` |
| A1 | Phiếu đọc luôn có nền sáng, kể cả khi ảnh giấy không tải được | `css/battle.css` |
| A2 | Tải lại trang là cùng một cửa sổ, cửa sổ hỏng tự nhả quyền sau 6 giây | `core.js` |
| B1 | Chỉ sẵn đoạn hoặc Tự tìm đoạn, giống nhau cho cả nhóm câu, "Dừng để giảng" không lộ gì trước khi mở đáp án | `readings.js`, `screens/battle.js`, `screens/guard.js` |
| B2 | Not Given dùng "Bài đã cho biết" và "Còn thiếu", câu gần nhất ghi là "Bối cảnh" | `readings.js`, `screens/battle.js`, `screens/print.js` |
| B3 | Thử thách chọn theo dạng câu, kỹ năng thầy cô đã gắn và dữ liệu có sẵn, không khớp thì không hiện | `readings.js` (trick), `content/spells.js` (tricks) |
| B4, B5 | M21 tự viết hoặc bẫy cùng độ dài, sửa câu bài xe đạp và bài giấy từ voi. Tất cả vẫn là nháp | `content/` |
| C1 đến C4 | Đếm đủ câu gốc, một tên vũ khí, nhãn chỉ mức Khó, "Xem câu khác" và "Tiếp tục trận", phím Enter, vinh danh theo tỉ lệ đúng | `screens/` |
| C5 | 20/25, 19/25, 7/10 có bonus, 0 lượt, bấm hai lần, tải lại | `match.test.js`, `smoke-sheet.js` |

Không làm vì năm bước đã bỏ theo yêu cầu lúc 07:32: gợi ý khi xếp sai thẻ, nút "Đã làm trên giấy / Bỏ qua hoạt động", điểm lần đầu và sau hỗ trợ trong từng bước, ẩn heading tới khi nhóm tóm tắt.

Chạy thử: `node --test`, `node smoke-map.js - 1366x768`, `node smoke-sheet.js - 1180x757`.

Thủ vệ cũng quay bonus (người dạy yêu cầu lúc 09:06). Bonus thêm sát thương và bảo vệ đội, điều kiện qua vẫn là đúng 70%.

## Giới hạn

- Lời gọi Claude thật (đọc đề, soạn câu) chưa được thử, chỉ thử bằng bản giả lập, gồm cả lúc lỗi và trả sai.
- Màn TV không hiện đáp án, nhưng dữ liệu bài có sẵn vẫn nằm trong bộ nhớ của cửa sổ đó. Đừng để học sinh mở công cụ lập trình trên máy chiếu.
- Toàn bộ 72 bài, 144 bài luyện và 50 đề thủ vệ do Claude soạn, chưa có giáo viên đọc.
- Người soạn cũng là người rà lại mã, chưa có người thứ hai xem.

## Còn lại

- Đủ tranh 14 vũ khí, 24 quái và 4 thủ vệ (04:41 ngày 30/12/2026, giờ Việt Nam).
- Người dạy duyệt nội dung, thử ở lớp (P1-12), rồi quyết định có đưa lên bản đang dùng hay không.

## Quái theo từng dạng bài (30/12/2026, 09:13 và 09:14)

Thay bảng đường đi của big update 1. Mỗi dạng chỉ giữ bẫy thật của dạng đó, một đảo không có quái nào gặp hai lần, đủ 24 quái. 62 chỗ đứng còn 39. Kết quả và XP cũ giữ nguyên. Danh sách do Claude chọn, chờ thầy cô sửa trong `content/curriculum.js` (`nodes`; `more` là bẫy phụ chỉ còn trong Bách khoa và luyện tập).

| Dạng | Quái |
|---|---|
| Sentence Completion | Sóc Gom Từ (giới hạn từ), Ếch Biến Hình (sai dạng từ), Cáo Giả Dạng (paraphrase) |
| Summary Completion | Dơi Che Giấu (từ thay thế), Cáo Giả Dạng (paraphrase) |
| Note/Table Completion | Cá Sấu So Sánh (so sánh), Sóc Gom Từ (giới hạn từ) |
| Flow-chart Completion | Ốc Sên Trình Tự (sai trình tự), Nhện Nhân Quả (nhân quả giả) |
| Diagram Label Completion | Cua Đảo Ngược (đảo vai), Ong Lạc Hướng (đúng nhưng lạc ý), Sóc Gom Từ (giới hạn từ) |
| Short Answer | Ong Lạc Hướng (đúng nhưng lạc ý), Tắc Kè Ngụy Trang (bẫy trùng từ), Sóc Gom Từ (giới hạn từ) |
| True/False/Not Given | Sói Phóng Đại (đổi mức độ), Rắn Phủ Định (phủ định ẩn), Rùa Thời Gian (đổi thời gian), Nhện Nhân Quả (nhân quả giả), Ma Sương Mù (thiếu thông tin) |
| Yes/No/Not Given | Vẹt Đánh Tráo (nhầm người nói), Cú Tiên Tri (đổi mức chắc chắn) |
| Matching Features | Vẹt Đánh Tráo (nhầm người nói), Cáo Giả Dạng (paraphrase) |
| Matching Information | Tắc Kè Ngụy Trang (bẫy trùng từ), Châu Chấu Nhảy Cóc (chốt quá sớm) |
| Matching Sentence Endings | Ếch Biến Hình (sai dạng từ), Bọ Cạp Điều Kiện (mất điều kiện), Nhím Nửa Thật (đúng một nửa) |
| Matching Headings | Bạch Tuộc Chi Tiết (chi tiết che ý chính), Bướm Chuyển Hướng (chuyển hướng), Kiến Tiểu Tiết (quá hẹp), Cá Voi Bao Trùm (quá rộng) |
| Multiple Choice Single | Tắc Kè Ngụy Trang (bẫy trùng từ), Ong Lạc Hướng (đúng nhưng lạc ý), Nhím Nửa Thật (đúng một nửa), Gấu Mèo Suy Diễn (suy diễn quá) |
| Multiple Choice Multiple | Bọ Cạp Điều Kiện (mất điều kiện), Nhím Nửa Thật (đúng một nửa), Châu Chấu Nhảy Cóc (chốt quá sớm) |

## Quái và thủ vệ cử động, góc đánh (30/12/2026, 09:31 và 09:43)

- 24 quái nhỏ và 4 thủ vệ ghép từ bộ phận rời của gói tranh thầy cô gửi (`content/monsters.js`): đứng thở, ra đòn, trúng đòn, ngã.
- 15 boss và 4 thủ vệ có hiệu ứng đòn riêng (`art/vfx/own-*`). 19 tấm này là hình vẽ bằng mã, đơn giản hơn tranh còn lại; chờ người dạy quyết định có vẽ lại không.
- Khi ra đòn, nhân vật quay mặt, vũ khí và chiêu về đúng phía mục tiêu, trái hay phải. Quái nhỏ nhảy xuống trước mặt anh hùng rồi mới đánh.
- Đã chạy: `node --test` (118) và 14 lượt kiểm tra trình duyệt, đều đạt. Chưa có giáo viên xem.

## Sáu thay đổi (30/12/2026, 10:14)

- Xoá lớp: "Các lớp", nút Xoá ở từng lớp, hỏi lại một lần, lấy lại được cho tới khi tải lại trang.
- Màn mở đầu còn tên game, các lớp, một nút lớn và "Các lớp". Các nút khác chuyển vào Sảnh.
- Tung chiêu nhanh hơn (một lượt có ba đòn đặc biệt: khoảng 9 giây còn khoảng 6). Chỉ zoom vào đội có buff hay bonus, chí mạng, né, giáp, phản đòn.
- Boss phản đòn mất nửa tim. Sai thì vẫn mất một tim.
- Mỗi đảo một vũ khí (10 vũ khí), dùng được 1 đến 3 lần trong trận cho cả lớp. Bỏ túi đồ của đội và màn học viện; 7 bài nền nằm trong trang vũ khí; thiên địch không còn hiện như một thứ phải nhớ.
- Bản đồ có chiều sâu, tên dạng bài tiếng Anh to nhất, sương mù che cả chặng chưa mở. Hình cắt từ tranh có sẵn (`tools/mapart.py`), không vẽ mới.
- Đã chạy: `node --test` (118) và 14 lượt kiểm tra trình duyệt, đều đạt. Chưa có giáo viên xem.

- 10:44: người dạy muốn giữ hình hòn đảo, nên mỗi chặng lại là hòn đảo của vùng (đổi màu theo chặng; chưa mở thì dáng đảo hiện tối trong sương), quái đứng trên các bệ đá cắt từ chính hòn đảo đó.

## Sáu chỉnh sửa (31/12/2026, 20:20)

- Quái nhỏ hỏi đúng dạng bài của đảo: `content/forms.js`, 300 câu (mỗi quái trên mỗi đường 3 câu, đủ ba độ khó). T/F/NG và Y/N/NG có ba nút, gap fill điền từ có giới hạn, bảng, sơ đồ quy trình, nhãn hình, heading i đến iv, chọn đoạn, nối tên, nối vế câu, MCQ 4 lựa chọn, chọn TWO. Khoá bài: `M05@5~TFNG`. Bài cũ (`lessons-*.js`) chỉ còn dùng khi luyện tập ở mức mà không đảo nào có quái đó. Tất cả là bản nháp do Claude soạn, lớp thật cần thầy cô duyệt.
- Boss trên bản đồ to gấp rưỡi, có quầng sáng; boss của chặng tiếp theo cử động.
- Màn nào cũng có nút quay lại. Màn đầu có "Chọn độ khó". Mỗi độ khó có "Chơi lại từ đầu" (giữ XP, rank, nhật ký; lượt mới lại được thưởng XP) và "Lấy lại tiến độ cũ". Đang dở trận vẫn đổi được độ khó, có hỏi lại.
- Mắt thần chỉ giúp đội sở hữu: gợi ý hiện sau khi mọi đội đã khoá đáp án, chỉ đội đó được đổi. Tặng được cho đội khác.
- "Mở chặng" trên bản đồ: hạ boss mới mở (mặc định) hoặc thầy cô tự mở từng chặng (`S.gv`).
- Bảng anh hùng: em nào lên rank thì thẻ sáng lên và đổi trang phục, một lần cho mỗi bậc (`s.rs`).
- Đã chạy: `node --test` (120) và 15 lượt kiểm tra trình duyệt (thêm `smoke-six.js`), đều đạt. Chưa thử trên TV lớp học, chưa có giáo viên xem.

## Gộp 42 kiểu bẫy vào 24 quái (01/01/2027, 09:27)

- Người dạy duyệt 42 kiểu bẫy còn thiếu và yêu cầu gộp vào quái đang có. Không có quái mới. Mỗi quái còn một ý để nhớ (`counter` trong `content/curriculum.js`); tên 42 kiểu không hiện cho học sinh.
- 125 câu mới ở `content/traps.js` (tổng 425), đứng trước câu cũ nên lớp gặp trước. Mã kiểu bẫy là phần thứ 7 của câu. `content.test.js` báo lỗi khi một kiểu không có câu ở một độ khó của đảo.
- Nhện Nhân Quả đứng thêm ở nhánh True/False/Not Given. Bản lưu đã qua thủ vệ thì coi như đã qua Nhện, không mất vũ khí (`late` trong `learn.js`).
- Sau khi hạ quái có nút "Câu khác" để xem mẹo khác của nó; trang quái ở Bách khoa có "Ví dụ khác"; Luyện tập lấy hết các câu.
- Sửa: Ma Sương Mù có câu TRUE; Ếch Biến Hình ở Matching Sentence Endings không còn đoán được chỉ bằng ngữ pháp.
- Đã chạy: `node --test` (122) và 14 lượt kiểm tra trình duyệt, đều đạt. Câu hỏi là bản nháp, chưa có giáo viên duyệt; chưa thử trên TV lớp học.

## 15 quái, cách đánh mới (01/01/2027, 10:03)

Người dạy duyệt gộp 24 quái còn 15 và đặt tên Nhà cái (M05), Cú hay lú (M06), Mập mờ cũ (M11). Thay cho bảng quái và luật "một câu đúng là hạ quái" ở trên.

| Dạng | Quái |
| --- | --- |
| Sentence Completion | Ếch Biến Hình, Cáo Giả Dạng |
| Summary Completion | Dơi Che Giấu, Cáo Giả Dạng |
| Note/Table Completion | Cua Đảo Ngược, Ếch Biến Hình |
| Flow-chart Completion | Rùa Thời Gian, Nhện Nhân Quả |
| Diagram Label Completion | Cua Đảo Ngược, Ong Lạc Hướng, Ếch Biến Hình |
| Short Answer | Ong Lạc Hướng, Cáo Giả Dạng, Ếch Biến Hình |
| True/False/Not Given | Nhà cái, Rắn Phủ Định, Rùa Thời Gian, Nhện Nhân Quả, Mập mờ cũ |
| Yes/No/Not Given | Vẹt Đánh Tráo, Cú hay lú |
| Matching Features | Vẹt Đánh Tráo, Cáo Giả Dạng |
| Matching Information | Ong Lạc Hướng, Bướm Chuyển Hướng |
| Matching Sentence Endings | Ếch Biến Hình, Nhím Nửa Thật |
| Matching Headings | Bạch Tuộc Chi Tiết, Bướm Chuyển Hướng |
| Multiple Choice Single | Cáo Giả Dạng, Ong Lạc Hướng, Nhím Nửa Thật, Mập mờ cũ |
| Multiple Choice Multiple | Nhím Nửa Thật, Bướm Chuyển Hướng |

- `CURR.INTO`: quái nào nhập vào quái nào. Bản lưu cũ được đổi một lần (`learn.js`, br 4): kết quả của quái đã gộp tính cho quái nhận, đảo đã qua giữ nguyên vũ khí.
- `content/more.js`: thêm 164 câu, chuyển câu của 9 quái cũ, gắn bẫy cho từng câu. Tổng 587 câu, mỗi chỗ ít nhất 6 câu.
- `content/intros.js`: trang giới thiệu, mỗi bẫy một ví dụ ngắn; chỉ hiện bẫy có thật ở dạng bài và độ khó đó.
- Trận quái nhỏ: 3 câu đúng hạ quái, lớp có 3 máu, sai trừ 1, hết máu là thua và đánh lại bằng câu khác (`config.hunt`). Câu chưa gặp ra trước.
- Sau câu đúng: Cộng XP cho một em, nhiều em hoặc cả lớp, mức 5, 10, 15; Chọn lại thì thu về.
- Màn mở đầu động (`screens/title.js`), chạy một lần mỗi lần mở game; nhạc nền chờ cú bấm đầu tiên.
- Hình và âm thanh mới do Codex làm: 3 nhân vật (`content/monsters.js`), hiệu ứng `vfx/own-monster-*`, 16 âm thanh.
- Claude tự chọn, chờ người dạy xác nhận: 3 câu, 3 máu, mức XP. Câu hỏi và ví dụ là bản nháp do Claude soạn.
- Kiểm tra: 124 phép thử `node --test` và 13 kịch bản trình duyệt đều đạt. Chưa thử trên TV thật.

## 2027-01-01 chiều: đổi boss, màn ra mắt, tiếng riêng, con trỏ

- Mập mờ cũ là boss chính của True/False và Yes/No/Not Given; Cóc Nói Dối là quái nhỏ M11 "Thiếu thông tin" (bảng phía trên ghi tên cũ của M11). Mã dữ liệu giữ nguyên: boss vẫn là `coc`, quái vẫn là `M11`, nên bản lưu và bài đọc không đổi. Bộ phận của boss mới tên `mapmo-*`, của cóc vẫn là `coc-*`.
- Hình Mập mờ cũ cắt từ bộ người dạy gửi, khớp nối ở `content/puppets.js`.
- `screens/arrive.js`, `css/arrive.css`: màn ra mắt trước quái nhỏ, thủ vệ và boss. Không tự chuyển; "Xem bẫy" mở các trang bẫy, "Vào đánh" bắt đầu. `S.battle.entry` = boss chưa ra mắt.
- Tiếng riêng: `content/voices.js` (không đưa lên repo), đóng gói bằng `python3 tools/voices.py THƯ-MỤC` từ các tệp `<id>-cry`, `<id>-blow`; gửi tệp mới cùng tên là thay được. Hàm phát: `voice()` trong `core.js`.
- Nhạc sảnh người dạy gửi thay `title-theme.mp3`, chỉ phát ở màn mở đầu và Sảnh, lặp liền mạch.
- Đã cắt: đốm sáng và sương quanh nhân vật, bụi bay ở màn mở đầu, tia lửa ở đòn thường, hình nổ thứ hai khi trúng quái nhỏ, các tiếng chồng lên nhau trong một đòn.
- Con trỏ: `art/ui/cursor-*.png`, khai báo ở `css/shell.css`. Hình con trỏ, hình chiêu và 68 tiếng do Codex làm.
- Sương trên bản đồ: rê chuột vào đảo chưa mở thì sương dạt sang hai bên, kèm tiếng `fog` (`screens/map.js`, `css/map.css`); mỗi lần vào đảo kêu một lần, kéo bản đồ thì không kêu.

## 2027-01-01 16:26: một bộ chỉ số chung, mỗi con một nội tại

Người dạy yêu cầu: chỉ số cũ quá cao, gấu yếu vì không né. Nay mọi anh hùng cùng bốn chỉ số, chỉ khác nội tại (`BASE` và `TRAITS` trong `rules.js`). Thay các tính cách cũ.

| Chỉ số | C | S |
|---|---|---|
| Máu | 3 tim | 4 tim (từ B+) |
| Tấn công (một câu đúng của đội) | 45 | 54 |
| Phản đòn (bị trúng thì trả boss 35) | 10% | 20% |
| Chí mạng (x2) | 5% | 15% |

| Con | Nội tại | C | S |
|---|---|---|---|
| Mèo | thêm cơ hội phản đòn | 30% | 40% |
| Thỏ | né đòn của boss | 20% | 30% |
| Gấu | mấy đòn đầu chỉ mất nửa tim | 2 | 3 |
| Hươu | đúng thì có cơ hội hồi 1 tim | 20% | 30% |
| Cú | chọn 1 trong mấy bonus | 2 | 3 |
| Chó | đang mất tim thì sát thương nhân | 1,2 | 1,3 |
| Ếch | thêm cơ hội chí mạng | 12% | 18% |
| Chuột | mỗi câu đúng liên tiếp, tối đa 3 câu | 7% | 10% |

- Đo bằng 4000 trận giả lập, 8 câu, đúng 60% và 75%: sát thương mỗi con trong khoảng 0,90 đến 1,09 lần trung bình; gấu ít gục nhất. Các con số là do Claude chọn, chờ người dạy xem.
- Trận đang đánh dở được tính lại theo chỉ số mới.

## 2027-01-01 20:51: boss nói bằng giọng của người dạy

- Mập mờ cũ có 13 câu do người dạy thu (bị đánh: `say1` đến `say3`, `say7` đến `say10`; tấn công: `say4` đến `say6`; gục ngã: `say11`; đáp án False mà có đội chọn True: `say12`; xuất hiện: `say13`) trong `content/voices.js`, không đưa lên repo; đóng gói bằng `tools/voices.py`, tệp `<id>-say1`, `<id>-say2`).
- `content/lines.js`: lúc nói của từng câu (xuất hiện, tung chiêu, bị đòn). Lời để trống theo ý người dạy: chỉ có tiếng, không có bong bóng chữ.
- `screens/speak.js`: mỗi lúc một câu. Màn TV riêng hiện cùng bong bóng.
- Khớp giọng với động tác (21:00): `tools/voices.py` cắt khoảng lặng hai đầu (trước đó gần 0,8 giây), giữ nguyên chất giọng gốc theo ý người dạy, đo chỗ nhấn cuối câu và độ to từng 0,05 giây. Boss nói trước rồi đòn rơi đúng chỗ nhấn cuối (`windup`, `strikeAt`); miệng, đầu và tay cử động theo giọng (`mouthOf`, `speakUp`).
- Các câu người dạy chọn từ video 27 câu (23:11): câu 2, 3, 19, 26 = `say7` đến `say10`, câu 16 = `say11`, câu 13 = `say12`, câu 22 và 23 liền nhau = `say13`; các câu còn lại bỏ.
- Câu `tricked` chỉ nói một lần mỗi câu hỏi, cả khi đáp án No mà đội chọn Yes (`trickLine`). Hai màn hình: game tự biết đội chọn gì. Một màn hình: chấm "Sai" rồi bấm "Chọn True" ở hàng của đội (`D.mt`).
- Lúc nói và tần suất (23:27, `linesIn`): trong một đợt đánh của các đội, boss nói một câu `hurt` ở đòn đặc biệt đầu tiên (chí mạng, ngôi sao, từ x1,4); đòn thường thì im; đợt kết thúc bằng gục ngã thì chỉ nói câu gục ngã. Mỗi đợt boss gây sát thương nói một câu `blow`, kể cả khi trúng nhiều đội. Thứ tự câu xáo một lần rồi xoay vòng; mỗi câu nhiều nhất `MOST` = 2 lần một trận, hết thì dùng tiếng ra đòn thường.

## 2027-01-01 23:45: mở trên điện thoại

- `fit()` đo bằng `documentElement.clientWidth`, vì trên điện thoại `innerWidth` nở theo sân khấu 1280 px làm game bị phóng to, mất mép. Cầm dọc: cả màn hình thu nhỏ, có dòng nhắc xoay ngang; cầm ngang: đủ nút, chơi được. Mới thử bằng Chromium giả lập iPhone 13, chưa thử trên máy thật.

## 2027-01-02: nút thoát về sảnh

- "Lưu và nghỉ" dưới trận đổi thành "Thoát về sảnh" (`D.rest` đưa về sảnh thay vì màn đầu), thêm cùng nút ở màn ăn mừng và bảng kết quả. Trận được giữ, đánh tiếp bằng "Tiếp tục" ở Bản đồ hoặc màn đầu.

## 2027-01-02 10:20: bản chính thức

- Người dạy chốt. Link chính (riêng tư) nay chạy bản commit `3a9f02e`, phiên bản artifact `1798860036-ff33`, 510 tệp giống hệt bản chơi thử theo sha256. Luật `db`: `saves` và `saves2` chỉ chủ trang đọc và ghi.
- Trước khi đổi đã tải 3 bản lưu trên tài khoản (`backup-live-2027-01-02/` trong thư mục dự án, không đưa lên repo) và chạy thử chuyển dữ liệu trên bản sao: số học sinh và XP khớp. `saves/` trên bản chính không bị sửa.
- Quay về: phiên bản artifact `1798560045-83df` (code `0f7cb4c`).
