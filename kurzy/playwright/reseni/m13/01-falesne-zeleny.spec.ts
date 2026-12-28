/**
 * ============================================
 * Vzorové řešení m13-c01 · Falešně zelený test
 * ============================================
 * Lekce: M13 · Kdy test lže (m13-l01)
 *
 * Spuštění:
 *   npx playwright test reseni/m13/01-falesne-zeleny.spec.ts
 *   $env:ESHOP_BUG="doprava-hranice"; npx playwright test reseni/m13/01-falesne-zeleny.spec.ts
 *
 * Co bylo špatně: původní aserce ověřovaly jen to, že je „Celkem“ vidět a že
 * obsahuje „Kč“. To platí pro jakoukoli částku, takže test prošel i s bugem
 * (zdarma už od 901 Kč). Dobrá aserce má stanovenou očekávanou hodnotu
 * ze specifikace, ne z aplikace.
 *
 * Očekávané hodnoty (specifikace: doprava 99 Kč, od 1 000 Kč včetně zdarma):
 *   998 Kč zboží  -> pod hranicí -> 998 + 99 = 1 097 Kč, zbývá 2 Kč
 *   1 098 Kč zboží -> nad hranicí -> doprava zdarma, 1 098 Kč
 * Přesně 1 000 Kč se z ceníku složit nedá (ceny končí na 99), 998 Kč je
 * nejbližší hodnota pod hranicí. Právě tu bug „zdarma už od 901 Kč“ pokazí.
 */
import { test, expect, type Page } from '@playwright/test';

/** Přihlásí uživatele tester přes API (M10); cookies sdílí i stránka. */
async function prihlas(page: Page) {
  const odpoved = await page.request.post('/api/login', {
    data: { username: 'tester', password: 'test123' },
  });
  expect(odpoved.ok()).toBe(true);
}

/** Vloží do košíku produkt přes API a vrátí se, až server položku přijal. */
async function pridejDoKosiku(page: Page, productId: number, quantity: number) {
  const odpoved = await page.request.post('/api/cart/add', {
    data: { productId, quantity },
  });
  expect(odpoved.ok()).toBe(true);
}

test('pod hranicí se účtuje doprava 99 Kč', async ({ page }) => {
  await prihlas(page);
  await pridejDoKosiku(page, 5, 2); // 2× QA T-Shirt = 998 Kč

  await page.goto('/cart.html');

  // Přesná částka včetně dopravy: 998 + 99. Chybná logika ukáže 998 Kč.
  await expect(page.getByTestId('cart-total')).toHaveText('1 097 Kč');
  // Zbývající částka do dopravy zdarma je druhý pohled na stejné pravidlo.
  await expect(page.getByText('Do dopravy zdarma zbývá 2 Kč')).toBeVisible();
});

test('nad hranicí je doprava zdarma', async ({ page }) => {
  await prihlas(page);
  await pridejDoKosiku(page, 7, 1); // Selenium vs Playwright Poster, 199 Kč
  await pridejDoKosiku(page, 8, 1); // USB-C Hub, 899 Kč: dohromady 1 098 Kč

  await page.goto('/cart.html');

  // Žádná doprava navíc: „Celkem“ se rovná ceně zboží.
  await expect(page.getByTestId('cart-total')).toHaveText('1 098 Kč');
  await expect(page.getByText('Zdarma')).toBeVisible();
});
