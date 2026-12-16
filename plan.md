# Burn the Talk plan

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/), the OpenUI Buildathon by Thesys. Ship by the evening of 19 Dec 2026 IST. Submissions close 21 Dec 2026, 1:29 PM IST.

Burn a 20-minute talk into its chapters. Tap one and the video jumps there.

Architecture from archify:

- [architecture.svg](docs/architecture.svg)
- [architecture.html](docs/architecture.html)
- [architecture.md](docs/architecture.md)

Demo:

- [docs/demo.gif](docs/demo.gif) (local TED-style fixture)
- [docs/demo.webm](docs/demo.webm)
- [docs/talk-demo.webm](docs/talk-demo.webm) (live TED Amy Cuddy Playwright recording)

Beat screenshots: [talk-1-ted.png](docs/talk-1-ted.png) through [talk-6-loop.png](docs/talk-6-loop.png).

## Goal

A Manifest V3 Chrome extension. Open a TED talk and its transcript. Alt+Shift+B burns the clutter. The player stays. OpenUI streams a chapter panel in the right column. Search is ready at once. Tap a chapter to seek the real player. The active chip follows playback. A clip loops a grounded range. Never invent timestamps. Never submit forms. Form-fill Easy Mode is not the product.

OpenUI does real work. Search and a loop chip render from the transcript immediately. Chapter lines stream into `TalkStrip` Lang. `@openuidev/react-lang` `Renderer` draws the chips. `@Seek` and `@Loop` drive the live player.

## Demo storyboard

The camera path is this sequence.

1. Open [Amy Cuddy, Your body language may shape who you are](https://www.ted.com/talks/amy_cuddy_your_body_language_may_shape_who_you_are) (~21 min) and click Read transcript.
2. Press Alt+Shift+B.
3. Header, transcript column, ads, and below-the-fold char into embers. The player remains.
4. A chapter panel fills the right column. Search is there at once. Chapters stream in one by one.
5. Type `power pose`. Matching lines light up.
6. Tap a chapter. The TED player currentTime is within 2s of that cue and playing. The tapped chip is current, then the highlight follows playback.
7. Tap the loop chip. The player loops that range. The highlight follows the wrap.

The whole of player, search, chapters, and loop fits in one 1280x800 viewport.

## Spec notes (re-read 16 Dec 2026)

Burn the Chat Wildcard: live demo, OpenUI as the UI or inference format, judged on originality, real demo, audience reaction. A ~1 minute video of the real thing. React renderer is allowed on Wildcard.

OpenUI Lang 1.0: `defineComponent`, `defineAction`, `createLibrary`, `<Renderer onAction />`. Custom actions such as `@Seek` and `@Loop` are handled in `onAction`. One action needs no wrapper.

TED: talk player is a same-origin `video` with a blob source, duration ~1246s. An ad video (~15s) can sit beside it. Pick the video with duration over 60s. Native `currentTime = 75; play()` seeks and plays. Transcript lives in `__NEXT_DATA__.props.pageProps.transcriptData.translation.paragraphs[].cues[]` (`time` in ms, `text`). After Read transcript, timestamp `button`s such as 01:15 and 03:12 exist. Cue 01:15 in the UI is the Number 10 handshake paragraph (71.989s in the JSON).

## Proven

This environment had no Mistral or OpenAI key, so the live TED run used the local transcript-backed generator. Streaming and layout are the same path the model uses: an instant TalkStrip with search, skeleton rows while chapters stream, and a loop chip only after a real clip line arrives. `npx tsc --noEmit` is clean. `npm test`: 23 passed, 6 skipped (retired PAN live cases).

Live TED Amy Cuddy, 1280x800, local generator (`data-lang-source=local`):

- First chapter: 14007ms from hotkey (36ms after overlay mount). Stream done: 15319ms from hotkey (1602ms after mount). The extra wait is the TED bumper (about 11s of talk time) before the burn captures.
- Seek to the Number 10 handshake chapter: seekSec 71.989, currentTime 71.989, delta 0s, playing.
- Loop 75.338 to 192.066. Wrap set currentTime to end + 0.2s; player returned to 75.338. Active chip followed currentTime (71.989, the 01:12 chapter that contains 01:15).
- Chapters sort by startSec even if the model emits a later chapter first. Vague or clipped titles are tightened from the grounded cue. Times are never invented.

Fixture overlay test also checks first-chapter-ms, stream-ms, seek within 2s, loop wrap, active highlight, skeleton while empty, and no loop button until a clip exists.

Live model on another box (DeepSeek V4.1 Flash `deepseek-v4-1-flash-1017`, high): 12 real titles streamed one by one, seek delta 0.33s, loop wrap, highlight follows playback, 21 passed 6 skipped. That was commit `d83381c`.

## Done

- [x] Pivot product, README, and plan off form-fill Easy Mode.
- [x] Transcript parse, grounding (`ground-lang.ts`), search, seek, loop.
- [x] Real chapter titles from the model prompt. Two-column panel. Search hits under the search box.
- [x] Burn consumes header, transcript, ads, and below-the-fold. Player stays. Panel sits in the right rail.
- [x] Instant search shell. Chapters stream in one by one.
- [x] Active highlight follows `currentTime`. Short preroll videos are skipped when possible.

## Left

1. YouTube watch pages: transcript panel plus the html5 video. Stretch only.
2. Live DeepSeek V4.1 Flash in this environment if a Mistral key is later pasted on Options.
3. TED can still paint an ad overlay for a moment before skip lands.

## Risks

- TED cookie banners and preroll ads. Seek targets the long video. `skipPreroll` clicks Skip ad, ends short videos, and hides known ad iframes. The painted TED clock can still lag native `currentTime`.
- Transcript panel starts closed. The demo clicks Read transcript first so the burn has clutter to eat. Extract still works from `__NEXT_DATA__` without the panel.
- High reasoning effort delays the first model token. The search shell is on screen during that wait. Chapters then stream in.
- Related-talk duration badges look like timestamps. Extract ignores `/talks/` links that are not cue buttons.

## Cut

Form-fill Easy Mode as the product, PAN autofill demos, login automation, auto-submit, Firefox.

## Skills

Copies and licenses are in `THIRD_PARTY.md`. Matt Pocock set, pstack principles, and archify.
