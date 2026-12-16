import { Renderer, type LibraryActionEvent } from "@openuidev/react-lang";
import { useEffect, useMemo, useState } from "react";
import { streamTalkLang } from "../openui/model.ts";
import { talkLibrary } from "../openui/talk-library.tsx";
import { highlightQuery, searchLines } from "../talk/search.ts";
import { formatTimestamp } from "../talk/time.ts";
import type { PlayerStatus, TalkExtraction } from "../talk/types.ts";
import { HindiContext } from "./hindi.ts";
import { TalkHitsContext } from "./talk-hits.ts";
import { ActiveChapterContext } from "./active-chapter.ts";
import { speakText, warmVoices } from "./speech.ts";
import { TalkActionsContext } from "./talk-actions.ts";

type Props = {
  extraction: TalkExtraction;
  onSeek: (startSec: number) => Promise<PlayerStatus | null>;
  onLoop: (startSec: number, endSec: number) => Promise<PlayerStatus | null>;
  onClose: () => void;
};

export function TalkApp({ extraction, onSeek, onLoop, onClose }: Props) {
  const [lang, setLang] = useState("");
  const [streaming, setStreaming] = useState(true);
  const [hindi, setHindi] = useState(false);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [status, setStatus] = useState<PlayerStatus | null>(null);
  const [active, setActive] = useState<number | null>(null);

  const query = String(unwrapField(formState.query) ?? "").trim();
  const hits = useMemo(() => searchLines(extraction.lines, query), [extraction.lines, query]);

  useEffect(() => {
    warmVoices();
    let cancelled = false;
    const host = document.getElementById("burn-the-talk-host");
    host?.setAttribute("data-streaming", "true");
    host?.setAttribute("data-line-count", String(extraction.lines.length));
    void streamTalkLang(extraction, (text) => {
      if (cancelled) return;
      setLang(text);
      host?.setAttribute("data-lang-chars", String(text.length));
    }).then(() => {
      if (cancelled) return;
      setStreaming(false);
      host?.setAttribute("data-streaming", "false");
    });
    return () => {
      cancelled = true;
    };
  }, [extraction]);

  useEffect(() => {
    const host = document.getElementById("burn-the-talk-host");
    host?.classList.toggle("hindi", hindi);
    host?.setAttribute("data-query", query);
    host?.setAttribute("data-hits", String(hits.length));
  }, [hindi, query, hits.length]);

  async function markSeek(startSec: number): Promise<void> {
    const next = await onSeek(startSec);
    setStatus(next);
    setActive(startSec);
    const host = document.getElementById("burn-the-talk-host");
    host?.setAttribute("data-seek-sec", String(startSec));
    host?.setAttribute("data-player-time", next ? String(next.currentTime) : "");
    host?.setAttribute("data-playing", next && !next.paused ? "true" : "false");
  }

  async function markLoop(startSec: number, endSec: number): Promise<void> {
    const next = await onLoop(startSec, endSec);
    setStatus(next);
    const host = document.getElementById("burn-the-talk-host");
    host?.setAttribute("data-loop-start", String(startSec));
    host?.setAttribute("data-loop-end", String(endSec));
    host?.setAttribute("data-looping", next?.looping ? "true" : "false");
    host?.setAttribute("data-player-time", next ? String(next.currentTime) : "");
  }

  async function onAction(event: LibraryActionEvent<typeof talkLibrary>): Promise<void> {
    if (event.type === "Seek") {
      await markSeek(Number(event.params.startSec));
      return;
    }
    if (event.type === "Loop") {
      await markLoop(Number(event.params.startSec), Number(event.params.endSec));
    }
  }

  const hitsList =
    hits.length > 0 ? (
      <ul className="talk-hits">
        {hits.slice(0, 12).map((line) => {
          const parts = highlightQuery(line.text, query);
          return (
            <li key={String(line.startSec) + "-" + line.text.slice(0, 12)}>
              <button
                type="button"
                className="talk-hit"
                data-hit-start={String(line.startSec)}
                onClick={() => void markSeek(line.startSec)}
              >
                <span className="talk-chapter-time">{formatTimestamp(line.startSec)}</span>
                <span>
                  {parts ? (
                    <>
                      {parts.before}
                      <mark>{parts.hit}</mark>
                      {parts.after}
                    </>
                  ) : (
                    line.text
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    ) : null;

  function readTitle(): void {
    speakText(extraction.title, hindi);
  }

  return (
    <TalkActionsContext.Provider value={{ seek: markSeek, loop: markLoop }}>
    <ActiveChapterContext.Provider value={active}>
    <TalkHitsContext.Provider value={hitsList}>
    <HindiContext.Provider value={hindi}>
      <div className="talk-root">
        <div className="talk-chrome">
          <button type="button" className="talk-lang" onClick={() => setHindi((v) => !v)}>
            {hindi ? "English" : "हिन्दी (Hindi)"}
          </button>
          <button type="button" className="talk-speak" onClick={readTitle}>
            {hindi ? "सुनें" : "Read aloud"}
          </button>
          <button type="button" className="talk-close" onClick={onClose}>
            {hindi ? "बंद" : "Close"}
          </button>
        </div>
        {streaming && !lang.includes("TalkChapter(") ? (
          <div className="talk-loading" role="status">
            <span className="talk-loading-flame" aria-hidden="true" />
            {hindi ? "ट्रांसक्रिप्ट से अध्याय बन रहे हैं…" : "Reading the transcript and writing chapters…"}
          </div>
        ) : null}
        <Renderer
          library={talkLibrary}
          response={lang || null}
          isStreaming={streaming}
          onAction={(event) => void onAction(event)}
          onStateUpdate={setFormState}
        />
        {status ? (
          <p className="talk-player-status">
            {formatTimestamp(status.currentTime)}
            {status.paused ? "" : " playing"}
            {status.looping && status.loopStart !== null && status.loopEnd !== null
              ? ` loop ${formatTimestamp(status.loopStart)} to ${formatTimestamp(status.loopEnd)}`
              : ""}
          </p>
        ) : null}
      </div>
    </HindiContext.Provider>
    </TalkHitsContext.Provider>
    </ActiveChapterContext.Provider>
    </TalkActionsContext.Provider>
  );
}

function unwrapField(raw: unknown): unknown {
  if (raw && typeof raw === "object" && "value" in raw && !Array.isArray(raw)) {
    return (raw as { value: unknown }).value;
  }
  return raw;
}
