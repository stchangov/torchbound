import { useEffect, useState, type CSSProperties } from "react";
import type { KeyStat } from "../../shared/types";
import type { Run } from "./engine/types";
import { caughtLines, escapedLines, pickLine } from "./messages";
import { getWeakKeys } from "./weakKeys";

type Props = {
  run: Run;
  savedStats: Record<string, KeyStat>;
  onPlayAgain: () => void;
};

// Theme colors, taken from the slides
const AMBER = "#FFB347";
const PARCHMENT = "#ECE4D2";
const MUTED = "#A9A291";
const DIM = "#5A5750";
const RED = "#C24A3E";

const KEYBOARD_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

// How brightly a letter is lit, from 0 to 1. Letters you miss often are brightest.
// 0% wrong is dark, about 67% wrong or more is fully lit. null means not enough data
function keyGlow(stat: KeyStat | undefined): number | null {
  if (stat === undefined || stat.attempts < 3) return null;
  return Math.min(1, (stat.errors / stat.attempts) * 1.5);
}

// One letter of the keyboard. Lit letters glow amber, strong ones stay dim
function Letter({ letter, glow }: { letter: string; glow: number | null }) {
  const g = glow ?? 0;
  const lit = g > 0.2;
  return (
    <span
      style={{
        ...styles.letter,
        color: lit ? AMBER : DIM,
        opacity: glow === null ? 0.35 : lit ? 0.5 + 0.5 * g : 1,
        textShadow: lit ? `0 0 ${16 * g}px rgba(255, 179, 71, ${0.8 * g})` : "none",
      }}
    >
      {letter}
    </span>
  );
}

export function EndScreen({ run, savedStats, onPlayAgain }: Props) {
  // Enter starts a new run
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Enter") onPlayAgain();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onPlayAgain]);

  // Add up this run's numbers across all keys
  let attempts = 0;
  let errors = 0;
  let typingMs = 0;
  for (const key in run.keyStats) {
    attempts += run.keyStats[key].attempts;
    errors += run.keyStats[key].errors;
    typingMs += run.keyStats[key].totalMs;
  }

  // A "word" is 5 characters, the usual typing test rule
  const minutes = typingMs / 60000;
  const wpm = minutes > 0 ? Math.round(run.position / 5 / minutes) : 0;
  const accuracy =
    attempts > 0 ? Math.round(((attempts - errors) / attempts) * 100) : 0;
  const progress = Math.round((run.position / run.text.length) * 100);

  const weakKeys = getWeakKeys(savedStats, 3);
  const escaped = run.finished && !run.caught;

  // Picked once when the screen opens, so it does not change while you look at it
  const [storyLine] = useState(() => pickLine(escaped ? escapedLines : caughtLines));

  return (
    <div className="tb-fade-in" style={styles.page}>
      <h1
        className={escaped ? "tb-breathe" : undefined}
        style={{ ...styles.title, color: escaped ? AMBER : RED }}
      >
        {escaped ? "escaped" : "caught"}
      </h1>
      <p style={styles.story}>
        {storyLine}
      </p>

      <p style={styles.stats}>
        <span style={styles.number}>{wpm}</span> wpm
        <span style={styles.gap} />
        <span style={styles.number}>{accuracy}%</span> accuracy
        <span style={styles.gap} />
        <span style={styles.number}>{progress}%</span> of the corridor
      </p>

      <div style={styles.keyboard}>
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={row} style={{ ...styles.row, paddingLeft: rowIndex * 20 }}>
            {row.split("").map((key) => (
              <Letter key={key} letter={key} glow={keyGlow(savedStats[key])} />
            ))}
          </div>
        ))}
      </div>

      <p style={styles.legend}>
        <Letter letter="a" glow={1} /> needs practice
        <span style={styles.gap} />
        <Letter letter="a" glow={0} /> strong
      </p>

      {weakKeys.length > 0 && (
        <p style={styles.focus}>
          next run{" "}
          <span style={{ color: AMBER, letterSpacing: "0.4em" }}>
            {weakKeys.join("")}
          </span>
        </p>
      )}

      <button style={styles.again} onClick={onPlayAgain}>
        press enter to try again
      </button>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 16px",
    boxSizing: "border-box",
    color: MUTED,
  },
  title: {
    fontFamily: "'EB Garamond', serif",
    fontWeight: 500,
    fontSize: 64,
    letterSpacing: "0.2em",
    margin: 0,
  },
  story: {
    fontFamily: "'EB Garamond', serif",
    fontStyle: "italic",
    fontSize: 19,
    margin: "6px 0 48px",
  },
  stats: {
    fontSize: 13,
    color: DIM,
    margin: "0 0 56px",
  },
  number: {
    color: PARCHMENT,
    fontSize: 15,
  },
  gap: {
    display: "inline-block",
    width: 36,
  },
  keyboard: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  row: {
    display: "flex",
    gap: 18,
  },
  letter: {
    fontFamily: "'EB Garamond', serif",
    fontSize: 26,
    width: 18,
    textAlign: "center",
    display: "inline-block",
  },
  legend: {
    fontSize: 12,
    color: DIM,
    margin: "36px 0 40px",
  },
  focus: {
    fontSize: 13,
    color: DIM,
    margin: "0 0 48px",
  },
  again: {
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 13,
    letterSpacing: "0.1em",
    color: MUTED,
    background: "none",
    border: "none",
    cursor: "pointer",
    animation: "tb-pulse 2.4s ease-in-out infinite",
  },
};
