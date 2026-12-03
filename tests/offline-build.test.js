import assert from "node:assert/strict";
import { test } from "node:test";
import { createStandaloneHtml } from "../scripts/build-offline-html.js";

test("standalone build inlines styles and application code for Android file opening", () => {
  const result = createStandaloneHtml({
    html: `<!doctype html><html><head><link rel="stylesheet" href="./assets/app.css"></head><body><script type="module" crossorigin src="./assets/app.js"></script></body></html>`,
    css: "body{color:#fff}",
    js: "const app = true;",
  });

  assert.match(result, /<style>body\{color:#fff\}<\/style>/);
  assert.match(result, /<script type="module">const app = true;<\/script>/);
  assert.doesNotMatch(result, /\.\/assets\//);
});

test("standalone generation fails if the built page does not have both assets", () => {
  assert.throws(
    () => createStandaloneHtml({ html: "<html></html>", css: "", js: "" }),
    /module script/,
  );
});
