/** Hon na bugy · referenční řešení hon-6 (registrace existujícího jména). */
import { test, expect } from '@playwright/test';
import { otevriRegistraci } from './_spolecne';

test('registrace s existujícím uživatelským jménem skončí chybou', async ({ page }) => {
  await otevriRegistraci(page);
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByLabel('Email').fill('tester-znovu@example.com');
  await page.getByLabel('Heslo *', { exact: true }).fill('tajne123');
  await page.getByLabel('Potvrzení hesla').fill('tajne123');
  await page.getByRole('checkbox', { name: /Souhlasím/ }).check();
  await page.getByRole('button', { name: /Zaregistrovat/ }).click();

  await expect(page.getByText('Uživatelské jméno již existuje')).toBeVisible();
  // Hláška o úspěchu je v DOM pořád, jen skrytá – proto role alert (skryté prvky role nemají)
  await expect(page.getByRole('alert').filter({ hasText: 'Registrace úspěšná' })).toBeHidden();
});
