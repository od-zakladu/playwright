/**
 * ============================================
 * Cvičení m13-c01 · Falešně zelený test
 * ============================================
 * Lekce: M13 · Kdy test lže (m13-l01)
 *
 * VÝSTUP AI: tenhle soubor je připravený návrh od AI asistenta. Vypadá úplně,
 * na zdravém e-shopu je zelený, ale hranici dopravy zdarma nehlídá.
 *
 * SPECIFIKACE
 *   Doprava stojí 99 Kč, od 1 000 Kč (včetně) za zboží je zdarma. „Celkem“
 *   v košíku (data-testid="cart-total") zahrnuje dopravu.
 *   Přesně 1 000 Kč se z ceníku poskládat nedá (všechny ceny končí na 99).
 *   Například 998 Kč (2× QA T-Shirt, pod hranicí) a 1 098 Kč (Poster + USB-C Hub, nad ní).
 *
 * ZADÁNÍ
 *   1. Spusť test na zdravém e-shopu: je zelený.
 *   2. Spusť ho s bugem „Doprava zdarma už pod hranicí 1 000 Kč“ (viz níže)
 *      a zjisti, že je zelený i tak. Takový test nic nehlídá.
 *   3. Zeptej se u každé aserce: „co by se muselo rozbít, aby zčervenala?“
 *   4. Přepiš aserce tak, aby ověřovaly přesné hodnoty ze specifikace
 *      (pod hranicí 1 097 Kč a doprava za 99 Kč, nad hranicí 1 098 Kč
 *      a doprava zdarma) a aby zčervenaly s bugem.
 *
 * JAK ZAČÍT
 *   - Hodnoty ze specifikace spočítej sám, ne z toho, co ukazuje aplikace.
 *   - Používej web-first aserce (`toHaveText`), ne `expect(await …).toBe…`.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m13/01-falesne-zeleny.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="doprava-hranice"; npx playwright test cviceni/m13/01-falesne-zeleny.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Ověření v učebnici: projde na zdravém e-shopu; s bugem „Doprava zdarma už
 * pod hranicí 1 000 Kč“ musí aspoň jeden test spadnout.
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

test('pod hranicí se účtuje doprava', async ({ page }) => {
  await prihlas(page);
  await pridejDoKosiku(page, 5, 2); // 2× QA T-Shirt = 998 Kč

  await page.goto('/cart.html');

  await expect(page.getByTestId('cart-total')).toBeVisible();
  await expect(page.getByText('Doprava')).toBeVisible();
  expect(await page.getByTestId('cart-total').textContent()).toContain('Kč');
});

test('nad hranicí je doprava zdarma', async ({ page }) => {
  await prihlas(page);
  await pridejDoKosiku(page, 7, 1); // Selenium vs Playwright Poster, 199 Kč
  await pridejDoKosiku(page, 8, 1); // USB-C Hub, 899 Kč: dohromady 1 098 Kč

  await page.goto('/cart.html');

  await expect(page.getByTestId('cart-total')).toBeVisible();
  await expect(page.getByText('Doprava')).toBeVisible();
  expect(await page.getByTestId('cart-total').textContent()).toContain('Kč');
});
