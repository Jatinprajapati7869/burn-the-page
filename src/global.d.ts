import type { BurnThePageApi } from "./engine/types.ts";
import type { BurnTheTalkApi } from "./talk/types.ts";

declare global {
  interface Window {
    __BURN_THE_PAGE__?: BurnThePageApi;
    __BURN_THE_TALK__?: BurnTheTalkApi;
    __BURN_SUBMIT_COUNT__?: number;
  }
}

export {};
