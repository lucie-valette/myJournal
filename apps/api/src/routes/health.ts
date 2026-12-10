import type { FastifyPluginAsync } from 'fastify';

export interface HealthOptions {
  version: string;
}

export const healthRoutes: FastifyPluginAsync<HealthOptions> = async (app, { version }) => {
  app.get('/api/health', async () => ({
    status: 'ok',
    version,
    uptime: Math.round(process.uptime()),
  }));
};
