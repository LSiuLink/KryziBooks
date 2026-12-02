import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { Window } from "happy-dom";

const root = fileURLToPath(new URL("../", import.meta.url));
const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function buildPreview() {
  const result = spawnSync(
    process.execPath,
    ["scripts/build-preview.js", "--stdout"],
    {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 1024 * 1024,
    },
  );
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test("welcome is centered and readable even when linked CSS and JavaScript are unavailable", async (t) => {
  const window = new Window({
    width: 390,
    height: 844,
    settings: {
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
    },
  });
  t.after(async () => window.happyDOM.abort());
  window.document.write(markup);
  const screen = window.document.getElementById("welcome-screen");
  const button = window.document.getElementById("start-intro");
  const style = window.getComputedStyle(screen);
  assert.equal(screen.hidden, false);
  assert.equal(style.display, "grid");
  assert.equal(style.position, "fixed");
  assert.equal(style.placeItems, "center");
  assert.equal(window.getComputedStyle(button).borderTopWidth, "0px");
  assert.match(
    window.getComputedStyle(button).color,
    /^(#f7f4ed|rgb\(247, 244, 237\))$/,
  );
  assert.equal(window.document.getElementById("app").hidden, true);
});

test("the standalone preview contains all CSS and classic scripts with no remote font dependency", () => {
  const preview = buildPreview();
  assert.doesNotMatch(preview, /<script\b[^>]*\bsrc\s*=/i);
  assert.doesNotMatch(preview, /<link\b[^>]*\brel=["']stylesheet["']/i);
  assert.doesNotMatch(preview, /@import\b|fonts\.googleapis\.com/);
  assert.match(preview, /class="rotation-track"/);
  assert.match(preview, /\.rotation-track\s*\{/);
  assert.match(preview, /globalThis\.KryziWheel =/);
  assert.match(preview, /globalThis\.KryziApp\.mount\(document\)/);
});

test("the standalone preview boots and opens a topic with external file loading disabled", async (t) => {
  const window = new Window({
    url: "https://offline.kryzi.test/preview.html",
    settings: {
      enableJavaScriptEvaluation: true,
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
    },
  });
  t.after(async () => window.happyDOM.abort());
  window.matchMedia = () => ({ matches: true });
  window.document.write(buildPreview());
  const { document } = window;
  assert.ok(window.KryziApp, "The actual inline startup code must execute");
  assert.equal(document.querySelector("#welcome-screen").hidden, false);
  assert.equal(document.querySelector("#app").hidden, true);
  assert.equal(document.querySelectorAll(".fan-item").length, 7);
  document.querySelector("#start-intro").click();
  await new Promise((resolve) => window.setTimeout(resolve, 5));
  assert.equal(document.querySelector("#app").hidden, false);
  assert.equal(document.querySelector("#startup-error").hidden, true);
  document.querySelector("#next").click();
  document.querySelector("#preview").click();
  assert.equal(window.location.hash, "#code");
});

function normalPreview(t) {
  const window = new Window({
    url: "https://offline.kryzi.test/preview.html",
    width: 390,
    height: 844,
    settings: {
      enableJavaScriptEvaluation: true,
      disableJavaScriptFileLoading: true,
      disableCSSFileLoading: true,
    },
  });
  t.after(async () => window.happyDOM.abort());
  window.matchMedia = () => ({ matches: false });
  window.document.write(buildPreview());
  const timers = [];
  window.setTimeout = (callback, delay) => {
    timers.push({ callback, delay });
    return timers.length;
  };
  return { window, document: window.document, timers };
}

test("normal welcome activation shows KryziBooks on the viewport before opening the selector", (t) => {
  const { window, document, timers } = normalPreview(t);
  document.querySelector("#start-intro").click();
  const splash = document.querySelector("#splash");
  assert.equal(document.querySelector("#welcome-screen").hidden, true);
  assert.equal(splash.hidden, false);
  assert.equal(document.querySelector("#app").hidden, true);
  assert.equal(window.getComputedStyle(splash).position, "fixed");
  assert.equal(window.getComputedStyle(splash).top, "0px");
  assert.equal(
    window.getComputedStyle(document.querySelector(".wordmark")).opacity,
    "1",
  );
  assert.equal(
    document.querySelector("#brand-name").textContent.replace(/\s+/g, ""),
    "KryziBooks",
  );
  assert.ok(document.querySelector(".book-mark svg"));
  assert.equal(timers.length, 1);
  assert.equal(timers[0].delay, 4800);
  timers[0].callback();
  assert.equal(splash.hidden, true);
  assert.equal(document.querySelector("#app").hidden, false);
  assert.equal(
    window.getComputedStyle(document.querySelector("#app")).position,
    "fixed",
  );
  assert.equal(
    document.querySelector("#home-title").textContent,
    "Bạn muốn gì?",
  );
});

test("critical branding and screen entry remain visible if an animation pauses on its first frame", (t) => {
  const { document } = normalPreview(t);
  const rules = [...document.styleSheets].flatMap((sheet) => [
    ...sheet.cssRules,
  ]);
  for (const name of [
    "brand-enter",
    "wordmark-in",
    "fade-up",
    "screen-enter",
  ]) {
    const animation = rules.find(
      (rule) => rule.type === 7 && rule.name === name,
    );
    assert.ok(animation, `${name} is still an actual animation`);
    const first = [...animation.cssRules].find((rule) =>
      ["from", "0%"].includes(rule.keyText),
    );
    assert.ok(first, `${name} defines an initial frame`);
    assert.ok(
      Number(first.style.opacity || "1") > 0,
      `${name} must not hide all content when paused`,
    );
  }
  for (const selector of [
    ".wordmark",
    ".eyebrow",
    ".tagline",
    ".loading",
    ".footer-note",
  ]) {
    assert.equal(
      document.defaultView.getComputedStyle(document.querySelector(selector))
        .opacity,
      "1",
    );
  }
});

test("a focus error cannot prevent the already-started intro from reaching the app", (t) => {
  const { window, document, timers } = normalPreview(t);
  window.addEventListener("error", (event) => event.preventDefault());
  document.querySelector("#skip-intro").focus = () => {
    throw new Error("Simulated WebView focus failure");
  };
  document.querySelector("#start-intro").click();
  assert.equal(timers.length, 1);
  timers[0].callback();
  assert.equal(document.querySelector("#app").hidden, false);
});
