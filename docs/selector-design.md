# Màn hình chọn nội dung

## Yêu cầu và hướng thiết kế

- Tiêu đề: “Bạn muốn gì?”. Điện thoại dọc là mục tiêu chính.
- Các mục: AI, Code, Game, Education, Music, Ẩm thực, Coming soon.
- Thiết kế riêng: các thẻ như cánh trang sách trải trên nửa vòng cung, nền mực
  tối, viền xanh ngọc, điểm nhấn vàng. Không dùng logo, hình nhân vật hay mặt đồng
  hồ của Omnitrix. Hình vẽ SVG tự tạo.
- Thứ tự thị giác: câu hỏi → vòng cung → nội dung đang chọn → hướng dẫn thao tác.
- Kéo vòng cung và buông: mở mục chọn. Vuốt preview: chỉ đổi mục; chạm: mở.
- Nút trước/sau và bàn phím cung cấp cách dùng không cần kéo.
- Mục Coming soon không điều hướng. Các mục còn lại có trang giới thiệu trạng
  thái trống, chưa có nội dung giả.

## Trạng thái

- Khởi động: splash có thời gian hữu hạn, nút bỏ qua, giảm chuyển động.
- Chọn: tên, biểu tượng, màu nhấn và chỉ báo vị trí cập nhật theo mục.
- Đang kéo: thẻ di chuyển liên tục theo ngón tay, nhả tay sẽ chốt mục gần nhất.
- Hủy kéo: trở lại mục ban đầu, không mở trang.
- Trống: trang chủ đề nêu nội dung đang chuẩn bị và cho quay lại.
- Coming soon: thông báo tại vòng chọn, không mở đường dẫn chưa có.
- Lỗi khởi tạo: hiện thông báo và cách tải lại; không treo ở splash.
- Quyền, tải dữ liệu một phần: không áp dụng, chưa có API hoặc quyền thiết bị.

## Kiểm tra mục tiêu

375×667, 390×844, 480×960, 1440×900; chiều cao thấp và chữ phóng lớn phải cuộn
được. Có focus nhìn thấy, nút tối thiểu 44px, label đọc được bằng trình đọc màn
hình, reduced-motion bỏ chuyển động lớn. Browser chưa kết nối: cần xác nhận render
thực tế ở các kích thước trên; DOM tests không thay thế kiểm tra hình ảnh.
