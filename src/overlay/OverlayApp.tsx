import { Renderer, type LibraryActionEvent } from "@openuidev/react-lang";
import { useEffect, useState } from "react";
import type { Extraction, FillReport, FillValue } from "../engine/types.ts";
import { easyLibrary } from "../openui/library.tsx";
import { streamPanelLang } from "../openui/model.ts";
import { HindiContext } from "./hindi.ts";
import { speakText, warmVoices } from "./speech.ts";

type Props = {
  extraction: Extraction;
  onFill: (values: Record<string, FillValue>) => Promise<FillReport>;
  onClose: () => void;
};

function unwrapFillValues(state: Record<string, unknown>): Record<string, FillValue> {
  const values: Record<string, FillValue> = {};
  for (const [key, raw] of Object.entries(state)) {
    const value = unwrapField(raw);
    if (typeof value === "string" || typeof value === "boolean") values[key] = value;
  }
  return values;
}

function unwrapField(raw: unknown): unknown {
  if (raw && typeof raw === "object" && "value" in raw && !Array.isArray(raw)) {
    return (raw as { value: unknown }).value;
  }
  return raw;
}

export function OverlayApp({ extraction, onFill, onClose }: Props) {
  const [lang, setLang] = useState("");
  const [streaming, setStreaming] = useState(true);
  const [hindi, setHindi] = useState(false);
  const [formState, setFormState] = useState<Record<string, unknown>>({});
  const [peek, setPeek] = useState(false);
  const [handoff, setHandoff] = useState<string | null>(null);

  useEffect(() => {
    warmVoices();
    let cancelled = false;
    const host = document.getElementById("burn-the-page-host");
    host?.setAttribute("data-streaming", "true");
    void streamPanelLang(extraction, (text) => {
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
    const host = document.getElementById("burn-the-page-host");
    if (!host) return;
    host.classList.toggle("hindi", hindi);
    host.classList.toggle("peek", peek);
  }, [hindi, peek]);

  async function onAction(event: LibraryActionEvent<typeof easyLibrary>): Promise<void> {
    if (event.type === "Dismiss") {
      onClose();
      return;
    }
    if (event.type !== "ApplyFill") return;
    const values = unwrapFillValues((event.formState ?? formState) as Record<string, unknown>);
    const report = await onFill(values);
    const n = report.filled;
    const en = `Filled ${n} fields — please enter OTP and press Submit yourself`;
    const hi = `${n} फ़ील्ड भर दिए — OTP दर्ज करें और Submit स्वयं दबाएँ`;
    setHandoff(hindi ? hi : en);
    const host = document.getElementById("burn-the-page-host");
    host?.setAttribute("data-filled", String(n));
    host?.setAttribute("data-handoff", "true");
  }

  function readCurrent(): void {
    const host = document.getElementById("burn-the-page-host");
    const spoken = host?.getAttribute("data-spoken");
    if (spoken) speakText(spoken, hindi);
  }

  if (handoff) {
    return (
      <HindiContext.Provider value={hindi}>
        <div className="easy-root">
          <div className={peek ? "easy-shell peek" : "easy-shell"}>
            <aside className="easy-panel">
              <Chrome hindi={hindi} peek={peek} onHindi={() => setHindi((v) => !v)} onSpeak={readCurrent} onPeek={() => setPeek((v) => !v)} onClose={onClose} />
              <p className="easy-handoff" role="status">
                {handoff}
              </p>
              <button type="button" className="easy-unburn" onClick={() => setPeek((v) => !v)}>
                {peek ? (hindi ? "आसान मोड" : "Easy Mode") : hindi ? "भरा हुआ मूल पेज" : "Show original (filled)"}
              </button>
            </aside>
            {peek ? (
              <button type="button" className="easy-peek-chip" onClick={() => setPeek(false)}>
                {hindi ? "आसान मोड" : "Back to Easy Mode"}
              </button>
            ) : null}
          </div>
        </div>
      </HindiContext.Provider>
    );
  }

  return (
    <HindiContext.Provider value={hindi}>
      <div className="easy-root">
        <div className={peek ? "easy-shell peek" : "easy-shell"}>
          <aside className="easy-panel">
            <Chrome hindi={hindi} peek={peek} onHindi={() => setHindi((v) => !v)} onSpeak={readCurrent} onPeek={() => setPeek((v) => !v)} onClose={onClose} />
            <Renderer
              library={easyLibrary}
              response={lang || null}
              isStreaming={streaming}
              onAction={(event) => void onAction(event)}
              onStateUpdate={setFormState}
            />
          </aside>
          {peek ? (
            <button type="button" className="easy-peek-chip" onClick={() => setPeek(false)}>
              {hindi ? "आसान मोड" : "Back to Easy Mode"}
            </button>
          ) : null}
        </div>
      </div>
    </HindiContext.Provider>
  );
}

function Chrome(props: {
  hindi: boolean;
  peek: boolean;
  onHindi: () => void;
  onSpeak: () => void;
  onPeek: () => void;
  onClose: () => void;
}) {
  return (
    <div className="easy-chrome">
      <button type="button" className="easy-lang" onClick={props.onHindi}>
        {props.hindi ? "English" : "हिन्दी"}
      </button>
      <button type="button" className="easy-speak" onClick={props.onSpeak}>
        {props.hindi ? "सुनें" : "Read aloud"}
      </button>
      <button type="button" className="easy-unburn" onClick={props.onPeek}>
        {props.peek ? (props.hindi ? "आसान मोड" : "Easy Mode") : props.hindi ? "मूल पेज" : "Original page"}
      </button>
      <button type="button" onClick={props.onClose}>
        {props.hindi ? "बंद" : "Close"}
      </button>
    </div>
  );
}
