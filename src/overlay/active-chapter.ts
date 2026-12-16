import { createContext, useContext } from "react";

export const ActiveChapterContext = createContext<number | null>(null);

export function useActiveChapter(): number | null {
  return useContext(ActiveChapterContext);
}
