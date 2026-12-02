import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const wait = (window, ms) =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

async function boot(t) {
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
  // Reduced motion keeps the intro timers short and deterministic.
  window.matchMedia = () => ({ matches: true });
  t.after(async () => window.happyDOM.abort());
  window.document.write(markup);
  await wait(window, 180);
  return { window, document: window.document };
}

test("the standalone page needs no external CSS, script or font", () => {
  assert.doesNotMatch(markup, /<script\b[^>]*\bsrc\s*=/i);
  assert.doesNotMatch(markup, /<link\b[^>]*\brel=["']stylesheet["']/i);
  assert.doesNotMatch(markup, /@import\b|fonts\.googleapis\.com/);
  assert.match(markup, /Chào mừng bạn\./);
});

test("the splash hands over to the welcome dial", async (t) => {
  const { window, document } = await boot(t);
  assert.equal(document.getElementById("splash").hidden, true);
  assert.equal(document.getElementById("welcome-hint").hidden, false);
  assert.equal(document.getElementById("title").textContent, "Chào mừng bạn.");
  assert.equal(document.getElementById("count").textContent, "01 / 07");
  assert.equal(document.querySelectorAll(".slot").length, 7);
  assert.equal(window.document.title, "KryziBooks");
});

test("tapping the screen lands the chapter cards and shows the selected topic", async (t) => {
  const { window, document } = await boot(t);
  document
    .getElementById("home")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 80);

  assert.match(document.getElementById("app").className, /\bhas-cards\b/);
  assert.equal(document.getElementById("title").textContent, "Bạn muốn gì?");
  assert.equal(document.getElementById("welcome-hint").hidden, true);
  assert.equal(document.getElementById("selected-name").textContent, "AI");
  assert.equal(document.getElementById("count").textContent, "01 / 07");
});

test("a chapter card opens its topic page and back returns to the dial", async (t) => {
  const { window, document } = await boot(t);
  document
    .getElementById("home")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 80);

  document
    .querySelector(".slot .card")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 80);

  assert.equal(document.getElementById("topic").hidden, false);
  assert.equal(document.getElementById("home").hidden, true);
  assert.equal(document.getElementById("topic-title").textContent, "AI");
  assert.equal(window.location.hash, "#ai");

  document
    .getElementById("back")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 40);

  assert.equal(document.getElementById("topic").hidden, true);
  assert.equal(document.getElementById("home").hidden, false);
  assert.equal(window.location.hash, "#home");
});

test("Coming soon explains itself without leaving the dial", async (t) => {
  const { window, document } = await boot(t);
  document
    .getElementById("home")
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 80);

  document
    .querySelectorAll(".slot .card")[6]
    .dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
  await wait(window, 20);

  assert.match(
    document.getElementById("toast").textContent,
    /đang được chuẩn bị/,
  );
  assert.equal(document.getElementById("topic").hidden, true);
  assert.equal(document.getElementById("home").hidden, false);
});
