export interface KeyStat {
  attempts: number;
  errors: number;
  totalMs: number;
}

export interface Run {
  text: string;
  position: number;
  fuel: number;
  elapsedMs: number;
  emptyMs: number;
  caught: boolean;
  finished: boolean;
  keyStats: { [letter: string]: KeyStat };
}
