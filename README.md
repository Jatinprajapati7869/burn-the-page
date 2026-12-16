# Burn the Page

**Any awful web page, burned into the interface it should have been.**

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/) (OpenUI Buildathon by Thesys). A Manifest V3 Chrome extension: hotkey → short burn-away → an OpenUI Easy Mode panel (big buttons, large type, optional Hindi + read-aloud) → values write back into the live form. We always stop before OTP, captcha, and Submit. We never submit.

![Demo GIF placeholder](docs/demo.gif)

*Placeholder. Record Alt+Shift+B on a public form: burn veil, Easy Mode streaming in, Apply filling the page underneath.*

Architecture (archify): [diagram](docs/architecture.svg) · [interactive](docs/architecture.html) · [notes](docs/architecture.md)

## Load unpacked (Chrome)

1. `npm install && npm run build`
2. Chrome → `chrome://extensions` → Developer mode → **Load unpacked** → select `dist/`
3. Open a public form. Press **Alt+Shift+B** (or click the toolbar icon).
4. Optional: extension **Options** to paste your own model API key. With no key, Easy Mode uses the local OpenUI Lang generator. Keys stay in `chrome.storage.local`. Never commit them. See `.env.example`.

## What it does

| Piece | Role |
| --- | --- |
| Content script | Isolated world. Injects the page API, plays the burn veil, mounts the overlay. |
| Extractor | MAIN world. Walks fillable controls; skips OTP, captcha, password, hidden noise. |
| OpenUI generation | Local Lang generator, or a user-pasted OpenAI-compatible key. Official `@openuidev/react-lang` parser. |
| Renderer overlay | Shadow DOM Easy Mode: `Renderer` + custom library (`EasyPage`, `@ApplyFill()`, `@Dismiss()`). |
| Fill engine | MAIN world. Native value setters, React `_valueTracker`, Select2/`jQuery.val().trigger("change")`. Never clicks Submit. |

## Tests

Playwright loads the unpacked `dist/` extension (headed Chromium — Chrome 137+ dropped `--load-extension`).

```bash
npm test
```

- Local fixtures: native government-style form + React-controlled admission form.
- Live spike: Protean PAN, SRM IST application, DemoQA practice form.
- Demo path: burn → Easy Mode → ApplyFill → live DOM changed, Submit count stays 0.

Honest per-form results live in [plan.md](plan.md).

## Skills vendored here

Copies under `.cursor/skills/` (licenses in `THIRD_PARTY.md`): Matt Pocock skills, poteto pstack, archify.

## License

MIT. See [LICENSE](LICENSE).
