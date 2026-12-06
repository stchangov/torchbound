import React from "react";

/**
 * Torchbound corridor scene (starter).
 *
 * Everything is drawn in a 680 x 200 coordinate space, same as assets/scene.svg.
 *
 * Props
 *   progress  0 to 1   how far down the corridor you are (drives the figure's x position)
 *   light     0 to 1   1 = full torchlight, 0 = the dark has nearly closed in
 *
 * `light` should come from the hidden gap value in the typing engine, never
 * shown as a number. The engine decides it, this component only draws it.
 *
 * Animation:
 *   - torch flicker and glow pulse, figure bob (CSS keyframes below)
 *   - darkness rings and eyes move with CSS transitions, so changes in `light`
 *     ease in instead of snapping
 *   - eyes fade in as light drops, blink on their own timers
 *   - all motion is switched off for people who prefer reduced motion
 */

type Props = {
  progress: number;
  light: number;
  moving: boolean;
  flash: boolean;
  // true on the start screen, where the torch is low but nothing is watching yet
  hideEyes?: boolean;
};

const W = 680;
const H = 200;
const RINGS = [
  { r: 190, opacity: 0.4 },
  { r: 150, opacity: 0.4 },
  { r: 110, opacity: 0.55 },
];

// dx, dy are offsets from the figure at full light. They scale with the light
// radius, so the eyes creep closer as the dark closes in. `at` is the danger
// level (1 - light) at which that pair appears.
const EYES = [
  { dx: -150, dy: -18, at: 0.25, blink: 4.1, size: 1 },
  { dx: 170, dy: 12, at: 0.4, blink: 5.3, size: 1.15 },
  { dx: -105, dy: 26, at: 0.55, blink: 3.6, size: 0.9 },
  { dx: 120, dy: -34, at: 0.7, blink: 4.8, size: 1.1 },
  { dx: -70, dy: -40, at: 0.85, blink: 3.2, size: 1.3 },
];

const BRICK_ROWS = [0, 34, 68, 102, 136];

function clamp(n: number, lo = 0, hi = 1) {
  return Math.min(hi, Math.max(lo, n));
}

export function CorridorScene({ progress, light, moving, flash, hideEyes = false }: Props) {
  const p = clamp(progress);
  const l = clamp(light);
  const danger = 1 - l;

  const cx = 60 + p * 560; // figure x
  const cy = 114; // torch flame y
  const scale = 0.4 + 0.6 * l; // how big the lit area is
  const glowScale = 0.5 + 0.5 * l;

  return (
    <svg
      className={flash ? "tb-shake" : undefined}
      viewBox={`0 0 ${W} ${H}`}
      width="100%"
      role="img"
      aria-label="A figure with a torch runs down a castle corridor toward a door while darkness closes in"
      style={{ display: "block", background: "#16161f" }}
    >
      <style>{`
        .tb-ease { transition: transform 450ms ease-out, opacity 450ms ease-out; }
        .tb-flicker { animation: tb-flicker 1.6s infinite ease-in-out; transform-origin: 0 0; }
        .tb-bob { animation: tb-bob 0.45s infinite ease-in-out; }
        .tb-blink { animation: tb-blink var(--blink) infinite; transform-box: fill-box; transform-origin: center; }
        @keyframes tb-flicker {
          0%, 100% { opacity: 1; transform: scale(1); }
          30% { opacity: 0.85; transform: scale(0.96); }
          60% { opacity: 1; transform: scale(1.03); }
        }
        @keyframes tb-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-1.5px); }
        }
        @keyframes tb-blink {
          0%, 92%, 100% { transform: scaleY(1); }
          96% { transform: scaleY(0.08); }
        }
        @keyframes tb-shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-3px); }
          75% { transform: translateX(3px); }
        }
        .tb-shake { animation: tb-shake 150ms ease-in-out; }
        @media (prefers-reduced-motion: reduce) {
          .tb-flicker, .tb-bob, .tb-blink, .tb-shake { animation: none; }
          .tb-ease { transition: none; }
        }
      `}</style>

      {/* wall, bricks, floor */}
      <rect width={W} height={H} fill="#16161f" />
      {BRICK_ROWS.map((y, r) => (
        <React.Fragment key={y}>
          <line x1={0} y1={y + 34} x2={W} y2={y + 34} stroke="#1f1f2b" strokeWidth={2} />
          {Array.from({ length: 12 }, (_, i) => (r % 2 === 0 ? 0 : 30) + i * 60)
            .filter((x) => x < W)
            .map((x) => (
              <line key={x} x1={x} y1={y} x2={x} y2={y + 34} stroke="#1f1f2b" strokeWidth={2} />
            ))}
        </React.Fragment>
      ))}
      <rect y={150} width={W} height={50} fill="#10101a" />
      <line x1={0} y1={150} x2={W} y2={150} stroke="#2a2a3a" strokeWidth={2} />

      {/* windows, banner, door */}
      <path d="M130 100 V48 a22 22 0 0 1 44 0 V100 Z" fill="#1b2a4a" opacity={0.7} />
      <path d="M440 100 V48 a22 22 0 0 1 44 0 V100 Z" fill="#1b2a4a" opacity={0.7} />
      <rect x={288} y={10} width={26} height={58} fill="#5a1a24" />
      <polygon points="288,68 314,68 301,81" fill="#5a1a24" />
      <path d="M584 150 V90 a32 32 0 0 1 64 0 V150 Z" fill="#2a1a12" stroke="#6b4a36" strokeWidth={2} />
      <line x1={584} y1={112} x2={648} y2={112} stroke="#4a4a56" strokeWidth={3} />
      <line x1={584} y1={134} x2={648} y2={134} stroke="#4a4a56" strokeWidth={3} />

      {/* torch glow follows the figure and shrinks with the light */}
      <g className="tb-ease" style={{ transform: `translate(${cx}px, ${cy}px) scale(${glowScale})` }}>
        <g className="tb-flicker">
          <circle r={120} fill="#e0a040" opacity={0.05} />
          <circle r={82} fill="#e0a040" opacity={0.07} />
          <circle r={44} fill="#e0a040" opacity={0.11} />
        </g>
      </g>

      {/* figure and flame */}
      <g className="tb-ease" style={{ transform: `translate(${cx}px, ${cy}px)` }}>
        <g className={moving ? "tb-bob" : undefined}>
          <rect x={-32} y={2} width={12} height={34} rx={4} fill="#c9c9d6" />
          <circle cx={-26} cy={-7} r={7} fill="#c9c9d6" />
          <line x1={-20} y1={16} x2={-4} y2={7} stroke="#8a6a3a" strokeWidth={2.5} />
          <g className="tb-flicker">
            <polygon points="0,-8 6,2 0,8 -6,2" fill="#ffb347" />
            <polygon points="0,-3 3,2 0,5 -3,2" fill="#ffe08a" />
          </g>
        </g>
      </g>

      {/* eyes sit behind the darkness, so they only show at the edge of the light */}
      {EYES.map((e, i) => {
        const visible = !hideEyes && danger >= e.at;
        return (
          <g
            key={i}
            className="tb-ease"
            style={{
              transform: `translate(${cx + e.dx * scale}px, ${cy + e.dy * scale}px) scale(${e.size})`,
              opacity: visible ? 0.8 : 0,
            }}
          >
            <g className="tb-blink" style={{ ["--blink" as string]: `${e.blink}s` }}>
              <ellipse cx={-7} cy={0} rx={2.6} ry={2} fill="#d9d9ff" />
              <ellipse cx={7} cy={0} rx={2.6} ry={2} fill="#d9d9ff" />
            </g>
          </g>
        );
      })}

      {/* darkness: three layered rings, each with a hole that follows the torch */}
      {RINGS.map(({ r, opacity }) => (
        <path
          key={r}
          className="tb-ease"
          d={`M-3000 -3000H3000V3000H-3000Z M${-r} 0 a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`}
          fill="#000"
          fillRule="evenodd"
          opacity={opacity}
          style={{ transform: `translate(${cx - 6}px, ${cy + 4}px) scale(${scale})` }}
        />
      ))}

      {/* door beacon stays above the darkness so you always see where you're headed */}
      <rect x={612} y={92} width={5} height={58} fill="#e0a040" opacity={0.75} />
      {/* red tint for a moment after a wrong key */}
      <rect width={W} height={H} fill="#ff0000" opacity={flash ? 0.25 : 0} />
    </svg>
  );
}
