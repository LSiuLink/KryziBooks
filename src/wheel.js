(() => {
  "use strict";

  const TOPICS = Object.freeze(
    [
      {
        id: "ai",
        label: "AI",
        subtitle: "MỞ RỘNG KHẢ NĂNG",
        description: "Một góc nhìn mới. Một ý tưởng vượt xa giới hạn.",
        accent: "#9ce8c6",
        icon: "spark",
        available: true,
      },
      {
        id: "code",
        label: "Code",
        subtitle: "TỪ Ý TƯỞNG ĐẾN THỰC TẾ",
        description: "Bắt đầu từ một dòng code. Tạo nên điều của riêng bạn.",
        accent: "#93c9f6",
        icon: "code",
        available: true,
      },
      {
        id: "game",
        label: "Game",
        subtitle: "BƯỚC VÀO THẾ GIỚI KHÁC",
        description: "Khám phá, thử thách và những cuộc phiêu lưu mới.",
        accent: "#e5b1f2",
        icon: "game",
        available: true,
      },
      {
        id: "education",
        label: "Education",
        subtitle: "MỖI NGÀY MỘT ĐIỀU MỚI",
        description: "Nuôi sự tò mò. Mở thêm một cánh cửa tri thức.",
        accent: "#f0ce8e",
        icon: "book",
        available: true,
      },
      {
        id: "music",
        label: "Music",
        subtitle: "THEO NHỊP CỦA BẠN",
        description: "Một giai điệu, một cảm xúc, một khoảng trời riêng.",
        accent: "#f5b2ab",
        icon: "music",
        available: true,
      },
      {
        id: "food",
        label: "Ẩm thực",
        subtitle: "KHÁM PHÁ BẰNG VỊ GIÁC",
        description: "Những hương vị mới và câu chuyện phía sau mỗi món ăn.",
        accent: "#f4ba7e",
        icon: "food",
        available: true,
      },
      {
        id: "soon",
        label: "Coming soon",
        subtitle: "CHƯƠNG TIẾP THEO",
        description: "Một thế giới mới đang được chuẩn bị. Hẹn bạn sớm nhé.",
        accent: "#bcc5d4",
        icon: "plus",
        available: false,
      },
    ].map((topic) => Object.freeze(topic)),
  );

  const DRAG_STEP = 68;
  const DRAG_THRESHOLD = 12;

  function finite(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new TypeError("Expected a finite number");
    }
    return value;
  }

  function wrapIndex(index, count = TOPICS.length) {
    finite(index);
    if (!Number.isInteger(count) || count < 1)
      throw new RangeError("Invalid topic count");
    return ((Math.round(index) % count) + count) % count;
  }

  function startDrag(index, x) {
    return {
      startIndex: wrapIndex(index),
      startX: finite(x),
      currentX: x,
      offset: wrapIndex(index),
      maxDistance: 0,
    };
  }

  function moveDrag(drag, x) {
    const distance = drag.startX - finite(x);
    return {
      ...drag,
      currentX: x,
      offset: drag.startIndex + distance / DRAG_STEP,
      maxDistance: Math.max(drag.maxDistance, Math.abs(distance)),
    };
  }

  function railProgress(offset) {
    return Math.min(1, Math.max(0, finite(offset) / (TOPICS.length - 1)));
  }

  function startRailDrag(index, x, travel) {
    if (finite(travel) <= 0)
      throw new RangeError("Rail travel must be positive");
    return { ...startDrag(index, x), travel };
  }

  function moveRailDrag(drag, x) {
    const distance = finite(x) - drag.startX;
    const offset =
      drag.startIndex + (distance / drag.travel) * (TOPICS.length - 1);
    return {
      ...drag,
      currentX: x,
      offset: railProgress(offset) * (TOPICS.length - 1),
      maxDistance: Math.max(drag.maxDistance, Math.abs(distance)),
    };
  }

  function finishDrag(drag, cancelled = false) {
    const shouldOpen =
      !cancelled && Math.abs(drag.startX - drag.currentX) >= DRAG_THRESHOLD;
    return {
      index: wrapIndex(cancelled ? drag.startIndex : drag.offset),
      shouldOpen,
    };
  }

  function topicFromHash(hash) {
    return (
      TOPICS.find((topic) => topic.available && hash === `#${topic.id}`) ?? null
    );
  }

  globalThis.KryziWheel = Object.freeze({
    TOPICS,
    DRAG_THRESHOLD,
    wrapIndex,
    startDrag,
    moveDrag,
    railProgress,
    startRailDrag,
    moveRailDrag,
    finishDrag,
    topicFromHash,
  });
})();
