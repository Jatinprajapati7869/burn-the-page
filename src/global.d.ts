import type { BurnThePageApi } from "./engine/types.ts";

declare global {
  interface Window {
    __BURN_THE_PAGE__?: BurnThePageApi;
    __BURN_SUBMIT_COUNT__?: number;
  }
}

export {};
