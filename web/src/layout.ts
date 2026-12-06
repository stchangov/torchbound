import type { CSSProperties } from "react";

// Shared by the start screen and the game, so the corridor stays the same size
// and in the same spot when the run begins

export const pageStyle: CSSProperties = {
  minHeight: "100vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  padding: "12vh 16px 40px",
  boxSizing: "border-box",
};

// Soft edges on all four sides, so the scene has no hard box around it
const EDGE_FADE =
  "linear-gradient(to right, transparent, black 6%, black 94%, transparent), " +
  "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)";

export const sceneStyle: CSSProperties = {
  width: "100%",
  maxWidth: 1040,
  marginBottom: 40,
  maskImage: EDGE_FADE,
  WebkitMaskImage: EDGE_FADE,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};
