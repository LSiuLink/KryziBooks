# TDD evidence: pixel-book experience

**Date:** 2026-12-03<br />
**Source:** User requested replacing the press-and-fan topic picker with a book design and adding pixel block art, cinematic Three.js depth, VFX, and SFX.<br />
**Scope:** `index.html`, `src/`, `tests/`, `package.json`, `pnpm-lock.yaml`, `vite.config.js`, `README.md`, and `STATUS.md`.

## Acceptance criteria

| Guarantee                                                                        | Test / verification                                                                                                                            | Result  |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Holding the open-book control does not open pages; one click opens them          | `holding the open-book control does not reveal the chapter pages`; `an explicit activation opens the book and reveals its pixel chapter index` | PASS    |
| Seven pixel-art chapters are reachable and can be opened by pointer and keyboard | chapter-entry tests; accessible index source contract                                                                                          | PASS    |
| Chapter preview, deep link, return navigation, and Coming soon are coherent      | focus preview; chapter URL; return/focus; Coming soon tests                                                                                    | PASS    |
| Audio starts disabled and only plays after user opt-in                           | sound state test; generated Web Audio source check                                                                                             | PASS    |
| Three.js is locally bundled with a CSS book fallback and reduced-motion path     | source contract tests and production build                                                                                                     | PASS    |
| Mobile portrait/landscape have explicit layout rules                             | CSS contract test; actual device render remains unverified                                                                                     | PARTIAL |

## RED

The first focused test run was executed before the book module existed:

```sh
node --test tests/book-experience.test.js
```

Result: **FAIL** — Node reported that `src/book.js` did not exist, the intended
missing implementation. After adding the module and experience markup, the
focused suite passed.

## GREEN

```sh
pnpm test
```

Result: **16/16 passed**. The tests cover the press-vs-click boundary, chapter
selection and route behavior, focus, Coming soon, sound preference, local module
loading, reduced-motion/fallback contracts and responsive CSS rules.

```sh
pnpm build
```

Result: **PASS** — Vite 8.4.1 generated `dist/book-experience/`; Three.js was
included in the local production bundle. The browser can use the static build;
Node/Vite are only required for development/build. A bundler warning noted that
the combined initial JavaScript chunk exceeded 500 kB, so Three.js is now loaded
as a separate deferred module after the first interface is ready.

```sh
node --test --experimental-test-coverage tests/*.test.js
```

Result: **16/16 passed**; Node reported **95.41% line coverage** across the
instrumented `src/book.js` and `src/pixel-art.js`. `src/scene.js` and browser
`src/main.js` are not executed by this DOM suite; full-application coverage and
the 80% target therefore remain unverified.

## Known verification limits

- Browser/phone rendering is not yet visually verified. This run did not confirm
  WebGL output, book mesh lighting, VFX, synthesized audio playback, real device
  layout, or touch targets. Source and DOM contract tests do not prove those.
- If WebGL creation fails, the CSS pixel-book fallback remains visible; this
  fallback path is covered by a source contract, not a real browser GPU failure.
- VFX is a light particle/pixel burst and ambient dust, not a production game
  engine pipeline. SFX are short synthesized tones and default to off.
- Chapter body content is still a placeholder; no backend, login, or APK was
  introduced.
