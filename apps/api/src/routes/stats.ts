import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { addDays } from '../lib/dates.js';
import { computeStreaks } from '../lib/streaks.js';
import { isoDate, parse } from '../lib/validation.js';
import { createChecksRepository } from '../repositories/checks.js';
import { createSectionsRepository } from '../repositories/sections.js';

const MAX_DAYS = 366 * 2;

const statsQuery = z
  .object({ from: isoDate, to: isoDate })
  .refine(({ from, to }) => from <= to, { message: '« from » doit précéder « to »' })
  .refine(({ from, to }) => addDays(from, MAX_DAYS) >= to, {
    message: 'Période trop longue (2 ans maximum)',
  });

export const statsRoutes: FastifyPluginAsync = async (app) => {
  const checks = createChecksRepository(app.db);
  const sections = createSectionsRepository(app.db);

  /**
   * Pour chaque case : les jours cochés sur la période, le total,
   * la série en cours et le record (calculés jusqu'à la fin de la période).
   */
  app.get('/api/stats/habits', async (request) => {
    const { from, to } = parse(statsQuery, request.query);
    const byHabit = new Map<number, string[]>();
    for (const check of checks.list(from, to)) {
      byHabit.set(check.habitId, [...(byHabit.get(check.habitId) ?? []), check.date]);
    }

    return sections.list().flatMap((section) =>
      section.habits.map((habit) => {
        const dates = byHabit.get(habit.id) ?? [];
        return {
          habitId: habit.id,
          sectionId: section.id,
          dates,
          total: dates.length,
          ...computeStreaks(dates, to),
        };
      }),
    );
  });
};
