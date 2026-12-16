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

A Manifest V3 Chrome extension. Open a TED talk and its transcript. Alt+Shift+B burns the page. OpenUI streams a chapter strip under the player. Tap a chapter to seek the real player. Search highlights transcript lines. A clip loops a grounded range. Never invent timestamps. Never submit forms. Form-fill Easy Mode is not the product.

OpenUI does real work. The model (or the local generator) emits `TalkStrip` Lang. `@openuidev/react-lang` `Renderer` draws the chips. `@Seek` and `@Loop` drive the live player.

## Demo storyboard

The camera path is this sequence.

1. Open [Amy Cuddy, Your body language may shape who you are](https://www.ted.com/talks/amy_cuddy_your_body_language_may_shape_who_you_are) (~21 min) and click Read transcript.
2. Press Alt+Shift+B.
3. The page chars into embers for 1.5s.
4. A chapter strip streams in under the player. Example: The handshake at Number 10 (01:12), plus a search box.
5. Type `power pose`. Matching lines light up.
6. Tap a chapter. The TED player currentTime is within 2s of that cue and playing.
7. Tap Clip 01:15 to 03:12. The player loops that range.

## Spec notes (re-read 16 Dec 2026)

Burn the Chat Wildcard: live demo, OpenUI as the UI or inference format, judged on originality, real demo, audience reaction. A ~1 minute video of the real thing. React renderer is allowed on Wildcard.

OpenUI Lang 1.0: `defineComponent`, `defineAction`, `createLibrary`, `<Renderer onAction />`. Custom actions such as `@Seek` and `@Loop` are handled in `onAction`. One action needs no wrapper.

TED: talk player is a same-origin `video` with a blob source, duration ~1246s. An ad video (~15s) can sit beside it. Pick the video with duration over 60s. Native `currentTime = 75; play()` seeks and plays. Transcript lives in `__NEXT_DATA__.props.pageProps.transcriptData.translation.paragraphs[].cues[]` (`time` in ms, `text`). After Read transcript, timestamp `button`s such as 01:15 and 03:12 exist. Cue 01:15 in the UI is the Number 10 handshake paragraph (71.989s in the JSON).

## Proven (this pivot, run on 16 Dec 2026)

`npm test`: 18 passed, 6 skipped, 0 failed. Typecheck clean.

Skipped tests are retired PAN / Easy Mode live pages, not this product.

Unit coverage in `tests/talk.spec.ts`: timestamp parse, TED `__NEXT_DATA__` extract, chapter grounding (every chapter time maps to a real cue), search for "power pose", loop wrap, `applySeek`.

Fixture E2E in `tests/talk-overlay.spec.ts`: burn, chapters, search highlight, seek, loop.

Live TED E2E in `tests/ted-e2e.spec.ts` on the real Amy Cuddy page. Measured:

- Seek: `seekSec=71.989`, `currentTime=71.989`, `delta=0`, `paused=false`, `duration=1246.066911111111`
- Loop: `start=75.338`, `end=192.066`, `afterWrap=75.338`

Those times are real transcript cues (01:12 and 01:15 to 03:12), not invented.

Lang source in this environment: local generator. No `MISTRAL_API_KEY` was present. The live stream path is the same as before. Paste a key on Options to hit DeepSeek V4.1 Flash at `https://api.mistral.ai/v1`.

## Done

- [x] Pivot product, README, and plan off form-fill Easy Mode.
- [x] Transcript parse from TED `__NEXT_DATA__` and DOM timestamps.
- [x] Chapter grounding, search, seek, loop.
- [x] OpenUI `TalkStrip` library, local generator, live stream path.
- [x] Overlay under the player. Hindi toggle and read-aloud kept.
- [x] Unit tests plus fixture E2E plus live TED E2E with measured numbers.

## Left

1. YouTube watch pages: transcript panel plus the html5 video. Stretch only. A parser stub exists in `src/talk/parse.ts`.
2. A second recorded clip on live TED if judges want the named URL on camera (Playwright `docs/talk-demo.webm` is the current recording).
3. Finer burn cells if the 4K capture looks coarse.
4. Live model smoke against DeepSeek V4.1 Flash once a Mistral key is on the Options page.

## Risks

- TED cookie banners and preroll ads. Seek targets the long video (duration over 60s), not the 15s ad. TED chrome can still paint an ad overlay on top of the talk.
- Transcript panel starts closed. The demo clicks Read transcript first. Extract still works from `__NEXT_DATA__` without the panel.
- No MISTRAL_API_KEY in this environment. Live model stream is untested here. Tests use the mock SSE and the local generator.
- Related-talk duration badges look like timestamps. Extract ignores `/talks/` links that are not cue buttons.
- TED's custom time label can lag the native `video.currentTime` we write. The E2E asserts the media element, not the painted label.

## Cut

Form-fill Easy Mode as the product, PAN autofill demos, login automation, auto-submit, Firefox.

## Skills

Copies and licenses are in `THIRD_PARTY.md`. Matt Pocock set, pstack principles, and archify.
