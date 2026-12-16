# Architecture

Archify built this map from the overlay sources. Files:

- [architecture.html](architecture.html)
- [architecture.svg](architecture.svg)
- [architecture.candidate.json](architecture.candidate.json)

## Reader path

A burn follows this path.

1. You press Alt+Shift+B, or the toolbar icon.
2. The service worker sends `BURN` to the content script in the isolated world.
3. Content injects `page-api.js` into the MAIN world and `postMessage`s `EXTRACT` and `FILL`.
4. The extractor walks fillable controls, blocks OTP, captcha, and submit, and returns selectors.
5. OpenUI generation emits Easy Mode Lang from the local generator or from a key you pasted.
6. The overlay streams that Lang through `@openuidev/react-lang` `Renderer` in a shadow host.
7. `@ApplyFill()` sends values back through the content script, the page API, and the fill engine.
8. Fill writes native `input` and `change` events into the live form. When the page has Select2, fill also uses jQuery. OTP, captcha, and Submit stay on the original page.

The isolated world owns React, `chrome.storage`, and OpenUI. The MAIN world owns extract and fill so React `_valueTracker` and page jQuery see the writes.
