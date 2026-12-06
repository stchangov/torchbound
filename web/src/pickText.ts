import { sentences } from "./sentences";

export function pickText(weakKeys: string[], maxLetters: number): string {
  const scored = sentences.map((sentence, index) => {
    let count = 0;
    for (const letter of sentence) {
      if (weakKeys.includes(letter)) count++;
    }
    return { sentence, index, count };
  });

  scored.sort((a, b) => b.count - a.count);

  const picked: { sentence: string; index: number }[] = [];
  let total = 0;
  for (const item of scored) {
    if (total >= maxLetters) break;
    picked.push(item);
    total += item.sentence.length + 1;
  }

  picked.sort((a, b) => a.index - b.index);
  return picked.map((item) => item.sentence).join(" ");
}
