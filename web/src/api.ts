import type { SubmitRequest } from "../../shared/types";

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
