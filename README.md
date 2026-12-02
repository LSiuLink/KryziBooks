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

1. **Splash** — sách mở cùng ngôi sao, chữ KryziBooks và câu
   “Mỗi trang sách, một hành trình.”, tự chuyển sau khoảng 2,5 giây.
2. **Chào mừng** — tiêu đề “Chào mừng bạn.”, vòng thiên văn bảy chương,
   “CHẠM VÀO MÀN HÌNH” hoặc giữ nút giữa để vừa mở vừa xoay.
3. **Vòng chọn** — tiêu đề “Bạn muốn gì?”, bảy thẻ chương đáp xuống,
   thanh trượt và nút trước/sau. Giữ nút giữa để xoay, buông để mở chương;
   kéo thanh trượt để chọn, buông để dừng.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại vòng chọn.
   Nội dung bên trong đang được chuẩn bị.

Các chương: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Coming soon chỉ báo sắp ra mắt và giữ người dùng ở vòng chọn.

Toàn bộ hình vẽ là SVG tự tạo; không dùng asset của bên thứ ba.

## Kiểm tra

```sh
node --test tests/*.test.js
```

Năm kiểm thử DOM xác nhận: file không tải CSS/JS/font bên ngoài, splash chuyển
sang màn chào mừng, chạm màn hình làm thẻ đáp xuống, mở/đóng trang chương và
Coming soon không điều hướng. Kiểm thử dùng `happy-dom`, không thay thế việc
xem render thật trên điện thoại.

## Cấu trúc

- `index.html` — toàn bộ ứng dụng trong một file.
- `tests/app-flow.test.js` — kiểm thử luồng chính.
- `archive/fan-selector/` — hướng thiết kế “vòng cung dạng cánh quạt” trước đó,
  giữ lại để tham khảo; không còn là app chính. Có README/STATUS riêng trong
  thư mục đó.
- `docs/recovered-version.md` — nguồn gốc bản đang dùng và lý do khôi phục.
- `STATUS.md` — trạng thái và bước tiếp theo.
