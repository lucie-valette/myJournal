import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { isoDate, parse } from '../lib/validation.js';
import { createChecksRepository } from '../repositories/checks.js';
import { NotFoundError, createSectionsRepository } from '../repositories/sections.js';

const rangeQuery = z
  .object({ from: isoDate, to: isoDate })
  .refine(({ from, to }) => from <= to, { message: '« from » doit précéder « to »' });

const checkParams = z.object({
  date: isoDate,
  habitId: z.coerce.number().int().positive(),
});

const checkBody = z.object({ checked: z.boolean() });

export const checksRoutes: FastifyPluginAsync = async (app) => {
  const checks = createChecksRepository(app.db);
  const sections = createSectionsRepository(app.db);

  app.get('/api/checks', async (request) => {
    const { from, to } = parse(rangeQuery, request.query);
    return checks.list(from, to);
  });

  app.put('/api/checks/:date/:habitId', async (request) => {
    const { date, habitId } = parse(checkParams, request.params);
    const { checked } = parse(checkBody, request.body);
    if (!sections.habitExists(habitId)) {
      throw new NotFoundError(`Case ${habitId} introuvable`);
    }
    return checks.set(date, habitId, checked);
  });
};
