export const OVERLAY_CSS = `
:host {
  all: initial;
  display: block;
  position: fixed;
  inset: 0;
  z-index: 2147483646;
}
:host(.peek) {
  pointer-events: none;
}
.easy-root {
  font-family: "Segoe UI", "Noto Sans Devanagari", system-ui, sans-serif;
  color: #1a120c;
}
.easy-shell {
  position: fixed; inset: 0; z-index: 2147483646;
  display: flex; justify-content: flex-end;
  background: rgba(24, 8, 2, 0.42);
  pointer-events: auto;
}
.easy-shell.peek {
  background: transparent;
  pointer-events: none;
}
.easy-shell.peek .easy-panel {
  transform: translateX(110%);
  pointer-events: none;
}
.easy-panel {
  width: min(560px, 100vw); height: 100%;
  background: linear-gradient(180deg, #fff4e4 0%, #ffe3c2 100%);
  box-shadow: -18px 0 50px rgba(40, 10, 0, 0.38);
  overflow: auto;
  padding: 22px 22px 120px;
  transition: transform 280ms ease;
  display: flex;
  flex-direction: column;
}
.easy-chrome {
  display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;
}
.easy-chrome button, .easy-next, .easy-back, .easy-apply, .easy-unburn, .easy-peek-chip, .easy-speak, .easy-lang {
  font: inherit; font-size: 16px; min-height: 48px; padding: 10px 16px; border-radius: 999px;
  border: 2px solid #1a120c; background: #fff; cursor: pointer; color: #1a120c;
}
.easy-chrome button:focus-visible, .easy-next:focus-visible, .easy-back:focus-visible,
.easy-apply:focus-visible, .easy-input:focus-visible, .easy-pick:focus-visible, .easy-toggle:focus-visible {
  outline: 3px solid #ff5a1f; outline-offset: 2px;
}
.easy-page { display: flex; flex-direction: column; flex: 1; gap: 12px; }
.easy-page h1 { font-size: 34px; line-height: 1.12; margin: 4px 0 8px; letter-spacing: -0.02em; }
.easy-kicker { text-transform: uppercase; letter-spacing: 0.1em; font-size: 13px; color: #b42318; margin: 0; font-weight: 800; }
.easy-sub { margin: 0 0 8px; font-size: 18px; }
.easy-progress { margin: 0; font-size: 18px; font-weight: 700; }
.easy-meter { height: 10px; background: #f0d0b0; border-radius: 99px; overflow: hidden; }
.easy-meter span { display: block; height: 100%; background: #ff5a1f; }
.easy-body { flex: 1; display: flex; align-items: center; }
.easy-field { display: flex; flex-direction: column; gap: 12px; margin: 0; border: 0; padding: 0; width: 100%; }
.easy-label { font-size: 26px; font-weight: 800; line-height: 1.25; }
.easy-input, .easy-pick, .easy-toggle, .easy-apply, .easy-next {
  font: inherit; font-size: 22px; min-height: 56px; padding: 14px 18px; border-radius: 16px;
  border: 2px solid #1a120c; background: #fff;
}
.easy-picks { display: flex; flex-wrap: wrap; gap: 10px; }
.easy-pick, .easy-toggle { cursor: pointer; background: #ffe7c2; text-align: left; }
.easy-pick.on, .easy-toggle.on { background: #ff5a1f; color: #fff; }
.easy-nav { display: flex; gap: 10px; align-items: stretch; margin-top: 16px; }
.easy-nav .easy-bar { flex: 1; margin: 0; }
.easy-next, .easy-apply { flex: 1; background: #ff5a1f; color: #fff; font-weight: 800; }
.easy-back:disabled, .easy-next:disabled { opacity: 0.4; cursor: not-allowed; }
.easy-bar { display: flex; flex-direction: column; gap: 8px; }
.easy-note { background: #1a120c; color: #ffe7c2; padding: 14px 16px; border-radius: 14px; font-size: 18px; }
.easy-status { margin: 8px 0 0; font-size: 17px; }
.easy-handoff {
  font-size: 28px; font-weight: 800; line-height: 1.3; margin: 24px 0;
  background: #1a120c; color: #ffe7c2; padding: 24px; border-radius: 20px;
}
.easy-unburn { font-weight: 800; }
.easy-peek-chip {
  pointer-events: auto;
  position: fixed; right: 18px; bottom: 18px; z-index: 2147483647;
  background: #ff5a1f; color: #fff; font-weight: 800;
}
`;
