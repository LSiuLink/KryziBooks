# Màn chào mừng và thanh kéo — bằng chứng kiểm thử

Ngày: 2026-12-02. Yêu cầu lấy từ phản hồi trực tiếp của người dùng trong phiên này;
không dùng file kế hoạch bên ngoài.

## Hành vi cần đạt

- Người dùng chỉ thấy nút chữ “Chào mừng” nhỏ, không viền, ở chính giữa màn hình
  ban đầu. Animation chỉ bắt đầu sau khi kích hoạt nút.
- Trang vừa viewport, không cuộn dọc; viewport có `minimum-scale=1`, cho phép zoom in.
- Người dùng kéo nút chữ nhật qua lại trong rãnh ngang để xoay vòng chọn. Vị trí
  trong toàn rãnh ánh xạ liên tục đến bảy chủ đề, thay cho bước cố định 68 px.
- Buông thanh kéo chốt chủ đề; chạm phần giới thiệu để mở. Các thao tác vòng cung
  và phần giới thiệu đã có vẫn được giữ.

## RED

Lệnh thực chạy: `pnpm test`.

Kết quả trước khi sửa production: **43 tests, 31 pass, 12 fail**. Lỗi đến từ
welcome chưa tồn tại, intro tự chạy khi chưa chạm, và helper/thanh kéo chưa có.
Các kiểm thử vòng cung cũ vẫn chạy. Checkpoint trên nhánh `main`: `db82669`.

## GREEN

Lệnh thực chạy: `pnpm test` — **43/43 pass**.

Lệnh coverage: `pnpm run test:coverage` — **43/43 pass**, lines **100%**,
branches **93,83%**, functions **96,97%** ở lần kiểm tra đầu sau triển khai.

Kết quả cuối sau sửa theo review: `pnpm run test:coverage` — **61/61 pass**,
lines **100%**, branches **96,84%**, functions **98,53%**. `pnpm run format:check`
và `git diff --check` đều PASS; `pnpm audit --audit-level high` không tìm thấy
lỗ hổng đã biết. Không có test bị skip.

| Bảo đảm                                                                        | Nơi kiểm tra                               | Loại                   | Kết quả |
| ------------------------------------------------------------------------------ | ------------------------------------------ | ---------------------- | ------- |
| Chưa chạm thì chỉ hiện welcome; nút skip đang ẩn không vượt qua gate           | `tests/welcome-rail.test.js`               | DOM integration        | PASS    |
| Chạm welcome khởi động intro; kích hoạt lặp và timer cũ không ghi đè route     | `tests/welcome-rail.test.js`               | DOM integration        | PASS    |
| Reduced motion vẫn chờ welcome rồi bỏ qua phần animation                       | `tests/startup.test.js`                    | DOM integration        | PASS    |
| Cùng tỉ lệ quãng đường trên rãnh rộng/hẹp cho cùng góc xoay                    | `tests/welcome-rail.test.js`               | Unit                   | PASS    |
| Kéo quá hai đầu được chặn; không thay đổi object đầu vào                       | `tests/welcome-rail.test.js`               | Unit                   | PASS    |
| Dữ liệu không hữu hạn và travel không dương bị từ chối                         | `tests/welcome-rail.test.js`               | Unit                   | PASS    |
| Handle và fan dùng cùng offset liên tục, snap đồng thời, không tự mở khi buông | `tests/welcome-rail.test.js`               | DOM integration        | PASS    |
| Tọa độ khi buông được dùng kể cả thiếu pointermove cuối                        | `tests/welcome-rail.test.js`               | DOM integration        | PASS    |
| Kéo dọc không đổi lựa chọn; hủy kéo và resize khôi phục trạng thái             | `tests/welcome-rail.test.js`               | DOM integration        | PASS    |
| Arrows/Home/End cập nhật ARIA và chặn cuộn bằng phím được xử lý                | `tests/welcome-rail.test.js`               | DOM integration        | PASS    |
| Fan, preview, route, Coming soon, pointer capture và remount cũ vẫn hoạt động  | `tests/app.test.js`, `tests/wheel.test.js` | Unit + DOM integration | PASS    |

## Giới hạn bằng chứng

Review đã bổ sung các hồi quy đa chạm, mất capture, rãnh quá hẹp, route trong lúc
kéo, destroy, Enter/Space trong lúc giữ nút, đi qua điểm nối vòng cung, blur và
visibilitychange. Các ca vòng nối/phím được quan sát RED **14 pass, 5 fail** trước
khi sửa; nhóm capture/lifecycle/radius sau đó RED **19 pass, 3 fail**. Checkpoint
bổ sung: `0ece094`.

`tests/layout-contract.test.js` kiểm tra CSS cho welcome không viền, overflow và
viewport, handle chữ nhật, cùng quy tắc hai cột ở 667×375, 568×320 và 844×390.
Test bán kính kiểm tra vị trí tile với fan 432×164 và tile cao 82 px. Đây là các
contract CSS/geometry giả lập, không phải ảnh render hay bằng chứng không overlap.

Khi fan cũ đi qua điểm nối, handle theo chủ đề đã wrap ở đầu/cuối; thanh kéo mới
luôn có giới hạn hai đầu, không tự wrap. Khi buông, handle và fan dùng cùng thời
lượng/easing. Trong khi kéo, cả hai bỏ easing để cập nhật cùng offset trực tiếp.

Browser harness chưa kết nối, không có Chromium/Firefox local. Chưa chạy E2E hay
xác nhận render, chiều cao thực, scroll/zoom native, cảm giác kéo hoặc pointer
capture native trên thiết bị. Các assertion geometry DOM dùng kích thước giả
lập để kiểm tra phép ánh xạ, không chứng minh giao diện thật không cắt nội dung.
CSS và meta viewport được review bằng mã nguồn; target acceptance về hình ảnh
vẫn **NOT PERFORMED**. Không có build, TypeScript hay lint script trong dự án JS
classic này; format được kiểm bằng script hiện có.

Checkpoint RED/GREEN sẽ được giữ trên nhánh hiện tại. Nếu squash về sau, giữ báo
cáo này cùng mô tả RED/GREEN trong commit hoặc PR.

## Tự đánh giá đầu ra

| Trục          | Điểm / 5 | Bằng chứng và điểm cần cải thiện                                                                           |
| ------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| Accuracy      | 4        | Unit/DOM và CSS contracts kiểm tra phép ánh xạ; chưa có bằng chứng browser về chuyển động thật.            |
| Completeness  | 3        | Đã sửa gate, rail và viewport; xác nhận không cắt nội dung trên thiết bị còn thiếu.                        |
| Clarity       | 4        | README ghi rõ cách kéo/chạm; cần người dùng xác nhận tỉ lệ tốc độ có đúng cảm giác mong muốn.              |
| Actionability | 4        | Có `index.html` chạy trực tiếp và test scripts; xác nhận hình ảnh cần browser hoặc preview của người dùng. |
| Conciseness   | 4        | Giữ cấu trúc hiện tại; các thao tác fan cũ vẫn cần mã xử lý bên cạnh rail.                                 |

Trung bình: **3,8/5**. Ưu tiên tiếp theo: kiểm tra render ở màn hình thấp, sau đó
xác nhận cảm giác kéo trên điện thoại. Người dùng có thể đánh giá thấp hơn nếu
preview vẫn bị cắt nội dung; không lấy kết quả DOM thay cho việc xác nhận đó.
