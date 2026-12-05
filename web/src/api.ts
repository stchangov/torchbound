import type { KeyStat, SubmitRequest } from "../../shared/types";

export async function submitStats(submitUrl: string, request: SubmitRequest) {
  const response = await fetch(submitUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new Error(`submit failed: ${response.status}`);
  }
}

export async function getStats(
  statsUrl: string,
  userId: string,
): Promise<Record<string, KeyStat>> {
  const response = await fetch(`${statsUrl}?userId=${userId}`);

  if (!response.ok) {
    throw new Error(`stats failed: ${response.status}`);
  }

  const data = await response.json();
  return data.keyStats;
}
