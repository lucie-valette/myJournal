import type { FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import { isIsoDate } from './dates.js';

export const isoDate = z
  .string()
  .refine(isIsoDate, { message: 'Date attendue au format AAAA-MM-JJ' });

export class ValidationError extends Error {
  readonly statusCode = 400;

  constructor(readonly issues: z.core.$ZodIssue[]) {
    super('Données invalides');
  }
}

/** Valide une valeur avec un schéma zod ou lève une ValidationError (400). */
export function parse<T extends z.ZodType>(schema: T, value: unknown): z.infer<T> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new ValidationError(result.error.issues);
  }
  return result.data;
}

export function errorHandler(
  error: Error & { statusCode?: number },
  request: FastifyRequest,
  reply: FastifyReply,
) {
  if (error instanceof ValidationError) {
    return reply.code(400).send({
      message: error.message,
      details: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  const statusCode = error.statusCode ?? 500;
  if (statusCode >= 500) {
    request.log.error(error);
    return reply.code(500).send({ message: 'Erreur interne du serveur' });
  }
  return reply.code(statusCode).send({ message: error.message });
}
