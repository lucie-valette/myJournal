import Fastify, { type FastifyServerOptions } from 'fastify';
import { healthRoutes } from './routes/health.js';

export interface BuildAppOptions {
  version?: string;
  logger?: FastifyServerOptions['logger'];
}

export async function buildApp(options: BuildAppOptions = {}) {
  const app = Fastify({ logger: options.logger ?? false });

  await app.register(healthRoutes, { version: options.version ?? '0.0.0-dev' });

  return app;
}
