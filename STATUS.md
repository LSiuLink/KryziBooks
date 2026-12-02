# Tiến trình KryziBooks

## Yêu cầu đã chốt

- Làm bản web trước, hướng tới đóng gói APK Android sau.
- Lưu code và tiến trình theo từng mốc trên repo GitHub public.
- Mốc đầu: khi mở app, hiện tên **KryziBooks** với hiệu ứng sao lấy cảm hứng
  từ không gian trong Among Us. Hình quyển sách và hiệu ứng được tự tạo bằng SVG/CSS.

## Đã có

- `index.html` và `styles.css`: màn hình mở đầu, logo sách, tên app hiện dần,
  sao vụt ngang và sao lấp lánh, hỗ trợ `prefers-reduced-motion`.
- Animation tự kết thúc trong vòng 5 giây; nội dung vẫn hiện sau đó.
- Theo phản hồi người dùng: ưu tiên màn hình dọc. Preview dùng khung 9:16 (rộng
  tối đa 480px trên màn hình lớn); điện thoại dọc dùng toàn bộ chiều rộng và ít
  nhất toàn bộ chiều cao viewport. Máy dài hơn 9:16 tự giãn chiều cao để phủ kín.
- Có `viewport-fit=cover` và khoảng đệm theo safe area cho camera/thanh điều hướng.
- Trang chạy trực tiếp trong trình duyệt, chưa cần cài dependencies hay build.
- `.gitignore` loại trừ cấu hình bí mật và đầu ra sinh tự động.

## Giới hạn hiện tại

- Đây là bản xem trước màn hình khởi động. Dòng “Đang mở thư viện” là minh họa;
  chưa có dữ liệu tải, màn hình thư viện hoặc chuyển trang sau khi tải.
- Font tải từ Google Fonts; khi offline dùng font dự phòng.
- Browser của harness chưa kết nối được, nên chưa xác nhận hiển thị thực tế
  trên điện thoại/desktop hoặc quay video animation.
- Chưa có JavaScript, backend, tài khoản người dùng hay bản APK.
- Trang phủ kín vùng hiển thị được cấp; khung nhúng trong chat và thanh trình duyệt
  do ứng dụng chứa quản lý. CSS không tự bật chế độ fullscreen hay khóa xoay màn hình.

## Kiểm tra mốc đầu

- Kiểm tra tĩnh: HTML đọc được, có một heading chính, stylesheet cục bộ tồn tại,
  có tên thương hiệu và quy tắc reduced-motion, dấu ngoặc CSS cân bằng.
- Review bảo mật: không phát hiện bí mật hay lỗi chặn public trong HTML/CSS.
- Đã chỉnh sau review: bỏ scale landscape bị animation ghi đè, cho phép cuộn khi
  thiếu chiều cao, đưa footer vào luồng bố cục, tăng tương phản footer và giới hạn
  thời gian animation.
- Chưa có kiểm thử trình duyệt thực tế; các kiểm tra tĩnh không chứng minh bố cục
  hoặc chuyển động render đúng trên mọi thiết bị.

## Tiếp tục từ đây

1. Mở `index.html`, kiểm tra animation ở màn hình điện thoại và desktop.
2. Lấy phản hồi của người dùng về chuyển động sao, màu sắc và logo.
3. Chốt các chức năng chính của app trước khi xây màn hình kế tiếp.
4. Khi có màn hình chính, nối vòng đời khởi động vào việc khởi tạo app thực tế.
5. Khi bản web ổn định, thêm Capacitor để tạo bản Android.

## Cách làm việc ở phiên tiếp theo

Đọc `README.md`, `STATUS.md`, `git status` và các commit gần nhất trước khi sửa.
Cập nhật file trạng thái và đẩy một commit sau mỗi mốc đã kiểm tra. Không đưa token,
mật khẩu hoặc thông tin đăng nhập GitHub vào repo.
