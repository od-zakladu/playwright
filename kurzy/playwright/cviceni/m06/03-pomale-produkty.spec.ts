/**
 * ============================================
 * Cvičení m06-c03 · Pomalý katalog bez pevného čekání
 * ============================================
 * Lekce: M6 · Čekání, timeouty a flaky testy (m06-l03)
 *
 * SITUACE
 *   Testy katalogu níže napsal kolega. U něj na počítači jsou zelené.
 *   Na testovacím prostředí, kde je API pomalejší, ale „náhodně“ padají.
 *   Kolega navrhuje zvýšit čekání na 3 sekundy. Ty víš, že to není řešení.
 *
 * ZADÁNÍ
 *   Kroky:
 *     1. Spusť soubor normálně – je zelený.
 *     2. Spusť ho s bugem „pomale-produkty“ (API katalogu odpovídá za 2,5 s)
 *       – spadne. Přečti si hlášky: co test čekal a co dostal?
 *     3. Přepiš testy tak, aby NEPOUŽÍVALY waitForTimeout a aby kontroly
 *        stavu stránky byly web-first aserce (await expect(lokátor)…).
 *        Kroky a očekávané výsledky zůstávají stejné.
 *   Očekávaný výsledek: testy projdou normálně i s bugem „pomale-produkty“
 *   – a na zdravém e-shopu jsou rychlejší než teď.
 *
 * JAK ZAČÍT
 *   - Najdi všechna místa, kde test hodnotu „vyfotí“ jednou (count(),
 *     textContent(), allTextContents()) a pak ji porovná obyčejným expect.
 *     Každé takové místo nahraď asercí, která se opakuje: toHaveCount,
 *     toHaveText, toBeVisible…
 *   - toHaveText umí i pole: toHaveText(['A', 'B']) = přesně tyto texty
 *     v tomto pořadí.
 *   - Výchozí timeout asercí je 5 s, bug zpomalí odpověď na 2,5 s.
 *     Timeout tedy zvyšovat nemusíš.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m06/03-pomale-produkty.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="pomale-produkty"; npx playwright test cviceni/m06/03-pomale-produkty.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: testy musí projít na zdravém e-shopu I se zapnutou
 * změnou „Pomalé načítání produktů“ (typ stabilita).
 */
import { test, expect } from '@playwright/test';

test.describe('Katalog produktů', () => {
  test('zobrazí všech 8 produktů', async ({ page }) => {
    await page.goto('/products.html');

    // TODO: přepiš – pevné čekání „snad to bude stačit“
    await page.waitForTimeout(1000);

    // TODO: přepiš – jednorázové čtení počtu karet + obyčejný expect
    const pocet = await page.getByRole('article').count();
    expect(pocet).toBe(8);

    // TODO: přepiš – jednorázové čtení textu nadpisu s počtem výsledků
    // (regex: „číslo, mezera, produktů“ – jinak by se chytil i skrytý nadpis „Filtry produktů“)
    const nadpis = await page.getByRole('heading', { name: /^\d+ produktů$/ }).textContent();
    expect(nadpis).toContain('8 produktů');
  });

  test('hledání „hub“ najde jen USB-C Hub', async ({ page }) => {
    await page.goto('/products.html');

    await page.getByRole('searchbox', { name: 'Vyhledat produkt' }).fill('hub');

    // TODO: přepiš
    await page.waitForTimeout(1000);

    // TODO: přepiš – jednorázové čtení názvů všech nalezených produktů
    const nazvy = await page.getByRole('article').getByRole('heading').allTextContents();
    expect(nazvy).toEqual(['USB-C Hub']);
  });
});
