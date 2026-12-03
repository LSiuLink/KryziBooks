import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Window } from "happy-dom";
import { mountBookExperience } from "../src/book.js";

const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function boot(t) {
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
  window.document.write(markup);
  const selected = [],
    soundStates = [],
    experience = mountBookExperience({
      document: window.document,
      onChapter: (chapter) => selected.push(chapter),
      onSoundChange: (enabled) => soundStates.push(enabled),
      reducedMotion: true,
    });
  return {
    window,
    document: window.document,
    experience,
    selected,
    soundStates,
  };
}

test("holding the open-book control does not reveal the chapter pages", (t) => {
  const { window, document } = boot(t),
    openBook = document.getElementById("open-book");
  openBook.dispatchEvent(
    new window.PointerEvent("pointerdown", {
      bubbles: true,
      pointerId: 7,
      isPrimary: true,
      button: 0,
    }),
  );
  assert.equal(document.getElementById("book-pages").hidden, true);
  assert.equal(
    document.getElementById("app").classList.contains("book-open"),
    false,
  );
});

test("the welcome journey leads to the book cover and keeps the intro graphics available", (t) => {
  const { document } = boot(t),
    welcome = document.getElementById("welcome-screen"),
    cover = document.getElementById("cover-screen");

  assert.equal(welcome.hidden, false);
  assert.equal(cover.hidden, true);
  document.getElementById("begin-journey").focus();
  document.getElementById("begin-journey").click();
  assert.equal(welcome.hidden, true);
  assert.equal(cover.hidden, false);
  assert.equal(document.activeElement.id, "open-book");
});

test("an explicit activation opens the book and reveals its pixel chapter index", (t) => {
  const { document } = boot(t),
    openBook = document.getElementById("open-book");
  openBook.click();
  assert.equal(document.getElementById("book-pages").hidden, false);
  assert.equal(openBook.getAttribute("aria-expanded"), "true");
  assert.equal(document.querySelectorAll("[data-chapter]").length, 7);
  assert.equal(document.querySelectorAll(".pixel-art").length, 7);
});

test("chapter pages open from a single click and remain available to keyboard users", (t) => {
  const { document, selected } = boot(t);
  document.getElementById("open-book").click();
  const chapter = document.querySelector('[data-chapter="game"]');
  chapter.focus();
  chapter.click();
  assert.deepEqual(selected, ["game"]);
});

test("focus previews a chapter without routing until the reader activates it", (t) => {
  const { document, selected } = boot(t),
    game = document.querySelector('[data-chapter="game"]');
  document.getElementById("open-book").click();
  game.focus();
  assert.equal(document.getElementById("preview-title").textContent, "Game");
  assert.deepEqual(selected, []);
  document.getElementById("enter-chapter").click();
  assert.deepEqual(selected, ["game"]);
});

test("the back control returns to the open book and restores focus to the chapter", (t) => {
  const { window, document } = boot(t),
    game = document.querySelector('[data-chapter="game"]');
  document.getElementById("open-book").click();
  game.click();
  assert.equal(document.getElementById("chapter-screen").hidden, false);
  assert.equal(window.location.hash, "#game");
  document.getElementById("back-book").click();
  assert.equal(document.getElementById("chapter-screen").hidden, true);
  assert.equal(document.getElementById("book-pages").hidden, false);
  assert.equal(window.location.hash, "#book");
  assert.equal(document.activeElement, game);
});

test("coming-soon chapter remains in the book and cannot route to a placeholder", (t) => {
  const { window, document, selected } = boot(t),
    soon = document.querySelector('[data-chapter="soon"]');
  document.getElementById("open-book").click();
  soon.click();
  assert.equal(document.getElementById("chapter-screen").hidden, true);
  assert.equal(document.getElementById("enter-chapter").disabled, true);
  assert.match(
    document.getElementById("toast").textContent,
    /đang được chuẩn bị/,
  );
  assert.equal(window.location.hash, "");
  assert.deepEqual(selected, []);
});

test("a chapter in the URL opens directly to that chapter when the book mounts", (t) => {
  const window = new Window({
    url: "https://kryzi.test/#music",
    settings: {
      enableJavaScriptEvaluation: true,
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
      suppressInsecureJavaScriptEnvironmentWarning: true,
    },
  });
  t.after(async () => window.happyDOM.abort());
  window.document.write(markup);
  mountBookExperience({ document: window.document });
  assert.equal(window.document.getElementById("book-pages").hidden, true);
  assert.equal(window.document.getElementById("chapter-screen").hidden, false);
  assert.equal(
    window.document.getElementById("chapter-title").textContent,
    "Music",
  );
});

test("sound is opt-in and the sound button exposes its state", (t) => {
  const { document, soundStates } = boot(t),
    soundButton = document.getElementById("sound-toggle");
  assert.equal(soundButton.getAttribute("aria-pressed"), "false");
  assert.deepEqual(soundStates, []);
  soundButton.click();
  assert.equal(soundButton.getAttribute("aria-pressed"), "true");
  soundButton.click();
  assert.equal(soundButton.getAttribute("aria-pressed"), "false");
  assert.deepEqual(soundStates, [true, false]);
});

test("the application entrypoint loads its local bundled module, not a CDN", () => {
  assert.match(
    markup,
    /<script\s+type="module"\s+src="\/src\/main\.js"><\/script>/,
  );
  assert.doesNotMatch(markup, /https:\/\/[^"']+\.(?:js|mjs)(?:["'?])/i);
});
