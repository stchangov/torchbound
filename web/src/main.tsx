import { createRoot } from "react-dom/client";
import App from "./App";

// Find the root box
const rootElement = document.getElementById("root")!;

// Put screen in the root zbox
const root = createRoot(rootElement); // React takes charge of div
root.render(<App />); // React fills it with App
