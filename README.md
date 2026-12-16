# Burn the Talk

**Burn a 20-minute talk into its chapters. Tap one and the video jumps there.**

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/), the OpenUI Buildathon by Thesys. This is a Manifest V3 Chrome extension. Open a TED talk and its transcript. Press Alt+Shift+B. The page clutter burns. The player stays. A chapter panel rises in the right column. Search is ready at once. Chapters stream in as OpenUI Lang. Tap a chapter and the real TED player seeks there and plays. Search lights up matching transcript lines. A loop button repeats a grounded range. Times always come from the transcript. The extension never invents a timestamp.

![Burn the Talk demo](docs/demo.gif)

The GIF is the local TED-style fixture. WebM: [docs/demo.webm](docs/demo.webm). Live TED recording: [docs/talk-demo.webm](docs/talk-demo.webm). Beat screenshots: [talk-1-ted.png](docs/talk-1-ted.png) through [talk-6-loop.png](docs/talk-6-loop.png).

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
| Burn | Captures the cluttered page, hides header, transcript, ads, and below-the-fold, then dissolves the screenshot so the player is what remains. |
| Stage | Pins the talk player on the left. Puts the chapter panel in a right rail. Fits player, search, chapters, and loop in one 1280x800 view. |
| Transcript extract | Reads TED `__NEXT_DATA__` cues (time in ms plus text). Falls back to timestamp buttons in the DOM. YouTube transcript nodes are a stretch path. |
| OpenUI generation | Search and a loop chip render at once. Chapter lines stream into `TalkStrip` Lang. `@openuidev/react-lang` parses and renders them. |
| Chapter panel | Two-column chips. The active chip follows `currentTime`. Hindi toggle and read-aloud are optional. Search highlights real lines. |
| Seek | Skips a short preroll if it can, then sets `video.currentTime` on the longest page video over 60s and calls `play()`. Also clicks a matching TED timestamp button when one exists. |
| Loop | `timeupdate` wraps the player between two transcript times. |
| Grounding | Every chapter time is snapped to the nearest real cue. Invented times are dropped. |

The old form-fill Easy Mode path is retired. Fill-engine source is still in `src/engine/` but it is not the product.

## Tests

Chrome 137 dropped `--load-extension` for headless Chrome. Playwright loads `dist/` in headed Chromium with a unique `userDataDir`.

```bash
npm test
```

The suite covers these cases.

- Timestamp parse, chapter grounding, progressive Lang, search, and loop wrap logic.
- Local TED-style fixture: burn, clutter gone, chapters stream, search, seek, loop, active highlight.
- Live TED Amy Cuddy page when the network allows it.
- Mock OpenAI SSE replay of TalkStrip Lang.
- Demo GIF from `tests/demo-record.spec.ts`.

Results live in [plan.md](plan.md).

## Skills in this repo

Copies are under `.cursor/skills/`. Licenses are in `THIRD_PARTY.md`. The copies are Matt Pocock skills, poteto pstack, and archify.

## License

MIT. See [LICENSE](LICENSE).
