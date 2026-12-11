import { join } from 'node:path';
import { buildApp } from './app.js';
import { loadConfig } from './config.js';

const config = loadConfig();

const app = await buildApp({
  databasePath: join(config.dataDir, 'myjournal.db'),
  version: config.version,
  webDir: config.webDir,
  logger: { level: config.logLevel },
});

const shutdown = async (signal: string) => {
  app.log.info(`Signal ${signal} reçu, arrêt du serveur…`);
  await app.close();
  process.exit(0);
};

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

try {
  await app.listen({ host: config.host, port: config.port });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
