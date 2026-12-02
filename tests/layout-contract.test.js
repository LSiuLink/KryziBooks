import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

function setup(t, { width = 375, height = 667 } = {}) {
  const window = new Window({ width, height });
  t.after(async () => window.happyDOM.abort());
  window.document.write(read("../index.html"));
  const styles = window.document.createElement("style");
  // Load local rules only; font downloads cannot affect this CSS contract.
  styles.textContent =
    read("../styles.css").replace(/^@import[^;]+;/, "") +
    read("../home.css") +
    read("../responsive.css");
  window.document.head.append(styles);
  return { window, document: window.document };
}

test("the welcome control is borderless and centered on an otherwise plain screen", (t) => {
  const { window, document } = setup(t);
  const button = window.getComputedStyle(
    document.querySelector("#start-intro"),
  );
  const screen = window.getComputedStyle(
    document.querySelector("#welcome-screen"),
  );
  assert.equal(button.borderTopWidth, "0px");
  assert.equal(button.borderRightWidth, "0px");
  assert.equal(button.borderBottomWidth, "0px");
  assert.equal(button.borderLeftWidth, "0px");
  assert.equal(button.backgroundColor, "transparent");
  assert.equal(screen.display, "grid");
  assert.equal(screen.placeItems, "center");
  assert.equal(document.querySelector("#welcome-screen").children.length, 1);
});

test("the page disables document scrolling and allows zoom above the 1x minimum", (t) => {
  const { window, document } = setup(t);
  const viewport = document.querySelector('meta[name="viewport"]').content;
  assert.match(viewport, /(?:^|,\s*)minimum-scale=1(?:,|$)/);
  assert.doesNotMatch(viewport, /maximum-scale|user-scalable=no/);
  for (const element of [document.documentElement, document.body]) {
    const style = window.getComputedStyle(element);
    assert.equal(style.overflow, "hidden");
    assert.equal(style.overscrollBehavior, "none");
  }
});

test("the horizontal slider has a rectangular handle and disables easing while dragging", (t) => {
  const { window, document } = setup(t);
  const track = document.querySelector("#rotation-track");
  const handle = document.querySelector("#rotation-handle");
  const style = window.getComputedStyle(handle);
  assert.equal(handle.parentElement, track);
  assert.equal(style.width, "64px");
  assert.equal(style.height, "44px");
  assert.equal(style.borderRadius, "5px");
  assert.equal(style.touchAction, "pinch-zoom");
  track.classList.add("is-dragging");
  assert.equal(window.getComputedStyle(handle).transition, "none");
});

for (const [width, height] of [
  [667, 375],
  [568, 320],
  [844, 390],
]) {
  test(`landscape ${width}x${height} uses two columns and keeps primary controls visible`, (t) => {
    const { window, document } = setup(t, { width, height });
    document.querySelector("#app").hidden = false;
    document.querySelector("#welcome-screen").hidden = true;
    const selector = window.getComputedStyle(
      document.querySelector(".selector-section"),
    );
    const shell = window.getComputedStyle(document.querySelector("#app"));
    assert.equal(selector.display, "grid");
    assert.equal(
      selector.gridTemplateColumns,
      "minmax(0, 1.1fr) minmax(0, 1fr)",
    );
    assert.equal(shell.height, `${height}px`);
    for (const id of ["rotation-handle", "preview", "previous", "next"]) {
      assert.notEqual(
        window.getComputedStyle(document.getElementById(id)).display,
        "none",
      );
    }
    assert.equal(
      window.getComputedStyle(document.querySelector(".app-footer")).display,
      "none",
    );
  });
}
