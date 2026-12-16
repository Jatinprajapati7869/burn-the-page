# Burn the Page — plan

Wildcard entry for [Burn the Chat](https://www.burnthechat.com/) (OpenUI Buildathon by Thesys). Ship by the evening of 19 Dec 2026 IST. Submissions close 21 Dec 2026, 1:29 PM IST.

**Hook:** Any awful web page, burned into the interface it should have been.

Architecture (archify): [SVG](docs/architecture.svg) · [HTML](docs/architecture.html) · [notes](docs/architecture.md)

## Goal

A Manifest V3 Chrome extension. Hotkey → short burn animation → OpenUI Easy Mode panel streams in → user taps big controls → fill engine writes values into the live form → stop before OTP, captcha, and Submit.

OpenUI does real work: a model (or the local generator) emits OpenUI Lang; `@openuidev/react-lang` `Renderer` draws the panel; `@ApplyFill()` / form state drive the fill engine.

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
- [x] Fill engine extracts and fills 2–3 real public forms (Playwright, unpacked extension).
- [x] Honest per-form spike table in this file.
- [x] Hotkey + burn animation + OpenUI overlay + local generator + options API key.
- [x] archify architecture diagram linked from README and this file.

## Spike table (P1)

Go/no-go: **GO** — three live public forms filled without submitting. Site `checkValidity()` accepted the filled controls we targeted.

| Form | URL | Result | Notes |
| --- | --- | --- | --- |
| Protean PAN | https://www.onlineservices.proteantech.in/paam/endUserRegisterContact.html | **pass** | First/last name, email, category Select2 (`P`), citizen checkbox. Captcha left empty. Native `<select>` is `aria-hidden`; extract no longer skips those; fill uses `jQuery.val().trigger("change")` when jQuery is present. |
| SRM IST application | https://applications.srmist.edu.in/ | **pass** | Name, email, mobile filled. Captcha blocked. OTP is a separate control and stayed empty. Did not submit. |
| DemoQA practice form | https://demoqa.com/automation-practice-form | **pass** | First/last name, email, mobile. Submit trap stayed at 0. |
| Local native fixture | `tests/fixtures/gov-utility.html` | **pass** | Full happy path including overlay ApplyFill. OTP + captcha blocked. Form `checkValidity()` true after fill. |
| Local React fixture | `tests/fixtures/react-admission.html` | **pass** | Native setter + `_valueTracker` updates controlled inputs. |

## Next

1. Record the demo GIF on PAN or SRM (placeholder in README).
2. Hindi labels + read-aloud polish on a real Indian form.
3. One more JS-heavy widget (custom date picker) if DemoQA ads block the public replay.

## Cut

Login/OTP automation, auto-submit, multi-page wizards, Firefox, accounts, backend.

## Skills in use this run

**Installed** (see `THIRD_PARTY.md`): Matt Pocock (`mattpocock-tdd`, `mattpocock-codebase-design`, `mattpocock-domain-modeling`, `mattpocock-to-spec`, `mattpocock-to-tickets`, `mattpocock-implement`, `mattpocock-code-review`, `mattpocock-diagnosing-bugs`, `mattpocock-setup-ts-deep-modules`); pstack (`pstack-principle-prove-it-works`, `pstack-principle-sequence-verifiable-units`, `pstack-principle-subtract-before-you-add`, `pstack-typescript-best-practices`, `pstack-principle-type-system-discipline`, `pstack-principle-test-behavior-not-implementation`, `pstack-tdd`, `pstack-architect`, `pstack-technical-writing`, `pstack-no-comments`, `pstack-create-verification-skill`); archify + `archify-review`.

**Used while building:** pstack prove-it-works, sequence-verifiable-units, subtract-before-you-add, typescript-best-practices; Matt Pocock tdd + codebase-design; archify (architecture diagram after the overlay existed).
