import { installApi } from "./engine/api.ts";
import { extractTalk } from "./talk/parse.ts";
import { clearLoop, clickTimestampButton, loopTalk, readStatus, seekTalk } from "./talk/seek.ts";
import type { BurnTheTalkApi, PlayerStatus, TalkExtraction } from "./talk/types.ts";

const fillApi = installApi(window);

function createTalkApi(): BurnTheTalkApi {
  return {
    extractTalk: () => extractTalk(document),
    seek: (startSec: number) => {
      clickTimestampButton(startSec);
      return seekTalk(startSec);
    },
    loop: (startSec: number, endSec: number) => loopTalk(startSec, endSec),
    status: () => readStatus(),
    clearLoop,
  };
}

const talkApi = createTalkApi();
window.__BURN_THE_TALK__ = talkApi;

window.addEventListener("message", (event: MessageEvent) => {
  const data = event.data as { source?: string; id?: string; type?: string; startSec?: number; endSec?: number } | undefined;
  if (!data || (data.source !== "burn-the-talk" && data.source !== "burn-the-page") || !data.id || !data.type) return;
  if (data.type === "EXTRACT" || data.type === "FILL") return;
  const reply = (payload: unknown, error?: string) => {
    window.postMessage({ id: data.id, ok: !error, payload, error }, "*");
  };
  try {
    if (data.type === "TALK_EXTRACT") {
      reply(talkApi.extractTalk());
      return;
    }
    if (data.type === "SEEK") {
      reply(talkApi.seek(Number(data.startSec)));
      return;
    }
    if (data.type === "LOOP") {
      reply(talkApi.loop(Number(data.startSec), Number(data.endSec)));
      return;
    }
    if (data.type === "STATUS") {
      reply(talkApi.status());
      return;
    }
    if (data.type === "CLEAR_LOOP") {
      talkApi.clearLoop();
      reply({ ok: true });
    }
  } catch (err) {
    reply(undefined, String(err));
  }
});

void fillApi;
