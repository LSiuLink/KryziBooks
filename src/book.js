import { createPixelArt, PIXEL_COLORS } from "./pixel-art.js";

export const CHAPTERS = [
  {
    id: "ai",
    name: "AI",
    kicker: "MỞ RỘNG KHẢ NĂNG",
    description: "Một góc nhìn mới. Một ý tưởng vượt xa giới hạn.",
  },
  {
    id: "code",
    name: "Code",
    kicker: "BIẾN Ý TƯỞNG THÀNH THỰC TẾ",
    description: "Bắt đầu từ một dòng code. Tạo nên điều của riêng bạn.",
  },
  {
    id: "game",
    name: "Game",
    kicker: "BƯỚC VÀO MỘT THẾ GIỚI KHÁC",
    description: "Những thử thách mới và cuộc phiêu lưu mang dấu ấn của bạn.",
  },
  {
    id: "education",
    name: "Education",
    kicker: "NUÔI DƯỠNG SỰ TÒ MÒ",
    description: "Mỗi điều vừa học là một cánh cửa vừa mở.",
  },
  {
    id: "music",
    name: "Music",
    kicker: "THEO NHỊP CỦA BẠN",
    description: "Một giai điệu, một cảm xúc, một khoảng trời riêng.",
  },
  {
    id: "food",
    name: "Ẩm thực",
    kicker: "KHÁM PHÁ BẰNG VỊ GIÁC",
    description: "Những hương vị mới và câu chuyện phía sau mỗi món ăn.",
  },
  {
    id: "soon",
    name: "Coming soon",
    kicker: "CHƯƠNG TIẾP THEO",
    description: "Một thế giới mới đang được chuẩn bị. Hẹn bạn sớm nhé.",
    comingSoon: true,
  },
];

export function mountBookExperience({
  document,
  onBookOpen = () => {},
  onBookClose = () => {},
  onChapter = () => {},
  onSoundChange = () => {},
  onSfx = () => {},
  reducedMotion = false,
}) {
  const window = document.defaultView,
    app = document.getElementById("app"),
    welcomeScreen = document.getElementById("welcome-screen"),
    beginButton = document.getElementById("begin-journey"),
    splash = document.getElementById("splash"),
    coverScreen = document.getElementById("cover-screen"),
    openButton = document.getElementById("open-book"),
    closeButton = document.getElementById("close-book"),
    pages = document.getElementById("book-pages"),
    list = document.getElementById("chapter-list"),
    chapterScreen = document.getElementById("chapter-screen"),
    soundButton = document.getElementById("sound-toggle"),
    preview = {
      number: document.getElementById("preview-number"),
      art: document.getElementById("preview-art"),
      kicker: document.getElementById("preview-kicker"),
      title: document.getElementById("preview-title"),
      description: document.getElementById("preview-description"),
      page: document.getElementById("preview-page"),
    },
    chapter = {
      back: document.getElementById("back-book"),
      count: document.getElementById("chapter-count"),
      art: document.getElementById("chapter-art"),
      kicker: document.getElementById("chapter-kicker"),
      title: document.getElementById("chapter-title"),
      description: document.getElementById("chapter-description"),
      page: document.getElementById("chapter-page"),
    },
    enterButton = document.getElementById("enter-chapter"),
    toast = document.getElementById("toast");
  let selectedId = "ai",
    opened = false,
    soundEnabled = false,
    toastTimer = 0;

  function getChapter(id) {
    return CHAPTERS.find((item) => item.id === id) ?? CHAPTERS[0];
  }

  function showToast(message) {
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }

  function renderPreview(id) {
    const item = getChapter(id),
      index = CHAPTERS.indexOf(item) + 1;
    selectedId = item.id;
    preview.number.textContent = `CHƯƠNG ${String(index).padStart(2, "0")}`;
    preview.art.replaceChildren(
      createPixelArt(document, item.id, { className: "pixel-hero" }),
    );
    preview.kicker.textContent = item.kicker;
    preview.title.textContent = item.name;
    preview.description.textContent = item.description;
    preview.page.textContent = String(index).padStart(2, "0");
    app.style.setProperty("--chapter-accent", PIXEL_COLORS[item.id]);
    enterButton.disabled = Boolean(item.comingSoon);
    enterButton.textContent = item.comingSoon ? "SẮP RA MẮT" : "MỞ CHƯƠNG ↗";
    for (const button of list.querySelectorAll("[data-chapter]")) {
      const active = button.dataset.chapter === item.id;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("selected", active);
    }
  }

  function setBookOpen(value, { focus = false } = {}) {
    opened = value;
    if (value) welcomeScreen.hidden = true;
    pages.hidden = !value;
    coverScreen.hidden = value;
    openButton.setAttribute("aria-expanded", String(value));
    app.classList.toggle("book-open", value);
    if (value) {
      onBookOpen();
      onSfx("open");
      if (focus) list.querySelector("[data-chapter]")?.focus();
    } else {
      onBookClose();
      if (focus) openButton.focus();
    }
  }

  function beginJourney() {
    welcomeScreen.hidden = true;
    coverScreen.hidden = false;
    openButton.focus({ preventScroll: true });
  }

  function enterChapter(
    id = selectedId,
    { writeHistory = true, focus = true } = {},
  ) {
    const item = getChapter(id);
    if (item.comingSoon) {
      showToast(item.description);
      onSfx("page");
      return false;
    }
    if (!opened) setBookOpen(true);
    renderPreview(item.id);
    pages.hidden = true;
    chapterScreen.hidden = false;
    app.classList.add("reading");
    const index = CHAPTERS.indexOf(item) + 1;
    chapter.count.textContent = `CHƯƠNG ${String(index).padStart(2, "0")}`;
    chapter.art.replaceChildren(
      createPixelArt(document, item.id, { className: "pixel-hero" }),
    );
    chapter.kicker.textContent = item.kicker;
    chapter.title.textContent = item.name;
    chapter.description.textContent = item.description;
    chapter.page.textContent = String(index).padStart(2, "0");
    if (writeHistory)
      window.history.pushState({ kryziBook: item.id }, "", `#${item.id}`);
    onChapter(item.id);
    onSfx("page");
    if (focus) chapter.title.focus({ preventScroll: true });
    return true;
  }

  function returnToPages({ writeHistory = true, focus = true } = {}) {
    if (chapterScreen.hidden) return;
    chapterScreen.hidden = true;
    pages.hidden = false;
    app.classList.remove("reading");
    if (writeHistory)
      window.history.replaceState({ kryziBook: "book" }, "", "#book");
    onSfx("close");
    if (focus) list.querySelector(`[data-chapter="${selectedId}"]`)?.focus();
  }

  for (const [index, item] of CHAPTERS.entries()) {
    const button = document.createElement("button"),
      icon = document.createElement("span"),
      title = document.createElement("span"),
      number = document.createElement("span");
    button.type = "button";
    button.className = "chapter-entry";
    button.dataset.chapter = item.id;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute(
      "aria-label",
      `${String(index + 1).padStart(2, "0")}. ${item.name}${item.comingSoon ? ", sắp ra mắt" : ""}`,
    );
    icon.className = "chapter-icon";
    icon.append(createPixelArt(document, item.id));
    title.className = "chapter-name";
    title.textContent = item.name;
    number.className = "chapter-number";
    number.textContent = String(index + 1).padStart(2, "0");
    button.append(icon, title, number);
    button.addEventListener("focus", () => renderPreview(item.id));
    button.addEventListener("click", () => {
      renderPreview(item.id);
      if (item.comingSoon) showToast(item.description);
      else enterChapter(item.id);
    });
    list.append(button);
  }

  renderPreview(selectedId);
  beginButton.addEventListener("click", beginJourney);
  const splashTimer = window.setTimeout(
    () => {
      splash.classList.add("out");
      window.setTimeout(() => {
        splash.hidden = true;
      }, 620);
    },
    reducedMotion ? 250 : 1050,
  );
  document
    .getElementById("fallback-art")
    .replaceChildren(
      createPixelArt(document, "book", { className: "pixel-hero" }),
    );
  openButton.addEventListener("click", () =>
    setBookOpen(true, { focus: true }),
  );
  closeButton.addEventListener("click", () =>
    setBookOpen(false, { focus: true }),
  );
  enterButton.addEventListener("click", () => enterChapter());
  chapter.back.addEventListener("click", () => returnToPages());
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.setAttribute(
      "aria-label",
      soundEnabled ? "Tắt âm thanh" : "Bật âm thanh",
    );
    onSoundChange(soundEnabled);
  });

  window.addEventListener("popstate", () => {
    const id = window.location.hash.slice(1),
      item = CHAPTERS.find((candidate) => candidate.id === id);
    if (item && !item.comingSoon) {
      enterChapter(item.id, { writeHistory: false, focus: false });
    } else if (!chapterScreen.hidden) {
      returnToPages({ writeHistory: false, focus: false });
    } else if (!opened && id === "book") {
      setBookOpen(true);
    } else if (opened && id !== "book") {
      setBookOpen(false);
    }
  });

  const initialChapter = window.location.hash.slice(1);
  if (CHAPTERS.some((item) => item.id === initialChapter && !item.comingSoon)) {
    window.clearTimeout(splashTimer);
    splash.hidden = true;
    setBookOpen(true);
    enterChapter(initialChapter, { writeHistory: false, focus: false });
  }

  return {
    beginJourney,
    openBook: () => setBookOpen(true),
    enterChapter,
    returnToPages,
    get selectedChapter() {
      return selectedId;
    },
    get soundEnabled() {
      return soundEnabled;
    },
  };
}
