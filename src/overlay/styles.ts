export const OVERLAY_CSS = `
:host {
  all: initial;
  display: block;
  position: relative;
  width: 100%;
  z-index: 20;
}
.talk-root {
  font-family: "Segoe UI", "Noto Sans Devanagari", system-ui, sans-serif;
  color: #fff6ea;
  background: linear-gradient(180deg, #2a1208 0%, #140804 100%);
  border-top: 2px solid #ff5a1f;
  padding: 14px 16px 18px;
  box-shadow: 0 -12px 40px rgba(0, 0, 0, 0.45);
}
.talk-chrome {
  display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 10px;
}
.talk-chrome button, .talk-chapter, .talk-clip, .talk-hit, .talk-search-input {
  font: inherit; color: inherit;
}
.talk-chrome button, .talk-clip {
  font-size: 14px; min-height: 36px; padding: 6px 12px; border-radius: 999px;
  border: 1px solid #ffb089; background: #3a1a10; cursor: pointer;
}
.talk-chrome button:focus-visible, .talk-chapter:focus-visible, .talk-clip:focus-visible, .talk-search-input:focus-visible, .talk-hit:focus-visible {
  outline: 3px solid #ff5a1f; outline-offset: 2px;
}
.talk-kicker { text-transform: uppercase; letter-spacing: 0.12em; font-size: 11px; color: #ff8a5b; margin: 0; font-weight: 800; }
.talk-strip h1 { font-size: 22px; line-height: 1.2; margin: 4px 0 6px; }
.talk-sub { margin: 0 0 10px; font-size: 15px; color: #f0d0b0; }
.talk-search { display: flex; flex-direction: column; gap: 6px; margin: 8px 0 12px; }
.talk-search-label { font-size: 13px; font-weight: 700; }
.talk-search-input {
  min-height: 44px; padding: 8px 12px; border-radius: 12px;
  border: 1px solid #ffb089; background: #fff6ea; color: #1a120c; font-size: 16px;
}
.talk-chapters {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin: 8px 0 12px;
}
.talk-chapters > div { display: flex; min-width: 0; }
.talk-chapter, .talk-hit {
  display: flex; gap: 10px; align-items: baseline; text-align: left;
  background: #3d1c10; border: 1px solid #8a4526; border-radius: 10px;
  padding: 8px 12px; cursor: pointer; width: 100%; min-width: 0;
  transition: background 120ms ease, border-color 120ms ease;
}
.talk-chapter:hover, .talk-hit:hover, .talk-clip:hover { background: #5a2a16; border-color: #ffb089; }
.talk-chapter[aria-current="true"] { background: #ff5a1f; border-color: #ff8a5b; color: #fff; }
.talk-chapter[aria-current="true"] .talk-chapter-time { color: #fff; }
.talk-chapter-time { font-variant-numeric: tabular-nums; font-weight: 800; color: #ffb27a; flex: none; min-width: 3.2em; }
.talk-chapter-title { font-size: 14px; line-height: 1.3; }
@media (max-width: 640px) { .talk-chapters { grid-template-columns: 1fr; } }
.talk-clip { font-weight: 800; background: #ff5a1f; border-color: #ff5a1f; }
 .talk-hits { list-style: none; margin: 0 0 12px; padding: 0; display: flex; flex-direction: column; gap: 6px; max-height: 15rem; overflow: auto; }
.talk-hit mark { background: #ffe08a; color: #1a120c; padding: 0 2px; }
.talk-status, .talk-player-status { margin: 8px 0 0; font-size: 13px; color: #f0d0b0; }
.talk-hit { width: 100%; }
.talk-loading {
  display: flex; align-items: center; gap: 10px; margin: 10px 0 6px; padding: 14px 16px;
  border: 1px dashed #8a4526; border-radius: 12px; color: #ffd2b0; font-size: 15px;
}
.talk-loading-flame {
  width: 12px; height: 12px; border-radius: 50%; background: #ff5a1f; flex: none;
  box-shadow: 0 0 12px 4px rgba(255, 120, 40, 0.55); animation: talk-pulse 1s ease-in-out infinite;
}
@keyframes talk-pulse { 0%, 100% { transform: scale(0.8); opacity: 0.7; } 50% { transform: scale(1.15); opacity: 1; } }
`;
