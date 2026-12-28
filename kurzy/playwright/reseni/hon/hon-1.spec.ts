/** Hon na bugy · referenční řešení hon-1 (kategorie s diakritikou). */
import { test, expect } from '@playwright/test';

test('filtr kategorie funguje i pro kategorie s diakritikou', async ({ page }) => {
  await page.goto('/products.html');
  await page.getByLabel('Kategorie').selectOption({ label: 'Oblečení' });
  await expect(page.getByRole('heading', { name: 'QA T-Shirt' })).toBeVisible();

  await page.getByLabel('Kategorie').selectOption({ label: 'Doplňky' });
  await expect(page.getByRole('heading', { name: 'Bug Mug' })).toBeVisible();
});
