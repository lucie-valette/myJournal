import { expect, test } from '@playwright/test';

test("l'API répond et expose sa version", async ({ request }) => {
  const response = await request.get('/api/health');

  expect(response.ok()).toBe(true);
  expect(await response.json()).toMatchObject({ status: 'ok', version: expect.any(String) });
});
