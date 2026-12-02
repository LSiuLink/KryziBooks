import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function simulatedClock(window) {
  let now = 0,
    sequence = 0;
  const timers = new Map(),
    frames = new Map();
  Object.defineProperty(window, "performance", {
    configurable: true,
    value: { now: () => now },
  });
  window.setTimeout = (fn, ms = 0, ...args) => {
    const id = ++sequence;
    timers.set(id, { time: now + Math.max(0, ms), fn: () => fn(...args) });
    return id;
  };
  window.clearTimeout = (id) => timers.delete(id);
  window.requestAnimationFrame = (fn) => {
    const id = ++sequence;
    frames.set(id, fn);
    return id;
  };
  window.cancelAnimationFrame = (id) => frames.delete(id);
  return {
    advance(ms, step = 10) {
      const target = now + ms;
      let guard = 0;
      while (now < target) {
        assert.ok(++guard < 10000, "Clock must not enter an unbounded loop");
        now = Math.min(target, now + step);
        for (const [id, timer] of [...timers]) {
          if (timer.time <= now && timers.delete(id)) timer.fn();
        }
        const pending = [...frames];
        for (const [id, callback] of pending) {
          if (frames.delete(id)) callback(now);
        }
      }
    },
    get activeFrames() {
      return frames.size;
    },
  };
}

function boot(t, { reduced = true, screen = "home" } = {}) {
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
  t.after(async () => window.happyDOM.abort());
  window.matchMedia = () => ({ matches: reduced });
  const clock = simulatedClock(window),
    errors = [];
  window.addEventListener("error", (event) => errors.push(event.message));
  window.document.write(markup);
  const document = window.document;
  if (screen !== "loading") clock.advance(reduced ? 180 : 3200);
  if (screen === "home") {
    const hub = document.getElementById("hub");
    pointer(window, hub, "pointerdown", 100);
    clock.advance(40);
    pointer(window, hub, "pointerup", 100);
    clock.advance(reduced ? 50 : 1400);
    assert.equal(
      document.getElementById("topic").hidden,
      true,
      "First hub release must leave the main screen, not open a topic",
    );
  }
  return { window, document, clock, errors };
}

function pointer(window, target, type, x = 100, id = 1, extra = {}) {
  target.dispatchEvent(
    new window.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: id,
      clientX: x,
      clientY: 20,
      button: 0,
      isPrimary: true,
      ...extra,
    }),
  );
}

function geometry(document, width = 240) {
  const track = document.getElementById("slider-track"),
    thumb = document.getElementById("slider");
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

const offset = (document) =>
  -parseFloat(document.getElementById("app").style.getPropertyValue("--turn")) /
  31;
const close = (actual, expected, message = "") =>
  assert.ok(
    Math.abs(actual - expected) < 0.00001,
    `${message}: ${actual} vs ${expected}`,
  );

test("loading starts with the original illustrated splash, not a bare welcome gate", (t) => {
  const { document, errors } = boot(t, { screen: "loading" });
  assert.equal(document.getElementById("app").hidden, false);
  assert.equal(document.getElementById("splash").hidden, false);
  assert.ok(document.querySelector(".splash-mark path"));
  assert.equal(document.querySelectorAll(".star").length, 10);
  assert.equal(document.getElementById("welcome-screen"), null);
  assert.equal(document.getElementById("start-intro"), null);
  assert.deepEqual(errors, []);
});

for (const reduced of [true, false]) {
  test(`splash leads to graphical centered welcome and waits for the hub (reduced=${reduced})`, (t) => {
    const { window, document, clock } = boot(t, { screen: "welcome", reduced });
    const app = document.getElementById("app"),
      hub = document.getElementById("hub");
    assert.equal(document.getElementById("splash").hidden, true);
    assert.ok(app.classList.contains("welcome"));
    assert.equal(
      document.getElementById("title").textContent,
      "Chào mừng bạn.",
    );
    assert.ok(
      document.querySelector(".welcome-art svg"),
      "Welcome needs illustrated graphics",
    );
    assert.equal(window.getComputedStyle(hub).top, "50%");
    assert.equal(window.getComputedStyle(hub).left, "50%");
    assert.equal(window.getComputedStyle(hub).borderRadius, "50%");
    document.getElementById("home").click();
    clock.advance(5000);
    assert.ok(
      app.classList.contains("welcome"),
      "Background/time must not skip welcome",
    );
    pointer(window, hub, "pointerdown");
    clock.advance(40);
    pointer(window, hub, "pointerup");
    clock.advance(1500);
    assert.equal(app.classList.contains("welcome"), false);
    assert.ok(app.classList.contains("has-cards"));
    assert.equal(document.getElementById("topic").hidden, true);
    assert.equal(document.querySelectorAll(".slot").length, 7);
    assert.equal(document.getElementById("title").textContent, "Bạn muốn gì?");
  });
}

test("screen-reader click on welcome hub reaches the main screen", (t) => {
  const { document, clock } = boot(t, { screen: "welcome" });
  document.getElementById("hub").click();
  clock.advance(100);
  assert.ok(document.getElementById("app").classList.contains("has-cards"));
  assert.equal(document.getElementById("topic").hidden, true);
});

test("viewport retains minimum scale one, pinch zoom, and document scroll lock", (t) => {
  const { window, document } = boot(t, { screen: "loading" });
  const viewport = document.querySelector('meta[name="viewport"]').content;
  assert.match(viewport, /minimum-scale=1(?:,|$)/);
  assert.doesNotMatch(viewport, /maximum-scale=1(?:,|$)|user-scalable=no/);
  for (const element of [document.documentElement, document.body]) {
    assert.equal(window.getComputedStyle(element).overflow, "hidden");
    assert.equal(window.getComputedStyle(element).touchAction, "pinch-zoom");
  }
});

test("single HTML keeps original book logo and all seven static illustrations without external resources", () => {
  assert.doesNotMatch(
    markup,
    /<script\b[^>]*\bsrc\s*=|<link\b[^>]*\brel=["']stylesheet|@import\b/,
  );
  assert.match(markup, /Mỗi trang sách, một hành trình\./);
  assert.match(markup, /VŨ TRỤ TÒ MÒ/);
});

for (const width of [240, 360]) {
  test(`rail rotates at hub speed regardless pointer distance at width ${width}`, (t) => {
    const { window, document, clock } = boot(t);
    const { thumb, travel } = geometry(document, width);
    const hub = document.getElementById("hub");
    const start = offset(document);
    pointer(window, hub, "pointerdown");
    clock.advance(1010);
    const hubDelta = offset(document) - start;
    window.dispatchEvent(new window.Event("blur"));
    const baseline = offset(document);
    assert.ok(hubDelta > 0.85 && hubDelta < 0.98);
    pointer(window, thumb, "pointerdown", 100);
    pointer(window, thumb, "pointermove", 100 + travel * 0.2);
    close(
      offset(document),
      baseline,
      "Moving the thumb must not directly rotate the wheel",
    );
    clock.advance(1010);
    close(
      offset(document) - baseline,
      hubDelta,
      "Rail and hub share fixed speed",
    );
    const turn = offset(document);
    pointer(window, thumb, "pointerup", 100 + travel * 0.2);
    thumb.click();
    clock.advance(1000);
    close(offset(document), turn, "Release stops without snapping or opening");
    assert.equal(document.getElementById("topic").hidden, true);
    assert.equal(window.getComputedStyle(thumb).borderRadius, "7px");
  });
}

test("fast and slow thumb paths yield equal rotation over equal held time", (t) => {
  const first = boot(t),
    second = boot(t);
  for (const page of [first, second]) geometry(page.document);
  const thumb1 = first.document.getElementById("slider"),
    thumb2 = second.document.getElementById("slider");
  pointer(first.window, thumb1, "pointerdown", 100);
  pointer(second.window, thumb2, "pointerdown", 100);
  pointer(first.window, thumb1, "pointermove", 190);
  pointer(second.window, thumb2, "pointermove", 101);
  for (let i = 0; i < 100; i++) {
    first.clock.advance(10);
    second.clock.advance(10);
    if (i < 85) pointer(second.window, thumb2, "pointermove", 102 + i);
  }
  close(offset(first.document), offset(second.document));
});

test("rail keeps rotating at both endpoints, reverses direction, and stops on release", (t) => {
  const { window, document, clock } = boot(t);
  const { thumb, travel } = geometry(document);
  pointer(window, thumb, "pointerdown", 100);
  pointer(window, thumb, "pointermove", 100 + travel * 2);
  clock.advance(510);
  const right = offset(document);
  clock.advance(500);
  assert.ok(offset(document) > right + 0.4);
  pointer(window, thumb, "pointermove", 100 - travel * 2);
  const beforeLeft = offset(document);
  clock.advance(500);
  assert.ok(offset(document) < beforeLeft - 0.4);
  pointer(window, thumb, "pointerup", 100 - travel * 2);
  const stopped = offset(document);
  clock.advance(1000);
  close(offset(document), stopped);
  assert.equal(clock.activeFrames, 0);
});

for (const reason of [
  "pointercancel",
  "lostpointercapture",
  "blur",
  "resize",
  "visibilitychange",
]) {
  test(`rate control stops on ${reason}`, (t) => {
    const { window, document, clock } = boot(t);
    const { thumb, travel } = geometry(document);
    pointer(window, thumb, "pointerdown", 100);
    pointer(window, thumb, "pointermove", 100 + travel);
    clock.advance(200);
    if (reason === "visibilitychange") {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new window.Event(reason));
    } else if (["blur", "resize"].includes(reason))
      window.dispatchEvent(new window.Event(reason));
    else pointer(window, thumb, reason, 200);
    const stopped = offset(document);
    pointer(window, thumb, "pointermove", 400);
    clock.advance(500);
    close(offset(document), stopped);
    assert.equal(clock.activeFrames, 0);
    assert.equal(document.getElementById("topic").hidden, true);
  });
}

test("rail ignores secondary buttons, other pointers, vertical movement and zero travel", (t) => {
  const { window, document, clock } = boot(t);
  const { thumb } = geometry(document);
  const start = offset(document);
  pointer(window, thumb, "pointerdown", 100, 2, { isPrimary: false });
  pointer(window, thumb, "pointerdown", 100, 1, { button: 2 });
  clock.advance(200);
  close(offset(document), start);
  pointer(window, thumb, "pointerdown", 100);
  pointer(window, thumb, "pointermove", 200, 2);
  pointer(window, thumb, "pointermove", 100, 1, { clientY: 150 });
  clock.advance(200);
  close(offset(document), start);
  pointer(window, thumb, "pointercancel", 100);
  geometry(document, 30);
  pointer(window, thumb, "pointerdown", 100);
  pointer(window, thumb, "pointermove", 400);
  clock.advance(200);
  close(offset(document), start);
  assert.doesNotMatch(
    document.getElementById("app").style.cssText,
    /NaN|Infinity/,
  );
});

test("holding a rail arrow key uses fixed speed and keyup stops", (t) => {
  const { window, document, clock } = boot(t);
  geometry(document);
  const thumb = document.getElementById("slider"),
    start = offset(document);
  const event = new window.KeyboardEvent("keydown", {
    key: "ArrowRight",
    bubbles: true,
    cancelable: true,
  });
  thumb.dispatchEvent(event);
  assert.equal(event.defaultPrevented, true);
  clock.advance(1010);
  close(offset(document) - start, 0.92);
  thumb.dispatchEvent(
    new window.KeyboardEvent("keyup", { key: "ArrowRight", bubbles: true }),
  );
  const stopped = offset(document);
  clock.advance(500);
  close(offset(document), stopped);
});

function swipe(page, { distance = 80, duration = 100, cancel = false } = {}) {
  const { window, document, clock } = page;
  const card = document.querySelector(".slot.active .card");
  pointer(window, card, "pointerdown", 200);
  for (let i = 1; i <= 5; i++) {
    clock.advance(duration / 5);
    pointer(
      window,
      document.getElementById("stage"),
      "pointermove",
      200 + (distance * i) / 5,
    );
  }
  pointer(
    window,
    document.getElementById("stage"),
    cancel ? "pointercancel" : "pointerup",
    200 + distance,
  );
  return card;
}

test("direct card swipes follow the finger; faster swipes impart greater inertia", (t) => {
  const fast = boot(t, { reduced: false }),
    slow = boot(t, { reduced: false });
  const startFast = offset(fast.document),
    startSlow = offset(slow.document);
  const card = swipe(fast, { duration: 80 });
  swipe(slow, { duration: 500 });
  close(
    offset(fast.document) - startFast,
    offset(slow.document) - startSlow,
    "Equal drag distance follows equally",
  );
  card.click();
  const fastRelease = offset(fast.document),
    slowRelease = offset(slow.document);
  fast.clock.advance(200);
  slow.clock.advance(200);
  const fastCoast = Math.abs(offset(fast.document) - fastRelease),
    slowCoast = Math.abs(offset(slow.document) - slowRelease);
  assert.ok(fastCoast > slowCoast * 2, `${fastCoast} vs ${slowCoast}`);
  assert.equal(
    fast.document.getElementById("topic").hidden,
    true,
    "Post-swipe click must not open a card",
  );
  fast.clock.advance(5000);
  assert.equal(
    fast.clock.activeFrames,
    0,
    "Friction must eventually stop the wheel",
  );
});

test("card cancellation and page hiding stop inertia; reduced motion disables coasting", (t) => {
  const page = boot(t, { reduced: false });
  swipe(page, { cancel: true });
  const cancelled = offset(page.document);
  page.clock.advance(400);
  close(offset(page.document), cancelled);
  swipe(page);
  Object.defineProperty(page.document, "hidden", {
    configurable: true,
    value: true,
  });
  page.document.dispatchEvent(new page.window.Event("visibilitychange"));
  const hidden = offset(page.document);
  page.clock.advance(500);
  close(offset(page.document), hidden);
  const reduced = boot(t);
  swipe(reduced);
  const release = offset(reduced.document);
  reduced.clock.advance(500);
  close(offset(reduced.document), release);
});

test("ordinary card taps still open topics; back and Coming soon still work", (t) => {
  const { document, clock } = boot(t);
  document.querySelector(".slot .card").click();
  clock.advance(100);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "AI");
  document.getElementById("back").click();
  clock.advance(100);
  assert.equal(document.getElementById("home").hidden, false);
  document.querySelectorAll(".slot .card")[6].click();
  assert.equal(document.getElementById("topic").hidden, true);
  assert.match(
    document.getElementById("toast").textContent,
    /đang được chuẩn bị/,
  );
});

test("a later main-screen hub hold still opens its selected chapter on release", (t) => {
  const { window, document, clock } = boot(t);
  const hub = document.getElementById("hub");
  pointer(window, hub, "pointerdown");
  clock.advance(1010);
  pointer(window, hub, "pointerup");
  hub.click();
  clock.advance(100);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "Code");
  assert.equal(window.location.hash, "#code");
});

test("a welcome hold lasting beyond deployment still cannot skip the main screen", (t) => {
  const { window, document, clock } = boot(t, {
    screen: "welcome",
    reduced: false,
  });
  const hub = document.getElementById("hub");
  pointer(window, hub, "pointerdown");
  clock.advance(2000);
  pointer(window, hub, "pointerup");
  hub.click();
  clock.advance(1500);
  assert.equal(document.getElementById("topic").hidden, true);
  assert.ok(document.getElementById("app").classList.contains("has-cards"));
  assert.equal(window.location.hash, "");
});

test("fixed-rate controls preserve elapsed time when animation frames are sparse", (t) => {
  const { window, document, clock } = boot(t);
  const { thumb } = geometry(document);
  pointer(window, thumb, "pointerdown", 100);
  pointer(window, thumb, "pointermove", 150);
  const before = offset(document);
  clock.advance(1100, 100);
  close(
    offset(document) - before,
    0.92,
    "Ten 100ms intervals still advance one second at the shared rate",
  );
  pointer(window, thumb, "pointerup", 150);
});

test("short welcome layouts retain header clearance", () => {
  const compact = markup.match(/@media\(max-height:600px\)\{[^\n]+/)[0];
  assert.match(compact, /\.welcome \.hero\{top:max\(80px,/);
});

test("holding a rail endpoint for many turns keeps the fan wrapped and visible", (t) => {
  const { window, document, clock } = boot(t);
  const { thumb } = geometry(document);
  pointer(window, thumb, "pointerdown", 100);
  pointer(window, thumb, "pointermove", 300);
  clock.advance(901000, 1000);
  assert.ok(offset(document) > 800);
  const visible = [...document.querySelectorAll(".slot")].filter(
    (slot) => slot.style.getPropertyValue("--visible") === "1",
  );
  assert.ok(
    visible.length >= 5,
    `Still needs a visible fan after many turns: ${visible.length}`,
  );
  pointer(window, thumb, "pointerup", 300);
});

test("Enter and Space start the welcome hub without releasing into a topic", (t) => {
  for (const key of ["Enter", " "]) {
    const { window, document, clock } = boot(t, { screen: "welcome" });
    const hub = document.getElementById("hub");
    hub.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
      }),
    );
    clock.advance(50);
    hub.dispatchEvent(
      new window.KeyboardEvent("keyup", {
        key,
        bubbles: true,
        cancelable: true,
      }),
    );
    hub.click();
    clock.advance(1000);
    assert.equal(document.getElementById("topic").hidden, true);
    assert.ok(document.getElementById("app").classList.contains("has-cards"));
  }
});

test("rail reverses on latest motion even on the same side and continues across wraps", (t) => {
  const { window, document, clock } = boot(t);
  const { thumb } = geometry(document);
  pointer(window, thumb, "pointerdown", 100);
  pointer(window, thumb, "pointermove", 180);
  clock.advance(9010);
  assert.ok(
    offset(document) > 7,
    "Endpoint hold crosses a full seven-topic wrap",
  );
  const before = offset(document);
  pointer(window, thumb, "pointermove", 170);
  clock.advance(500);
  assert.ok(offset(document) < before - 0.4);
  pointer(window, thumb, "pointerup", 170, 2);
  const wrongRelease = offset(document);
  clock.advance(500);
  assert.ok(
    offset(document) < wrongRelease - 0.4,
    "Another pointer cannot release the rail",
  );
  pointer(window, thumb, "pointerup", 170);
});

test("a new deliberate card tap is not swallowed by the previous swipe guard", (t) => {
  const page = boot(t, { reduced: false });
  const card = swipe(page, { distance: -80 });
  card.click();
  assert.equal(page.document.getElementById("topic").hidden, true);
  const nextCard = page.document.querySelector(".slot.active .card");
  pointer(page.window, nextCard, "pointerdown", 200);
  pointer(page.window, page.document.getElementById("stage"), "pointerup", 201);
  nextCard.click();
  page.clock.advance(1000);
  assert.equal(page.document.getElementById("topic").hidden, false);
});

test("a swipe back to its start suppresses its click; a paused swipe has no stale fling", (t) => {
  const { window, document, clock } = boot(t, { reduced: false });
  const card = document.querySelector(".slot.active .card"),
    stage = document.getElementById("stage");
  pointer(window, card, "pointerdown", 200);
  clock.advance(50);
  pointer(window, stage, "pointermove", 260);
  clock.advance(50);
  pointer(window, stage, "pointermove", 200);
  clock.advance(200);
  pointer(window, stage, "pointerup", 200);
  card.click();
  const stop = offset(document);
  clock.advance(1000);
  close(offset(document), stop);
  assert.equal(document.getElementById("topic").hidden, true);
});

test("opening a topic cancels momentum and hidden controls cannot restart rotation", (t) => {
  const page = boot(t, { reduced: false });
  const { window, document, clock } = page;
  geometry(document);
  swipe(page, { distance: -80 });
  document.getElementById("selection").click();
  clock.advance(1000);
  assert.equal(document.getElementById("topic").hidden, false);
  const stopped = offset(document);
  const thumb = document.getElementById("slider");
  pointer(window, thumb, "pointerdown", 100);
  pointer(window, thumb, "pointermove", 200);
  clock.advance(1000);
  close(offset(document), stopped);
  assert.equal(clock.activeFrames, 0);
});

for (const height of [130, 200, 310]) {
  test(`main card/hub clearance remains at stage height ${height}`, (t) => {
    const { window, document } = boot(t);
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
    document.getElementById("previous").click();
    const value = (name) => parseFloat(stage.style.getPropertyValue(name));
    const halfCard = value("--card-height") / 2;
    const pivot = height - value("--orbit-bottom");
    const radius = -parseFloat(
      document.querySelector(".slot.active").style.getPropertyValue("--y"),
    );
    assert.ok(pivot - radius - halfCard >= 7.99);
    assert.ok(pivot - radius + halfCard + 7.99 <= height - value("--hub-size"));
    assert.ok(value("--hub-size") >= 44);
  });
}
