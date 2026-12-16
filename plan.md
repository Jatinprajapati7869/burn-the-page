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

## Live model test (16 Dec 2026)

First live run with a real key, through Mistral at `https://api.mistral.ai/v1`. The key was set in `chrome.storage.local` at runtime and never written to disk.

Model timings below are from direct API calls with the extension's own system prompt, two runs each where noted. TTFT is time to first text.

| Model | Reasoning | PAN TTFT / total | Gov fixture TTFT / total | Lang parses | Notes |
| --- | --- | --- | --- | --- | --- |
| deepseek-v4-1-flash-1017 | high | 1.2 to 1.4s / 4.6 to 5.3s | 1.6 to 1.8s / 2.4 to 2.7s | yes | Correct field ids on every run. Thinking arrives as separate content parts and is dropped. |
| deepseek-v4-1-flash-1017 | off | 0.4 to 0.6s / 2.3 to 2.7s | 0.4s / 1.2 to 1.7s | yes | Fastest. Once invented ids for the two PAN selects before the prompt fix. |
| mistral-medium-latest | off | 0.5 to 0.9s / 9.8 to 10.3s | 0.6 to 0.8s / 3.4 to 3.8s | yes | In the extension, the PAN category question got the application type options, so category stayed empty. |
| mistral-small-latest | off | 1.5s / 6.8s | 0.6s / 2.3s | yes | Invented field ids on some runs. Same PAN category mix-up. DemoQA hobbies merged into one question. |
| mistral-large-latest | default (thinks) | none / 20s, stream ended in error | 37 to 57s / 39 to 60s | PAN no | Too slow. PAN fell back to the local generator after the 45s timeout. |

In the extension, DeepSeek V4.1 Flash with reasoning `high` on the PAN form: hotkey worked, burn played, Lang came from the model (console says `Lang source: model`), 10 questions, 10 fields filled, 0 submits. Same model on the local fixture filled 6 of 6 and on DemoQA filled 12, with 0 submits.

Fixes from the live test:

- Thinking parts from reasoning models were turned into `[object Object]` text in front of the Lang. They are skipped now, and `<think>` blocks are removed.
- `reasoning_effort` is an optional Options field, off by default. If a provider rejects it, the request is retried without it.
- The PAN cookie banner sits at z-index 2147483647 and covered the Easy Mode buttons. The overlay and burn canvas now use the browser top layer.
- Playwright's Chromium left the suggested Alt+Shift+B shortcut unset. The content script now also listens for Alt+Shift+B.
- Fields in hidden sections, like the PAN resume tab, were asked as questions. They are marked not visible and left out of Easy Mode. The fill engine still sees them.
- The prompt now says to copy field ids exactly.
- The overlay marks `data-lang-source` as `model`, `local`, or `local-fallback`.

## Next

1. Record a second clip on live PAN for a named government URL on camera.
2. Smaller burn cells or WebGL if the pixel-char look is too coarse on a 4K capture.
3. Hindi copy for PAN and SRM labels that the heuristic map misses.

## Cut

These are out of scope.

Login and OTP automation, auto-submit, multi-page wizards, Firefox, accounts, backend.

## Skills

Copies and licenses are in `THIRD_PARTY.md`. Matt Pocock set, pstack principles, and archify.
