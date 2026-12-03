# KryziBooks status

## Current experience

The current direction is a cinematic pixel-art book, replacing the touch-led
topic fan. The flow is splash → illustrated welcome → book cover → chapter
index → chapter preview. The cover has one explicit open-book action. The
chapter index uses seven pixel-art icons; chapter pages remain previews, and
**Coming soon** does not navigate to a placeholder. Chapter selection supports
pointer and keyboard input. Sound is opt-in and synthesized in-browser. Three.js
is bundled locally and loaded separately; a CSS book cover remains available
when WebGL is unavailable. The build also creates a self-contained
`dist/book-experience/KryziBooks.html` for Android file/content viewers; those
protocols skip the deferred Three.js scene.

See [`README.md`](README.md) for run/build instructions and
[`docs/pixel-book.tdd.md`](docs/pixel-book.tdd.md) for test evidence and known
verification gaps. The previous touch-fan implementation and its evidence are
historical; see [`docs/touch-fan-selection.tdd.md`](docs/touch-fan-selection.tdd.md).

## Verification

Latest local checks:

- `pnpm test`: 19/19 passed.
- `pnpm run format:check`: passed.
- `pnpm build`: passed. The standalone `KryziBooks.html` was generated with
  inline CSS/JavaScript and no external script or stylesheet tags. The initial app bundle
  is 13.28 kB; the deferred
  Three.js scene chunk is 541.13 kB and triggers Vite's vendor-size warning.
- `pnpm audit --audit-level=high`: no known vulnerabilities.
- `git diff --check`: passed.
- Local HTTP preview: the app, JavaScript, stylesheet, and standalone HTML all
  returned HTTP 200. The generated standalone file is 44,844 bytes and contains
  all five screens with no static module imports.
- Node test coverage was 88.77% line coverage across the instrumented test
  sources, including the offline builder; it does not establish browser coverage
  for `src/scene.js` or `src/main.js`.
- Code, JavaScript, and security reviews completed with no remaining blockers.
  The welcome action now transfers keyboard focus to the visible book control;
  its regression test was observed failing before the correction and passing
  afterward.

Browser/device rendering—including WebGL, particles, synthesized sound,
responsive appearance, and touch targets—has not been visually verified.

## Scope and next steps

- Chapter text is placeholder content. No backend, login, or APK packaging is
  included.
- The generated standalone HTML is ignored with the rest of `dist/`; copy
  `dist/book-experience/KryziBooks.html` to Android after each build.
- Run `pnpm test`, `pnpm run format:check`, `pnpm build`, and `git diff --check`
  after edits.
- When browser access is available, check portrait/landscape layouts, keyboard
  navigation, WebGL fallback, and opt-in audio on a real browser/device.
- Review the full diff and Git state before deciding whether to commit or push.
