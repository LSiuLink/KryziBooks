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

1. **Tải app** — tự chạy splash sách/ngôi sao/KryziBooks và câu
   “Mỗi trang sách, một hành trình.”.
2. **Chào mừng có đồ họa** — lời chào, sách/vòng thiên văn và nút xoay tròn ngay
   giữa màn hình. Chỉ kích hoạt nút tròn mới bung giao diện chính; không còn màn
   trống chỉ có chữ. Lần buông đầu tiên giữ ở giao diện chính, không nhảy vào mục.
3. **Vòng chọn** — tiêu đề “Bạn muốn gì?”, bảy thẻ chương đáp xuống,
   thanh trượt và nút trước/sau. Giữ nút giữa để xoay, buông để mở chương;
   Thanh gạt chữ nhật chỉ chọn hướng và xoay **cùng tốc độ đều với giữ nút tròn**,
   không phụ thuộc kéo nhanh/chậm hay quãng tay; giữ ở cuối rãnh vẫn xoay tiếp,
   buông thì dừng. Vuốt trực tiếp thẻ mới xoay theo tay và tạo quán tính tăng theo
   tốc độ vuốt; quán tính tắt trong chế độ giảm chuyển động.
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

33 kiểm thử DOM với đồng hồ/rAF giả lập xác nhận splash → welcome → main,
welcome chỉ mở từ nút giữa, rate của thanh gạt bằng nút tròn ở nhiều độ rộng,
giữ mép, đảo hướng, hủy kéo và quán tính vuốt thẻ. Kiểm thử dùng `happy-dom`,
không thay thế kiểm tra render, pinch zoom và pointer capture thật trên điện thoại.
Chi tiết RED/GREEN và giới hạn: `docs/rotary-rate-swipe.tdd.md`.

## Cấu trúc

- `index.html` — toàn bộ ứng dụng trong một file.
- `tests/app-flow.test.js` — kiểm thử luồng chính.
- `archive/fan-selector/` — hướng thiết kế “vòng cung dạng cánh quạt” trước đó,
  giữ lại để tham khảo; không còn là app chính. Có README/STATUS riêng trong
  thư mục đó.
- `docs/recovered-version.md` — nguồn gốc bản đang dùng và lý do khôi phục.
- `STATUS.md` — trạng thái và bước tiếp theo.
