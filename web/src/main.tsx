import { createRoot } from "react-dom/client";
import App from "./App";
import "@fontsource/eb-garamond/500.css";
import "@fontsource/eb-garamond/500-italic.css";
import "@fontsource/jetbrains-mono/400.css";

// Find the root box
const rootElement = document.getElementById("root")!;

// Put screen in the root box
const root = createRoot(rootElement); // React takes charge of div
root.render(<App />); // React fills it with App
