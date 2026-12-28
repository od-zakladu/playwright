/** Hon na bugy · referenční řešení hon-2 (cena na detailu produktu). */
import { test, expect } from '@playwright/test';

test('detail produktu ukazuje stejnou cenu jako katalog', async ({ page }) => {
  await page.goto('/products.html');
  const karta = page.getByTestId('product-card').filter({ hasText: 'Bug Mug' });
  await expect(karta.getByTestId('product-price')).toHaveText(/299\s*Kč/);
  await karta.getByRole('link', { name: 'Detail' }).click();
  await expect(page.getByTestId('product-detail-name')).toHaveText('Bug Mug');
  await expect(page.getByTestId('product-detail-price')).toHaveText(/299\s*Kč/);
});
