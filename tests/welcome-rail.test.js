import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

await import("../src/wheel.js");
await import("../src/icons.js");
await import("../src/app.js");

const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const { startRailDrag, moveRailDrag, railProgress, finishDrag } =
  globalThis.KryziWheel;

async function setup(t, { enter = true, splashMs = 0 } = {}) {
  const window = new Window({ url: "https://kryzi.test/" });
  const document = window.document;
  document.write(markup);
  const app = globalThis.KryziApp.mount(document, { splashMs });
  t.after(async () => {
    app.destroy();
    await window.happyDOM.abort();
  });
  if (enter) {
    document.querySelector("#start-intro").click();
    await new Promise((resolve) => window.setTimeout(resolve, 5));
  }
  const track = document.querySelector("#rotation-track");
  const handle = document.querySelector("#rotation-handle");
  if (track && handle) {
    track.getBoundingClientRect = () => ({ width: 312 });
    handle.getBoundingClientRect = () => ({ width: 64 });
    window.dispatchEvent(new window.Event("resize"));
  }
  return { document, window, app, track, handle };
}

function pointer(window, target, type, x, { id = 1, y = 100 } = {}) {
  target.dispatchEvent(
    new window.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: id,
      isPrimary: true,
      button: 0,
      clientX: x,
      clientY: y,
    }),
  );
}

test("welcome remains the sole visible screen until its centered text button is pressed", async (t) => {
  const { document, window } = await setup(t, { enter: false });
  await new Promise((resolve) => window.setTimeout(resolve, 15));
  const welcome = document.querySelector("#welcome-screen");
  assert.ok(welcome);
  assert.equal(welcome.hidden, false);
  assert.equal(welcome.querySelectorAll("button").length, 1);
  assert.equal(welcome.textContent.trim(), "Chào mừng");
  assert.equal(document.querySelector("#splash").hidden, true);
  assert.equal(document.querySelector("#app").hidden, true);
  document.querySelector("#skip-intro").click();
  assert.equal(document.querySelector("#app").hidden, true);
  document.querySelector("#start-intro").click();
  assert.equal(welcome.hidden, true);
  assert.equal(document.querySelector("#splash").hidden, false);
  await new Promise((resolve) => window.setTimeout(resolve, 5));
  assert.equal(document.querySelector("#app").hidden, false);
});

test("welcome activation starts exactly one intro and skip cannot replay it", async (t) => {
  const { document, window } = await setup(t, { enter: false, splashMs: 35 });
  document.querySelector("#start-intro").click();
  document.querySelector("#start-intro").click();
  assert.equal(document.querySelector("#splash").hidden, false);
  document.querySelector("#skip-intro").click();
  document.querySelector("#preview").click();
  await new Promise((resolve) => window.setTimeout(resolve, 50));
  assert.equal(window.location.hash, "#ai");
  assert.equal(document.querySelector("#topic-screen").hidden, false);
  assert.equal(document.querySelector("#welcome-screen").hidden, true);
});

test("rail travel maps proportionally to rotation on different track widths", () => {
  const short = moveRailDrag(startRailDrag(0, 100, 240), 160);
  const wide = moveRailDrag(startRailDrag(0, 100, 480), 220);
  assert.equal(short.offset, 1.5);
  assert.equal(wide.offset, 1.5);
  assert.equal(railProgress(short.offset), 0.25);
  assert.deepEqual(finishDrag(short, true), { index: 0, shouldOpen: false });
});

test("rail motion clamps at either end and preserves the source drag", () => {
  const original = startRailDrag(3, 100, 240);
  assert.equal(moveRailDrag(original, 900).offset, 6);
  assert.equal(moveRailDrag(original, -900).offset, 0);
  assert.equal(original.offset, 3);
  assert.equal(railProgress(-9), 0);
  assert.equal(railProgress(99), 1);
  assert.equal(moveRailDrag(moveRailDrag(original, 900), 100).offset, 3);
});

test("rail helpers reject invalid positions and non-positive travel", () => {
  for (const value of [NaN, Infinity, -Infinity, "1", null, undefined]) {
    assert.throws(() => startRailDrag(0, 100, value), TypeError);
    assert.throws(() => startRailDrag(0, value, 240), TypeError);
    assert.throws(() => startRailDrag(value, 100, 240), TypeError);
    assert.throws(() => railProgress(value), TypeError);
    assert.throws(
      () => moveRailDrag(startRailDrag(0, 0, 240), value),
      TypeError,
    );
  }
  for (const travel of [0, -1]) {
    assert.throws(() => startRailDrag(0, 100, travel), RangeError);
  }
  assert.equal(moveRailDrag(startRailDrag(2, 177, 0.5), 177).offset, 2);
});

test("dragging the rectangular handle synchronizes the fan and stays on the selector", async (t) => {
  const { document, window, track, handle } = await setup(t);
  assert.equal(handle.getAttribute("role"), "slider");
  assert.equal(handle.getAttribute("aria-valuemin"), "0");
  assert.equal(handle.getAttribute("aria-valuemax"), "6");
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointermove", 160);
  assert.equal(track.style.getPropertyValue("--handle-x"), "60px");
  assert.equal(document.querySelector("#wheel").dataset.offset, "1.5");
  assert.equal(document.querySelector("#selected-name").textContent, "Game");
  pointer(window, window, "pointerup", 160);
  assert.equal(window.location.hash, "");
  assert.equal(track.style.getPropertyValue("--handle-x"), "80px");
  assert.equal(handle.getAttribute("aria-valuenow"), "2");
  assert.equal(handle.getAttribute("aria-valuetext"), "Game, 3 trên 7");
  document.querySelector("#preview").click();
  assert.equal(window.location.hash, "#game");
});

test("rail release uses the final coordinate and clamps without wrapping", async (t) => {
  const { window, document, handle, track } = await setup(t);
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointerup", 1000);
  assert.equal(handle.getAttribute("aria-valuenow"), "6");
  assert.equal(track.style.getPropertyValue("--handle-x"), "240px");
  assert.equal(window.location.hash, "");
  document.querySelector("#preview").click();
  assert.equal(window.location.hash, "");
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointerup", -1000);
  assert.equal(handle.getAttribute("aria-valuenow"), "0");
});

test("vertical movement does not rotate; cancellation restores the initial selection", async (t) => {
  const { window, document, handle, track } = await setup(t);
  document.querySelector("#next").click();
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointermove", 100, { y: 500 });
  assert.equal(handle.getAttribute("aria-valuenow"), "1");
  pointer(window, window, "pointermove", 180);
  pointer(window, window, "pointercancel", 180);
  assert.equal(handle.getAttribute("aria-valuenow"), "1");
  assert.equal(track.style.getPropertyValue("--handle-x"), "40px");
  assert.equal(track.classList.contains("is-dragging"), false);
  assert.equal(window.location.hash, "");
});

test("rail keyboard supports arrows, endpoints and opening without page scrolling", async (t) => {
  const { window, handle } = await setup(t);
  for (const [key, expected] of [
    ["ArrowRight", "1"],
    ["ArrowLeft", "0"],
    ["End", "6"],
    ["ArrowRight", "6"],
    ["Home", "0"],
  ]) {
    const event = new window.KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
    });
    handle.dispatchEvent(event);
    assert.equal(event.defaultPrevented, true);
    assert.equal(handle.getAttribute("aria-valuenow"), expected);
  }
  handle.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  assert.equal(window.location.hash, "#ai");
});

test("resize cancels a held handle and repositions it using the new rail width", async (t) => {
  const { window, document, track, handle } = await setup(t);
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointermove", 160);
  track.getBoundingClientRect = () => ({ width: 552 });
  window.dispatchEvent(new window.Event("resize"));
  assert.equal(document.querySelector("#selected-name").textContent, "AI");
  assert.equal(track.style.getPropertyValue("--handle-x"), "0px");
  assert.equal(track.classList.contains("is-dragging"), false);
  pointer(window, window, "pointerup", 400);
  assert.equal(window.location.hash, "");
  document.querySelector("#next").click();
  assert.equal(track.style.getPropertyValue("--handle-x"), "80px");
});

test("a different pointer cannot move or release the handle; lost capture restores selection", async (t) => {
  const { window, track, handle } = await setup(t);
  let captured = false;
  let releases = 0;
  handle.setPointerCapture = () => {
    captured = true;
  };
  handle.hasPointerCapture = () => captured;
  handle.releasePointerCapture = () => {
    captured = false;
    releases += 1;
  };
  pointer(window, handle.querySelector("svg"), "pointerdown", 133);
  pointer(window, window, "pointermove", 193, { id: 2 });
  pointer(window, window, "pointerup", 193, { id: 2 });
  assert.equal(handle.getAttribute("aria-valuenow"), "0");
  pointer(window, window, "pointermove", 173);
  assert.equal(captured, true);
  assert.equal(handle.getAttribute("aria-valuenow"), "1");
  pointer(window, handle.querySelector("svg"), "lostpointercapture", 173);
  assert.equal(handle.getAttribute("aria-valuenow"), "1");
  pointer(window, handle, "lostpointercapture", 173);
  assert.equal(handle.getAttribute("aria-valuenow"), "0");
  assert.equal(track.classList.contains("is-dragging"), false);
  assert.equal(releases, 1);
});

test("a track too narrow for the handle ignores dragging safely", async (t) => {
  const { window, handle, track } = await setup(t);
  track.getBoundingClientRect = () => ({ width: 50 });
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointermove", 300);
  pointer(window, window, "pointerup", 300);
  assert.equal(handle.getAttribute("aria-valuenow"), "0");
  assert.equal(window.location.hash, "");
});

test("routing away while holding the handle clears capture and hidden input stays inactive", async (t) => {
  const { window, document, handle, track } = await setup(t);
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointermove", 180);
  window.history.pushState(null, "", "#music");
  window.dispatchEvent(new window.HashChangeEvent("hashchange"));
  pointer(window, window, "pointerup", 300);
  handle.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Home" }));
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointerup", -500);
  assert.equal(document.querySelector("#topic-title").textContent, "Music");
  assert.equal(handle.getAttribute("aria-valuenow"), "4");
  assert.equal(track.classList.contains("is-dragging"), false);
  assert.equal(window.location.hash, "#music");
});

test("destroying the welcome screen prevents delayed or clicked transitions", async (t) => {
  const { window, document, app } = await setup(t, { enter: false });
  app.destroy();
  document.querySelector("#start-intro").click();
  await new Promise((resolve) => window.setTimeout(resolve, 5));
  assert.equal(document.querySelector("#app").hidden, true);
  assert.equal(document.querySelector("#splash").hidden, true);
  assert.equal(document.querySelector("#welcome-screen").hidden, false);
});

test("legacy swipes across either fan boundary keep the handle at the selected endpoint", async (t) => {
  const { window, document, track, handle } = await setup(t);
  const preview = document.querySelector("#preview");
  pointer(window, preview, "pointerdown", 100);
  pointer(window, window, "pointermove", 168);
  assert.equal(handle.getAttribute("aria-valuenow"), "6");
  assert.equal(track.style.getPropertyValue("--handle-x"), "240px");
  pointer(window, window, "pointerup", 168);
  assert.equal(track.style.getPropertyValue("--handle-x"), "240px");
  pointer(window, preview, "pointerdown", 168);
  pointer(window, window, "pointermove", 100);
  assert.equal(handle.getAttribute("aria-valuenow"), "0");
  assert.equal(track.style.getPropertyValue("--handle-x"), "0px");
  pointer(window, window, "pointerup", 100);
  assert.equal(track.style.getPropertyValue("--handle-x"), "0px");
  assert.equal(window.location.hash, "");
});

for (const key of ["Enter", " "]) {
  test(`${JSON.stringify(key)} during a held slider opens its displayed topic`, async (t) => {
    const { window, handle } = await setup(t);
    pointer(window, handle, "pointerdown", 100);
    pointer(window, window, "pointermove", 180);
    assert.equal(handle.getAttribute("aria-valuenow"), "2");
    handle.dispatchEvent(
      new window.KeyboardEvent("keydown", { key, bubbles: true }),
    );
    assert.equal(window.location.hash, "#game");
    pointer(window, window, "pointerup", 400);
    assert.equal(window.location.hash, "#game");
  });

  test(`${JSON.stringify(key)} during a drag to Coming soon stays on the selector`, async (t) => {
    const { window, document, handle, track } = await setup(t);
    pointer(window, handle, "pointerdown", 100);
    pointer(window, window, "pointermove", 400);
    handle.dispatchEvent(
      new window.KeyboardEvent("keydown", { key, bubbles: true }),
    );
    assert.equal(window.location.hash, "");
    assert.equal(handle.getAttribute("aria-valuenow"), "6");
    assert.equal(track.classList.contains("is-dragging"), false);
    assert.match(
      document.querySelector("#selection-status").textContent,
      /sắp ra mắt/,
    );
  });
}

test("the dedicated handle captures immediately and window blur allows a fresh gesture", async (t) => {
  const { window, handle, track } = await setup(t);
  let captures = 0;
  handle.setPointerCapture = () => {
    captures += 1;
  };
  pointer(window, handle, "pointerdown", 100);
  assert.equal(captures, 1);
  pointer(window, window, "pointermove", 180);
  window.dispatchEvent(new window.Event("blur"));
  assert.equal(handle.getAttribute("aria-valuenow"), "0");
  assert.equal(track.classList.contains("is-dragging"), false);
  pointer(window, handle, "pointerdown", 100, { id: 2 });
  pointer(window, window, "pointerup", 140, { id: 2 });
  assert.equal(handle.getAttribute("aria-valuenow"), "1");
});

test("hiding the document cancels a held rail and destroying a running intro clears its timer", async (t) => {
  const { window, document, handle, track } = await setup(t);
  pointer(window, handle, "pointerdown", 100);
  pointer(window, window, "pointermove", 180);
  Object.defineProperty(document, "hidden", {
    value: true,
    configurable: true,
  });
  document.dispatchEvent(new window.Event("visibilitychange"));
  assert.equal(handle.getAttribute("aria-valuenow"), "0");
  assert.equal(track.classList.contains("is-dragging"), false);

  const pending = await setup(t, { enter: false, splashMs: 15 });
  pending.document.querySelector("#start-intro").click();
  pending.app.destroy();
  await new Promise((resolve) => pending.window.setTimeout(resolve, 25));
  assert.equal(pending.document.querySelector("#app").hidden, true);
});

test("a short fan bounds its radius so the selected tile fits vertically", async (t) => {
  const { window, document } = await setup(t);
  const wheel = document.querySelector("#wheel");
  wheel.getBoundingClientRect = () => ({ width: 432, height: 164 });
  for (const tile of wheel.querySelectorAll(".fan-item")) {
    tile.getBoundingClientRect = () => ({ width: 70, height: 82 });
    Object.defineProperty(tile, "offsetHeight", { value: 82 });
  }
  window.dispatchEvent(new window.Event("resize"));
  const selected = wheel.querySelector('[aria-current="true"]');
  const centerY = 164 + parseFloat(selected.style.getPropertyValue("--y"));
  assert.ok(centerY - 82 / 2 >= 12);
});
