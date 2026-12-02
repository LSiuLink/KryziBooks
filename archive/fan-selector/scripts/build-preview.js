import { mkdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const stylesheets = ["styles.css", "home.css", "responsive.css"];
const scripts = ["src/wheel.js", "src/icons.js", "src/app.js", "src/main.js"];
const output = "dist/kryzibooks-preview.html";

function replaceOnce(markup, target, replacement) {
  const first = markup.indexOf(target);
  if (first < 0 || markup.indexOf(target, first + target.length) !== -1) {
    throw new Error(`Expected exactly one preview asset marker: ${target}`);
  }
  return markup.replace(target, () => replacement);
}

async function renderPreview() {
  const files = ["index.html", ...stylesheets, ...scripts];
  const sources = await Promise.all(
    files.map((file) => readFile(new URL(file, root), "utf8")),
  );
  const assets = Object.fromEntries(
    files.map((file, index) => [file, sources[index]]),
  );
  let markup = assets["index.html"];
  for (const file of stylesheets) {
    markup = replaceOnce(
      markup,
      `<link rel="stylesheet" href="${file}" />`,
      `<style data-source="${file}">\n${assets[file].replace(/<\/style/gi, "<\\/style")}\n</style>`,
    );
  }
  for (const file of scripts) {
    markup = replaceOnce(markup, `<script defer src="${file}"></script>`, "");
  }
  // Inline classic scripts run after the body exists, preserving deferred order.
  const code = scripts
    .map((file) => assets[file])
    .join("\n")
    .replace(/<\/script/gi, "<\\/script");
  return replaceOnce(
    markup,
    "</body>",
    `<script>\n${code}\n</script>\n</body>`,
  );
}

try {
  const args = process.argv.slice(2);
  if (args.length > 1 || args.some((arg) => arg !== "--stdout")) {
    throw new Error("Usage: node scripts/build-preview.js [--stdout]");
  }
  const preview = await renderPreview();
  if (args.includes("--stdout")) {
    process.stdout.write(preview);
  } else {
    await mkdir(new URL("dist/", root), { recursive: true });
    await writeFile(new URL(output, root), preview, "utf8");
    process.stdout.write(`Created ${output}\n`);
  }
} catch (error) {
  process.stderr.write(`Preview build failed: ${error.message}\n`);
  process.exitCode = 1;
}
