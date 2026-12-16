import { Renderer, type LibraryActionEvent } from "@openuidev/react-lang";
import { useEffect, useMemo, useState } from "react";
import type { Extraction, FillValue } from "../engine/types.ts";
import { easyLibrary } from "../openui/library.tsx";
import { generatePanelLang } from "../openui/model.ts";

type Props = {
  extraction: Extraction;
  onFill: (values: Record<string, FillValue>) => Promise<void>;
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
  const [status, setStatus] = useState("Burning the page into Easy Mode…");
  const [formState, setFormState] = useState<Record<string, unknown>>({});

  useEffect(() => {
    let cancelled = false;
    void generatePanelLang(extraction).then((full) => {
      if (cancelled) return;
      const lines = full.split("\n");
      let i = 0;
      const tick = () => {
        if (cancelled) return;
        i += 1;
        setLang(lines.slice(0, i).join("\n"));
        if (i < lines.length) window.setTimeout(tick, 18);
        else {
          setStreaming(false);
          setStatus("Tap the big buttons, then fill the real form.");
        }
      };
      tick();
    });
    return () => {
      cancelled = true;
    };
  }, [extraction]);

  const hostClass = useMemo(() => (hindi ? "hindi" : ""), [hindi]);

  useEffect(() => {
    const host = document.getElementById("burn-the-page-host");
    if (host) host.className = hostClass;
  }, [hostClass]);

  function speak(): void {
    const text = extraction.fields
      .filter((field) => !field.blocked)
      .map((field) => field.label)
      .join(". ");
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  async function onAction(event: LibraryActionEvent<typeof easyLibrary>): Promise<void> {
    if (event.type === "Dismiss") {
      onClose();
      return;
    }
    if (event.type !== "ApplyFill") return;
    const values = unwrapFillValues((event.formState ?? formState) as Record<string, unknown>);
    setStatus("Writing into the real form…");
    await onFill(values);
    setStatus("Done. Captcha and Submit are still on the original page.");
  }

  return (
    <div className="easy-root">
      <div className="easy-shell">
        <aside className="easy-panel">
          <div className="easy-chrome">
            <button type="button" onClick={() => setHindi((v) => !v)}>
              {hindi ? "English labels" : "हिन्दी"}
            </button>
            <button type="button" onClick={speak}>
              Read aloud
            </button>
            <button type="button" onClick={onClose}>
              Close
            </button>
          </div>
          <Renderer
            library={easyLibrary}
            response={lang || null}
            isStreaming={streaming}
            onAction={(event) => void onAction(event)}
            onStateUpdate={setFormState}
          />
          <p className="easy-status">{status}</p>
        </aside>
      </div>
    </div>
  );
}
