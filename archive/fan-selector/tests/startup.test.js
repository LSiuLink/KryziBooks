import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { Window } from "happy-dom";

await import("../src/icons.js");
await import("../src/wheel.js");
await import("../src/app.js");

const mainPath = fileURLToPath(new URL("../src/main.js", import.meta.url));
const main = readFileSync(mainPath, "utf8");
const markup = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("boot mounts the page once", () => {
  const document = {};
  let mounts = 0;
  runInNewContext(
    main,
    {
      document,
      KryziApp: {
        mount(received) {
          assert.equal(received, document);
          mounts += 1;
        },
      },
    },
    { filename: mainPath },
  );
  assert.equal(mounts, 1);
});

test("startup failure replaces the splash with a visible retry message", async (t) => {
  const window = new Window();
  t.after(async () => {
    await window.happyDOM.abort();
  });
  window.document.write(markup);
  let reported = false;
  runInNewContext(
    main,
    {
      document: window.document,
      console: {
        error() {
          reported = true;
        },
      },
      KryziApp: {
        mount() {
          throw new Error("Simulated initialization failure");
        },
      },
    },
    { filename: mainPath },
  );
  assert.equal(window.document.querySelector("#splash").hidden, true);
  assert.equal(window.document.querySelector("#welcome-screen").hidden, true);
  assert.equal(window.document.querySelector("#app").hidden, true);
  assert.equal(window.document.querySelector("#startup-error").hidden, false);
  assert.ok(window.document.querySelector("#startup-error a"));
  assert.equal(reported, true);
});

test("all topic artwork is static SVG and unknown icon names fail explicitly", () => {
  for (const topic of globalThis.KryziWheel.TOPICS) {
    assert.match(globalThis.KryziIcons.icon(topic.icon), /^<svg/);
  }
  assert.throws(() => globalThis.KryziIcons.icon("unknown-icon"), RangeError);
});

test("reduced motion waits for welcome activation, then skips the animated intro", async (t) => {
  const window = new Window({ url: "https://kryzi.test/" });
  t.after(async () => {
    await window.happyDOM.abort();
  });
  window.document.write(markup);
  window.matchMedia = () => ({ matches: true });
  const app = globalThis.KryziApp.mount(window.document, { splashMs: 60000 });
  t.after(() => app.destroy());
  await new Promise((resolve) => window.setTimeout(resolve, 5));
  assert.equal(window.document.querySelector("#app").hidden, true);
  window.document.querySelector("#start-intro").click();
  await new Promise((resolve) => window.setTimeout(resolve, 5));
  assert.equal(window.document.querySelector("#splash").hidden, true);
  assert.equal(window.document.querySelector("#home-screen").hidden, false);
  assert.equal(window.document.querySelector(".screen-enter"), null);
});
