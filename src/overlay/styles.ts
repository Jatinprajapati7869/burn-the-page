export const OVERLAY_CSS = `
:host {
  all: initial;
  display: block;
  width: 100%;
  height: 100%;
  z-index: 20;
}
.talk-root {
  box-sizing: border-box;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  font-family: "Segoe UI", "Noto Sans Devanagari", system-ui, sans-serif;
  color: #fff6ea;
  background: linear-gradient(180deg, #2a1208 0%, #140804 100%);
  border-left: 2px solid #ff5a1f;
  padding: 10px 12px 12px;
  box-shadow: -18px 0 40px rgba(0, 0, 0, 0.45);
}
.talk-chrome {
  display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; flex: none;
}
.talk-chrome button, .talk-chapter, .talk-clip, .talk-hit, .talk-search-input {
  font: inherit; color: inherit;
}
.talk-chrome button, .talk-clip {
  font-size: 13px; min-height: 32px; padding: 5px 10px; border-radius: 999px;
  border: 1px solid #ffb089; background: #3a1a10; cursor: pointer;
}
.talk-chrome button:focus-visible, .talk-chapter:focus-visible, .talk-clip:focus-visible, .talk-search-input:focus-visible, .talk-hit:focus-visible {
  outline: 3px solid #ff5a1f; outline-offset: 2px;
}
.talk-kicker { text-transform: uppercase; letter-spacing: 0.12em; font-size: 10px; color: #ff8a5b; margin: 0; font-weight: 800; }
/* The renderer wraps the strip in plain divs; make them fill the rail so the
   chapter list shrinks (and clips) instead of pushing the loop button and the
   player status below the fold when search hits appear. */
.talk-root > div:not(.talk-chrome):not(.talk-player-status),
.talk-root > div:not(.talk-chrome) > div {
  flex: 1; min-height: 0; display: flex; flex-direction: column;
}
.talk-strip { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.talk-strip h1 { font-size: 17px; line-height: 1.2; margin: 2px 0 4px; }
.talk-sub { margin: 0 0 6px; font-size: 13px; color: #f0d0b0; }
.talk-search { display: flex; flex-direction: column; gap: 4px; margin: 4px 0 8px; flex: none; }
.talk-search-label { font-size: 12px; font-weight: 700; }
.talk-search-input {
  min-height: 36px; padding: 6px 10px; border-radius: 10px;
  border: 1px solid #ffb089; background: #fff6ea; color: #1a120c; font-size: 15px;
}
.talk-chapters {
  display: grid; grid-template-columns: minmax(0, 1fr); gap: 5px;
  margin: 4px 0 8px; flex: 1; min-height: 0; overflow: hidden; align-content: start;
}
.talk-chapters > div { display: flex; min-width: 0; animation: talk-chapter-in 320ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.talk-chapters > div:nth-child(2) { animation-delay: 70ms; }
.talk-chapters > div:nth-child(3) { animation-delay: 140ms; }
.talk-chapters > div:nth-child(4) { animation-delay: 210ms; }
.talk-chapters > div:nth-child(5) { animation-delay: 280ms; }
.talk-chapters > div:nth-child(6) { animation-delay: 350ms; }
.talk-chapters > div:nth-child(7) { animation-delay: 420ms; }
.talk-chapters > div:nth-child(8) { animation-delay: 490ms; }
.talk-chapters > div:nth-child(9) { animation-delay: 560ms; }
.talk-chapters > div:nth-child(10) { animation-delay: 630ms; }
.talk-chapters > div:nth-child(11) { animation-delay: 700ms; }
.talk-chapters > div:nth-child(12) { animation-delay: 770ms; }
.talk-chapters > div:nth-child(13) { animation-delay: 840ms; }
.talk-chapters > div:nth-child(14) { animation-delay: 910ms; }
@keyframes talk-chapter-in { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
.talk-chapter, .talk-hit {
  display: flex; gap: 8px; align-items: baseline; text-align: left;
  background: #3d1c10; border: 1px solid #8a4526; border-radius: 9px;
  padding: 7px 10px; cursor: pointer; width: 100%; min-width: 0;
  transition: background 120ms ease, border-color 120ms ease;
}
.talk-chapter:hover, .talk-hit:hover, .talk-clip:hover { background: #5a2a16; border-color: #ffb089; }
.talk-chapter[aria-current="true"] { background: #ff5a1f; border-color: #ff8a5b; color: #fff; }
.talk-chapter[aria-current="true"] .talk-chapter-time { color: #fff; }
.talk-chapter-time { font-variant-numeric: tabular-nums; font-weight: 800; color: #ffb27a; flex: none; min-width: 3.1em; font-size: 12px; }
.talk-chapter-title {
  font-size: 13px; line-height: 1.2;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.talk-clip { font-weight: 800; background: #ff5a1f; border-color: #ff5a1f; margin-top: auto; }
/* While search hits are listed, the chapter list steps aside so no chapter is
   cut in half above the loop button. Clearing the search brings it back. */
.talk-strip:has(.talk-hits) .talk-chapters { display: none; }
.talk-hits { flex: 1; align-content: start; }
.talk-hits { list-style: none; margin: 0 0 6px; padding: 0; display: flex; flex-direction: column; gap: 3px; overflow: hidden; flex: none; }
.talk-hit mark { background: #ffe08a; color: #1a120c; padding: 0 2px; }
.talk-status, .talk-player-status { margin: 6px 0 0; font-size: 12px; color: #f0d0b0; flex: none; }
.talk-hit { width: 100%; padding: 5px 8px; }
.talk-loading {
  display: flex; align-items: center; gap: 8px; margin: 6px 0; padding: 10px 12px;
  border: 1px dashed #8a4526; border-radius: 10px; color: #ffd2b0; font-size: 13px; flex: none;
}
.talk-loading-flame {
  width: 10px; height: 10px; border-radius: 50%; background: #ff5a1f; flex: none;
  box-shadow: 0 0 12px 4px rgba(255, 120, 40, 0.55); animation: talk-pulse 1s ease-in-out infinite;
}
@keyframes talk-pulse { 0%, 100% { transform: scale(0.8); opacity: 0.7; } 50% { transform: scale(1.15); opacity: 1; } }
.talk-head { flex: none; }
`;
