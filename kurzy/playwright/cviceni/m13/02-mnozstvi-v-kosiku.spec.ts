/**
 * ============================================
 * Cvičení m13-c02 · Množství v košíku
 * ============================================
 * Lekce: M13 · Ověř, že test hlídá (m13-l02)
 *
 * POŽADAVEK
 *   Přihlášený uživatel má v košíku 1× Bug Mug (299 Kč). Když v košíku změní
 *   množství té položky na 3 ks, platí:
 *     - pole Množství ukazuje 3,
 *     - cena řádku je 3 × 299 = 897 Kč,
 *     - souhrn ukazuje „Položky (3)“,
 *     - doprava je 99 Kč (zboží je pod 1 000 Kč), Celkem je 996 Kč,
 *     - počítadlo v hlavičce ukazuje 3 (počítá kusy),
 *     - změna zůstane i po obnovení stránky.
 *
 * ZADÁNÍ
 *   1. Doplň TODO v obou testech. Hodnoty spočítej ze specifikace, ne z toho,
 *      co ukazuje aplikace.
 *   2. Spusť soubor na zdravém e-shopu: musí být zelený.
 *   3. Před odevzdáním si polož u každé aserce otázku z lekce: „co by se
 *      muselo rozbít, aby tahle aserce zčervenala?“
 *
 * JAK ZAČÍT
 *   - Přihlášení a vložení Bug Mugu do košíku (přes API) je připravené.
 *   - Množství změníš v poli s popiskem „Množství“: vyplň hodnotu a potvrď
 *     klávesou Enter.
 *   - Používej web-first aserce (`toHaveText`, `toHaveValue`).
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m13/02-mnozstvi-v-kosiku.spec.ts
 *
 * Ověření v učebnici zkoumá, jestli test opravdu hlídá celý požadavek.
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
  // TODO: změň množství v poli „Množství“ na 3 a potvrď Enterem.

  // TODO: ověř množství v poli, cenu řádku a „Položky (3)“ v souhrnu.
  // TODO: ověř Celkem včetně dopravy (data-testid="cart-total").
  // TODO: ověř počítadlo v hlavičce (data-testid="cart-count").
});

test('změněné množství zůstane po obnovení stránky', async ({ page }) => {
  await prihlas(page);
  await pridejDoKosiku(page, 6, 1); // Bug Mug, 299 Kč

  await page.goto('/cart.html');
  // TODO: změň množství na 3 a počkej, až se změna v hlavičce projeví.

  // TODO: obnov stránku a ověř, že množství, Celkem i počítadlo platí dál.
});
