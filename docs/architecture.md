# Architecture

Archify built this map from the overlay sources. Files:

- [architecture.html](architecture.html)
- [architecture.svg](architecture.svg)
- [architecture.candidate.json](architecture.candidate.json)

## Reader path

A burn follows this path.

1. You press Alt+Shift+B, or the toolbar icon.
2. The service worker sends `BURN` to the content script in the isolated world.
3. Content injects `page-api.js` into the MAIN world and `postMessage`s `TALK_EXTRACT`, `SEEK`, and `LOOP`.
4. The extractor reads TED `__NEXT_DATA__` cues (or DOM timestamps). Each line has a real start time.
5. OpenUI generation emits `TalkStrip` Lang from the local generator or from a key you pasted.
6. The overlay streams that Lang through `@openuidev/react-lang` `Renderer` under the player.
7. `@Seek(startSec)` and `@Loop(startSec, endSec)` write into the live `video` element. Chapter times are snapped to transcript cues first.

The isolated world owns React, `chrome.storage`, and OpenUI. The MAIN world owns extract and seek so the page player sees the writes.
