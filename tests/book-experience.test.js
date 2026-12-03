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
  return { window, document: window.document, experience, selected, soundStates };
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
  assert.equal(document.getElementById("app").classList.contains("book-open"), false);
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
  assert.match(markup, /<script\s+type="module"\s+src="\/src\/main\.js"><\/script>/);
  assert.doesNotMatch(markup, /https:\/\/[^"']+\.(?:js|mjs)(?:["'?])/i);
});
