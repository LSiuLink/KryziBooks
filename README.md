# KryziBooks

Một quyển sách pixel-art mở ra những thế giới mới — bìa sách và hiệu ứng chiều
sâu dựng bằng Three.js, nội dung chương vẫn đọc được nếu WebGL không hỗ trợ.

## Chạy local

Yêu cầu Node.js 20.19+ hoặc 22.12+ và pnpm 12.22.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Mở URL Vite in ra trên terminal. Âm thanh mặc định tắt; bật bằng nút **ÂM
THANH**. Âm thanh được tổng hợp ngay trong trình duyệt, không tải file âm thanh.

## Build bản tĩnh

```sh
pnpm build
pnpm preview
```

Vite tạo app production trong `dist/book-experience/`. Three.js được bundle từ
dependency local, không gọi CDN khi chạy. Node.js/Vite chỉ cần ở lúc phát triển
và build; app sau build là web tĩnh, chưa cần backend hoặc server Node để chạy.

Lệnh build cũng tạo `dist/book-experience/KryziBooks.html`, một file HTML độc
lập đã inline CSS và JavaScript. Có thể chép riêng file này sang điện thoại và
mở từ trình xem file Android; ở giao thức `file:` hoặc `content:` app giữ CSS
book fallback và không cố tải scene Three.js.

## Trải nghiệm

1. **Splash và chào mừng** — màn hình khởi động dẫn tới welcome screen minh hoạ;
   nhấn **BẮT ĐẦU HÀNH TRÌNH** để đi tới trang bìa chính.
2. **Bìa sách** — pixel block art, quyển sách 3D có ánh sáng và hạt bụi; nhấn
   **MỞ QUYỂN SÁCH** bằng một lần chạm/click hoặc bàn phím.
3. **Mục lục** — bấm một chương để mở; di chuyển focus để xem trước rồi dùng
   nút mở chương nếu muốn. Bảy biểu tượng được vẽ bằng pixel SVG. Không có thao
   tác chạm-giữ hay kéo để hiện nội dung.
4. **Trang chương** — quay về mục lục bằng nút trở lại; các chương hiện là bản
   xem trước nội dung. Coming soon được đánh dấu và không mở trang giả.

WebGL thất bại thì dùng hình quyển sách CSS thay thế. Chuyển động tôn trọng
`prefers-reduced-motion`; chapter buttons, focus và thông báo trạng thái hỗ trợ
bàn phím/trình đọc màn hình. Giao diện giữ layout khi xoay ngang và điện thoại
hẹp.

## Kiểm tra

```sh
pnpm test
pnpm run format:check
pnpm build
```

Test hiện dùng `node:test` và `happy-dom` để kiểm tra tương tác sách, chương,
focus, đường dẫn, âm thanh opt-in, fallback và hợp đồng build. Chúng không thay
thế việc xem render WebGL, VFX/SFX và bố cục trên trình duyệt/điện thoại thật.
Xem [`docs/pixel-book.tdd.md`](docs/pixel-book.tdd.md) để biết chi tiết RED/GREEN
và các giới hạn còn lại.
