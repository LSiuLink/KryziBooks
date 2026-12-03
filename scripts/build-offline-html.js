import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function findAssetTag(html, pattern, attribute, description) {
  const match = html.match(pattern);
  if (!match) throw new Error(`Built page is missing its ${description}`);

  const asset = match[0].match(
    new RegExp(`${attribute}=["']([^"']+)["']`, "i"),
  );
  if (!asset) throw new Error(`Built ${description} has no ${attribute}`);
  return { tag: match[0], path: asset[1] };
}

function inlineSafe(value, closingTag) {
  return value.replace(
    new RegExp(`</${closingTag}`, "gi"),
    `<\\/${closingTag}`,
  );
}

export function createStandaloneHtml({ html, css, js }) {
  const script = findAssetTag(
      html,
      /<script\b[^>]*\bsrc=["'][^"']+["'][^>]*>\s*<\/script>/i,
      "src",
      "module script",
    ),
    stylesheet = findAssetTag(
      html,
      /<link\b(?=[^>]*\brel=["']stylesheet["'])[^>]*>/i,
      "href",
      "stylesheet",
    );

  return html
    .replace(stylesheet.tag, `<style>${inlineSafe(css, "style")}</style>`)
    .replace(
      script.tag,
      `<script type="module">${inlineSafe(js, "script")}</script>`,
    );
}

async function buildStandaloneFile() {
  const outputDirectory = resolve("dist/book-experience"),
    htmlPath = resolve(outputDirectory, "index.html"),
    html = await readFile(htmlPath, "utf8"),
    script = findAssetTag(
      html,
      /<script\b[^>]*\bsrc=["'][^"']+["'][^>]*>\s*<\/script>/i,
      "src",
      "module script",
    ),
    stylesheet = findAssetTag(
      html,
      /<link\b(?=[^>]*\brel=["']stylesheet["'])[^>]*>/i,
      "href",
      "stylesheet",
    ),
    readAsset = (assetPath) =>
      readFile(
        resolve(dirname(htmlPath), decodeURIComponent(assetPath)),
        "utf8",
      ),
    [js, css] = await Promise.all([
      readAsset(script.path),
      readAsset(stylesheet.path),
    ]),
    standalonePath = resolve(outputDirectory, "KryziBooks.html");

  await writeFile(
    standalonePath,
    createStandaloneHtml({ html, css, js }),
    "utf8",
  );
  console.log(`Standalone offline page written to ${standalonePath}`);
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  buildStandaloneFile().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
