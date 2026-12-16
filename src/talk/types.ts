export type TranscriptLine = {
  startSec: number;
  text: string;
};

export type Chapter = {
  title: string;
  startSec: number;
  timeLabel: string;
};

export type TalkExtraction = {
  url: string;
  title: string;
  durationSec: number;
  lines: TranscriptLine[];
  source: "ted-next-data" | "dom" | "youtube" | "fixture";
};

export type PlayerStatus = {
  currentTime: number;
  paused: boolean;
  duration: number;
  looping: boolean;
  loopStart: number | null;
  loopEnd: number | null;
};

export type BurnTheTalkApi = {
  extractTalk: () => TalkExtraction;
  seek: (startSec: number) => PlayerStatus | null;
  loop: (startSec: number, endSec: number) => PlayerStatus | null;
  status: () => PlayerStatus | null;
  clearLoop: () => void;
};
