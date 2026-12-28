/**
 * ============================================
 * Cvičení m10-c03 · Mockování a odposlech seznamu produktů
 * ============================================
 * Lekce: M10 · Mockování a odposlech sítě (m10-l03)
 *
 * SITUACE
 *   Stránka Produkty si seznam stahuje z GET /api/products. Prázdný katalog ani
 *   spadlý server na testovacím prostředí „na povel“ nevyrobíš. S page.route je
 *   podvrhneš přímo v prohlížeči. U třetího a čtvrtého testu nic nepodvrhuješ,
 *   jen sleduješ, na co se stránka serveru zeptala a co pak ukázala.
 *
 * PŘEDPOKLADY
 *   E-shop běží (spustí ho Playwright), přihlášení není potřeba. Katalog má
 *   8 produktů, z toho 3 v kategorii Elektronika. Nejlevnější je
 *   „Selenium vs Playwright Poster“.
 *
 * ZADÁNÍ – 4 testy
 *   1. Prázdný katalog
 *      Kroky: podvrhni { success: true, products: [], total: 0 }, otevři
 *      /products.html.
 *      Očekávaný výsledek: nadpis „Žádné produkty nenalezeny“, nadpis
 *      „0 produktů“, žádná produktová karta.
 *   2. Chyba serveru
 *      Kroky: podvrhni status 500 s textovým tělem „Internal Server Error“,
 *      otevři /products.html.
 *      Očekávaný výsledek: text „Nepodařilo se načíst produkty.“, žádná karta.
 *   3. Výběr kategorie (bez mocku, skutečný server)
 *      Kroky: otevři /products.html, počkej na 8 karet, v poli Kategorie vyber
 *      „Elektronika“.
 *      Očekávaný výsledek: adresa požadavku na /api/products nese parametr
 *      category=elektronika a na stránce jsou 3 karty.
 *   4. Řazení podle ceny (bez mocku, skutečný server)
 *      Kroky: otevři /products.html, počkej na 8 karet, v poli Řadit podle
 *      vyber „Cena: nejnižší“.
 *      Očekávaný výsledek: adresa požadavku nese parametr sort=price-asc a první
 *      karta má nadpis „Selenium vs Playwright Poster“.
 *
 * JAK ZAČÍT
 *   - page.route() zaregistruj PŘED page.goto(), seznam se načítá hned při
 *     otevření stránky.
 *   - Vzor URL: '**' + '/api/products*' (hvězdička na konci kvůli ?parametrům).
 *   - Testy 3 a 4: Promise z page.waitForResponse(…) ulož PŘED výběrem
 *     v seznamu (M6), pak vyber, pak await. Parametr přečti přes
 *     new URL(odpoved.url()).searchParams.get('category'), u řazení 'sort'.
 *   - Na konci každého testu smaž řádek throw new Error(…).
 *
 * JAK SPUSTIT
 *   npx playwright test cviceni/m10/03-mock-produkty.spec.ts
 *   Ověření v učebnici spustí testy i s chybou „Řazení podle ceny je obráceně“.
 *   Aspoň jeden test ji musí chytit.
 */
import { test, expect } from '@playwright/test';

test.describe('Stránka Produkty – stavy, které na serveru nevyrobíš', () => {
  test('prázdný katalog zobrazí „Žádné produkty nenalezeny“', async ({ page }) => {
    // TODO 1: page.route na seznam produktů → route.fulfill({ json: { … } })
    // TODO 2: Otevři /products.html.
    // TODO 3: Ověř oba nadpisy a 0 karet (getByTestId('product-card') + toHaveCount).
    throw new Error('Doplň test prázdného katalogu.');
  });

  test('chyba serveru zobrazí chybovou hlášku', async ({ page }) => {
    // TODO 1: route.fulfill se status 500, contentType 'text/plain'
    //         a body 'Internal Server Error'.
    // TODO 2: Otevři /products.html a ověř hlášku a 0 karet.
    throw new Error('Doplň test chyby serveru.');
  });
});

test('výběr kategorie pošle na API parametr category', async ({ page }) => {
  // TODO 1: Otevři /products.html a počkej, až je vidět 8 karet (výchozí stav).
  // TODO 2: Ulož Promise page.waitForResponse(…) na odpověď seznamu produktů.
  // TODO 3: Vyber kategorii „Elektronika“ (getByLabel + selectOption, M5).
  // TODO 4: Počkej na odpověď a ověř hodnotu parametru category v její adrese.
  // TODO 5: Ověř, že na stránce zůstaly 3 karty.
  throw new Error('Doplň odposlech výběru kategorie.');
});

test('řazení od nejnižší ceny dá na první místo nejlevnější produkt', async ({ page }) => {
  // TODO 1: Otevři /products.html a počkej na 8 karet.
  // TODO 2: Ulož Promise page.waitForResponse(…) na odpověď seznamu produktů.
  // TODO 3: V poli „Řadit podle“ vyber „Cena: nejnižší“.
  // TODO 4: Počkej na odpověď a ověř parametr sort v její adrese.
  // TODO 5: Ověř nadpis první karty (first() + getByRole('heading') + toHaveText).
  throw new Error('Doplň test řazení.');
});
