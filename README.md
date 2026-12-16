# Burn the Page

**Any awful web page, burned into the interface it should have been.**

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/) (OpenUI Buildathon by Thesys). A Manifest V3 Chrome extension: hotkey → the live page chars into embers → an OpenUI Easy Mode panel streams in, one big question at a time → values write back into the form. OTP, captcha, and Submit stay yours. We never submit.

![Burn the Page demo](docs/demo.gif)

Recorded with Playwright on the government-style fixture: fire dissolve, one-question Easy Mode, ApplyFill, then the original page unburned and filled. WebM: [docs/demo.webm](docs/demo.webm). Protean PAN and SRM were live-checked after this polish (overlay mounts; fill engine still writes).

Architecture (archify): [diagram](docs/architecture.svg) · [interactive](docs/architecture.html) · [notes](docs/architecture.md)

## Load unpacked (Chrome)

1. `npm install && npm run build`
2. Chrome → `chrome://extensions` → Developer mode → **Load unpacked** → select `dist/`
3. Open a public form. Press **Alt+Shift+B** (or click the toolbar icon).
4. Optional: extension **Options** to paste your own OpenAI-compatible API key. Easy Mode then **streams** OpenUI Lang from the model. With no key, a local generator streams the same Lang. Keys stay in `chrome.storage.local`. Never commit them. See `.env.example`.

## What it does

| Piece | Role |
| --- | --- |
| Burn | ~1.5s 60fps canvas dissolve of the actual page (screenshot or html2canvas), charcoal + embers. |
| Content script | Isolated world. Injects the page API, mounts Easy Mode after the burn. |
| Extractor | MAIN world. Walks fillable controls; skips OTP, captcha, password, hidden noise. |
| OpenUI generation | Streams Lang from a user-pasted key (service worker fetch) or the local generator. Official `@openuidev/react-lang` parser/Renderer. |
| Renderer overlay | One question per screen, Hindi/English labels, hi-IN then en-IN read-aloud, progress, handoff. |
| Fill engine | MAIN world. Native setters, React `_valueTracker`, Select2/`jQuery`. Never clicks Submit. |
| Unburn | Toggle hides Easy Mode so the video can show the original form, now filled. |

## Tests

Playwright loads the unpacked `dist/` extension (headed Chromium — Chrome 137+ dropped `--load-extension`).

```bash
npm test
```

- Local fixtures: native government-style form + React-controlled admission form.
- Live spike: Protean PAN, SRM IST application, DemoQA practice form (fill engine).
- Live overlay smoke: PAN and SRM Easy Mode after the burn.
- Demo path: burn canvas → wizard → ApplyFill → handoff → unburn.
- Mock SSE: recorded OpenUI Lang stream without a real key.
- Demo GIF: `tests/demo-record.spec.ts` writes `docs/demo.gif` and `docs/demo.webm`.

Honest per-form results live in [plan.md](plan.md).

## Skills vendored here

Copies under `.cursor/skills/` (licenses in `THIRD_PARTY.md`): Matt Pocock skills, poteto pstack, archify.

## License

MIT. See [LICENSE](LICENSE).
