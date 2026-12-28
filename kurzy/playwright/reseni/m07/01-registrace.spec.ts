/**
 * ============================================
 * Vzorové řešení m07-c01 · Registrace podle test casu
 * ============================================
 * Lekce: M7 · Od test casu k automatizovanému testu (m07-l01)
 *
 * Převod test casu TC-REG-01. Komentáře říkají, proč je co převedené zrovna
 * takhle a co z test casu převedené záměrně není.
 *
 * Spuštění: npm run test:reseni -- m07-c01
 */
import { test, expect } from '@playwright/test';

test.describe('Registrace', () => {
  test(
    // Název se čte jako specifikace: kdo, co udělá a jaký je výsledek.
    'nový uživatel se zaregistruje a hned se může přihlásit',
    {
      // Tag říká, do které sady test patří: npx playwright test --grep "@smoke"
      tag: '@smoke',
      // Anotace nese vazbu na test case. Ukáže se v HTML reportu u testu.
      annotation: { type: 'TC', description: 'TC-REG-01' },
    },
    async ({ page }) => {
      // --- Arrange ---
      // Předpoklad „jméno v systému neexistuje“ zajišťují data, ne kontrola.
      // Server si uživatele pamatuje až do restartu, takže čas odlišuje běhy
      // a číslo workera testy, které běží souběžně ve stejné milisekundě.
      const jmeno = `novak${Date.now()}-${test.info().workerIndex}`;
      const heslo = 'Heslo123';
      await page.goto('/register.html');

      // --- Act: kroky 2 až 5 ---
      await page.getByLabel('Uživatelské jméno').fill(jmeno);
      await page.getByLabel('Email').fill(`${jmeno}@example.com`);
      // getByLabel('Heslo') nenajde „Potvrzení hesla“: to obsahuje „hesla“.
      await page.getByLabel('Heslo').fill(heslo);
      await page.getByLabel('Potvrzení hesla').fill(heslo);
      await page.getByLabel('Souhlasím s obchodními podmínkami').check();
      await page.getByRole('button', { name: 'Zaregistrovat se' }).click();

      // --- Assert: výsledek kroku 5 ---
      // Role alert, ne getByText: stejný text nese i toast, ten tu neověřujeme.
      const hlaska = page.getByRole('alert');
      await expect(hlaska).toContainText('Registrace úspěšná!');
      // „Formulář zmizí“ se ověřuje na poli. Tlačítko se po kliknutí přejmenuje,
      // takže lokátor podle jeho jména by ho „neviděl“ ještě před odpovědí.
      await expect(page.getByLabel('Uživatelské jméno')).toBeHidden();

      // --- Act: kroky 6 a 7 ---
      // Přes odkaz v hlášce, jak to popisuje test case, ne přes page.goto.
      await hlaska.getByRole('link', { name: 'přihlásit' }).click();
      await page.getByLabel('Uživatelské jméno').fill(jmeno);
      await page.getByLabel('Heslo').fill(heslo);
      await page.getByRole('button', { name: 'Přihlásit se' }).click();

      // --- Assert: výsledek kroku 7 ---
      // Přihlášení je důkaz, že účet existuje. Hláška to jen tvrdí.
      // Přesměrování přijde po 1 s, web-first aserce na něj počká.
      await expect(page).toHaveURL('/');
      await expect(page.getByText(`Ahoj, ${jmeno}!`)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Odhlásit' })).toBeVisible();
    },
  );
});
