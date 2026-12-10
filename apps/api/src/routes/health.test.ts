import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from '../app.js';

describe('GET /api/health', () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  afterEach(async () => {
    await app.close();
  });

  it("répond que l'API est en forme avec sa version", async () => {
    app = await buildApp({ version: '1.2.3' });

    const response = await app.inject({ method: 'GET', url: '/api/health' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({ status: 'ok', version: '1.2.3' });
  });

  it('renvoie une 404 pour une route inconnue', async () => {
    app = await buildApp();

    const response = await app.inject({ method: 'GET', url: '/api/inconnue' });

    expect(response.statusCode).toBe(404);
  });
});
