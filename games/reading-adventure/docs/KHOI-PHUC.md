# Khôi phục và quay về bản cũ

## Dữ liệu nằm ở đâu

| Nơi | Bản cũ (v1) | Bản nâng cấp (v2) |
|---|---|---|
| Trình duyệt | `ielts-reading-adventure:v1` | `ielts-reading-adventure:v2` |
| Bản sao lúc chuyển | | `ielts-reading-adventure:v1:goc` (có ngày và mã kiểm tra) |
| Bài đọc trong trình duyệt | `ielts-reading-adventure:readings:v1` | `ielts-reading-adventure:readings:v2` |
| Tài khoản | `saves/main`, `saves/c-*`, `saves/r-*` | `saves2/main`, `saves2/c-*`, `saves2/r-*` |

Bản nâng cấp chỉ đọc cột giữa, không bao giờ ghi hay xoá ở đó.

## Trong game

1. Màn mở đầu, **Sao lưu**, **Tải bản sao lưu**: một tệp chứa mọi lớp và bài đọc.
2. **Mở tệp sao lưu**: các lớp trong tệp được thêm thành lớp riêng, lớp đang có giữ nguyên.
3. **Thay toàn bộ** tải dữ liệu hiện tại xuống trước rồi mới thay.
4. Nếu game báo không chuyển được dữ liệu cũ: tải bản cũ xuống bằng nút trên màn đó rồi bấm thử lại. Chưa có gì bị ghi.

## Quay về bản cũ

Bản cũ là commit `0f7cb4c`. Mở lại bản đó thì game đọc `…:v1` và `saves/` như trước khi nâng cấp. Những gì chơi trong bản mới không tự chảy ngược về: hãy tải bản sao lưu trước, tệp này mở lại được trong bản mới.

```
git switch --detach 0f7cb4c     # xem bản cũ, không mất gì
git switch claude/project-thread-x968zk
```

## Tắt phần mới khi đang dạy

Không có công tắc riêng cho từng tính năng. Cách tắt an toàn là mở lại bản cũ như trên. Trong game, có thể mở tay chặng, ải hoặc cho mượn vũ khí để vào thẳng boss khi phần đường đi gặp lỗi.

## Bật lại việc chuyển dữ liệu

Muốn chuyển lại từ đầu trên một máy: tải bản sao lưu, rồi xoá riêng khoá `ielts-reading-adventure:v2` trong trình duyệt. Lần mở sau game đọc lại v1. Nếu đang dùng tài khoản, `saves2/` cũng cần được xoá, nên chỉ làm khi đã chắc chắn.

## Khi đưa lên bản đang dùng (chỉ khi thầy cô đồng ý)

1. Khai báo `db` của trang cần thêm luật cho `saves2`: chỉ chủ trang được đọc và ghi, giống `saves`. Thiếu luật này thì người có đường link đọc được tên học sinh.
2. Tải một bản sao lưu từ bản đang dùng trước khi đăng.
3. Mở game một lần, xem số lớp, số học sinh và XP có khớp không, rồi mới dạy.
