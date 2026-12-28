/**
 * ============================================
 * Cvičení m05-c01 · Přepiš lokátory na user-facing
 * ============================================
 * Lekce: M5 · Proč na lokátorech stojí všechno (m05-l01)
 *
 * SITUACE
 *   Kolega napsal pět testů e-shopu. Všechny jsou zelené. Lokátory ale
 *   vybíral v DevTools podle CSS tříd (.btn-primary, .product-card, …).
 *   Vývojáři mezitím ohlásili refaktoring frontendu: CSS třídy se přejmenují,
 *   uživatel nepozná žádný rozdíl. Tvůj úkol: připravit testy tak, aby
 *   refaktoring přežily.
 *
 * ZADÁNÍ (mini test case)
 *   Předpoklady: e-shop běží (Playwright si ho případně spustí sám).
 *   Kroky:
 *     1. Spusť soubor a ověř, že je zelený (5 passed).
 *     2. Spusť ho s bugem „refaktor-css“ (příkaz níže) a podívej se, jak padá.
 *     3. Přepiš KAŽDÝ lokátor označený // TODO na user-facing lokátor:
 *        nejdřív zkus getByRole, jinak vol podle druhu prvku (pole formuláře
 *        getByLabel, text getByText); getByTestId až když to takhle nejde.
 *        page.locator('…') s CSS by v souboru nakonec neměl zůstat.
 *     4. Kroky testů a očekávané výsledky NEMĚŇ – mění se jen způsob,
 *        jak prvky hledáš. Pokud se očekávaný text přesune do lokátoru
 *        (getByText), ověř, že je prvek vidět (toBeVisible).
 *   Očekávaný výsledek: testy projdou na zdravém e-shopu I s bugem „refaktor-css“.
 *
 * JAK ZAČÍT
 *   - Roli a přístupné jméno prvku zjistíš v DevTools → Accessibility (M2)
 *     nebo v UI Mode / VS Code přes „Pick locator“ (M3). Nástroj nabídne
 *     přednostně data-testid, pokud ho prvek má; o volbě rozhoduješ ty.
 *   - Pozor na test 1: tlačítko „Prohlédnout produkty“ je v HTML odkaz <a>,
 *     ale atribut role mu dává jinou roli. Rozhoduje role, ne značka.
 *   - Některé CSS lokátory v souboru by refaktoring přežily (#username, h1).
 *     Přepiš je taky – v lekci je vysvětleno proč.
 *
 * JAK SPUSTIT (v terminálu VS Code, ve složce projektu)
 *   npx playwright test cviceni/m05/01-prepis-lokatory.spec.ts
 *   s bugem:
 *   $env:ESHOP_BUG="refaktor-css"; npx playwright test cviceni/m05/01-prepis-lokatory.spec.ts
 *   Remove-Item Env:ESHOP_BUG
 *
 * Po dokončení ověř cvičení v učebnici. Učebnice test spustí normálně
 * a pak se změnou „refaktor-css“ – a v obou případech musí projít.
 */
import { test, expect } from '@playwright/test';

test('z domovské stránky se tlačítkem dostanu do katalogu', async ({ page }) => {
  await page.goto('/');

  // TODO: přepiš – tlačítko „Prohlédnout produkty“ v úvodní sekci
  await page.locator('.hero .btn-primary').click();

  // TODO: přepiš – hlavní nadpis stránky
  await expect(page.locator('h1')).toHaveText('Produkty');
});

test('katalog zobrazí všech 8 produktů', async ({ page }) => {
  await page.goto('/products.html');

  // TODO: přepiš – karty produktů (v HTML je to <article>, má i data-testid)
  await expect(page.locator('.product-card')).toHaveCount(8);
});

test('ikona košíku v hlavičce otevře košík', async ({ page }) => {
  await page.goto('/products.html');

  // TODO: přepiš – odkaz s ikonou košíku v hlavičce (nemá viditelný text,
  //       ale má přístupné jméno – zjisti jaké)
  await page.locator('.cart-link').click();

  // TODO: přepiš
  await expect(page.locator('h1')).toHaveText('Nákupní košík');
});

test('dlaždice kategorie Knihy zobrazí jen knihy', async ({ page }) => {
  await page.goto('/');

  // TODO: přepiš – první dlaždice v sekci „Kategorie produktů“ (Knihy)
  await page.locator('.category-card').first().click();

  // TODO: přepiš
  await expect(page.locator('h1')).toHaveText('Knihy');
  // TODO: přepiš
  await expect(page.locator('.product-card')).toHaveCount(2);
  // TODO: přepiš – názvy produktů na kartách (v HTML nadpisy <h3>).
  //       Pole v toHaveText znamená: „prvků je přesně tolik a mají tyhle texty v tomhle pořadí“.
  await expect(page.locator('.product-card .product-name')).toHaveText(['Playwright Handbook', 'TypeScript Masterclass']);
});

test('přihlášený uživatel vidí pozdrav se svým jménem', async ({ page }) => {
  await page.goto('/login.html');

  // TODO: přepiš všechny tři lokátory (pole a tlačítko formuláře)
  await page.locator('#username').fill('tester');
  await page.locator('#password').fill('test123');
  await page.locator('form .btn-primary').click();

  // Po přihlášení e-shop ukáže toast a zhruba za 1 s přesměruje na domovskou
  // stránku; pozdrav se vykreslí až tam. Aserce na to počká sama (víc v M6).
  // TODO: přepiš – pozdrav v hlavičce
  await expect(page.locator('.user-greeting')).toHaveText('Ahoj, Test Analytik!');
});
