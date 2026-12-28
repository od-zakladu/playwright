/**
 * ============================================
 * Vzorové řešení m13-c02 · Množství v košíku
 * ============================================
 * Lekce: M13 · Ověř, že test hlídá (m13-l02)
 *
 * Spuštění:
 *   npx playwright test reseni/m13/02-mnozstvi-v-kosiku.spec.ts
 *
 * Změna množství musí být vidět v řádku, v součtu i v počítadle a musí přežít
 * obnovení stránky. Každá aserce proto má očekávanou hodnotu spočítanou
 * ze specifikace:
 *   Bug Mug 299 Kč, 3 ks  -> řádek 897 Kč
 *   zboží 897 Kč < 1 000 Kč -> doprava 99 Kč -> Celkem 996 Kč
 *   počítadlo v hlavičce = 3 kusy
 * Poslední krok načte košík znovu: změna musí přežít obnovení stránky,
 * tedy musí být uložená na serveru, ne jen zobrazená.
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

test('změna množství na 3 ks přepočítá řádek, souhrn i počítadlo', async ({ page }) => {
  await prihlas(page);
  await pridejDoKosiku(page, 6, 1); // Bug Mug, 299 Kč

  await page.goto('/cart.html');
  const radek = page.locator('.cart-item').filter({
    has: page.getByRole('heading', { name: 'Bug Mug' }),
  });
  await expect(radek.getByRole('spinbutton', { name: 'Množství' })).toHaveValue('1');

  await radek.getByRole('spinbutton', { name: 'Množství' }).fill('3');
  await radek.getByRole('spinbutton', { name: 'Množství' }).press('Enter');

  // Množství v poli, cena řádku: 3 × 299 = 897 Kč.
  await expect(radek.getByRole('spinbutton', { name: 'Množství' })).toHaveValue('3');
  await expect(radek.getByText('897 Kč')).toBeVisible();
  // Souhrn: 3 kusy za 897 Kč, doprava 99 Kč, celkem 897 + 99 = 996 Kč.
  await expect(page.getByText('Položky (3)')).toBeVisible();
  await expect(page.getByTestId('cart-total')).toHaveText('996 Kč');
  // Počítadlo v hlavičce počítá kusy, ne druhy zboží.
  await expect(page.getByTestId('cart-count')).toHaveText('3');
});

test('změněné množství zůstane po obnovení stránky', async ({ page }) => {
  await prihlas(page);
  await pridejDoKosiku(page, 6, 1); // Bug Mug, 299 Kč

  await page.goto('/cart.html');
  const pole = page.getByRole('spinbutton', { name: 'Množství' });
  await pole.fill('3');
  await pole.press('Enter');
  await expect(page.getByTestId('cart-count')).toHaveText('3');

  // Přečtení košíku znovu ze serveru: změna musí být uložená, ne jen zobrazená.
  await page.reload();

  await expect(page.getByRole('spinbutton', { name: 'Množství' })).toHaveValue('3');
  await expect(page.getByTestId('cart-total')).toHaveText('996 Kč');
  await expect(page.getByTestId('cart-count')).toHaveText('3');
});
