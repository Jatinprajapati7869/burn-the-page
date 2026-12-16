# Architecture

Archify built this map from the overlay sources. Files:

- [architecture.html](architecture.html)
- [architecture.svg](architecture.svg)
- [architecture.candidate.json](architecture.candidate.json)

## Reader path

A burn follows this path.

1. You press Alt+Shift+B, or the toolbar icon.
2. The service worker sends `BURN` to the content script in the isolated world.
3. Content injects `page-api.js` into the MAIN world and `postMessage`s `TALK_EXTRACT`, `SEEK`, `LOOP`, and `STATUS`.
4. The extractor reads TED `__NEXT_DATA__` cues (or DOM timestamps). Each line has a real start time.
5. A screenshot of the cluttered page is captured. The live DOM is staged: header, transcript column, ads, and below-the-fold blocks are hidden. The talk player is pinned on the left. A right rail waits for the panel.
6. The burn canvas eats the screenshot. The staged player and empty rail show through the embers.
7. OpenUI generation starts as soon as extract returns. Search and a loop chip render immediately from the transcript. Chapter lines stream into `TalkStrip` Lang one by one. Times are snapped to real cues.
8. The overlay fills the right rail. `@Seek` and `@Loop` write the live `video`. The highlighted chapter follows `currentTime`.

The isolated world owns React, `chrome.storage`, and OpenUI. The MAIN world owns extract and seek so the page player sees the writes.
