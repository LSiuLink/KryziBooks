# KryziBooks

Bản web ưu tiên điện thoại dọc, hướng tới đóng gói APK Android.

Repo public: https://github.com/LSiuLink/KryziBooks

Đọc [STATUS.md](STATUS.md) để tiếp tục công việc ở một phiên mới.

## Xem thử

Khi xem trong preview HTML của AntiGem, dùng bản **một file** để không phụ thuộc
việc preview có tải được các file CSS/JavaScript đi kèm hay không:

```sh
pnpm run preview:build
```

Mở `dist/kryzibooks-preview.html`. File này đã chứa toàn bộ CSS/JavaScript và chạy
offline; không cần Google Fonts hoặc thư viện runtime. Chạy lại lệnh sau khi sửa
mã nguồn. `dist/` là file sinh tự động, không đưa vào Git.

`index.html` vẫn là bản nguồn khi chạy trong trình duyệt cùng các thư mục đi kèm.
Trang dùng JavaScript classic; font có sẵn trên thiết bị được dùng khi cần.

Muốn chạy bằng HTTP cục bộ, cần Python 3:

```sh
pnpm dev
```

Mở `http://127.0.0.1:4173`. Lệnh này chỉ lắng nghe trên máy cục bộ.
GitHub hiện lưu mã nguồn; chưa cấu hình GitHub Pages.

## Cách dùng

- Ban đầu chỉ có nút chữ **Chào mừng** nhỏ, không viền, ở chính giữa màn hình.
- Chạm **Chào mừng** để chạy animation giới thiệu; sau 4,8 giây vào trang chính,
  hoặc dùng **Bỏ qua**. Chế độ giảm chuyển động vẫn chờ bạn chạm rồi vào ngay.
- Trang giữ trong một viewport, không cuộn dọc; mức thu nhỏ tối thiểu là 1×,
  vẫn cho phép phóng to.
- Giữ nút chữ nhật trong rãnh và kéo ngang để xoay. Toàn bộ quãng chạy của nút
  tương ứng toàn bộ bảy chủ đề; tỉ lệ tự điều chỉnh theo chiều rộng rãnh.
  Buông nút để chốt mục, rồi chạm phần giới thiệu để mở.
- Vòng cung: giữ và kéo ngang để xoay; buông tay sẽ mở chủ đề được chọn.
- Vùng giới thiệu bên dưới: vuốt trái/phải để đổi chủ đề, chạm để mở.
- Có thể chạm trực tiếp ô trên cung, dùng nút trước/sau hoặc phím ← → rồi Enter.
  Khi focus nút trượt, Home/End chọn đầu/cuối và phím mũi tên dừng ở hai đầu rãnh.
- **Coming soon** thông báo sắp ra mắt và giữ bạn tại vòng chọn.
- Mỗi chủ đề có trang riêng và nút quay lại. Nội dung bên trong đang chuẩn bị.

Các mục: **AI · Code · Game · Education · Music · Ẩm thực · Coming soon**.
Hình vẽ SVG và thiết kế vòng cung được tạo riêng; không dùng asset của Omnitrix.

## Kiểm tra

Cần Node 26+ và pnpm; chỉ các công cụ kiểm thử/format là dependencies phát triển.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm run test:coverage
pnpm run format:check
```

Xem [bằng chứng vòng chọn](docs/selector.tdd.md) và
[kiểm thử màn chào mừng/thanh trượt](docs/welcome-rail.tdd.md). DOM tests kiểm tra tương tác và
điều hướng; không xác nhận hình ảnh, cảm giác chuyển động hay pointer capture thật
của trình duyệt. Kiểm tra render trên thiết bị vẫn còn cần thực hiện.

## Cấu trúc

- `index.html`, `styles.css` — splash và khung trang.
- `home.css` — giao diện vòng cung và trang chủ đề.
- `responsive.css` — bố cục gọn cho màn hình thấp và bố cục hai cột khi nằm ngang.
- `src/wheel.js` — danh sách chủ đề, tính toán kéo, lọc route.
- `src/icons.js` — SVG tĩnh tự tạo.
- `src/app.js`, `src/main.js` — giao diện, thao tác và khởi động.
- `scripts/build-preview.js` — gộp bản HTML độc lập cho preview và mở offline.
- `tests/` — kiểm thử logic và tích hợp DOM.
- `docs/` — ý đồ thiết kế và bằng chứng kiểm tra.
- `STATUS.md` — trạng thái và bước tiếp theo.
