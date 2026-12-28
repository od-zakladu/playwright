/**
 * ============================================
 * Vzorové řešení m09-c03 · Fixtures pro Page Objecty a přihlášení
 * ============================================
 * Lekce: M9 · Fixtures (m09-l03)
 * Zadání: cviceni/m09/03-fixtures/nakup-fixtures.spec.ts
 */
import { test, expect } from './fixtures';

// prihlasenaStranka v těle nepoužíváme – stačí, že je v parametrech. Tím si
// ji test vyžádá a Playwright před testem provede její setup (přihlášení).
test('dva druhy zboží: počítadlo ukazuje 3 kusy a Celkem 896 Kč', async ({ prihlasenaStranka, productPage, cartPage }) => {
  await productPage.otevri(6);
  await productPage.pridejDoKosiku(2);
  await productPage.otevri(7);
  await productPage.pridejDoKosiku(1);

  await cartPage.otevri();

  // 2 druhy, 3 kusy: s bugem „kosik-pocitadlo“ ukáže počítadlo 2.
  await expect(cartPage.pocitadlo).toHaveText('3');
  await expect(cartPage.celkem).toHaveText('896 Kč');
});

// Bez prihlasenaStranka → přihlášení se vůbec nespustí (fixtures jsou líné).
test('nepřihlášený uživatel vidí v košíku výzvu k přihlášení', async ({ page, cartPage }) => {
  await cartPage.otevri();

  // `page` je tentýž objekt, který dostal CartPage v konstruktoru.
  await expect(page.getByText('Pro zobrazení košíku se prosím přihlaste.')).toBeVisible();
});
