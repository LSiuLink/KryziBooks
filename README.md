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
2. **Chào mừng có đồ họa** — lời chào, sách/vòng thiên văn và nút tròn ở giữa.
   Chỉ chạm nút giữa mới mở bộ thẻ; màn chào và splash vẫn được giữ nguyên.
3. **Bộ thẻ** — tiêu đề “Bạn muốn gì?”, bảy thẻ xếp chéo từ trên-phải xuống
   dưới-trái; thẻ ở giữa lớn nhất. Kéo thẻ lên/xuống để chuyển mục, vuốt nhanh
   chuyển một mục, kéo ngắn thì thẻ tự về vị trí. Chạm thẻ hoặc bảng chọn để mở;
   nút trước/sau, dấu chấm và bộ đếm vẫn hoạt động.
4. **Trang chương** — mỗi chủ đề có trang riêng, nút quay lại bộ thẻ.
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

32 kiểm thử DOM với đồng hồ/rAF giả lập xác nhận splash → welcome → bộ thẻ,
bố cục chéo và kích thước thẻ, kéo lên/xuống, vuốt nhanh, reduced-motion, bàn
phím, điều hướng, quay lại, Coming soon và các trường hợp hủy thao tác. Các test
hồi quy kiểm tra click tổng hợp đến trễ (kể cả khi không có `pointerId`) sau khi
kéo, focus trở về thẻ đang chọn và đổi lịch sử trình duyệt giữa hiệu ứng quay lại.
Kiểm thử
dùng `happy-dom`, không thay thế kiểm tra render và pointer capture thật trên
điện thoại. Chi tiết RED/GREEN và giới hạn: `docs/diagonal-card-deck.tdd.md`.

## Cấu trúc

- `index.html` — toàn bộ ứng dụng trong một file.
- `tests/app-flow.test.js` — kiểm thử luồng chính.
- `archive/fan-selector/` — hướng thiết kế “vòng cung dạng cánh quạt” trước đó,
  giữ lại để tham khảo; không còn là app chính. Có README/STATUS riêng trong
  thư mục đó.
- `docs/recovered-version.md` — nguồn gốc bản đang dùng và lý do khôi phục.
- `STATUS.md` — trạng thái và bước tiếp theo.
