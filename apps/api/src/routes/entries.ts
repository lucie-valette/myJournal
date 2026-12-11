import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { isoDate, parse } from '../lib/validation.js';
import { createEntriesRepository } from '../repositories/entries.js';

const MAX_MOODS = 5;

const dateParams = z.object({ date: isoDate });

const rangeQuery = z
  .object({ from: isoDate, to: isoDate })
  .refine(({ from, to }) => from <= to, { message: '« from » doit précéder « to »' });

const entryBody = z.object({
  text: z.string().max(20_000, 'Texte trop long (20 000 caractères maximum)').optional(),
  moods: z
    .array(z.string().trim().min(1).max(16))
    .max(MAX_MOODS, `${MAX_MOODS} emojis maximum par jour`)
    .transform((moods) => [...new Set(moods)])
    .optional(),
});

export const entriesRoutes: FastifyPluginAsync = async (app) => {
  const entries = createEntriesRepository(app.db);

  app.get('/api/entries', async (request) => {
    const { from, to } = parse(rangeQuery, request.query);
    return entries.list(from, to);
  });

  app.get('/api/entries/:date', async (request) => {
    const { date } = parse(dateParams, request.params);
    return entries.get(date);
  });

  app.put('/api/entries/:date', async (request) => {
    const { date } = parse(dateParams, request.params);
    const changes = parse(entryBody, request.body ?? {});
    return entries.save(date, changes);
  });
};
