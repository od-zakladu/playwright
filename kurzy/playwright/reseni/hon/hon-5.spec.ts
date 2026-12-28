/** Hon na bugy · referenční řešení hon-5 (heslo s 5 znaky projde). */
import { test, expect } from '@playwright/test';
import { otevriRegistraci, unikatni } from './_spolecne';

test('registrace odmítne heslo kratší než 6 znaků (hranice 5)', async ({ page }) => {
  const jmeno = unikatni('lovkyne');
  await otevriRegistraci(page);
  await page.getByLabel('Uživatelské jméno').fill(jmeno);
  await page.getByLabel('Email').fill(`${jmeno}@example.com`);
  await page.getByLabel('Heslo *', { exact: true }).fill('abcde');
  await page.getByLabel('Potvrzení hesla').fill('abcde');
  await page.getByRole('checkbox', { name: /Souhlasím/ }).check();
  await page.getByRole('button', { name: /Zaregistrovat/ }).click();

  await expect(page.getByText('Heslo musí mít alespoň 6 znaků').first()).toBeVisible();
  // Hláška o úspěchu je v DOM pořád, jen skrytá – proto role alert (skryté prvky role nemají)
  await expect(page.getByRole('alert').filter({ hasText: 'Registrace úspěšná' })).toBeHidden();
});
