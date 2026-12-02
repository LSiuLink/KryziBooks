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

const selectedName = (document) =>
  document.getElementById("selected-name").textContent;

function fanPoint(document, index) {
  const stage = document.getElementById("stage"),
    slot = document.querySelectorAll(".slot")[index],
    rect = stage.getBoundingClientRect();
  return {
    x:
      rect.left +
      Number(stage.dataset.originX) +
      parseFloat(slot.style.getPropertyValue("--x")),
    y:
      rect.top +
      Number(stage.dataset.originY) +
      parseFloat(slot.style.getPropertyValue("--y")),
  };
}

test("loading starts with the original illustrated splash", (t) => {
  const { document, errors } = boot(t, { screen: "loading" });
  assert.equal(document.getElementById("app").hidden, false);
  assert.equal(document.getElementById("splash").hidden, false);
  assert.ok(document.querySelector(".splash-mark path"));
  assert.equal(document.querySelectorAll(".star").length, 10);
  assert.deepEqual(errors, []);
});

test("a touch anywhere opens the topic fan at a screen-safe anchor", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document } = page;
  pointer(window, document.getElementById("home"), "pointerdown", 2, 4, {
    clientY: 2,
  });

  const app = document.getElementById("app"),
    stage = document.getElementById("stage"),
    originX = Number(stage.dataset.originX),
    originY = Number(stage.dataset.originY),
    radius = Number(stage.dataset.fanRadius);
  assert.equal(document.getElementById("title").textContent, "Bạn muốn gì?");
  assert.ok(app.classList.contains("fan-open"));
  assert.ok(app.classList.contains("fan-selecting"));
  assert.ok(app.classList.contains("fan-interacted"));
  assert.equal(document.activeElement, document.getElementById("title"));
  assert.match(
    markup,
    /\.fan-interacted\s+\.card\s*\{[^}]*animation:\s*none/s,
    "Fan unfolding is disabled during the initiating gesture",
  );
  assert.ok(
    originX > 2 && originY > 2,
    "Edge touch repositions the fan inward",
  );
  assert.equal(document.querySelectorAll(".slot").length, 7);
  assert.ok(radius > 0, "Cards spread from the touch anchor");
  assert.equal(document.querySelector(".slot.active").dataset.index, "0");
});

test("dragging over a topic highlights it and release opens that topic", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document, clock } = page,
    stage = document.getElementById("stage");
  pointer(window, document.getElementById("home"), "pointerdown", 180, 4, {
    clientY: 360,
  });

  const target = document.querySelectorAll(".slot")[2],
    x =
      Number(stage.dataset.originX) +
      parseFloat(target.style.getPropertyValue("--x")),
    y =
      Number(stage.dataset.originY) +
      parseFloat(target.style.getPropertyValue("--y"));
  pointer(window, stage, "pointermove", x, 4, { clientY: y });

  assert.equal(document.querySelector(".slot.active").dataset.index, "2");
  assert.equal(document.getElementById("selected-name").textContent, "Game");
  pointer(window, stage, "pointerup", x, 4, { clientY: y });
  clock.advance(100);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "Game");
});

test("drag selection keeps all radial cards inside the stage bounds", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document } = page,
    stage = document.getElementById("stage");
  pointer(window, document.getElementById("home"), "pointerdown", 1, 5, {
    clientY: 1,
  });

  const originX = Number(stage.dataset.originX),
    originY = Number(stage.dataset.originY),
    width = Number(stage.dataset.fanWidth),
    height = Number(stage.dataset.fanHeight);
  for (const slot of document.querySelectorAll(".slot")) {
    const x = originX + parseFloat(slot.style.getPropertyValue("--x")),
      y = originY + parseFloat(slot.style.getPropertyValue("--y")),
      scale = parseFloat(slot.style.getPropertyValue("--scale")),
      cardWidth = (Number(stage.dataset.cardWidth) * scale) / 2,
      cardHeight = (Number(stage.dataset.cardHeight) * scale) / 2;
    assert.ok(x - cardWidth >= 0, "Card left edge stays visible");
    assert.ok(x + cardWidth <= width, "Card right edge stays visible");
    assert.ok(y - cardHeight >= 0, "Card top edge stays visible");
    assert.ok(y + cardHeight <= height, "Card bottom edge stays visible");
  }
});

test("keyboard activation opens an accessible fan without selecting a topic", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { document, clock } = page,
    hub = document.getElementById("hub");
  hub.dispatchEvent(
    new page.window.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    }),
  );
  clock.advance(100);

  assert.ok(document.getElementById("app").classList.contains("fan-open"));
  assert.equal(document.getElementById("topic").hidden, true);
  assert.equal(
    document.querySelectorAll(".slot .card[tabindex='0']").length,
    7,
  );
  assert.equal(document.activeElement, document.querySelector(".slot .card"));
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

test("the topic cards fan evenly around the touch anchor", (t) => {
  const { document } = boot(t),
    stage = document.getElementById("stage"),
    points = Array.from({ length: 7 }, (_, i) => fanPoint(document, i));
  assert.equal(document.querySelectorAll(".slot").length, 7);
  assert.equal(document.querySelectorAll(".slot.active").length, 1);
  assert.equal(document.querySelector(".slot.active").dataset.index, "0");
  assert.ok(points.every((point) => Number.isFinite(point.x + point.y)));
  assert.ok(Number(stage.dataset.fanRadius) > 0);
  assert.equal(document.getElementById("previous"), null);
  assert.equal(document.getElementById("next"), null);
});

test("a neutral touch opens the fan without accidentally choosing a topic", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document } = page,
    app = document.getElementById("app");
  pointer(window, document.getElementById("home"), "pointerdown", 180, 9, {
    clientY: 360,
  });
  pointer(window, document.getElementById("stage"), "pointerup", 180, 9, {
    clientY: 360,
  });
  assert.ok(app.classList.contains("fan-open"));
  assert.equal(app.classList.contains("fan-selecting"), false);
  assert.equal(document.getElementById("topic").hidden, true);
});

test("releasing away from all cards leaves the fan open", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document } = page,
    stage = document.getElementById("stage");
  pointer(window, document.getElementById("home"), "pointerdown", 180, 10, {
    clientY: 360,
  });
  pointer(window, stage, "pointermove", 20, 10, { clientY: 220 });
  pointer(window, stage, "pointerup", 20, 10, { clientY: 220 });
  assert.ok(document.getElementById("app").classList.contains("fan-open"));
  assert.equal(document.getElementById("topic").hidden, true);
});

test("pointer ownership is preserved until the initiating pointer releases over a card", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document, clock } = page,
    stage = document.getElementById("stage");
  pointer(window, document.getElementById("home"), "pointerdown", 180, 12, {
    clientY: 360,
  });
  const target = fanPoint(document, 2);
  pointer(window, stage, "pointerdown", 80, 13, {
    clientY: 80,
    isPrimary: false,
  });
  pointer(window, stage, "pointermove", target.x, 13, { clientY: target.y });
  pointer(window, stage, "pointerup", target.x, 13, { clientY: target.y });
  assert.equal(document.getElementById("topic").hidden, true);
  assert.ok(document.getElementById("app").classList.contains("fan-selecting"));

  pointer(window, stage, "pointermove", target.x, 12, { clientY: target.y });
  pointer(window, stage, "pointerup", target.x, 12, { clientY: target.y });
  clock.advance(100);
  assert.equal(document.getElementById("topic-title").textContent, "Game");
});

for (const reason of ["pointercancel", "blur", "visibilitychange", "resize"]) {
  test(`fan gesture cancels safely on ${reason}`, (t) => {
    const page = boot(t, { screen: "welcome", reduced: false });
    const { window, document } = page,
      stage = document.getElementById("stage");
    pointer(window, document.getElementById("home"), "pointerdown", 180, 15, {
      clientY: 360,
    });
    const target = fanPoint(document, 2);
    pointer(window, stage, "pointermove", target.x, 15, { clientY: target.y });
    if (reason === "pointercancel")
      pointer(window, stage, reason, target.x, 15, { clientY: target.y });
    else if (reason === "visibilitychange") {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new window.Event(reason));
    } else window.dispatchEvent(new window.Event(reason));
    assert.equal(document.getElementById("topic").hidden, true);
    assert.equal(
      document.getElementById("app").classList.contains("fan-selecting"),
      false,
    );
  });
}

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

test("all radial cards are keyboard reachable and activate the focused topic", (t) => {
  const { document, clock } = boot(t);
  const cards = [...document.querySelectorAll(".slot .card")];
  assert.equal(cards.filter((card) => card.tabIndex === 0).length, 7);
  cards[1].focus();
  cards[1].click();
  clock.advance(100);
  assert.equal(document.getElementById("topic-title").textContent, "Code");
  assert.match(document.getElementById("status").textContent, /Code/);
});

test("the selected-topic summary remains a keyboard-accessible shortcut", (t) => {
  const page = boot(t);
  const { document, clock } = page;
  assert.equal(selectedName(document), "AI");
  document.getElementById("selection").click();
  clock.advance(100);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "AI");
  assert.equal(page.window.location.hash, "#ai");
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

test("opening a topic prevents hidden fan cards from receiving input", (t) => {
  const page = boot(t, { reduced: false });
  const { window, document, clock } = page;
  document.querySelectorAll(".slot .card")[2].click();
  clock.advance(1000);
  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("topic-title").textContent, "Game");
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

test("a release over Coming soon shows its note without routing", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document } = page,
    stage = document.getElementById("stage");
  pointer(window, document.getElementById("home"), "pointerdown", 180, 31, {
    clientY: 360,
  });
  const target = fanPoint(document, 6);
  pointer(window, stage, "pointermove", target.x, 31, { clientY: target.y });
  pointer(window, stage, "pointerup", target.x, 31, { clientY: target.y });
  assert.equal(document.getElementById("topic").hidden, true);
  assert.match(
    document.getElementById("toast").textContent,
    /đang được chuẩn bị/,
  );
  assert.equal(page.window.location.hash, "");
});

test("a completed drag creates one route and its synthesized click cannot reopen", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document, clock } = page,
    stage = document.getElementById("stage"),
    target = fanPoint(document, 2);
  let pushes = 0;
  const pushState = window.history.pushState.bind(window.history);
  window.history.pushState = (...args) => {
    pushes++;
    return pushState(...args);
  };
  pointer(window, document.getElementById("home"), "pointerdown", 180, 32, {
    clientY: 360,
  });
  const point = fanPoint(document, 2);
  pointer(window, stage, "pointermove", point.x, 32, { clientY: point.y });
  pointer(window, stage, "pointerup", point.x, 32, { clientY: point.y });
  stage.dispatchEvent(
    new window.MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      detail: 1,
    }),
  );
  clock.advance(100);
  assert.equal(document.getElementById("topic-title").textContent, "Game");
  assert.equal(window.location.hash, "#game");
  assert.equal(pushes, 1);
});

test("pointerup coordinates can select a card even when no pointermove was delivered", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document, clock } = page,
    stage = document.getElementById("stage");
  pointer(window, document.getElementById("home"), "pointerdown", 180, 33, {
    clientY: 360,
  });
  const target = fanPoint(document, 4);
  pointer(window, stage, "pointerup", target.x, 33, { clientY: target.y });
  clock.advance(100);
  assert.equal(document.getElementById("topic-title").textContent, "Music");
});

test("input during splash or on a topic cannot reopen the fan", (t) => {
  const loading = boot(t, { screen: "loading" });
  pointer(
    loading.window,
    loading.document.getElementById("home"),
    "pointerdown",
    120,
    40,
    { clientY: 200 },
  );
  assert.equal(
    loading.document.getElementById("title").textContent,
    "Chào mừng bạn.",
  );

  const page = boot(t);
  page.document.querySelectorAll(".slot .card")[2].click();
  page.clock.advance(100);
  const topic = page.document.getElementById("topic");
  pointer(page.window, topic, "pointerdown", 120, 41, { clientY: 200 });
  assert.equal(
    page.document.getElementById("app").classList.contains("fan-selecting"),
    false,
  );
  assert.equal(topic.hidden, false);
});

test("returning from a chapter permits a new touch anchor", (t) => {
  const page = boot(t);
  const { document, window, clock } = page;
  document.querySelectorAll(".slot .card")[1].click();
  clock.advance(100);
  document.getElementById("back").click();
  clock.advance(100);
  const stage = document.getElementById("stage"),
    oldOrigin = Number(stage.dataset.originX);
  pointer(window, document.getElementById("home"), "pointerdown", 380, 42, {
    clientY: 5,
  });
  pointer(window, stage, "pointerup", 380, 42, { clientY: 5 });
  assert.notEqual(Number(stage.dataset.originX), oldOrigin);
  assert.ok(document.getElementById("app").classList.contains("fan-open"));
});

test("reanchoring at the opposite screen edge keeps every card inside the stage", (t) => {
  const page = boot(t, { screen: "welcome" });
  const { window, document } = page,
    stage = document.getElementById("stage");
  pointer(window, document.getElementById("home"), "pointerdown", 1, 22, {
    clientY: 1,
  });
  pointer(window, stage, "pointerup", 1, 22, { clientY: 1 });
  const width = Number(stage.dataset.fanWidth),
    height = Number(stage.dataset.fanHeight),
    originX = Number(stage.dataset.originX),
    originY = Number(stage.dataset.originY),
    cardWidth = Number(stage.dataset.cardWidth),
    cardHeight = Number(stage.dataset.cardHeight);
  assert.ok(originX > 1 && originY > 1);
  for (const slot of document.querySelectorAll(".slot")) {
    const x = originX + parseFloat(slot.style.getPropertyValue("--x")),
      y = originY + parseFloat(slot.style.getPropertyValue("--y")),
      scale = parseFloat(slot.style.getPropertyValue("--scale"));
    assert.ok(x - (cardWidth * scale) / 2 >= 0);
    assert.ok(x + (cardWidth * scale) / 2 <= width);
    assert.ok(y - (cardHeight * scale) / 2 >= 0);
    assert.ok(y + (cardHeight * scale) / 2 <= height);
  }
});

for (const [width, height] of [
  [320, 700],
  [844, 390],
  [260, 130],
]) {
  test(`fan geometry remains finite at ${width}x${height}`, (t) => {
    const { window, document } = boot(t),
      stage = document.getElementById("stage");
    Object.defineProperty(stage, "clientWidth", {
      configurable: true,
      value: width,
    });
    Object.defineProperty(stage, "clientHeight", {
      configurable: true,
      value: height,
    });
    window.dispatchEvent(new window.Event("resize"));
    for (const slot of document.querySelectorAll(".slot")) {
      assert.doesNotMatch(slot.style.cssText, /NaN|Infinity/);
    }
    assert.ok(Number(stage.dataset.fanRadius) >= 0);
    assert.ok(Number(stage.dataset.cardWidth) <= width);
    assert.ok(Number(stage.dataset.cardHeight) <= height);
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
