/**
 * ============================================
 * Vzorové řešení m06-c03 · Pomalý katalog bez pevného čekání
 * ============================================
 * Lekce: M6 · Čekání, timeouty a flaky testy (m06-l03)
 *
 * Princip: test nečeká „nějakou dobu“, ale na STAV, který očekává.
 * Web-first aserce kontrolují podmínku opakovaně (až do 5 s) a skončí
 * v okamžiku, kdy platí. Na rychlém serveru za pár milisekund, na pomalém
 * za 2,5 s – stejný kód, žádné hádání.
 *
 * Spuštění:
 *   npx playwright test reseni/m06/03-pomale-produkty.spec.ts
 *   $env:ESHOP_BUG="pomale-produkty"; npx playwright test reseni/m06/03-pomale-produkty.spec.ts
 */
import { test, expect } from '@playwright/test';

test.describe('Katalog produktů', () => {
  test('zobrazí všech 8 produktů', async ({ page }) => {
    await page.goto('/products.html');

    // Místo waitForTimeout + count(): aserce se opakuje, dokud karet není 8.
    // Během načítání vidí 0 karet (jen spinner) – to není chyba, jen „ještě ne“.
    await expect(page.getByRole('article')).toHaveCount(8);

    // Nadpis s počtem: před načtením ukazuje „0 produktů“, po načtení „8 produktů“.
    // textContent() + toContain by přečetl „0 produktů“ a hned selhal.
    await expect(page.getByRole('heading', { name: /^\d+ produktů$/ })).toHaveText('8 produktů');
  });

  test('hledání „hub“ najde jen USB-C Hub', async ({ page }) => {
    await page.goto('/products.html');

    await page.getByRole('searchbox', { name: 'Vyhledat produkt' }).fill('hub');

    // toHaveText s polem = „prvků je přesně tolik a mají tyto texty v tomto
    // pořadí“. Projde, až když je v seznamu jediná karta USB-C Hub. Mezistavy
    // (0 karet během načítání, 8 karet z prvního načtení, které ještě
    // nestihlo doběhnout) aserce přečká – jen je opakuje.
    await expect(page.getByRole('article').getByRole('heading')).toHaveText(['USB-C Hub']);
  });
});
