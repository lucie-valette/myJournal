import Fastify, { type FastifyServerOptions } from 'fastify';
import { type Database, openDatabase, runMigrations } from './db/index.js';
import { errorHandler } from './lib/validation.js';
import { checksRoutes } from './routes/checks.js';
import { entriesRoutes } from './routes/entries.js';
import { healthRoutes } from './routes/health.js';
import { sectionsRoutes } from './routes/sections.js';
import { statsRoutes } from './routes/stats.js';
import { webRoutes } from './routes/web.js';

declare module 'fastify' {
  interface FastifyInstance {
    db: Database;
  }
}

export interface BuildAppOptions {
  /** Chemin du fichier SQLite, `:memory:` par défaut. */
  databasePath?: string;
  version?: string;
  /** Dossier du build du front à servir (optionnel). */
  webDir?: string;
  logger?: FastifyServerOptions['logger'];
}

export async function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({ logger: options.logger ?? false });

  const db = openDatabase(options.databasePath ?? ':memory:');
  const applied = runMigrations(db);
  if (applied.length > 0) {
    app.log.info({ migrations: applied }, 'Migrations appliquées');
  }

  app.decorate('db', db);
  app.addHook('onClose', async () => {
    db.close();
  });

  app.setErrorHandler(errorHandler);

  await app.register(healthRoutes, { version: options.version ?? '0.0.0-dev' });
  await app.register(entriesRoutes);
  await app.register(sectionsRoutes);
  await app.register(checksRoutes);
  await app.register(statsRoutes);

  if (options.webDir) {
    await app.register(webRoutes, { root: options.webDir });
  }

  return app;
}
