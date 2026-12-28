/** Hon na bugy · referenční řešení hon-4 (opakované přidání nezvýší množství). */
import { test, expect } from '@playwright/test';
import { prihlasApi } from './_spolecne';

test('druhé přidání stejného zboží zvýší množství v košíku', async ({ page }) => {
  await prihlasApi(page.request);
  await page.goto('/product.html?id=6');
  const pridat = page.getByRole('button', { name: 'Přidat do košíku' });
  await pridat.click();
  await expect(page.getByTestId('cart-count')).toHaveText('1');
  await pridat.click();
  await expect(page.getByTestId('cart-count')).toHaveText('2');
});
