# KryziBooks

Bản web ưu tiên điện thoại dọc, hướng tới đóng gói APK Android.

Repo public: https://github.com/LSiuLink/KryziBooks

## Mở app

`index.html` là **một file duy nhất** chứa toàn bộ CSS, JavaScript và hình vẽ
SVG. Không cần mạng, không cần font ngoài, không cần bước build:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Mở `http://127.0.0.1:4173`, hoặc mở thẳng `index.html` trong trình duyệt.

## Luồng màn hình

1. **Chào mừng** — chỉ có nút chữ “Chào mừng” nhỏ, không viền, giữa màn hình.
   Trang chờ thao tác; không có animation tự chạy trước khi chạm.
2. **Splash** — sau khi chạm, sách mở cùng ngôi sao, chữ KryziBooks và câu
   “Mỗi trang sách, một hành trình.”; tiếp đó tự mở vòng chọn và thẻ chương.
3. **Vòng chọn** — tiêu đề “Bạn muốn gì?”, bảy thẻ chương đáp xuống,
   thanh trượt và nút trước/sau. Giữ nút giữa để xoay, buông để mở chương;
   kéo nút chữ nhật trong rãnh để chọn, buông để dừng ngay tại vị trí đang kéo.
   Toàn bộ quãng chạy thực tế của nút tương ứng sáu khoảng giữa bảy chương;
   không dùng tỉ lệ cố định 1 px = 1 độ, không tự xoay ở mép, không bật về giữa.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại vòng chọn.
   Nội dung bên trong đang được chuẩn bị.

Các chương: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Coming soon chỉ báo sắp ra mắt và giữ người dùng ở vòng chọn.

Toàn bộ hình vẽ là SVG tự tạo; không dùng asset của bên thứ ba.
Trang bắt đầu ở 1×, không cho thu nhỏ dưới 1×, vẫn cho phóng to. Tài liệu không
cuộn dọc; bố cục dùng chiều cao viewport và chia hai cột khi điện thoại nằm ngang.

## Kiểm tra

```sh
node --test tests/*.test.js
```

20 kiểm thử DOM xác nhận welcome chờ chạm ở cả hai chế độ chuyển động, luồng
splash/thẻ/trang chương, slider theo quãng rãnh ở nhiều kích thước, giữ vị trí
thập phân sau khi buông, hủy kéo và thao tác bàn phím. Kiểm thử dùng `happy-dom`,
không thay thế kiểm tra render, pinch zoom và pointer capture thật trên điện thoại.
Chi tiết RED/GREEN và giới hạn: `docs/welcome-rail-restored.tdd.md`.

## Cấu trúc

- `index.html` — toàn bộ ứng dụng trong một file.
- `tests/app-flow.test.js` — kiểm thử luồng chính.
- `archive/fan-selector/` — hướng thiết kế “vòng cung dạng cánh quạt” trước đó,
  giữ lại để tham khảo; không còn là app chính. Có README/STATUS riêng trong
  thư mục đó.
- `docs/recovered-version.md` — nguồn gốc bản đang dùng và lý do khôi phục.
- `STATUS.md` — trạng thái và bước tiếp theo.
