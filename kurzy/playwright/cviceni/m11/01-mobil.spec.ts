/**
 * ============================================
 * Cvičení m11-c01 · E-shop na mobilu
 * ============================================
 * Lekce: M11 · playwright.config.ts do detailu (m11-l01)
 *
 * SITUACE
 *   Product owner chce mít jistotu, že e-shop jde používat na telefonu.
 *   Vývojáři tvrdí, že web je „responzivní“. Co to konkrétně znamená, popisuje
 *   lekce podle CSS (styles.css, @media (max-width: 768px)):
 *     - navigace se zalomí: seznam odkazů spadne na vlastní řádek pod logo,
 *       ale zůstane celý vidět (žádné „hamburger“ menu),
 *     - produkty na /products.html jsou v jednom sloupci pod sebou,
 *     - na detailu produktu je obrázek NAD názvem (na desktopu vedle sebe),
 *     - ovládá se prstem (klepnutí = tap).
 *
 * ZADÁNÍ (mini test case)
 *   Předpoklady: celý soubor běží v emulaci telefonu Pixel 7.
 *   Kroky a očekávané výsledky: viz TODO u jednotlivých testů. Řádek
 *   s throw v každém testu po doplnění smaž.
 *
 * JAK ZAČÍT
 *   1. Doplň test.use(...) pod importy (TODO 1). Proč zrovna Pixel 7 a ne
 *      iPhone a proč na nejvyšší úrovni souboru, vysvětluje lekce.
 *   2. Pomocná funkce obdelnik() je připravená – vrací pozici a rozměry prvku
 *      (x, y, width, height). Souřadnice y roste směrem DOLŮ.
 *   3. „B je pod A“ znamená: B.y >= A.y + A.height.
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m11/01-mobil.spec.ts
 *   (s --headed uvidíš úzké okno telefonu)
 *
 * Pak ověř v učebnici. Ověření spustí test i s bugem „refaktor-css“
 * (přejmenované CSS třídy) – dobře napsaný test musí zůstat zelený.
 */
import { test, expect, devices, type Locator } from '@playwright/test';

// TODO 1: Nastav pro celý soubor emulaci zařízení Pixel 7.
//         (rozbal popis zařízení z objektu devices do test.use)

/**
 * Počká, až je prvek vidět, a vrátí jeho obdélník na stránce.
 * Hotové – jen použij: const box = await obdelnik(page.getBy...(...));
 */
async function obdelnik(lokator: Locator) {
  await expect(lokator).toBeVisible();
  const box = await lokator.boundingBox();
  if (!box) throw new Error('Prvek nemá na stránce žádný obdélník.');
  return box;
}

test('test opravdu běží jako mobil', async ({ page, isMobile }) => {
  // Kontrola předpokladu (hotové). Dokud nesplníš TODO 1, tenhle test selže.
  expect(isMobile).toBe(true);
  expect(page.viewportSize()?.width).toBeLessThanOrEqual(768);
});

test('hlavní menu zůstane viditelné, jen se zalomí pod logo', async ({ page }) => {
  await page.goto('/');
  const navigace = page.getByRole('navigation', { name: 'Hlavní navigace' });

  // TODO 2: Ověř, že odkazy Domů, Produkty, Kontakt a O nás v navigaci jsou
  //         vidět. (Tip: pole názvů + for...of z M4; exact: true.)

  // TODO 3: Změř logo (odkaz s přístupným jménem „Domovská stránka“)
  //         a seznam odkazů v navigaci (role list) a ověř, že seznam
  //         začíná až pod logem.
  throw new Error('TODO: ověř odkazy v menu a jeho polohu pod logem');
});

test('produkty jsou pod sebou v jednom sloupci', async ({ page }) => {
  await page.goto('/products.html');
  const karty = page.getByTestId('product-card');

  // TODO 4: Počkej, až se načte všech 8 karet (proč nejdřív čekat?).

  // TODO 5: Změř první a druhou kartu. Ověř, že druhá má stejné x
  //         a začíná pod první.
  throw new Error('TODO: ověř, že karty produktů jsou pod sebou');
});

test('na detailu produktu je obrázek nad názvem', async ({ page }) => {
  await page.goto('/product.html?id=6');

  // TODO 6: Změř obrázek (data-testid „product-detail-image“) a nadpis
  //         produktu „Bug Mug“ (nadpis 1. úrovně). Ověř, že nadpis je pod
  //         obrázkem.
  throw new Error('TODO: ověř, že nadpis je pod obrázkem');
});

test('na dotykovém displeji jde menu ovládat klepnutím', async ({ page }) => {
  await page.goto('/');

  // TODO 7: V hlavní navigaci KLEPNI (tap, ne click) na odkaz „Produkty“.
  // TODO 8: Ověř URL /products.html a nadpis 1. úrovně „Produkty“.
  throw new Error('TODO: klepni na odkaz a ověř cílovou stránku');
});
