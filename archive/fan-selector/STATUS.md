# Tiến trình KryziBooks

## Yêu cầu đã chốt

- Web trước, APK Android sau. Ưu tiên giao diện dọc phủ kín vùng hiển thị.
- Lưu tiến trình theo mốc lên repo public `LSiuLink/KryziBooks`.
- Splash hiện KryziBooks cùng ngôi sao/không gian gợi cảm hứng Among Us;
  tự tạo SVG và chuyển động.
- Phản hồi ngày 2026-12-02: mở đầu chỉ có nút chữ “Chào mừng” nhỏ, không viền,
  ở giữa. Chạm nút mới bắt đầu animation giới thiệu và mở giao diện.
- Màn hình không cuộn dọc; viewport tối thiểu 1× và vẫn cho phóng to.
- Thêm nút kéo chữ nhật trong rãnh ngang kiểu mở khóa iPhone cũ; vị trí trong rãnh
  và góc xoay dùng cùng một offset liên tục, không dùng bước kéo cố định 68 px.
- Trang chính hỏi **“Bạn muốn gì?”** và có nửa vòng cung dạng cánh quạt.
  Thiết kế riêng, không dùng artwork/logo Omnitrix.
- Mục chọn: AI, Code, Game, Education, Music, Ẩm thực, Coming soon.
- Kéo vòng cung rồi buông để vào mục. Hoặc vuốt vùng giới thiệu để đổi mục,
  rồi chạm để vào. Có thể chạm trực tiếp ô trên cung.

## Đã có

- Welcome chờ thao tác người dùng. Sau khi chạm, splash chuyển trang sau 4,8 giây,
  có nút bỏ qua; reduced-motion vào ngay sau thao tác welcome.
- Nút chữ nhật có vai trò slider và ARIA, kéo ngang có giới hạn hai đầu, buông để
  chốt chủ đề rồi chạm phần giới thiệu để mở. Home/End và mũi tên hoạt động.
- Sau phản hồi preview trống: có bản một file tại `dist/kryzibooks-preview.html`,
  tạo bằng `pnpm run preview:build`; gộp toàn bộ CSS/JS và bỏ font import từ mạng.
  Bản nguồn có CSS tối thiểu nội tuyến cho welcome. Ưu tiên gửi bản gộp trong chat.
- Vòng cung xoay liên tục theo ngón tay, chọn mục gần nhất khi buông.
- Mỗi mục có icon SVG riêng, màu nhấn, mô tả và chỉ báo vị trí.
- Nút trước/sau, phím mũi tên, Enter/Space, focus rõ ràng, live region.
- Trang chủ đề theo hash (`#ai`, `#code`, `#game`, `#education`, `#music`, `#food`),
  có nút quay lại và trạng thái nội dung đang chuẩn bị.
- Coming soon không mở route. Không dựng thư viện/số lượng nội dung giả.
- Hủy kéo, mất capture, đa chạm, điều hướng khi giữ tay và cú click phát sinh sau
  thao tác kéo đã có bảo vệ.
- JS classic chạy với file HTML trực tiếp; không có thư viện runtime hay build.

## Kiểm tra đã thực hiện

- `pnpm run test:coverage`: 64/64 PASS sau welcome, rãnh kéo, sửa từ review và
  kiểm thử preview không tải file ngoài;
  lines 100%, branches 96,84%, functions 98,53%.
- `pnpm run format:check`: PASS. `git diff --check`: PASS.
- `pnpm audit --audit-level high`: không tìm thấy lỗ hổng đã biết.
- Có kiểm thử lỗi khởi động, reduced motion, focus/route, gesture và remount.
- Chi tiết RED/GREEN trong `docs/selector.tdd.md`; RED checkpoint `e8ed732`.
- Welcome/rail: RED checkpoint `db82669` (31 pass, 12 fail), mô tả tại
  `docs/welcome-rail.tdd.md`. Các test cũ vẫn được chạy.
- Review bổ sung: checkpoint `0ece094`; sửa vòng nối, Enter/Space khi giữ nút,
  blur/visibilitychange, pointer capture và bán kính theo chiều cao. Có CSS
  contracts cho bố cục ngang hai cột, chưa có screenshot/render thực tế.
- Preview: RED `92e8a3e`, GREEN 3/3 tests riêng; thực thi mã HTML gộp trong DOM
  với tải CSS/JS ngoài bị tắt. Báo cáo `docs/preview-loading.tdd.md`. Nguyên nhân
  màn hình trống trong AntiGem vẫn chưa xác nhận do chưa đọc được renderer/log.

## Giới hạn / việc chưa xác nhận

- Browser của harness chưa kết nối. Chưa có screenshot, kiểm tra render trên
  điện thoại/desktop, đo hiệu năng hoặc kiểm tra pointer capture native bằng E2E.
  DOM test không thay thế các bước này. Gate hình ảnh hiện chưa đạt vì thiếu bằng chứng render.
- Cần người dùng xem cảm giác kéo, tỉ lệ tốc độ mới, render/scroll/zoom trên thiết
  bị qua preview; chưa chốt thiết kế cuối. DOM tests không xác nhận bố cục thật.
- Nội dung thật trong mỗi mục chưa xây. Chưa có backend, đăng nhập, APK, Pages.
- Font dùng bản có sẵn trên thiết bị; bản preview gộp không cần mạng.
- CSS phủ vùng viewport được cấp; khung chat, thanh browser và fullscreen hệ thống
  do ứng dụng chứa quản lý. Chưa khóa xoay màn hình.

## Tiếp tục từ đây

1. Xem preview vòng chọn trên điện thoại, lấy phản hồi về cung tròn và chuyển động.
2. Khi có browser, kiểm tra 375×667, 390×844, 480×960, 1440×900; zoom, thao tác
   thật, quay lại bằng browser và reduced motion. Lưu screenshot cùng evidence.
3. Chốt chức năng và nguồn nội dung cho từng chủ đề trước khi xây trang chuyên mục.
4. Khi bản web ổn định, thêm Capacitor để đóng gói Android.

## Quy tắc tiếp tục

Đọc README, STATUS, `git status` và commit gần nhất. Chạy test sau thay đổi hành vi,
cập nhật trạng thái rồi đẩy mốc lên GitHub. Không đưa token/mật khẩu vào repo.
