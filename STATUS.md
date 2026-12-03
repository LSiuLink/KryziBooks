# KryziBooks status

## Current experience

The current direction is a cinematic pixel-art book, replacing the touch-led
topic fan. The first screen is an illustrated cover with one explicit open-book
action. The chapter index uses seven pixel-art icons; chapter pages remain
previews, and **Coming soon** does not navigate to a placeholder. Chapter
selection supports pointer and keyboard input. Sound is opt-in and synthesized
in-browser. Three.js is bundled locally and loaded separately; a CSS book cover
remains available when WebGL is unavailable.

See [`README.md`](README.md) for run/build instructions and
[`docs/pixel-book.tdd.md`](docs/pixel-book.tdd.md) for test evidence and known
verification gaps. The previous touch-fan implementation and its evidence are
historical; see [`docs/touch-fan-selection.tdd.md`](docs/touch-fan-selection.tdd.md).

## Verification

Latest local checks:

- `pnpm test`: 16/16 passed.
- `pnpm run format:check`: passed.
- `pnpm build`: passed. The initial app bundle is 12.81 kB; the deferred
  Three.js scene chunk is 541.13 kB and triggers Vite's vendor-size warning.
- `pnpm audit --audit-level=high`: no known vulnerabilities.
- `git diff --check`: passed.
- Node test coverage was 95.41% line coverage for the instrumented
  `src/book.js` and `src/pixel-art.js`; it does not establish coverage for
  `src/scene.js` or `src/main.js`.

Browser/device rendering—including WebGL, particles, synthesized sound,
responsive appearance, and touch targets—has not been visually verified.

## Scope and next steps

- Chapter text is placeholder content. No backend, login, or APK packaging is
  included.
- Run `pnpm test`, `pnpm run format:check`, `pnpm build`, and `git diff --check`
  after edits.
- When browser access is available, check portrait/landscape layouts, keyboard
  navigation, WebGL fallback, and opt-in audio on a real browser/device.
- Review the full diff and Git state before deciding whether to commit or push.
