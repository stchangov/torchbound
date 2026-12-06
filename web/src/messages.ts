// Story lines for the start and end screens. One is picked at random each time.
// Start lines always end on the torch, because the next line says "type to keep it burning."

export const startLines = [
  "the castle is dark. your torch will not last.",
  "rain hammers the gate behind you. your torch hisses in the cold.",
  "something breathes in the dark ahead. only your torch keeps it back.",
  "the stone walls are wet with cold. your torch is already fading.",
  "these halls have been silent for a hundred years. your torch burns low.",
];

export const caughtLines = [
  "the torch went out, and the dark closed in.",
  "the last ember died. something was already there.",
  "the flame sputtered, and the corridor swallowed you.",
  "you heard it breathing before the light was gone.",
  "the dark was patient. it always is.",
];

export const escapedLines = [
  "you made it out. something in the dark is still watching.",
  "the door gives way, and cold air finds your face.",
  "daylight. behind you, the corridor falls silent.",
  "you escaped, but the castle remembers you.",
  "the torch gutters out just as you step outside.",
];

export function pickLine(lines: string[]): string {
  return lines[Math.floor(Math.random() * lines.length)];
}
