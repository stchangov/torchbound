import { config } from "./config";
import type { KeyStat, Run } from "./types";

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

export function pressKey(run: Run, key: string, msSinceLastKey: number): Run {
  if (run.caught || run.finished) return run;

  // Ignore special keys like Shift or Backspace
  if (key.length !== 1) return run;

  const expected = run.text[run.position];
  const correct = expected === key;

  const stat = run.keyStats[expected] ?? { attempts: 0, errors: 0, totalMs: 0 };

  // Create new keyStat
  const newStat: KeyStat = {
    attempts: stat.attempts + 1,
    errors: stat.errors + (correct ? 0 : 1),
    totalMs: stat.totalMs + msSinceLastKey,
  };

  // Update position if correct
  const newPosition = correct ? run.position + 1 : run.position;

  const newFuel = correct
    ? Math.min(run.fuel + config.fuelPerCorrect, config.maxFuel)
    : Math.max(run.fuel - config.fuelPerMistake, 0);

  const newFinished = newPosition >= run.text.length;

  return {
    ...run,
    position: newPosition,
    fuel: newFuel,
    finished: newFinished,
    keyStats: { ...run.keyStats, [expected]: newStat },
  };
}

export function tick(run: Run, msPassed: number): Run {
  if (run.finished || run.caught) return run;

  const newElapsed = run.elapsedMs + msPassed;
  const fuelBurned = config.fuelDrainPerSecond * (msPassed / 1000);
  const newFuel = Math.max(run.fuel - fuelBurned, 0);

  const newEmptyMs = newFuel === 0 ? run.emptyMs + msPassed : 0;
  const newCaught = newEmptyMs >= config.caughtAfterMs;

  return {
    ...run,
    fuel: newFuel,
    elapsedMs: newElapsed,
    emptyMs: newEmptyMs,
    caught: newCaught,
  };
}
