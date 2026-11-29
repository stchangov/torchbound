import { useEffect, useState } from "react";
import { createRun, pressKey } from "./engine/engine";
export default function App() {
  const [run, setRun] = useState(createRun("the torch burns low"));

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      setRun((latest) => pressKey(latest, event.key, 0));
    }

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div>
      <h1>Torchbound</h1>
      <p>{run.text}</p>
      <p>Fuel: {run.fuel}</p>
    </div>
  );
}
