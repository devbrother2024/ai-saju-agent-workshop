export type AppConfig = {
  port: number;
  claudeModel?: string;
  anthropicApiKey?: string;
};

export function loadConfig(environment: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = Number(environment.PORT ?? "4173");
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    throw new Error("PORT must be an integer between 1024 and 65535");
  }

  return {
    port,
    claudeModel: environment.CLAUDE_MODEL?.trim() || undefined,
    anthropicApiKey: environment.ANTHROPIC_API_KEY?.trim() || undefined
  };
}

