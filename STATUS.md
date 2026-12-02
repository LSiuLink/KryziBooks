# Tiến trình KryziBooks

## Bản đang dùng

Giao diện gốc được khôi phục tại commit `640bc8a`, sau đó chỉnh cục bộ theo yêu
cầu mới ngày 2026-12-02: welcome chờ chạm, khóa cuộn/thu nhỏ, nút kéo chữ nhật.
Giữ artwork, màu sắc, splash và thẻ của bản khôi phục; không thay bằng app trong
archive. Toàn bộ app nằm trong `index.html`; không cần build hay file từ mạng.
Nguồn gốc và cách đối chiếu bản nền nằm trong
[`docs/recovered-version.md`](docs/recovered-version.md).

## Luồng hiện tại

1. **Chào mừng** — chỉ có chữ “Chào mừng” nhỏ trên nút không viền, giữa màn hình;
   chưa chạm thì splash, sao, header, thẻ và footer vẫn ẩn.
2. **Splash** — chạm nút mới chạy animation sách/ngôi sao/KryziBooks; chế độ giảm
   chuyển động cũng chờ chạm trước khi rút ngắn animation.
3. **Vòng chọn** — intro tự dẫn tới “Bạn muốn gì?” và thẻ chương đáp xuống, không
   cần chạm nền thêm lần nữa. Giữ nút tròn giữa để xoay, buông để mở chương.
   Nút chữ nhật kéo trong rãnh đồng bộ theo tỉ lệ quãng rãnh khả dụng; buông giữ
   nguyên vị trí thập phân, không tự chạy ở mép, không nhảy nấc hay tự mở mục.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại vòng chọn.
   Nội dung bên trong đang được chuẩn bị.

Chủ đề: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Coming soon chỉ báo sắp ra mắt và giữ người dùng ở vòng chọn.

## Kiểm tra đã thực hiện

- `node --test tests/app-flow.test.js`: 20/20 PASS trong lần chạy gần nhất.
  - File không tải CSS/JS/font bên ngoài.
  - Welcome chỉ bắt đầu sau kích hoạt, cả chuyển động thường và giảm chuyển động.
  - Splash tự chuyển tới vòng chọn, đủ 7 chương, tiêu đề và bộ đếm đúng.
  - Mở trang chương bằng thẻ, địa chỉ `#ai`, quay lại đúng vòng chọn.
  - Coming soon chỉ hiện thông báo, không điều hướng.
  - Thanh kéo ở hai độ rộng, đảo hướng, kẹp hai đầu, giữ vị trí khi buông, không
    xoay tiếp khi giữ mép, bỏ qua ngón tay khác, hủy kéo và bàn phím.
  - CSS/viewport contracts: minimum-scale=1, không chặn zoom vào, khóa overflow.
  - Ba kiểm tra hình học ở stage cao 130/200/310px: thẻ giữa không che nút tròn.
- RED checkpoint: `c6e419e` (12 tests: 1 pass, 11 fail trước sửa production).
- Chi tiết: `docs/welcome-rail-restored.tdd.md`.

Kiểm thử DOM không thay thế việc xem render thật trên điện thoại.

## Đã lưu trữ

Hướng thiết kế “vòng cung dạng cánh quạt” và các kiểm thử của nó nằm trong
`archive/fan-selector/`, có README và STATUS riêng. Không còn là app chính.

## Giới hạn / việc chưa xác nhận

- Chưa có screenshot hoặc kiểm tra render thực tế trên thiết bị trong phiên này.
  Chưa xác nhận fit toàn bộ điều khiển, giới hạn zoom, khóa kéo dọc hay pointer
  capture bằng browser thật; DOM/CSS contracts không chứng minh được các điểm này.
- Nội dung thật trong từng chương chưa xây; chưa có backend, đăng nhập, APK.
- Chưa cấu hình GitHub Pages; repo mới lưu mã nguồn.

## Tiếp tục từ đây

1. Mở `index.html` trên điện thoại: xác nhận chỉ hiện nút welcome, chạm mới chạy
   animation; kiểm tra không cuộn dọc, zoom >=1×, kéo rãnh và giữ/xoay mở chương.
2. Chốt nội dung cho từng chương trước khi xây trang chuyên mục.
3. Khi bản web ổn định, thêm Capacitor để đóng gói Android.

## Quy tắc tiếp tục

Đọc README, STATUS, `git status` và commit gần nhất. Chạy test sau thay đổi hành vi,
cập nhật trạng thái rồi đẩy mốc lên GitHub. Không đưa token/mật khẩu vào repo.
