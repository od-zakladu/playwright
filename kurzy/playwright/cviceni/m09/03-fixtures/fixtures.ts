/**
 * Vlastní fixtures pro e-shop – cvičení m09-c03
 * Zadání najdeš v nakup-fixtures.spec.ts ve stejné složce.
 *
 * Tento modul exportuje vlastní `test` (rozšířený o naše fixtures) a `expect`.
 * Testy pak importují z './fixtures', ne z '@playwright/test'.
 *
 * Page Objecty NEPÍŠEŠ znovu – používáš ty z m09-c02 (o složku vedle).
 * Proto musí být c02 hotové dřív než tohle cvičení.
 */
import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage } from '../02-page-objects/pages/LoginPage';
import { ProductPage } from '../02-page-objects/pages/ProductPage';
import { CartPage } from '../02-page-objects/pages/CartPage';

// Typ: jaké fixtures přidáváme a co test v každé z nich dostane.
type ObchodFixtures = {
  loginPage: LoginPage;
  productPage: ProductPage;
  cartPage: CartPage;
  prihlasenaStranka: Page;
};

export const test = base.extend<ObchodFixtures>({
  // Hotový vzor: fixture závisí na vestavěné fixture `page`, vytvoří Page Object
  // a předá ho testu přes use(). Po use() by mohl následovat úklid – tady není
  // potřeba, stránku po testu zavře sám Playwright (fixture `page`).
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  productPage: async ({ page }, use) => {
    // TODO 1: Stejně jako loginPage – předej testu new ProductPage(page).
  },

  cartPage: async ({ page }, use) => {
    // TODO 2: Předej testu new CartPage(page).
  },

  prihlasenaStranka: async ({ page, loginPage }, use) => {
    // TODO 3: Fixture postavená na jiné fixture (loginPage).
    //         Setup: otevři přihlášení a přihlas se jako tester / test123.
    //         Pak předej testu `page` přes await use(…), už přihlášenou.
    //         Teardown: odhlas se požadavkem await page.request.post('/api/logout').
  },
});

// Re-export, aby test mohl mít jediný import: { test, expect } from './fixtures'
export { expect };
