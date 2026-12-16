import { extractPage } from "./extract.ts";
import { fillFields } from "./fill.ts";
import type { BurnThePageApi, FillValue } from "./types.ts";

export const VERSION = "0.1.0";

export function createApi(): BurnThePageApi {
  return {
    version: VERSION,
    extract: () => extractPage(document),
    fill: async (values: Record<string, FillValue>) => {
      const extraction = extractPage(document);
      return fillFields({ document, fields: extraction.fields, values });
    },
  };
}

export function installApi(target: Window & { __BURN_THE_PAGE__?: BurnThePageApi }): BurnThePageApi {
  const api = createApi();
  target.__BURN_THE_PAGE__ = api;
  target.addEventListener("message", (event: MessageEvent) => {
    const data = event.data as { source?: string; id?: string; type?: string; values?: Record<string, FillValue> } | undefined;
    if (!data || data.source !== "burn-the-page" || !data.id || !data.type) return;
    const reply = (payload: unknown, error?: string) => {
      target.postMessage({ id: data.id, ok: !error, payload, error }, "*");
    };
    if (data.type === "EXTRACT") {
      try {
        reply(api.extract());
      } catch (err) {
        reply(undefined, String(err));
      }
      return;
    }
    if (data.type === "FILL") {
      void api.fill(data.values ?? {}).then((report) => reply(report)).catch((err: unknown) => reply(undefined, String(err)));
      return;
    }
    if (data.type === "BURN") {
      target.dispatchEvent(new CustomEvent("burn-the-page"));
      reply({ ok: true });
    }
  });
  return api;
}
