import { expect, test } from '@playwright/test';
import { today } from './helpers';

test.describe('page du jour', () => {
  test("ouvre la page d'aujourd'hui depuis l'accueil", async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(new RegExp(`/jour/${today()}$`));
    await expect(page.getByText("aujourd'hui", { exact: true })).toBeVisible();
  });

  test('enregistre les humeurs et le texte de la journée', async ({ page }, testInfo) => {
    // Un jour différent par projet et par tentative : les tests restent indépendants,
    // même quand la CI relance un test sur la même base.
    const offset = (testInfo.project.name === 'mobile' ? 1 : 0) + testInfo.retry * 2;
    const day = `2026-01-${String(14 + offset).padStart(2, '0')}`;
    await page.goto(`/jour/${day}`);

    await page.getByRole('button', { name: 'Ajouter 🥰' }).click();
    await page.getByRole('button', { name: 'Ajouter 📚' }).click();
    await page.getByLabel('Mon journal').fill('Partiel réussi, soirée crêpes avec Inès.');
    await expect(page.getByRole('status')).toHaveText('Enregistré');

    await page.reload();

    await expect(page.getByLabel('Mon journal')).toHaveValue(
      'Partiel réussi, soirée crêpes avec Inès.',
    );
    await expect(page.getByRole('button', { name: 'Retirer 🥰' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('passe au jour suivant et revient à aujourd’hui', async ({ page }) => {
    await page.goto('/jour/2026-01-14');

    await page.getByRole('link', { name: 'Jour suivant' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('jeudi 15 janvier');

    await page.getByRole('link', { name: "Revenir à aujourd'hui" }).click();
    await expect(page).toHaveURL(new RegExp(`/jour/${today()}$`));
  });
});
