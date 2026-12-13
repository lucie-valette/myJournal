import { expect, test } from '@playwright/test';

test('affiche les humeurs dans le calendrier et ouvre la journée', async ({ page }, testInfo) => {
  const offset = (testInfo.project.name === 'mobile' ? 1 : 0) + testInfo.retry * 2;
  const day = `2026-02-${String(10 + offset).padStart(2, '0')}`;
  await page.goto(`/jour/${day}`);
  await page.getByRole('button', { name: 'Ajouter 🤩' }).click();
  await expect(page.getByRole('status')).toHaveText('Enregistré');

  await page.goto('/calendrier?mois=2026-02');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('février 2026');

  const cell = page.getByRole('gridcell', {
    name: new RegExp(`${Number(day.slice(-2))} février.*🤩`),
  });
  await expect(cell).toBeVisible();
  await cell.click();

  await expect(page).toHaveURL(new RegExp(`/jour/${day}$`));
});
