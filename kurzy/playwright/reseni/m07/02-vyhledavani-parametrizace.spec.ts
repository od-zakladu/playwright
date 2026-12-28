/**
 * ============================================
 * Vzorové řešení m07-c02 · Parametrizované vyhledávání
 * ============================================
 * Lekce: M7 · Izolace, hooky a testovací data (m07-l02)
 *
 * Spuštění: npx playwright test reseni/m07/02-vyhledavani-parametrizace.spec.ts
 * Seznam vzniklých testů: přidej --list
 */
import { test, expect } from '@playwright/test';
import { PRIPADY_HLEDANI } from './data/vyhledavani';

test.describe('Vyhledávání produktů', () => {
  // Hook stojí mimo smyčku: je jeden a platí pro všechny testy ve skupině.
  test.beforeEach(async ({ page }) => {
    await page.goto('/products.html');
  });

  // Smyčka běží při načítání souboru a zaregistruje jeden test na řádek dat.
  // Každý má vlastní výsledek a vlastní browser context, takže v poli ani
  // ve výpisu produktů nezůstane nic po předchozím dotazu.
  for (const pripad of PRIPADY_HLEDANI) {
    // Dotaz v názvu: název musí být jedinečný a ve výpisu má být vidět,
    // který řádek dat selhal.
    test(`hledání „${pripad.dotaz}“ (${pripad.popis})`, async ({ page }) => {
      await page.getByLabel('Vyhledat produkt').fill(pripad.dotaz);

      // Pole textů ověří počet, názvy i pořadí najednou a počká na výsledek.
      await expect(page.getByTestId('product-card').getByRole('heading')).toHaveText(pripad.ocekavane);
    });
  }

  // Prázdný výsledek má jiné očekávání (hlášku místo seznamu), proto není
  // řádkem tabulky.
  test('hledání „xyz“ bez shody ukáže hlášku', async ({ page }) => {
    await page.getByLabel('Vyhledat produkt').fill('xyz');

    // Nejdřív nadpis: „žádná karta“ platí i dřív, než se katalog načte.
    await expect(page.getByRole('heading', { name: 'Žádné produkty nenalezeny' })).toBeVisible();
    await expect(page.getByTestId('product-card')).toHaveCount(0);
  });
});
