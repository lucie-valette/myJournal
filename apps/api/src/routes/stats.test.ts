import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';

describe('statistiques des cases', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    app = await buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  const check = (date: string, habitId: number) =>
    app.inject({
      method: 'PUT',
      url: `/api/checks/${date}/${habitId}`,
      payload: { checked: true },
    });

  it('donne les jours cochés, le total et les séries de chaque case', async () => {
    for (const date of ['2026-12-10', '2026-12-11', '2026-12-12']) {
      await check(date, 2);
    }
    await check('2026-12-01', 1);

    const response = await app.inject({
      method: 'GET',
      url: '/api/stats/habits?from=2026-12-01&to=2026-12-13',
    });

    expect(response.statusCode).toBe(200);
    const stats = response.json();
    expect(stats).toHaveLength(3);
    expect(stats.find((stat: { habitId: number }) => stat.habitId === 2)).toEqual({
      habitId: 2,
      sectionId: 2,
      dates: ['2026-12-10', '2026-12-11', '2026-12-12'],
      total: 3,
      current: 3,
      best: 3,
    });
    expect(stats.find((stat: { habitId: number }) => stat.habitId === 1)).toMatchObject({
      total: 1,
      current: 0,
      best: 1,
    });
  });

  it('refuse une période de plus de deux ans', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/api/stats/habits?from=2020-01-01&to=2026-12-13',
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().details[0].message).toMatch(/2 ans/);
  });
});
