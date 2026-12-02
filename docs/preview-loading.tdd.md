# Khôi phục preview trống — 2026-12-02

Người dùng báo không thấy gì sau khi mở preview từ đường dẫn `index.html`.
Chưa có browser kết nối để đọc console/network hoặc tái hiện việc vẽ màn hình
của AntiGem, nên nguyên nhân thực tế của màn hình trống **chưa được xác nhận**.

## Khoảng trống đã kiểm tra được

- Bản nguồn dùng ba stylesheet và bốn script qua đường dẫn tương đối.
- Stylesheet đầu có `@import` Google Fonts, tạo thêm phụ thuộc mạng.
- Các test trước import JavaScript và chèn CSS trực tiếp, nên không kiểm tra việc
  tải tài nguyên của preview thật.
- Khi chặn tải CSS/JS ngoài, welcome chưa có CSS nội tuyến để giữ vị trí/độ tương
  phản đúng. Test mới tái hiện việc computed display là `block` thay vì `grid`.
  Điều này không tự chứng minh nguyên nhân màn hình trắng trên thiết bị.

## Sửa có giới hạn

- Đưa các quy tắc tối thiểu cho welcome vào head của HTML; vẫn chỉ có một nút
  chữ, không thêm nội dung hay tự khởi động intro.
- Bỏ font import từ mạng.
- Thêm lệnh `pnpm run preview:build` tạo `dist/kryzibooks-preview.html`, gộp CSS
  và JavaScript theo đúng thứ tự. Script chạy sau body thay cho defer ở head.
- Giữ nguyên mã xử lý intro, thanh kéo, chọn chủ đề và route.

## RED / GREEN

Lệnh mục tiêu: `node --test tests/preview.test.js`.

- RED: **0/3 pass**, thiếu startup CSS và builder. Checkpoint `92e8a3e`.
- GREEN: **3/3 pass**. Test thực thi các script nội tuyến từ HTML được build,
  chặn toàn bộ việc tải CSS/JS ngoài, rồi kiểm tra welcome → chọn Code → `#code`.
- Toàn bộ `pnpm run test:coverage`: **64/64 pass**; phần runtime `src/**/*.js`
  đạt 100% lines, 96,84% branches, 98,53% functions. Format, cú pháp builder và
  diff check đều PASS. Hai lượt review không tìm thấy lỗi cụ thể cần sửa thêm.
- Kiểm tra file sinh: 55.886 bytes ở lần build đầu, chứa welcome, không có
  `<script src>` hoặc Google Fonts. File được tạo bằng công cụ trên máy.

Happy DOM chỉ thực thi HTML sinh từ mã nguồn repo tin cậy. VM này không được
coi là sandbox cho nội dung không tin cậy; đây cũng không phải browser paint test.

## Chấp nhận trên thiết bị

**NOT PERFORMED**. Cần xem bản HTML gộp trong AntiGem để xác nhận hình ảnh thật.
Nếu vẫn trống, kiểm tra tiếp lớp mở file/renderer thay vì suy ra từ kết quả DOM.

## Tự đánh giá

| Trục          | Điểm / 5 | Bằng chứng / giới hạn                                                                       |
| ------------- | -------- | ------------------------------------------------------------------------------------------- |
| Accuracy      | 4        | Tách rõ lỗi kiểm tra được khỏi nguyên nhân màn hình trắng chưa xác nhận.                    |
| Completeness  | 3        | Có bản độc lập đã chạy tương tác, chưa quan sát được render của AntiGem.                    |
| Clarity       | 4        | README chỉ rõ file preview mới; bản nguồn vẫn cần các file đi kèm.                          |
| Actionability | 4        | File thực đã được tạo và có thể mở; vẫn cần phản hồi từ thiết bị.                           |
| Conciseness   | 4        | Một script build nhỏ và CSS khởi động tối thiểu; có phần CSS trùng có chủ đích để dự phòng. |

Trung bình **3,8/5**. Cải thiện ưu tiên là xác nhận file mới có hiện trên thiết bị.
Người dùng có thể đánh giá thấp hơn nếu lớp renderer vẫn không mở được file.
