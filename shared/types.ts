export interface KeyStat {
  attempts: number;
  errors: number;
  totalMs: number;
}

export interface SubmitRequest {
  userId: string;
  keyStats: Record<string, KeyStat>;
}
