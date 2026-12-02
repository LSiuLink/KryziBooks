# Tiến trình KryziBooks

## Bản đang dùng

Giao diện gốc được khôi phục tại commit `640bc8a`, sau đó đổi bộ chọn vòng xoay
thành bộ thẻ kéo dọc theo yêu cầu ngày 2026-12-02. Luồng splash → welcome đồ họa →
bộ thẻ được giữ nguyên. Artwork, màu sắc, splash và thẻ của bản khôi phục vẫn còn;
không dùng app trong archive. Toàn bộ app nằm trong `index.html`, không cần mạng.
Nguồn gốc và cách đối chiếu bản nền nằm trong
[`docs/recovered-version.md`](docs/recovered-version.md).

## Luồng hiện tại

1. **Tải app** — tự chạy splash sách/ngôi sao/KryziBooks; giữ nguyên SVG gốc.
2. **Chào mừng** — lời chào và đồ họa sách/vòng thiên văn; chỉ nút tròn giữa mở
   bộ thẻ, chạm nền hoặc đợi không tự bỏ qua.
3. **Bộ thẻ** — bảy thẻ theo đường chéo trên-phải → dưới-trái; thẻ đang chọn lớn
   ở giữa, thẻ hai bên thu nhỏ dần. Kéo lên/xuống để chọn, vuốt nhanh chuyển một
   mục; kéo ngắn sẽ snap về mục gần nhất. Có nút trước/sau, dấu chấm, bộ đếm,
   nhãn lựa chọn, toast Coming soon và thao tác bàn phím; không còn vòng xoay hay
   thanh tốc độ. Reduced-motion snap ngay, không chạy animation frame.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại bộ thẻ.
   Focus trở về thẻ đang chọn; đổi lịch sử trình duyệt trong lúc quay lại vẫn
   hoàn tất chuyển màn hình. Nội dung bên trong đang được chuẩn bị.

Chủ đề: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Coming soon chỉ báo sắp ra mắt và giữ người dùng ở bộ thẻ.

## Kiểm tra đã thực hiện

- `node --test tests/*.test.js`: 32/32 PASS trong lần chạy gần nhất.
  - File không tải CSS/JS/font bên ngoài.
  - Splash tự chuyển tới welcome có đồ họa ở cả hai chế độ chuyển động.
  - Splash và welcome đồ họa còn nguyên; chỉ hub mở bộ thẻ, không nhảy thẳng
    vào chủ đề.
  - Hình học xếp chéo, tâm lớn nhất, các thẻ thu nhỏ dần; stage cao 130/200/310px.
  - Kéo lên/xuống theo tay, kéo ngắn snap lại, vuốt nhanh chuyển đúng một mục,
    reduced-motion không tạo animation frame và drag không gây click nhầm.
  - Nút trước/sau, phím mũi tên, dấu chấm, bộ đếm, chọn mục, routing/quay lại và
    Coming soon giữ nguyên.
  - Chỉ chặn click tổng hợp của thao tác kéo vừa kết thúc (kể cả click đến trễ
    không có `pointerId`);
    chạm tiếp vẫn mở được chủ đề. Quay lại đưa focus về thẻ đang chọn;
    `popstate` giữa hiệu ứng quay lại không làm kẹt màn hình.
  - Hủy bằng pointercancel/blur/ẩn cửa sổ/resize không để lại animation; bố cục
    ngắn vẫn giữ khoảng cách header theo CSS contract.
  - CSS/viewport contracts: minimum-scale=1, không chặn zoom vào, khóa overflow.
  - Kiểm tra geometry ở stage cao 130/200/310px để xác nhận thẻ giữa vừa vùng hiển thị.
- RED checkpoint cho bộ thẻ: `4615ab2`; test hình học thất bại với bộ chọn cũ
  (thẻ đang chọn lệch tâm). GREEN evidence: `docs/diagonal-card-deck.tdd.md`.
- RED checkpoint hồi quy: `b150dcf`; test chạm ngay sau khi kéo thất bại trước
  bản sửa. Bản cập nhật xử lý click đến trễ và pointer xen kẽ; bộ test hiện đạt
  32/32, gồm click Safari dạng `MouseEvent` thiếu `pointerId`. Chi tiết và giới
  hạn trong TDD evidence.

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

1. Mở `index.html` trên điện thoại: splash → welcome → bộ thẻ; kiểm tra kéo dọc,
   snap, chạm mở chủ đề, quay lại, zoom và bố cục ngang/dọc thật.
2. Chốt nội dung cho từng chương trước khi xây trang chuyên mục.
3. Khi bản web ổn định, thêm Capacitor để đóng gói Android.

## Quy tắc tiếp tục

Đọc README, STATUS, `git status` và commit gần nhất. Chạy test sau thay đổi hành vi,
cập nhật trạng thái rồi đẩy mốc lên GitHub. Không đưa token/mật khẩu vào repo.
