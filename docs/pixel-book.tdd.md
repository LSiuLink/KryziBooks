# TDD evidence: pixel-book experience

**Date:** 2026-12-03<br />
**Source:** User requested restoring the splash, welcome, main-page graphics, and
book journey for Android file-viewer opening while retaining the pixel-book
chapter flow.<br />
**Scope:** `index.html`, `src/`, `tests/`, `scripts/`, `package.json`,
`vite.config.js`, `README.md`, and `STATUS.md`.

## Acceptance criteria

| Guarantee                                                                        | Test / verification                                                                                           | Result  |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------- |
| Splash, illustrated welcome, and welcome-to-cover transition remain available    | welcome markup contract; `the welcome journey leads to the book cover...`                                     | PASS    |
| Holding the open-book control does not open pages; one click opens them          | `holding the open-book control does not reveal the chapter pages`; `an explicit activation opens the book...` | PASS    |
| Seven pixel-art chapters are reachable and can be opened by pointer and keyboard | chapter-entry tests; accessible index source contract                                                         | PASS    |
| Chapter preview, deep link, return navigation, and Coming soon are coherent      | focus preview; chapter URL; return/focus; Coming soon tests                                                   | PASS    |
| Audio starts disabled and only plays after user opt-in                           | sound state test; generated Web Audio source check                                                            | PASS    |
| Three.js is locally bundled with a CSS book fallback and reduced-motion path     | source contract tests and production build                                                                    | PASS    |
| Android standalone file contains inline app assets and skips file/content WebGL  | `tests/offline-build.test.js`; generated `KryziBooks.html` asset-reference inspection                         | PASS    |
| Mobile portrait/landscape have explicit layout rules                             | CSS contract test; actual device render remains unverified                                                    | PARTIAL |

## RED

The first focused test run was executed before the book module existed:

```sh
node --test tests/book-experience.test.js
```

Result: **FAIL** — Node reported that `src/book.js` did not exist, the intended
missing implementation. After adding the module and experience markup, the
focused suite passed.

Restoration follow-up: the prior session reproduced missing splash/welcome
screens and the missing standalone builder before adding them. Final review
found that the welcome button retained focus after its screen was hidden.
The focused regression was run with:

```sh
node --test --test-name-pattern='the welcome journey' tests/book-experience.test.js
```

Result: **FAIL** — actual focus was `begin-journey`, expected `open-book`.
Checkpoint: `c852014 test: cover restored welcome journey and focus handoff`.
The minimal correction moves focus to the visible open-book control after
revealing the cover. GREEN: the same welcome regression passed in the full
19-test suite, and the focused journey check also passed during final review.

## GREEN

```sh
pnpm test
```

Result: **19/19 passed**. The tests cover the splash/welcome journey,
press-vs-click boundary, chapter selection and route behavior, focus, Coming
soon, sound preference, local module loading, reduced-motion/file-protocol
fallback contracts, responsive CSS rules, and standalone asset inlining.

```sh
pnpm build
```

Result: **PASS** — Vite 8.4.1 generated `dist/book-experience/`; Three.js was
included in the local production bundle. The browser can use the static build;
Node/Vite are only required for development/build. A bundler warning noted that
the combined initial JavaScript chunk exceeded 500 kB, so Three.js is now loaded
as a separate deferred module after the first interface is ready. The build also
generated `dist/book-experience/KryziBooks.html` with inline CSS and JavaScript;
the generated file has no external script or stylesheet tags or static module
imports. The initial app bundle is 13.28 kB; the deferred Three.js scene is
541.13 kB. File/content protocols skip that deferred import and use the CSS
fallback.

Local HTTP smoke check: `pnpm exec vite preview --host 127.0.0.1 --port 4173
--strictPort`, started by a temporary Node verification process and stopped
after requests. The index, application JavaScript, stylesheet, and standalone
HTML all returned **HTTP 200**. Standalone inspection found all five screen IDs,
one inline stylesheet, one inline module script, and no external script or
stylesheet tags or static imports. This checks delivery and packaging, not
rendering on Android.

```sh
node --test --experimental-test-coverage tests/*.test.js
```

Result: **19/19 passed**; Node reported **88.77% line coverage** across the
instrumented `scripts/build-offline-html.js`, `src/book.js`, and
`src/pixel-art.js`. `src/scene.js` and browser `src/main.js` are not executed by
this DOM suite; full-application coverage and browser interaction coverage
remain unverified.

## Known verification limits

- Browser/phone rendering is not yet visually verified. The in-app browser was
  unavailable in this run, so this run did not confirm WebGL output, book mesh
  lighting, VFX, synthesized audio playback, real device layout, Android
  `content://` behavior, or touch targets. Source and DOM contract tests do not
  prove those.
- If WebGL creation fails, the CSS pixel-book fallback remains visible; this
  fallback path is covered by a source contract, not a real browser GPU failure.
- VFX is a light particle/pixel burst and ambient dust, not a production game
  engine pipeline. SFX are short synthesized tones and default to off.
- Chapter body content is still a placeholder; no backend, login, or APK was
  introduced.
