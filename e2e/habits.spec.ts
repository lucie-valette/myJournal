import { expect, test } from '@playwright/test';
import { today } from './helpers';

test.describe('sections et cases', () => {
  test('crée une section, y ajoute une case et la coche dans la journée', async ({
    page,
  }, testInfo) => {
    const name = `Lecture ${testInfo.project.name}`;
    await page.goto('/cases');

    await page.getByLabel('Nom').fill(name);
    await page.getByTitle('Pêche').click();
    await page.getByRole('button', { name: 'Créer la section' }).click();

    const card = page.locator('.section-card', { hasText: name });
    await expect(card).toBeVisible();
    await card.getByPlaceholder(/Nouvelle case/).fill('Lire 20 pages');
    await card.getByRole('button', { name: 'Ajouter' }).click();
    await expect(card.getByLabel('Libellé de la case Lire 20 pages')).toBeVisible();

    await page.goto(`/jour/${today()}`);
    const section = page.getByRole('group', { name });
    await section.getByLabel('Lire 20 pages').check();
    await expect(section.getByLabel('Lire 20 pages')).toBeChecked();

    await page.reload();
    await expect(page.getByRole('group', { name }).getByLabel('Lire 20 pages')).toBeChecked();
  });

  test('retrouve la case cochée dans le suivi', async ({ page }) => {
    await page.goto(`/jour/${today()}`);
    await page.getByRole('group', { name: /Boire/ }).getByLabel("Boire 2 L d'eau").check();

    await page.getByRole('link', { name: /Suivi/ }).click();

    const cell = page
      .locator('.tracking-card', { hasText: 'Boire' })
      .locator(`[data-day="${today()}"]`);
    await expect(cell).toHaveAttribute('data-filled', 'true');
  });
});
