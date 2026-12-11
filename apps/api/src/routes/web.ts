import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import fastifyStatic from '@fastify/static';
import type { FastifyPluginAsync } from 'fastify';

export interface WebOptions {
  /** Dossier contenant le build du front (index.html + assets). */
  root: string;
}

/**
 * Sert l'application web et renvoie index.html pour les routes du front
 * (/jour, /calendrier…), afin que le rechargement d'une page fonctionne.
 */
export const webRoutes: FastifyPluginAsync<WebOptions> = async (app, { root }) => {
  const webRoot = resolve(root);
  if (!existsSync(resolve(webRoot, 'index.html'))) {
    app.log.warn(`Aucun build du front trouvé dans ${webRoot}, seule l'API est servie.`);
    return;
  }

  await app.register(fastifyStatic, {
    root: webRoot,
    wildcard: false,
    setHeaders(reply, path) {
      // Les assets générés par Vite sont versionnés : on peut les garder longtemps en cache.
      if (path.includes('/assets/')) {
        reply.header('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  });

  app.setNotFoundHandler((request, reply) => {
    if (request.method !== 'GET' || request.url.startsWith('/api/')) {
      return reply.code(404).send({ message: 'Ressource introuvable' });
    }
    return reply.type('text/html').sendFile('index.html');
  });
};
