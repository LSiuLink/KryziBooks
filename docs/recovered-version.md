# Bản gốc đã khôi phục

## Vì sao có tài liệu này

Một lần chỉnh sửa sau đó đã thay màn hình mở đầu và vòng chọn chương bằng một
bản rút gọn chỉ còn nút chữ “Chào mừng”. Bản rút gọn đó không phải thiết kế
người dùng muốn. Ngày 2026-12-02, bản gốc được tìm lại và đưa về `index.html`.

## Nguồn

- Phiên chat: `ses_dca12b08bffe8bhfcUjF3M1O6j`
  (“Phát triển app web trước, port sang APK”).
- Phần tin nhắn: `msg_2363943c40019tqR39E4gqyVbq`, thứ tự 15, loại `text`.
- Thời điểm ghi: 2026-12-02 17:09:25 (giờ máy).
- Nội dung là một khối `html_app` chứa toàn bộ ứng dụng trong một file.
- Trích xuất từ cơ sở dữ liệu chat cục bộ, không chỉnh sửa markup, CSS hay
  JavaScript.

## Đối chiếu

- Kích thước: 32.697 byte.
- SHA-256:
  `0ef8f3411445364987b79a163fa14747b15ada173cb861a1dfea61802c1e4896`.
- Các chuỗi đặc trưng có mặt: “Mỗi trang sách, một hành trình.”,
  “Chào mừng bạn.”, “CHƯƠNG ĐẦU TIÊN”, “GIỮ ĐỂ KHỞI ĐỘNG · BUÔNG ĐỂ KHÁM PHÁ”,
  “MỞ MỘT CHƯƠNG MỚI ↗”.
- Khối JavaScript duy nhất dài 14.923 ký tự, phân tích cú pháp thành công.
- Kiểm thử DOM trong `tests/app-flow.test.js` chạy lại toàn bộ luồng splash →
  chào mừng → thẻ chương → trang chương → quay lại.

## Phạm vi khôi phục

`index.html` tại commit `640bc8a` là nguyên văn bản gốc. Không có thay đổi thiết kế
nào được thêm trong lần khôi phục đó. Sau đó, theo yêu cầu mới của người dùng,
welcome chờ chạm, viewport và thanh kéo được sửa cục bộ; hash phía trên chỉ dùng
để đối chiếu bản nền khôi phục, không phải file sau những thay đổi mới này.
Bản “vòng cung dạng cánh quạt” thay thế trước
đó được giữ nguyên trong `archive/fan-selector/` để tham khảo, không bị xóa.
