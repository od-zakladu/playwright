/**
 * ============================================
 * PŘÍKLAD: Galerie fotek produktu
 * ============================================
 *
 * Druhá fotka na kartě (najetí myší, fokus, dotyk) a přepínání fotek na detailu.
 */

import { test, expect, type Locator, type Page } from '@playwright/test';

const PRODUKTY = [1, 2, 3, 4, 5, 6, 7, 8];

/** Sbírá adresy stažených fotek „v použití“. */
function sledujDruheFotky(page: Page): string[] {
  const adresy: string[] = [];
  page.on('request', (pozadavek) => {
    if (pozadavek.url().endsWith('-pouziti.webp')) adresy.push(new URL(pozadavek.url()).pathname);
  });
  return adresy;
}

/** Druhá fotka je pro uživatele jen dekorace (alt=""), proto ji hledáme podle třídy. */
const druhaFotka = (karta: Locator) => karta.locator('.photo-second');
const najdiKartu = (page: Page, nazev: string) => page.getByTestId('product-card').filter({ hasText: nazev });

for (const adresa of ['/', '/products.html']) {
  test(`druhá fotka se na ${adresa} stáhne a ukáže až po najetí myší`, async ({ page }) => {
    const druheFotky = sledujDruheFotky(page);
    await page.goto(adresa);
    const kniha = najdiKartu(page, 'Playwright Handbook');
    await kniha.scrollIntoViewIfNeeded();
    await expect(kniha.getByRole('img')).toHaveJSProperty('complete', true);
    expect(druheFotky).toEqual([]);

    await kniha.hover();
    await expect(druhaFotka(kniha)).toHaveCSS('opacity', '1');
    expect(druheFotky).toEqual(['/images/products/playwright-handbook-pouziti.webp']);
    // Pro uživatele i čtečku je na kartě pořád jeden obrázek
    await expect(kniha.getByRole('img')).toHaveCount(1);

    await page.mouse.move(0, 0);
    await expect(druhaFotka(kniha)).toHaveCSS('opacity', '0');
  });
}

test('druhou fotku ukáže i fokus z klávesnice', async ({ page }) => {
  await page.goto('/products.html');
  const hrnek = najdiKartu(page, 'Bug Mug');
  await page.getByRole('button', { name: 'Přidat QA T-Shirt do košíku' }).focus();
  await page.keyboard.press('Tab');

  await expect(hrnek.getByRole('link', { name: 'Detail' })).toBeFocused();
  await expect(druhaFotka(hrnek)).toHaveCSS('opacity', '1');
});

test('když se druhá fotka nenačte, zůstane první', async ({ page }) => {
  await page.route('**/*-pouziti.webp', (route) => route.abort());
  await page.goto('/products.html');
  const hrnek = najdiKartu(page, 'Bug Mug');
  const selhani = page.waitForEvent('requestfailed');
  await hrnek.hover();
  await selhani;

  await expect(hrnek.getByRole('img', { name: 'Bug Mug' })).toBeVisible();
  await expect(druhaFotka(hrnek)).toHaveCount(0);
});

test.describe('dotykové zařízení', () => {
  test.use({ isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });

  test('klepnutí na kartu druhou fotku nestahuje', async ({ page }) => {
    const druheFotky = sledujDruheFotky(page);
    await page.goto('/products.html');
    const hrnek = najdiKartu(page, 'Bug Mug');
    await hrnek.getByRole('button').tap();

    await expect(page.locator('.toast')).toBeVisible(); // klepnutí už e-shop zpracoval
    expect(druheFotky).toEqual([]);
    await expect(druhaFotka(hrnek)).toHaveCount(0);
  });

  test('náhled na detailu jde vybrat klepnutím a je dost velký', async ({ page }) => {
    await page.goto('/product.html?id=6');
    const nahled = page.getByRole('button', { name: 'Fotka: v použití' });
    const rozmery = await nahled.boundingBox();
    expect(rozmery!.width).toBeGreaterThanOrEqual(44);
    expect(rozmery!.height).toBeGreaterThanOrEqual(44);

    await nahled.tap();
    await expect(page.getByTestId('product-detail-image')).toHaveAttribute('src', /bug-mug-pouziti\.webp$/);
  });
});

test('náhledy na detailu přepínají velkou fotku', async ({ page }) => {
  await page.goto('/product.html?id=6');
  const fotka = page.getByAltText('Bug Mug');
  const celek = page.getByRole('button', { name: 'Fotka: celek' });
  const zblizka = page.getByRole('button', { name: 'Fotka: zblízka' });
  await expect(fotka).toHaveCount(1);
  await expect(celek).toHaveAttribute('aria-current', 'true');
  await zblizka.scrollIntoViewIfNeeded(); // jinak by se stránka posunula až při kliknutí
  const predtim = await fotka.boundingBox();

  await zblizka.click();
  await expect(fotka).toHaveAttribute('src', '/images/products/bug-mug-detail.webp');
  await expect(zblizka).toHaveAttribute('aria-current', 'true');
  await expect(celek).not.toHaveAttribute('aria-current');
  // Výměna neposune rozložení a obrázek produktu je pořád jeden
  expect(await fotka.boundingBox()).toEqual(predtim);
  await expect(page.getByRole('img', { name: 'Bug Mug' })).toHaveCount(1);
});

test('galerie se ovládá i z klávesnice', async ({ page }) => {
  await page.goto('/product.html?id=6');
  const fotka = page.getByTestId('product-detail-image');
  await page.getByRole('button', { name: 'Fotka: celek' }).focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(fotka).toHaveAttribute('src', /-detail\.webp$/);

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Fotka: v použití' })).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect(fotka).toHaveAttribute('src', /-pouziti\.webp$/);
});

test('při rychlém přepínání vyhraje poslední vybraná fotka', async ({ page }) => {
  await page.goto('/product.html?id=6');
  await page.getByRole('button', { name: 'Fotka: zblízka' }).click();
  await page.getByRole('button', { name: 'Fotka: v použití' }).click();
  await page.getByRole('button', { name: 'Fotka: celek' }).click();

  await expect(page.getByTestId('product-detail-image')).toHaveAttribute('src', /bug-mug\.webp$/);
  await expect(page.locator('[aria-current="true"]')).toHaveCount(1);
});

test('vrstvy pro prolnutí nebrání akcím přímo na fotce', async ({ page }) => {
  await page.goto('/products.html');
  const hrnek = najdiKartu(page, 'Bug Mug');
  await hrnek.hover();
  await expect(druhaFotka(hrnek)).toHaveCSS('opacity', '1');
  await hrnek.getByRole('img').click();

  await page.goto('/product.html?id=6');
  await page.getByAltText('Bug Mug').click();
});

test('když se další fotka na detailu nenačte, zůstane předchozí', async ({ page }) => {
  await page.route('**/*-detail.webp', (route) => route.abort());
  await page.goto('/product.html?id=6');
  const fotka = page.getByTestId('product-detail-image');
  const zblizka = page.getByRole('button', { name: 'Fotka: zblízka' });

  await page.getByRole('button', { name: 'Fotka: v použití' }).click();
  await expect(fotka).toHaveAttribute('src', /-pouziti\.webp$/);
  await zblizka.click();
  await expect(zblizka).not.toHaveAttribute('aria-current');
  await expect(page.getByRole('button', { name: 'Fotka: v použití' })).toHaveAttribute('aria-current', 'true');
  await expect(fotka).toHaveAttribute('src', /-pouziti\.webp$/);
});

test('s omezeným pohybem se nic neanimuje', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/products.html');
  const hrnek = najdiKartu(page, 'Bug Mug');
  await hrnek.hover();
  await expect(druhaFotka(hrnek)).toHaveCSS('opacity', '1');
  await expect(hrnek.getByRole('img')).toHaveCSS('transform', 'none');

  await page.goto('/product.html?id=6');
  await page.getByRole('button', { name: 'Fotka: zblízka' }).click();
  await expect(page.getByTestId('product-detail-image')).toHaveAttribute('src', /-detail\.webp$/);
  // Styly přechody zkracují na 0,01 ms, delší tu být nesmí
  const delky = await page.evaluate(() => document.getAnimations().map((a) => Number(a.effect!.getTiming().duration)));
  expect(delky.filter((ms) => ms > 1)).toEqual([]);
});

test('každý produkt má tři různé fotky', async ({ page }) => {
  for (const id of PRODUKTY) {
    await page.goto(`/product.html?id=${id}`);
    const nahledy = page.getByRole('group', { name: 'Výběr fotky' }).locator('img');
    await expect(nahledy).toHaveCount(3);
    for (const nahled of await nahledy.all()) await expect(nahled).toHaveJSProperty('naturalWidth', 1200);
    const adresy = await nahledy.evaluateAll((obrazky) => obrazky.map((o) => o.getAttribute('src')));
    expect(new Set(adresy).size).toBe(3);
  }
});
