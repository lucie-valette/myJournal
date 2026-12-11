export interface AppConfig {
  host: string;
  port: number;
  dataDir: string;
  webDir: string | undefined;
  version: string;
  logLevel: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const port = Number.parseInt(env.PORT ?? '3000', 10);
  if (Number.isNaN(port) || port <= 0 || port > 65535) {
    throw new Error(`PORT invalide : « ${env.PORT} »`);
  }

  return {
    host: env.HOST ?? '0.0.0.0',
    port,
    dataDir: env.DATA_DIR ?? './data',
    webDir: env.WEB_DIR,
    version: env.APP_VERSION ?? '0.0.0-dev',
    logLevel: env.LOG_LEVEL ?? 'info',
  };
}
