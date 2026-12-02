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
