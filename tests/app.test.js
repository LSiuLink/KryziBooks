import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

await import("../src/wheel.js");
await import("../src/icons.js");
await import("../src/app.js");

const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8");

async function setup(t, hash = "") {
  const window = new Window({ url: `https://kryzi.test/${hash}` });
  window.document.write(markup);
  const app = globalThis.KryziApp.mount(window.document, { splashMs: 0 });
  t.after(() => {
    app.destroy();
    window.happyDOM.abort();
  });
  await new Promise((resolve) => window.setTimeout(resolve, 5));
  return { window, document: window.document };
}

function pointer(window, target, type, x, id = 1) {
  target.dispatchEvent(
    new window.PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: id,
      isPrimary: true,
      button: 0,
      clientX: x,
      clientY: 100,
    }),
  );
}

function gesture(window, surface, from, to, cancel = false) {
  pointer(window, surface, "pointerdown", from);
  pointer(window, window, "pointermove", to);
  pointer(window, window, cancel ? "pointercancel" : "pointerup", to);
}

test("splash completes into a home screen with all seven topics", async (t) => {
  const { document } = await setup(t);
  assert.equal(document.querySelector("#splash").hidden, true);
  assert.equal(document.querySelector("#home-screen").hidden, false);
  assert.equal(
    document.querySelector("#home-title").textContent,
    "Bạn muốn gì?",
  );
  assert.equal(document.querySelectorAll(".fan-item").length, 7);
});

test("previous/next browse without navigation; a preview tap opens the selected topic", async (t) => {
  const { document, window } = await setup(t);
  document.querySelector("#next").click();
  assert.equal(document.querySelector("#selected-name").textContent, "Code");
  assert.equal(window.location.hash, "");
  document.querySelector("#previous").click();
  assert.equal(document.querySelector("#selected-name").textContent, "AI");
  document.querySelector("#preview").click();
  assert.equal(window.location.hash, "#ai");
  assert.equal(document.querySelector("#topic-title").textContent, "AI");
});

test("a fan drag opens the final category and suppresses its trailing click", async (t) => {
  const { document, window } = await setup(t);
  const wheel = document.querySelector("#wheel");
  gesture(window, wheel, 200, 132);
  assert.equal(window.location.hash, "#code");
  wheel
    .querySelector('[data-index="0"]')
    .dispatchEvent(
      new window.MouseEvent("click", { bubbles: true, detail: 1 }),
    );
  assert.equal(window.location.hash, "#code");
});

test("preview swipe browses without entering, then a fresh tap enters", async (t) => {
  const { document, window } = await setup(t);
  const preview = document.querySelector("#preview");
  gesture(window, preview, 200, 132);
  assert.equal(document.querySelector("#selected-name").textContent, "Code");
  preview.dispatchEvent(
    new window.MouseEvent("click", { bubbles: true, detail: 1 }),
  );
  assert.equal(window.location.hash, "");
  pointer(window, preview, "pointerdown", 100);
  pointer(window, window, "pointerup", 100);
  preview.click();
  assert.equal(window.location.hash, "#code");
});

test("pressing the fan background, finger jitter, and cancel do not navigate", async (t) => {
  const { document, window } = await setup(t);
  const wheel = document.querySelector("#wheel");
  gesture(window, wheel, 100, 100);
  gesture(window, wheel, 100, 106);
  gesture(window, wheel, 200, 50, true);
  assert.equal(window.location.hash, "");
  assert.equal(document.querySelector("#selected-name").textContent, "AI");
});

test("a release uses its latest position even without a final move event", async (t) => {
  const { document, window } = await setup(t);
  pointer(window, document.querySelector("#wheel"), "pointerdown", 200);
  pointer(window, window, "pointerup", 64);
  assert.equal(window.location.hash, "#game");
});

test("Coming soon stays on the selector with an accessible announcement", async (t) => {
  const { document, window } = await setup(t);
  document.querySelector("#previous").click();
  document.querySelector("#preview").click();
  assert.equal(window.location.hash, "");
  assert.equal(document.querySelector("#home-screen").hidden, false);
  assert.match(
    document.querySelector("#selection-status").textContent,
    /sắp ra mắt/i,
  );
});

test("keyboard arrows browse, Enter opens, and back restores the selected topic", async (t) => {
  const { document, window } = await setup(t);
  const wheel = document.querySelector("#wheel");
  wheel.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
  );
  assert.equal(window.location.hash, "");
  wheel.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  assert.equal(window.location.hash, "#code");
  assert.equal(document.activeElement.id, "topic-title");
  document.querySelector("#back").click();
  assert.equal(document.querySelector("#home-screen").hidden, false);
  assert.equal(document.querySelector("#selected-name").textContent, "Code");
  assert.equal(document.activeElement.id, "wheel");
});

test("direct topic links work; unknown hashes safely return to home", async (t) => {
  const { document, window } = await setup(t, "#music");
  assert.equal(document.querySelector("#topic-title").textContent, "Music");
  window.history.replaceState(null, "", "#untrusted");
  window.dispatchEvent(new window.HashChangeEvent("hashchange"));
  assert.equal(document.querySelector("#home-screen").hidden, false);
});

test("browser-style hash navigation returns home without replaying the splash", async (t) => {
  const { document, window } = await setup(t);
  document.querySelector("#preview").click();
  window.history.replaceState(null, "", "#home");
  window.dispatchEvent(new window.HashChangeEvent("hashchange"));
  assert.equal(document.querySelector("#home-screen").hidden, false);
  assert.equal(document.querySelector("#splash").hidden, true);
});

test("only the active pointer can change a drag", async (t) => {
  const { document, window } = await setup(t);
  const wheel = document.querySelector("#wheel");
  pointer(window, wheel, "pointerdown", 200);
  pointer(window, window, "pointermove", 20, 2);
  pointer(window, window, "pointerup", 20, 2);
  pointer(window, window, "pointercancel", 200);
  assert.equal(window.location.hash, "");
});

test("a category tile can be tapped directly", async (t) => {
  const { document, window } = await setup(t);
  document.querySelector('.fan-item[data-index="1"]').click();
  assert.equal(window.location.hash, "#code");
});
