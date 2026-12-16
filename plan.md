# Burn the Page — plan

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/) (OpenUI Buildathon by Thesys). Ship by the evening of 19 Dec 2026 IST. Submissions close 21 Dec 2026, 1:29 PM IST.

**Hook:** Any awful web page, burned into the interface it should have been.

Architecture (archify): [SVG](docs/architecture.svg) · [HTML](docs/architecture.html) · [notes](docs/architecture.md)

Demo: [GIF](docs/demo.gif) · [WebM](docs/demo.webm)

## Goal

A Manifest V3 Chrome extension. Hotkey → ~1.5s fire/char dissolve of the live page → OpenUI Easy Mode streams in, one question per screen → fill engine writes values → stop before OTP, captcha, and Submit. Toggle unburns to the original filled page.

OpenUI does real work: Lang streams from a model (or the local generator); `@openuidev/react-lang` `Renderer` draws the panel; `@ApplyFill()` / form state drive the fill engine.

## Demo storyboard

1. Open a notoriously bad public form (PAN / college application).
2. Press `Alt+Shift+B`.
3. The actual page chars into embers (~1.5s).
4. Easy Mode streams in (large type, Hindi toggle, hi-IN/en-IN speak, progress).
5. One question at a time. ApplyFill writes the live fields. Handoff: “Filled N fields — please enter OTP and press Submit yourself.”
6. Original-page toggle shows the filled form for the camera.

## Done

- [x] Read Burn the Chat Wildcard rules and OpenUI Lang 1.0 / Renderer / `defineAction` docs (not memory).
- [x] Created Origin draft repo; spike merged to `main`.
- [x] Vendored Matt Pocock, pstack, and archify skills into `.cursor/skills/` (see `THIRD_PARTY.md`).
- [x] Fill engine extracts and fills 2–3 real public forms (Playwright, unpacked extension).
- [x] Honest per-form spike table in this file.
- [x] Canvas page burn (~1.5s), one-question overlay, Hindi + speech, unburn, model streaming, mock SSE, demo GIF.

## Spike + polish table

Go/no-go: **GO**. After polish: fill engine still passes on PAN, SRM, DemoQA. Overlay smoke passes on PAN and SRM (Easy Mode mounts after the burn). Full wizard + GIF recorded on the government fixture.

| Form | URL | Fill engine | Overlay after polish |
| --- | --- | --- | --- |
| Protean PAN | https://www.onlineservices.proteantech.in/paam/endUserRegisterContact.html | **pass** | **pass** (burn + Easy Mode progress visible) |
| SRM IST application | https://applications.srmist.edu.in/ | **pass** | **pass** (burn + Easy Mode progress visible) |
| DemoQA practice form | https://demoqa.com/automation-practice-form | **pass** | not re-run as overlay |
| Local native fixture | `tests/fixtures/gov-utility.html` | **pass** | **pass** (wizard, handoff, unburn, GIF) |
| Local React fixture | `tests/fixtures/react-admission.html` | **pass** | fill-only |

## Next

1. Record a second clip on live PAN if the judges want a named government URL on camera.
2. Finer burn (smaller cells / WebGL) if the pixel-char look feels too coarse on a 4K capture.
3. Hindi copy for every PAN/SRM label, not just the heuristic map.

## Cut

Login/OTP automation, auto-submit, multi-page wizards, Firefox, accounts, backend.

## Skills in use this run

**Installed** (see `THIRD_PARTY.md`): Matt Pocock set; pstack principles + TS/TDD/architect; archify + `archify-review`.

**Used while polishing:** pstack prove-it-works, sequence-verifiable-units, subtract-before-you-add; Matt Pocock tdd; archify diagram already on main.
