import { createRun } from './engine/engine'
export default function App() {
  const run = createRun('the torch burns low');

  return (
    <div>
        <h1>Torchbound</h1>
        <p>{run.text}</p>
        <p>Fuel: {run.fuel}</p>
    </div>
  );
}