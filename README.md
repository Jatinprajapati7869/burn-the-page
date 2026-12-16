# Burn the Talk

**Burn a 20-minute talk into its chapters. Tap one and the video jumps there.**

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/), the OpenUI Buildathon by Thesys. This is a Manifest V3 Chrome extension. Open a TED talk and its transcript. Press Alt+Shift+B. The page burns. A chapter strip streams in under the player. OpenUI Lang comes from a live model, or from a local generator if you have no key. Tap a chapter and the real TED player seeks there and plays. Search lights up matching transcript lines. A clip button loops a grounded range. Times always come from the transcript. The extension never invents a timestamp.

![Burn the Talk demo](docs/demo.gif)

The GIF is the local TED-style fixture: fire dissolve, chapter chips, search for "power pose", seek, then loop. WebM: [docs/demo.webm](docs/demo.webm). Live TED recording: [docs/talk-demo.webm](docs/talk-demo.webm). Beat screenshots: [talk-1-ted.png](docs/talk-1-ted.png) through [talk-6-loop.png](docs/talk-6-loop.png).

Pipeline diagram from archify:

- [architecture.svg](docs/architecture.svg)
- [architecture.html](docs/architecture.html)
- [architecture.md](docs/architecture.md)

## Load unpacked in Chrome

Do this in order.

1. Run `npm install`.
2. Run `npm run build`.
3. Open `chrome://extensions`, turn on Developer mode, click Load unpacked, and pick `dist/`.
4. Open [Amy Cuddy on TED](https://www.ted.com/talks/amy_cuddy_your_body_language_may_shape_who_you_are) and click Read transcript.
5. Press Alt+Shift+B, or click the toolbar icon.

To stream chapters from a model, paste an OpenAI-compatible API key on the Options page. Mistral works. Base URL `https://api.mistral.ai/v1`, model `deepseek-v4-1-flash-1017`, reasoning effort `high`. Keys live in `chrome.storage.local`. Never commit them. See `.env.example`.

## What it does

The extension has these parts.

| Piece | Role |
| --- | --- |
| Burn | Canvas 2D dissolve of a page screenshot. 1.5s, cell size 7px, charcoal and embers. |
| Transcript extract | Reads TED `__NEXT_DATA__` cues (time in ms plus text). Falls back to timestamp buttons in the DOM. YouTube transcript nodes are a stretch path. |
| OpenUI generation | Streams `TalkStrip` Lang from the pasted key, or from the local generator. `@openuidev/react-lang` parses and renders it. |
| Chapter strip | Chips under the player. Hindi toggle and read-aloud are optional. Search highlights real lines. |
| Seek | Sets `video.currentTime` on the longest page video over 60s and calls `play()`. Also clicks a matching TED timestamp button when one exists. |
| Loop | `timeupdate` wraps the player between two transcript times. |
| Grounding | Every chapter time is snapped to the nearest real cue. Invented times are dropped. |

The old form-fill Easy Mode path is retired. Fill-engine source is still in `src/engine/` but it is not the product.

## Tests

Chrome 137 dropped `--load-extension` for headless Chrome. Playwright loads `dist/` in headed Chromium with a unique `userDataDir`.

```bash
npm test
```

The suite covers these cases.

- Timestamp parse, chapter grounding, search, and loop wrap logic.
- Local TED-style fixture: burn, chapters, search, seek, loop.
- Live TED Amy Cuddy page when the network allows it.
- Mock OpenAI SSE replay of TalkStrip Lang.
- Demo GIF from `tests/demo-record.spec.ts`.

Results live in [plan.md](plan.md).

## Skills in this repo

Copies are under `.cursor/skills/`. Licenses are in `THIRD_PARTY.md`. The copies are Matt Pocock skills, poteto pstack, and archify.

## License

MIT. See [LICENSE](LICENSE).
