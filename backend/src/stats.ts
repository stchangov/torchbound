import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";
import type { LambdaFunctionURLEvent } from "aws-lambda";
import type { KeyStat } from "../../shared/types";

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));

export const handler = async (event: LambdaFunctionURLEvent) => {
  const userId = event.queryStringParameters?.userId;

  if (!userId) {
    return { statusCode: 400, body: "missing userId" };
  }

  const result = await db.send(
    new QueryCommand({
      TableName: process.env.TABLE_NAME,
      KeyConditionExpression: "userId = :u",
      ExpressionAttributeValues: { ":u": userId },
    }),
  );

  const keyStats: Record<string, KeyStat> = {};

  for (const item of result.Items ?? []) {
    keyStats[item.key] = {
      attempts: item.attempts,
      errors: item.errors,
      totalMs: item.totalMs,
    };
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ keyStats }),
  };
};
