# Historical TDD evidence: bộ thẻ chéo kéo dọc

> This records the prior vertical-card implementation. The current app replaces
> that interaction with a touch-anchored topic fan; see
> [`touch-fan-selection.tdd.md`](touch-fan-selection.tdd.md) for current evidence.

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

Kết quả cài đặt ban đầu: **28/28 PASS** (commit `1cec8ce`). Sau các bản sửa hồi
quy bên dưới, bộ test đạt **32/32 PASS**.

| Đảm bảo                                                                      | Test                           | Loại         | Kết quả |
| ---------------------------------------------------------------------------- | ------------------------------ | ------------ | ------- |
| Splash và welcome đồ họa còn nguyên; chỉ nút giữa mở bộ thẻ                  | các test splash/welcome        | DOM flow     | PASS    |
| Thẻ xếp chéo, thẻ giữa ở tâm và lớn nhất; thẻ xa dần thu nhỏ                 | `main deck runs diagonally...` | hình học DOM | PASS    |
| Kéo dọc theo tay; kéo ngắn snap lại; vuốt nhanh chuyển một mục               | drag/flick tests               | tương tác    | PASS    |
| Reduced-motion không cần frame; hủy thao tác không để lại chuyển động        | reduced-motion/cancel tests    | tương tác    | PASS    |
| Chạm thẻ, nút trước/sau, phím mũi tên, quay lại và Coming soon vẫn hoạt động | routing/navigation tests       | flow         | PASS    |
| Kích thước thẻ vừa các stage cao 130, 200, 310px                             | viewport fit tests             | bố cục DOM   | PASS    |

## Hồi quy sau rà soát

Checkpoint test: `b150dcf`. Bổ sung một test và mở rộng hai test hiện có để kiểm
tra click tổng hợp đến trễ sau khi kéo, focus sau khi quay lại và `popstate` giữa
hiệu ứng quay lại.

RED thực tế trước sửa:

```sh
node --test tests/app-flow.test.js
```

Test `a drag never opens a topic and later taps still work` thất bại sau 11 test
đạt: cửa sổ chặn click 450 ms chặn cả lần chạm chủ động tiếp theo. Lần chạy này
dừng ở lỗi đó; chưa ghi nhận RED độc lập cho hai tình huống quay lại.

Trong vòng rà soát tiếp theo, cùng test được mở rộng để đợi 10 ms trước khi phát
click tổng hợp (sau timer 0 ms cũ). RED: **28 PASS, 1 FAIL**; click muộn mở nhầm
chủ đề AI và lần chạm tiếp theo không còn mở Code.

Sau đó, test `a later pointerdown does not clear a pending drag click` tái hiện
trường hợp pointer khác bắt đầu trước click cũ: **29 PASS, 1 FAIL**. Bản sửa giữ
dấu theo pointer ID, xóa dấu khi ID đó bắt đầu thao tác mới, và tự hết hạn sau
1000 ms nếu click tương ứng không đến. Test bổ sung đảm bảo lần chạm mới với cùng
pointer ID vẫn mở đúng chủ đề. Các bản sửa focus và `popstate` vẫn được giữ.

GREEN: chạy lại `node --test tests/*.test.js`, **31/31 PASS**.

Rà soát Safari cũ chỉ ra click tổng hợp có thể là `MouseEvent` không có
`pointerId`. Test `a pointerless synthesized click is suppressed after a drag`
tái hiện click lọt và mở nhầm chủ đề trước sửa; sau sửa, click pointerless tiêu
thụ dấu chờ cũ nhất. GREEN cuối: `node --test tests/*.test.js`, **32/32 PASS**.

| Đảm bảo                                                                  | Test                                                                    | Loại          | Kết quả |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------- | ------------- | ------- |
| Click tổng hợp đến trễ sau kéo bị chặn; lần chạm tiếp theo vẫn mở chủ đề | `a drag never opens a topic and later taps still work`                  | tương tác DOM | PASS    |
| Pointer khác không xóa dấu click kéo đang chờ                            | `a later pointerdown does not clear a pending drag click`               | tương tác DOM | PASS    |
| Click Safari không có `pointerId` bị chặn sau kéo                        | `a pointerless synthesized click is suppressed after a drag`            | tương tác DOM | PASS    |
| Lần chạm mới với cùng pointer ID vẫn mở đúng chủ đề                      | `a fresh tap with the same pointer ID is not mistaken for a drag click` | tương tác DOM | PASS    |
| Quay lại đưa focus về thẻ đang chọn                                      | `card taps, back and Coming soon keep their routing`                    | flow DOM      | PASS    |
| Đổi lịch sử trong hiệu ứng quay lại không làm kẹt màn hình               | `popstate during the return animation completes the transition`         | flow DOM      | PASS    |

## Kiểm tra bổ sung và giới hạn

- Test runner: Node.js `node:test` với `happy-dom` và đồng hồ/rAF giả lập.
- Chưa đo coverage; 32/32 test đạt không chứng minh độ bao phủ 80%.
- Bản thân kiểm thử DOM không xác nhận render hình ảnh, cảm giác kéo, pinch zoom
  hoặc pointer capture trên trình duyệt/điện thoại thật.
- Không chạy build riêng vì app là một `index.html` độc lập, không có bước build.
