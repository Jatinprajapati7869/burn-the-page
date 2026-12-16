# Burn the Page — plan

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/) (OpenUI Buildathon by Thesys). Ship by the evening of 19 Dec 2026 IST. Submissions close 21 Dec 2026, 1:29 PM IST.

**Hook:** Any awful web page, burned into the interface it should have been.

Architecture diagram (archify): *not generated yet — waiting until the fill engine exists so the diagram is code-backed. See [docs/architecture.md](docs/architecture.md) once present.*

## Goal

A Manifest V3 Chrome extension. Hotkey → short burn animation → OpenUI Easy Mode panel streams in → user taps big controls → fill engine writes values into the live form → stop before OTP, captcha, and Submit.

OpenUI does real work: a model (or the local generator) emits OpenUI Lang; `@openuidev/react-lang` `Renderer` draws the panel; `onAction` / form state drive the fill engine.

## Demo storyboard

1. Open a notoriously bad public form (PAN / college application).
2. Press `Alt+Shift+B`.
3. The page chars; Easy Mode slides in (large type, Hindi toggle, speak).
4. Tap through name, date, dropdowns as big buttons.
5. The real fields underneath fill. Submit stays on the original page.

## Done

- [x] Read Burn the Chat Wildcard rules and OpenUI Lang 1.0 / Renderer / `defineAction` docs (not memory).
- [x] Created Origin draft repo and branch `cursor/burn-the-page-spike-8275`.
- [x] Vendored Matt Pocock, pstack, and archify skills into `.cursor/skills/` (see `THIRD_PARTY.md`).
- [ ] Fill engine extracts and fills 2–3 real public forms (Playwright, unpacked extension).
- [ ] Honest per-form spike table in this file.
- [ ] Hotkey + burn animation + OpenUI overlay + local generator + options API key.

## Next (sequence of verifiable units)

1. **Fill engine seam** — `extractPage` + `fillFields` behind `window.__BURN_THE_PAGE__`. Playwright on local fixtures, then live pages.
2. **Spike report** — PAN (Protean), SRM application, one JS-heavy public form. Go/no-go: 2 live forms must fill.
3. **Easy Mode overlay** — custom OpenUI library, shadow DOM, burn animation, never-submit Apply.
4. **Options + model adapter** — user-pasted key; local generator fallback.
5. **archify architecture diagram** linked from README and this file.

## Cut

Login/OTP automation, auto-submit, multi-page wizards, Firefox, accounts, backend.

## Spike candidates

| Form | URL | Why | Status |
| --- | --- | --- | --- |
| Protean PAN application | https://www.onlineservices.proteantech.in/paam/endUserRegisterContact.html | Indian gov, selects/radios/text, public, captcha we skip | not run |
| SRM online application | https://applications.srmist.edu.in/ | College admission, many fields, OTP/captcha we skip | not run |
| DemoQA practice form | https://demoqa.com/automation-practice-form | JS-heavy widgets (React-ish custom dropdowns/date) | not run |
| Local React admission fixture | `tests/fixtures/react-admission.html` | Controlled inputs; proves native setter; not a spike form | not run |

## Skills in use this run

Installed: see `THIRD_PARTY.md`. **Used while building:** pstack prove-it-works, sequence-verifiable-units, subtract-before-you-add, typescript-best-practices; Matt Pocock tdd + codebase-design; archify after the engine exists.
