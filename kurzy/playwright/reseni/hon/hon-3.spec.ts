/** Hon na bugy · referenční řešení hon-3 (Odebrat smaže jinou položku). */
import { test, expect } from '@playwright/test';
import { prihlasApi, pridej } from './_spolecne';

test('Odebrat smaže právě tu položku, u které se kliklo', async ({ page }) => {
  await prihlasApi(page.request);
  await pridej(page.request, 1); // Playwright Handbook
  await pridej(page.request, 6); // Bug Mug

  await page.goto('/cart.html');
  await page.getByRole('button', { name: 'Odebrat Bug Mug' }).click();

  await expect(page.getByRole('heading', { name: 'Bug Mug' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Playwright Handbook' })).toBeVisible();
});
