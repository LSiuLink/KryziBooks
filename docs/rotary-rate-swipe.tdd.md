# Welcome đồ họa, thanh gạt tốc độ đều, vuốt thẻ có quán tính

Ngày 2026-12-02. Base `004127f`. Yêu cầu đính chính trực tiếp từ người dùng;
không có file plan. Giữ nguyên giao diện/artwork khôi phục, không thay app bằng archive.

## Hành vi chốt lại

1. Tự tải splash sách/sao → welcome có đồ họa và nút xoay tròn chính giữa →
   main chỉ sau khi kích hoạt hub. Không có màn trống chỉ dòng “Chào mừng”.
2. Rail chữ nhật là điều khiển tốc độ đều/hướng, không phải vị trí wheel.
   Chung `ORBIT_SPEED=.92` khoảng chương/giây với hub. Tốc độ ngón tay không đổi
   tốc độ xoay, giữ ở mép tiếp tục xoay; release/cancel dừng, không mở chủ đề.
3. Vuốt trực tiếp thẻ theo khoảng tay, tốc độ vuốt cấp vận tốc quán tính, ma sát
   mũ giảm vận tốc về zero. Reduced-motion không chạy quán tính tự động.

## RED → GREEN

- RED `69da1a9` trên `main`, chỉ cập nhật test: `node --test tests/app-flow.test.js`
  thực chạy 23 tests, 6 pass/17 fail vì flow mới, rate và swipe chưa triển khai.
  Clock fixture được sửa trước ghi RED để không tính lỗi setup làm hành vi fail.
- GREEN cùng lệnh: 33 tests, 33 pass, 0 fail/skip. Đồng hồ `performance.now`,
  rAF và window timeouts được giả lập trước khi nạp HTML; không dùng sleep.
- Test bổ sung bắt lỗi guard sau swipe chặn cả tap mới; sửa bằng reset guard ở
  pointerdown mới có chủ đích. Test chọn chủ đề có nội dung, không nhầm Coming soon.
- Review bắt hai lỗi nữa: dt bị cap làm rate chậm khi frame rớt, compact welcome
  bỏ minimum header clearance. Reproducer trước sửa: `.414` vs `.92` khi frame
  100ms, và CSS compact không có `max(80px,…)`. Sau sửa cả hai đều PASS.
- Giữ rãnh hơn 100 vòng bắt lỗi modulo âm khiến fan mất hết thẻ; repro 0 thẻ
  visible trước sửa, đổi sang modulo dương chuẩn và test PASS. Thêm hồi quy
  hub giữ/buông lần sau mở đúng Code, không làm hỏng hành vi mở chương cũ.

| Bảo đảm                                                          | Nhóm test trong `tests/app-flow.test.js`       | Loại                  |
| ---------------------------------------------------------------- | ---------------------------------------------- | --------------------- |
| Splash tự chạy rồi chờ welcome đồ họa/hub center                 | loading; splash leads… reduced true/false      | DOM/CSS contract      |
| Hub đầu tiên chỉ mở main, cả giữ lâu, keyboard và click AT       | welcome hold; Enter/Space; screen-reader click | DOM integration       |
| Rail = hub rate ở 240/360px, nhanh/chậm tay không đổi rate       | rail rotates…; fast and slow thumb paths…      | Deterministic rAF     |
| Giữ mép xoay tiếp qua wrap, đảo hướng theo delta mới, buông dừng | endpoints; reverses on latest motion…          | Deterministic rAF     |
| Hủy/lost capture/blur/resize/visibility, đúng pointer, keyboard  | rate control stops…; ignores…; holding arrow…  | DOM integration       |
| Swipe theo tay, vuốt nhanh quán tính lớn, ma sát dừng hẳn        | direct card swipes…                            | Deterministic rAF     |
| Không click nhầm; tap mới/đứng yên/cancel/reduced-motion đúng    | deliberate tap; swipe back; cancellation…      | DOM integration       |
| Route/back/Coming soon; đổi trang chặn điều khiển ẩn             | ordinary card taps; opening a topic…           | DOM integration       |
| Min zoom1, không scroll, offline và clearance stage              | viewport; single HTML; clearance…              | CSS/geometry contract |

## Phạm vi xác minh

Đã kiểm tra state/sự kiện/transform bằng Happy DOM, không phải renderer thật.
Chưa có browser gắn vào phiên hoặc Chromium cục bộ; chưa có E2E/screenshots.
Center, khả năng đọc, chạm/pointer capture thật, pinch zoom và cảm giác quán tính
trên thiết bị: NOT PERFORMED. Bước kế là xem bản HTML trên điện thoại người dùng.

Không thêm dependency/backend/API hay nguồn dữ liệu HTML không tin cậy. Test có
quyền thực thi inline JS từ file repo được kiểm soát, không phải sandbox bảo mật.
Không dùng coverage 100% rỗng của Node làm coverage app inline; ngưỡng 80% chưa
được đo đáng tin cậy. Build/TypeScript không áp dụng; không có ESLint config.

Review độc lập đã chạy 31/31 test ở mốc trước hai hồi quy cuối, xác nhận hai P2
được sửa và không còn blocker ở phạm vi review; không thấy bí mật, request ngoài
hay đường dữ liệu không tin cậy đi vào HTML. Full suite sau modulo/hub: 33/33.

Tự đánh giá: accuracy 4/5 (33 tests, syntax và kiểm tra art, thiếu browser);
completeness 3/5 (triển khai đủ ba cơ chế nhưng chưa xác nhận thiết bị);
clarity 4/5 (README phân biệt rate control/swipe); actionability 4/5 (HTML offline
có preview, cần người dùng kiểm tra tay); conciseness 4/5 (giữ app một file,
không dependency mới). Trung bình 3,8/5. Ưu tiên tiếp là render/gesture thực tế,
không tiếp tục tự thiết kế lại. Chưa thể khẳng định người dùng đã hài lòng.
