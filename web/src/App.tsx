import { useEffect, useState } from "react";
import { createRun, pressKey, tick } from "./engine/engine";
export default function App() {
  const [run, setRun] = useState(createRun("the torch burns low"));

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      setRun((currentRun) => pressKey(currentRun, event.key, 0));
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
      <p>Fuel: {run.fuel}</p>
    </div>
  );
}
