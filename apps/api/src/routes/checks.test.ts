import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';

describe('cases cochées', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    app = await buildApp();
  });

  afterEach(async () => {
    await app.close();
  });

  const check = (date: string, habitId: number, checked: boolean) =>
    app.inject({ method: 'PUT', url: `/api/checks/${date}/${habitId}`, payload: { checked } });

  const listDecember = async () =>
    (await app.inject({ method: 'GET', url: '/api/checks?from=2026-12-01&to=2026-12-31' })).json();

  it('coche et décoche une case pour un jour', async () => {
    const response = await check('2026-12-12', 2, true);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ date: '2026-12-12', habitId: 2, checked: true });
    expect(await listDecember()).toEqual([{ date: '2026-12-12', habitId: 2 }]);

    await check('2026-12-12', 2, false);
    expect(await listDecember()).toEqual([]);
  });

  it('cocher deux fois la même case ne crée pas de doublon', async () => {
    await check('2026-12-12', 1, true);
    await check('2026-12-12', 1, true);

    expect(await listDecember()).toHaveLength(1);
  });

  it('liste les coches de la période demandée uniquement', async () => {
    await check('2026-11-30', 1, true);
    await check('2026-12-01', 1, true);
    await check('2026-12-31', 3, true);
    await check('2027-01-01', 3, true);

    expect(await listDecember()).toEqual([
      { date: '2026-12-01', habitId: 1 },
      { date: '2026-12-31', habitId: 3 },
    ]);
  });

  it('renvoie une 404 pour une case inconnue', async () => {
    const response = await check('2026-12-12', 999, true);

    expect(response.statusCode).toBe(404);
  });

  it('refuse un corps de requête invalide', async () => {
    const response = await app.inject({
      method: 'PUT',
      url: '/api/checks/2026-12-12/1',
      payload: { checked: 'oui' },
    });

    expect(response.statusCode).toBe(400);
  });
});
