import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8"),
  main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8"),
  scene = readFileSync(new URL("../src/scene.js", import.meta.url), "utf8"),
  styles = readFileSync(new URL("../src/style.css", import.meta.url), "utf8");

test("the first screen is a book cover with a single explicit open action", () => {
  assert.match(markup, /id="splash"/);
  assert.match(markup, /id="welcome-screen"/);
  assert.match(markup, /Chào mừng bạn\./);
  assert.match(markup, /class="welcome-art"/);
  assert.match(markup, /id="begin-journey"/);
  assert.match(markup, /<section\s+class="cover-screen"\s+id="cover-screen"/);
  assert.match(markup, /<button\s+class="open-book"\s+id="open-book"/);
  assert.match(markup, /MỞ QUYỂN SÁCH/);
  assert.doesNotMatch(markup, /id="hub"|id="slots"|id="previous"|id="next"/);
  assert.doesNotMatch(main, /pointerdown|pointermove|pointerup/);
});

test("Three.js is bundled from the local dependency graph without runtime CDNs", () => {
  assert.match(
    markup,
    /<script type="module" src="\/src\/main\.js"><\/script>/,
  );
  assert.match(scene, /from "three"/);
  assert.doesNotMatch(markup + main + scene + styles, /https?:\/\//);
  assert.doesNotMatch(styles, /@import\s+url/);
});

test("the app has a non-WebGL book fallback and respects reduced motion", () => {
  assert.match(markup, /class="book-fallback"/);
  assert.match(scene, /return \{ available: false/);
  assert.match(styles, /\.no-webgl \.book-fallback/);
  assert.match(styles, /prefers-reduced-motion: reduce/);
  assert.match(scene, /reducedMotion/);
  assert.match(main, /window\.location\.protocol === "file:"/);
  assert.match(main, /window\.location\.protocol === "content:"/);
});

test("the experience uses block-pixel chapter art and supplies an accessible index", () => {
  assert.match(
    markup,
    /<nav\s+class="chapter-list"\s+id="chapter-list"\s+aria-label=/,
  );
  assert.match(markup, /aria-live="polite"/);
  assert.match(scene, /NearestFilter/);
  assert.match(scene, /getPixelPattern\("book"\)/);
});

test("canvas effects stop when the document is hidden and clean up on page exit", () => {
  assert.match(scene, /visibilitychange/);
  assert.match(scene, /requestAnimationFrame/);
  assert.match(scene, /renderer\.dispose\(\)/);
  assert.match(main, /pagehide/);
  assert.match(main, /sound\.context\?\.close\(\)/);
});

test("audio is generated locally and remains opt-in", () => {
  assert.match(markup, /id="sound-toggle"[^>]*aria-pressed="false"/);
  assert.match(main, /class PageSound/);
  assert.match(main, /if \(!this\.enabled \|\| !this\.context/);
  assert.doesNotMatch(main, /new Audio\(|\.mp3|\.wav|\.ogg/);
});

test("the page fits narrow portrait and short landscape layouts", () => {
  assert.match(styles, /@media \(max-width: 560px\)/);
  assert.match(
    styles,
    /@media \(max-height: 620px\) and \(orientation: landscape\)/,
  );
  assert.match(styles, /100dvh/);
});
