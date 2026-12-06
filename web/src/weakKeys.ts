import type { KeyStat } from "../../shared/types";

export function getWeakKeys(
  stats: Record<string, KeyStat>,
  count: number,
): string[] {
  const scored: { key: string; score: number }[] = [];

  for (const key in stats) {
    const s = stats[key];
    if (key === " " || s.attempts < 3) continue;
    const errorRate = s.errors / s.attempts;
    const avgMs = s.totalMs / s.attempts;
    scored.push({ key, score: errorRate + avgMs / 5000 });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((item) => item.key);
}
