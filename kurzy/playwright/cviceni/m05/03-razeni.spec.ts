/**
 * ============================================
 * Cvičení m05-c03 · Řazení podle ceny
 * ============================================
 * Lekce: M5 · Filtrování, řetězení a více prvků (m05-l03)
 *
 * SITUACE
 *   Řazení katalogu podle ceny je v regresní sadě jako ruční test case
 *   „seřaď a projdi očima, jestli ceny jdou popořadě“. Automatizuj ho tak,
 *   aby test ověřil pořadí VŠECH cen, ne jen první.
 *
 * ZADÁNÍ (dva mini test casy)
 *   TC1 Cena: nejnižší
 *     Kroky: otevři katalog, počkej na načtení 8 produktů, v „Řadit podle“
 *     vyber „Cena: nejnižší“.
 *     Očekávaný výsledek: první je nejlevnější produkt (Selenium vs Playwright
 *     Poster) a ceny všech 8 karet jdou vzestupně.
 *   TC2 Cena: nejvyšší
 *     Totéž s „Cena: nejvyšší“: první je Testing Laptop, ceny jdou sestupně.
 *
 * JAK ZAČÍT
 *   1. Dopiš funkci naCislo – převede text ceny z karty („25 999 Kč“) na číslo
 *      (25999). Pozor: mezera mezi tisíci je nezlomitelná mezera, ne obyčejná.
 *      Nejjednodušší je zahodit všechno, co není číslice: text.replace(/\D/g, '')
 *      a výsledek převést funkcí Number(...).
 *   2. Ceny všech karet přečteš jedním voláním allTextContents() na lokátoru
 *      cen (karta má cenu označenou data-testid="product-price").
 *   3. POZOR na časování: allTextContents() nečeká – přečte, co je na stránce
 *      právě teď. Po výběru řazení se seznam načítá znovu ze serveru. Proto
 *      nejdřív web-first asercí počkej, až má první karta očekávaný nadpis,
 *      a teprve pak čti ceny. (Proč, vysvětluje lekce.)
 *   4. Ověř, že cen je 8 a že je každá větší než 0 (tím se pozná nefunkční
 *      naCislo). Potom porovnej pole s jeho seřazenou kopií:
 *      [...ceny].sort((a, b) => a - b)   → vzestupně
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m05/03-razeni.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="razeni-ceny"; npx playwright test cviceni/m05/03-razeni.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: projde na zdravém e-shopu a s bugem „Řazení podle ceny
 * je obráceně“ musí aspoň jeden test spadnout.
 */
import { test, expect } from '@playwright/test';

/** Převede text ceny z karty, např. „2 499 Kč“, na číslo 2499. */
function naCislo(text: string): number {
  // TODO: doplň (viz JAK ZAČÍT, bod 1)
  return 0;
}

test.describe('Řazení katalogu podle ceny', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products.html');
    // Výchozí stav: katalog je načtený (8 karet). Bez toho bychom mohli
    // vybrat řazení dřív, než doběhne první načtení seznamu.
    await expect(page.getByRole('article')).toHaveCount(8);
  });

  test('Cena: nejnižší řadí od nejlevnějšího', async ({ page }) => {
    // TODO: v seznamu „Řadit podle“ vyber „Cena: nejnižší“

    // TODO: počkej, až má první karta nadpis „Selenium vs Playwright Poster“
    //       (lokátor karet + .first() + getByRole('heading') + toHaveText)

    // TODO: přečti texty všech cen (allTextContents) a převeď je na čísla (map + naCislo)

    // TODO: ověř, že cen je 8, každá je větší než 0 a jsou seřazené vzestupně
    //       (toEqual se seřazenou kopií)
  });

  test('Cena: nejvyšší řadí od nejdražšího', async ({ page }) => {
    // TODO: totéž pro „Cena: nejvyšší“ – první je „Testing Laptop“, ceny sestupně
  });
});
