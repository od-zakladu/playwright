/**
 * Vlastní fixtures pro e-shop – vzorové řešení m09-c03
 */
import { test as base, expect, type Page } from '@playwright/test';
import { LoginPage } from '../02-page-objects/pages/LoginPage';
import { ProductPage } from '../02-page-objects/pages/ProductPage';
import { CartPage } from '../02-page-objects/pages/CartPage';

type ObchodFixtures = {
  loginPage: LoginPage;
  productPage: ProductPage;
  cartPage: CartPage;
  prihlasenaStranka: Page;
};

export const test = base.extend<ObchodFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  // Kompozice: fixture závisí na `page` i na naší `loginPage`. Playwright z
  // parametrů pozná pořadí: page → loginPage → prihlasenaStranka.
  prihlasenaStranka: async ({ page, loginPage }, use) => {
    // setup – všechno před use()
    await loginPage.otevri();
    await loginPage.prihlas('tester', 'test123');

    // await je nutný: use() se „vrátí“ až po skončení testu. Bez await by
    // odhlášení níže proběhlo ještě během testu a smazalo mu session.
    await use(page);

    // teardown – všechno po use(). Browser context zahodí Playwright sám, ale
    // session na serveru by v paměti zůstala. page.request posílá stejné cookie
    // jako stránka, takže se odhlásí právě tahle session.
    await page.request.post('/api/logout');
  },
});

export { expect };
