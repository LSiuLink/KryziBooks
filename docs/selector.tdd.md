# Bằng chứng kiểm thử — vòng chọn nội dung

## Nguồn yêu cầu

Yêu cầu trực tiếp của người dùng: màn hình chính “Bạn muốn gì?”, nửa vòng cung dạng
cánh quạt, bảy mục đã chỉ định, kéo rồi buông để mở hoặc vuốt rồi chạm; thiết kế riêng.
Ý đồ/checklist: [selector-design.md](selector-design.md).

## RED / GREEN

1. `pnpm test` trước khi có `src/wheel.js`: exit 1, cả hai test file báo
   `ERR_MODULE_NOT_FOUND`. Đây là bằng chứng thiếu implementation, chưa phải các
   assertion hành vi chạy thất bại. Checkpoint `e8ed732` lưu test contract này.
2. Sau implementation đầu: `pnpm test` chạy 21 test, 21 PASS.
3. Thêm hồi quy capture: `pnpm test`, 24 PASS / 1 FAIL, assertion `1 !== 0` tại
   kiểm tra capture trên pointerdown. Sửa để chỉ capture khi đã qua ngưỡng kéo.
4. Thêm hồi quy remount: `pnpm test`, 25 PASS / 1 FAIL, `14 !== 7` do control trùng.
   Sửa teardown để xóa control do instance tạo và trạng thái kéo.
5. `node --test --test-name-pattern='routing away' tests/app.test.js`: 1 FAIL,
   `'#ai' !== '#music'`. Sửa route để hủy gesture và chặn activation từ màn hình ẩn.
6. Thêm hồi quy chuyển implicit touch capture từ con sang container:
   `node --test --test-name-pattern='capture transferring|implicit touch capture' tests/app.test.js`,
   2 FAIL, cùng assertion `'AI' !== 'Code'`. Sửa để chỉ hủy khi surface chính mất
   capture, bỏ qua sự kiện từ con nổi bọt lên.
7. GREEN cuối: `pnpm run test:coverage`, 33 test PASS, 0 FAIL, 0 skipped.

## Các bảo đảm

| Hành vi                                                           | Kiểm thử                | Loại                   | Kết quả |
| ----------------------------------------------------------------- | ----------------------- | ---------------------- | ------- |
| Đủ bảy mục, xoay qua đầu/cuối, từ chối số không hợp lệ            | `tests/wheel.test.js`   | Unit                   | PASS    |
| Ngưỡng kéo, release chọn đúng, hủy và trở về gốc không mở nhầm    | `tests/wheel.test.js`   | Unit                   | PASS    |
| Chỉ route hợp lệ được mở                                          | `tests/wheel.test.js`   | Unit                   | PASS    |
| Splash vào home, skip không bị timer đổi trang lại                | `tests/app.test.js`     | DOM integration        | PASS    |
| Kéo trên cung mở, vuốt preview chỉ đổi mục, click sau kéo bị chặn | `tests/app.test.js`     | DOM integration        | PASS    |
| Capture chỉ bắt đầu sau ngưỡng, lost capture hủy gesture          | `tests/app.test.js`     | DOM integration        | PASS    |
| Multi-pointer, route đổi khi giữ tay, control ẩn không mở nhầm    | `tests/app.test.js`     | DOM integration        | PASS    |
| Mũi tên/Enter, focus khi mở/quay lại, direct hash và home         | `tests/app.test.js`     | DOM integration        | PASS    |
| Coming soon có status/live region, không điều hướng               | `tests/app.test.js`     | DOM integration        | PASS    |
| Remount không nhân đôi control                                    | `tests/app.test.js`     | DOM integration        | PASS    |
| Startup lỗi có retry, reduced motion bỏ chờ, SVG không có icon lạ | `tests/startup.test.js` | Unit / DOM integration | PASS    |

## Độ phủ và công cụ

Node 26.13.1, pnpm 12.22.0, happy-dom 21.0.4, prettier 3.10.1.

`pnpm run test:coverage`: toàn bộ `src/**/*.js`, lines **100%**, branches **95,52%**,
functions **94,74%**; ngưỡng tối thiểu cả ba là 80%. Coverage không đo CSS hay chất
lượng hình ảnh. `pnpm run format:check`, `git diff --check` PASS. Audit không có
lỗ hổng đã biết. Không có bước biên dịch hoặc TypeScript trong ứng dụng này.

## Khoảng trống đã biết

Browser `tabs.list` trả `connected:false`, không có browser attached. Chưa chạy
E2E trong trình duyệt thật, chưa có screenshot ở viewport mục tiêu, chưa xác nhận
native pointer capture/click targeting, cuộn, độ tương phản render hoặc độ mượt.
Test capture mô phỏng thời điểm gọi API; không phải bằng chứng hành vi native.
Browser Back được kiểm tra ở mức hash event; cần kiểm tra history thật trên máy.

Checker evidence của skill thiết kế được chạy bằng CommonJS wrapper do bản cài
skill nằm trong package ES module nhưng dùng `require`. Hàm `checkEvidence`
từ checker trả 7 thiếu sót: thiếu cả bốn viewport, accessibility/responsive chưa
có quan sát render PASS và chưa có renderedEvidence. Kết quả gate: **NOT VERIFIED**.
JSON `design-evidence.json` giữ trạng thái untested thực tế, không giả screenshot.

Các commit checkpoint giữ nguyên; báo cáo này giữ lại bằng chứng nếu lịch sử sau
này được squash. Không công bố gate hình ảnh là PASS khi thiếu browser evidence.
