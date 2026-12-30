/**
 * ============================================
 * Cvičení m11-c01 · E-shop na mobilu – VZOROVÉ ŘEŠENÍ
 * ============================================
 * Lekce: M11 · playwright.config.ts do detailu (m11-l01)
 *
 * Proč takhle:
 *   - test.use({ ...devices['Pixel 7'] }) je NA NEJVYŠŠÍ ÚROVNI souboru.
 *     Popis zařízení obsahuje i defaultBrowserType – a ten nejde nastavit
 *     uvnitř test.describe (Playwright by kvůli němu musel spustit nový
 *     worker s jiným prohlížečem). Pixel 7 používá Chromium, takže test
 *     poběží i tam, kde je nainstalované jen Chromium. iPhone by si vynutil
 *     WebKit (viz lekce).
 *   - Ověřujeme to, co se na mobilu v e-shopu OPRAVDU mění (CSS media queries
 *     max-width: 900px a 768px a mřížka produktů), ne „že se stránka načte“.
 *   - Rozložení měříme přes boundingBox(). Je to jednorázové čtení (ne
 *     web-first), proto před ním vždy počkáme web-first asercí, až je prvek
 *     vidět – stejný princip jako v M6 u textContent().
 */
import { test, expect, devices, type Locator } from '@playwright/test';

// Celý soubor běží jako Pixel 7: viewport 412 × 839, isMobile, hasTouch,
// mobilní user agent, Chromium.
test.use({ ...devices['Pixel 7'] });

/**
 * Počká, až je prvek vidět, a vrátí jeho obdélník na stránce
 * (x, y = levý horní roh v pixelech, width, height).
 */
async function obdelnik(lokator: Locator) {
  await expect(lokator).toBeVisible();
  const box = await lokator.boundingBox();
  // boundingBox() vrací null, když prvek nemá rozměry. Po toBeVisible()
  // by to nastat nemělo – kdyby ano, chceme srozumitelnou chybu, ne
  // „Cannot read properties of null“.
  if (!box) throw new Error('Prvek nemá na stránce žádný obdélník.');
  return box;
}

test('test opravdu běží jako mobil', async ({ page, isMobile }) => {
  // Kontrola předpokladu: kdyby někdo test.use smazal, ostatní testy by
  // měřily desktop a jejich selhání by bylo matoucí.
  expect(isMobile).toBe(true);
  expect(page.viewportSize()?.width).toBeLessThanOrEqual(768);
});

test('hlavní menu zůstane viditelné, jen se zalomí pod logo', async ({ page }) => {
  await page.goto('/');
  const navigace = page.getByRole('navigation', { name: 'Hlavní navigace' });

  // E-shop nemá „hamburger“ – všechny odkazy musí zůstat vidět i na mobilu.
  for (const nazev of ['Domů', 'Produkty', 'Kontakt', 'O nás']) {
    await expect(navigace.getByRole('link', { name: nazev, exact: true })).toBeVisible();
  }

  // Media query přesune seznam odkazů (order: 3; width: 100 %) na vlastní
  // řádek POD logo. Na desktopu jsou logo a menu v jednom řádku.
  const logo = await obdelnik(page.getByRole('link', { name: 'Domovská stránka' }));
  const menu = await obdelnik(navigace.getByRole('list'));
  expect(menu.y).toBeGreaterThanOrEqual(logo.y + logo.height);
});

test('produkty jsou pod sebou v jednom sloupci', async ({ page }) => {
  await page.goto('/products.html');
  const karty = page.getByTestId('product-card');
  // Nejdřív počkat na data z API – jinak bychom měřili prázdnou mřížku.
  await expect(karty).toHaveCount(8);

  const prvni = await obdelnik(karty.nth(0));
  const druha = await obdelnik(karty.nth(1));
  // Jeden sloupec = druhá karta začíná pod první a má stejný levý okraj.
  // (Na desktopu 1280 px jsou vedle sebe 2 karty.) nth() je tu v pořádku:
  // neptáme se na konkrétní produkt, ale na pořadí v mřížce.
  expect(druha.x).toBe(prvni.x);
  expect(druha.y).toBeGreaterThanOrEqual(prvni.y + prvni.height);
});

test('na detailu produktu je obrázek nad názvem', async ({ page }) => {
  await page.goto('/product.html?id=6');
  // Media query mění dva sloupce (obrázek | informace) na jeden.
  const obrazek = await obdelnik(page.getByTestId('product-detail-image'));
  const nazev = await obdelnik(page.getByRole('heading', { name: 'Bug Mug', level: 1 }));
  expect(nazev.y).toBeGreaterThanOrEqual(obrazek.y + obrazek.height);
});

test('na dotykovém displeji jde menu ovládat klepnutím', async ({ page }) => {
  await page.goto('/');
  // tap() funguje jen v kontextu s hasTouch: true (Pixel 7 ho má). Na
  // desktopu by skončil chybou „The page does not support tap“.
  await page
    .getByRole('navigation', { name: 'Hlavní navigace' })
    .getByRole('link', { name: 'Produkty', exact: true })
    .tap();
  await expect(page).toHaveURL(/\/products\.html$/);
  await expect(page.getByRole('heading', { name: 'Produkty', level: 1 })).toBeVisible();
});
