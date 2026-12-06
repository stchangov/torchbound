import { useEffect, useRef, useState } from "react";
import type { KeyStat } from "../../shared/types";
import { getStats, submitStats } from "./api";
import { loadConfig, type Config } from "./config";
import { CorridorScene } from "./CorridorScene";
import { createRun, pressKey, tick } from "./engine/engine";
import { pickText } from "./pickText";
import { getUserId } from "./userId";
import { getWeakKeys } from "./weakKeys";

export default function App() {
  const [run, setRun] = useState(createRun(pickText([], 275)));
  const [savedStats, setSavedStats] = useState<Record<string, KeyStat>>({});

  // Time of the last real key press. null means no key pressed yet
  const lastKeyTime = useRef<number | null>(null);
  const lastMistakeTime = useRef<number | null>(null);
  const config = useRef<Config | null>(null);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      // Ignore Shift, Backspace and other special keys so they don't reset the timer
      if (event.key.length !== 1) return;

      const now = performance.now();
      const msSinceLastKey =
        lastKeyTime.current === null ? 0 : now - lastKeyTime.current;
      lastKeyTime.current = now;

      setRun((currentRun) => {
        const expected = currentRun.text[currentRun.position];
        if (
          !currentRun.finished &&
          !currentRun.caught &&
          event.key !== expected
        ) {
          lastMistakeTime.current = now;
        }
        return pressKey(currentRun, event.key, msSinceLastKey);
      });
    }

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    function step() {
      setRun((currentRun) => tick(currentRun, 50));
    }

    const id = setInterval(step, 50);

    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    loadConfig()
      .then((loaded) => {
        config.current = loaded;
        console.log("config loaded", loaded);
        return getStats(loaded.statsUrl, getUserId());
      })
      .then((stats) => {
        setSavedStats(stats);
        console.log("stats loaded", stats);
      })
      .catch(() => console.log("could not load config or stats"));
  }, []);

  useEffect(() => {
    if (!run.caught && !run.finished) return;
    if (config.current === null) return;

    submitStats(config.current.submitUrl, {
      userId: getUserId(),
      keyStats: run.keyStats,
    })
      .then(() => {
        console.log("stats saved");
        return getStats(config.current!.statsUrl, getUserId());
      })
      .then((stats) => setSavedStats(stats))
      .catch(() => console.log("could not save stats"));
  }, [run.caught, run.finished]);

  function restart() {
    lastKeyTime.current = null;
    lastMistakeTime.current = null;
    setRun(createRun(pickText(getWeakKeys(savedStats, 3), 275)));
  }

  const moving =
    lastKeyTime.current !== null &&
    performance.now() - lastKeyTime.current < 300;
  const flash =
    lastMistakeTime.current !== null &&
    performance.now() - lastMistakeTime.current < 150;

  return (
    <div>
      <h1>Torchbound</h1>
      <CorridorScene
        progress={run.position / run.text.length}
        light={run.fuel / 100}
        moving={moving}
        flash={flash}
      />
      <p>
        <span style={{ color: "#FFB347" }}>
          {run.text.slice(0, run.position)}
        </span>
        <span style={{ color: "#A9A291" }}>{run.text.slice(run.position)}</span>
      </p>
      <p>Fuel: {Math.ceil(run.fuel)}</p>
      {run.caught && <p>Caught! The darkness got you.</p>}
      {run.finished && !run.caught && <p>You made it through the corridor!</p>}
      {(run.caught || run.finished) && (
        <button onClick={restart}>Play again</button>
      )}
    </div>
  );
}
