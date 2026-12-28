/**
 * ============================================
 * Vzorové řešení m10-c03 · Mockování a odposlech seznamu produktů
 * ============================================
 * Lekce: M10 · Mockování a odposlech sítě (m10-l03)
 * Zadání: cviceni/m10/03-mock-produkty.spec.ts
 */
import { test, expect } from '@playwright/test';

test.describe('Stránka Produkty – stavy, které na serveru nevyrobíš', () => {
  test('prázdný katalog zobrazí „Žádné produkty nenalezeny“', async ({ page }) => {
    // Route PŘED goto: products.html volá /api/products hned po načtení.
    // Vzor '**/api/products*': hvězdička pokryje „?…“ za cestou, ale ne další „/“,
    // takže detail /api/products/1 nezachytí.
    await page.route('**/api/products*', async (route) => {
      // Tvar odpovědi kopíruje skutečné API (success, products, total).
      // Mock v jiném tvaru než skutečnost testuje fikci.
      await route.fulfill({ json: { success: true, products: [], total: 0 } });
    });

    await page.goto('/products.html');

    // Nejdřív hláška: „0 produktů“ a žádná karta platí i před načtením seznamu.
    await expect(page.getByRole('heading', { name: 'Žádné produkty nenalezeny' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '0 produktů' })).toBeVisible();
    await expect(page.getByTestId('product-card')).toHaveCount(0);
  });

  test('chyba serveru zobrazí chybovou hlášku', async ({ page }) => {
    // Textové tělo, ne JSON: response.json() ve stránce vyhodí výjimku a stránka
    // skončí v catch větvi s hláškou. Stav 500 s JSON { success: false }
    // stránka neošetřuje (nález popsaný v lekci).
    await page.route('**/api/products*', async (route) => {
      await route.fulfill({ status: 500, contentType: 'text/plain', body: 'Internal Server Error' });
    });

    await page.goto('/products.html');

    await expect(page.getByText('Nepodařilo se načíst produkty.')).toBeVisible();
    await expect(page.getByTestId('product-card')).toHaveCount(0);
  });
});

test('výběr kategorie pošle na API parametr category', async ({ page }) => {
  await page.goto('/products.html');
  // Výchozí stav: první odpověď už přišla, takže ji waitForResponse níž
  // nezamění za tu po výběru.
  await expect(page.getByTestId('product-card')).toHaveCount(8);

  // Promise PŘED akcí: požadavek odchází hned po změně selectu.
  const odpovedSKategorii = page.waitForResponse('**/api/products*');
  await page.getByLabel('Kategorie').selectOption('Elektronika');
  const odpoved = await odpovedSKategorii;

  // searchParams.get vrací dekódovanou hodnotu, u „oblečení“ by v adrese bylo
  // oble%C4%8Den%C3%AD.
  expect(new URL(odpoved.url()).searchParams.get('category')).toBe('elektronika');

  // Odposlech sám o sobě v UI nic neověří.
  await expect(page.getByTestId('product-card')).toHaveCount(3);
});

test('řazení od nejnižší ceny dá na první místo nejlevnější produkt', async ({ page }) => {
  // Bez mocku: pořadí určuje server a právě to se tady ověřuje.
  await page.goto('/products.html');
  await expect(page.getByTestId('product-card')).toHaveCount(8);

  const serazenaOdpoved = page.waitForResponse('**/api/products*');
  await page.getByLabel('Řadit podle').selectOption('Cena: nejnižší');
  const odpoved = await serazenaOdpoved;

  expect(new URL(odpoved.url()).searchParams.get('sort')).toBe('price-asc');

  // Parametr sám nestačí: stránka ho může poslat správně a server řadit špatně.
  await expect(page.getByTestId('product-card').first().getByRole('heading')).toHaveText(
    'Selenium vs Playwright Poster',
  );
});
