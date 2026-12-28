/**
 * ============================================
 * Vzorové řešení m05-c02 · Filtry katalogu user-facing lokátory
 * ============================================
 * Lekce: M5 · getByRole a spol. v praxi (m05-l02)
 *
 * Spuštění:
 *   npx playwright test reseni/m05/02-formulare-lokatory.spec.ts
 *   $env:ESHOP_BUG="vyhledavani-velikost-pismen"; npx playwright test reseni/m05/02-formulare-lokatory.spec.ts
 */
import { test, expect } from '@playwright/test';

test.describe('Filtry katalogu', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products.html');
  });

  test('hledání nerozlišuje velikost písmen', async ({ page }) => {
    // <input type="search"> má roli „searchbox“. Popisek nad ním říká „Hledat“,
    // ale pole má navíc aria-label="Vyhledat produkt" – a aria-label má při
    // výpočtu přístupného jména přednost před <label>. Proto name: 'Vyhledat produkt'.
    // (name: 'Hledat' by taky prošlo, ale jen náhodou: „VyHLEDAT produkt“
    // obsahuje „hledat“ jako podřetězec. Na takové náhodě test nestavíme.)
    const hledat = page.getByRole('searchbox', { name: 'Vyhledat produkt' });
    await hledat.fill('playwright');

    // Malými písmeny záměrně – přesně to říká hlášení od PO. S bugem
    // „vyhledavani-velikost-pismen“ se nenajde nic a tahle aserce spadne.
    const karty = page.getByRole('article');
    await expect(karty).toHaveCount(2);

    // exact: true = celé jméno přesně, včetně velikosti písmen. Tady by prošlo
    // i bez něj (oba názvy jsou dost dlouhé, aby byly jednoznačné), ale ukazuje
    // záměr: chci právě tenhle produkt, ne „cokoli, co obsahuje Playwright“.
    await expect(page.getByRole('heading', { name: 'Playwright Handbook', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Selenium vs Playwright Poster', exact: true })).toBeVisible();
  });

  test('kategorie a maximální cena se kombinují', async ({ page }) => {
    // <select> má roli „combobox“; jméno má z <label for="category">.
    // getByLabel('Kategorie') by fungoval stejně dobře.
    await page.getByRole('combobox', { name: 'Kategorie' }).selectOption('Elektronika');

    // getByLabel('Cena') najde DVĚ pole (Cena od, Cena do) – podřetězec.
    // Celý popisek „Cena do“ je jednoznačný. <input type="number"> má roli
    // „spinbutton“, takže alternativa je getByRole('spinbutton', { name: 'Cena do' }).
    await page.getByLabel('Cena do').fill('1000');

    await expect(page.getByRole('article')).toHaveCount(1);
    await expect(page.getByRole('heading', { name: 'USB-C Hub' })).toBeVisible();
  });

  test('hledání bez výsledku ukáže hlášku', async ({ page }) => {
    // Pro ukázku jiný user-facing lokátor: placeholder. Dokumentace ho doporučuje
    // pro pole bez popisku; tohle pole přístupné jméno má, takže první volbou
    // zůstává getByRole z prvního testu.
    await page.getByPlaceholder('Název produktu').fill('kvantový počítač');

    // Hláška je nadpis <h3> → getByRole('heading'). getByText by fungoval
    // taky, ale role navíc ověřuje, že je to opravdu nadpis.
    await expect(page.getByRole('heading', { name: 'Žádné produkty nenalezeny' })).toBeVisible();
    // Pořadí asercí je důležité: „0 karet“ platí i v prvních milisekundách,
    // než se katalog vůbec načte. Teprve když je vidět hláška, víme, že
    // stránka zpracovala naše hledání – a „0 karet“ něco znamená.
    await expect(page.getByRole('article')).toHaveCount(0);
  });
});
