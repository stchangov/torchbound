import { useEffect, useRef, useState } from "react";
import { createRun, pressKey, tick } from "./engine/engine";
export default function App() {
  const [run, setRun] = useState(createRun("the torch burns low"));

  // Time of the last real key press. null means no key pressed yet
  const lastKeyTime = useRef<number | null>(null);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      // Ignore Shift, Backspace and other special keys so they don't reset the timer
      if (event.key.length !== 1) return;

      const now = performance.now();
      const msSinceLastKey =
        lastKeyTime.current === null ? 0 : now - lastKeyTime.current;
      lastKeyTime.current = now;

      setRun((currentRun) => pressKey(currentRun, event.key, msSinceLastKey));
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

  return (
    <div>
      <h1>Torchbound</h1>
      <p>{run.text}</p>
      <p>Fuel: {Math.ceil(run.fuel)}</p>
      {run.caught && <p>Caught! The darkness got you.</p>}
      {run.finished && !run.caught && <p>You made it through the corridor!</p>}
    </div>
  );
}
