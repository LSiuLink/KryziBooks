# Welcome và thanh kéo trên giao diện đã khôi phục

> Lịch sử: cách hiểu trong tài liệu này đã được người dùng đính chính. Không dùng
> bare welcome gate hoặc rail tỷ lệ vị trí làm yêu cầu hiện tại. Xem
> `rotary-rate-swipe.tdd.md` và STATUS cho splash → welcome đồ họa → main,
> thanh gạt fixed-rate và vuốt thẻ có quán tính.

Ngày: 2026-12-02. Bản nền: `640bc8a`; không thay app bằng bản trong archive.
Yêu cầu được rút trực tiếp từ phản hồi người dùng, không có file plan riêng.

## Các hành vi cần bảo đảm

- Chỉ nút chữ “Chào mừng” nhỏ, không viền ở giữa; chạm mới bắt đầu intro gốc.
- Không cuộn tài liệu theo chiều dọc, minimum-scale=1, vẫn cho zoom vào.
- Nút chữ nhật kéo trong rãnh ngang; xoay theo quãng rãnh thực tế, không nhảy
  nấc hoặc chạy tiếp khi buông; việc mở mục vẫn qua thẻ hoặc nút giữa.
- Giữ nguyên SVG, màu và chủ đề của bản khôi phục.

## RED

Checkpoint `c6e419e`, trên nhánh `main` của tác vụ này.

Lệnh thực chạy: `node --test tests/app-flow.test.js`.
Kết quả: 12 tests, 1 pass, 11 fail. Thiếu welcome gate, thiếu minimum-scale,
chưa có rail chữ nhật. Đây là thiếu hành vi cần triển khai, không phải lỗi setup.

## GREEN

Cùng lệnh `node --test tests/app-flow.test.js`: 20 tests, 20 pass, 0 fail,
0 skipped. Các trường hợp bổ sung kiểm tra intro thường, giữ mép, tiếp tục kéo
từ vị trí lẻ, rãnh quá ngắn, điều khiển ẩn khi đã mở trang chương và khoảng hở
giữa thẻ/nút tròn ở ba chiều cao stage.

| Bảo đảm                                                   | Test trong `tests/app-flow.test.js`                           | Loại                  | Kết quả |
| --------------------------------------------------------- | ------------------------------------------------------------- | --------------------- | ------- |
| Chỉ nút welcome, không tự chạy, click chỉ bắt đầu một lần | only a small borderless welcome button…; normal-motion intro… | DOM integration       | PASS    |
| minimum-scale=1, không chặn zoom vào, overflow khóa       | the viewport prevents zooming out…                            | CSS/metadata contract | PASS    |
| Không cần mạng, intro/thẻ/mở chương/quay lại/Coming soon  | the standalone page… và các app-flow tests                    | DOM integration       | PASS    |
| 1/4 quãng kéo = 1,5 khoảng chương tại hai độ rộng         | rail motion… 240px, 360px                                     | DOM + mock geometry   | PASS    |
| Kẹp hai đầu, tọa độ thả cuối, đúng pointer                | rail consumes the final coordinate…                           | DOM integration       | PASS    |
| Buông giữ vị trí lẻ, không tự mở hay chạy mép             | rail cannot drift…; a fractional drag resumes…                | DOM integration       | PASS    |
| Hủy kéo, blur, resize, visibility                         | rail stops on cancellation…                                   | DOM integration       | PASS    |
| Bàn phím và rãnh quá ngắn; điều khiển ẩn                  | rail supports keyboard…; a rail narrower…; hidden rail input… | DOM integration       | PASS    |

## Mô hình chuyển động

Quãng khả dụng = chiều rộng trong của track − chiều rộng thumb.
Offset mới = offset khi bắt đầu + (delta X / quãng khả dụng) × 6.
Góc vòng = −offset × 31°. Thumb và vòng nhận cùng offset liên tục; release chỉ
kết thúc gesture, không làm tròn hoặc đưa thumb về giữa.

Review phát hiện chỉ giảm bán kính vòng ở màn ngắn sẽ làm thẻ che nút giữa.
Đã fit cả cụm thẻ/nút cùng nhau, giữ nhãn >=8px, nút >=44px và khoảng hở >=8px
ở stage 130/200/310px. Đây vẫn chỉ là geometry test, không phải ảnh render.

Kiểm tra tĩnh bổ sung: inline JavaScript parse thành công; mảng SVG của bảy chủ
đề, logo quyển sách và tên splash khớp nguyên văn với commit nền `640bc8a`.

## Giới hạn bằng chứng

Không có browser gắn vào phiên và không có Chromium cục bộ. Chưa xác nhận bằng
render thật: fit màn nhỏ/ngang, pinch zoom, khóa rubber-band/cuộn dọc, pointer
capture native và cảm giác tốc độ. Chỉ xác nhận sự kiện/state/CSS contract qua
Happy DOM. Chưa có E2E trên thiết bị.

`node --experimental-test-coverage --test tests/app-flow.test.js` từng hiển thị
100% với danh sách source rỗng: runner không ánh xạ inline script trong HTML.
Không dùng số đó làm coverage của app; chưa đo được ngưỡng 80% production.

Happy DOM thực thi inline JS có kiểm soát từ file repo; không phải sandbox chạy
HTML không tin cậy. Không thêm dependency, API, backend hay xử lý bí mật.

## Review và bàn giao

- Review TypeScript/JavaScript và security độc lập: không còn blocker sau sửa
  lỗi thẻ che nút giữa; người review chạy lại 20/20 tests, diff whitespace sạch.
- `./node_modules/.bin/prettier --check tests package.json README.md STATUS.md
docs/recovered-version.md docs/welcome-rail-restored.tdd.md`: PASS.
- Build/typecheck: không áp dụng; app HTML classic không có build hoặc TypeScript.
  Inline JS được kiểm tra cú pháp riêng. Không có cấu hình ESLint.
- Target acceptance: NOT PERFORMED (không có browser/thiết bị điều khiển được).
  Bước kế: mở preview trên điện thoại và xác nhận zoom/cuộn/gesture/render thật.
- Không nhận kết quả DOM là E2E hoặc coverage >=80%.

Tự đánh giá (1–5, bằng chứng thay vì cam kết tuyệt đối): accuracy 4 (20 tests,
syntax/art checks, chưa có render); completeness 3 (đã triển khai ba yêu cầu,
thiếu target acceptance); clarity 4 (README và báo cáo phân biệt DOM/render);
actionability 4 (file HTML chạy offline, cần kiểm tra thiết bị); conciseness 4
(giữ một file app, chỉ thêm hồi quy và tài liệu liên quan). Trung bình 3,8/5.
Cải thiện ưu tiên: kiểm tra thiết bị thật, rồi mới chốt tốc độ và bố cục; chưa
thể khẳng định người dùng đồng ý khi chưa xem preview.
