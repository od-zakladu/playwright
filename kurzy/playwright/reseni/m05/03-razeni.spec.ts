/**
 * ============================================
 * Vzorové řešení m05-c03 · Řazení podle ceny
 * ============================================
 * Lekce: M5 · Filtrování, řetězení a více prvků (m05-l03)
 *
 * Spuštění:
 *   npx playwright test reseni/m05/03-razeni.spec.ts
 *   $env:ESHOP_BUG="razeni-ceny"; npx playwright test reseni/m05/03-razeni.spec.ts
 */
import { test, expect } from '@playwright/test';

/** Převede text ceny z karty, např. „2 499 Kč“, na číslo 2499. */
function naCislo(text: string): number {
  // \D = „cokoli, co není číslice“, g = všechny výskyty. Zahodí tím
  // nezlomitelné mezery (U+00A0) mezi tisíci i „Kč“. Funguje jen pro celé
  // koruny – e-shop desetinná místa nezobrazuje, takže to stačí.
  return Number(text.replace(/\D/g, ''));
}

test.describe('Řazení katalogu podle ceny', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products.html');
    // Výchozí stav: katalog je načtený. Bez toho by se výběr řazení mohl
    // potkat s prvním (neseřazeným) načtením seznamu.
    await expect(page.getByRole('article')).toHaveCount(8);
  });

  test('Cena: nejnižší řadí od nejlevnějšího', async ({ page }) => {
    await page.getByLabel('Řadit podle').selectOption('Cena: nejnižší');

    // Synchronizační bod: před výběrem je první Playwright Handbook, takže
    // aserce začne platit až po překreslení (počet 8 karet platí už předtím).
    // .first() je tu v pořádku: pořadí je přesně to, co testujeme. Míří se na
    // nadpis, aby hláška při selhání ukázala jen název, ne celý text karty.
    const karty = page.getByRole('article');
    await expect(karty.first().getByRole('heading')).toHaveText('Selenium vs Playwright Poster');

    // Teď je seznam překreslený (e-shop ho vymění najednou), takže
    // jednorázové čtení všech cen je bezpečné.
    const texty = await page.getByTestId('product-price').allTextContents();
    const ceny = texty.map(naCislo);

    // Kontroly počtu a hodnot chrání před falešným úspěchem: prázdné pole i
    // pole samých NaN (rozbitý převod) by porovnáním níže prošly.
    expect(ceny).toHaveLength(8);
    for (const cena of ceny) expect(cena).toBeGreaterThan(0);
    // sort() mění pole na místě, proto řadíme kopii ([...ceny]).
    // (a, b) => a - b řadí čísla; bez ní by sort řadil jako text („199“, „25999“, „299“…).
    expect(ceny).toEqual([...ceny].sort((a, b) => a - b));
  });

  test('Cena: nejvyšší řadí od nejdražšího', async ({ page }) => {
    await page.getByLabel('Řadit podle').selectOption('Cena: nejvyšší');

    await expect(page.getByRole('article').first().getByRole('heading')).toHaveText('Testing Laptop');

    const ceny = (await page.getByTestId('product-price').allTextContents()).map(naCislo);
    expect(ceny).toHaveLength(8);
    for (const cena of ceny) expect(cena).toBeGreaterThan(0);
    // b - a = sestupně
    expect(ceny).toEqual([...ceny].sort((a, b) => b - a));
  });
});
