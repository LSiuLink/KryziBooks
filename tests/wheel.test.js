import { test } from "node:test";
import assert from "node:assert/strict";
await import("../src/wheel.js");
const { TOPICS, wrapIndex, startDrag, moveDrag, finishDrag, topicFromHash } =
  globalThis.KryziWheel;

test("contains exactly the requested topics, with Coming soon unavailable", () => {
  assert.deepEqual(
    TOPICS.map((topic) => topic.label),
    ["AI", "Code", "Game", "Education", "Music", "Ẩm thực", "Coming soon"],
  );
  assert.equal(TOPICS.at(-1).available, false);
  assert.ok(TOPICS.slice(0, -1).every((topic) => topic.available));
});

test("browses continuously across either end of the topic wheel", () => {
  assert.equal(wrapIndex(-1), 6);
  assert.equal(wrapIndex(7), 0);
  assert.equal(wrapIndex(22), 1);
});

test("rejects invalid wheel indices and pointer coordinates", () => {
  for (const value of [NaN, Infinity, "1"]) {
    assert.throws(() => wrapIndex(value), TypeError);
    assert.throws(() => startDrag(0, value), TypeError);
  }
  assert.throws(() => wrapIndex(0, 0), RangeError);
  assert.throws(() => wrapIndex(0, 1.5), RangeError);
});

test("a leftward drag advances a topic and opens it only on release", () => {
  const initial = startDrag(0, 180);
  const moved = moveDrag(initial, 112);
  assert.equal(initial.offset, 0);
  assert.equal(moved.offset, 1);
  assert.deepEqual(finishDrag(moved), { index: 1, shouldOpen: true });
});

test("a rightward drag wraps backward across the first topic", () => {
  assert.deepEqual(finishDrag(moveDrag(startDrag(0, 100), 168)), {
    index: 6,
    shouldOpen: true,
  });
});

test("small finger jitter and a drag returning to origin do not open a page", () => {
  assert.equal(finishDrag(moveDrag(startDrag(2, 100), 106)).shouldOpen, false);
  const returning = moveDrag(moveDrag(startDrag(2, 100), 20), 100);
  assert.equal(finishDrag(returning).shouldOpen, false);
});

test("cancelled gestures restore the initial topic without navigation", () => {
  assert.deepEqual(finishDrag(moveDrag(startDrag(3, 100), 10), true), {
    index: 3,
    shouldOpen: false,
  });
});

test("a quick flick uses its final coordinate, with no fling past the selected topic", () => {
  assert.deepEqual(finishDrag(moveDrag(startDrag(0, 200), -4)), {
    index: 3,
    shouldOpen: true,
  });
});

test("only known available topic hashes can open destination pages", () => {
  assert.equal(topicFromHash("#code")?.label, "Code");
  assert.equal(topicFromHash("#food")?.label, "Ẩm thực");
  assert.equal(topicFromHash("#soon"), null);
  assert.equal(topicFromHash("#unknown"), null);
  assert.equal(topicFromHash("#%broken"), null);
  assert.equal(topicFromHash(""), null);
});
