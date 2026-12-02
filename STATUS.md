# Tiến trình KryziBooks

## Bản đang dùng

Bản gốc của màn hình mở đầu và vòng chọn chương đã được khôi phục nguyên văn
ngày 2026-12-02 từ phiên chat trước. Toàn bộ app nằm trong `index.html`; không
cần build, không tải CSS/JS/font từ mạng. Nguồn gốc và cách đối chiếu nằm trong
[`docs/recovered-version.md`](docs/recovered-version.md).

## Luồng hiện tại

1. **Splash** — sách mở cùng ngôi sao, chữ KryziBooks và câu
   “Mỗi trang sách, một hành trình.”, tự chuyển sau khoảng 2,5 giây.
2. **Chào mừng** — “Chào mừng bạn.”, dòng “✦ MỘT HÀNH TRÌNH DÀNH RIÊNG CHO BẠN”,
   “Một thế giới mới đang đợi sự tò mò của bạn.”, vòng thiên văn bảy chương,
   “CHƯƠNG ĐẦU TIÊN … 01 / 07”, nút giữa “GIỮ ĐỂ KHỞI ĐỘNG · BUÔNG ĐỂ KHÁM PHÁ”.
3. **Vòng chọn** — chạm màn hình để thẻ chương đáp xuống, tiêu đề đổi thành
   “Bạn muốn gì?”, có thanh trượt và nút trước/sau. Giữ nút giữa để xoay, buông
   để mở chương.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại vòng chọn.
   Nội dung bên trong đang được chuẩn bị.

Chủ đề: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Coming soon chỉ báo sắp ra mắt và giữ người dùng ở vòng chọn.

## Kiểm tra đã thực hiện

- `node --test tests/*.test.js`: 5/5 PASS.
  - File không tải CSS/JS/font bên ngoài.
  - Splash chuyển sang màn chào mừng, đủ 7 chương, tiêu đề và bộ đếm đúng.
  - Chạm màn hình làm thẻ chương đáp xuống, chọn sẵn AI.
  - Mở trang chương bằng thẻ, địa chỉ `#ai`, quay lại đúng vòng chọn.
  - Coming soon chỉ hiện thông báo, không điều hướng.
- `git diff --check`: sạch.

Kiểm thử DOM không thay thế việc xem render thật trên điện thoại.

## Đã lưu trữ

Hướng thiết kế “vòng cung dạng cánh quạt” và các kiểm thử của nó nằm trong
`archive/fan-selector/`, có README và STATUS riêng. Không còn là app chính.

## Giới hạn / việc chưa xác nhận

- Chưa có screenshot hoặc kiểm tra render thực tế trên thiết bị trong phiên này.
- Nội dung thật trong từng chương chưa xây; chưa có backend, đăng nhập, APK.
- Chưa cấu hình GitHub Pages; repo mới lưu mã nguồn.

## Tiếp tục từ đây

1. Mở `index.html` trên điện thoại, xem splash, màn chào mừng, thao tác giữ/xoay
   và mở chương; ghi lại cảm nhận.
2. Chốt nội dung cho từng chương trước khi xây trang chuyên mục.
3. Khi bản web ổn định, thêm Capacitor để đóng gói Android.

## Quy tắc tiếp tục

Đọc README, STATUS, `git status` và commit gần nhất. Chạy test sau thay đổi hành vi,
cập nhật trạng thái rồi đẩy mốc lên GitHub. Không đưa token/mật khẩu vào repo.
