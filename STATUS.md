# Tiến trình KryziBooks

## Bản đang dùng

Giao diện gốc được khôi phục tại commit `640bc8a`; ngày 2026-12-02 bộ chọn thẻ
kéo dọc được thay bằng quạt chọn theo điểm chạm. Luồng splash → welcome đồ họa →
quạt chủ đề giữ nguyên artwork, màu sắc, splash và các thẻ. Toàn bộ app nằm trong
`index.html`, không cần mạng.
Nguồn gốc và cách đối chiếu bản nền nằm trong
[`docs/recovered-version.md`](docs/recovered-version.md).

## Luồng hiện tại

1. **Tải app** — tự chạy splash sách/ngôi sao/KryziBooks; giữ nguyên SVG gốc.
2. **Chào mừng** — lời chào và đồ họa sách/vòng thiên văn; chạm màn hình để mở
   quạt chủ đề ở gần điểm chạm, hoặc dùng bàn phím để mở quạt ở tâm.
3. **Quạt chủ đề** — bảy thẻ tỏa quanh điểm chạm. Kéo tới thẻ để làm sáng rồi thả
   để mở; thả trung tính chỉ giữ quạt mở. Tâm quạt tự dịch khi chạm sát mép, thẻ
   vẫn vừa stage ở các kích thước hẹp/ngắn. Chạm thẻ, tab/Enter/Space và bảng chọn
   vẫn hỗ trợ; Coming soon hiện thông báo mà không điều hướng.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại quạt chủ đề.
   Focus trở về thẻ đang chọn; đổi lịch sử trình duyệt trong lúc quay lại vẫn
   hoàn tất chuyển màn hình. Nội dung bên trong đang được chuẩn bị.

Chủ đề: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Coming soon chỉ báo sắp ra mắt và giữ người dùng ở bộ thẻ.

## Kiểm tra đã thực hiện

- `node --test tests/*.test.js`: 35/35 PASS trong lần chạy gần nhất.
  - File không tải CSS/JS/font bên ngoài.
  - Splash tự chuyển tới welcome có đồ họa ở cả hai chế độ chuyển động.
  - Splash và welcome đồ họa còn nguyên; chạm bất kỳ đâu mở fan và không tự chọn
    chủ đề nếu chỉ chạm/thả.
  - Kéo tới thẻ làm sáng lựa chọn; unfold dừng trong gesture, pointer gốc quyết
    định thao tác, thả trên thẻ mở đúng chương kể cả khi chỉ có pointerup.
  - Tâm fan dịch vào trong khi chạm sát mép; kiểm tra DOM ở portrait, landscape
    và stage ngắn, không phát sinh NaN/Infinity.
  - Tab/keyboard, nhấn thẻ, bảng chọn, routing/quay lại và Coming soon giữ nguyên.
  - Chỉ chặn click tổng hợp của thao tác kéo vừa kết thúc (kể cả click đến trễ
    không có `pointerId`);
    chạm tiếp vẫn mở được chủ đề. Quay lại đưa focus về thẻ đang chọn;
    `popstate` giữa hiệu ứng quay lại không làm kẹt màn hình.
  - Hủy bằng pointercancel/blur/ẩn cửa sổ/resize dừng gesture mà không điều hướng.
  - CSS/viewport contracts: minimum-scale=1, không chặn zoom vào, khóa overflow.
  - Kiểm tra geometry ở portrait hẹp, landscape ngắn và stage rất thấp.
- RED cho quạt mới: `node --test --test-name-pattern='touch anywhere|dragging over a topic|radial cards|accessible fan' tests/app-flow.test.js`
  thất bại 4/4 trên hành vi cũ. GREEN: `node --test tests/*.test.js`, 35/35 PASS.
  Chi tiết: [`docs/touch-fan-selection.tdd.md`](docs/touch-fan-selection.tdd.md).
- Lịch sử RED/GREEN cho bộ thẻ kéo dọc và hồi quy click vẫn ở
  [`docs/diagonal-card-deck.tdd.md`](docs/diagonal-card-deck.tdd.md); phần này đã
  được thay thế bởi quạt chạm.

Kiểm thử DOM không thay thế việc xem render thật trên điện thoại.

## Đã lưu trữ

Bản thử nghiệm quạt cũ và các kiểm thử riêng còn trong `archive/fan-selector/`;
`index.html` hiện dùng triển khai quạt theo điểm chạm.

## Giới hạn / việc chưa xác nhận

- Chưa có screenshot hoặc kiểm tra render thực tế trên thiết bị trong phiên này.
  Chưa xác nhận fit toàn bộ điều khiển, giới hạn zoom, khóa kéo dọc hay pointer
  capture bằng browser thật; DOM/CSS contracts không chứng minh được các điểm này.
- Nội dung thật trong từng chương chưa xây; chưa có backend, đăng nhập, APK.
- Chưa cấu hình GitHub Pages; repo mới lưu mã nguồn.

## Tiếp tục từ đây

1. Mở `index.html` trên điện thoại: splash → welcome → quạt; kiểm tra chạm/kéo/thả,
   vùng sát mép, chạm thẻ, quay lại, zoom và bố cục ngang/dọc thật.
2. Chốt nội dung cho từng chương trước khi xây trang chuyên mục.
3. Khi bản web ổn định, thêm Capacitor để đóng gói Android.

## Quy tắc tiếp tục

Đọc README, STATUS, `git status` và commit gần nhất. Chạy test sau thay đổi hành vi,
cập nhật trạng thái rồi đẩy mốc lên GitHub. Không đưa token/mật khẩu vào repo.
