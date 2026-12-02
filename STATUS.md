# Tiến trình KryziBooks

## Bản đang dùng

Giao diện gốc được khôi phục tại commit `640bc8a`, sau đó chỉnh cục bộ theo yêu
cầu được đính chính ngày 2026-12-02: splash → welcome đồ họa/nút xoay giữa → main;
thanh gạt xoay đều cùng tốc độ nút giữa, vuốt trực tiếp thẻ có quán tính.
Giữ artwork, màu sắc, splash và thẻ của bản khôi phục; không thay bằng app trong
archive. Toàn bộ app nằm trong `index.html`; không cần build hay file từ mạng.
Nguồn gốc và cách đối chiếu bản nền nằm trong
[`docs/recovered-version.md`](docs/recovered-version.md).

## Luồng hiện tại

1. **Tải app** — tự chạy splash sách/ngôi sao/KryziBooks; giữ nguyên SVG gốc.
2. **Chào mừng** — lời chào, đồ họa sách/vòng thiên văn, nút xoay tròn ngay giữa.
   Chỉ nút tròn kích hoạt main; chạm nền/đợi không tự bỏ qua. Lần giữ/buông đầu
   không được nhảy thẳng tới trang chủ đề, kể cả giữ lâu hơn animation bung thẻ.
3. **Vòng chọn** — “Bạn muốn gì?” và thẻ chương đáp xuống. Giữ nút giữa để xoay
   đều, buông để mở chương ở những lần sau. Thanh gạt chữ nhật điều khiển hướng,
   dùng chung tốc độ `.92` khoảng chương/giây với nút giữa, không tỷ lệ theo quãng
   hay vận tốc ngón tay; giữ mép vẫn xoay, buông dừng không tự mở.
   Muốn nhanh/chậm theo tay: giữ trên thẻ rồi vuốt; có vận tốc và ma sát giảm dần,
   chống click nhầm sau vuốt. Reduced-motion vẫn kéo trực tiếp nhưng không trôi.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại vòng chọn.
   Nội dung bên trong đang được chuẩn bị.

Chủ đề: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Coming soon chỉ báo sắp ra mắt và giữ người dùng ở vòng chọn.

## Kiểm tra đã thực hiện

- `node --test tests/app-flow.test.js`: 33/33 PASS trong lần chạy gần nhất.
  - File không tải CSS/JS/font bên ngoài.
  - Splash tự chuyển tới welcome có đồ họa ở cả hai chế độ chuyển động.
  - Chỉ hub mở main; pointer/keyboard/click hỗ trợ, buông đầu không mở nhầm mục.
  - Mở trang chương bằng thẻ, địa chỉ `#ai`, quay lại đúng vòng chọn.
  - Coming soon chỉ hiện thông báo, không điều hướng.
  - Thanh gạt ở hai độ rộng cùng rate với hub; không phụ thuộc tốc độ tay, giữ
    mép qua một vòng đủ 7 chủ đề, đảo hướng và dừng đúng khi buông/hủy.
  - Rate không chậm theo frame rớt (test frame 100ms); welcome màn ngắn vẫn giữ
    khoảng cách header bằng CSS contract, chưa có bằng chứng render.
  - Giữ rãnh nhiều vòng vẫn hiện fan; sửa modulo âm thay vì cộng hằng số hữu hạn.
    Giữ hub sau khi đã vào main vẫn mở đúng chủ đề khi buông.
  - Vuốt thẻ nhanh tạo quán tính lớn hơn vuốt chậm, ma sát dừng hẳn, không mở
    nhầm mục; tap mới vẫn mở được; đổi trang/ẩn cửa sổ dừng mọi chuyển động.
  - CSS/viewport contracts: minimum-scale=1, không chặn zoom vào, khóa overflow.
  - Ba kiểm tra hình học ở stage cao 130/200/310px: thẻ giữa không che nút tròn.
- RED checkpoint hiện tại: `69da1a9` (23 tests: 6 pass, 17 fail trước sửa).
- Chi tiết hiện tại: `docs/rotary-rate-swipe.tdd.md`; tài liệu welcome-rail cũ chỉ
  ghi lịch sử cách hiểu trước, đã bị yêu cầu mới thay thế.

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

1. Mở `index.html` trên điện thoại: splash → welcome có đồ họa/hub giữa → main;
   kiểm tra thanh gạt xoay đều như hub, giữ mép vẫn xoay, vuốt thẻ có quán tính.
   Kiểm tra tiếp không cuộn dọc, zoom >=1× và bố cục ngang/dọc trên thiết bị thật.
2. Chốt nội dung cho từng chương trước khi xây trang chuyên mục.
3. Khi bản web ổn định, thêm Capacitor để đóng gói Android.

## Quy tắc tiếp tục

Đọc README, STATUS, `git status` và commit gần nhất. Chạy test sau thay đổi hành vi,
cập nhật trạng thái rồi đẩy mốc lên GitHub. Không đưa token/mật khẩu vào repo.
