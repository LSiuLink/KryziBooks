# KryziBooks

Bản web ưu tiên điện thoại dọc, hướng tới đóng gói APK Android.

Repo public: https://github.com/LSiuLink/KryziBooks

Đọc [STATUS.md](STATUS.md) để tiếp tục công việc ở một phiên mới.

## Xem thử

Mở `index.html` trong trình duyệt hoặc preview HTML của AntiGem. Trang dùng
HTML/CSS và JavaScript classic, không cần tải thư viện runtime hoặc build.
Google Fonts cần mạng; khi offline trang dùng font dự phòng.

Muốn chạy bằng HTTP cục bộ, cần Python 3:

```sh
pnpm dev
```

Mở `http://127.0.0.1:4173`. Lệnh này chỉ lắng nghe trên máy cục bộ.
GitHub hiện lưu mã nguồn; chưa cấu hình GitHub Pages.

## Cách dùng

- Splash tự chuyển sang trang chính sau 4,8 giây, có nút **Bỏ qua**.
- Vòng cung: giữ và kéo ngang để xoay; buông tay sẽ mở chủ đề được chọn.
- Vùng giới thiệu bên dưới: vuốt trái/phải để đổi chủ đề, chạm để mở.
- Có thể chạm trực tiếp ô trên cung, dùng nút trước/sau hoặc phím ← → rồi Enter.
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

Xem [bằng chứng kiểm thử](docs/selector.tdd.md). DOM tests kiểm tra tương tác và
điều hướng; không xác nhận hình ảnh, cảm giác chuyển động hay pointer capture thật
của trình duyệt. Kiểm tra render trên thiết bị vẫn còn cần thực hiện.

## Cấu trúc

- `index.html`, `styles.css` — splash và khung trang.
- `home.css` — giao diện vòng cung và trang chủ đề.
- `src/wheel.js` — danh sách chủ đề, tính toán kéo, lọc route.
- `src/icons.js` — SVG tĩnh tự tạo.
- `src/app.js`, `src/main.js` — giao diện, thao tác và khởi động.
- `tests/` — kiểm thử logic và tích hợp DOM.
- `docs/` — ý đồ thiết kế và bằng chứng kiểm tra.
- `STATUS.md` — trạng thái và bước tiếp theo.
