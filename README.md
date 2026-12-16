# Burn the Page

**Any awful web page, burned into the interface it should have been.**

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/), the OpenUI Buildathon by Thesys. This is a Manifest V3 Chrome extension. Press a hotkey and the live page chars into embers. An OpenUI Easy Mode panel then draws one question at a time. Values write back into the original form. OTP, captcha, and Submit stay on the page. The extension never submits.

![Burn the Page demo](docs/demo.gif)

Playwright recorded this GIF on `tests/fixtures/gov-utility.html`. The clip is the 1.5s fire dissolve, Easy Mode, ApplyFill, then the filled original page. A WebM of the same clip is [docs/demo.webm](docs/demo.webm). After that polish, Playwright filled Protean PAN and SRM IST, and Easy Mode mounted on both.

The pipeline diagram from archify is here:

- [architecture.svg](docs/architecture.svg)
- [architecture.html](docs/architecture.html)
- [architecture.md](docs/architecture.md)

## Load unpacked in Chrome

Do this in order.

1. Run `npm install`.
2. Run `npm run build`.
3. Open `chrome://extensions`, turn on Developer mode, click Load unpacked, and pick `dist/`.
4. Open a public form. Press Alt+Shift+B, or click the toolbar icon.

To stream Lang from a model, paste an OpenAI-compatible API key on the extension Options page. The service worker fetches the stream so the page origin does not hit CORS. With no key, a local generator emits the same OpenUI Lang. Keys live in `chrome.storage.local`. Never commit them. See `.env.example`.

Mistral works too. Set the base URL to `https://api.mistral.ai/v1`. `deepseek-v4-1-flash-1017` with reasoning effort `high` gave the best results in our live test. Leave reasoning effort blank for providers that do not support it.

## What it does

The extension has these parts.

| Piece | Role |
| --- | --- |
| Burn | Canvas 2D dissolve of a page screenshot (`chrome.tabs.captureVisibleTab`, html2canvas fallback). 1.5s, cell size 7px, charcoal and embers, `requestAnimationFrame`. |
| Content script | Isolated world. Injects `page-api.js`, then mounts Easy Mode after the burn. |
| Extractor | MAIN world. Walks fillable controls. Skips OTP, captcha, password, and hidden noise. |
| OpenUI generation | Streams Lang from the pasted key, or from the local generator. `@openuidev/react-lang` parses and renders it. |
| Overlay | One question per screen. Hindi and English labels. Read-aloud uses `hi-IN`, then `en-IN`. Progress and a fill handoff. |
| Fill engine | MAIN world. Native value setters, React `_valueTracker`, Select2 through jQuery. Never clicks Submit. |
| Unburn | Toggle hides Easy Mode so the filled original form is visible. |

## Tests

Chrome 137 dropped `--load-extension` for headless Chrome. Playwright loads `dist/` in headed Chromium with a unique `userDataDir`.

```bash
npm test
```

The suite covers these cases.

- Native fixture `tests/fixtures/gov-utility.html` and React fixture `tests/fixtures/react-admission.html`.
- Fill engine on Protean PAN, SRM IST, and DemoQA.
- Overlay smoke on PAN and SRM. Easy Mode mounts after the burn.
- Wizard, handoff, and unburn on the native fixture.
- Mock OpenAI SSE on `127.0.0.1:4180` that replays `tests/fixtures/recorded-stream.lang`.
- `tests/demo-record.spec.ts` writes `docs/demo.gif` and `docs/demo.webm`.

Pass or fail per form is in [plan.md](plan.md).

## Skills in this repo

Copies are under `.cursor/skills/`. Licenses are in `THIRD_PARTY.md`. The copies are Matt Pocock skills, poteto pstack, and archify.

## License

MIT. See [LICENSE](LICENSE).
