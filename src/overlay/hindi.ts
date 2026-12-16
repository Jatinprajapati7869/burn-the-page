import { createContext, useContext } from "react";

export const HindiContext = createContext(false);

export function useHindi(): boolean {
  return useContext(HindiContext);
}
