import { createContext, useContext, type ReactNode } from "react";

export const TalkHitsContext = createContext<ReactNode>(null);

export function useTalkHits(): ReactNode {
  return useContext(TalkHitsContext);
}
