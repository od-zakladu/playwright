/** Hon na bugy · referenční řešení hon-7 (PSČ se 4 číslicemi). */
import { test, expect } from '@playwright/test';
import { prihlasApi, pridej } from './_spolecne';

test('pokladna odmítne PSČ se 4 číslicemi', async ({ page }) => {
  await prihlasApi(page.request);
  await pridej(page.request, 6);
  await page.goto('/checkout.html');

  await page.getByLabel('Jméno a příjmení').fill('Test Analytik');
  await page.getByLabel('Ulice a číslo popisné').fill('Testovací 42');
  await page.getByLabel('PSČ').fill('1100');
  await page.getByLabel('Město').fill('Praha');
  await page.getByRole('radio', { name: /Platba kartou online/ }).check();
  await page.getByRole('checkbox', { name: /Souhlasím/ }).check();
  await page.getByRole('button', { name: 'Objednat a zaplatit' }).click();

  await expect(page.getByText('PSČ musí mít 5 číslic')).toBeVisible();
  await expect(page).toHaveURL(/checkout\.html/);
});
