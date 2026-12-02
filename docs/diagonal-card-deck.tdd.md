# TDD evidence: bộ thẻ chéo kéo dọc

**Ngày:** 2026-12-02  
**Nguồn yêu cầu:** yêu cầu người dùng đổi bộ chọn vòng xoay thành các thẻ có thể
kéo lên/xuống, xếp chéo trên-phải → dưới-trái, lớn nhất ở giữa.  
**Phạm vi:** `index.html`, `tests/app-flow.test.js`.

## RED

Chạy test hình học mới trên phiên bản nền trước khi thay script:

```sh
node --test --test-name-pattern='main deck runs diagonally' tests/app-flow.test.js
```

Kết quả: **FAIL** — thẻ đang chọn không ở tâm (`x = -2.003...px`, mong đợi `0`).
Đây là lỗi hành vi của bố cục vòng cũ, không phải lỗi khởi động test.

## GREEN

```sh
node --test tests/app-flow.test.js
```

Kết quả sau cài đặt: **28/28 PASS**.

| Đảm bảo                                                                      | Test                           | Loại         | Kết quả |
| ---------------------------------------------------------------------------- | ------------------------------ | ------------ | ------- |
| Splash và welcome đồ họa còn nguyên; chỉ nút giữa mở bộ thẻ                  | các test splash/welcome        | DOM flow     | PASS    |
| Thẻ xếp chéo, thẻ giữa ở tâm và lớn nhất; thẻ xa dần thu nhỏ                 | `main deck runs diagonally...` | hình học DOM | PASS    |
| Kéo dọc theo tay; kéo ngắn snap lại; vuốt nhanh chuyển một mục               | drag/flick tests               | tương tác    | PASS    |
| Reduced-motion không cần frame; hủy thao tác không để lại chuyển động        | reduced-motion/cancel tests    | tương tác    | PASS    |
| Chạm thẻ, nút trước/sau, phím mũi tên, quay lại và Coming soon vẫn hoạt động | routing/navigation tests       | flow         | PASS    |
| Kích thước thẻ vừa các stage cao 130, 200, 310px                             | viewport fit tests             | bố cục DOM   | PASS    |

## Kiểm tra bổ sung và giới hạn

- Test runner: Node.js `node:test` với `happy-dom` và đồng hồ/rAF giả lập.
- Bản thân kiểm thử DOM không xác nhận render hình ảnh, cảm giác kéo, pinch zoom
  hoặc pointer capture trên trình duyệt/điện thoại thật.
- Không chạy build riêng vì app là một `index.html` độc lập, không có bước build.
