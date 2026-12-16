export const OVERLAY_CSS = `
:host {
  all: initial;
  display: block;
  position: fixed;
  inset: 0;
  z-index: 2147483646;
}
.easy-root {
  font-family: "Bricolage Grotesque", "Segoe UI", sans-serif;
  color: #1a120c;
}
.easy-shell {
  position: fixed; inset: 0; z-index: 2147483646;
  display: flex; justify-content: flex-end;
  background: rgba(20, 8, 4, 0.35);
  pointer-events: auto;
}
.easy-panel {
  width: min(440px, 100vw); height: 100%;
  background: #fff6ea;
  box-shadow: -12px 0 40px rgba(40, 10, 0, 0.35);
  overflow: auto;
  padding: 20px 20px 96px;
}
.easy-chrome {
  display: flex; justify-content: space-between; gap: 8px; margin-bottom: 12px;
}
.easy-chrome button {
  font: inherit; font-size: 14px; padding: 8px 12px; border-radius: 999px;
  border: 2px solid #1a120c; background: #fff; cursor: pointer;
}
.easy-page h1 { font-size: 28px; line-height: 1.1; margin: 4px 0 8px; }
.easy-kicker { text-transform: uppercase; letter-spacing: 0.08em; font-size: 12px; color: #b42318; margin: 0; }
.easy-sub { margin: 0 0 16px; font-size: 16px; }
.easy-field { display: flex; flex-direction: column; gap: 8px; margin: 0 0 16px; border: 0; padding: 0; }
.easy-label { font-size: 18px; font-weight: 700; }
.easy-hi { display: none; font-weight: 600; color: #7a3b16; }
:host(.hindi) .easy-hi { display: block; }
.easy-input, .easy-pick, .easy-toggle, .easy-apply, .easy-dismiss {
  font: inherit; font-size: 20px; padding: 14px 16px; border-radius: 14px;
  border: 2px solid #1a120c; background: #fff;
}
.easy-picks { display: flex; flex-wrap: wrap; gap: 8px; }
.easy-pick, .easy-toggle { cursor: pointer; background: #ffe7c2; }
.easy-pick.on, .easy-toggle.on { background: #ff5a1f; color: #fff; }
.easy-bar { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
.easy-apply { background: #ff5a1f; color: #fff; font-weight: 800; cursor: pointer; }
.easy-dismiss { background: transparent; cursor: pointer; }
.easy-note { background: #1a120c; color: #ffe7c2; padding: 12px 14px; border-radius: 12px; font-size: 15px; }
.easy-status { margin: 8px 0 0; font-size: 15px; }
.burn-veil {
  position: fixed; inset: 0; z-index: 2147483645; pointer-events: none;
  background:
    radial-gradient(circle at 20% 80%, rgba(255, 90, 31, 0.55), transparent 45%),
    radial-gradient(circle at 80% 20%, rgba(255, 197, 49, 0.4), transparent 40%),
    linear-gradient(#2a0c04aa, #0000);
  animation: burn-veil 900ms ease-out forwards;
}
@keyframes burn-veil {
  0% { opacity: 0; filter: blur(12px); }
  35% { opacity: 1; }
  100% { opacity: 0; }
}
`;
