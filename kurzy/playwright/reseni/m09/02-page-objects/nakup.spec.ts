/**
 * ============================================
 * Vzorové řešení m09-c02 · Nákup přes Page Objecty
 * ============================================
 * Lekce: M9 · Page Object v praxi (m09-l02)
 * Zadání: cviceni/m09/02-page-objects/nakup.spec.ts
 */
import { test, expect } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';
import { ProductPage } from './pages/ProductPage';
import { CartPage } from './pages/CartPage';

test.describe('Nákup – košík počítá cenu za všechny kusy', () => {
  test('3× Bug Mug: Celkem 996 Kč včetně dopravy', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    // Arrange – předpoklad: přihlášený uživatel
    await loginPage.otevri();
    await loginPage.prihlas('tester', 'test123');

    // Act – test čte jako kroky test casu, technické detaily jsou v třídách
    await productPage.otevri(6);
    await productPage.pridejDoKosiku(3);
    await cartPage.otevri();

    // Assert – aserce jsou v testu: je na první pohled vidět, co test ověřuje.
    // Množství ověřujeme kvůli diagnostice: když selže cena, víme hned, jestli
    // se do košíku vůbec dostaly 3 kusy (chyba v přidání vs. chyba ve výpočtu).
    await expect(cartPage.mnozstvi('Bug Mug')).toHaveValue('3');
    await expect(cartPage.celkem).toHaveText('996 Kč');
  });

  test('2× TypeScript Masterclass: doprava zdarma, Celkem 1 598 Kč', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await loginPage.otevri();
    await loginPage.prihlas('tester', 'test123');

    await productPage.otevri(2);
    await productPage.pridejDoKosiku(2);
    await cartPage.otevri();

    await expect(cartPage.mnozstvi('TypeScript Masterclass')).toHaveValue('2');
    // 2 × 799 = 1 598 ≥ 1 000 → doprava zdarma. S bugem „kosik-soucet“ by
    // e-shop počítal 799 + 99 = 898 Kč.
    await expect(cartPage.celkem).toHaveText('1 598 Kč');
  });
});
