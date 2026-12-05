export type Config = {
  submitUrl: string;
  statsUrl: string;
};

export async function loadConfig(): Promise<Config> {
  const response = await fetch("/config.json");
  return response.json();
}
