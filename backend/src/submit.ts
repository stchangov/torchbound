import type { LambdaFunctionURLEvent } from "aws-lambda";

const isNotNegativeNumber = (n: unknown) => typeof n === "number" && n >= 0;

export const handler = async (event: LambdaFunctionURLEvent) => {
  let data;
  try {
    data = JSON.parse(event.body ?? "{}");
  } catch {
    return { statusCode: 400, body: "bad JSON" };
  }
  // Check data
  if (typeof data.userId !== "string" || data.userId === "") {
    return { statusCode: 400, body: "bad userId" };
  }

  // Check if keyStats is an object
  if (typeof data.keyStats !== "object" || data.keyStats === null) {
    return { statusCode: 400, body: "bad keyStats" };
  }

  // Check the keys
  for (const [key, stat] of Object.entries(data.keyStats)) {
    if (key.length !== 1) {
      return { statusCode: 400, body: "bad key" };
    }

    if (typeof stat !== "object" || stat === null) {
      return { statusCode: 400, body: "bad stat" };
    }

    const s = stat as Record<string, unknown>;
    
    if (
      !isNotNegativeNumber(s.attempts) ||
      !isNotNegativeNumber(s.errors) ||
      !isNotNegativeNumber(s.totalMs)
    ) {
      return { statusCode: 400, body: "`bad numbers for key ${key}`" };
    }
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "hello from submit" }),
  };
};
