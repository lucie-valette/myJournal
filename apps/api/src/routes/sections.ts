import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { parse } from '../lib/validation.js';
import { createSectionsRepository } from '../repositories/sections.js';

const idParams = z.object({ id: z.coerce.number().int().positive() });

const name = z.string().trim().min(1, 'Le nom est obligatoire').max(40, '40 caractères maximum');
const label = z
  .string()
  .trim()
  .min(1, 'Le libellé est obligatoire')
  .max(80, '80 caractères maximum');
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Couleur attendue au format #RRGGBB');
const emoji = z.string().trim().max(16);

const sectionBody = z.object({ name, color, emoji: emoji.optional() });
const sectionChanges = z.object({
  name: name.optional(),
  color: color.optional(),
  emoji: emoji.optional(),
});
const habitBody = z.object({ label });
const moveBody = z.object({ direction: z.enum(['up', 'down']) });

export const sectionsRoutes: FastifyPluginAsync = async (app) => {
  const sections = createSectionsRepository(app.db);

  app.get('/api/sections', async () => sections.list());

  app.post('/api/sections', async (request, reply) => {
    const input = parse(sectionBody, request.body);
    return reply.code(201).send(sections.createSection(input));
  });

  app.patch('/api/sections/:id', async (request) => {
    const { id } = parse(idParams, request.params);
    return sections.updateSection(id, parse(sectionChanges, request.body ?? {}));
  });

  app.delete('/api/sections/:id', async (request, reply) => {
    const { id } = parse(idParams, request.params);
    sections.deleteSection(id);
    return reply.code(204).send();
  });

  app.post('/api/sections/:id/move', async (request) => {
    const { id } = parse(idParams, request.params);
    const { direction } = parse(moveBody, request.body);
    return sections.moveSection(id, direction);
  });

  app.post('/api/sections/:id/habits', async (request, reply) => {
    const { id } = parse(idParams, request.params);
    const { label } = parse(habitBody, request.body);
    return reply.code(201).send(sections.createHabit(id, label));
  });

  app.patch('/api/habits/:id', async (request) => {
    const { id } = parse(idParams, request.params);
    const { label } = parse(habitBody, request.body);
    return sections.updateHabit(id, label);
  });

  app.delete('/api/habits/:id', async (request, reply) => {
    const { id } = parse(idParams, request.params);
    sections.deleteHabit(id);
    return reply.code(204).send();
  });

  app.post('/api/habits/:id/move', async (request) => {
    const { id } = parse(idParams, request.params);
    const { direction } = parse(moveBody, request.body);
    return sections.moveHabit(id, direction);
  });
};
