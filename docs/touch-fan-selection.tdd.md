# TDD evidence: touch-led topic fan

> Historical evidence for the superseded touch-fan interaction. The current
> book experience is documented in [`pixel-book.tdd.md`](pixel-book.tdd.md).

**Date:** 2026-12-02
**Source:** User request to replace carousel selection with a touch-anchored fan: touch the welcome screen, drag toward a highlighted topic, and release to choose.
**Scope:** `index.html`, `tests/app-flow.test.js`, `README.md`, `STATUS.md`, and
the current TDD evidence documents.

## Journeys and guarantees

| Journey / guarantee                                                                                | Test coverage                                                                                                                                                                                                                 | Result |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Touching the welcome screen opens “Bạn muốn gì?” at a safe nearby anchor without selecting a topic | `a touch anywhere opens the topic fan at a screen-safe anchor`; `a neutral touch opens the fan without accidentally choosing a topic`                                                                                         | PASS   |
| The seven topic cards fan around the anchor and remain within their calculated stage bounds        | `the topic cards fan evenly around the touch anchor`; `drag selection keeps all radial cards inside the stage bounds`; `reanchoring at the opposite screen edge keeps every card inside the stage`; responsive geometry tests | PASS   |
| Dragging to a card highlights and opens it; release outside a card leaves the fan open             | `dragging over a topic highlights it and release opens that topic`; `pointerup coordinates can select a card even when no pointermove was delivered`; `releasing away from all cards leaves the fan open`                     | PASS   |
| Only the initiating pointer can alter or commit the gesture; cancellation never routes             | pointer-ownership test and `fan gesture cancels safely on ...` tests                                                                                                                                                          | PASS   |
| Keyboard and accessible alternatives remain usable                                                 | hub Enter/Space tests, screen-reader click test, `all radial cards are keyboard reachable and activate the focused topic`, selected-topic shortcut                                                                            | PASS   |
| Coming soon and route boundaries are preserved                                                     | Coming soon release test, chapter/back test, topic-input/splash-input test, return-anchor test                                                                                                                                | PASS   |
| A browser-synthesized click after release cannot create another route                              | `a completed drag creates one route and its synthesized click cannot reopen`                                                                                                                                                  | PASS   |

## RED

Ran the four initial behavior tests against the old carousel implementation:

```sh
node --test --test-name-pattern='touch anywhere|dragging over a topic|radial cards|accessible fan' tests/app-flow.test.js
```

Result: **0/4 passed, 4/4 failed**. Failures showed that the old welcome remained unchanged on a background touch, no fan highlight/anchor geometry existed, and keyboard activation did not expose a fan. This was the expected behavioral RED.

## GREEN

```sh
node --test tests/*.test.js
```

Result after implementation and regression-test updates: **35/35 passed**.

The application now opens the topic fan synchronously at the initiating pointer, clamps its origin to keep cards on-stage, disables the unfold animation during pointer interaction, highlights the nearest card under the owned pointer, and opens the highlighted topic on release. Neutral and out-of-fan releases leave the fan open. Pointer cancellation, blur, document hiding, and resize cancel the active gesture. Keyboard focus on a card updates the selected topic and live announcement.

## Coverage and limits

- Tests run under Node `node:test` and `happy-dom`; the browser layout engine, actual touch hardware, pointer capture behavior, and visual clipping are not proven by these DOM tests.
- The responsive tests exercise narrow portrait, short landscape, and a short stage using explicit dimensions; they do not substitute for screenshot verification at device pixel sizes.
- `node --test --experimental-test-coverage tests/*.test.js` passed and reported
  100% for its instrumented JavaScript scope; the inline script in `index.html`
  is not instrumented by that command, so an 80% application-coverage target
  remains unverified.
- The legacy vertical-deck evidence remains in `docs/diagonal-card-deck.tdd.md` as historical context; that interaction is superseded.
