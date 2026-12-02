import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const wait = (window, ms) =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

async function boot(t, { start = true, reduced = true } = {}) {
  const window = new Window({
    url: "https://kryzi.test/",
    width: 390,
    height: 844,
    settings: {
      enableJavaScriptEvaluation: true,
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      suppressInsecureJavaScriptEnvironmentWarning: true,
    },
  });
  // Reduced motion keeps the intro timers short and deterministic.
  window.matchMedia = () => ({ matches: reduced });
  t.after(async () => window.happyDOM.abort());
  window.document.write(markup);
  if (start) documentStart(window);
  await wait(window, 180);
  return { window, document: window.document };
}

function documentStart(window) {
  const start = window.document.getElementById("start-intro");
  assert.ok(start, "The restored app must wait for the welcome button");
  start.click();
}

function pointer(window, target, type, x, id = 1, extra = {}) {
  target.dispatchEvent(
    new window.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: x,
      clientY: 20,
      pointerId: id,
      button: 0,
      isPrimary: true,
      ...extra,
    }),
  );
}

function railGeometry(document, width = 240) {
  const track = document.getElementById("slider-track");
  const thumb = document.getElementById("slider");
  assert.ok(track, "A bounded horizontal rail must exist");
  Object.defineProperty(track, "clientWidth", {
    configurable: true,
    value: width,
  });
  Object.defineProperty(thumb, "offsetWidth", {
    configurable: true,
    value: 48,
  });
  return { track, thumb, travel: width - 48 };
}

async function revealCards(window, document) {
  document.getElementById("home").click();
  await wait(window, 80);
}

test("only a small borderless welcome button appears until activated", async (t) => {
  const { window, document } = await boot(t, { start: false });
  const gate = document.getElementById("welcome-screen");
  assert.ok(gate, "The welcome gate must exist before animations start");
  assert.equal(gate.hidden, false);
  const button = document.getElementById("start-intro");
  assert.equal(button.textContent.trim(), "Chào mừng");
  assert.equal(document.getElementById("app").hidden, true);
  assert.equal(document.getElementById("splash").hidden, true);
  const style = window.getComputedStyle(button);
  assert.equal(style.borderTopWidth, "0px");
  assert.ok(parseFloat(style.fontSize) <= 16);
  document.body.click();
  await wait(window, 30);
  assert.equal(
    gate.hidden,
    false,
    "Background clicks must not begin the intro",
  );
  button.click();
  assert.equal(gate.hidden, true);
  assert.equal(document.getElementById("app").hidden, false);
  assert.equal(document.getElementById("splash").hidden, false);
  button.click();
  await wait(window, 180);
  assert.equal(document.getElementById("splash").hidden, true);
  assert.equal(document.querySelectorAll(".star").length, 10);
});

test("normal-motion intro does not run on load, then animates only after activation", async (t) => {
  const { window, document } = await boot(t, { start: false, reduced: false });
  await wait(window, 3300);
  assert.equal(document.getElementById("welcome-screen").hidden, false);
  assert.equal(document.getElementById("splash").hidden, true);
  assert.equal(document.querySelectorAll(".star").length, 0);
  document
    .getElementById("hub")
    .dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
  assert.equal(document.getElementById("app").hidden, true);
  documentStart(window);
  assert.equal(document.getElementById("splash").hidden, false);
  await wait(window, 3200);
  assert.equal(document.getElementById("splash").hidden, true);
  assert.match(document.getElementById("app").className, /\bhas-cards\b/);
  assert.equal(document.getElementById("title").textContent, "Bạn muốn gì?");
});

test("the viewport prevents zooming out and document panning without disabling zoom in", async (t) => {
  const { window, document } = await boot(t, { start: false });
  const viewport = document.querySelector('meta[name="viewport"]').content;
  assert.match(viewport, /minimum-scale=1(?:,|$)/);
  assert.doesNotMatch(viewport, /maximum-scale=1(?:,|$)|user-scalable=no/);
  for (const element of [document.documentElement, document.body]) {
    const style = window.getComputedStyle(element);
    assert.equal(style.overflow, "hidden");
    assert.equal(style.touchAction, "pinch-zoom");
  }
  assert.match(markup, /height:100dvh/);
  assert.match(markup, /overscroll-behavior:none/);
});

test("the standalone page needs no external CSS, script or font", () => {
  assert.doesNotMatch(markup, /<script\b[^>]*\bsrc\s*=/i);
  assert.doesNotMatch(markup, /<link\b[^>]*\brel=["']stylesheet["']/i);
  assert.doesNotMatch(markup, /@import\b|fonts\.googleapis\.com/);
  assert.match(markup, /Chào mừng bạn\./);
});

test("the splash hands over to the restored dial and chapter cards", async (t) => {
  const { window, document } = await boot(t);
  assert.equal(document.getElementById("splash").hidden, true);
  assert.equal(document.getElementById("welcome-hint").hidden, true);
  assert.equal(document.getElementById("title").textContent, "Bạn muốn gì?");
  assert.equal(document.getElementById("count").textContent, "01 / 07");
  assert.equal(document.querySelectorAll(".slot").length, 7);
  assert.equal(window.document.title, "KryziBooks");
});

test("one welcome activation reveals the cards without a second screen tap", async (t) => {
  const { window, document } = await boot(t);

  assert.match(document.getElementById("app").className, /\bhas-cards\b/);
  assert.equal(document.getElementById("title").textContent, "Bạn muốn gì?");
  assert.equal(document.getElementById("welcome-hint").hidden, true);
  assert.equal(document.getElementById("selected-name").textContent, "AI");
  assert.equal(document.getElementById("count").textContent, "01 / 07");
});

test("a chapter card opens its topic page and back returns to the dial", async (t) => {
  const { window, document } = await boot(t);
  document
    .getElementById("home")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 80);

  document
    .querySelector(".slot .card")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 80);

  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("home").hidden, true);
  assert.equal(document.getElementById("topic-title").textContent, "AI");
  assert.equal(window.location.hash, "#ai");

  document
    .getElementById("back")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 40);

  assert.equal(document.getElementById("topic").hidden, true);
  assert.equal(document.getElementById("home").hidden, false);
  assert.equal(window.location.hash, "#home");
});

test("Coming soon explains itself without leaving the dial", async (t) => {
  const { window, document } = await boot(t);
  document
    .getElementById("home")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 80);

  document
    .querySelectorAll(".slot .card")[6]
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 20);

  assert.match(
    document.getElementById("toast").textContent,
    /đang được chuẩn bị/,
  );
  assert.equal(document.getElementById("topic").hidden, true);
  assert.equal(document.getElementById("home").hidden, false);
});

for (const width of [240, 360]) {
  test(`rail motion is continuous and proportional at ${width}px width`, async (t) => {
    const { window, document } = await boot(t);
    await revealCards(window, document);
    const { thumb, travel } = railGeometry(document, width);
    assert.equal(thumb.getAttribute("role"), "slider");
    assert.equal(thumb.getAttribute("aria-valuemax"), "6");
    const startX = 24;
    pointer(window, thumb, "pointerdown", startX);
    pointer(window, thumb, "pointermove", startX + travel / 4);
    assert.equal(Number(thumb.getAttribute("aria-valuenow")), 1.5);
    assert.equal(
      document.getElementById("app").style.getPropertyValue("--turn"),
      "-46.5deg",
    );
    assert.equal(thumb.style.getPropertyValue("--thumb-x"), `${travel / 4}px`);
    assert.equal(window.getComputedStyle(thumb).borderRadius, "7px");
    pointer(window, thumb, "pointerup", startX + travel / 4);
    assert.equal(
      Number(thumb.getAttribute("aria-valuenow")),
      1.5,
      "Release must not snap or recenter",
    );
    await wait(window, 80);
    assert.equal(Number(thumb.getAttribute("aria-valuenow")), 1.5);
    assert.equal(document.getElementById("topic").hidden, true);
  });
}

test("rail consumes the final coordinate, clamps, reverses and ignores other pointers", async (t) => {
  const { window, document } = await boot(t);
  await revealCards(window, document);
  const { track, thumb, travel } = railGeometry(document);
  pointer(window, track, "pointerdown", travel);
  assert.equal(
    thumb.getAttribute("aria-valuenow"),
    "0",
    "Track clicks must not teleport the thumb",
  );
  pointer(window, thumb, "pointerdown", 24);
  pointer(window, thumb, "pointermove", 24 + travel / 2, 2);
  assert.equal(thumb.getAttribute("aria-valuenow"), "0");
  pointer(window, thumb, "pointermove", 24 + travel * 2);
  assert.equal(thumb.getAttribute("aria-valuenow"), "6");
  pointer(window, thumb, "pointermove", 24 - travel);
  assert.equal(thumb.getAttribute("aria-valuenow"), "0");
  pointer(window, thumb, "pointerup", 24 + travel / 2);
  assert.equal(thumb.getAttribute("aria-valuenow"), "3");
  pointer(window, thumb, "pointerdown", 120);
  pointer(window, thumb, "pointerup", 120 - travel / 4);
  assert.equal(thumb.getAttribute("aria-valuenow"), "1.5");
});

test("rail stops on cancellation, blur, resize and document hiding", async (t) => {
  const { window, document } = await boot(t);
  await revealCards(window, document);
  const { thumb, travel } = railGeometry(document);
  for (const type of [
    "pointercancel",
    "lostpointercapture",
    "blur",
    "resize",
    "visibilitychange",
  ]) {
    thumb.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Home", bubbles: true }),
    );
    pointer(window, thumb, "pointerdown", 24);
    pointer(window, thumb, "pointermove", 24 + travel / 4);
    if (type === "visibilitychange") {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new window.Event(type));
    } else if (["blur", "resize"].includes(type)) {
      window.dispatchEvent(new window.Event(type));
    } else pointer(window, thumb, type, 24 + travel / 4);
    pointer(window, thumb, "pointermove", 24 + travel);
    assert.equal(thumb.getAttribute("aria-valuenow"), "1.5", type);
    assert.equal(
      document.getElementById("app").classList.contains("sliding"),
      false,
    );
    Object.defineProperty(document, "hidden", {
      configurable: true,
      value: false,
    });
  }
});

test("rail supports keyboard endpoints and fractional steps without page movement", async (t) => {
  const { window, document } = await boot(t);
  await revealCards(window, document);
  const { thumb } = railGeometry(document);
  for (const [key, expected] of [
    ["End", 6],
    ["ArrowLeft", 5.9],
    ["Home", 0],
    ["ArrowRight", 0.1],
  ]) {
    const event = new window.KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
    });
    thumb.dispatchEvent(event);
    assert.equal(event.defaultPrevented, true);
    assert.equal(Number(thumb.getAttribute("aria-valuenow")), expected);
  }
  assert.equal(document.getElementById("topic").hidden, true);
});

test("rail cannot drift at an endpoint or move on vertical-only dragging", async (t) => {
  const { window, document } = await boot(t);
  await revealCards(window, document);
  const { thumb, travel } = railGeometry(document);
  pointer(window, thumb, "pointerdown", 24, 1, { button: 2 });
  pointer(window, thumb, "pointermove", 24 + travel);
  assert.equal(thumb.getAttribute("aria-valuenow"), "0");
  pointer(window, thumb, "pointerdown", 24, 1, { isPrimary: false });
  pointer(window, thumb, "pointermove", 24 + travel);
  assert.equal(thumb.getAttribute("aria-valuenow"), "0");
  pointer(window, thumb, "pointerdown", 24);
  pointer(window, thumb, "pointermove", 24, 1, { clientY: 100 });
  assert.equal(thumb.getAttribute("aria-valuenow"), "0");
  pointer(window, thumb, "pointermove", 24 + travel);
  await wait(window, 160);
  assert.equal(thumb.getAttribute("aria-valuenow"), "6");
  pointer(window, thumb, "pointerup", 24 + travel);
  thumb.click();
  await wait(window, 160);
  assert.equal(thumb.getAttribute("aria-valuenow"), "6");
  assert.equal(document.getElementById("topic").hidden, true);
});

test("a fractional drag resumes from the retained thumb edge without a jump", async (t) => {
  const { window, document } = await boot(t);
  await revealCards(window, document);
  const { thumb, travel } = railGeometry(document);
  pointer(window, thumb, "pointerdown", 5);
  pointer(window, thumb, "pointerup", 5 + travel * 0.23);
  const offset = Number(thumb.getAttribute("aria-valuenow"));
  assert.ok(Math.abs(offset - 1.38) < 0.00001);
  const previousPosition = thumb.style.getPropertyValue("--thumb-x");
  pointer(window, thumb, "pointerdown", 200);
  assert.equal(thumb.style.getPropertyValue("--thumb-x"), previousPosition);
  pointer(window, thumb, "pointermove", 200 + travel * 0.1);
  assert.ok(
    Math.abs(Number(thumb.getAttribute("aria-valuenow")) - 1.98) < 0.00001,
  );
  pointer(window, thumb, "pointerup", 200 + travel * 0.1);
});

test("a rail narrower than its thumb ignores dragging instead of producing NaN", async (t) => {
  const { window, document } = await boot(t);
  await revealCards(window, document);
  const { thumb } = railGeometry(document, 30);
  pointer(window, thumb, "pointerdown", 24);
  pointer(window, thumb, "pointermove", 200);
  assert.equal(thumb.getAttribute("aria-valuenow"), "0");
  assert.doesNotMatch(
    document.getElementById("app").style.cssText,
    /NaN|Infinity/,
  );
});

test("hidden rail input cannot modify an opened chapter", async (t) => {
  const { window, document } = await boot(t);
  await revealCards(window, document);
  const { thumb, travel } = railGeometry(document);
  document.getElementById("selection").click();
  await wait(window, 80);
  assert.equal(document.getElementById("topic").hidden, false);
  const turn = document.getElementById("app").style.getPropertyValue("--turn");
  pointer(window, thumb, "pointerdown", 24);
  pointer(window, thumb, "pointerup", 24 + travel);
  thumb.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "End", bubbles: true }),
  );
  assert.equal(
    document.getElementById("app").style.getPropertyValue("--turn"),
    turn,
  );
  assert.equal(window.location.hash, "#ai");
});

for (const height of [130, 200, 310]) {
  test(`selected card leaves the hub usable in a ${height}px stage`, async (t) => {
    const { window, document } = await boot(t);
    const stage = document.getElementById("stage");
    Object.defineProperty(stage, "clientHeight", {
      configurable: true,
      value: height,
    });
    Object.defineProperty(stage, "clientWidth", {
      configurable: true,
      value: 344,
    });
    window.dispatchEvent(new window.Event("resize"));
    const value = (name) => parseFloat(stage.style.getPropertyValue(name));
    const halfCard = value("--card-height") / 2;
    const pivot = height - value("--orbit-bottom");
    const radius = -parseFloat(
      document.querySelector(".slot").style.getPropertyValue("--y"),
    );
    const cardTop = pivot - radius - halfCard;
    const cardBottom = pivot - radius + halfCard;
    const hubTop = height - value("--hub-size");
    assert.ok(cardTop >= 7.99, `card top: ${cardTop}`);
    assert.ok(
      cardBottom + 7.99 <= hubTop,
      `card bottom ${cardBottom}; hub top ${hubTop}`,
    );
    assert.ok(value("--card-label") >= 8);
    assert.ok(value("--hub-size") >= 44);
  });
}
