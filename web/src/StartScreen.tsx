import { useState, type CSSProperties } from "react";
import { CorridorScene } from "./CorridorScene";
import { pageStyle, sceneStyle } from "./layout";
import { pickLine, startLines } from "./messages";

// Theme colors, taken from the slides
const AMBER = "#FFB347";
const MUTED = "#A9A291";

// Only shows text. App starts the run when a key is pressed
export function StartScreen() {
  // Picked once when the screen opens
  const [storyLine] = useState(() => pickLine(startLines));

  return (
    <div className="tb-fade-in" style={styles.page}>
      {/* The corridor before you walk in, dimmed behind the title */}
      <div style={styles.scene}>
        <CorridorScene progress={0} light={0.45} moving={false} flash={false} hideEyes />
      </div>
      <h1 style={styles.title}>
        torchbound
      </h1>
      <p style={styles.story}>
        {storyLine}
        <br />
        type to keep it burning.
      </p>
      <p style={styles.prompt}>press any key to begin</p>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    ...pageStyle,
    color: MUTED,
  },
  scene: {
    ...sceneStyle,
    // Dimmed: the corridor before you walk in
    opacity: 0.55,
  },
  title: {
    fontFamily: "'EB Garamond', serif",
    fontWeight: 500,
    fontSize: 72,
    letterSpacing: "0.2em",
    color: AMBER,
    margin: 0,
  },
  story: {
    fontFamily: "'EB Garamond', serif",
    fontStyle: "italic",
    fontSize: 20,
    lineHeight: 1.6,
    textAlign: "center",
    margin: "12px 0 72px",
  },
  prompt: {
    fontSize: 13,
    letterSpacing: "0.1em",
    margin: 0,
    animation: "tb-pulse 2.4s ease-in-out infinite",
  },
};
