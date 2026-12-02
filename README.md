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
2. **Chào mừng có đồ họa** — lời chào, sách/vòng thiên văn và hướng dẫn chạm.
   Chạm hoặc nhấn phím trên màn chào để mở quạt chủ đề tại điểm chạm.
3. **Quạt chủ đề** — tiêu đề “Bạn muốn gì?”, bảy thẻ tỏa quanh điểm chạm; thẻ
   được kéo tới sẽ sáng lên. Thả tay để mở chủ đề; chạm thẻ hoặc dùng bàn phím
   cũng mở được. Quạt tự dịch vào trong khi chạm sát mép màn hình.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại quạt chủ đề.
   Nội dung bên trong đang được chuẩn bị.

Các chương: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Coming soon chỉ báo sắp ra mắt và giữ người dùng ở bộ thẻ.

Toàn bộ hình vẽ là SVG tự tạo; không dùng asset của bên thứ ba.
Trang bắt đầu ở 1×, không cho thu nhỏ dưới 1×, vẫn cho phóng to. Tài liệu không
cuộn dọc; bố cục dùng chiều cao viewport và chia hai cột khi điện thoại nằm ngang.

## Kiểm tra

```sh
node --test tests/*.test.js
```

35 kiểm thử DOM với đồng hồ giả lập xác nhận splash → welcome → quạt chủ đề,
chạm/thả trung tính, kéo/thả chọn thẻ, giới hạn mép, hủy gesture, ownership pointer,
bàn phím, điều hướng, quay lại, Coming soon và click tổng hợp sau thao tác kéo.
Kiểm thử dùng `happy-dom`, không thay thế kiểm tra render/pointer capture thật
trên điện thoại. Chi tiết RED/GREEN và giới hạn:
`docs/touch-fan-selection.tdd.md`.

## Cấu trúc

- `index.html` — toàn bộ ứng dụng trong một file.
- `tests/app-flow.test.js` — kiểm thử luồng chính.
- `archive/fan-selector/` — bản thử nghiệm cũ của hướng cánh quạt,
  giữ lại để tham khảo. Có README/STATUS riêng trong
  thư mục đó.
- `docs/recovered-version.md` — nguồn gốc bản đang dùng và lý do khôi phục.
- `STATUS.md` — trạng thái và bước tiếp theo.
