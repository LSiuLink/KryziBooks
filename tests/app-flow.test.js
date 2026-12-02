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
      "The first activation must leave the screen on the main deck",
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

function slotStyle(document, index) {
  const slot = document.querySelectorAll(".slot")[index],
    value = (name) => parseFloat(slot.style.getPropertyValue(name));
  return {
    slot,
    x: value("--x"),
    y: value("--y"),
    scale: value("--scale"),
    visible: value("--visible"),
  };
}

const selectedName = (document) =>
  document.getElementById("selected-name").textContent;
const activePosition = (document) => {
  const slot = document.querySelector(".slot.active");
  return {
    x: parseFloat(slot.style.getPropertyValue("--x")),
    y: parseFloat(slot.style.getPropertyValue("--y")),
    scale: parseFloat(slot.style.getPropertyValue("--scale")),
  };
};
const close = (actual, expected, message = "") =>
  assert.ok(
    Math.abs(actual - expected) < 0.001,
    `${message}: ${actual} vs ${expected}`,
  );

function verticalDrag(page, { dy = -70, duration = 500, cancel = false } = {}) {
  const { window, document, clock } = page,
    startY = 300,
    steps = 5,
    card = document.querySelector(".slot.active .card"),
    stage = document.getElementById("stage");
  pointer(window, card, "pointerdown", 200, 1, { clientY: startY });
  for (let i = 1; i <= steps; i++) {
    clock.advance(duration / steps);
    pointer(window, stage, "pointermove", 200, 1, {
      clientY: startY + (dy * i) / steps,
    });
  }
  pointer(window, stage, cancel ? "pointercancel" : "pointerup", 200, 1, {
    clientY: startY + dy,
  });
  return card;
}

const settle = (page) => page.clock.advance(600);

test("loading starts with the original illustrated splash", (t) => {
  const { document, errors } = boot(t, { screen: "loading" });
  assert.equal(document.getElementById("app").hidden, false);
  assert.equal(document.getElementById("splash").hidden, false);
  assert.ok(document.querySelector(".splash-mark path"));
  assert.equal(document.querySelectorAll(".star").length, 10);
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
    assert.ok(document.querySelector(".welcome-art svg"));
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

test("screen-reader click on the welcome hub reaches the main deck", (t) => {
  const { document, clock } = boot(t, { screen: "welcome" });
  document.getElementById("hub").click();
  clock.advance(100);
  assert.ok(document.getElementById("app").classList.contains("has-cards"));
  assert.equal(document.getElementById("topic").hidden, true);
});

test("Enter and Space on the welcome hub open the main deck, not a topic", (t) => {
  for (const key of ["Enter", " "]) {
    const { document, clock } = boot(t, { screen: "welcome" });
    const event = new document.defaultView.KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
    });
    document.getElementById("hub").dispatchEvent(event);
    assert.equal(event.defaultPrevented, true);
    clock.advance(1000);
    assert.ok(document.getElementById("app").classList.contains("has-cards"));
    assert.equal(document.getElementById("topic").hidden, true);
  }
});

test("viewport keeps zoom and locks document scroll", (t) => {
  const { window, document } = boot(t, { screen: "loading" });
  const viewport = document.querySelector('meta[name="viewport"]').content;
  assert.match(viewport, /minimum-scale=1(?:,|$)/);
  assert.doesNotMatch(viewport, /maximum-scale=1(?:,|$)|user-scalable=no/);
  for (const element of [document.documentElement, document.body]) {
    assert.equal(window.getComputedStyle(element).overflow, "hidden");
    assert.equal(window.getComputedStyle(element).touchAction, "pinch-zoom");
  }
});

test("single HTML keeps offline assets and drops the old speed rail and orbit", (t) => {
  assert.doesNotMatch(
    markup,
    /<script\b[^>]*\bsrc\s*=|<link\b[^>]*\brel=["']stylesheet|@import\b/,
  );
  assert.match(markup, /Mỗi trang sách, một hành trình\./);
  assert.match(markup, /VŨ TRỤ TÒ MÒ/);
  const { window, document } = boot(t);
  assert.equal(document.getElementById("slider"), null);
  assert.equal(document.querySelector('[role="slider"]'), null);
  assert.equal(document.querySelector(".arc"), null);
  assert.equal(
    window.getComputedStyle(document.getElementById("hub")).display,
    "none",
  );
});

test("main deck runs diagonally from top-right to bottom-left with the center card largest", (t) => {
  const { document } = boot(t);
  const center = slotStyle(document, 0),
    next = slotStyle(document, 1),
    farNext = slotStyle(document, 2),
    previous = slotStyle(document, 6),
    farPrevious = slotStyle(document, 5);

  close(center.x, 0, "Active card is horizontally centered");
  close(center.y, 0, "Active card is vertically centered");
  close(center.scale, 1, "Active card is full size");
  assert.equal(center.slot.classList.contains("active"), true);

  assert.ok(next.x < 0 && next.y > 0, "Next card sits below-left");
  assert.ok(previous.x > 0 && previous.y < 0, "Previous card sits above-right");
  assert.ok(farNext.x < next.x && farNext.y > next.y);
  assert.ok(farPrevious.x > previous.x && farPrevious.y < previous.y);
  assert.ok(next.scale < center.scale && previous.scale < center.scale);
  assert.ok(farNext.scale < next.scale && farPrevious.scale < previous.scale);
  assert.ok(center.visible > next.visible && next.visible > 0);
  assert.equal(
    slotStyle(document, 3).visible,
    0,
    "Distant cards leave the deck",
  );

  const width = parseFloat(
      document.getElementById("stage").style.getPropertyValue("--card-width"),
    ),
    height = parseFloat(
      document.getElementById("stage").style.getPropertyValue("--card-height"),
    );
  assert.ok(width >= 344 * 0.42, `Center card should be large: ${width}`);
  assert.ok(height >= width * 1.25 && height <= 310);
});

test("dragging up and down follows the finger, then snaps to a topic", (t) => {
  const page = boot(t);
  const { window, document, clock } = page;
  assert.equal(selectedName(document), "AI");

  pointer(
    window,
    document.querySelector(".slot.active .card"),
    "pointerdown",
    200,
    1,
    {
      clientY: 300,
    },
  );
  clock.advance(40);
  pointer(window, document.getElementById("stage"), "pointermove", 200, 1, {
    clientY: 260,
  });
  const moving = slotStyle(document, 0);
  close(moving.y, -40, "Dragged card follows the finger vertically");
  assert.ok(moving.x > 0, "Dragged card also leans toward the top-right");
  assert.ok(
    slotStyle(document, 1).scale > 0.85,
    "Incoming card grows while approaching the center",
  );
  pointer(window, document.getElementById("stage"), "pointerup", 200, 1, {
    clientY: 260,
  });
  settle(page);
  assert.equal(
    selectedName(document),
    "AI",
    "Short pull returns to the center",
  );

  verticalDrag(page, { dy: -80 });
  settle(page);
  assert.equal(
    selectedName(document),
    "Code",
    "Long pull up reaches the next topic",
  );
  close(activePosition(document).y, 0);

  verticalDrag(page, { dy: 80 });
  settle(page);
  assert.equal(
    selectedName(document),
    "AI",
    "Pull down returns to the previous topic",
  );
});

test("a quick flick advances but a slow pull snaps back", (t) => {
  const fast = boot(t, { reduced: false }),
    slow = boot(t, { reduced: false });
  verticalDrag(fast, { dy: -40, duration: 80 });
  verticalDrag(slow, { dy: -40, duration: 500 });
  assert.equal(fast.clock.activeFrames > 0, true, "Fast release animates");
  settle(fast);
  settle(slow);
  assert.equal(selectedName(fast.document), "Code");
  assert.equal(selectedName(slow.document), "AI");
  const stopped = fast.document.querySelector(".slot.active").style.cssText;
  fast.clock.advance(1500);
  assert.equal(
    fast.document.querySelector(".slot.active").style.cssText,
    stopped,
    "No endless inertia after the snap",
  );
  assert.equal(fast.clock.activeFrames, 0);
});

test("reduced motion snaps immediately without animation frames", (t) => {
  const page = boot(t);
  verticalDrag(page, { dy: -80 });
  assert.equal(selectedName(page.document), "Code");
  close(activePosition(page.document).x, 0);
  close(activePosition(page.document).y, 0);
  assert.equal(page.clock.activeFrames, 0);
});

test("a drag never opens a topic and later taps still work", (t) => {
  const page = boot(t);
  const { document, clock } = page;
  const dragged = verticalDrag(page, { dy: -80 });
  clock.advance(10);
  pointer(page.window, dragged, "click", 200, 1, { detail: 1 });
  assert.equal(document.getElementById("topic").hidden, true);
  const active = document.querySelector(".slot.active .card");
  active.click();
  clock.advance(100);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "Code");
});

test("a later pointerdown does not clear a pending drag click", (t) => {
  const page = boot(t);
  const { window, document, clock } = page;
  const dragged = verticalDrag(page, { dy: -80 });

  pointer(window, document.getElementById("previous"), "pointerdown", 100, 2);
  clock.advance(10);
  pointer(window, dragged, "click", 200, 1, { detail: 1 });
  assert.equal(document.getElementById("topic").hidden, true);

  document.querySelector(".slot.active .card").click();
  clock.advance(100);
  assert.equal(document.getElementById("topic-title").textContent, "Code");
});

test("a pointerless synthesized click is suppressed after a drag", (t) => {
  const page = boot(t);
  const { window, document, clock } = page;
  const dragged = verticalDrag(page, { dy: -80 });
  clock.advance(10);
  dragged.dispatchEvent(
    new window.MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      detail: 1,
    }),
  );
  clock.advance(100);

  assert.equal(document.getElementById("topic").hidden, true);
  document.querySelector(".slot.active .card").click();
  clock.advance(100);
  assert.equal(document.getElementById("topic-title").textContent, "Code");
});

test("a fresh tap with the same pointer ID is not mistaken for a drag click", (t) => {
  const page = boot(t);
  const { window, document, clock } = page;
  verticalDrag(page, { dy: -80 });
  const active = document.querySelector(".slot.active .card");

  pointer(window, active, "pointerdown", 200, 1);
  pointer(window, active, "pointerup", 200, 1);
  pointer(window, active, "click", 200, 1, { detail: 1 });
  clock.advance(100);

  assert.equal(document.getElementById("topic-title").textContent, "Code");
});

test("a swipe back to its start suppresses the click and leaves no stale fling", (t) => {
  const page = boot(t, { reduced: false });
  const { window, document, clock } = page,
    card = document.querySelector(".slot.active .card"),
    stage = document.getElementById("stage");
  pointer(window, card, "pointerdown", 200, 1, { clientY: 300 });
  clock.advance(50);
  pointer(window, stage, "pointermove", 200, 1, { clientY: 240 });
  clock.advance(50);
  pointer(window, stage, "pointermove", 200, 1, { clientY: 300 });
  clock.advance(200);
  pointer(window, stage, "pointerup", 200, 1, { clientY: 300 });
  card.click();
  assert.equal(document.getElementById("topic").hidden, true);
  settle(page);
  assert.equal(selectedName(document), "AI");
  assert.equal(clock.activeFrames, 0);
});

test("card taps, back and Coming soon keep their routing", (t) => {
  const { document, clock } = boot(t);
  document.querySelectorAll(".slot .card")[1].click();
  clock.advance(100);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "Code");
  document.getElementById("back").click();
  clock.advance(100);
  assert.equal(document.getElementById("home").hidden, false);
  assert.equal(
    document.activeElement,
    document.querySelector(".slot.active .card"),
    "Focus returns to the visible active card",
  );
  document.querySelectorAll(".slot .card")[6].click();
  assert.equal(document.getElementById("topic").hidden, true);
  assert.match(
    document.getElementById("toast").textContent,
    /đang được chuẩn bị/,
  );
});

test("previous and next controls accumulate, update copy, and wrap", (t) => {
  const page = boot(t, { reduced: false });
  const { document } = page;
  for (let i = 0; i < 3; i++) document.getElementById("next").click();
  settle(page);
  assert.equal(selectedName(document), "Education");
  assert.equal(document.getElementById("count").textContent, "04 / 07");
  for (let i = 0; i < 5; i++) document.getElementById("previous").click();
  settle(page);
  assert.equal(selectedName(document), "Ẩm thực");
  assert.equal(document.getElementById("count").textContent, "06 / 07");
  const activeDot = [...document.querySelectorAll(".dot")].findIndex((dot) =>
    dot.classList.contains("active"),
  );
  assert.equal(activeDot, 5);
});

test("arrow keys browse the deck and prevent scrolling", (t) => {
  const { window, document, clock } = boot(t);
  const card = document.querySelector(".slot.active .card");
  const down = new window.KeyboardEvent("keydown", {
    key: "ArrowDown",
    bubbles: true,
    cancelable: true,
  });
  card.dispatchEvent(down);
  assert.equal(down.defaultPrevented, true);
  clock.advance(100);
  assert.equal(selectedName(document), "Code");
  card.dispatchEvent(
    new window.KeyboardEvent("keydown", {
      key: "ArrowUp",
      bubbles: true,
      cancelable: true,
    }),
  );
  clock.advance(100);
  assert.equal(selectedName(document), "AI");
});

test("a later main-screen tap on the selection opens its centered topic", (t) => {
  const page = boot(t);
  const { document, clock } = page;
  document.getElementById("next").click();
  clock.advance(100);
  document.getElementById("selection").click();
  clock.advance(100);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "Code");
  assert.equal(page.window.location.hash, "#code");
});

test("popstate during the return animation completes the transition", (t) => {
  const page = boot(t, { reduced: false });
  const { window, document, clock } = page;
  document.querySelectorAll(".slot .card")[1].click();
  clock.advance(1000);
  assert.equal(document.getElementById("topic").hidden, false);

  document.getElementById("back").click();
  assert.equal(document.getElementById("home").hidden, true);
  window.history.pushState(null, "", "#home");
  window.dispatchEvent(new window.PopStateEvent("popstate"));
  clock.advance(1000);

  assert.equal(document.getElementById("home").hidden, false);
  assert.equal(document.getElementById("topic").hidden, true);
  assert.equal(window.location.hash, "#home");
});

for (const reason of ["pointercancel", "blur", "visibilitychange", "resize"]) {
  test(`deck settles cleanly on ${reason}`, (t) => {
    const page = boot(t, { reduced: false });
    const { window, document, clock } = page,
      card = document.querySelector(".slot.active .card"),
      stage = document.getElementById("stage");
    pointer(window, card, "pointerdown", 200, 1, { clientY: 300 });
    clock.advance(40);
    pointer(window, stage, "pointermove", 200, 1, { clientY: 230 });
    if (reason === "pointercancel") pointer(window, stage, reason, 200, 1);
    else if (reason === "visibilitychange") {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new window.Event(reason));
    } else window.dispatchEvent(new window.Event(reason));
    clock.advance(1000);
    const active = activePosition(document);
    close(active.x, 0, "Active card settles at the center");
    close(active.y, 0);
    close(active.scale, 1);
    assert.equal(clock.activeFrames, 0);
    assert.equal(document.getElementById("topic").hidden, true);
  });
}

test("opening a topic cancels an in-flight snap and hidden controls stay inert", (t) => {
  const page = boot(t, { reduced: false });
  const { window, document, clock } = page;
  verticalDrag(page, { dy: -80 });
  document.getElementById("selection").click();
  clock.advance(1000);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "Code");
  const before = document.querySelector(".slot.active").style.cssText;
  pointer(window, document.getElementById("stage"), "pointerdown", 200, 1, {
    clientY: 300,
  });
  pointer(window, document.getElementById("stage"), "pointermove", 200, 1, {
    clientY: 100,
  });
  pointer(window, document.getElementById("stage"), "pointerup", 200, 1);
  clock.advance(1000);
  assert.equal(document.querySelector(".slot.active").style.cssText, before);
  assert.equal(clock.activeFrames, 0);
});

test("rapid browsing stays finite and wrapped after a full cycle", (t) => {
  const { document, clock } = boot(t);
  for (let i = 0; i < 16; i++) {
    document.getElementById("previous").click();
    clock.advance(10);
  }
  clock.advance(1000);
  assert.equal(selectedName(document), "Ẩm thực");
  assert.doesNotMatch(
    document.getElementById("app").style.cssText,
    /NaN|Infinity/,
  );
  assert.doesNotMatch(
    document.querySelector(".slot.active").style.cssText,
    /NaN|Infinity/,
  );
});

for (const height of [130, 200, 310]) {
  test(`center card fits inside a ${height}px stage`, (t) => {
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
    const value = (name) => parseFloat(stage.style.getPropertyValue(name), 10);
    assert.ok(value("--card-height") <= height);
    assert.ok(value("--card-width") >= 84);
    assert.ok(value("--card-width") <= 344);
    assert.equal(
      document.querySelector(".slot.active").style.getPropertyValue("--y"),
      "0px",
    );
  });
}

test("short welcome layouts retain header clearance", () => {
  assert.match(markup, /\.welcome\s+\.hero\s*\{\s*top:\s*max\(80px,/);
});

test("a welcome hold lasting beyond deployment cannot skip the deck", (t) => {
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
