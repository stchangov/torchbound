import { config } from "./config";
import type { Run } from "./types";

export function createRun(text: string): Run {
  return {
    text: text,
    position: 0,
    fuel: config.startFuel,
    elapsedMs: 0,
    emptyMs: 0,
    caught: false,
    finished: false,
    keyStats: {},
  };
}
