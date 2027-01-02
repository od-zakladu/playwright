/**
 * ============================================
 * PŘÍKLAD: Po přihlášení zůstane uživatel v e-shopu
 * ============================================
 *
 * Adresu, kam se po přihlášení vrátit, nese parametr `redirect`. Odkaz na
 * přihlášení může poslat kdokoli, proto cizí adresa skončí na domovské stránce.
 */

import { test, expect, type Page } from '@playwright/test';

async function prihlasSe(page: Page, redirect: string) {
  await page.goto('/login.html?redirect=' + encodeURIComponent(redirect));
  await page.getByLabel('Uživatelské jméno').fill('tester');
  await page.getByRole('textbox', { name: 'Heslo' }).fill('test123');
  await page.getByRole('button', { name: 'Přihlásit se' }).click();
}

const ciziAdresy = [
  'https://cizi-web.invalid/',
  '//cizi-web.invalid/',
  '/\\cizi-web.invalid/',
  '\\\\cizi-web.invalid/',
  '/\t/cizi-web.invalid/',
  '\n//cizi-web.invalid/',
  'javascript:document.body.append("spusteno")',
  ' java\nscript:document.body.append("spusteno")',
  'data:text/html,cizi',
  'http://[neplatna',
];

for (const adresa of ciziAdresy) {
  test(`redirect ${JSON.stringify(adresa)} skončí na domovské stránce`, async ({ page }) => {
    await prihlasSe(page, adresa);
    await expect(page).toHaveURL('/');
  });
}

for (const adresa of ['/cart.html', '/product.html?id=6#popis', 'cart.html']) {
  test(`redirect ${adresa} vrátí uživatele na stránku e-shopu`, async ({ page }) => {
    await prihlasSe(page, adresa);
    await expect(page).toHaveURL(new RegExp('/' + adresa.replace(/^\//, '').replace(/[.?]/g, '\\$&') + '$'));
  });
}

test('adresa e-shopu s cizím webem v cestě zůstane v e-shopu', async ({ page, baseURL }) => {
  // Kdyby se z adresy vzala jen cesta, zbylo by //cizi-web.invalid/, tedy cizí web
  await prihlasSe(page, baseURL + '//cizi-web.invalid/');
  await expect(page).toHaveURL(baseURL + '//cizi-web.invalid/');
});
