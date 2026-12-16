# Glossary

Shared language for Burn the Page. Use these terms in code, tests, and docs.

- **Burn** — The hotkey action that starts Easy Mode on the current tab.
- **Easy Mode** — The OpenUI-rendered overlay: large text, big buttons, optional Hindi, optional read-aloud.
- **Extraction** — A list of fillable fields taken from the live DOM (labels, types, options, required, stable selectors).
- **Blocked field** — A control we refuse to fill or click: OTP, captcha, or Submit.
- **Fill engine** — Writes Easy Mode values back into the live page by setting native values and dispatching input/change/click so React- and Angular-controlled fields accept them.
- **Handoff** — After fill, the user completes OTP/captcha and Submit on the real page. The extension never submits.
- **OpenUI Lang** — Line-oriented UI language (`identifier = Expression`, entry `root`) rendered by `@openuidev/react-lang`.
- **Overlay** — Shadow-DOM panel on top of the burned page that hosts the OpenUI `Renderer`.
- **Local generator** — Deterministic OpenUI Lang built from an Extraction when no model API key is set.
- **Spike form** — A real public page used to prove the fill engine, not a toy HTML file.
