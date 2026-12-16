# Burn the Page plan

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/), the OpenUI Buildathon by Thesys. Ship by the evening of 19 Dec 2026 IST. Submissions close 21 Dec 2026, 1:29 PM IST.

Any awful web page, burned into the interface it should have been.

Architecture from archify:

- [architecture.svg](docs/architecture.svg)
- [architecture.html](docs/architecture.html)
- [architecture.md](docs/architecture.md)

Demo:

- [docs/demo.gif](docs/demo.gif)
- [docs/demo.webm](docs/demo.webm)

## Goal

A Manifest V3 Chrome extension. Hotkey starts a 1.5s fire dissolve of the live page. OpenUI Easy Mode then draws one question per screen. The fill engine writes values. It stops before OTP, captcha, and Submit. Unburn shows the original filled page.

OpenUI does real work. Lang streams from a model or from the local generator. `@openuidev/react-lang` `Renderer` draws the panel. `@ApplyFill()` and form state drive the fill engine.

## Demo storyboard

The camera path is this sequence.

1. Open a public form such as Protean PAN or the SRM IST application.
2. Press `Alt+Shift+B`.
3. The actual page chars into embers for 1.5s.
4. Easy Mode appears with large type, a Hindi toggle, `hi-IN` then `en-IN` speech, and a progress mark.
5. One question at a time. ApplyFill writes the live fields. Handoff text is "Filled N fields. Enter OTP and press Submit yourself."
6. Unburn shows the filled form.

## Done

- [x] Read Burn the Chat Wildcard rules and the OpenUI Lang 1.0, Renderer, and `defineAction` docs from the source, not from memory.
- [x] Created the Origin draft repo. Merged the spike to `main`.
- [x] Vendored Matt Pocock, pstack, and archify skills into `.cursor/skills/` (see `THIRD_PARTY.md`).
- [x] Fill engine extracts and fills three public forms. Playwright loads the unpacked extension.
- [x] Per-form results table in this file.
- [x] Canvas page burn (1.5s), one-question overlay, Hindi and speech, unburn, model stream, mock SSE, demo GIF.

## Spike and polish table

The spike is GO. After polish, the fill engine passes on PAN, SRM, and DemoQA. Overlay smoke passes on PAN and SRM (Easy Mode mounts after the burn). Full wizard and GIF are on the government fixture.

| Form | URL | Fill engine | Overlay after polish |
| --- | --- | --- | --- |
| Protean PAN | https://www.onlineservices.proteantech.in/paam/endUserRegisterContact.html | pass | pass (burn and Easy Mode progress visible) |
| SRM IST application | https://applications.srmist.edu.in/ | pass | pass (burn and Easy Mode progress visible) |
| DemoQA practice form | https://demoqa.com/automation-practice-form | pass | not re-run as overlay |
| Local native fixture | `tests/fixtures/gov-utility.html` | pass | pass (wizard, handoff, unburn, GIF) |
| Local React fixture | `tests/fixtures/react-admission.html` | pass | fill-only |

## Next

1. Record a second clip on live PAN for a named government URL on camera.
2. Smaller burn cells or WebGL if the pixel-char look is too coarse on a 4K capture.
3. Hindi copy for PAN and SRM labels that the heuristic map misses.

## Cut

These are out of scope.

Login and OTP automation, auto-submit, multi-page wizards, Firefox, accounts, backend.

## Skills

Copies and licenses are in `THIRD_PARTY.md`. Matt Pocock set, pstack principles, and archify.
