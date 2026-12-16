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
  display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 12px; max-height: 9.5rem; overflow: auto;
}
.talk-chapter, .talk-hit {
  display: flex; gap: 8px; align-items: baseline; text-align: left;
  background: #4a2214; border: 1px solid #ffb089; border-radius: 12px;
  padding: 8px 10px; cursor: pointer; max-width: 100%;
}
.talk-chapter:hover, .talk-hit:hover, .talk-clip:hover { background: #ff5a1f; color: #fff; }
.talk-chapter-time { font-variant-numeric: tabular-nums; font-weight: 800; color: #ffd2b0; }
.talk-chapter-title { font-size: 14px; }
.talk-clip { font-weight: 800; background: #ff5a1f; border-color: #ff5a1f; }
.talk-hits { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.talk-hit mark { background: #ffe08a; color: #1a120c; padding: 0 2px; }
.talk-status, .talk-player-status { margin: 8px 0 0; font-size: 13px; color: #f0d0b0; }
.talk-hit { width: 100%; }
`;
