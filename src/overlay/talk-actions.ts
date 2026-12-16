import { createContext, useContext } from "react";

export type TalkActions = {
  seek: (startSec: number) => Promise<void>;
  loop: (startSec: number, endSec: number) => Promise<void>;
};

const noop: TalkActions = {
  seek: async () => undefined,
  loop: async () => undefined,
};

export const TalkActionsContext = createContext<TalkActions>(noop);

export function useTalkActions(): TalkActions {
  return useContext(TalkActionsContext);
}
