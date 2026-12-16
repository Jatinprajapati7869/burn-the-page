# Architecture

Generated with the vendored [archify](https://github.com/tt-a1i/archify) skill from repository sources at `c7795b7403a79b4ba03320a91510ed99731d29ca`.

- Interactive: [architecture.html](architecture.html)
- README image: [architecture.svg](architecture.svg)
- Candidate: [architecture.candidate.json](architecture.candidate.json)

## Reader path

1. **Person** presses Alt+Shift+B (or the toolbar icon).
2. **Service worker** sends `BURN` to the **content script** (isolated world).
3. Content injects **page-api.js** into the **MAIN world** and `postMessage`s `EXTRACT` / `FILL`.
4. **Extractor** walks fillable controls, blocks OTP/captcha/submit, returns selectors.
5. **OpenUI generation** emits Easy Mode Lang (local generator, or a user-pasted key).
6. **Renderer overlay** streams that Lang through `@openuidev/react-lang` `Renderer` in a shadow host.
7. `@ApplyFill()` sends values back through content → page API → **fill engine**.
8. Fill writes native `input`/`change` (and jQuery Select2 when present) into the **live page form**. OTP, captcha, and Submit stay on the original page.

Isolated world owns React, chrome.storage, and OpenUI. MAIN world owns extract/fill so React `_valueTracker` and page jQuery see the writes.
